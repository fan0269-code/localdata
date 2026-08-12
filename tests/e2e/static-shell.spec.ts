import { expect, test } from '@playwright/test';

const enginePattern = /duckdb|sqlite|\.wasm(?:$|\?)/i;

test('home shell has useful landmarks and keyboard skip navigation', async ({ page }) => {
  const requests: string[] = []; page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'LocalData' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await page.keyboard.press('Tab'); await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter'); await expect(page.locator('#main-content')).toBeFocused();
  expect(requests.filter((url) => enginePattern.test(url))).toEqual([]);
});

for (const [path, heading] of [['/privacy/', 'Privacy'], ['/licenses/', 'Licenses']] as const) {
  test(`${heading} is useful static HTML after direct refresh`, async ({ page }) => {
    const requests: string[] = []; page.on('request', (request) => requests.push(request.url()));
    await page.goto(path); await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('main')).toBeVisible(); await expect(page.getByRole('contentinfo')).toBeVisible();
    expect(requests.filter((url) => enginePattern.test(url))).toEqual([]);
    if (heading === 'Privacy') {
      await expect(page.locator('body')).not.toContainText(/never leave your browser|100% private|zero network|no file chooser/i);
      await expect(page.locator('main')).toContainText('reads only a bounded prefix of at most 64 KiB');
      await expect(page.locator('main')).toContainText('does not upload or persist the selected file');
    }
  });
}

test('workspace is static noindex HTML and refresh requires reselection', async ({ page }) => {
  await page.goto('/workspace/');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Data workspace' })).toBeVisible();
  await expect(page.getByText('Choose the file again')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://localdata-preview.fan13519996230.workers.dev/workspace/');
});
