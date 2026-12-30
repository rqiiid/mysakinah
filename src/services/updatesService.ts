import type { SiteUpdate } from '../types';

let cachedBundledUpdates: SiteUpdate[] | null = null;

export async function loadBundledUpdates(): Promise<SiteUpdate[]> {
  if (cachedBundledUpdates) return cachedBundledUpdates;
  try {
    const res = await fetch('/data/updates.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as SiteUpdate[];
    if (Array.isArray(data)) {
      cachedBundledUpdates = data;
      return data;
    }
  } catch {
    // Offline or unavailable
  }
  return [];
}

export function mergeUpdates(bundled: SiteUpdate[], custom: SiteUpdate[]): SiteUpdate[] {
  const byId = new Map<string, SiteUpdate>();
  for (const item of bundled) {
    byId.set(item.id, item);
  }
  for (const item of custom) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) {
      return a.pinned ? -1 : 1;
    }
    return b.date.localeCompare(a.date);
  });
}

export function downloadJsonFile(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
