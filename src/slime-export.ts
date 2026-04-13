/**
 * slime-export.ts
 * Entry point: buka browser → login → untuk setiap entry export:
 *   navigasi ke Transaction report → isi date range → export → simpan file.
 *
 * Urutan prioritas sumber tanggal:
 *   1. params.json (atau file via CLI arg / env SLIMELAB_PARAMS)
 *   2. Env SLIMELAB_START_DATE + SLIMELAB_END_DATE
 *   3. Hari ini (00:00 – 23:59) sebagai fallback terakhir
 *
 * Jalankan:
 *   pnpm start                          ← pakai params.json jika ada, atau env/hari ini
 *   pnpm start params-april.json        ← pakai file params custom
 *   SLIMELAB_PARAMS=params-april.json pnpm start
 */

import { chromium } from 'playwright';
import { config } from './ocnfig';
import { loadParams, ExportEntry } from './params';
import { buildDateRangeFromEntry, buildDateRangeFromEnv } from './date';
import {
  login,
  navigateToTransactionReport,
  exportTransactionDetail,
} from './slimelab-actions';

async function main() {
  console.log('=== Slime Lab Export Automation ===');

  // ── Tentukan daftar entry yang akan di-export ──────────────────────────────
  let exportPlan: ExportEntry[];

  const params = loadParams();

  if (params) {
    // ✅ Dari params.json
    exportPlan = params.exportPlan;
  } else {
    // Fallback 1: dari env
    const startEnv = process.env.SLIMELAB_START_DATE ?? null;
    const endEnv   = process.env.SLIMELAB_END_DATE   ?? null;

    if (startEnv && endEnv) {
      console.log(`[main] pakai env: ${startEnv} → ${endEnv}`);
    } else {
      // Fallback 2: hari ini
      console.log('[main] pakai hari ini sebagai tanggal export.');
    }

    exportPlan = [{
      startDate: startEnv ?? getTodayDDMMYYYY(),
      endDate:   endEnv   ?? getTodayDDMMYYYY(),
    }];

    const { rangeValue, label } = buildDateRangeFromEnv(startEnv, endEnv);
    console.log('[main] range:', rangeValue, '| label:', label);
  }

  console.log('[main] output dir  :', config.outputDir);
  console.log('[main] total entry :', exportPlan.length, '\n');

  // ── Buka browser sekali untuk semua entry ─────────────────────────────────
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ acceptDownloads: true });
  const page    = await context.newPage();

  try {
    // 1. Login sekali dan navigasi ke halaman Report
    await login(page);
    
    // 2. Loop setiap entry (hanya isi date range dan export, tanpa navigasi ulang)
    for (let i = 0; i < exportPlan.length; i++) {
      
      await navigateToTransactionReport(page);

      const entry = exportPlan[i];
      const { rangeValue, label } = buildDateRangeFromEntry(entry);
      
      console.log(`\n--- Entry ${i + 1}/${exportPlan.length} ---`);
      console.log('[main] range  :', rangeValue);
      console.log('[main] label  :', label);
      
      // await navigateToTransactionReport(page);
      const savedPath = await exportTransactionDetail(page, rangeValue, label);
      console.log(`[main] ✅ tersimpan: ${savedPath}`);
    }

    console.log('\n=== Semua export selesai ===');
  } catch (err) {
    console.error('\n❌ Error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

function getTodayDDMMYYYY(): string {
  const now  = new Date();
  const dd   = String(now.getDate()).padStart(2, '0');
  const mm   = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

main();
