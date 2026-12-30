import type { AdhanVoice } from '../types';

/**
 * Zero-delay offline Adhan preloading & caching engine.
 * Stores fetched Adhan MP3s in persistent Cache API + in-memory Blob URLs so clicking Play
 * or hitting the exact prayer time starts playback immediately with zero network wait — even offline.
 */

const CACHE_NAME = 'sakinah-adhan-audio-v1';
const blobUrlMemory = new Map<string, string>();
const inFlightPromises = new Map<string, Promise<string | null>>();

let sharedAudioContext: AudioContext | null = null;

/**
 * Unlocks browser audio playback cleanly on a user gesture so scheduled automatic
 * Adhan alerts play reliably without autoplay rejection.
 */
export function unlockBrowserAudio(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!sharedAudioContext) {
        sharedAudioContext = new AudioCtx();
      }
      if (sharedAudioContext.state === 'suspended') {
        void sharedAudioContext.resume();
      }
    }
  } catch {
    // Ignore if AudioContext is restricted
  }
}

/**
 * Returns a cached instant-play Blob URL if already loaded in memory.
 */
export function getCachedAdhanUrl(remoteUrl: string): string | null {
  return blobUrlMemory.get(remoteUrl) || null;
}

/**
 * Checks which Adhan voices are already saved persistently in Cache API for offline playback.
 */
export async function getCachedAdhanIds(voices: AdhanVoice[]): Promise<string[]> {
  if (typeof caches === 'undefined') {
    return voices.filter((v) => blobUrlMemory.has(v.url)).map((v) => v.id);
  }
  try {
    const cache = await caches.open(CACHE_NAME);
    const savedIds: string[] = [];
    await Promise.all(
      voices.map(async (voice) => {
        if (blobUrlMemory.has(voice.url)) {
          savedIds.push(voice.id);
          return;
        }
        const match = await cache.match(voice.url);
        if (match) savedIds.push(voice.id);
      })
    );
    return savedIds;
  } catch {
    return voices.filter((v) => blobUrlMemory.has(v.url)).map((v) => v.id);
  }
}

/**
 * Preloads an Adhan MP3 into Cache API and in-memory Blob URL for 0ms instant offline start.
 * Returns the Blob URL on success, or null if unavailable (e.g., offline and not yet cached).
 */
export async function preloadAdhanAudio(remoteUrl: string): Promise<string | null> {
  const existing = blobUrlMemory.get(remoteUrl);
  if (existing) return existing;

  const inflight = inFlightPromises.get(remoteUrl);
  if (inflight) return inflight;

  const task = (async (): Promise<string | null> => {
    try {
      let response: Response | undefined;
      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(CACHE_NAME);
          response = await cache.match(remoteUrl);
          if (!response && (typeof navigator === 'undefined' || navigator.onLine)) {
            const fresh = await fetch(remoteUrl, { mode: 'cors' });
            if (fresh.ok) {
              await cache.put(remoteUrl, fresh.clone());
              response = fresh;
            }
          }
        } catch {
          // Cache API may be unavailable in restricted contexts — fall back to direct fetch
        }
      }

      if (!response) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return null;
        }
        const fresh = await fetch(remoteUrl, { mode: 'cors' });
        if (!fresh.ok) return null;
        response = fresh;
      }

      const blob = await response.blob();
      if (blob.size < 10000) {
        return null;
      }
      const objectUrl = URL.createObjectURL(blob);
      blobUrlMemory.set(remoteUrl, objectUrl);
      return objectUrl;
    } catch {
      return null;
    } finally {
      inFlightPromises.delete(remoteUrl);
    }
  })();

  inFlightPromises.set(remoteUrl, task);
  return task;
}

/**
 * Downloads and permanently caches Adhan voices for 100% offline playback.
 * Reports progress (completed, total) and returns the list of cached voice IDs.
 */
export async function cacheAllAdhanVoices(
  voices: AdhanVoice[],
  onProgress?: (completed: number, total: number) => void
): Promise<string[]> {
  const total = voices.length;
  let completed = 0;
  const saved: string[] = [];

  for (const voice of voices) {
    const url = await preloadAdhanAudio(voice.url);
    if (url) saved.push(voice.id);
    completed += 1;
    onProgress?.(completed, total);
  }

  return saved;
}

/**
 * Soft fallback chime using Web Audio API if offline and the Adhan MP3 wasn't cached yet.
 */
export function playInstantFallbackChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = sharedAudioContext || new AudioCtx();
    sharedAudioContext = ctx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const freqs = [440, 554.37, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.25);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.25 + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.25 + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.25);
      osc.stop(now + idx * 0.25 + 1.45);
    });
  } catch {
    // Ignore
  }
}
