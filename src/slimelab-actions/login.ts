import { Page } from 'playwright';
import { config } from '../ocnfig';
import { waitForPageLoad, sleep } from '../playwright-helper';

/**
 * Login ke popcorn-pos dengan kredensial dari .env.
 */
export async function login(page: Page): Promise<void> {
  console.log('[login] membuka URL:', config.url);
  await page.goto(config.url, { waitUntil: 'domcontentloaded' });
  await waitForPageLoad(page);
  await sleep();

  console.log('[login] mengisi store...');
  await page.fill('[name="storeName"]', config.store);
  await sleep();

  console.log('[login] mengisi NIK...');
  await page.fill('[name="nik"]', config.nik);
  await sleep();

  console.log('[login] mengisi password...');
  await page.fill('[name="password"]', config.password);
  await sleep();

  console.log('[login] klik tombol signin...');
  await page.click('[name="signin"][type="submit"]');

  await waitForPageLoad(page);
  await sleep();
  console.log('[login] berhasil login.');
}
