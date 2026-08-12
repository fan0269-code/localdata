import type { DataFormat } from '../../tools/types';

export const MAX_FORMAT_PROBE_BYTES = 65_536;

export type FormatEvidence = Readonly<{
  source: 'extension' | 'mime' | 'magic' | 'probe';
  format?: DataFormat;
  outcome: 'supports' | 'conflicts' | 'inconclusive';
}>;

export type FormatDetectionResult = Readonly<{
  status: 'detected' | 'ambiguous' | 'empty' | 'unsupported' | 'conflict';
  format: DataFormat | null;
  confidence: 'high' | 'medium' | 'low' | 'none';
  reason: string;
  evidence: readonly FormatEvidence[];
  bytesRead: number;
}>;

export type DetectFormatOptions = Readonly<{
  signal?: AbortSignal;
}>;

const extensionFormats: Readonly<Record<string, DataFormat>> = {
  csv: 'csv',
  tsv: 'tsv',
  json: 'json',
  jsonl: 'ndjson',
  ndjson: 'ndjson',
  parquet: 'parquet',
  sqlite: 'sqlite',
  sqlite3: 'sqlite',
  db: 'sqlite',
};

const mimeFormats: Readonly<Record<string, DataFormat>> = {
  'text/csv': 'csv',
  'application/csv': 'csv',
  'text/tab-separated-values': 'tsv',
  'application/json': 'json',
  'application/x-ndjson': 'ndjson',
  'application/vnd.apache.parquet': 'parquet',
  'application/x-parquet': 'parquet',
  'application/vnd.sqlite3': 'sqlite',
  'application/x-sqlite3': 'sqlite',
};

const SQLITE_MAGIC = new TextEncoder().encode('SQLite format 3\0');
const PARQUET_MAGIC = new TextEncoder().encode('PAR1');

function mappedExtension(name: string) {
  const basename = name.split(/[\\/]/).at(-1) ?? '';
  const dot = basename.lastIndexOf('.');
  return dot < 0 ? undefined : extensionFormats[basename.slice(dot + 1).toLowerCase()];
}

function startsWithBytes(bytes: Uint8Array, expected: Uint8Array) {
  return bytes.length >= expected.length && expected.every((value, index) => bytes[index] === value);
}

function abortError() {
  return new DOMException('The format probe was cancelled.', 'AbortError');
}

async function readPrefix(file: File, signal?: AbortSignal) {
  if (signal?.aborted) throw abortError();

  const read = file.slice(0, Math.min(file.size, MAX_FORMAT_PROBE_BYTES)).arrayBuffer();
  if (!signal) return new Uint8Array(await read);

  let removeAbortListener = () => {};
  const cancelled = new Promise<never>((_resolve, reject) => {
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    removeAbortListener = () => signal.removeEventListener('abort', onAbort);
  });

  try {
    return new Uint8Array(await Promise.race([read, cancelled]));
  } finally {
    removeAbortListener();
  }
}

function decodeUtf8(bytes: Uint8Array, completeFile: boolean) {
  try {
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const text = decoder.decode(bytes, completeFile ? undefined : { stream: true });
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  } catch {
    return undefined;
  }
}

function countDelimiter(line: string, delimiter: ',' | '\t') {
  let count = 0;
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') index += 1;
      else quoted = !quoted;
    } else if (!quoted && character === delimiter) {
      count += 1;
    }
  }
  return count;
}

function hasConsistentDelimiter(text: string, delimiter: ',' | '\t') {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0).slice(0, 8);
  if (lines.length < 2) return false;
  const firstTwo = lines.slice(0, 2).map((line) => countDelimiter(line, delimiter));
  return firstTwo[0] > 0 && firstTwo[0] === firstTwo[1];
}

function probeText(text: string, completeFile: boolean) {
  const trimmed = text.trimStart();
  const formats: DataFormat[] = [];
  let incompleteJson = false;

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    if (!completeFile) incompleteJson = true;
    else {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed) || (typeof parsed === 'object' && parsed !== null)) formats.push('json');
      } catch {
        // A bounded probe never exposes parser input or raw parser diagnostics.
      }
    }
  }

  if (hasConsistentDelimiter(text, ',')) formats.push('csv');
  if (hasConsistentDelimiter(text, '\t')) formats.push('tsv');
  return { formats, incompleteJson };
}

