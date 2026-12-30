import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { getAndroidChromeIntentUrl, usePWAInstall } from '../hooks/usePWAInstall';
import { recordInstallClick } from '../services/statsService';
import { sanitizeHttpUrl } from '../utils/urlSafety';
import type { AppLanguage } from '../types';

interface DownloadViewProps {
  lang: AppLanguage;
  onOpenApp: () => void;
}

interface ReleaseConfig {
  apkUrl: string | null;
  version: string;
}

export function DownloadView({ lang, onOpenApp }: DownloadViewProps) {
  const isAr = lang === 'ar';
  const { isInstallable, isInstalled, isIOS, isAndroid, inApp, install } = usePWAInstall();
  const [release, setRelease] = useState<ReleaseConfig>({ apkUrl: null, version: '2.2.0' });
  const [autoTriggered, setAutoTriggered] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const apkTriggeredRef = useRef(false);
  const pwaTriggeredRef = useRef(false);
  const chromeIntentUrl = isAndroid ? getAndroidChromeIntentUrl('/download') : null;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/download`
      : 'https://mysakinah.cv/download';

  // Load optional direct APK link from server or bundled JSON
  useEffect(() => {
    let cancelled = false;
    async function loadRelease() {
      try {
        const res = await fetch('/api/app-download', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { apkUrl?: string | null; version?: string };
          if (!cancelled) {
            setRelease({
              apkUrl: sanitizeHttpUrl(data.apkUrl) || null,
              version: typeof data.version === 'string' && data.version ? data.version : '2.2.0',
            });
          }
          return;
        }
      } catch {
        // Fall through to static file for static hosting
      }
      try {
        const fallback = await fetch('/data/app-release.json', { cache: 'no-store' });
        if (fallback.ok) {
          const data = (await fallback.json()) as { apkUrl?: string; version?: string };
          if (!cancelled) {
            setRelease({
              apkUrl: sanitizeHttpUrl(data.apkUrl) || null,
              version: typeof data.version === 'string' && data.version ? data.version : '2.2.0',
            });
          }
        }
      } catch {
        // Keep defaults
      }
    }
    void loadRelease();
    return () => {
      cancelled = true;
    };
  }, []);

  const triggerApkDownload = (url: string) => {
    const safe = sanitizeHttpUrl(url);
    if (!safe) return;
    recordInstallClick();
    setAutoTriggered(true);
    const a = document.createElement('a');
    a.href = safe;
    a.rel = 'noopener noreferrer';
    a.setAttribute('download', `sakinah-${release.version}.apk`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Auto-start real APK download on Android as soon as link is opened
  useEffect(() => {
    if (!release.apkUrl || !isAndroid || inApp || apkTriggeredRef.current) return;
    apkTriggeredRef.current = true;
    const timer = window.setTimeout(() => {
      triggerApkDownload(release.apkUrl!);
    }, 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [release.apkUrl, isAndroid, inApp]);

  // Attempt 1-tap PWA install prompt automatically when supported
  useEffect(() => {
    if (release.apkUrl || !isInstallable || isInstalled || inApp || pwaTriggeredRef.current) return;
    pwaTriggeredRef.current = true;
    const timer = window.setTimeout(() => {
      void install().catch(() => {
        // Browsers often require a direct user tap; big button below handles it reliably
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [release.apkUrl, isInstallable, isInstalled, inApp, install]);

  const handlePrimaryAction = async () => {
    if (release.apkUrl && (isAndroid || !isIOS)) {
      triggerApkDownload(release.apkUrl);
      return;
    }
    recordInstallClick();
    if (isInstallable) {
      await install();
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({
          title: 'Sakinah',
          text: isAr
            ? 'حمّل تطبيق سكينة للقرآن والأذان والأدعية دون إنترنت'
            : 'Install Sakinah — Offline Quran, Adhan, Duaas & Qibla',
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported — fall back to copy
      }
    }
    await handleCopyLink();
  };

  return (
    <div className="max-w-lg mx-auto py-4 sm:py-8 space-y-5 animate-gentle-in">
      {/* Main Download Hero Card */}
      <section className="rounded-3xl bg-[var(--accent-surface)] text-white p-6 sm:p-8 text-center space-y-5 border border-[var(--accent)]/30 shadow-sm">
        <img
          src="/pwa-192x192.png"
          alt="Sakinah"
          className="w-20 h-20 rounded-2xl mx-auto ring-2 ring-white/25 shadow-md object-cover"
        />

        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-white leading-tight">
            {isAr ? 'تحميل تطبيق سكينة' : 'Download Sakinah'}
          </h1>
          <p className="text-sm text-emerald-100/90 leading-relaxed max-w-sm mx-auto">
            {isAr
              ? 'القرآن الكريم بروايتي حفص وورش، مواقيت الصلاة والأذان، ٣٢٢ دعاء موثّق وبوصلة القبلة — يعمل دون إنترنت.'
              : 'Hafs & Warsh Quran Mushaf, studio-clear Adhan prayer times, 322+ verified Duaas, and Qibla — works offline.'}
          </p>
          <p className="text-xs text-emerald-200/80 tabular-nums">
            {isAr ? `الإصدار v${release.version}` : `Version v${release.version}`}
          </p>
        </div>

        {/* Installed State */}
        {isInstalled ? (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-100">
              <Check className="w-5 h-5" />
              <span>{isAr ? 'التطبيق مثبّت بالفعل على جهازك!' : 'Sakinah is already installed!'}</span>
            </div>
            <div>
              <button
                type="button"
                onClick={onOpenApp}
                className="w-full py-3.5 min-h-[48px] rounded-2xl bg-white text-[#0c4d35] text-sm font-bold hover:bg-emerald-50 transition-colors cursor-pointer"
              >
                {isAr ? 'افتح التطبيق الآن' : 'Open Sakinah'}
              </button>
            </div>
          </div>
        ) : release.apkUrl && !isIOS ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 min-h-[50px] rounded-2xl bg-white text-[#0c4d35] text-sm font-bold hover:bg-emerald-50 transition-colors cursor-pointer shadow-sm"
            >
              <Download className="w-5 h-5" />
              <span>
                {autoTriggered
                  ? isAr
                    ? 'إعادة تحميل ملف APK'
                    : 'Download APK Again'
                  : isAr
                  ? 'تحميل مباشر الآن (APK)'
                  : 'Download Android APK'}
              </span>
            </button>
            {autoTriggered && (
              <p className="text-xs text-emerald-100/90">
                {isAr
                  ? 'بدأ التحميل تلقائياً. إذا لم يبدأ، اضغط الزر أعلاه.'
                  : 'Your download has started automatically. Tap above if it did not begin.'}
              </p>
            )}
          </div>
        ) : isInstallable ? (
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 min-h-[50px] rounded-2xl bg-white text-[#0c4d35] text-sm font-bold hover:bg-emerald-50 transition-colors cursor-pointer shadow-sm"
          >
            <Download className="w-5 h-5" />
            <span>{isAr ? 'تثبيت التطبيق الآن بنقرة واحدة' : 'Install Sakinah Now'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenApp}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 min-h-[48px] rounded-2xl bg-white text-[#0c4d35] text-sm font-bold hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            <span>{isAr ? 'افتح التطبيق مباشرة' : 'Open Sakinah'}</span>
          </button>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-emerald-100/80 pt-1">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{isAr ? 'آمن، مجاني، بدون إعلانات ويعمل دون نت' : 'Safe, free, ad-free & works offline'}</span>
        </div>
      </section>

      {/* In-App Browser Warning (Facebook / Instagram / TikTok) */}
      {inApp && (
        <section className="rounded-2xl bg-amber-500/12 border border-amber-500/40 p-4 space-y-3 text-amber-900 dark:text-amber-200">
          <div className="space-y-1">
            <p className="text-sm font-bold">
              {isAr
                ? 'افتح الرابط في متصفح Chrome أو Safari'
                : 'Open this link in Chrome or Safari'}
            </p>
            <p className="text-xs leading-relaxed">
              {isAr
                ? 'لقد فتحت الرابط من داخل تطبيق تواصل اجتماعي (مثل فيسبوك أو إنستغرام)، مما يمنع التثبيت التلقائي. افتحه في المتصفح ليظهر زر تثبيت التطبيق مباشرة.'
                : 'Social apps (Facebook, Instagram, TikTok) block automatic downloads and installs. Open in your browser so the native install popup works immediately.'}
            </p>
          </div>
          {chromeIntentUrl && (
            <a
              href={chromeIntentUrl}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 min-h-[44px] rounded-xl bg-[var(--accent)] text-white text-xs font-bold hover:bg-[var(--accent-hover)] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{isAr ? 'فتح في Chrome الآن' : 'Open in Chrome Now'}</span>
            </a>
          )}
        </section>
      )}

      {/* Clear Step-by-Step Guide When Browser Blocks Silent Auto-Install */}
      {!isInstalled && !release.apkUrl && (
        <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <Smartphone className="w-4 h-4 text-[var(--accent)]" />
            <span>
              {isIOS
                ? isAr
                  ? 'طريقة التثبيت على آيفون (iPhone)'
                  : 'How to install on iPhone'
                : isAr
                ? 'طريقة التثبيت على أندرويد'
                : 'How to install on Android'}
            </span>
          </div>

          <ol className="space-y-2 text-xs text-[var(--text-secondary)] leading-relaxed list-decimal list-inside">
            {isIOS ? (
              isAr ? (
                <>
                  <li>افتح هذا الرابط في متصفح <strong>Safari</strong>.</li>
                  <li>اضغط على زر <strong>المشاركة</strong> أسفل الشاشة.</li>
                  <li>اختر <strong>إضافة إلى الشاشة الرئيسية</strong> ثم اضغط <strong>إضافة</strong>.</li>
                </>
              ) : (
                <>
                  <li>Open this link in <strong>Safari</strong>.</li>
                  <li>Tap the <strong>Share</strong> button at the bottom.</li>
                  <li>Select <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
                </>
              )
            ) : isAr ? (
              <>
                <li>افتح هذا الرابط في متصفح <strong>Chrome</strong>.</li>
                <li>اضغط <strong>⋮</strong> أعلى الشاشة (أو زر التثبيت أعلاه).</li>
                <li>اختر <strong>تثبيت التطبيق</strong> ليظهر فوراً على شاشة هاتفك.</li>
              </>
            ) : (
              <>
                <li>Open this link in <strong>Chrome</strong>.</li>
                <li>Tap <strong>Install Sakinah Now</strong> above (or the <strong>⋮</strong> menu).</li>
                <li>Choose <strong>Install app</strong> — Sakinah appears on your home screen right away.</li>
              </>
            )}
          </ol>
        </section>
      )}

      {/* Share / Copy Direct Link */}
      <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {isAr ? 'رابط التحميل المباشر للمشاركة' : 'Direct Download Link'}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate" dir="ltr">
            {shareUrl}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] cursor-pointer whitespace-nowrap"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy')}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label={isAr ? 'مشاركة الرابط' : 'Share link'}
            className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] cursor-pointer shrink-0"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
