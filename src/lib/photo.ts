import { Directory, File, Paths } from 'expo-file-system';

import { fileTimestamp } from '../helper/format';

/**
 * Salin file sementara (hasil kamera / view-shot) ke folder dokumen aplikasi
 * supaya tidak hilang saat cache dibersihkan sistem.
 */
export async function persistPhoto(tmpUri: string, prefix = 'geotag'): Promise<string> {
  const dir = new Directory(Paths.document, 'geotagging');
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  const dest = new File(dir, `${prefix}_${fileTimestamp()}.jpg`);
  await new File(tmpUri).copy(dest, { overwrite: true });
  return dest.uri;
}

/** Tulis file teks (CSV ekspor) ke folder dokumen, kembalikan URI-nya. */
export async function writeTextFile(filename: string, content: string): Promise<string> {
  const file = new File(Paths.document, filename);
  if (!file.exists) file.create({ overwrite: true });
  await file.write(content);
  return file.uri;
}
