import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, ShieldCheck } from 'lucide-react';
import type { AppLanguage } from '../types';

interface AdminAuthGateProps {
  lang: AppLanguage;
  token: string | null;
  onAuthenticated: (token: string, envManaged: boolean) => void;
  onCancel: () => void;
  children: React.ReactNode;
}

export function AdminAuthGate({
  lang,
  token,
  onAuthenticated,
  onCancel,
  children,
}: AdminAuthGateProps) {
  const isAr = lang === 'ar';
  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envManaged, setEnvManaged] = useState(false);
  const [verified, setVerified] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkStatus() {
      setChecking(true);
      try {
        const res = await fetch('/api/admin/status', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store',
        });
        if (!res.ok) throw new Error('Status check failed');
        const data = (await res.json()) as {
          setupRequired: boolean;
          envManaged: boolean;
          authenticated: boolean;
        };
        if (cancelled) return;
        setSetupRequired(data.setupRequired);
        setEnvManaged(data.envManaged);
        setVerified(data.authenticated);
        if (data.authenticated && token) {
          onAuthenticated(token, data.envManaged);
        }
      } catch {
        if (!cancelled) {
          setError(
            isAr
              ? 'تعذّر الاتصال بخادم التحقق الأمني. تأكد من تشغيل الخادم.'
              : 'Could not reach the authentication server. Please try again.'
          );
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }
    void checkStatus();
    return () => {
      cancelled = true;
    };
    // Run on mount or when token changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (setupRequired) {
      if (password.length < 8) {
        setError(
          isAr
            ? 'يجب أن تتكون كلمة المرور من ٨ أحرف على الأقل.'
            : 'Password must be at least 8 characters long.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          isAr ? 'كلمتا المرور غير متطابقتين.' : 'Passwords do not match.'
        );
        return;
      }
    } else if (!password) {
      setError(isAr ? 'أدخل كلمة المرور.' : 'Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
        cache: 'no-store',
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
        setupRequired?: boolean;
      };
      if (!res.ok || !data.token) {
        if (data.setupRequired) setSetupRequired(true);
        setError(
          data.error ||
            (isAr ? 'كلمة المرور غير صحيحة.' : 'Incorrect password.')
        );
        return;
      }
      setPassword('');
      setConfirmPassword('');
      setSetupRequired(false);
      setVerified(true);
      onAuthenticated(data.token, envManaged);
    } catch {
      setError(
        isAr
          ? 'حدث خطأ أثناء التحقق. حاول مرة أخرى.'
          : 'Verification failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="max-w-md mx-auto py-20 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--accent)]" />
        <p className="text-sm">{isAr ? 'جاري التحقق الأمني…' : 'Verifying access…'}</p>
      </div>
    );
  }

  if (verified && token) {
    return <>{children}</>;
  }

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12 animate-gentle-in">
      <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-accent-soft)] text-[var(--accent)] mx-auto flex items-center justify-center">
            {setupRequired ? <ShieldCheck className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)] leading-tight">
            {setupRequired
              ? isAr
                ? 'تعيين كلمة مرور الإدارة'
                : 'Set Admin Password'
              : isAr
              ? 'تسجيل دخول الإدارة'
              : 'Admin Sign In'}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {setupRequired
              ? isAr
                ? 'الإعداد الأول لمرة واحدة فقط: اختر كلمة مرور قوية (٨ أحرف على الأقل) لقفل لوحة الإدارة على الخادم.'
                : 'One-time first-run setup: choose a strong password (8+ characters) to lock your Admin Panel on the server.'
              : isAr
              ? 'أدخل كلمة مرور لوحة الإدارة الخاصة بك للمتابعة.'
              : 'Enter your private admin password to unlock this panel.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="admin-pass-input"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              {setupRequired
                ? isAr
                  ? 'كلمة المرور الجديدة'
                  : 'New Password'
                : isAr
                ? 'كلمة المرور'
                : 'Password'}
            </label>
            <div className="relative">
              <input
                id="admin-pass-input"
                type={showPass ? 'text' : 'password'}
                autoComplete={setupRequired ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={setupRequired ? 8 : 1}
                maxLength={128}
                placeholder="••••••••"
                className={`w-full py-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                  isAr ? 'pl-11 pr-4' : 'pr-11 pl-4'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className={`absolute top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer ${
                  isAr ? 'left-1.5' : 'right-1.5'
                }`}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {setupRequired && (
            <div className="space-y-1.5">
              <label
                htmlFor="admin-pass-confirm"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                {isAr ? 'تأكيد كلمة المرور' : 'Confirm Password'}
              </label>
              <input
                id="admin-pass-confirm"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                maxLength={128}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-muted)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 min-h-[46px] rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {setupRequired
                ? isAr
                  ? 'حفظ وقفل لوحة الإدارة'
                  : 'Create Password & Unlock'
                : isAr
                ? 'دخول'
                : 'Sign In'}
            </span>
          </button>
        </form>

        <div className="text-center pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
          >
            {isAr ? 'العودة إلى الصفحة الرئيسية' : 'Back to Home'}
          </button>
        </div>
      </div>
    </div>
  );
}
