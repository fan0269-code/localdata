import type { ToolDefinition } from '../types';

export const jsonToCsvDefinition = {
  slug: 'json-to-csv',
  route: '/json-to-csv/',
  name: 'JSON to CSV',
  title: 'JSON to CSV',
  h1: 'Turn JSON records into an explicit CSV table',
  metaTitle: 'JSON to CSV Conversion Plan — LocalData',
  metaDescription: 'Read the JSON to CSV conversion plan, current table-shaping limitations, intended column workflow, and browser-local release gates for LocalData.',
  category: 'convert',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Convert a JSON object or object array into a CSV table with explicit column rules.',
  capabilityId: 'json-to-csv',
  intro: 'This page outlines the intended JSON-to-table decisions, while parsing, column selection, and CSV creation remain unavailable.',
  inputFormats: ['json'],
  outputFormats: ['csv'],
  futureCapability: 'After shape and quoting tests pass, this tool will create CSV output from accepted JSON records under a documented column policy.',
  currentLimitations: [
    'This candidate does not parse JSON, infer columns, flatten nested values, or create CSV output.',
    'Single-object, object-array, nested-value, missing-key, quoting, and formula-risk behavior is not verified.',
  ],
  bodyPoints: [
    { title: 'Record shape determines the table', body: 'A single object and an array of objects need explicit handling before keys can become stable CSV columns.' },
    { title: 'Nested values require a visible choice', body: 'The future converter will not silently flatten objects or arrays; its selected representation will be explained before output.' },
  ],
  steps: [
    { title: 'Choose JSON after release', body: 'When available, begin with one JSON document that can be checked against accepted record shapes.' },
    { title: 'Confirm the column policy', body: 'The future workflow will show how keys, missing fields, and nested values map to columns.' },
    { title: 'Create and reopen the CSV', body: 'The future result will be parsed again to verify quoting, Unicode, column order, and row count.' },
  ],
  faqs: [
    { question: 'Can this candidate flatten nested JSON?', answer: 'No. No parsing or flattening exists, and a future nested-value policy must be explicit.' },
    { question: 'Does this candidate download CSV?', answer: 'No. CSV creation and download remain unavailable.' },
  ],
  relatedToolSlugs: ['csv-to-json', 'csv-viewer'],
  indexable: false,
} as const satisfies ToolDefinition;
