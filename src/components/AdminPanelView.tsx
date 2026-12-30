import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertCircle,
  BarChart3,
  Check,
  Copy,
  Download,
  FileJson,
  Image as ImageIcon,
  Link2,
  Lock,
  LogOut,
  Pin,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { downloadJsonFile } from '../services/updatesService';
import {
  readLocalStats,
  resetLocalStats,
  type LocalAppStats,
} from '../services/statsService';
import {
  sanitizeHttpUrl,
  sanitizeImageSrc,
  sanitizeTextField,
} from '../utils/urlSafety';
import type {
  AdhanVoice,
  AppLanguage,
  DuaaCategory,
  DuaaItem,
  QuranRiwayah,
  SiteUpdate,
  UpdateCategory,
} from '../types';

export interface AdminInfoSummary {
  city: string;
  timezone: string;
  isOnline: boolean;
  notificationStatus: string;
  riwayah: QuranRiwayah;
  activeFajrAdhan: string;
  activeDailyAdhan: string;
  cachedAdhansCount: number;
  totalAdhansCount: number;
  bookmarksCount: number;
  duaaFavoritesCount: number;
  prayersDoneToday: number;
  duaaRemindersEnabled: boolean;
  darkMode: boolean;
}

interface AdminPanelViewProps {
  lang: AppLanguage;
  updates: SiteUpdate[];
  customDuaas: DuaaItem[];
  customAdhans: AdhanVoice[];
  adminInfo: AdminInfoSummary;
  adminToken: string;
  adminEnvManaged: boolean;
  onLogout: () => void;
  onTokenRotated: (token: string) => void;
  onSaveUpdate: (update: SiteUpdate) => void;
  onDeleteUpdate: (id: string) => void;
  onSaveCustomDuaa: (duaa: DuaaItem) => void;
  onDeleteCustomDuaa: (id: string) => void;
  onSaveCustomAdhan: (voice: AdhanVoice) => void;
  onDeleteCustomAdhan: (id: string) => void;
  onPlayAdhanVoice: (voice: AdhanVoice) => void;
  onImportUpdates: (items: SiteUpdate[]) => void;
  onBackToUpdates: () => void;
}

type AdminSection = 'overview' | 'updates' | 'duaa' | 'adhan' | 'backup';

