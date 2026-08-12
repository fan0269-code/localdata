import type { ToolDefinition } from '../types';

export const csvToJsonDefinition = {
  slug: 'csv-to-json',
  route: '/csv-to-json/',
  name: 'CSV to JSON',
  title: 'CSV to JSON',
  h1: 'Convert CSV records into a defined JSON shape',
  metaTitle: 'CSV to JSON Conversion Plan — LocalData',
  metaDescription: 'Read the CSV to JSON conversion plan, current output limitations, intended record-shaping workflow, and browser-local release gates for LocalData.',
  category: 'convert',
  releaseWave: 'mvp',
  status: 'planned',
  searchIntent: 'Convert CSV rows into a JSON array or another explicitly selected record shape.',
  capabilityId: 'csv-to-json',
  intro: 'This page explains how CSV records are intended to become JSON, while parsing, preview, and download remain unavailable.',
  inputFormats: ['csv'],
  outputFormats: ['json'],
  futureCapability: 'After conversion tests pass, this tool will create a real JSON result using documented header, null, and malformed-row rules.',
  currentLimitations: [
    'This candidate does not read CSV, construct JSON records, preview output, or create a download.',
    'Array shape, null handling, duplicate headers, malformed rows, and type preservation are not yet verified.',
  ],
  bodyPoints: [
    { title: 'CSV headers become record keys', body: 'The future converter will need an explicit policy for empty or duplicate headers so records are not silently assigned the wrong keys.' },
    { title: 'Text does not imply JSON types', body: 'The future output policy will explain when CSV fields stay strings and how empty values differ from JSON null.' },
  ],
  steps: [
    { title: 'Choose a CSV after release', body: 'When available, start with one CSV whose headers and row structure can be validated.' },
    { title: 'Review the JSON shape', body: 'The future workflow will state the selected record shape and the handling of ambiguous fields.' },
    { title: 'Create and verify the result', body: 'The future conversion will produce a real result that can be parsed again in an independent check.' },
  ],
  faqs: [
    { question: 'Does this candidate create a JSON file?', answer: 'No. No conversion or download exists in this candidate.' },
    { question: 'Will CSV values automatically become numbers?', answer: 'No behavior is promised yet. Type and null rules must be documented and tested before release.' },
  ],
  relatedToolSlugs: ['json-to-csv', 'csv-viewer'],
  indexable: false,
} as const satisfies ToolDefinition;
