import {
  validateQueryRequest,
  validateQueryResult,
  validateRowWindow,
  validateRowWindowRequest,
} from './contracts';
import type {
  DataEngine,
  DataProfile,
  EngineProgress,
  ExportArtifact,
  ExportRequest,
  OpenDataSource,
  OpenOptions,
  QueryRequest,
  QueryResult,
  RowWindow,
  RowWindowRequest,
} from './contracts';
import type { EngineErrorCode } from '../lib/errors/error-codes';
import { EngineOperationError, redactError } from '../lib/errors/redact-error';

export type EngineDataOperation =
  | Readonly<{ requestId: string; type: 'open'; file: File; options: OpenOptions }>
  | Readonly<{ requestId: string; type: 'rows'; request: RowWindowRequest }>
  | Readonly<{ requestId: string; type: 'profile'; tableId: string }>
  | Readonly<{ requestId: string; type: 'query'; request: QueryRequest }>
  | Readonly<{ requestId: string; type: 'export'; request: ExportRequest }>;

export type EngineControlOperation =
  | Readonly<{ requestId: string; type: 'cancel'; targetRequestId: string }>
  | Readonly<{ requestId: string; type: 'close' }>;

export type EngineOperation = EngineDataOperation | EngineControlOperation;

export type EngineOperationResult<T extends EngineOperation> =
  T extends Readonly<{ type: 'open' }> ? OpenDataSource
    : T extends Readonly<{ type: 'rows' }> ? RowWindow
      : T extends Readonly<{ type: 'profile' }> ? DataProfile
        : T extends Readonly<{ type: 'query' }> ? QueryResult
          : T extends Readonly<{ type: 'export' }> ? ExportArtifact
            : T extends Readonly<{ type: 'cancel' }> ? boolean
              : void;

export interface EngineProgressEvent extends EngineProgress {
  readonly requestId: string;
  readonly type: 'progress';
}

export interface ExecuteOperationOptions {
  readonly signal?: AbortSignal;
  readonly onProgress?: (event: EngineProgressEvent) => void;
}

type EngineDataOperationResult = OpenDataSource | RowWindow | DataProfile | QueryResult | ExportArtifact;

interface PendingOperation {
  readonly requestId: string;
  readonly operation: EngineDataOperation['type'];
  readonly abortController: AbortController;
  readonly onProgress?: (event: EngineProgressEvent) => void;
  readonly resolve: (value: EngineDataOperationResult) => void;
  readonly reject: (reason: EngineOperationError) => void;
  detachExternalAbort?: () => void;
  settled: boolean;
}

const PROGRESS_PHASES = new Set<EngineProgress['phase']>([
  'opening',
  'profiling',
  'querying',
  'converting',
  'exporting',
  'closing',
]);

function isValidProgress(progress: EngineProgress) {
  return PROGRESS_PHASES.has(progress.phase)
    && Number.isFinite(progress.completed)
    && progress.completed >= 0
    && (
      progress.total === null
      || (Number.isFinite(progress.total) && progress.total >= progress.completed)
    );
}

export class EngineOperationController {
  readonly #engine: DataEngine;
  readonly #pending = new Map<string, PendingOperation>();
  #closed = false;
  #closePromise: Promise<void> | undefined;

  constructor(engine: DataEngine) {
    this.#engine = engine;
  }

  execute<T extends EngineOperation>(
    operation: T,
    options: ExecuteOperationOptions = {},
  ): Promise<EngineOperationResult<T>> {
    if (operation.type === 'cancel') {
      return Promise.resolve(this.cancel(operation.targetRequestId)) as Promise<EngineOperationResult<T>>;
    }
    if (operation.type === 'close') {
      return this.close() as Promise<EngineOperationResult<T>>;
    }
    return this.#executeDataOperation(operation, options) as Promise<EngineOperationResult<T>>;
  }

  reportProgress(requestId: string, progress: EngineProgress): boolean {
    const pending = this.#pending.get(requestId);
    if (!pending || pending.settled || !isValidProgress(progress)) {
      return false;
    }

    pending.onProgress?.({ requestId, type: 'progress', ...progress });
    return true;
  }

