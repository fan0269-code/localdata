import type { ToolDefinition } from '../types';

export const sqliteViewerDefinition = {
  slug: 'sqlite-viewer',
  route: '/sqlite-viewer/',
  name: 'SQLite viewer',
  title: 'SQLite Viewer',
  h1: 'Review a SQLite database in read-only view mode',
  metaTitle: 'SQLite Viewer Read-Only Plan — LocalData',
  metaDescription: 'Read the SQLite Viewer plan, current database-inspection limitations, intended table-preview workflow, and browser-local release gates for LocalData.',
  category: 'view',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Inspect SQLite tables, columns, and a bounded table preview without editing the database.',
  capabilityId: 'sqlite-viewer',
  intro: 'This page defines the intended quick, read-only database view, while SQLite validation, catalog access, and table preview remain unavailable.',
  inputFormats: ['sqlite'],
  outputFormats: [],
  futureCapability: 'After extension and fixture gates pass, this tool will list database tables and present schema plus a bounded preview in read-only mode.',
  currentLimitations: [
    'This candidate does not validate a SQLite header, load an extension, list tables, or display database values.',
    'Views, indexes, internal tables, corrupted files, type mapping, and enforced read-only behavior are not verified.',
  ],
  bodyPoints: [
    { title: 'Quick view is narrower than a database browser', body: 'This MVP route is intended to list tables, show schema, and preview a selected table; comprehensive structure navigation belongs to a later route.' },
    { title: 'Read-only behavior needs engine proof', body: 'The future adapter will need tests showing that file access and any exposed database operation cannot modify the selected source.' },
  ],
  steps: [
    { title: 'Choose SQLite after release', body: 'When available, choose one database file whose SQLite signature can be verified.' },
    { title: 'Review tables and schema', body: 'The future view will list user-facing tables and show the selected table structure.' },
    { title: 'Inspect a bounded preview', body: 'The future workflow will request a limited row window without offering database edits.' },
  ],
  faqs: [
    { question: 'Can this candidate browse a SQLite database?', answer: 'No. No SQLite engine, extension, catalog, or table preview is present.' },
    { question: 'Will the future viewer edit the database?', answer: 'No editing is planned for this MVP route; read-only behavior must still pass automated fixture tests.' },
  ],
  relatedToolSlugs: ['csv-viewer', 'parquet-viewer'],
  indexable: false,
} as const satisfies ToolDefinition;
