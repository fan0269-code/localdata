import type { ToolDefinition } from '../types';

export const parquetViewerDefinition = {
  slug: 'parquet-viewer',
  route: '/parquet-viewer/',
  name: 'Parquet viewer',
  title: 'Parquet Viewer',
  h1: 'Inspect Parquet schema and bounded row windows',
  metaTitle: 'Parquet Viewer for Local Files — LocalData',
  metaDescription: 'Read the Parquet Viewer plan, current schema-inspection limitations, intended row-window workflow, and browser-local release gates for LocalData.',
  category: 'view',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Inspect Parquet schema, row groups, logical types, nulls, and bounded rows.',
  capabilityId: 'parquet-viewer',
  intro: 'This page describes the intended Parquet inspection model, while binary parsing, schema display, and row access remain unavailable.',
  inputFormats: ['parquet'],
  outputFormats: [],
  futureCapability: 'After real-fixture tests pass, this tool will present Parquet schema details and bounded rows without placing a full table in the page.',
  currentLimitations: [
    'This candidate does not read Parquet bytes, expose schema, decode row groups, or display values.',
    'Logical types, decimals, timestamps, nulls, row groups, and browser memory behavior are not verified.',
  ],
  bodyPoints: [
    { title: 'Parquet has storage structure beyond rows', body: 'The future viewer will distinguish logical columns, physical encodings, and row groups where the engine exposes reliable evidence.' },
    { title: 'Bounded windows protect the interface', body: 'The future page will request a limited window of rows rather than copying an unbounded table into React state.' },
  ],
  steps: [
    { title: 'Choose Parquet after release', body: 'When available, choose one Parquet file whose signature and schema can be validated.' },
    { title: 'Review the schema', body: 'The future workflow will show column names, logical types, nullability, and available row-group information.' },
    { title: 'Inspect bounded rows', body: 'The future table will request only the row window needed for the current view.' },
  ],
  faqs: [
    { question: 'Can this candidate open Parquet?', answer: 'No. Binary parsing and schema inspection are unavailable in this candidate.' },
    { question: 'Will the future page load every row into the interface?', answer: 'No. The intended architecture uses bounded row windows, subject to real engine and browser tests.' },
  ],
  relatedToolSlugs: ['csv-to-parquet', 'csv-viewer'],
  indexable: false,
} as const satisfies ToolDefinition;
