import * as fs from 'fs';
import * as path from 'path';

/** Satu entry export — range tanggal dalam format DD-MM-YYYY */
export interface ExportEntry {
  startDate: string; // DD-MM-YYYY
  endDate: string;   // DD-MM-YYYY
}

export interface Params {
  exportPlan: ExportEntry[];
}

/**
 * Muat params.json dari root project.
 * Bisa override path file dengan argumen CLI atau env SLIMELAB_PARAMS.
 *
 * Urutan prioritas:
 *   1. Argumen CLI ke-2 (misal: `pnpm start params-april.json`)
 *   2. Env SLIMELAB_PARAMS
 *   3. Default: params.json di root project (opsional — boleh tidak ada)
 *
 * Jika tidak ada file params sama sekali dan tidak ada argumen/env,
 * fungsi mengembalikan null → main script fallback ke env / hari ini.
 */
export function loadParams(customPath?: string): Params | null {
  const cliArg = process.argv[2];
  const envPath = process.env.SLIMELAB_PARAMS;
  // __dirname = src/  →  ../  = project root
  const defaultPath = path.resolve(__dirname, '../params.json');

  const explicitPath = customPath ?? cliArg ?? envPath;

  // Jika ada path eksplisit (CLI/env), file HARUS ada → error jika tidak
  if (explicitPath) {
    const resolved = path.resolve(explicitPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(
        `[params] File params tidak ditemukan: ${resolved}`
      );
    }
    return parseFile(resolved);
  }

  // Tidak ada path eksplisit → cek default, opsional
  if (fs.existsSync(defaultPath)) {
    return parseFile(defaultPath);
  }

  console.log('[params] params.json tidak ditemukan — akan pakai env / hari ini sebagai fallback.');
  return null;
}

function parseFile(filePath: string): Params {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const parsed = JSON.parse(raw) as Params;

  if (!Array.isArray(parsed.exportPlan) || parsed.exportPlan.length === 0) {
    throw new Error('[params] "exportPlan" harus berupa array dan tidak boleh kosong.');
  }

  for (const entry of parsed.exportPlan) {
    if (!entry.startDate || !entry.endDate) {
      throw new Error(
        '[params] Setiap entry di exportPlan harus punya "startDate" dan "endDate" (format DD-MM-YYYY).'
      );
    }
  }

  console.log(`[params] memuat dari: ${filePath}`);
  console.log(`[params] total entry: ${parsed.exportPlan.length}`);
  return parsed;
}
