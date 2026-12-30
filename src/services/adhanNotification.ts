/**
 * Phone Adhan notification service + Web Audio loudness/clarity booster.
 * Uses Service Worker showNotification when available so Android/PWA phones
 * display rich vibrating Adhan alerts even when the browser is backgrounded.
 */

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestAdhanNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export interface AdhanAlertPayload {
  title: string;
  body: string;
  tag?: string;
  gentle?: boolean;
}

export async function showAdhanNotification(payload: AdhanAlertPayload): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  const pattern = payload.gentle ? [160, 100, 160] : [450, 150, 450, 150, 700];

  // Always attempt a short attention vibration on supported phones
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore vibration restrictions
  }

  const options: NotificationOptions & {
    vibrate?: number[];
    renotify?: boolean;
  } = {
    body: payload.body,
    icon: '/pwa-192x192.png',
    badge: '/favicon.png',
    tag: payload.tag || 'sakinah-adhan-alert',
    renotify: !payload.gentle,
    requireInteraction: !payload.gentle,
    silent: false,
    vibrate: pattern,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(payload.title, options);
        return true;
      }
    }
  } catch {
    // Fall through to standard Notification constructor
  }

  try {
    const n = new Notification(payload.title, options);
    n.onclick = () => {
      try {
        window.focus();
      } catch {
        // Ignore
      }
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

/**
 * Web Audio loudness & voice clarity chain for HTMLAudioElements.
 * Safely attaches a DynamicsCompressorNode + GainNode so Adhan plays fuller
 * and clearer without harsh clipping. Gracefully skips if CORS blocks capture.
 */
interface BoostChain {
  gain: GainNode;
}

const elementChains = new WeakMap<HTMLAudioElement, BoostChain>();
let boostCtx: AudioContext | null = null;

function ensureBoostContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!boostCtx) {
      boostCtx = new AudioCtx();
    }
    if (boostCtx.state === 'suspended') {
      void boostCtx.resume();
    }
    return boostCtx;
  } catch {
    return null;
  }
}

export function applyAudioClarityBoost(
  audio: HTMLAudioElement | null,
  gainMultiplier: number
): void {
  if (!audio) return;
  const clamped = Math.max(0, Math.min(2.0, gainMultiplier));

  // Always maximize native element volume when boosting
  try {
    audio.volume = Math.min(1, clamped);
  } catch {
    // Ignore read-only volume (e.g. iOS Safari)
  }

  // Only route through Web Audio graph if user wants > 1.0 boost (keeps iOS/streaming ultra-reliable)
  if (clamped <= 1.0 && !elementChains.has(audio)) return;

  const ctx = ensureBoostContext();
  if (!ctx) return;

  try {
    let chain = elementChains.get(audio);
    if (!chain) {
      const source = ctx.createMediaElementSource(audio);
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(18, ctx.currentTime);
      compressor.ratio.setValueAtTime(4, ctx.currentTime);
      compressor.attack.setValueAtTime(0.005, ctx.currentTime);
      compressor.release.setValueAtTime(0.18, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(clamped, ctx.currentTime);

      source.connect(compressor);
      compressor.connect(gain);
      gain.connect(ctx.destination);

      chain = { gain };
      elementChains.set(audio, chain);
    } else {
      chain.gain.gain.setTargetAtTime(clamped, ctx.currentTime, 0.04);
    }
  } catch {
    // If CORS or browser restricts createMediaElementSource, native audio.volume = 1 still works
  }
}
