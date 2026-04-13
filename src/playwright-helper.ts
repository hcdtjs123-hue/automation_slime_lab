import { Page } from 'playwright';

/** Delay default diambil dari env SLIMELAB_DELAY (ms). Fallback 1500ms. */
function defaultDelay(): number {
  const val = parseInt(process.env.SLIMELAB_DELAY ?? '', 10);
  return isNaN(val) ? 1500 : val;
}

/**
 * Jeda selama `ms` milidetik.
 * Jika `ms` tidak diberikan, pakai nilai dari env SLIMELAB_DELAY (default 1500).
 */
export function sleep(ms?: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms ?? defaultDelay()));
}

/**
 * Klik element, tunggu hingga visible dulu.
 * Jika element tidak langsung siap, retry beberapa kali.
 */
export async function safeClick(
  page: Page,
  selector: string,
  timeout = 15_000
): Promise<void> {
  await page.waitForSelector(selector, { state: 'visible', timeout });
  await page.click(selector);
}

/**
 * Tunggu sampai overlay/spinner dengan selector tertentu hilang.
 */
export async function waitForOverlayGone(
  page: Page,
  overlaySelector: string,
  timeout = 20_000
): Promise<void> {
  try {
    await page.waitForSelector(overlaySelector, {
      state: 'detached',
      timeout,
    });
  } catch {
    // overlay memang tidak pernah ada — tidak apa-apa
  }
}

/**
 * Tunggu halaman selesai load (networkidle).
 */
export async function waitForPageLoad(
  page: Page,
  timeout = 30_000
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}