  cancel(targetRequestId: string): boolean {
    const pending = this.#pending.get(targetRequestId);
    if (!pending || pending.settled) {
      return false;
    }

    pending.abortController.abort();
    this.#rejectPending(pending, this.#error('OPERATION_CANCELLED', {
      operation: pending.operation,
      cancelled: true,
    }));
    return true;
  }

  close(): Promise<void> {
    if (this.#closePromise) {
      return this.#closePromise;
    }

    this.#closed = true;
    for (const pending of [...this.#pending.values()]) {
      pending.abortController.abort();
      this.#rejectPending(pending, this.#error('ENGINE_CLOSED', {
        operation: pending.operation,
      }));
    }

    this.#closePromise = Promise.resolve()
      .then(() => this.#engine.close())
      .catch((error: unknown) => {
        throw new EngineOperationError(redactError(error, {
          code: 'OPERATION_FAILED',
          details: { operation: 'close', phase: 'closing' },
        }));
      });
    return this.#closePromise;
  }

  #executeDataOperation(
    operation: EngineDataOperation,
    options: ExecuteOperationOptions,
  ): Promise<EngineDataOperationResult> {
    if (this.#closed) {
      return Promise.reject(this.#error('ENGINE_CLOSED', { operation: operation.type }));
    }
    if (operation.requestId.length === 0 || this.#pending.has(operation.requestId)) {
      return Promise.reject(this.#error('INVALID_REQUEST', { operation: operation.type }));
    }
    try {
      if (operation.type === 'rows') validateRowWindowRequest(operation.request);
      if (operation.type === 'query') validateQueryRequest(operation.request);
    } catch {
      return Promise.reject(this.#error('INVALID_REQUEST', { operation: operation.type }));
    }

    let resolvePromise!: (value: EngineDataOperationResult) => void;
    let rejectPromise!: (reason: EngineOperationError) => void;
    const result = new Promise<EngineDataOperationResult>((resolve, reject) => {
      resolvePromise = resolve;
      rejectPromise = reject;
    });
    const pending: PendingOperation = {
      requestId: operation.requestId,
      operation: operation.type,
      abortController: new AbortController(),
      onProgress: options.onProgress,
      resolve: resolvePromise,
      reject: rejectPromise,
      settled: false,
    };
    this.#pending.set(operation.requestId, pending);

    if (options.signal) {
      const abort = () => {
        if (this.#pending.get(operation.requestId) === pending) {
          this.cancel(operation.requestId);
        }
      };
      options.signal.addEventListener('abort', abort, { once: true });
      pending.detachExternalAbort = () => options.signal?.removeEventListener('abort', abort);
      if (options.signal.aborted) {
        abort();
      }
    }

    void Promise.resolve().then(() => {
      if (pending.settled || this.#pending.get(operation.requestId) !== pending) {
        return;
      }
      return this.#invoke(operation, pending.abortController.signal).then(
        (value) => this.#resolveOperationResult(pending, operation, value),
        (error: unknown) => this.#rejectPending(
          pending,
          this.#error('OPERATION_FAILED', { operation: operation.type }, error),
        ),
      );
    });

    return result;
  }

  #invoke(
    operation: EngineDataOperation,
    signal: AbortSignal,
  ): Promise<EngineDataOperationResult> {
    switch (operation.type) {
      case 'open':
        return this.#engine.open(operation.file, operation.options, signal);
      case 'rows':
        return this.#engine.getRows(operation.request, signal);
      case 'profile':
        return this.#engine.getProfile(operation.tableId, signal);
      case 'query':
        return this.#engine.query
          ? this.#engine.query(operation.request, signal)
          : Promise.reject(this.#error('ENGINE_UNAVAILABLE', { operation: 'query' }));
      case 'export':
        return this.#engine.export(operation.request, signal);
    }
  }

  #resolvePending(pending: PendingOperation, value: EngineDataOperationResult) {
    if (pending.settled || this.#pending.get(pending.requestId) !== pending) {
      return;
    }
    this.#finishPending(pending);
    pending.resolve(value);
  }

  #resolveOperationResult(
    pending: PendingOperation,
    operation: EngineDataOperation,
    value: EngineDataOperationResult,
  ) {
    try {
      const safeValue = operation.type === 'rows'
        ? validateRowWindow(value, operation.request.limit)
        : operation.type === 'query'
          ? validateQueryResult(value, operation.request.limit)
          : value;
      this.#resolvePending(pending, safeValue);
    } catch (error: unknown) {
      this.#rejectPending(
        pending,
        this.#error('OPERATION_FAILED', { operation: operation.type }, error),
      );
    }
  }

  #rejectPending(pending: PendingOperation, error: EngineOperationError) {
    if (pending.settled || this.#pending.get(pending.requestId) !== pending) {
      return;
    }
    this.#finishPending(pending);
    pending.reject(error);
  }

  #finishPending(pending: PendingOperation) {
    pending.settled = true;
    pending.detachExternalAbort?.();
    if (this.#pending.get(pending.requestId) === pending) {
      this.#pending.delete(pending.requestId);
    }
  }

  #error(
    code: EngineErrorCode,
    details: Readonly<Record<string, unknown>>,
    rawError?: unknown,
  ) {
    return new EngineOperationError(redactError(rawError, { code, details }));
  }
}
