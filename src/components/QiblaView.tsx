import { useEffect, useState } from 'react';
import { Compass, MapPin, Navigation2, RotateCcw } from 'lucide-react';
import { toEasternArabicDigits, UI_TEXT } from '../data/i18n';
import {
  computeDistanceToKaabaKm,
  computeQiblaBearing,
  formatCompassCardinal,
  KAABA_COORDS,
} from '../services/prayerService';
import type { AppLanguage, CityLocation } from '../types';

interface QiblaViewProps {
  lang: AppLanguage;
  location: CityLocation;
  onOpenLocation: () => void;
}

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
  webkitCompassHeading?: number;
}

export function QiblaView({ lang, location, onOpenLocation }: QiblaViewProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === 'ar';

  const bearing = computeQiblaBearing(location.latitude, location.longitude);
  const cardinal = formatCompassCardinal(bearing, lang);
  const distanceKm = computeDistanceToKaabaKm(location.latitude, location.longitude);
  const distanceMi = distanceKm * 0.621371;

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorMessage, setSensorMessage] = useState<string>('');
  const [manualNorthOffset, setManualNorthOffset] = useState(0);

  const effectiveHeading = sensorActive && deviceHeading !== null ? deviceHeading : manualNorthOffset;
  const dialRotation = -effectiveHeading;
  const qiblaRelative = (((bearing - effectiveHeading) % 360) + 360) % 360;
  const angleDiffFromTop = Math.min(qiblaRelative, 360 - qiblaRelative);
  const isFacingQibla = angleDiffFromTop <= 5;

  useEffect(() => {
    if (!sensorActive) return;

    const handleOrientation = (event: Event) => {
      const e = event as IOSDeviceOrientationEvent;
      let heading: number | null = null;
      if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) {
        heading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
        heading = (360 - e.alpha) % 360;
      }
      if (heading !== null) {
        setDeviceHeading(heading);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [sensorActive]);

  const handleEnableCompass = async () => {
    setSensorMessage('');
    const OrientationEvent = window.DeviceOrientationEvent as unknown as
      | IOSDeviceOrientationEvent
      | undefined;
    if (!OrientationEvent) {
      setSensorMessage(t.noSensorMsg);
      return;
    }

    if (typeof OrientationEvent.requestPermission === 'function') {
      try {
        const res = await OrientationEvent.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
        } else {
          setSensorMessage(t.permissionDeniedMsg);
        }
      } catch {
        setSensorMessage(t.noSensorMsg);
      }
    } else {
      setSensorActive(true);
      setTimeout(() => {
        setDeviceHeading((curr) => {
          if (curr === null) {
            setSensorMessage(t.noSensorMsg);
          }
          return curr;
        });
      }, 1500);
    }
  };

  const project = (lat: number, lon: number) => ({
    x: ((lon + 180) / 360) * 600,
    y: ((90 - lat) / 180) * 300,
  });
  const cityPt = project(location.latitude, location.longitude);
  const kaabaPt = project(KAABA_COORDS.latitude, KAABA_COORDS.longitude);
  const midX = (cityPt.x + kaabaPt.x) / 2;
  const midY = Math.min(cityPt.y, kaabaPt.y) - Math.min(60, Math.abs(cityPt.x - kaabaPt.x) * 0.25);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold text-[var(--text-primary)] leading-tight">
            {t.qiblaTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {t.qiblaSubtitle} · {location.city}, {location.country}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenLocation}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors self-start sm:self-auto cursor-pointer whitespace-nowrap"
        >
          <MapPin className="w-4 h-4 text-[var(--accent)]" />
          <span>{location.city}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-7 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 md:p-10 flex flex-col items-center justify-center gap-6">
          <div className="text-center space-y-1">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              {isFacingQibla && (sensorActive || manualNorthOffset !== 0)
                ? t.alignedKaaba
                : t.clockwiseNorth}
            </p>
            <p className="font-display text-5xl font-semibold text-[var(--text-primary)] tabular-nums leading-none">
              <span dir="ltr">
                {bearing.toFixed(1)}°
              </span>{' '}
              <span className="text-2xl text-[var(--accent)]">{cardinal}</span>
            </p>
          </div>

          <div className="relative w-72 h-72 sm:w-80 sm:h-80 select-none">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
              <div
                className={`w-0 h-0 border-l-[7px] border-r-[7px] border-b-[11px] border-l-transparent border-r-transparent transition-colors ${
                  isFacingQibla ? 'border-b-[var(--accent)]' : 'border-b-[var(--text-muted)]'
                }`}
              />
            </div>

            <svg
              viewBox="0 0 320 320"
              className="w-full h-full transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${dialRotation}deg)` }}
            >
              <circle
                cx="160"
                cy="160"
                r="146"
                fill="var(--bg-canvas)"
                stroke={isFacingQibla ? 'var(--accent)' : 'var(--border-subtle)'}
                strokeWidth={isFacingQibla ? '3' : '1.5'}
              />
              <circle
                cx="160"
                cy="160"
                r="116"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {Array.from({ length: 72 }).map((_, i) => {
                const deg = i * 5;
                const isMajor = deg % 90 === 0;
                const isMid = deg % 30 === 0;
                const r1 = isMajor ? 132 : isMid ? 136 : 140;
                const r2 = 146;
                const rad = ((deg - 90) * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={160 + r1 * Math.cos(rad)}
                    y1={160 + r1 * Math.sin(rad)}
                    x2={160 + r2 * Math.cos(rad)}
                    y2={160 + r2 * Math.sin(rad)}
                    stroke={isMajor ? 'var(--text-primary)' : 'var(--text-muted)'}
                    strokeWidth={isMajor ? '2' : isMid ? '1.3' : '0.8'}
                    opacity={isMajor ? 0.9 : 0.45}
                  />
                );
              })}

              <text x="160" y="42" textAnchor="middle" fill="var(--accent)" fontSize="16" fontWeight="700">
                {isAr ? 'ش' : 'N'}
              </text>
              <text x="278" y="166" textAnchor="middle" fill="var(--text-secondary)" fontSize="14" fontWeight="600">
                {isAr ? 'ق' : 'E'}
              </text>
              <text x="160" y="290" textAnchor="middle" fill="var(--text-secondary)" fontSize="14" fontWeight="600">
                {isAr ? 'ج' : 'S'}
              </text>
              <text x="42" y="166" textAnchor="middle" fill="var(--text-secondary)" fontSize="14" fontWeight="600">
                {isAr ? 'غ' : 'W'}
              </text>

              <g transform={`rotate(${bearing} 160 160)`}>
                <line
                  x1="160"
                  y1="160"
                  x2="160"
                  y2="46"
                  stroke="var(--accent)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <g transform="translate(145, 22)">
                  <rect x="0" y="0" width="30" height="30" rx="6" fill="#14211C" stroke="var(--brass)" strokeWidth="2" />
                  <line x1="2" y1="10" x2="28" y2="10" stroke="var(--brass)" strokeWidth="2.5" />
                </g>
              </g>

              <circle cx="160" cy="160" r="9" fill="var(--accent)" />
              <circle cx="160" cy="160" r="4" fill="#ffffff" />
            </svg>
          </div>

          <div className="w-full max-w-sm space-y-4">
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={sensorActive ? () => setSensorActive(false) : handleEnableCompass}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>{sensorActive ? t.pauseLiveCompass : t.enableLiveCompass}</span>
              </button>
              {manualNorthOffset !== 0 && !sensorActive && (
                <button
                  type="button"
                  onClick={() => setManualNorthOffset(0)}
                  aria-label={t.reset}
                  className="w-10 h-10 rounded-xl bg-[var(--bg-muted)] text-[var(--text-secondary)] flex items-center justify-center hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>

            {!sensorActive && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{t.manualNorthRotation}</span>
                  <span className="tabular-nums" dir="ltr">
                    {isAr ? toEasternArabicDigits(Math.round(manualNorthOffset)) : Math.round(manualNorthOffset)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={manualNorthOffset}
                  onChange={(e) => setManualNorthOffset(Number(e.target.value))}
                  aria-label={t.manualNorthRotation}
                  className="w-full accent-[var(--accent)] cursor-pointer"
                />
              </div>
            )}

            {sensorMessage && (
              <p className="text-xs text-center text-[var(--text-secondary)] leading-relaxed">
                {sensorMessage}
              </p>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 flex flex-col gap-6">
          <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5 flex-1">
            <div className="aspect-[2/1] rounded-xl overflow-hidden bg-[var(--bg-canvas)] border border-[var(--border-subtle)] relative">
              <svg viewBox="0 0 600 300" className="w-full h-full">
                {[60, 120, 180, 240].map((y) => (
                  <line key={`h-${y}`} x1="0" y1={y} x2="600" y2={y} stroke="var(--border-subtle)" strokeWidth="0.7" />
                ))}
                {[100, 200, 300, 400, 500].map((x) => (
                  <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="300" stroke="var(--border-subtle)" strokeWidth="0.7" />
                ))}
                <line x1="0" y1="150" x2="600" y2="150" stroke="var(--border-subtle)" strokeWidth="1.2" strokeDasharray="4 4" />
                <path
                  d={`M ${cityPt.x} ${cityPt.y} Q ${midX} ${Math.max(12, midY)} ${kaabaPt.x} ${kaabaPt.y}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <circle cx={cityPt.x} cy={cityPt.y} r="6" fill="var(--accent)" />
                <text
                  x={cityPt.x}
                  y={cityPt.y + 18}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="12"
                  fontWeight="600"
                >
                  {location.city.split(',')[0]}
                </text>
                <rect
                  x={kaabaPt.x - 6}
                  y={kaabaPt.y - 6}
                  width="12"
                  height="12"
                  rx="2"
                  fill="#14211C"
                  stroke="var(--brass)"
                  strokeWidth="2"
                />
                <text
                  x={kaabaPt.x}
                  y={kaabaPt.y - 12}
                  textAnchor="middle"
                  fill="var(--brass)"
                  fontSize="12"
                  fontWeight="700"
                >
                  {t.makkahLabel}
                </text>
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="space-y-1">
                <p className="text-xs text-[var(--text-muted)]">{t.distanceToKaaba}</p>
                <p className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                  {Math.round(distanceKm).toLocaleString()} {t.km}
                </p>
                <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                  {Math.round(distanceMi).toLocaleString()} {t.miles}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[var(--text-muted)]">{t.yourCoordinates}</p>
                <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums pt-1" dir="ltr">
                  {Math.abs(location.latitude).toFixed(4)}° {location.latitude >= 0 ? 'N' : 'S'}
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums" dir="ltr">
                  {Math.abs(location.longitude).toFixed(4)}° {location.longitude >= 0 ? 'E' : 'W'}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
              <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Navigation2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                {t.howToVerify}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t.howToVerifyBody}
              </p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] relative min-h-[120px] flex items-end bg-[#10261d]">
            <img
              src="/src/assets/images/madinah_arch_dawn_1798583402038.jpg"
              alt="Carved Islamic geometric stone lattice in soft morning sunlight"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1913]/90 via-[#0b1913]/55 to-[#0b1913]/20" />
            <div className="relative z-10 p-5 text-white space-y-1">
              <p className="font-arabic text-xl text-right" dir="rtl" lang="ar">
                فَوَلِّ وَجْهَكَ شَطْرَ ٱلْمَسْجِدِ ٱلْحَرَامِ
              </p>
              <p className="text-xs text-white/85">{t.qiblaVerse}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
