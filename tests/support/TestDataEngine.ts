import type {
  DataEngine,
  DataProfile,
  ExportArtifact,
  ExportRequest,
  OpenDataSource,
  OpenOptions,
  QueryRequest,
  QueryResult,
  RowWindow,
  RowWindowRequest,
} from '../../engines/contracts';

export interface Deferred<T> {
  readonly promise: Promise<T>;
  readonly resolve: (value: T) => void;
  readonly reject: (reason: unknown) => void;
}

function createDeferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

type EngineCall<T> = Readonly<{ input: T; signal: AbortSignal }>;

export class TestDataEngine implements DataEngine {
  readonly calls = {
    open: [] as EngineCall<Readonly<{ file: File; options: OpenOptions }>>[],
    rows: [] as EngineCall<RowWindowRequest>[],
    profile: [] as EngineCall<string>[],
    query: [] as EngineCall<QueryRequest>[],
    export: [] as EngineCall<ExportRequest>[],
  };

  closeCallCount = 0;

  readonly #openQueue: Deferred<OpenDataSource>[] = [];
  readonly #rowsQueue: Deferred<RowWindow>[] = [];
  readonly #profileQueue: Deferred<DataProfile>[] = [];
  readonly #queryQueue: Deferred<QueryResult>[] = [];
  readonly #exportQueue: Deferred<ExportArtifact>[] = [];
  readonly #closeQueue: Deferred<void>[] = [];

  deferOpen() {
    return this.#enqueue(this.#openQueue);
  }

  deferRows() {
    return this.#enqueue(this.#rowsQueue);
  }

  deferProfile() {
    return this.#enqueue(this.#profileQueue);
  }

  deferQuery() {
    return this.#enqueue(this.#queryQueue);
  }

  deferExport() {
    return this.#enqueue(this.#exportQueue);
  }

  deferClose() {
    return this.#enqueue(this.#closeQueue);
  }

  open(file: File, options: OpenOptions, signal: AbortSignal): Promise<OpenDataSource> {
    this.calls.open.push({ input: { file, options }, signal });
    return this.#take(this.#openQueue, 'open');
  }

  getRows(request: RowWindowRequest, signal: AbortSignal): Promise<RowWindow> {
    this.calls.rows.push({ input: request, signal });
    return this.#take(this.#rowsQueue, 'rows');
  }

  getProfile(tableId: string, signal: AbortSignal): Promise<DataProfile> {
    this.calls.profile.push({ input: tableId, signal });
    return this.#take(this.#profileQueue, 'profile');
  }

  query(request: QueryRequest, signal: AbortSignal): Promise<QueryResult> {
    this.calls.query.push({ input: request, signal });
    return this.#take(this.#queryQueue, 'query');
  }

  export(request: ExportRequest, signal: AbortSignal): Promise<ExportArtifact> {
    this.calls.export.push({ input: request, signal });
    return this.#take(this.#exportQueue, 'export');
  }

  close(): Promise<void> {
    this.closeCallCount += 1;
    const deferred = this.#closeQueue.shift();
    return deferred?.promise ?? Promise.resolve();
  }

  #enqueue<T>(queue: Deferred<T>[]) {
    const deferred = createDeferred<T>();
    queue.push(deferred);
    return deferred;
  }

  #take<T>(queue: Deferred<T>[], operation: string): Promise<T> {
    const deferred = queue.shift();
    if (!deferred) {
      return Promise.reject(new Error(`No deferred ${operation} result`));
    }
    return deferred.promise;
  }
}
