import type { ToolDefinition } from './types';
import { getToolCapabilityContract } from './capabilities';
import { csvSqlQueryDefinition } from './definitions/csv-sql-query';
import { csvToJsonDefinition } from './definitions/csv-to-json';
import { csvToParquetDefinition } from './definitions/csv-to-parquet';
import { csvViewerDefinition } from './definitions/csv-viewer';
import { jsonToCsvDefinition } from './definitions/json-to-csv';
import { parquetViewerDefinition } from './definitions/parquet-viewer';
import { sqliteViewerDefinition } from './definitions/sqlite-viewer';

const categories = new Set(['view', 'query', 'convert', 'edit', 'utility']);
const statuses = new Set(['planned', 'beta', 'ready']);
const releaseWaves = new Set(['mvp', 'v1', 'v1.1']);
const dataFormats = new Set(['csv', 'tsv', 'json', 'ndjson', 'parquet', 'sqlite']);
const requiredStrings = [
  'slug', 'route', 'name', 'title', 'h1', 'metaTitle', 'metaDescription',
  'searchIntent', 'capabilityId', 'intro', 'futureCapability',
] as const;
const uniqueContentFields = ['name', 'title', 'metaTitle', 'metaDescription', 'intro', 'searchIntent'] as const;
const sameValues = (left: readonly unknown[], right: readonly unknown[]) => (
  left.length === right.length && left.every((value, index) => value === right[index])
);