function controlledResult(
  status: FormatDetectionResult['status'],
  format: DataFormat | null,
  confidence: FormatDetectionResult['confidence'],
  reason: string,
  evidence: readonly FormatEvidence[],
  bytesRead: number,
): FormatDetectionResult {
  return { status, format, confidence, reason, evidence, bytesRead };
}

export async function detectFormat(file: File, options: DetectFormatOptions = {}): Promise<FormatDetectionResult> {
  const extension = mappedExtension(file.name);
  const mime = mimeFormats[file.type.toLowerCase()];
  const metadataEvidence: FormatEvidence[] = [
    extension
      ? { source: 'extension', format: extension, outcome: 'supports' }
      : { source: 'extension', outcome: 'inconclusive' },
    mime
      ? { source: 'mime', format: mime, outcome: 'supports' }
      : { source: 'mime', outcome: 'inconclusive' },
  ];

  const bytes = await readPrefix(file, options.signal);
  if (bytes.length === 0) {
    return controlledResult('empty', null, 'none', 'The selected file is empty.', metadataEvidence, 0);
  }

  const contentFormats: DataFormat[] = [];
  const contentEvidence: FormatEvidence[] = [];
  if (startsWithBytes(bytes, SQLITE_MAGIC)) {
    contentFormats.push('sqlite');
    contentEvidence.push({ source: 'magic', format: 'sqlite', outcome: 'supports' });
  } else if (startsWithBytes(bytes, PARQUET_MAGIC)) {
    contentFormats.push('parquet');
    contentEvidence.push({ source: 'magic', format: 'parquet', outcome: 'supports' });
  } else {
    contentEvidence.push({ source: 'magic', outcome: 'inconclusive' });
    const completeFile = file.size <= MAX_FORMAT_PROBE_BYTES;
    const text = decodeUtf8(bytes, completeFile);
    const probed = text === undefined
      ? { formats: [], incompleteJson: false }
      : probeText(text, completeFile);
    contentFormats.push(...probed.formats);
    if (probed.formats.length === 0) {
      contentEvidence.push({
        source: 'probe',
        ...(probed.incompleteJson ? { format: 'json' as const } : {}),
        outcome: 'inconclusive',
      });
    } else {
      contentEvidence.push(...probed.formats.map((format): FormatEvidence => ({ source: 'probe', format, outcome: 'supports' })));
    }
  }

  const evidence = [...metadataEvidence, ...contentEvidence];
  const metadataFormats = [extension, mime].filter((format): format is DataFormat => format !== undefined);
  const allFormats = new Set([...metadataFormats, ...contentFormats]);

  if (contentFormats.length > 1) {
    return controlledResult('ambiguous', null, 'low', 'The bounded text probe matches more than one delimiter.', evidence, bytes.length);
  }

  if (allFormats.size > 1) {
    return controlledResult('conflict', null, 'none', 'The file metadata and bounded content evidence disagree.', evidence, bytes.length);
  }

  const candidate = [...allFormats][0];
  if (!candidate) {
    return controlledResult('unsupported', null, 'none', 'No supported format could be established.', evidence, bytes.length);
  }

  const metadataSupport = metadataFormats.filter((format) => format === candidate).length;
  const contentSupport = contentFormats.filter((format) => format === candidate).length;
  if (contentSupport === 0) {
    if (evidence.some((item) => item.source === 'probe' && item.format === candidate && item.outcome === 'inconclusive')) {
      return controlledResult('ambiguous', candidate, 'low', 'The bounded probe did not contain a complete value.', evidence, bytes.length);
    }
    return controlledResult('conflict', null, 'none', 'The claimed format is not supported by the bounded content evidence.', evidence, bytes.length);
  }

  if (metadataSupport === 0) {
    return controlledResult('ambiguous', candidate, 'low', 'Content evidence needs an agreeing file metadata signal.', evidence, bytes.length);
  }

  const confidence = metadataSupport > 1 || candidate === 'sqlite' || candidate === 'parquet' ? 'high' : 'medium';
  return controlledResult('detected', candidate, confidence, 'The bounded probe agrees with the file metadata.', evidence, bytes.length);
}
