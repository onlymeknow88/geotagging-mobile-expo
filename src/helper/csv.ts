/** Pembangun CSV dengan pemisah ';' (format ekspor desain awal, ramah Excel ID). */

function escapeCell(value: string | number | null | undefined): string {
  const s = value == null ? '' : String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(
  header: string[],
  rows: (string | number | null | undefined)[][],
): string {
  const lines = [header.map(escapeCell).join(';')];
  for (const row of rows) lines.push(row.map(escapeCell).join(';'));
  // BOM supaya Excel membaca UTF-8 (derajat, ±) dengan benar.
  return '\uFEFF' + lines.join('\r\n');
}
