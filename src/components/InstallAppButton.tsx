import { useEffect, useState } from 'react';
import { Check, Download, Monitor, Smartphone, X } from 'lucide-react';
import { getAndroidChromeIntentUrl, usePWAInstall } from '../hooks/usePWAInstall';
import { recordInstallClick } from '../services/statsService';
import { sanitizeHttpUrl } from '../utils/urlSafety';
import type { AppLanguage } from '../types';

interface InstallAppButtonProps {
  lang: AppLanguage;
  variant?: 'hero' | 'banner';
}

export function InstallAppButton({ lang, variant = 'banner' }: InstallAppButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, inApp, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);
  const [apkUrl, setApkUrl] = useState<string | null>(null);
  const [apkVersion, setApkVersion] = useState('2.2.0');
  const isAr = lang === 'ar';
  const isDesktop = !isIOS && !isAndroid;
  const chromeIntentUrl = isAndroid && inApp ? getAndroidChromeIntentUrl('/download') : null;

  useEffect(() => {
    let cancelled = false;
    async function loadApkConfig() {
      try {
        const res = await fetch('/api/app-download', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { apkUrl?: string | null; version?: string };
          if (!cancelled) {
            setApkUrl(sanitizeHttpUrl(data.apkUrl) || null);
            if (typeof data.version === 'string' && data.version) setApkVersion(data.version);
          }
          return;
        }
      } catch {
        // Fall through to static config
      }
      try {
        const fallback = await fetch('/data/app-release.json', { cache: 'no-store' });
        if (fallback.ok) {
          const data = (await fallback.json()) as { apkUrl?: string; version?: string };
          if (!cancelled) {
            setApkUrl(sanitizeHttpUrl(data.apkUrl) || null);
            if (typeof data.version === 'string' && data.version) setApkVersion(data.version);
          }
        }
      } catch {
        // Keep null
      }
    }
    void loadApkConfig();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isInstalled) {
    if (variant === 'hero') return null;
    return (
      <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 px-5 py-4 flex items-center gap-3 text-sm text-[var(--accent)] font-medium">
        <Check className="w-4 h-4 shrink-0" />
        <span>
          {isAr
            ? 'تم تثبيت تطبيق سكينة على جهازك بنجاح ويعمل كتطبيق مستقل.'
            : 'Sakinah is installed on your device and running as a standalone app.'}
        </span>
      </div>
    );
  }

  const triggerDirectApkDownload = (url: string) => {
    const safe = sanitizeHttpUrl(url);
    if (!safe) return false;
    const a = document.createElement('a');
    a.href = safe;
    a.rel = 'noopener noreferrer';
    a.setAttribute('download', `sakinah-${apkVersion}.apk`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  };

  const handleClick = async () => {
    recordInstallClick();
    // 1. If a real hosted Android APK URL is configured, download it immediately (zero modal!)
    if (apkUrl && !isIOS && triggerDirectApkDownload(apkUrl)) {
      return;
    }
    // 2. Otherwise trigger the browser's native 1-tap Install App popup
    if (isInstallable) {
      const ok = await install();
      if (ok) setJustInstalled(true);
      return;
    }
    // 3. Fallback guide only when browser blocks auto-prompt and no APK URL is configured
    setShowGuide(true);
  };

  const buttonLabel = justInstalled
    ? isAr
      ? 'تم التثبيت'
      : 'Installed'
    : apkUrl && !isIOS
    ? isAr
      ? 'تحميل التطبيق (APK)'
      : 'Download App (APK)'
    : isDesktop
    ? isAr
      ? 'تثبيت على سطح المكتب'
      : 'Install App'
    : isAr
    ? 'تثبيت التطبيق'
    : 'Install App';

  return (
    <>
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-white border border-white/25 text-sm font-medium hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>{buttonLabel}</span>
        </button>
      ) : (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <img
              src="/pwa-192x192.png"
              alt="Sakinah app icon"
              className="w-12 h-12 rounded-xl shrink-0 border border-[var(--border-subtle)]"
            />
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                {isAr
                  ? 'ثبّت تطبيق سكينة على هاتفك أو حاسوبك'
                  : 'Install Sakinah on Your Phone & Desktop'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-xl">
                {apkUrl && !isIOS
                  ? isAr
                    ? 'اضغط للتحميل المباشر لملف التطبيق (APK) وتثبيته فوراً مع دعم العمل دون إنترنت.'
                    : 'Tap to start downloading the Android app (APK) directly with full offline support.'
                  : isAr
                  ? 'تثبيت مباشر بنقرة واحدة — يعمل كتطبيق مستقل بأيقونة خاصة ودعم كامل دون إنترنت.'
                  : 'Direct one-tap install — opens as a standalone app with its own icon and full offline support.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>{buttonLabel}</span>
          </button>
        </section>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {isDesktop ? (
                  <Monitor className="w-5 h-5 text-[var(--accent)] shrink-0" />
                ) : (
                  <Smartphone className="w-5 h-5 text-[var(--accent)] shrink-0" />
                )}
                <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
                  {isDesktop
                    ? isAr
                      ? 'تثبيت سكينة على سطح المكتب'
                      : 'Install Sakinah on Desktop'
                    : isAr
                    ? 'تثبيت سكينة على هاتفك'
                    : 'Install Sakinah on Your Phone'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed list-decimal list-inside">
                {isAr ? (
                  <>
                    <li>اضغط على زر <strong>المشاركة (Share)</strong> أسفل Safari.</li>
                    <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong> ثم <strong>إضافة</strong>.</li>
                  </>
                ) : (
                  <>
                    <li>Tap the <strong>Share</strong> button at the bottom of Safari.</li>
                    <li>Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
                  </>
                )}
              </ol>
            ) : isDesktop ? (
              <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed list-decimal list-inside">
                {isAr ? (
                  <>
                    <li>اضغط على أيقونة <strong>التثبيت</strong> في شريط العنوان (أو قائمة <strong>⋮</strong> ← <strong>تثبيت سكينة</strong>).</li>
                    <li>اضغط <strong>تثبيت</strong> ليظهر التطبيق على سطح المكتب.</li>
                  </>
                ) : (
                  <>
                    <li>Click the <strong>Install</strong> icon in the address bar (or <strong>⋮</strong> → <strong>Install Sakinah</strong>).</li>
                    <li>Click <strong>Install</strong> to place Sakinah on your desktop.</li>
                  </>
                )}
              </ol>
            ) : inApp ? (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {isAr
                  ? 'هذا المتصفح الداخلي يمنع التثبيت التلقائي. اضغط الزر بالأسفل للفتح في Chrome وتثبيت التطبيق فوراً.'
                  : 'This in-app browser blocks automatic installs. Tap below to open in Chrome and install right away.'}
              </p>
            ) : (
              <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed list-decimal list-inside">
                {isAr ? (
                  <>
                    <li>اضغط على قائمة <strong>⋮</strong> أعلى المتصفح الآن.</li>
                    <li>اختر <strong>تثبيت التطبيق</strong> (أو <strong>إضافة إلى الشاشة الرئيسية</strong>) ثم أكد التثبيت.</li>
                  </>
                ) : (
                  <>
                    <li>Tap the <strong>⋮</strong> menu in the top-right corner of Chrome right here.</li>
                    <li>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm.</li>
                  </>
                )}
              </ol>
            )}

            {chromeIntentUrl && (
              <a
                href={chromeIntentUrl}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{isAr ? 'فتح في Chrome للتثبيت المباشر' : 'Open in Chrome to Install'}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                chromeIntentUrl
                  ? 'bg-[var(--bg-muted)] text-[var(--text-primary)] hover:opacity-90'
                  : 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
              }`}
            >
              {isAr ? 'حسناً' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
