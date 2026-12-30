import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, MapPin, Navigation, Search, X } from 'lucide-react';
import { UI_TEXT } from '../data/i18n';
import {
  inferMethodForCountry,
  searchGlobalCities,
  WORLD_CITIES,
} from '../data/locations';
import type { AppLanguage, CityLocation } from '../types';

interface LocationModalProps {
  open: boolean;
  lang: AppLanguage;
  currentLocation: CityLocation;
  onClose: () => void;
  onSelect: (location: CityLocation) => void;
}

export function LocationModal({
  open,
  lang,
  currentLocation,
  onClose,
  onSelect,
}: LocationModalProps) {
  const t = UI_TEXT[lang];
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<CityLocation[]>([]);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [gpsError, setGpsError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setRemoteResults([]);
      return;
    }
    setGpsStatus('idle');
    setGpsError('');
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setRemoteResults([]);
      setSearchingRemote(false);
      return;
    }

    let cancelled = false;
    setSearchingRemote(true);
    const timer = setTimeout(async () => {
      const results = await searchGlobalCities(trimmed);
      if (!cancelled) {
        setRemoteResults(results);
        setSearchingRemote(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_CITIES;
    return WORLD_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.countryCode.toLowerCase() === q
    );
  }, [query]);

  const combinedResults = useMemo(() => {
    const seen = new Set<string>();
    const out: CityLocation[] = [];
    for (const item of [...localMatches, ...remoteResults]) {
      const key = `${item.city.toLowerCase()}-${item.countryCode.toLowerCase()}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(item);
      }
    }
    return out;
  }, [localMatches, remoteResults]);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setGpsError(t.gpsNotSupported);
      return;
    }
    setGpsStatus('loading');
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let city = lang === 'ar' ? 'الموقع الحالي' : 'Current Location';
        let country = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'E' : 'W'}`;
        let countryCode = 'XX';
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=${lang}`,
            { signal: controller.signal }
          );
          clearTimeout(timer);
          if (res.ok) {
            const data = (await res.json()) as {
              city?: string;
              locality?: string;
              countryName?: string;
              countryCode?: string;
            };
            city = data.city || data.locality || city;
            country = data.countryName || country;
            countryCode = (data.countryCode || 'XX').toUpperCase();
          }
        } catch {
          // Coordinates still calculate accurately
        }

        setGpsStatus('idle');
        onSelect({
          id: `gps-${lat.toFixed(3)}-${lng.toFixed(3)}`,
          city,
          country,
          countryCode,
          latitude: lat,
          longitude: lng,
          timezone,
          method: inferMethodForCountry(countryCode),
        });
        onClose();
      },
      (err) => {
        setGpsStatus('error');
        setGpsError(err.code === err.PERMISSION_DENIED ? t.gpsDenied : t.gpsUnavailable);
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.chooseLocation}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg max-h-[86vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] leading-tight">
              {t.chooseLocation}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{t.chooseLocationSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--border-subtle)] space-y-3">
          <div className="relative">
            <Search
              className={`w-4 h-4 text-[var(--text-muted)] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                lang === 'ar' ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchCityPlaceholder}
              className={`w-full py-2.5 rounded-xl bg-[var(--bg-muted)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)] ${
                lang === 'ar' ? 'pr-10 pl-4' : 'pl-10 pr-4'
              }`}
            />
          </div>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={gpsStatus === 'loading'}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--bg-accent-soft)] text-[var(--accent)] text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
          >
            {gpsStatus === 'loading' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Navigation className="w-4 h-4" />
            )}
            <span>
              {gpsStatus === 'loading' ? t.detectingLocation : t.useCurrentLocation}
            </span>
          </button>

          {gpsError && (
            <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
              {gpsError}
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {typeof navigator !== 'undefined' && !navigator.onLine && (
            <div className="px-5 py-2.5 text-xs text-[var(--text-muted)] bg-[var(--bg-muted)]/60">
              {t.offlineCityNote}
            </div>
          )}

          {searchingRemote && (
            <div className="px-5 py-3 flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              {t.searchingWorldwide}
            </div>
          )}

          {combinedResults.length === 0 && !searchingRemote ? (
            <div className="px-5 py-10 text-center text-sm text-[var(--text-muted)]">
              {t.noCityFound}
            </div>
          ) : (
            combinedResults.map((loc) => {
              const selected =
                loc.city === currentLocation.city && loc.country === currentLocation.country;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelect(loc);
                    onClose();
                  }}
                  className={`w-full px-5 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  } ${
                    selected ? 'bg-[var(--bg-accent-soft)]' : 'hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <MapPin
                      className={`w-4 h-4 shrink-0 ${
                        selected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {loc.city}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {loc.country} · {loc.timezone.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>
                  {selected && (
                    <span className="text-xs font-medium text-[var(--accent)] shrink-0">
                      {t.activeLabel}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
