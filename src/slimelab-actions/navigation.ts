import { Page } from 'playwright';
import { waitForPageLoad, sleep } from '../playwright-helper';

/**
 * Di sidebar (.sidebar), di bawah header "TRANSACTIONS",
 * klik "Reports" lalu klik item "Transaction"
 * yang linknya mengarah ke pages/report/invoice.php.
 */
export async function navigateToTransactionReport(page: Page): Promise<void> {
  console.log('[navigation] mencari sidebar TRANSACTIONS...');

  const sidebar = page.locator('.sidebar');
  await sidebar.waitFor({ state: 'visible', timeout: 15_000 });
  await sleep();

  // Klik "Reports"
  await sidebar.locator('a:has-text("Reports")').first().click();
  console.log('[navigation] klik Reports');
  await sleep();

  // Klik sub-menu "Transaction"
  await page.waitForSelector(
    'a[href*="pages/report/invoice.php"]',
    { state: 'visible', timeout: 10_000 }
  );
  await page.click('a[href*="pages/report/invoice.php"]');
  console.log('[navigation] klik Transaction (invoice.php)');

  await waitForPageLoad(page);
  await sleep();
}
