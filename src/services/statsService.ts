/**
 * Local device/browser analytics tracker (no backend required).
 * Records real visits, install clicks, appinstalled events, Adhan plays, and Quran plays
 * strictly in this browser's localStorage.
 */

export interface LocalAppStats {
  sessions: number;
  installClicks: number;
  installedCount: number;
  adhanPlays: number;
  quranPlays: number;
  firstVisitAt: string;
  lastVisitAt: string;
  lastInstallAt: string | null;
}

const STATS_KEY = 'sakinah_local_stats_v1';
const SESSION_FLAG = 'sakinah_session_counted_v1';

function defaultStats(): LocalAppStats {
  const now = new Date().toISOString();
  return {
    sessions: 0,
    installClicks: 0,
    installedCount: 0,
    adhanPlays: 0,
    quranPlays: 0,
    firstVisitAt: now,
    lastVisitAt: now,
    lastInstallAt: null,
  };
}

export function readLocalStats(): LocalAppStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats();
    const parsed = JSON.parse(raw) as Partial<LocalAppStats>;
    return { ...defaultStats(), ...parsed };
  } catch {
    return defaultStats();
  }
}

function writeLocalStats(stats: LocalAppStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordSessionVisit(): LocalAppStats {
  const stats = readLocalStats();
  const now = new Date().toISOString();
  let alreadyCounted = false;
  try {
    alreadyCounted = sessionStorage.getItem(SESSION_FLAG) === '1';
    if (!alreadyCounted) sessionStorage.setItem(SESSION_FLAG, '1');
  } catch {
    // Ignore sessionStorage errors
  }
  const next: LocalAppStats = {
    ...stats,
    sessions: alreadyCounted ? stats.sessions : stats.sessions + 1,
    firstVisitAt: stats.firstVisitAt || now,
    lastVisitAt: now,
  };
  writeLocalStats(next);
  return next;
}

export function recordInstallClick(): void {
  const stats = readLocalStats();
  writeLocalStats({
    ...stats,
    installClicks: stats.installClicks + 1,
    lastInstallAt: new Date().toISOString(),
  });
}

export function recordAppInstalled(): void {
  const stats = readLocalStats();
  writeLocalStats({
    ...stats,
    installedCount: stats.installedCount + 1,
    lastInstallAt: new Date().toISOString(),
  });
}

export function recordAdhanPlay(): void {
  const stats = readLocalStats();
  writeLocalStats({ ...stats, adhanPlays: stats.adhanPlays + 1 });
}

export function recordQuranPlay(): void {
  const stats = readLocalStats();
  writeLocalStats({ ...stats, quranPlays: stats.quranPlays + 1 });
}

export function resetLocalStats(): LocalAppStats {
  const fresh = defaultStats();
  writeLocalStats(fresh);
  return fresh;
}
