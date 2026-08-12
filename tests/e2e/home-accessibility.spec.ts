import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 1024, height: 768 },
  { name: 'mobile', width: 390, height: 844 },
] as const;

async function tabTo(page: Page, selector: string) {
  for (let index = 0; index < 20; index += 1) {
    await page.keyboard.press('Tab');
    if (await page.locator(selector).evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Keyboard focus did not reach ${selector}`);
}

test('home composition follows the approved section and landmark order', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('main > [data-section]')).toHaveCount(5);
  expect(await page.locator('main > [data-section]').evaluateAll((sections) => sections.map((section) => section.getAttribute('data-section')))).toEqual([
    'hero',
    'popular-workflows',
    'how-local-works',
    'tool-directory',
    'trust-links',
  ]);
  await expect(page.getByRole('navigation', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'LocalData' })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 2 }).allTextContents()).resolves.toEqual([
    'Popular workflows',
    'How local works',
    'Tool directory',
    'Privacy you can verify',
  ]);
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Local processing · No file uploads' })).toHaveAttribute('href', '/privacy/');
});

test('tool directory exposes the seven planned registry routes as real links', async ({ page }) => {
  await page.goto('/');
  const expectedRoutes = [
    '/csv-viewer/', '/parquet-viewer/', '/sqlite-viewer/', '/csv-sql-query/',
    '/csv-to-json/', '/json-to-csv/', '/csv-to-parquet/',
  ];

  const directory = page.locator('[data-section="tool-directory"]');
  await expect(directory.getByRole('link')).toHaveCount(7);
  expect(await directory.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(expectedRoutes);
  await expect(directory.locator('li')).toHaveCount(7);
  await expect(directory.locator('li').filter({ hasText: 'Planned' })).toHaveCount(7);
});

test('hero presents its local-first content in the approved accessible order', async ({ page }) => {
  await page.goto('/');

  expect(await page.locator('[data-section="hero"] h1, [data-section="hero"] .hero__subtitle, [data-section="hero"] .file-dropzone, [data-section="hero"] .privacy-badge, [data-section="hero"] .format-row').evaluateAll((elements) => elements.map((element) => {
    if (element.matches('h1')) return 'title';
    if (element.matches('.hero__subtitle')) return 'subtitle';
    if (element.matches('.file-dropzone')) return 'file-selection';
    if (element.matches('.privacy-badge')) return 'privacy-badge';
    return 'formats-and-limits';
  }))).toEqual([
    'title',
    'subtitle',
    'file-selection',
    'privacy-badge',
    'formats-and-limits',
  ]);
});

test('keyboard users can open the real chooser with Enter and Space', async ({ page }) => {
  await page.goto('/');
  const chooseButton = page.locator('button.file-dropzone__choose');
  await tabTo(page, 'button.file-dropzone__choose');
  await expect(chooseButton).toBeFocused();
  expect(await chooseButton.evaluate((button) => getComputedStyle(button).outlineStyle)).not.toBe('none');

  for (const [key, name] of [['Enter', 'keyboard.csv'], ['Space', 'keyboard-again.csv']] as const) {
    const chooserPromise = page.waitForEvent('filechooser');
    await page.keyboard.press(key);
    const chooser = await chooserPromise;
    await chooser.setFiles({ name, mimeType: 'text/csv', buffer: Buffer.from('name\nAda') });
    await expect(page.getByText(name)).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('Data engine is not available in this phase');
  }
});

for (const viewport of viewports) {
  test(`${viewport.name} ${viewport.width}x${viewport.height} has no critical overflow or hidden controls`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    await expect(page.locator('button.file-dropzone__choose')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Privacy you can verify' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    if (viewport.name === 'mobile') {
      expect(await page.locator('a:visible, button:visible').evaluateAll((elements) => elements
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return { label: element.textContent?.trim(), width: rect.width, height: rect.height };
        })
        .filter((target) => target.width < 24 || target.height < 24))).toEqual([]);
    }
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([]);
    await expect(page).toHaveScreenshot(`home-${viewport.width}x${viewport.height}.png`, { animations: 'disabled', fullPage: true });
  });
}

test('200% zoom preserves access to content and controls', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });

  await expect(page.locator('button.file-dropzone__choose')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Privacy you can verify' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});

test('reduced motion removes nonessential transitions and animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  const motion = await page.locator('.button').first().evaluate((element) => {
    const style = getComputedStyle(element);
    return { animation: style.animationName, transition: style.transitionDuration };
  });
  expect(motion).toEqual({ animation: 'none', transition: '0s' });
});
