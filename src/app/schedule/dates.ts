// Date helpers for the booking calendar. Times from the API are UTC; everything
// shown to the visitor is in their chosen time zone.

export interface YearMonth {
  year: number;
  month: number; // 0-11
}

export function detectTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function listTimeZones(current: string): string[] {
  const supported: string[] =
    typeof (Intl as any).supportedValuesOf === 'function' ? (Intl as any).supportedValuesOf('timeZone') : [];
  const zones = new Set<string>(supported);
  zones.add(current);
  zones.add('UTC');
  return Array.from(zones).sort();
}

/** YYYY-MM-DD of an instant in a time zone. */
export function dateKey(iso: string | Date, timeZone: string): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function keyFor(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function yearMonthOf(key: string): YearMonth {
  const [y, m] = key.split('-').map(Number);
  return { year: y, month: m - 1 };
}

export function addMonths(ym: YearMonth, n: number): YearMonth {
  const total = ym.year * 12 + ym.month + n;
  return { year: Math.floor(total / 12), month: total % 12 };
}

export function compareYearMonth(a: YearMonth, b: YearMonth): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/** A UTC range that covers the whole month in any time zone (one day of margin each side). */
export function monthRange(ym: YearMonth): { startsAt: string; endsAt: string } {
  const start = Date.UTC(ym.year, ym.month, 1) - 86400000;
  const end = Date.UTC(ym.year, ym.month + 1, 1) + 86400000;
  return { startsAt: new Date(start).toISOString(), endsAt: new Date(end).toISOString() };
}

export function monthGrid(ym: YearMonth): (number | null)[] {
  const firstWeekday = new Date(Date.UTC(ym.year, ym.month, 1)).getUTCDay();
  const days = new Date(Date.UTC(ym.year, ym.month + 1, 0)).getUTCDate();
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let d = 1; d <= days; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function formatMonth(ym: YearMonth): string {
  return new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC', calendar: 'gregory' }).format(
    new Date(Date.UTC(ym.year, ym.month, 1))
  );
}

/** "Monday, January 5" for a YYYY-MM-DD key. */
export function formatDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
    calendar: 'gregory',
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZone }).format(new Date(iso));
}

export function formatDateTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
    calendar: 'gregory',
  }).format(new Date(iso));
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function timeZoneLabel(timeZone: string): string {
  return timeZone.replace(/_/g, ' ');
}
