import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Pin,
  Sparkles,
} from 'lucide-react';
import { InstallAppButton } from './InstallAppButton';
import { sanitizeHttpUrl, sanitizeImageSrc } from '../utils/urlSafety';
import type { AppLanguage, SiteUpdate, UpdateCategory } from '../types';

interface UpdatesViewProps {
  lang: AppLanguage;
  updates: SiteUpdate[];
  onOpenQuran: () => void;
  onOpenDuaa: () => void;
}

const CATEGORY_LABELS: Record<UpdateCategory, { en: string; ar: string }> = {
  release: { en: 'Release', ar: 'إصدار جديد' },
  feature: { en: 'Feature', ar: 'ميزة جديدة' },
  content: { en: 'Content', ar: 'محتوى' },
  notice: { en: 'Notice', ar: 'تنبيه' },
};

export function UpdatesView({
  lang,
  updates,
  onOpenQuran,
  onOpenDuaa,
}: UpdatesViewProps) {
  const isAr = lang === 'ar';

  return (
    <div className="space-y-6 animate-gentle-in">
      {/* Editorial Emerald Header Card with Professional Site Description */}
      <section className="rounded-3xl bg-[var(--accent-surface)] text-white p-6 md:p-8 relative overflow-hidden border border-[var(--accent)]/30">
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-emerald-200 tracking-wide">
              {isAr ? 'عن تطبيق سكينة' : 'About Sakinah'}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-white leading-tight">
              {isAr
                ? 'رفيقك اليومي للقرآن والأذان والأدعية دون إنترنت'
                : 'Your Calm, Offline-First Daily Islamic Companion'}
            </h1>
            <p className="text-sm text-white/85 leading-relaxed">
              {isAr
                ? 'يجمع تطبيق سكينة المصحف الشريف الكامل بروايتي حفص وورش مع تلاوة كاملة متصلة دون توقف، ومواقيت صلاة دقيقة مع أذان مخصص للفجر وبقية الصلوات وإشعارات للهاتف، وأكثر من ٣٢٢ دعاءً موثّقاً، ومسبحة رقمية هادئة، وبوصلة قبلة دقيقة — باللغتين العربية والإنجليزية دون الحاجة للإنترنت.'
                : 'Sakinah unites the complete Hafs & Warsh Quran Mushaf with continuous full-Surah playback, astronomically precise prayer times with separate Fajr and daily Adhan voices, 322+ verified Duaas, a tactile Tasbih counter, daily prayer tracking, and an exact Qibla compass — designed for English and Arabic readers, fully offline.'}
            </p>
          </div>

          <a
            href="https://www.facebook.com/rqiiid"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white text-[#0c4d35] text-xs font-semibold hover:bg-emerald-50 transition-colors shrink-0 whitespace-nowrap self-start md:self-auto"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'تواصل معنا' : 'Contact'}</span>
          </a>
        </div>
      </section>

      {/* Quick Utility Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={onOpenQuran}
          className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-4 hover:border-[var(--accent)]/45 hover:bg-[var(--bg-accent-soft)]/50 transition-colors cursor-pointer ${
            isAr ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {isAr ? 'المصحف الشريف (حفص وورش)' : 'Hafs & Warsh Mushaf'}
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                {isAr ? 'قراءة واضحة وتلاوة متصلة دون توقف' : 'Zero-delay gapless audio playback'}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onOpenDuaa}
          className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex items-center justify-between gap-4 hover:border-[var(--accent)]/45 hover:bg-[var(--bg-accent-soft)]/50 transition-colors cursor-pointer ${
            isAr ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {isAr ? 'الأدعية الموثّقة والمسبحة' : '322+ Authentic Duaas & Tasbih'}
              </p>
              <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                {isAr ? 'حصن المسلم وأدعية القرآن دون إنترنت' : 'Quran & Hisn al-Muslim offline'}
              </p>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </button>
      </section>

      {/* Release Notes / Announcements Feed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-[var(--text-primary)] leading-tight">
              {isAr ? 'آخر التحديثات والإعلانات' : 'Latest Updates & Releases'}
            </h2>
          </div>
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            {updates.length} {isAr ? 'تحديث' : 'items'}
          </span>
        </div>

        {updates.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-sm text-[var(--text-muted)]">
            {isAr
              ? 'لا توجد تحديثات منشورة حالياً. عد قريباً للاطلاع على الجديد.'
              : 'No updates posted yet. Check back soon for new announcements.'}
          </div>
        ) : (
          <div className="space-y-4">
            {updates.map((u) => {
              const safeImage = sanitizeImageSrc(u.imageUrl);
              const safeLink = sanitizeHttpUrl(u.linkUrl);
              return (
              <article
                key={u.id}
                className={`rounded-2xl border p-5 md:p-6 space-y-3 transition-colors ${
                  u.pinned
                    ? 'bg-[var(--bg-accent-soft)]/55 border-[var(--accent)]/35'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-[var(--accent)] font-semibold">
                    {u.pinned && <Pin className="w-3.5 h-3.5" />}
                    <span className="tabular-nums">{u.version || 'Update'}</span>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-secondary)] font-medium">
                      {CATEGORY_LABELS[u.category]?.[lang] || u.category}
                    </span>
                  </div>
                  <time className="text-[var(--text-muted)] tabular-nums">{u.date}</time>
                </div>

                <h3 className="text-lg font-semibold text-[var(--text-primary)] leading-snug">
                  {isAr ? u.titleAr || u.title : u.title || u.titleAr}
                </h3>

                <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {isAr ? u.bodyAr || u.body : u.body || u.bodyAr}
                </p>

                {safeImage && (
                  <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] max-h-64 bg-[var(--bg-muted)]">
                    <img
                      src={safeImage}
                      alt={isAr ? u.titleAr || u.title : u.title}
                      className="w-full h-full object-cover max-h-64"
                    />
                  </div>
                )}

                {safeLink && (
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline pt-1"
                  >
                    <span>{isAr ? 'فتح الرابط' : 'Open link'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </article>
              );
            })}
          </div>
        )}
      </section>

      <InstallAppButton lang={lang} variant="banner" />
    </div>
  );
}
