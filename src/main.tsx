import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __veseliPoletInFlight?: boolean;
    __veseliPoletPendingUpdate?: boolean;
  }
}

if ('serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;

  const performSafeReload = () => {
    if (refreshing) return;
    if (window.__veseliPoletInFlight) {
      window.__veseliPoletPendingUpdate = true;
      return;
    }
    refreshing = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    performSafeReload();
  });

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateSW(true);
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      const checkForUpdates = () => {
        if (!navigator.onLine) return;
        if (registration.waiting && navigator.serviceWorker.controller) {
          registration.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        registration.update().catch(() => {
          // Ignore transient network errors during update checks
        });
      };

      checkForUpdates();
      window.setInterval(checkForUpdates, 45_000);
      window.addEventListener('focus', checkForUpdates);
      window.addEventListener('online', checkForUpdates);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          checkForUpdates();
        }
      });
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
