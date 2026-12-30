import { pad } from './barcode';

/** '2026-12-25 08:40:00' (format SQLite) -> '25 Des 2026 • 08:40 WIB' */
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatWIB(sqliteDateTime: string | null | undefined): string {
  if (!sqliteDateTime) return '-';
  const [datePart, timePart = ''] = sqliteDateTime.split(' ');
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return sqliteDateTime;
  const time = timePart.slice(0, 5);
  return `${d} ${MONTHS_ID[m - 1]} ${y}${time ? ` • ${time} WIB` : ''}`;
}

/** Timestamp lokal format SQLite: YYYY-MM-DD HH:mm:ss */
export function nowSqlite(date = new Date()): string {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)} ` +
    `${pad(date.getHours(), 2)}:${pad(date.getMinutes(), 2)}:${pad(date.getSeconds(), 2)}`
  );
}

/** Tanggal hari ini format YYYY-MM-DD (lokal). */
export function todayISO(date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

/** Untuk nama file ekspor: YYYYMMDD_HHmmss */
export function fileTimestamp(date = new Date()): string {
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1, 2)}${pad(date.getDate(), 2)}` +
    `_${pad(date.getHours(), 2)}${pad(date.getMinutes(), 2)}${pad(date.getSeconds(), 2)}`
  );
}

/** Jam watermark: '25 Des 2026 14:13:06 WIB' dari objek Date. */
export function formatWatermarkTime(date: Date): string {
  return (
    `${date.getDate()} ${MONTHS_ID[date.getMonth()]} ${date.getFullYear()} ` +
    `${pad(date.getHours(), 2)}:${pad(date.getMinutes(), 2)}:${pad(date.getSeconds(), 2)} WIB`
  );
}
