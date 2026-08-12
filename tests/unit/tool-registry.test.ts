import { describe, expect, it } from 'vitest';

import { getToolDefinition, listToolDefinitions, toolDefinitions, validateToolDefinitions } from '../../tools/registry';

const definition = (overrides: Record<string, unknown> = {}) => ({
  slug: 'csv-viewer',
  route: '/csv-viewer/',
  name: 'CSV Viewer',
  title: 'CSV Viewer — LocalData',
  h1: 'View CSV files in your browser',
  metaTitle: 'CSV Viewer for Local Files — LocalData',
  metaDescription: 'Review the planned CSV viewing workflow, current candidate limits, and future browser-local inspection capability before any feature is released.',
  category: 'view',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Inspect a CSV file as a table.',
  capabilityId: 'csv-viewer',
  intro: 'This candidate documents how CSV inspection is intended to work and which gates remain closed.',
  inputFormats: ['csv'],
  outputFormats: [],
  futureCapability: 'This page will provide table inspection after the data engine passes its release gates.',
  currentLimitations: ['No file reading or table preview is available in this candidate.'],
  bodyPoints: [{ title: 'CSV structure', body: 'The future viewer will distinguish the header row from data rows.' }],
  steps: [
    { title: 'Choose a CSV', body: 'Once available, choose one CSV file from this device.' },
    { title: 'Inspect the table', body: 'Once available, review columns and bounded row windows.' },
    { title: 'Close the file', body: 'Once available, reset the workspace to release the active file.' },
  ],
  faqs: [
    { question: 'Can I view a CSV now?', answer: 'No. This candidate contains the planned static page only.' },
    { question: 'Is a file uploaded?', answer: 'No file can be read or processed by this candidate.' },
  ],
  relatedToolSlugs: [],
  indexable: false,
  ...overrides,
});

const withoutField = (field: string) => {
  const candidate: Record<string, unknown> = { ...definition() };
  delete candidate[field];
  return candidate;
};

