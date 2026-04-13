/**
 * Helper tanggal untuk date-range picker popcorn-pos.
 * Format yang dibutuhkan:  "DD-MM-YYYY HH:mm - DD-MM-YYYY HH:mm"
 * Contoh:  "12-04-2026 00:00 - 12-04-2026 23:59"
 */

import type { ExportEntry } from './params';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Format satu Date menjadi "DD-MM-YYYY HH:mm" */
export function formatDateTime(d: Date): string {
  const dd = pad(d.getDate());
  const mm = pad(d.getMonth() + 1);
  const yyyy = d.getFullYear();
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
}

/**
 * Parse string DD-MM-YYYY menjadi Date.
 */
function parseDate(ddmmyyyy: string): Date {
  const [dd, mm, yyyy] = ddmmyyyy.split('-').map(Number);
  return new Date(yyyy, mm - 1, dd);
}

/**
 * Bangun value range dari satu ExportEntry (params.json).
 *
 *   startDate → jam 00:00
 *   endDate   → jam 23:59
 *
 * Returns:
 *   rangeValue  →  "DD-MM-YYYY HH:mm - DD-MM-YYYY HH:mm"   (untuk isi input#range)
 *   label       →  "DD-MM-YYYY"  atau  "DD-MM-YYYY__DD-MM-YYYY"   (untuk nama file)
 */
export function buildDateRangeFromEntry(entry: ExportEntry): {
  rangeValue: string;
  label: string;
} {
  const start = parseDate(entry.startDate);
  start.setHours(0, 0, 0, 0);

  const end = parseDate(entry.endDate);
  end.setHours(23, 59, 0, 0);

  const rangeValue = `${formatDateTime(start)} - ${formatDateTime(end)}`;

  // Label nama file
  const label =
    entry.startDate === entry.endDate
      ? entry.startDate                              // "12-04-2026"
      : `${entry.startDate}__${entry.endDate}`;     // "01-04-2026__30-04-2026"

  return { rangeValue, label };
}

/**
 * Fallback: bangun dari env SLIMELAB_START_DATE / END_DATE atau hari ini.
 * Dipakai jika tidak ada params.json.
 */
export function buildDateRangeFromEnv(
  startEnv: string | null,
  endEnv: string | null
): { rangeValue: string; label: string } {
  if (startEnv && endEnv) {
    return buildDateRangeFromEntry({ startDate: startEnv, endDate: endEnv });
  }

  const now = new Date();
  const dd = pad(now.getDate());
  const mm = pad(now.getMonth() + 1);
  const yyyy = now.getFullYear();
  const today = `${dd}-${mm}-${yyyy}`;
  return buildDateRangeFromEntry({ startDate: today, endDate: today });
}
