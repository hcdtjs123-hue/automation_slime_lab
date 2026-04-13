import { Page } from 'playwright';
import * as path from 'path';
import * as fs from 'fs';
import { config } from '../ocnfig';
import { waitForPageLoad, sleep } from '../playwright-helper';

/**
 * Isi input date range, klik "Export with Detail",
 * konfirmasi popup "Ok, Got it", lalu tangkap download dan simpan.
 *
 * @param rangeValue  string siap pakai, mis. "12-04-2026 00:00 - 12-04-2026 23:59"
 * @param fileLabel   label untuk nama file, mis. "12-04-2026"
 */
export async function exportTransactionDetail(
  page: Page,
  rangeValue: string,
  fileLabel: string
): Promise<string> {
  // Pastikan folder output ada
  fs.mkdirSync(config.outputDir, { recursive: true });

  // ── 1. Isi date range menggunakan interaksi UI Kalender ───────────────────
  console.log('[export] mengisi date range:', rangeValue);

  const rangeInput = page.locator('[name="range"][id="range"]');
  await rangeInput.waitFor({ state: 'visible', timeout: 15_000 });
  await sleep();

  // A. Klik input untuk memunculkan dropdown kalender
  console.log('[export] membuka kalender picker...');
  await rangeInput.click();
  await sleep();

  // B. Klik opsi "Custom Range"
  console.log('[export] klik Custom Range...');
  await page.locator('li:has-text("Custom Range")').click();
  await sleep();

  // C. Hapus teks lama dan ketik tanggal baru secara sekuensial (seperti manusia)
  // supaya plugin kalender membaca event ketikannya.
  await rangeInput.click({ clickCount: 3 });
  await rangeInput.press('Backspace');
  await rangeInput.pressSequentially(rangeValue, { delay: 50 });
  await sleep();

  // D. Klik tombol "Apply" (biasanya berwarna hijau)
  console.log('[export] klik Apply...');
  await page.locator('button:has-text("Apply"), .applyBtn').first().click();

  // Tunggu data tabel ter-load setelah klik apply
  await page.waitForLoadState('networkidle', { timeout: 30_000 });

  // Pastikan minimal 1 baris data sudah muncul di tabel sebelum export
  console.log('[export] menunggu data tabel tampil...');
  await page.waitForSelector('table tbody tr', {
    state: 'visible',
    timeout: 30_000,
  });
  console.log('[export] data tabel terlihat ✓');
  await sleep();

  // ── 2. Klik tombol Export with Detail ─────────────────────────────────────
  console.log('[export] klik Export with Detail...');
  await page.waitForSelector(
    'button[type="button"][onclick="ShowModalExportDetail()"]',
    { state: 'visible', timeout: 10_000 }
  );
  await page.click('button[type="button"][onclick="ShowModalExportDetail()"]');

  // Beri waktu modal animasi muncul
  await sleep();

  // ── 3. Konfirmasi popup "Ok, Got it" ──────────────────────────────────────
  console.log('[export] menunggu modal #modal-export-detail...');

  // Tunggu modal utama terbuka dulu
  await page.waitForSelector('#modal-export-detail', {
    state: 'visible',
    timeout: 15_000,
  });
  await sleep();

  // Cari button "Ok, Got it" di dalam .modal-footer
  const confirmSelector = '#modal-export-detail .modal-footer button:has-text("Ok, Got it")';

  await page.waitForSelector(confirmSelector, {
    state: 'visible',
    timeout: 10_000,
  });
  await sleep();

  // ── 4. Siapkan listener download SEBELUM klik konfirmasi ──────────────────
  const downloadPromise = page.waitForEvent('download', { timeout: 60_000 });

  await page.click(confirmSelector);
  console.log('[export] dikonfirmasi, menunggu download...');

  // ── 5. Simpan file download ────────────────────────────────────────────────
  const download = await downloadPromise;

  const suggestedName = download.suggestedFilename();
  const ext      = path.extname(suggestedName) || '.xlsx';
  const fileName = `${config.filePrefix}-${fileLabel}${ext}`;
  const filePath = path.join(config.outputDir, fileName);

  await download.saveAs(filePath);
  console.log('[export] file disimpan ke:', filePath);

  // ── 6. Tutup modal/popup ───────────────────────────────────────────────────
  console.log('[export] menutup modal/popup...');
  // Tekan tombol Escape untuk menutup modal. 
  // Atau bisa klik di body (0,0) untuk click outside.
  await page.keyboard.press('Escape');
  await sleep();
  
  // Alternatif jika modal membandel, klik pojok layar:
  await page.mouse.click(0, 0);
  
  await waitForPageLoad(page);
  await sleep();

  return filePath;
}