describe('tool registry validation', () => {
  it('rejects duplicate slugs and routes in caller-supplied definitions', () => {
    const definitions = [
      definition(),
      definition({ slug: 'parquet-viewer', route: '/csv-viewer/', name: 'Parquet Viewer' }),
      definition({ route: '/sqlite-viewer/', name: 'Another CSV Viewer' }),
    ];

    expect(() => validateToolDefinitions(definitions)).toThrow(/duplicate slug: csv-viewer.*duplicate route: \/csv-viewer\//s);
  });

  it.each([
    ['category', { category: 'browse' }, /invalid category/],
    ['status', { status: 'available' }, /invalid status/],
    ['required copy', { futureCapability: ' ' }, /futureCapability is required/],
  ])('rejects an invalid or incomplete %s', (_field, overrides, error) => {
    expect(() => validateToolDefinitions([definition(overrides)])).toThrow(error);
  });

  it.each(['slug', 'route', 'name', 'title', 'h1', 'metaTitle', 'metaDescription', 'searchIntent', 'capabilityId', 'intro'])('rejects a blank required string: %s', (field) => {
    expect(() => validateToolDefinitions([definition({ [field]: ' ' })])).toThrow(new RegExp(`${field} is required`));
  });

  it('allows indexability only after a tool is ready', () => {
    expect(() => validateToolDefinitions([definition({ indexable: true })])).toThrow(/indexable requires ready status/);
    expect(() => validateToolDefinitions([definition({ indexable: true, status: 'ready' })])).not.toThrow();
  });

  it.each([
    ['indexable', withoutField('indexable'), /indexable must be a boolean/],
    ['outputFormats', withoutField('outputFormats'), /outputFormats must be an array/],
    ['relatedToolSlugs', withoutField('relatedToolSlugs'), /relatedToolSlugs must be an array/],
    ['non-boolean indexable', definition({ status: 'ready', indexable: 'false' }), /indexable must be a boolean/],
  ])('rejects a missing or invalid explicit runtime field: %s', (_field, candidate, error) => {
    expect(() => validateToolDefinitions([candidate])).toThrow(error);
  });

  it('requires a known capability with matching category and formats', () => {
    expect(() => validateToolDefinitions([definition({ capabilityId: 'missing-capability' })])).toThrow(/capability does not exist/);
    expect(() => validateToolDefinitions([definition({ inputFormats: ['json'] })])).toThrow(/capability inputFormats do not match/);
  });

  it.each([
    ['missing target', [definition({ relatedToolSlugs: ['missing-tool'] })], /related tool does not exist: missing-tool/],
    ['self link', [definition({ relatedToolSlugs: ['csv-viewer'] })], /related tool cannot link to itself: csv-viewer/],
    ['duplicate target', [definition({ relatedToolSlugs: ['parquet-viewer', 'parquet-viewer'] }), definition({ slug: 'parquet-viewer', route: '/parquet-viewer/', name: 'Parquet Viewer' })], /duplicate related tool: parquet-viewer/],
    ['future-wave exposure', [definition({ relatedToolSlugs: ['json-viewer'] }), definition({ slug: 'json-viewer', route: '/json-viewer/', name: 'JSON Viewer', releaseWave: 'v1' })], /related tool is not exposed in the MVP registry: json-viewer/],
  ])('rejects related-tool graph errors: %s', (_case, definitions, error) => {
    expect(() => validateToolDefinitions(definitions)).toThrow(error);
  });

  it('allows links to planned pages in the same MVP registry', () => {
    const definitions = [
      definition({ relatedToolSlugs: ['parquet-viewer'] }),
      definition({
        slug: 'parquet-viewer', route: '/parquet-viewer/', name: 'Parquet Viewer', h1: 'Inspect Parquet files',
        title: 'Parquet Viewer', metaTitle: 'Parquet Viewer for Local Files — LocalData',
        metaDescription: 'Review the planned Parquet inspection workflow, candidate limitations, and future browser-local schema viewing before any feature is released.',
        intro: 'This candidate documents the Parquet route and its release boundaries.',
        searchIntent: 'Inspect a Parquet file and its schema.',
        bodyPoints: [{ title: 'Row groups', body: 'The future viewer will distinguish storage groups from table rows.' }],
      }),
    ];
    expect(() => validateToolDefinitions(definitions)).not.toThrow();
  });

  it.each([
    ['slug syntax', { slug: 'CSV Viewer' }, /invalid slug/],
    ['canonical route', { route: '/csv-viewer' }, /route must be \/csv-viewer\//],
    ['release wave', { releaseWave: 'phase-1' }, /invalid releaseWave/],
    ['input format', { inputFormats: ['xlsx'] }, /invalid input format/],
    ['duplicate input format', { inputFormats: ['csv', 'csv'] }, /duplicate input format/],
    ['input formats', { inputFormats: [] }, /inputFormats requires at least one format/],
    ['limitations', { currentLimitations: [] }, /currentLimitations requires at least one item/],
    ['body points', { bodyPoints: [] }, /bodyPoints requires at least one item/],
    ['steps', { steps: [{ title: 'Only', body: 'One step.' }] }, /steps requires at least three items/],
    ['FAQs', { faqs: [] }, /faqs requires at least two items/],
  ])('rejects an invalid definition boundary: %s', (_case, overrides, error) => {
    expect(() => validateToolDefinitions([definition(overrides)])).toThrow(error);
  });

  it('requires conversions to declare a different output format', () => {
    expect(() => validateToolDefinitions([definition({ category: 'convert', outputFormats: [] })])).toThrow(/conversion requires an output format/);
    expect(() => validateToolDefinitions([definition({ category: 'convert', outputFormats: ['csv'] })])).toThrow(/conversion input and output formats must differ/);
  });

  it.each([
    ['limitation', { currentLimitations: [' '] }, /currentLimitations contains an empty item/],
    ['body point', { bodyPoints: [{ title: ' ', body: 'Body' }] }, /bodyPoints contains an incomplete item/],
    ['step', { steps: [{ title: ' ', body: 'Body' }, { title: 'Two', body: 'Body' }, { title: 'Three', body: 'Body' }] }, /steps contains an incomplete item/],
    ['FAQ', { faqs: [{ question: ' ', answer: 'Answer' }, { question: 'Two?', answer: 'Answer' }] }, /faqs contains an incomplete item/],
  ])('rejects incomplete nested content: %s', (_case, overrides, error) => {
    expect(() => validateToolDefinitions([definition(overrides)])).toThrow(error);
  });

  it('rejects duplicated unique body content between routes', () => {
    const definitions = [
      definition(),
      definition({ slug: 'parquet-viewer', route: '/parquet-viewer/', name: 'Parquet Viewer', h1: 'Inspect Parquet files', metaTitle: 'Parquet Viewer for Local Files — LocalData', metaDescription: 'Review the planned Parquet inspection workflow, candidate limitations, and future browser-local schema viewing before any feature is released.', intro: 'This candidate documents the Parquet route and its release boundaries.', searchIntent: 'Inspect a Parquet file and its schema.' }),
    ];
    expect(() => validateToolDefinitions(definitions)).toThrow(/duplicate bodyPoints content/);
  });

  it.each([
    ['meta title', { metaTitle: 'Too short' }, /metaTitle must contain 30 to 60 characters/],
    ['meta description', { metaDescription: 'Too short' }, /metaDescription must contain 120 to 160 characters/],
  ])('rejects unreasonable %s length', (_case, overrides, error) => {
    expect(() => validateToolDefinitions([definition(overrides)])).toThrow(error);
  });

  it('rejects duplicate H1 content across routes', () => {
    const definitions = [
      definition(),
      definition({
        slug: 'parquet-viewer', route: '/parquet-viewer/', name: 'Parquet Viewer',
        metaTitle: 'Parquet Viewer for Local Files — LocalData',
        metaDescription: 'Review the planned Parquet inspection workflow, candidate limitations, and future browser-local schema viewing before any feature is released.',
        intro: 'This candidate documents the Parquet route and its release boundaries.',
        searchIntent: 'Inspect a Parquet file and its schema.',
        bodyPoints: [{ title: 'Row groups', body: 'The future viewer will distinguish storage groups from table rows.' }],
      }),
    ];
    expect(() => validateToolDefinitions(definitions)).toThrow(/duplicate h1 content/);
  });

  it.each(['name', 'title', 'metaTitle', 'metaDescription', 'intro', 'searchIntent'] as const)('rejects duplicate %s content across routes', (field) => {
    const first = definition();
    const second = definition({
      slug: 'parquet-viewer', route: '/parquet-viewer/', name: 'Parquet Viewer', title: 'Parquet Viewer',
      h1: 'Inspect Parquet files', metaTitle: 'Parquet Viewer for Local Files — LocalData',
      metaDescription: 'Review the planned Parquet inspection workflow, candidate limitations, and future browser-local schema viewing before any feature is released.',
      intro: 'This candidate documents the Parquet route and its release boundaries.',
      searchIntent: 'Inspect a Parquet file and its schema.',
      bodyPoints: [{ title: 'Row groups', body: 'The future viewer will distinguish storage groups from table rows.' }],
      [field]: first[field],
    });
    expect(() => validateToolDefinitions([first, second])).toThrow(new RegExp(`duplicate ${field} content`));
  });
});

describe('MVP tool registry queries', () => {
  const expectedSlugs = [
    'csv-viewer',
    'csv-sql-query',
    'csv-to-json',
    'json-to-csv',
    'csv-to-parquet',
    'parquet-viewer',
    'sqlite-viewer',
  ];

  it('contains exactly the seven emitted MVP tool routes in the approved order', () => {
    expect(toolDefinitions.map((tool) => tool.slug)).toEqual(expectedSlugs);
    expect(toolDefinitions.map((tool) => tool.route)).toEqual(expectedSlugs.map((slug) => `/${slug}/`));
    expect(new Set(toolDefinitions.map((tool) => tool.h1)).size).toBe(7);
    expect(toolDefinitions.every((tool) => tool.releaseWave === 'mvp' && tool.status === 'planned' && tool.indexable === false)).toBe(true);
  });

  it('returns tools through read-only list and slug lookup APIs', () => {
    expect(listToolDefinitions()).toBe(toolDefinitions);
    expect(getToolDefinition('parquet-viewer')?.route).toBe('/parquet-viewer/');
    expect(getToolDefinition('not-registered')).toBeUndefined();
  });
});
