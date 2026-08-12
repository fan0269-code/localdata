import type { ToolDefinition } from '../types';

export const csvViewerDefinition = {
  slug: 'csv-viewer',
  route: '/csv-viewer/',
  name: 'CSV viewer',
  title: 'CSV Viewer',
  h1: 'View a CSV file as a structured table',
  metaTitle: 'CSV Viewer for Local Files — LocalData',
  metaDescription: 'Read the CSV Viewer plan, current candidate limitations, intended table-inspection workflow, and browser-local release gates for LocalData.',
  category: 'view',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Inspect the rows, columns, and structure of a CSV file.',
  capabilityId: 'csv-viewer',
  intro: 'This page documents the intended CSV inspection workflow while the file-reading and table-viewing capability remains unavailable.',
  inputFormats: ['csv'],
  outputFormats: [],
  futureCapability: 'After its release gates pass, this tool will present CSV columns and bounded row windows for inspection.',
  currentLimitations: [
    'This candidate does not read a CSV file or display its rows.',
    'Delimiter handling, column types, search, and sorting have not been verified in a data engine.',
  ],
  bodyPoints: [
    { title: 'Rows and columns need parsing evidence', body: 'A CSV table depends on delimiter, quoting, newline, encoding, and header decisions that will be tested before the viewer becomes available.' },
    { title: 'A viewer is not a capacity promise', body: 'This route is intended for ordinary inspection; it will not claim a file-size limit until browser benchmarks provide evidence.' },
  ],
  steps: [
    { title: 'Choose one CSV after release', body: 'When the capability is available, choose one CSV file from this device.' },
    { title: 'Review the detected structure', body: 'The future view will show the interpreted columns before presenting bounded rows.' },
    { title: 'Inspect and close the workspace', body: 'The future workflow will let you inspect the table and then release the active file state.' },
  ],
  faqs: [
    { question: 'Can this candidate open a CSV file?', answer: 'No. The static route explains the planned workflow, but file reading is not available in this candidate.' },
    { question: 'What CSV rules will need verification?', answer: 'Delimiter, quoted newline, duplicate header, empty file, malformed row, and UTF-8 behavior will need fixture-based tests.' },
  ],
  relatedToolSlugs: ['csv-sql-query', 'csv-to-json', 'csv-to-parquet'],
  indexable: false,
} as const satisfies ToolDefinition;
