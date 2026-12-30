import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { initPWAInstallListener } from './hooks/usePWAInstall';
import App from './App.tsx';
import './index.css';

// Capture native phone install prompt as early as possible (before React renders)
initPWAInstallListener();

// Register service worker silently for seamless auto-updates (zero refresh prompt)
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        // Silently check for updates in the background without interrupting playback or reloading
        window.setInterval(() => {
          if (navigator.onLine) {
            void registration.update().catch(() => {});
          }
        }, 60 * 60 * 1000);
      },
      onRegisterError() {
        // Silently ignore in restricted preview iframes
      },
    });
  } catch {
    // Never interrupt app startup if SW registration is blocked
  }
}

createRoot(document.getElementById('root')!).render(<App />);
