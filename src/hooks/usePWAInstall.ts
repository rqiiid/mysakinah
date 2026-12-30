import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Module-level store so `beforeinstallprompt` is NEVER missed even if it fires
// before a specific view (like /download or /updates) mounts.
let capturedPrompt: BeforeInstallPromptEvent | null = null;
let installedState = false;
let initialized = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function isSocialInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent.toLowerCase();
  return /fban|fbav|fb_iab|instagram|tiktok|bytedance|snapchat|micromessenger|line\/|twitter/.test(
    ua
  );
}

export function getAndroidChromeIntentUrl(path = '/download'): string | null {
  if (typeof window === 'undefined') return null;
  const { protocol, host } = window.location;
  if (!host || (protocol !== 'https:' && protocol !== 'http:')) return null;
  const safePath = path.startsWith('/') ? path : `/${path}`;
  const scheme = protocol.replace(':', '');
  return `intent://${host}${safePath}#Intent;scheme=${scheme};package=com.android.chrome;end`;
}

export function initPWAInstallListener(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  installedState = checkStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    capturedPrompt = e as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    installedState = true;
    capturedPrompt = null;
    notify();
  });

  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    mq.addEventListener?.('change', (ev) => {
      if (ev.matches) {
        installedState = true;
        capturedPrompt = null;
        notify();
      }
    });
  } catch {
    // Ignore older browsers
  }
}

// Run immediately if imported in the browser
if (typeof window !== 'undefined') {
  initPWAInstallListener();
}

export function usePWAInstall() {
  const [, forceTick] = useState(0);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    initPWAInstallListener();
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsAndroid(/android/.test(ua));
    setInApp(isSocialInAppBrowser());

    const handleChange = () => forceTick((n) => n + 1);
    listeners.add(handleChange);
    // Sync right away in case prompt arrived during render
    if (checkStandalone() && !installedState) {
      installedState = true;
      handleChange();
    }
    return () => {
      listeners.delete(handleChange);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const evt = capturedPrompt;
    if (!evt) return false;
    try {
      await evt.prompt();
      const { outcome } = await evt.userChoice;
      if (outcome === 'accepted') {
        installedState = true;
        capturedPrompt = null;
        notify();
        return true;
      }
      // Some browsers invalidate the prompt after dismissal
      capturedPrompt = null;
      notify();
      return false;
    } catch {
      return false;
    }
  };

  return {
    isInstallable: Boolean(capturedPrompt),
    isInstalled: installedState,
    isIOS,
    isAndroid,
    inApp,
    install,
  };
}
