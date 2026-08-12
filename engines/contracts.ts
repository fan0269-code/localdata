import type { DataFormat } from '../tools/types';

export type { EngineErrorCode, EngineErrorPayload } from '../lib/errors/error-codes';

export type TotalRows =
  | Readonly<{ kind: 'known'; value: bigint }>
  | Readonly<{ kind: 'unknown' }>;

export interface RowWindowRequest {
  readonly tableId: string;
  readonly offset: bigint;
  readonly limit: number;
  readonly sort?: readonly SortRule[];
  readonly filters?: readonly FilterRule[];
  readonly search?: string;
}

export type ScalarValue = string | number | bigint | boolean | null;
export type EngineRow = Readonly<Record<string, ScalarValue>>;

export interface ColumnSchema {
  readonly id: string;
  readonly name: string;
  readonly logicalType: string;
  readonly nullable: boolean;
}

export interface RowWindow {
  readonly columns: readonly ColumnSchema[];
  readonly rows: readonly EngineRow[];
  readonly offset: bigint;
  readonly totalRows: TotalRows;
}

export interface SortRule {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface FilterRule {
  readonly columnId: string;
  readonly operator:
    | 'equals'
    | 'not-equals'
    | 'contains'
    | 'starts-with'
    | 'is-null'
    | 'is-not-null'
    | 'greater-than'
    | 'less-than';
  readonly value?: ScalarValue;
}

export interface OpenOptions {
  readonly formatHint?: DataFormat;
  readonly csv?: Readonly<{
    delimiter?: ',' | '\t' | ';' | '|';
    header: boolean;
    encoding: 'utf-8';
  }>;
}

export interface TableSummary {
  readonly id: string;
  readonly name: string;
  readonly rowCount: TotalRows;
}

export interface OpenDataSource {
  readonly sourceId: string;
  readonly format: DataFormat;
  readonly sizeBytes: number;
  readonly tables: readonly TableSummary[];
}

export interface ColumnProfile {
  readonly columnId: string;
  readonly nullCount: TotalRows;
  readonly distinctCount: TotalRows;
  readonly min: ScalarValue;
  readonly max: ScalarValue;
}

export interface DataProfile {
  readonly tableId: string;
  readonly rowCount: TotalRows;
  readonly columns: readonly ColumnProfile[];
  readonly complete: boolean;
}

export interface EngineProgress {
  readonly phase: 'opening' | 'profiling' | 'querying' | 'converting' | 'exporting' | 'closing';
  readonly completed: number;
  readonly total: number | null;
}

declare const validatedSelectBrand: unique symbol;

export interface ValidatedSelect {
  readonly [validatedSelectBrand]: 'ValidatedSelect';
}

export interface QueryRequest {
  readonly sourceId: string;
  readonly select: ValidatedSelect;
  readonly offset: bigint;
  readonly limit: number;
}

export interface QueryResult extends RowWindow {
  readonly elapsedMs: number;
  readonly truncated: boolean;
}

export type ExportFormat = Extract<DataFormat, 'csv' | 'json' | 'ndjson' | 'parquet'>;

export type ExportSource =
  | Readonly<{ kind: 'table'; tableId: string }>
  | Readonly<{ kind: 'accepted-query'; queryId: string }>;

export interface ExportRequest {
  readonly source: ExportSource;
  readonly format: ExportFormat;
}

export interface ExportArtifact {
  readonly mimeType: string;
  readonly blob: Blob;
  readonly sizeBytes: number;
}

export interface DataEngine {
  open(file: File, options: OpenOptions, signal: AbortSignal): Promise<OpenDataSource>;
  getRows(request: RowWindowRequest, signal: AbortSignal): Promise<RowWindow>;
  getProfile(tableId: string, signal: AbortSignal): Promise<DataProfile>;
  query?(request: QueryRequest, signal: AbortSignal): Promise<QueryResult>;
  export(request: ExportRequest, signal: AbortSignal): Promise<ExportArtifact>;
  close(): Promise<void>;
}

export function validateRowWindowRequest(input: unknown): RowWindowRequest {
  if (
    typeof input !== 'object'
    || input === null
    || !('tableId' in input)
    || typeof input.tableId !== 'string'
    || input.tableId.length === 0
    || !('offset' in input)
    || typeof input.offset !== 'bigint'
    || input.offset < 0n
    || !('limit' in input)
    || typeof input.limit !== 'number'
    || !Number.isInteger(input.limit)
    || input.limit < 1
    || input.limit > 1_000
  ) {
    throw new TypeError('Invalid row window request');
  }

  return input as RowWindowRequest;
}

export function validateQueryRequest(input: unknown): QueryRequest {
  if (
    typeof input !== 'object'
    || input === null
    || !('sourceId' in input)
    || typeof input.sourceId !== 'string'
    || input.sourceId.length === 0
    || !('select' in input)
    || typeof input.select !== 'object'
    || input.select === null
    || !('offset' in input)
    || typeof input.offset !== 'bigint'
    || input.offset < 0n
    || !('limit' in input)
    || typeof input.limit !== 'number'
    || !Number.isInteger(input.limit)
    || input.limit < 1
    || input.limit > 1_000
  ) {
    throw new TypeError('Invalid query request');
  }

  return input as QueryRequest;
}

export function validateTotalRows(input: unknown): TotalRows {
  if (typeof input !== 'object' || input === null || !('kind' in input)) {
    throw new TypeError('Invalid total rows');
  }

  if (input.kind === 'unknown' && Object.keys(input).length === 1) {
    return { kind: 'unknown' };
  }

  if (
    input.kind === 'known'
    && Object.keys(input).length === 2
    && 'value' in input
    && typeof input.value === 'bigint'
    && input.value >= 0n
  ) {
    return { kind: 'known', value: input.value };
  }

  throw new TypeError('Invalid total rows');
}

const isScalarValue = (value: unknown): value is ScalarValue => (
  value === null
  || typeof value === 'string'
  || typeof value === 'bigint'
  || typeof value === 'boolean'
  || (typeof value === 'number' && Number.isFinite(value))
);

export function validateRowWindow(input: unknown, maximumRows = 1_000): RowWindow {
  if (
    typeof input !== 'object'
    || input === null
    || !('columns' in input)
    || !Array.isArray(input.columns)
    || !('rows' in input)
    || !Array.isArray(input.rows)
    || !Number.isInteger(maximumRows)
    || maximumRows < 1
    || maximumRows > 1_000
    || input.rows.length > maximumRows
    || !('offset' in input)
    || typeof input.offset !== 'bigint'
    || input.offset < 0n
    || !('totalRows' in input)
  ) {
    throw new TypeError('Invalid row window');
  }

  try {
    const columns = input.columns.map((column: unknown) => {
      if (
        typeof column !== 'object'
        || column === null
        || !('id' in column)
        || typeof column.id !== 'string'
        || !('name' in column)
        || typeof column.name !== 'string'
        || !('logicalType' in column)
        || typeof column.logicalType !== 'string'
        || !('nullable' in column)
        || typeof column.nullable !== 'boolean'
      ) {
        throw new TypeError('Invalid column schema');
      }
      return {
        id: column.id,
        name: column.name,
        logicalType: column.logicalType,
        nullable: column.nullable,
      };
    });
    const rows = input.rows.map((row: unknown) => {
      if (typeof row !== 'object' || row === null || Array.isArray(row)) {
        throw new TypeError('Invalid row');
      }
      const entries = Object.entries(row);
      if (!entries.every(([, value]) => isScalarValue(value))) {
        throw new TypeError('Invalid row value');
      }
      return Object.fromEntries(entries) as EngineRow;
    });

    return {
      columns,
      rows,
      offset: input.offset,
      totalRows: validateTotalRows(input.totalRows),
    };
  } catch {
    throw new TypeError('Invalid row window');
  }
}

export function validateQueryResult(input: unknown, maximumRows: number): QueryResult {
  if (
    typeof input !== 'object'
    || input === null
    || !('elapsedMs' in input)
    || typeof input.elapsedMs !== 'number'
    || !Number.isFinite(input.elapsedMs)
    || input.elapsedMs < 0
    || !('truncated' in input)
    || typeof input.truncated !== 'boolean'
  ) {
    throw new TypeError('Invalid query result');
  }

  try {
    return {
      ...validateRowWindow(input, maximumRows),
      elapsedMs: input.elapsedMs,
      truncated: input.truncated,
    };
  } catch {
    throw new TypeError('Invalid query result');
  }
}
