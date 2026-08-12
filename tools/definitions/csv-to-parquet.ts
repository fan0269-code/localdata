import type { ToolDefinition } from '../types';

export const csvToParquetDefinition = {
  slug: 'csv-to-parquet',
  route: '/csv-to-parquet/',
  name: 'CSV to Parquet',
  title: 'CSV to Parquet',
  h1: 'Create a verifiable Parquet file from CSV data',
  metaTitle: 'CSV to Parquet Conversion Plan — LocalData',
  metaDescription: 'Read the CSV to Parquet conversion plan, current type-mapping limitations, intended verification workflow, and browser-local release gates for LocalData.',
  category: 'convert',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Convert CSV rows into a real Parquet file and verify the resulting schema.',
  capabilityId: 'csv-to-parquet',
  intro: 'This page records the intended CSV-to-Parquet verification path, while schema mapping and binary output remain unavailable.',
  inputFormats: ['csv'],
  outputFormats: ['parquet'],
  futureCapability: 'After engine and fixture gates pass, this tool will generate Parquet bytes and reopen them to verify schema, rows, and values.',
  currentLimitations: [
    'This candidate does not parse CSV, map column types, write Parquet bytes, or create a download.',
    'Decimal, timestamp, integer range, null, encoding, and compression behavior has not been verified.',
  ],
  bodyPoints: [
    { title: 'A file extension is not a conversion', body: 'Acceptance will require a real Parquet artifact that an independent read step can open and inspect.' },
    { title: 'Type mapping changes the result', body: 'The future workflow will disclose how CSV text becomes Parquet logical types and where ambiguous columns remain strings.' },
  ],
  steps: [
    { title: 'Choose CSV after release', body: 'When available, choose one CSV and review the proposed schema before conversion.' },
    { title: 'Confirm type decisions', body: 'The future workflow will identify ambiguous columns and the rules applied to null and temporal values.' },
    { title: 'Generate and reopen Parquet', body: 'The future result will be opened independently to verify that the output is a valid Parquet file.' },
  ],
  faqs: [
    { question: 'Does this candidate produce Parquet?', answer: 'No. There is no data engine or binary output in this candidate.' },
    { question: 'How will the future result be checked?', answer: 'Acceptance will require reopening the generated file and comparing its schema, row count, and representative values.' },
  ],
  relatedToolSlugs: ['parquet-viewer', 'csv-viewer'],
  indexable: false,
} as const satisfies ToolDefinition;
