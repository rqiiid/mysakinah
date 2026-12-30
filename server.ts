import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response, type NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Server-side Admin Authentication (scrypt + timing-safe compare + Bearer)
// ---------------------------------------------------------------------------
// If process.env.ADMIN_PASSWORD is set, it is ALWAYS authoritative and
// overrides any first-run password claimed during preview.
// Session tokens are random 32-byte opaque keys kept strictly in memory
// (never persisted in localStorage/cookies) with a 2-hour TTL.

const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_ATTEMPTS = 5;

interface ClaimedCredential {
  salt: string;
  hashHex: string;
}

interface SessionEntry {
  expiresAt: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

let claimedCredential: ClaimedCredential | null = null;
const sessions = new Map<string, SessionEntry>();
const rateBuckets = new Map<string, RateBucket>();

function getConfiguredEnvPassword(): string {
  const raw = process.env.ADMIN_PASSWORD;
  return typeof raw === 'string' ? raw.trim() : '';
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function hashPasswordScrypt(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, 64, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey.toString('hex'));
    });
  });
}

async function verifyPassword(candidate: string): Promise<boolean> {
  if (typeof candidate !== 'string' || !candidate) return false;
  const envPass = getConfiguredEnvPassword();
  if (envPass) {
    return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(envPass));
  }
  if (!claimedCredential) return false;
  const derivedHex = await hashPasswordScrypt(candidate, claimedCredential.salt);
  const expectedBuf = Buffer.from(claimedCredential.hashHex, 'hex');
  const actualBuf = Buffer.from(derivedHex, 'hex');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function issueSession(): { token: string; expiresAt: number } {
  const now = Date.now();
  // Prune expired sessions lazily
  for (const [key, entry] of sessions.entries()) {
    if (entry.expiresAt <= now) sessions.delete(key);
  }
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = now + SESSION_TTL_MS;
  sessions.set(token, { expiresAt });
  return { token, expiresAt };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 32 ? token : null;
}

function isValidSession(token: string | null): boolean {
  if (!token) return false;
  const entry = sessions.get(token);
  if (!entry) return false;
  if (entry.expiresAt <= Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= MAX_FAILED_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    bucket.count += 1;
  }
}

function clearRateLimit(ip: string): void {
  rateBuckets.delete(ip);
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (avoid X-Frame-Options so iframe previews work)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), payment=(), usb=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    next();
  });

  // Strict JSON body limit for API routes
  app.use('/api', express.json({ limit: '64kb' }));

  // Ensure auth responses are never cached by browsers or CDNs
  app.use('/api/admin', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  // Check whether Admin Password is configured and whether current Bearer token is valid
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envConfigured = Boolean(getConfiguredEnvPassword());
    const hasPassword = envConfigured || claimedCredential !== null;
    const token = extractBearerToken(req);
    res.json({
      setupRequired: !hasPassword,
      envManaged: envConfigured,
      authenticated: isValidSession(token),
    });
  });

  // One-time first-run password setup (locked permanently once claimed or when env secret is set)
  app.post('/api/admin/setup', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      res.status(429).json({ error: 'Too many attempts. Please wait and try again.' });
      return;
    }

    if (getConfiguredEnvPassword() || claimedCredential !== null) {
      recordFailedAttempt(ip);
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = await hashPasswordScrypt(password, salt);
    // Guard against concurrent setup race
    if (getConfiguredEnvPassword() || claimedCredential !== null) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    claimedCredential = { salt, hashHex };
    clearRateLimit(ip);
    const { token, expiresAt } = issueSession();
    res.status(201).json({ authenticated: true, token, expiresAt });
  });

  // Login with server-side verification and brute-force protection
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      res.setHeader('Retry-After', String(limit.retryAfterSec));
      res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes.' });
      return;
    }

    if (!getConfiguredEnvPassword() && claimedCredential === null) {
      res.status(409).json({ error: 'Admin password has not been set up yet.', setupRequired: true });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const valid = await verifyPassword(password);
    if (!valid) {
      recordFailedAttempt(ip);
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    clearRateLimit(ip);
    const { token, expiresAt } = issueSession();
    res.json({ authenticated: true, token, expiresAt });
  });

  // Revoke active session token immediately on logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  // Change password (requires valid session; unavailable when managed by process.env.ADMIN_PASSWORD)
  app.post('/api/admin/change-password', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!isValidSession(token)) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (getConfiguredEnvPassword()) {
      res.status(403).json({
        error: 'Password is managed by the server ADMIN_PASSWORD secret. Update it in Settings -> Secrets.',
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
      return;
    }
    const valid = await verifyPassword(currentPassword);
    if (!valid) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hashHex = await hashPasswordScrypt(newPassword, salt);
    claimedCredential = { salt, hashHex };
    // Invalidate other active sessions for safety
    sessions.clear();
    const fresh = issueSession();
    res.json({ ok: true, token: fresh.token, expiresAt: fresh.expiresAt });
  });

  // Public app download release metadata (optional real Android APK URL via env or app-release.json)
  app.get('/api/app-download', (_req: Request, res: Response) => {
    const sanitizeHttpsUrl = (raw: unknown): string | null => {
      if (typeof raw !== 'string') return null;
      const trimmed = raw.trim();
      if (!trimmed) return null;
      try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
          ? parsed.toString()
          : null;
      } catch {
        return null;
      }
    };

    const envApk = sanitizeHttpsUrl(process.env.ANDROID_APK_URL);
    let version = '2.2.0';
    let fileApk: string | null = null;
    try {
      const releasePath = path.resolve(__dirname, 'public', 'data', 'app-release.json');
      if (fs.existsSync(releasePath)) {
        const parsed = JSON.parse(fs.readFileSync(releasePath, 'utf8')) as {
          version?: string;
          apkUrl?: string;
        };
        if (typeof parsed.version === 'string' && parsed.version.trim()) {
          version = parsed.version.trim();
        }
        fileApk = sanitizeHttpsUrl(parsed.apkUrl);
      }
    } catch {
      // Fall back to defaults safely
    }

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      apkUrl: envApk || fileApk || null,
      version,
    });
  });

  // Reject unknown API paths cleanly with JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // Generic error handler (never leaks stack traces)
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[server]', err.message);
    res.status(500).json({ error: 'Server error.' });
  });

  if (isProd) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.endsWith('sw.js')) {
            res.setHeader('Service-Worker-Allowed', '/');
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get(/^(?!\/api\/|\/data\/).*/, (_req: Request, res: Response) => {
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    // HMR is disabled in preview middleware mode; prevent @vite/client from opening a dead WebSocket
    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR disabled in preview */'
        );
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sakinah server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
