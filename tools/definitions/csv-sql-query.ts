import type { ToolDefinition } from '../types';

export const csvSqlQueryDefinition = {
  slug: 'csv-sql-query',
  route: '/csv-sql-query/',
  name: 'CSV SQL query',
  title: 'CSV SQL Query',
  h1: 'Plan a restricted SQL analysis for CSV data',
  metaTitle: 'CSV SQL Query Security Plan — LocalData',
  metaDescription: 'Read the CSV SQL Query plan, current security limitations, intended analytical workflow, and browser-local release gates for LocalData.',
  category: 'query',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Analyze CSV data with a restricted read-only SQL subset.',
  capabilityId: 'csv-sql-query',
  intro: 'This page records the intended analytical workflow, but executable user SQL remains blocked until its browser security controls are proven.',
  inputFormats: ['csv'],
  outputFormats: [],
  futureCapability: 'If the pinned-browser security gate passes, this tool will evaluate an approved SELECT subset against an in-memory table named data.',
  currentLimitations: [
    'This candidate has no SQL editor, parser, data engine, query execution, or result export.',
    'The required AST validation, locked settings, time limits, cancellation, and no-egress checks have not passed.',
  ],
  bodyPoints: [
    { title: 'User SQL is untrusted input', body: 'Text matching alone will not authorize a statement; a version-pinned parsed tree and closed allowlist will be required before execution.' },
    { title: 'The source path must disappear', body: 'The future sandbox will need to materialize a logical data table and prove that no file path remains available to the statement.' },
  ],
  steps: [
    { title: 'Open a CSV after security approval', body: 'Only after the capability gate passes will a CSV be prepared as an in-memory data table.' },
    { title: 'Write within the approved subset', body: 'The future interface will explain which analytical SELECT forms are accepted and why other statements are denied.' },
    { title: 'Review bounded results', body: 'The future workflow will present a limited result window and an explicit cancellation path.' },
  ],
  faqs: [
    { question: 'Can this candidate execute SQL?', answer: 'No. Executable user SQL is unavailable and remains blocked by the documented security prototype.' },
    { question: 'Will every DuckDB statement be accepted?', answer: 'No. Any future capability will use a deliberately restricted analytical SELECT subset over one in-memory table.' },
  ],
  relatedToolSlugs: ['csv-viewer', 'csv-to-json'],
  indexable: false,
} as const satisfies ToolDefinition;