export function validateToolDefinitions(definitions: readonly unknown[]): readonly ToolDefinition[] {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const routes = new Set<string>();
  const bodySignatures = new Set<string>();
  const h1s = new Set<string>();
  const uniqueContent = new Map(uniqueContentFields.map((field) => [field, new Set<string>()]));

  for (const candidate of definitions) {
    if (!candidate || typeof candidate !== 'object') {
      errors.push('tool definition is required');
      continue;
    }
    const definition = candidate as Partial<ToolDefinition>;
    if (!categories.has(definition.category ?? '')) errors.push(`invalid category: ${String(definition.category)}`);
    if (!statuses.has(definition.status ?? '')) errors.push(`invalid status: ${String(definition.status)}`);
    if (!releaseWaves.has(definition.releaseWave ?? '')) errors.push(`invalid releaseWave: ${String(definition.releaseWave)}`);
    if (typeof definition.indexable !== 'boolean') errors.push('indexable must be a boolean');
    if (definition.indexable === true && definition.status !== 'ready') errors.push('indexable requires ready status');
    for (const field of requiredStrings) {
      const value = definition[field];
      if (typeof value !== 'string' || value.trim() === '') errors.push(`${field} is required`);
    }
    if (typeof definition.metaTitle === 'string' && (definition.metaTitle.length < 30 || definition.metaTitle.length > 60)) {
      errors.push('metaTitle must contain 30 to 60 characters');
    }
    if (typeof definition.metaDescription === 'string' && (definition.metaDescription.length < 120 || definition.metaDescription.length > 160)) {
      errors.push('metaDescription must contain 120 to 160 characters');
    }
    if (typeof definition.h1 === 'string' && definition.h1.trim() !== '') {
      const normalizedH1 = definition.h1.trim().toLowerCase();
      if (h1s.has(normalizedH1)) errors.push('duplicate h1 content');
      h1s.add(normalizedH1);
    }
    for (const field of uniqueContentFields) {
      const value = definition[field];
      if (typeof value !== 'string' || value.trim() === '') continue;
      const normalized = value.trim().toLowerCase();
      const seen = uniqueContent.get(field)!;
      if (seen.has(normalized)) errors.push(`duplicate ${field} content`);
      seen.add(normalized);
    }
    if (typeof definition.slug === 'string' && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(definition.slug)) {
      errors.push(`invalid slug: ${definition.slug}`);
    }
    if (typeof definition.slug === 'string' && definition.route !== `/${definition.slug}/`) {
      errors.push(`route must be /${definition.slug}/`);
    }

    const inputFormats = Array.isArray(definition.inputFormats) ? definition.inputFormats : [];
    const outputFormats = Array.isArray(definition.outputFormats) ? definition.outputFormats : [];
    if (inputFormats.length === 0) errors.push('inputFormats requires at least one format');
    if (!Array.isArray(definition.outputFormats)) errors.push('outputFormats must be an array');
    for (const format of inputFormats) {
      if (!dataFormats.has(format)) errors.push(`invalid input format: ${format}`);
    }
    for (const format of outputFormats) {
      if (!dataFormats.has(format)) errors.push(`invalid output format: ${format}`);
    }
    if (new Set(inputFormats).size !== inputFormats.length) errors.push('duplicate input format');
    if (new Set(outputFormats).size !== outputFormats.length) errors.push('duplicate output format');
    if (definition.category === 'convert') {
      if (outputFormats.length === 0) errors.push('conversion requires an output format');
      if (outputFormats.some((format) => inputFormats.includes(format))) errors.push('conversion input and output formats must differ');
    }

    const capability = typeof definition.capabilityId === 'string'
      ? getToolCapabilityContract(definition.capabilityId)
      : undefined;
    if (!capability) errors.push(`capability does not exist: ${String(definition.capabilityId)}`);
    else {
      if (definition.category !== capability.category) errors.push('capability category does not match');
      if (!sameValues(inputFormats, capability.inputFormats)) errors.push('capability inputFormats do not match');
      if (!sameValues(outputFormats, capability.outputFormats)) errors.push('capability outputFormats do not match');
    }

    if (!Array.isArray(definition.currentLimitations) || definition.currentLimitations.length === 0) {
      errors.push('currentLimitations requires at least one item');
    } else if (definition.currentLimitations.some((item) => typeof item !== 'string' || item.trim() === '')) {
      errors.push('currentLimitations contains an empty item');
    }
    if (!Array.isArray(definition.bodyPoints) || definition.bodyPoints.length === 0) {
      errors.push('bodyPoints requires at least one item');
    } else {
      if (definition.bodyPoints.some((item) => !item || typeof item.title !== 'string' || item.title.trim() === '' || typeof item.body !== 'string' || item.body.trim() === '')) {
        errors.push('bodyPoints contains an incomplete item');
      }
      const signature = definition.bodyPoints
        .map((item) => `${item.title.trim().toLowerCase()}\n${item.body.trim().toLowerCase()}`)
        .join('\n---\n');
      if (bodySignatures.has(signature)) errors.push('duplicate bodyPoints content');
      bodySignatures.add(signature);
    }
    if (!Array.isArray(definition.steps) || definition.steps.length < 3) errors.push('steps requires at least three items');
    else if (definition.steps.some((item) => !item || typeof item.title !== 'string' || item.title.trim() === '' || typeof item.body !== 'string' || item.body.trim() === '')) {
      errors.push('steps contains an incomplete item');
    }
    if (!Array.isArray(definition.faqs) || definition.faqs.length < 2) errors.push('faqs requires at least two items');
    else if (definition.faqs.some((item) => !item || typeof item.question !== 'string' || item.question.trim() === '' || typeof item.answer !== 'string' || item.answer.trim() === '')) {
      errors.push('faqs contains an incomplete item');
    }
    if (definition.slug && slugs.has(definition.slug)) errors.push(`duplicate slug: ${definition.slug}`);
    if (definition.route && routes.has(definition.route)) errors.push(`duplicate route: ${definition.route}`);
    if (definition.slug) slugs.add(definition.slug);
    if (definition.route) routes.add(definition.route);
  }

  const definitionsBySlug = new Map(
    definitions
      .filter((candidate): candidate is Partial<ToolDefinition> => Boolean(candidate) && typeof candidate === 'object')
      .map((definition) => [definition.slug, definition]),
  );
  for (const candidate of definitions) {
    if (!candidate || typeof candidate !== 'object') continue;
    const definition = candidate as Partial<ToolDefinition>;
    const related = Array.isArray(definition.relatedToolSlugs) ? definition.relatedToolSlugs : [];
    if (!Array.isArray(definition.relatedToolSlugs)) errors.push('relatedToolSlugs must be an array');
    const seenRelated = new Set<string>();
    for (const relatedSlug of related) {
      if (relatedSlug === definition.slug) errors.push(`related tool cannot link to itself: ${relatedSlug}`);
      if (seenRelated.has(relatedSlug)) errors.push(`duplicate related tool: ${relatedSlug}`);
      seenRelated.add(relatedSlug);
      const target = definitionsBySlug.get(relatedSlug);
      if (!target) errors.push(`related tool does not exist: ${relatedSlug}`);
      else if (target.releaseWave !== 'mvp') errors.push(`related tool is not exposed in the MVP registry: ${relatedSlug}`);
    }
  }

  if (errors.length > 0) throw new Error(errors.sort().reverse().join('\n'));
  return definitions as readonly ToolDefinition[];
}

export const toolDefinitions = validateToolDefinitions([
  csvViewerDefinition,
  csvSqlQueryDefinition,
  csvToJsonDefinition,
  jsonToCsvDefinition,
  csvToParquetDefinition,
  parquetViewerDefinition,
  sqliteViewerDefinition,
]);

const toolsBySlug = new Map(toolDefinitions.map((definition) => [definition.slug, definition]));

export function listToolDefinitions() {
  return toolDefinitions;
}

export function getToolDefinition(slug: string) {
  return toolsBySlug.get(slug);
}
