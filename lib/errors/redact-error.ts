import {
  ENGINE_ERROR_DEFINITIONS,
  type EngineErrorCode,
  type EngineErrorDetail,
  type EngineErrorPayload,
} from './error-codes';

const OPERATIONS = new Set(['open', 'rows', 'profile', 'query', 'export', 'close']);
const PHASES = new Set(['validation', 'loading-engine', 'opening', 'profiling', 'querying', 'converting', 'exporting', 'closing']);
const FORMATS = new Set(['csv', 'tsv', 'json', 'ndjson', 'parquet', 'sqlite']);

const isSafeInteger = (value: unknown): value is number => (
  typeof value === 'number'
  && Number.isSafeInteger(value)
  && value >= 0
);

const detailAllowlist: Readonly<Record<string, (value: unknown) => value is EngineErrorDetail>> = {
  operation: (value): value is string => typeof value === 'string' && OPERATIONS.has(value),
  phase: (value): value is string => typeof value === 'string' && PHASES.has(value),
  format: (value): value is string => typeof value === 'string' && FORMATS.has(value),
  rowNumber: isSafeInteger,
  columnNumber: isSafeInteger,
  retryAfterMs: isSafeInteger,
  cancelled: (value): value is boolean => typeof value === 'boolean',
  timedOut: (value): value is boolean => typeof value === 'boolean',
};

export interface RedactErrorOptions {
  readonly code?: EngineErrorCode;
  readonly details?: Readonly<Record<string, unknown>>;
}

function redactDetails(details: Readonly<Record<string, unknown>> | undefined) {
  if (!details) {
    return undefined;
  }

  const safeDetails: Record<string, EngineErrorDetail> = {};
  for (const [key, value] of Object.entries(details)) {
    const accepts = detailAllowlist[key];
    if (accepts?.(value)) {
      safeDetails[key] = value;
    }
  }

  return Object.keys(safeDetails).length > 0 ? safeDetails : undefined;
}

export function redactError(_error: unknown, options: RedactErrorOptions = {}): EngineErrorPayload {
  const requestedCode = options.code;
  const code: EngineErrorCode = requestedCode
    && Object.prototype.hasOwnProperty.call(ENGINE_ERROR_DEFINITIONS, requestedCode)
    ? requestedCode
    : 'OPERATION_FAILED';
  const definition = ENGINE_ERROR_DEFINITIONS[code];
  const details = redactDetails(options.details);

  return {
    code,
    message: definition.message,
    recoverable: definition.recoverable,
    ...(details ? { details } : {}),
  };
}

export class EngineOperationError extends Error {
  readonly payload: EngineErrorPayload;

  constructor(payload: EngineErrorPayload) {
    super(payload.message);
    this.name = 'EngineOperationError';
    this.payload = payload;
  }

  toJSON(): EngineErrorPayload {
    return this.payload;
  }
}
