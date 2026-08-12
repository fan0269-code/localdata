import { describe, expect, expectTypeOf, it } from 'vitest';

import {
  validateRowWindowRequest,
  validateRowWindow,
  validateTotalRows,
  type RowWindow,
  type TotalRows,
} from '../../engines/contracts';

describe('row-window contracts', () => {
  it('preserves bounded bigint row windows without converting counts to number', () => {
    const request = validateRowWindowRequest({ tableId: 'table-1', offset: 0n, limit: 1_000 });
    const totalRows = validateTotalRows({ kind: 'known', value: 9_007_199_254_740_993n });
    const window = {
      columns: [],
      rows: [],
      offset: request.offset,
      totalRows,
    } satisfies RowWindow;

    expect(request).toEqual({ tableId: 'table-1', offset: 0n, limit: 1_000 });
    expect(window.totalRows).toEqual({ kind: 'known', value: 9_007_199_254_740_993n });
    expectTypeOf(window.totalRows).toMatchTypeOf<TotalRows>();
  });

  it.each([
    ['negative offset', { tableId: 'table-1', offset: -1n, limit: 10 }],
    ['number offset', { tableId: 'table-1', offset: 0, limit: 10 }],
    ['zero limit', { tableId: 'table-1', offset: 0n, limit: 0 }],
    ['fractional limit', { tableId: 'table-1', offset: 0n, limit: 1.5 }],
    ['limit above 1,000', { tableId: 'table-1', offset: 0n, limit: 1_001 }],
    ['missing table', { tableId: '', offset: 0n, limit: 10 }],
  ])('rejects an invalid row-window request: %s', (_case, input) => {
    expect(() => validateRowWindowRequest(input)).toThrow(/invalid row window request/i);
  });

  it('accepts only exact bigint known counts or the explicit unknown variant', () => {
    expect(validateTotalRows({ kind: 'unknown' })).toEqual({ kind: 'unknown' });
    expect(validateTotalRows({ kind: 'known', value: 0n })).toEqual({ kind: 'known', value: 0n });

    for (const invalid of [
      { kind: 'known', value: Number.MAX_SAFE_INTEGER + 1 },
      { kind: 'known', value: 12 },
      { kind: 'known', value: -1n },
      { kind: 'known' },
      { kind: 'unknown', value: 0n },
      { kind: 'estimated', value: 10n },
    ]) {
      expect(() => validateTotalRows(invalid)).toThrow(/invalid total rows/i);
    }
  });

  it('rejects unbounded or unsafe row-window results at runtime', () => {
    const validWindow = {
      columns: [],
      rows: [],
      offset: 0n,
      totalRows: { kind: 'known', value: 1n },
    };

    expect(validateRowWindow(validWindow)).toEqual(validWindow);
    expect(() => validateRowWindow({
      ...validWindow,
      totalRows: { kind: 'known', value: Number.MAX_SAFE_INTEGER + 1 },
    })).toThrow(/invalid row window/i);
    expect(() => validateRowWindow({
      ...validWindow,
      rows: Array.from({ length: 1_001 }, () => ({})),
    })).toThrow(/invalid row window/i);

    expect(validateRowWindow({
      columns: [{ id: 'name', name: 'Name', logicalType: 'string', nullable: false }],
      rows: [{ name: 'Ada' }],
      offset: 0n,
      totalRows: { kind: 'known', value: 1n },
    })).toEqual({
      columns: [{ id: 'name', name: 'Name', logicalType: 'string', nullable: false }],
      rows: [{ name: 'Ada' }],
      offset: 0n,
      totalRows: { kind: 'known', value: 1n },
    });
  });
});