function formatDateTime(iso: string | null, isAr: boolean): string {
  if (!iso) return isAr ? 'لا يوجد بعد' : 'None yet';
  try {
    return new Intl.DateTimeFormat(isAr ? 'ar' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

const ALLOWED_UPDATE_CATEGORIES: UpdateCategory[] = ['release', 'feature', 'content', 'notice'];
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_JSON_BYTES = 10 * 1024 * 1024;
const MAX_ZIP_BYTES = 80 * 1024 * 1024;

const ZIP_UPDATE_CANDIDATES = [
  'public/data/updates.json',
  'dist/data/updates.json',
  'data/updates.json',
  'updates.json',
  'public/data/sakinah-update-template.json',
  'dist/data/sakinah-update-template.json',
  'data/sakinah-update-template.json',
  'sakinah-update-template.json',
  'sakinah update.json',
];

function stripWrapperDir(entryPath: string): string {
  const normalized = entryPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = normalized.split('/');
  // Handle single top-level folder inside exported zip (e.g. project-main/public/data/updates.json)
  if (
    parts.length > 1 &&
    !['public', 'dist', 'data', 'src'].includes(parts[0].toLowerCase())
  ) {
    return parts.slice(1).join('/').toLowerCase();
  }
  return normalized.toLowerCase();
}

function normalizeImportedUpdate(raw: unknown): SiteUpdate | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeTextField(obj.title, 200);
  const titleAr = sanitizeTextField(obj.titleAr, 200);
  if (!title && !titleAr) return null;
  const body = sanitizeTextField(obj.body, 4000);
  const bodyAr = sanitizeTextField(obj.bodyAr, 4000);
  const rawCat = typeof obj.category === 'string' ? obj.category : 'release';
  const category: UpdateCategory = ALLOWED_UPDATE_CATEGORIES.includes(rawCat as UpdateCategory)
    ? (rawCat as UpdateCategory)
    : 'release';
  const rawDate = sanitizeTextField(obj.date, 32);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
    ? rawDate
    : new Date().toISOString().slice(0, 10);
  const rawId = sanitizeTextField(obj.id, 100);
  return {
    id: rawId || `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    version: sanitizeTextField(obj.version, 40) || 'Update',
    category,
    date,
    pinned: Boolean(obj.pinned),
    title: title || titleAr,
    titleAr: titleAr || title,
    body: body || bodyAr,
    bodyAr: bodyAr || body,
    linkUrl: sanitizeHttpUrl(typeof obj.linkUrl === 'string' ? obj.linkUrl : undefined),
    imageUrl: sanitizeImageSrc(typeof obj.imageUrl === 'string' ? obj.imageUrl : undefined),
  };
}

export function AdminPanelView({
  lang,
  updates,
  customDuaas,
  customAdhans,
  adminInfo,
  adminToken,
  adminEnvManaged,
  onLogout,
  onTokenRotated,
  onSaveUpdate,
  onDeleteUpdate,
  onSaveCustomDuaa,
  onDeleteCustomDuaa,
  onSaveCustomAdhan,
  onDeleteCustomAdhan,
  onPlayAdhanVoice,
  onImportUpdates,
  onBackToUpdates,
}: AdminPanelViewProps) {
  const isAr = lang === 'ar';
  const [section, setSection] = useState<AdminSection>('overview');
  const [statusMessage, setStatusMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [importingFile, setImportingFile] = useState(false);
  const [stats, setStats] = useState<LocalAppStats>(() => readLocalStats());
  const importInputRef = useRef<HTMLInputElement>(null);
  const quickUploadRef = useRef<HTMLInputElement>(null);

  // Refresh stats whenever user opens Overview
  useEffect(() => {
    if (section === 'overview') {
      setStats(readLocalStats());
    }
  }, [section]);

  const liveAdminUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/admin` : 'https://mysakinah.cv/admin';
  const liveDownloadUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/download`
      : 'https://mysakinah.cv/download';
  const [copiedDownloadUrl, setCopiedDownloadUrl] = useState(false);

  const handleCopyAdminUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveAdminUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      flash(isAr ? 'تعذّر النسخ تلقائياً، انسخ الرابط يدوياً.' : 'Copy manually from the box above.', 'err');
    }
  };

  const handleCopyDownloadUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveDownloadUrl);
      setCopiedDownloadUrl(true);
      window.setTimeout(() => setCopiedDownloadUrl(false), 2200);
    } catch {
      flash(isAr ? 'تعذّر النسخ تلقائياً، انسخ الرابط يدوياً.' : 'Copy manually from the box above.', 'err');
    }
  };

  // Update form state
  const [version, setVersion] = useState('v2.3');
  const [category, setCategory] = useState<UpdateCategory>('release');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyAr, setBodyAr] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pinned, setPinned] = useState(true);

  // Custom Duaa form state
  const [duaaTitleEn, setDuaaTitleEn] = useState('');
  const [duaaTitleAr, setDuaaTitleAr] = useState('');
  const [duaaCategory, setDuaaCategory] = useState<Exclude<DuaaCategory, 'all'>>('daily');
  const [duaaArabic, setDuaaArabic] = useState('');
  const [duaaTranslit, setDuaaTranslit] = useState('');
  const [duaaTranslation, setDuaaTranslation] = useState('');
  const [duaaRef, setDuaaRef] = useState('');
  const [duaaCount, setDuaaCount] = useState(1);

  // Custom Adhan form state
  const [adhanNameEn, setAdhanNameEn] = useState('');
  const [adhanNameAr, setAdhanNameAr] = useState('');
  const [adhanLocation, setAdhanLocation] = useState('');
  const [adhanUrl, setAdhanUrl] = useState('');
  const [adhanType, setAdhanType] = useState<'Standard' | 'Fajr' | 'Dua'>('Standard');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const flashTimerRef = useRef<number | null>(null);
  const flash = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setStatusMessage({ kind, text });
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setStatusMessage(null), kind === 'err' ? 6000 : 3600);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        cache: 'no-store',
      });
    } catch {
      // Clear local memory session regardless
    }
    onLogout();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (newPassword.length < 8) {
      setPwMessage({
        kind: 'err',
        text: isAr
          ? 'يجب أن تتكون كلمة المرور الجديدة من ٨ أحرف على الأقل.'
          : 'New password must be at least 8 characters long.',
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwMessage({
        kind: 'err',
        text: isAr ? 'كلمتا المرور غير متطابقتين.' : 'New passwords do not match.',
      });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setPwMessage({
          kind: 'err',
          text:
            data.error ||
            (isAr ? 'تعذّر تغيير كلمة المرور.' : 'Could not update password.'),
        });
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onTokenRotated(data.token);
      setPwMessage({
        kind: 'ok',
        text: isAr
          ? 'تم تحديث كلمة المرور وإلغاء الجلسات الأخرى.'
          : 'Password updated and other sessions signed out.',
      });
    } catch {
      setPwMessage({
        kind: 'err',
        text: isAr ? 'تعذّر الاتصال بالخادم.' : 'Could not reach server.',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const handleDownloadTemplate = () => {
    const template = {
      version: 'v2.3',
      category: 'release' as UpdateCategory,
      date: new Date().toISOString().slice(0, 10),
      pinned: true,
      title: 'New Update Title (English)',
      titleAr: 'عنوان التحديث الجديد (بالعربية)',
      body: 'Write what is new in this release of Sakinah here. Upload this file directly from the Admin Panel.',
      bodyAr: 'اكتب تفاصيل التحديث الجديد لتطبيق سكينة هنا. يمكنك رفع هذا الملف مباشرة من لوحة الإدارة.',
      linkUrl: 'https://mysakinah.cv',
    };
    downloadJsonFile('sakinah update.json', template);
    flash(
      isAr
        ? 'تم تحميل ملف «sakinah update.json»! احفظه على سطح مكتبك ثم ارفعه من زر «رفع ملف».'
        : 'Downloaded "sakinah update.json"! Save it to your Desktop, edit it, and upload it right here.'
    );
  };

  const handleDownloadUpdateZip = async () => {
    try {
      const zip = new JSZip();
      const today = new Date().toISOString().slice(0, 10);
      const template = {
        version: 'v2.3',
        category: 'release' as UpdateCategory,
        date: today,
        pinned: true,
        title: 'New Update Title (English)',
        titleAr: 'عنوان التحديث الجديد (بالعربية)',
        body: 'Write what is new in this release of Sakinah here. Upload this ZIP directly from /admin.',
        bodyAr: 'اكتب تفاصيل التحديث الجديد لتطبيق سكينة هنا. يمكنك رفع هذا الملف مباشرة من لوحة الإدارة.',
        linkUrl: 'https://mysakinah.cv',
      };
      const releaseMeta = {
        version: '2.2.0',
        apkUrl: '',
        updatedAt: today,
      };
      zip.file('public/data/updates.json', JSON.stringify(updates, null, 2));
      zip.file('public/data/sakinah-update-template.json', JSON.stringify(template, null, 2));
      zip.file('public/data/app-release.json', JSON.stringify(releaseMeta, null, 2));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sakinah-update.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      flash(
        isAr
          ? 'تم تحميل ملف «sakinah-update.zip»! عدّل الملفات بداخله ثم ارفعه مباشرة من زر «رفع ملف».'
          : 'Downloaded "sakinah-update.zip"! Edit updates.json inside it and upload it straight back here.'
      );
    } catch {
      flash(
        isAr ? 'تعذّر إنشاء ملف ZIP.' : 'Could not generate the ZIP file.',
        'err'
      );
    }
  };

  const handleImageUpload = (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      flash(
        isAr
          ? 'اختر صورة بصيغة PNG أو JPG أو WebP فقط.'
          : 'Please choose a PNG, JPG, or WebP image.',
        'err'
      );
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      flash(
        isAr ? 'حجم الصورة يتجاوز الحد المسموح (٥ ميجابايت).' : 'Image file exceeds 5 MB limit.',
        'err'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setImageUrl(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handlePublishUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTitleEn = sanitizeTextField(titleEn, 200);
    const safeTitleAr = sanitizeTextField(titleAr, 200);
    const safeBodyEn = sanitizeTextField(bodyEn, 4000);
    const safeBodyAr = sanitizeTextField(bodyAr, 4000);
    if (!safeTitleEn && !safeTitleAr) return;
    if (!safeBodyEn && !safeBodyAr) return;

    const rawLink = linkUrl.trim();
    const safeLink = rawLink ? sanitizeHttpUrl(rawLink) : undefined;
    if (rawLink && !safeLink) {
      flash(
        isAr
          ? 'الرابط غير صالح. استخدم رابط https:// أو http:// فقط.'
          : 'Invalid link URL. Only https:// or http:// links are allowed.',
        'err'
      );
      return;
    }

    const item: SiteUpdate = {
      id: `custom-${Date.now()}`,
      version: sanitizeTextField(version, 40) || 'Update',
      category,
      date: new Date().toISOString().slice(0, 10),
      pinned,
      title: safeTitleEn || safeTitleAr,
      titleAr: safeTitleAr || safeTitleEn,
      body: safeBodyEn || safeBodyAr,
      bodyAr: safeBodyAr || safeBodyEn,
      linkUrl: safeLink,
      imageUrl: sanitizeImageSrc(imageUrl),
    };

    onSaveUpdate(item);
    setTitleEn('');
    setTitleAr('');
    setBodyEn('');
    setBodyAr('');
    setLinkUrl('');
    setImageUrl('');
    flash(isAr ? 'تم نشر التحديث بنجاح!' : 'Update published successfully!');
  };

  const handleAddDuaa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duaaArabic.trim() || (!duaaTitleEn.trim() && !duaaTitleAr.trim())) return;

    const item: DuaaItem = {
      id: `custom-duaa-${Date.now()}`,
      title: duaaTitleEn.trim() || duaaTitleAr.trim(),
      titleAr: duaaTitleAr.trim() || duaaTitleEn.trim(),
      category: duaaCategory,
      arabic: duaaArabic.trim(),
      transliteration: duaaTranslit.trim(),
      translation: duaaTranslation.trim(),
      reference: duaaRef.trim() || 'Verified Reference',
      referenceAr: duaaRef.trim() || 'مرجع موثّق',
      recommendedCount: Math.max(1, duaaCount),
      isCustom: true,
    };

    onSaveCustomDuaa(item);
    setDuaaTitleEn('');
    setDuaaTitleAr('');
    setDuaaArabic('');
    setDuaaTranslit('');
    setDuaaTranslation('');
    setDuaaRef('');
    setDuaaCount(1);
    flash(isAr ? 'تمت إضافة الدعاء إلى المكتبة!' : 'Duaa added to library!');
  };

  const handleAddAdhan = (e: React.FormEvent) => {
    e.preventDefault();
    const url = sanitizeHttpUrl(adhanUrl);
    if (!url) {
      flash(
        isAr ? 'أدخل رابط صوت MP3 صحيح (https://).' : 'Please enter a valid MP3 URL (https://).',
        'err'
      );
      return;
    }
    const safeNameEn = sanitizeTextField(adhanNameEn, 120);
    const safeNameAr = sanitizeTextField(adhanNameAr, 120);
    if (!safeNameEn && !safeNameAr) return;

    const safeLocation = sanitizeTextField(adhanLocation, 120);
    const voice: AdhanVoice = {
      id: `custom-adhan-${Date.now()}`,
      name: safeNameEn || safeNameAr,
      nameAr: safeNameAr || safeNameEn,
      muezzin: safeNameEn || safeNameAr,
      location: safeLocation || 'Custom',
      locationAr: safeLocation || 'مخصص',
      type: adhanType,
      durationHint: 'MP3',
      url,
      description: isAr ? 'صوت أذان مضاف عبر لوحة الإدارة.' : 'Adhan voice added via Admin Panel.',
      descriptionAr: 'صوت أذان مضاف عبر لوحة الإدارة.',
      isCustom: true,
    };

    onSaveCustomAdhan(voice);
    setAdhanNameEn('');
    setAdhanNameAr('');
    setAdhanLocation('');
    setAdhanUrl('');
    flash(isAr ? 'تمت إضافة صوت الأذان بنجاح!' : 'Adhan voice added!');
  };

  const applyParsedUpdates = (
    parsed: unknown,
    extraNote?: string
  ): boolean => {
    if (Array.isArray(parsed)) {
      const valid = parsed
        .map((entry) => normalizeImportedUpdate(entry))
        .filter((item): item is SiteUpdate => item !== null);
      if (valid.length === 0) {
        flash(
          isAr
            ? 'لا توجد تحديثات صالحة داخل هذا الملف.'
            : 'No valid update entries found in this file.',
          'err'
        );
        return false;
      }
      onImportUpdates(valid);
      flash(
        isAr
          ? `تم استيراد ${valid.length} تحديث بنجاح!${extraNote ? ` ${extraNote}` : ''}`
          : `Imported ${valid.length} updates successfully!${extraNote ? ` ${extraNote}` : ''}`
      );
      return true;
    }
    if (parsed && typeof parsed === 'object') {
      const normalized = normalizeImportedUpdate(parsed);
      if (!normalized) {
        flash(
          isAr
            ? 'الملف لا يحتوي على عنوان تحديث صالح (title أو titleAr).'
            : 'File is missing a valid title or titleAr field.',
          'err'
        );
        return false;
      }
      onSaveUpdate(normalized);
      flash(
        isAr
          ? `تم رفع ونشر التحديث بنجاح!${extraNote ? ` ${extraNote}` : ''}`
          : `Update uploaded and published!${extraNote ? ` ${extraNote}` : ''}`
      );
      return true;
    }
    flash(isAr ? 'صيغة ملف JSON غير صالحة.' : 'Invalid JSON file format.', 'err');
    return false;
  };

  // Supports .json (single update object OR array) AND full project .zip archives (parsed safely in-browser)
  const handleImportFile = async (file: File | undefined, _mode: 'replace' | 'add') => {
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const isZipFile =
      lowerName.endsWith('.zip') ||
      file.type === 'application/zip' ||
      file.type === 'application/x-zip-compressed';
    const isJsonFile = lowerName.endsWith('.json') || file.type === 'application/json';

    if (!isZipFile && !isJsonFile) {
      flash(
        isAr
          ? 'هذا الزر يقبل ملفات .json أو .zip فقط. لمشاركة ملف APK، ارفعه على Google Drive أو GitHub وضع الرابط بالأسفل.'
          : 'This button accepts .json or .zip files only. To share an APK, upload it to GitHub or Google Drive and paste the link below.',
        'err'
      );
      return;
    }

    if (isZipFile) {
      if (file.size > MAX_ZIP_BYTES) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
        flash(
          isAr
            ? `حجم ملف ZIP هو ${sizeMb} ميجابايت ويتجاوز الحد (٨٠ ميجابايت).`
            : `This ZIP file is ${sizeMb} MB, which exceeds the 80 MB limit.`,
          'err'
        );
        return;
      }
      setImportingFile(true);
      try {
        const zip = await JSZip.loadAsync(file);
        const entries = Object.values(zip.files).filter(
          (entry) =>
            !entry.dir &&
            !entry.name.includes('__MACOSX/') &&
            !entry.name.split('/').some((seg) => seg === '..')
        );

        const hasAppCode = entries.some((entry) => {
          const rel = stripWrapperDir(entry.name);
          return rel.startsWith('src/') || rel.startsWith('dist/') || rel === 'server.ts';
        });

        // Try known update JSON locations in priority order
        let matchedEntry: JSZip.JSZipObject | undefined;
        for (const candidate of ZIP_UPDATE_CANDIDATES) {
          matchedEntry = entries.find((entry) => {
            const rel = stripWrapperDir(entry.name);
            return rel === candidate || entry.name.toLowerCase() === candidate;
          });
          if (matchedEntry) break;
        }

        // Fallback: look for any non-system .json inside data/ folder
        if (!matchedEntry) {
          matchedEntry = entries.find((entry) => {
            const rel = stripWrapperDir(entry.name);
            return rel.endsWith('.json') && (rel.includes('/data/') || rel.startsWith('data/'));
          });
        }

        if (matchedEntry) {
          const rawText = await matchedEntry.async('string');
          if (rawText.length > MAX_JSON_BYTES) {
            flash(
              isAr
                ? 'ملف التحديثات داخل الأرشيف أكبر من ١٠ ميجابايت.'
                : 'The updates JSON inside this ZIP exceeds the 10 MB limit.',
              'err'
            );
            return;
          }
          const parsed = JSON.parse(rawText) as unknown;
          const note = hasAppCode
            ? isAr
              ? '(ملف الكود src/dist لا يُستبدل تلقائياً — انشره على الاستضافة لتحديث تصميم التطبيق نفسه.)'
              : '(Source files like src/ and dist/ are not executed here — deploy the folder to update app code itself.)'
            : undefined;
          applyParsedUpdates(parsed, note);
          return;
        }

        // No updates.json found — check package.json / metadata.json to pre-fill the form
        const pkgEntry = entries.find((e) => stripWrapperDir(e.name) === 'package.json');
        const metaEntry = entries.find((e) => stripWrapperDir(e.name) === 'metadata.json');
        let prefilled = false;
        if (pkgEntry) {
          const pkgText = await pkgEntry.async('string');
          if (pkgText.length <= 200_000) {
            const pkg = JSON.parse(pkgText) as { version?: string };
            if (typeof pkg.version === 'string' && pkg.version.trim()) {
              setVersion(`v${pkg.version.replace(/^v/i, '')}`);
              prefilled = true;
            }
          }
        }
        if (metaEntry) {
          const metaText = await metaEntry.async('string');
          if (metaText.length <= 200_000) {
            const meta = JSON.parse(metaText) as { name?: string; description?: string };
            if (typeof meta.name === 'string' && meta.name.trim()) {
              setTitleEn(sanitizeTextField(meta.name, 200));
              prefilled = true;
            }
            if (typeof meta.description === 'string' && meta.description.trim()) {
              setBodyEn(sanitizeTextField(meta.description, 4000));
              prefilled = true;
            }
          }
        }
        if (prefilled) {
          flash(
            isAr
              ? 'تمت قراءة ملف ZIP وتعبئة بيانات الإصدار بالأسفل (لم يُعثر على updates.json). راجعها ثم اضغط «نشر التحديث الآن».'
              : 'Read your ZIP and pre-filled the update form below (no updates.json inside). Review it and click Publish Update. Note: app code updates still require deploying to your host.',
            'ok'
          );
          return;
        }

        flash(
          isAr
            ? 'لم يتم العثور على ملف updates.json داخل ملف ZIP.'
            : 'No updates.json or release-notes file was found inside this ZIP.',
          'err'
        );
      } catch {
        flash(
          isAr
            ? 'تعذّرت قراءة ملف ZIP. تأكد أنه ملف مضغوط سليم.'
            : 'Could not read this ZIP file. Please check that it is a valid archive.',
          'err'
        );
      } finally {
        setImportingFile(false);
      }
      return;
    }

    // Standard .json file handling
    if (file.size > MAX_JSON_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      flash(
        isAr
          ? `حجم ملف JSON هو ${sizeMb} ميجابايت ويتجاوز الحد (١٠ ميجابايت). أزل الصور الكبيرة من الملف أو استخدم روابط صور.`
          : `This JSON file is ${sizeMb} MB, which exceeds the 10 MB limit. Remove large embedded images or host them as URLs.`,
        'err'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '')) as unknown;
        applyParsedUpdates(parsed);
      } catch {
        flash(isAr ? 'تعذّر قراءة ملف JSON.' : 'Could not parse JSON file.', 'err');
      }
    };
    reader.readAsText(file);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]';

  const statCards = [
    {
      label: isAr ? 'مرات التثبيت المكتملة' : 'Completed Installs',
      value: stats.installedCount,
      sub: isAr ? 'على هذا الجهاز' : 'On this device',
    },
    {
      label: isAr ? 'نقرات زر التحميل / التثبيت' : 'Download / Install Clicks',
      value: stats.installClicks,
      sub: formatDateTime(stats.lastInstallAt, isAr),
    },
    {
      label: isAr ? 'عدد الزيارات (الجلسات)' : 'App Visits (Sessions)',
      value: stats.sessions,
      sub: formatDateTime(stats.lastVisitAt, isAr),
    },
    {
      label: isAr ? 'مرات تشغيل الأذان' : 'Adhan Plays',
      value: stats.adhanPlays,
      sub: `${adminInfo.cachedAdhansCount}/${adminInfo.totalAdhansCount} ${isAr ? 'محفوظ دون نت' : 'saved offline'}`,
    },
    {
      label: isAr ? 'مرات تشغيل القرآن' : 'Quran Plays',
      value: stats.quranPlays,
      sub: adminInfo.riwayah === 'warsh' ? (isAr ? 'ورش عن نافع' : 'Warsh') : (isAr ? 'حفص عن عاصم' : 'Hafs'),
    },
    {
      label: isAr ? 'التحديثات المنشورة' : 'Published Updates',
      value: updates.length,
      sub: `${customDuaas.length} ${isAr ? 'دعاء مضاف' : 'custom duas'} · ${customAdhans.length} ${isAr ? 'أذان' : 'adhans'}`,
    },
  ];

  const infoRows: Array<{ label: string; value: string }> = [
    { label: isAr ? 'المدينة والبلد' : 'Active City', value: adminInfo.city },
    { label: isAr ? 'المنطقة الزمنية' : 'Timezone', value: adminInfo.timezone },
    { label: isAr ? 'أذان الفجر المعتمد' : 'Fajr Adhan', value: adminInfo.activeFajrAdhan },
    { label: isAr ? 'أذان الصلوات الأربع' : 'Dhuhr–Isha Adhan', value: adminInfo.activeDailyAdhan },
    {
      label: isAr ? 'حالة الإشعارات' : 'Phone Notifications',
      value:
        adminInfo.notificationStatus === 'granted'
          ? isAr ? 'مفعّلة' : 'Enabled'
          : adminInfo.notificationStatus === 'denied'
          ? isAr ? 'مرفوضة من المتصفح' : 'Blocked by browser'
          : adminInfo.notificationStatus === 'unsupported'
          ? isAr ? 'غير مدعومة' : 'Unsupported'
          : isAr ? 'لم تُفعّل بعد' : 'Not enabled yet',
    },
    {
      label: isAr ? 'تذكير الدعاء اليومي' : 'Daily Duaa Alerts',
      value: adminInfo.duaaRemindersEnabled
        ? isAr ? 'مفعّل (٨:٠٠ · ١:٠٠ م · ١٠:٠٠ م)' : 'On (8:00 · 13:00 · 22:00)'
        : isAr ? 'متوقف' : 'Off',
    },
    {
      label: isAr ? 'الصلوات المسجّلة اليوم' : 'Prayers Marked Today',
      value: `${adminInfo.prayersDoneToday} / 5`,
    },
    {
      label: isAr ? 'العلامات المرجعية والمفضلة' : 'Saved Items',
      value: `${adminInfo.bookmarksCount} ${isAr ? 'علامة قرآن' : 'Quran'} · ${adminInfo.duaaFavoritesCount} ${isAr ? 'دعاء' : 'Duaa'}`,
    },
    {
      label: isAr ? 'حالة الاتصال والمظهر' : 'Network & Theme',
      value: `${adminInfo.isOnline ? (isAr ? 'متصل' : 'Online') : (isAr ? 'دون إنترنت' : 'Offline')} · ${adminInfo.darkMode ? (isAr ? 'ليلي' : 'Dark') : (isAr ? 'أخضر فاتح' : 'Light Emerald')}`,
    },
    {
      label: isAr ? 'أول زيارة مسجّلة' : 'First Visit Recorded',
      value: formatDateTime(stats.firstVisitAt, isAr),
    },
  ];

  return (
    <div className="space-y-6 animate-gentle-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>{isAr ? 'لوحة تحكم سكينة' : 'Sakinah Studio'}</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-[var(--text-primary)] leading-tight">
            {isAr ? 'لوحة الإدارة والإحصائيات' : 'Admin Panel & Analytics'}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            {isAr
              ? 'تابع عدد التثبيتات ومعلومات التطبيق، وارفع ملفات التحديث مباشرة من جهازك، أو صدّر updates.json لموقعك mysakinah.cv.'
              : 'Track installs and device details, upload update JSON files straight from your computer, or export updates.json for mysakinah.cv.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onBackToUpdates}
            className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-muted)] cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            {isAr ? 'معاينة صفحة التحديثات' : 'View Updates Feed'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-red-500/35 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isAr ? 'قفل / خروج' : 'Lock Panel'}</span>
          </button>
        </div>
      </div>

      {/* Direct Admin & Phone Download URL Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Link2 className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'الرابط الخاص للوحة الإدارة' : 'Private Admin Link'}</span>
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)] truncate" dir="ltr">
              {liveAdminUrl}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isAr ? 'مخفية عن العامة: mysakinah.cv/admin' : 'Hidden from public: mysakinah.cv/admin'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAdminUrl}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--bg-accent-soft)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedUrl ? <Check className="w-4 h-4 text-[var(--accent)]" /> : <Copy className="w-4 h-4" />}
            <span>{copiedUrl ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'رابط التحميل المباشر للهاتف' : 'Direct Phone Download Link'}</span>
            </div>
            <p className="text-sm font-medium text-[var(--text-primary)] truncate" dir="ltr">
              {liveDownloadUrl}
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {isAr
                ? 'أضف ANDROID_APK_URL في Secrets للتحميل التلقائي لملف APK.'
                : 'Set ANDROID_APK_URL in Secrets for automatic APK download.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyDownloadUrl}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copiedDownloadUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedDownloadUrl ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الرابط' : 'Copy Link')}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role={statusMessage.kind === 'err' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-start gap-2 leading-relaxed ${
            statusMessage.kind === 'err'
              ? 'bg-red-500/12 border border-red-500/35 text-red-700 dark:text-red-300'
              : 'bg-[var(--accent)] text-white'
          }`}
        >
          {statusMessage.kind === 'err' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <Check className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-[var(--border-subtle)]">
        {([
          ['overview', isAr ? 'الإحصائيات والمعلومات' : 'Overview & Stats'],
          ['updates', isAr ? 'نشر / رفع تحديث' : 'Updates'],
          ['duaa', isAr ? 'إضافة دعاء' : 'Custom Duaas'],
          ['adhan', isAr ? 'أصوات الأذان' : 'Adhan Voices'],
          ['backup', isAr ? 'تصدير / استيراد' : 'Export / Backup'],
        ] as Array<[AdminSection, string]>).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSection(key)}
            className={`px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer min-h-[44px] ${
              section === key
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 0: OVERVIEW & REAL LOCAL ANALYTICS */}
      {section === 'overview' && (
        <div className="space-y-5">
          {/* Honest Local-Only Notice */}
          <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/25 px-4 py-3 text-xs text-[var(--accent)] leading-relaxed flex items-start gap-2.5">
            <BarChart3 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? 'هذه الأرقام حقيقية وتُسجَّل محلياً في هذا المتصفح فقط (بدون قاعدة بيانات خارجية). لمعرفة إجمالي التحميلات من جميع الزوار حول العالم، اربط التطبيق بقاعدة بيانات سحابية أو خدمة تحليلات.'
                : 'These numbers are real counts recorded on this browser/device only (no backend database connected). To count downloads across all visitors worldwide, connect a cloud database or analytics tool.'}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
            {statCards.map((card) => (
              <div
                key={card.label}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-1.5"
              >
                <p className="text-xs text-[var(--text-muted)] font-medium leading-snug">
                  {card.label}
                </p>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] tabular-nums leading-none">
                  {card.value}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">{card.sub}</p>
              </div>
            ))}
          </div>

          {/* Detailed App & Device Information */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {isAr ? 'معلومات التطبيق والجهاز' : 'App & Device Information'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  const fresh = resetLocalStats();
                  setStats(fresh);
                  flash(isAr ? 'تم تصفير العدادات المحلية.' : 'Local counters reset.');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تصفير العدادات' : 'Reset Stats'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-[var(--border-subtle)]">
              {infoRows.map((row) => (
                <div
                  key={row.label}
                  className="bg-[var(--bg-surface)] px-5 py-3.5 flex items-center justify-between gap-4 text-xs"
                >
                  <span className="text-[var(--text-muted)] font-medium shrink-0">{row.label}</span>
                  <span className="text-[var(--text-primary)] font-semibold text-end truncate">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Ready-to-Use Template File Download Card */}
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <FileJson className="w-4 h-4" />
                <span>
                  {isAr ? 'ملف قالب التحديث لسطح المكتب' : 'Desktop Update Template File'}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {isAr
                  ? 'لا يمكنني وضع ملف مباشرة على سطح مكتبك، لذلك حمّل ملف «sakinah update.json» بنقرة واحدة واحفظه على سطح المكتب لتعديله ورفعه مباشرة من تبويب التحديثات.'
                  : 'I cannot save files directly onto your computer Desktop, so click below to download "sakinah update.json", move it to your Desktop, edit it anytime, and upload it directly in the Updates tab.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? 'تحميل ملف التحديث' : 'Download Template'}</span>
            </button>
          </div>

          {/* Admin Password & Security Card */}
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
              <Lock className="w-4 h-4" />
              <span>{isAr ? 'أمان لوحة الإدارة وكلمة المرور' : 'Admin Password & Security'}</span>
            </div>

            {adminEnvManaged ? (
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {isAr
                  ? 'كلمة مرور لوحة الإدارة مُدارة ومقفلة عبر متغير البيئة السري ADMIN_PASSWORD على الخادم. لتغييرها، عدّلها في إعدادات الأسرار (Settings → Secrets).'
                  : 'Your admin password is managed securely via the server ADMIN_PASSWORD secret. To update it, edit the secret in Settings → Secrets and restart.'}
              </p>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder={isAr ? 'كلمة المرور الحالية' : 'Current password'}
                    required
                    maxLength={128}
                    className={inputClass}
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={isAr ? 'كلمة المرور الجديدة (٨+)' : 'New password (8+ chars)'}
                    required
                    minLength={8}
                    maxLength={128}
                    className={inputClass}
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder={isAr ? 'تأكيد الجديدة' : 'Confirm new password'}
                    required
                    minLength={8}
                    maxLength={128}
                    className={inputClass}
                  />
                </div>
                {pwMessage && (
                  <p
                    role="status"
                    className={`text-xs font-medium ${
                      pwMessage.kind === 'ok'
                        ? 'text-[var(--accent)]'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {pwMessage.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={pwBusy}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-accent-soft)] disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
                  <span>{isAr ? 'تحديث كلمة المرور' : 'Update Password'}</span>
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {/* TAB 1: PUBLISH / UPLOAD UPDATES */}
      {section === 'updates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            {/* One-Click Upload Update File from Desktop */}
            <div className="rounded-2xl bg-[var(--bg-accent-soft)] border border-[var(--accent)]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {isAr ? 'رفع ملف التحديث مباشرة (.zip أو .json)' : 'Upload Update File (.zip or .json)'}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {isAr
                    ? 'ارفع ملف .zip مباشرة لاستخراج تحديثات public/data/updates.json بأمان، أو ملف .json جاهز.'
                    : 'Drop your .zip archive to safely import its updates.json notes, or upload a .json release file.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <input
                  ref={quickUploadRef}
                  type="file"
                  accept="application/json,.json,application/zip,.zip"
                  className="hidden"
                  onChange={(e) => {
                    void handleImportFile(e.target.files?.[0], 'add');
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={importingFile}
                  onClick={() => quickUploadRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{importingFile ? (isAr ? 'جاري القراءة…' : 'Reading…') : (isAr ? 'رفع ملف' : 'Upload File')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadUpdateZip()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--bg-surface)] text-[var(--accent)] border border-[var(--accent)]/35 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تحميل ZIP' : 'Get ZIP'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] text-xs font-semibold hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>{isAr ? 'قالب JSON' : 'JSON'}</span>
                </button>
              </div>
            </div>

            <form
              onSubmit={handlePublishUpdate}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 md:p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {isAr ? 'أو اكتب تحديثاً جديداً' : 'Or Write a New Update'}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? 'رقم الإصدار' : 'Version Tag'}
                  </label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="v2.3"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? 'النوع' : 'Category'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as UpdateCategory)}
                    className={inputClass}
                  >
                    <option value="release">{isAr ? 'إصدار جديد' : 'Release'}</option>
                    <option value="feature">{isAr ? 'ميزة جديدة' : 'Feature'}</option>
                    <option value="content">{isAr ? 'محتوى' : 'Content'}</option>
                    <option value="notice">{isAr ? 'تنبيه' : 'Notice'}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? 'العنوان (بالإنجليزية)' : 'Title (English)'}
                </label>
                <input
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="e.g. Faster Adhan Alerts & New Themes"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? 'العنوان (بالعربية)' : 'Title (Arabic)'}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  placeholder="مثال: تحسين إشعارات الأذان والمظهر الأخضر"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? 'تفاصيل التحديث (بالإنجليزية)' : 'Update Notes (English)'}
                </label>
                <textarea
                  rows={3}
                  value={bodyEn}
                  onChange={(e) => setBodyEn(e.target.value)}
                  placeholder="Describe what is new in this release..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  {isAr ? 'تفاصيل التحديث (بالعربية)' : 'Update Notes (Arabic)'}
                </label>
                <textarea
                  rows={3}
                  dir="rtl"
                  value={bodyAr}
                  onChange={(e) => setBodyAr(e.target.value)}
                  placeholder="اكتب تفاصيل التحديث الجديد هنا..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? 'رابط اختياري (APK / موقع)' : 'Optional Link URL'}
                  </label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://mysakinah.cv"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {isAr ? 'رفع صورة للتحديث (اختياري)' : 'Upload Image (Optional)'}
                  </label>
                  <label className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-dashed border-[var(--accent)]/40 text-xs font-semibold text-[var(--accent)] cursor-pointer hover:bg-[var(--bg-accent-soft)] transition-colors min-h-[42px]">
                    <ImageIcon className="w-4 h-4" />
                    <span>{imageUrl ? (isAr ? 'تغيير الصورة' : 'Change Image') : (isAr ? 'اختر صورة' : 'Choose Image')}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              {imageUrl && (
                <div className="relative rounded-xl overflow-hidden border border-[var(--border-subtle)] max-h-40">
                  <img src={imageUrl} alt="Preview" className="w-full h-40 object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    aria-label="Remove image"
                    className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="accent-[var(--accent)] w-4 h-4"
                />
                <Pin className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>{isAr ? 'تثبيت في أعلى قائمة التحديثات' : 'Pin to top of updates feed'}</span>
              </label>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors cursor-pointer min-h-[46px]"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'نشر التحديث الآن' : 'Publish Update'}</span>
              </button>
            </form>
          </div>

          {/* Published List */}
          <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {isAr ? `التحديثات المنشورة (${updates.length})` : `Published Updates (${updates.length})`}
            </h3>
            <div className="divide-y divide-[var(--border-subtle)]">
              {updates.map((u) => (
                <div key={u.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                      {u.version} · {u.date}
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {isAr ? u.titleAr || u.title : u.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteUpdate(u.id)}
                    aria-label="Delete update"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-500/10 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM DUAAS */}
      {section === 'duaa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddDuaa}
            className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 md:p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isAr ? 'إضافة دعاء صحيح' : 'Add Verified Duaa'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={duaaTitleEn}
                onChange={(e) => setDuaaTitleEn(e.target.value)}
                placeholder={isAr ? 'العنوان بالإنجليزية' : 'Title (English)'}
                className={inputClass}
              />
              <input
                type="text"
                dir="rtl"
                value={duaaTitleAr}
                onChange={(e) => setDuaaTitleAr(e.target.value)}
                placeholder={isAr ? 'العنوان بالعربية' : 'Title (Arabic)'}
                className={inputClass}
              />
            </div>

            <textarea
              rows={3}
              dir="rtl"
              lang="ar"
              value={duaaArabic}
              onChange={(e) => setDuaaArabic(e.target.value)}
              placeholder={isAr ? 'النص العربي الصحيح للدعاء…' : 'Exact Arabic text of the supplication…'}
              className={`${inputClass} font-arabic text-lg`}
            />

            <textarea
              rows={2}
              value={duaaTranslation}
              onChange={(e) => setDuaaTranslation(e.target.value)}
              placeholder={isAr ? 'الترجمة الإنجليزية (اختياري)' : 'Verified English translation'}
              className={inputClass}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={duaaCategory}
                onChange={(e) => setDuaaCategory(e.target.value as Exclude<DuaaCategory, 'all'>)}
                className={inputClass}
              >
                <option value="morning-evening">{isAr ? 'الصباح والمساء' : 'Morning & Evening'}</option>
                <option value="quranic">{isAr ? 'قرآنية' : 'Quranic'}</option>
                <option value="prayer">{isAr ? 'الصلاة والأذان' : 'Prayer'}</option>
                <option value="daily">{isAr ? 'يومية' : 'Daily'}</option>
                <option value="mercy">{isAr ? 'المغفرة' : 'Mercy'}</option>
                <option value="family">{isAr ? 'الأسرة' : 'Family'}</option>
                <option value="sleep">{isAr ? 'النوم' : 'Sleep'}</option>
                <option value="travel">{isAr ? 'السفر' : 'Travel'}</option>
                <option value="hajj">{isAr ? 'الحج والذكر' : 'Hajj'}</option>
              </select>

              <input
                type="text"
                value={duaaRef}
                onChange={(e) => setDuaaRef(e.target.value)}
                placeholder={isAr ? 'المرجع (مثال: البخاري 6306)' : 'Reference (e.g. Bukhari 6306)'}
                className={inputClass}
              />

              <input
                type="number"
                min={1}
                max={100}
                value={duaaCount}
                onChange={(e) => setDuaaCount(Number(e.target.value) || 1)}
                placeholder="1"
                className={inputClass}
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer min-h-[46px]"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إضافة الدعاء' : 'Add to Duaa Library'}</span>
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {isAr ? `الأدعية المضافة (${customDuaas.length})` : `Custom Duaas (${customDuaas.length})`}
            </h3>
            {customDuaas.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                {isAr ? 'لم تتم إضافة أدعية خاصة بعد.' : 'No custom Duaas added yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {customDuaas.map((d) => (
                  <div key={d.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {isAr ? d.titleAr : d.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">{d.reference}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomDuaa(d.id)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-500/10 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM ADHAN VOICES */}
      {section === 'adhan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddAdhan}
            className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 md:p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isAr ? 'إضافة صوت أذان نقي (MP3)' : 'Add Clear Adhan Voice (MP3)'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={adhanNameEn}
                onChange={(e) => setAdhanNameEn(e.target.value)}
                placeholder={isAr ? 'اسم المؤذن (إنجليزي)' : 'Muezzin Name (English)'}
                className={inputClass}
              />
              <input
                type="text"
                dir="rtl"
                value={adhanNameAr}
                onChange={(e) => setAdhanNameAr(e.target.value)}
                placeholder={isAr ? 'اسم المؤذن (عربي)' : 'Muezzin Name (Arabic)'}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={adhanLocation}
                onChange={(e) => setAdhanLocation(e.target.value)}
                placeholder={isAr ? 'البلد / المدينة' : 'Country / City'}
                className={inputClass}
              />
              <select
                value={adhanType}
                onChange={(e) => setAdhanType(e.target.value as 'Standard' | 'Fajr' | 'Dua')}
                className={inputClass}
              >
                <option value="Standard">{isAr ? 'أذان قياسي' : 'Standard'}</option>
                <option value="Fajr">{isAr ? 'أذان الفجر' : 'Fajr'}</option>
                <option value="Dua">{isAr ? 'دعاء بعد الأذان' : 'Dua'}</option>
              </select>
            </div>

            <input
              type="url"
              value={adhanUrl}
              onChange={(e) => setAdhanUrl(e.target.value)}
              placeholder="https://example.com/adhan.mp3"
              className={inputClass}
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer min-h-[46px]"
            >
              <Volume2 className="w-4 h-4" />
              <span>{isAr ? 'حفظ صوت الأذان' : 'Save Adhan Voice'}</span>
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {isAr ? `الأصوات المضافة (${customAdhans.length})` : `Custom Voices (${customAdhans.length})`}
            </h3>
            {customAdhans.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                {isAr ? 'لا توجد أصوات مخصصة بعد.' : 'No custom Adhan voices added yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {customAdhans.map((v) => (
                  <div key={v.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {isAr ? v.nameAr : v.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">{v.location}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onPlayAdhanVoice(v)}
                        aria-label="Test voice"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-[var(--accent)] hover:bg-[var(--bg-accent-soft)] cursor-pointer"
                      >
                        <Play className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustomAdhan(v.id)}
                        aria-label="Delete voice"
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: EXPORT / IMPORT BACKUP */}
      {section === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isAr ? 'قالب تحديث جاهز' : 'Update Template'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {isAr
                ? 'حمّل ملف sakinah-update-template.json لسطح مكتبك لتعديله ورفعه مباشرة من لوحة الإدارة.'
                : 'Download a single update JSON template to save on your Desktop and edit anytime.'}
            </p>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-accent-soft)] cursor-pointer min-h-[46px]"
            >
              <FileJson className="w-4 h-4" />
              <span>{isAr ? 'تحميل القالب' : 'Download Template'}</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isAr ? 'تصدير updates.json' : 'Export updates.json'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {isAr
                ? 'حمّل ملف updates.json الكامل وضعه في public/data/ على GitHub لتصل التحديثات لجميع زوار mysakinah.cv.'
                : 'Download all updates and replace public/data/updates.json in your repo to publish for all visitors on mysakinah.cv.'}
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadUpdateZip()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer min-h-[46px]"
              >
                <Download className="w-4 h-4" />
                <span>{isAr ? 'تحميل sakinah-update.zip' : 'Download sakinah-update.zip'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadJsonFile('updates.json', updates);
                  flash(isAr ? 'تم تنزيل updates.json' : 'Downloaded updates.json');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-semibold hover:bg-[var(--bg-accent-soft)] cursor-pointer min-h-[42px]"
              >
                <FileJson className="w-4 h-4" />
                <span>{isAr ? 'تحميل updates.json فقط' : 'Download updates.json only'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {isAr ? 'استيراد من ملف (.zip أو .json)' : 'Import ZIP or JSON'}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {isAr
                ? 'ارفع أرشيف .zip لاستخراج updates.json بأمان، أو اختر ملف .json مباشرة.'
                : 'Upload your project .zip to safely extract updates.json, or pick a .json file directly.'}
            </p>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json,application/zip,.zip"
              className="hidden"
              onChange={(e) => {
                void handleImportFile(e.target.files?.[0], 'replace');
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={importingFile}
              onClick={() => importInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-accent-soft)] disabled:opacity-60 cursor-pointer min-h-[46px]"
            >
              <Upload className="w-4 h-4" />
              <span>{importingFile ? (isAr ? 'جاري القراءة…' : 'Reading…') : (isAr ? 'اختيار ملف ZIP أو JSON' : 'Choose ZIP or JSON')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
