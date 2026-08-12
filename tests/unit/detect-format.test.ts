import { describe, expect, it, vi } from 'vitest';

import {
  MAX_FORMAT_PROBE_BYTES,
  detectFormat,
} from '../../lib/files/detect-format';
import { selectSingleFile } from '../../lib/files/file-policy';

function file(parts: BlobPart[], name: string, type = '') {
  return new File(parts, name, { type });
}

describe('detectFormat', () => {
  it('detects SQLite only when its standard header agrees with metadata', async () => {
    const result = await detectFormat(file([
      new TextEncoder().encode('SQLite format 3\0'),
      new Uint8Array(64),
    ], 'catalog.sqlite', 'application/vnd.sqlite3'));

    expect(result).toMatchObject({ status: 'detected', format: 'sqlite', confidence: 'high' });
    expect(result.evidence).toEqual(expect.arrayContaining([
      { source: 'extension', format: 'sqlite', outcome: 'supports' },
      { source: 'mime', format: 'sqlite', outcome: 'supports' },
      { source: 'magic', format: 'sqlite', outcome: 'supports' },
    ]));
  });

  it('detects Parquet from combined magic and extension evidence', async () => {
    const result = await detectFormat(file([
      new TextEncoder().encode('PAR1'),
      new Uint8Array(64),
    ], 'events.parquet', 'application/octet-stream'));

    expect(result).toMatchObject({ status: 'detected', format: 'parquet', confidence: 'high' });
    expect(result.evidence.map((item) => item.source)).toEqual(expect.arrayContaining(['extension', 'magic']));
  });

  it('does not treat magic alone as final proof', async () => {
    const result = await detectFormat(file([
      new TextEncoder().encode('SQLite format 3\0'),
      new Uint8Array(32),
    ], 'mystery.bin', 'application/octet-stream'));

    expect(result).toMatchObject({ status: 'ambiguous', format: 'sqlite', confidence: 'low' });
  });

  it('uses a bounded delimiter probe to distinguish CSV from TSV', async () => {
    const csv = await detectFormat(file(['name,city\nAda,London\nLin,上海\n'], 'people.csv', 'text/csv'));
    const tsv = await detectFormat(file(['name\tcity\nAda\tLondon\nLin\t上海\n'], 'people.tsv', 'text/tab-separated-values'));

    expect(csv).toMatchObject({ status: 'detected', format: 'csv' });
    expect(tsv).toMatchObject({ status: 'detected', format: 'tsv' });
  });

  it('reports genuinely ambiguous CSV and TSV probe evidence', async () => {
    const result = await detectFormat(file(['a,b\tc\n1,2\t3\n'], 'records.txt', 'text/plain'));

    expect(result).toMatchObject({ status: 'ambiguous', format: null, confidence: 'low' });
    expect(result.reason).not.toContain('a,b');
  });

  it.each([
    ['array', '[{"name":"Ada"},{"name":"林"}]'],
    ['single object', '{"name":"Ada","city":"上海"}'],
  ])('detects a JSON %s with Unicode content', async (_shape, content) => {
    const result = await detectFormat(file([content], 'records.json', 'application/json'));
    expect(result).toMatchObject({ status: 'detected', format: 'json' });
  });

  it('accepts a UTF-8 BOM before JSON or delimited text', async () => {
    const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
    const json = await detectFormat(file([bom, '[{"city":"北京"}]'], 'records.json', 'application/json'));
    const csv = await detectFormat(file([bom, 'name,city\nAda,北京\n'], 'records.csv', 'text/csv'));

    expect(json.format).toBe('json');
    expect(csv.format).toBe('csv');
  });

  it('returns an explicit empty result without inventing a format', async () => {
    const result = await detectFormat(file([], 'empty.csv', 'text/csv'));

    expect(result).toEqual({
      status: 'empty',
      format: null,
      confidence: 'none',
      reason: 'The selected file is empty.',
      evidence: expect.any(Array),
      bytesRead: 0,
    });
  });

  it('rejects a renamed invalid file even when its extension and MIME claim SQLite', async () => {
    const result = await detectFormat(file(['this is not a database'], 'renamed.sqlite', 'application/vnd.sqlite3'));

    expect(result).toMatchObject({ status: 'conflict', format: null });
    expect(result.reason).not.toContain('this is not a database');
  });

  it('fails closed when extension, MIME, and content conflict', async () => {
    const result = await detectFormat(file(['a,b\n1,2\n'], 'records.json', 'text/csv'));

    expect(result).toMatchObject({ status: 'conflict', format: null, confidence: 'none' });
  });

  it('returns unsupported for content with no supported evidence', async () => {
    const result = await detectFormat(file([new Uint8Array([0x89, 0x50, 0x4e, 0x47])], 'image.png', 'image/png'));

    expect(result).toMatchObject({ status: 'unsupported', format: null, confidence: 'none' });
  });

  it('does not claim large JSON from an incomplete leading character probe', async () => {
    const result = await detectFormat(file([
      '{not-json',
      'x'.repeat(MAX_FORMAT_PROBE_BYTES + 1),
    ], 'large.json', 'application/json'));

    expect(result.status).not.toBe('detected');
    expect(result.evidence).toContainEqual({
      source: 'probe',
      format: 'json',
      outcome: 'inconclusive',
    });
  });

  it('can be cancelled before the probe reads bytes', async () => {
    const controller = new AbortController();
    controller.abort();
    const selected = file(['name,city\nAda,London\n'], 'records.csv', 'text/csv');
    const slice = vi.spyOn(selected, 'slice');

    await expect(detectFormat(selected, { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
    expect(slice).not.toHaveBeenCalled();
  });

  it('never requests or reports more than 65,536 bytes', async () => {
    const prefix = 'name,city\nAda,London\n';
    const selected = file([prefix, 'x'.repeat(MAX_FORMAT_PROBE_BYTES * 2)], 'large.csv', 'text/csv');
    const slice = vi.spyOn(selected, 'slice');

    const result = await detectFormat(selected);

    expect(slice).toHaveBeenCalledWith(0, MAX_FORMAT_PROBE_BYTES);
    expect(result.bytesRead).toBe(MAX_FORMAT_PROBE_BYTES);
  });

  it('keeps valid text evidence when the bounded edge splits a UTF-8 character', async () => {
    const rows = 'name,city\nAda,London\n';
    const padding = 'x'.repeat(MAX_FORMAT_PROBE_BYTES - new TextEncoder().encode(rows).length - 1);
    const selected = file([rows, padding, '😀', '\n'], 'large.csv', 'text/csv');

    const result = await detectFormat(selected);

    expect(result).toMatchObject({ status: 'detected', format: 'csv' });
    expect(result.bytesRead).toBe(MAX_FORMAT_PROBE_BYTES);
  });
});

describe('selectSingleFile', () => {
  it('accepts exactly one file', () => {
    const selected = file(['a,b\n1,2\n'], 'records.csv', 'text/csv');
    expect(selectSingleFile([selected])).toEqual({ ok: true, file: selected });
  });

  it('rejects multiple files outside a multi-file capability', () => {
    const result = selectSingleFile([
      file(['a'], 'one.csv', 'text/csv'),
      file(['b'], 'two.csv', 'text/csv'),
    ]);

    expect(result).toEqual({
      ok: false,
      code: 'MULTIPLE_FILES_NOT_ALLOWED',
      message: 'Choose one file only.',
    });
  });
});
