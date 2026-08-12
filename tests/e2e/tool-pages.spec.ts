import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const tools = [
  { route: '/csv-viewer/', h1: 'View a CSV file as a structured table', related: ['/csv-sql-query/', '/csv-to-json/', '/csv-to-parquet/'] },
  { route: '/csv-sql-query/', h1: 'Plan a restricted SQL analysis for CSV data', related: ['/csv-viewer/', '/csv-to-json/'] },
  { route: '/csv-to-json/', h1: 'Convert CSV records into a defined JSON shape', related: ['/json-to-csv/', '/csv-viewer/'] },
  { route: '/json-to-csv/', h1: 'Turn JSON records into an explicit CSV table', related: ['/csv-to-json/', '/csv-viewer/'] },
  { route: '/csv-to-parquet/', h1: 'Create a verifiable Parquet file from CSV data', related: ['/parquet-viewer/', '/csv-viewer/'] },
  { route: '/parquet-viewer/', h1: 'Inspect Parquet schema and bounded row windows', related: ['/csv-to-parquet/', '/csv-viewer/'] },
  { route: '/sqlite-viewer/', h1: 'Review a SQLite database in read-only view mode', related: ['/csv-viewer/', '/parquet-viewer/'] },
] as const;

const prohibitedRequest = /(?:^|[./_-])(duckdb|wasm|worker|tanstack|upload|api|telemetry)(?:[./_?=-]|$)/i;

for (const tool of tools) {
  test(`${tool.route} is a truthful static planned page after direct access and reload`, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.goto(tool.route);
    await page.reload();

    await expect(page.getByRole('heading', { level: 1, name: tool.h1 })).toHaveCount(1);
    const status = page.getByLabel('Capability status');
    await expect(status.getByText('Planned', { exact: true })).toBeVisible();
    await expect(status.getByText('Not available in this candidate', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Input and output boundary' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Current limitations' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Future capability' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Steps after this capability is released' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Frequently asked questions' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Related tools' })).toBeVisible();
    const trustPages = page.getByRole('navigation', { name: 'Tool trust pages' });
    await expect(trustPages.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/');
    await expect(trustPages.getByRole('link', { name: 'Licenses' })).toHaveAttribute('href', '/licenses/');
    await expect(page.getByRole('region', { name: 'File selection' })).toBeVisible();
    await expect(page.getByLabel('Choose a file')).toHaveCount(1);
    await expect(page.locator('textarea')).toHaveCount(0);
    await expect(page.getByText(/No engine, parsing, query, conversion, result, export, or persistence is present/)).toBeVisible();

    const related = page.locator('[data-section="related-tools"]');
    expect(await related.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual([...tool.related]);
    for (const route of tool.related) {
      expect((await page.request.get(route)).status()).toBe(200);
    }

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://localdata-preview.fan13519996230.workers.dev${tool.route}`);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    expect(requests.filter((url) => prohibitedRequest.test(new URL(url).pathname))).toEqual([]);
    expect(await page.locator('body').innerText()).not.toMatch(/your files never leave your browser|100% private|zero network|instant|any size|run sql|upload your file/i);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? ''))).toEqual([]);
  });
}

test('all planned pages have distinct static H1 and task-specific body text', async ({ page }) => {
  const h1s: string[] = [];
  const bodyPoints: string[] = [];
  for (const tool of tools) {
    await page.goto(tool.route);
    h1s.push((await page.locator('h1').innerText()).trim());
    bodyPoints.push((await page.locator('[data-section="task-specific-content"]').innerText()).trim());
  }
  expect(new Set(h1s).size).toBe(tools.length);
  expect(new Set(bodyPoints).size).toBe(tools.length);
});
