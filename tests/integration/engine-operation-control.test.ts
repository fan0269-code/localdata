import { describe, expect, expectTypeOf, it, vi } from 'vitest';

import type { OpenDataSource, QueryRequest, QueryResult, RowWindow } from '../../engines/contracts';
import { EngineOperationController, type EngineProgressEvent } from '../../engines/operation-control';
import { TestDataEngine } from '../support/TestDataEngine';

const openResult: OpenDataSource = {
  sourceId: 'source-1',
  format: 'csv',
  sizeBytes: 12,
  tables: [{ id: 'table-1', name: 'data', rowCount: { kind: 'unknown' } }],
};

const firstWindow: RowWindow = {
  columns: [{ id: 'name', name: 'Name', logicalType: 'string', nullable: false }],
  rows: [{ name: 'Ada' }],
  offset: 0n,
  totalRows: { kind: 'known', value: 1n },
};

const secondWindow: RowWindow = {
  ...firstWindow,
  rows: [{ name: 'Grace' }],
};

describe('engine operation control', () => {
  it('returns request-specific results and routes progress only to the owning request', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const deferred = engine.deferOpen();
    const progress: EngineProgressEvent[] = [];

    const resultPromise = controller.execute(
      { requestId: 'open-1', type: 'open', file: new File(['a,b\n1,2'], 'sample.csv'), options: { formatHint: 'csv' } },
      { onProgress: (event) => progress.push(event) },
    );
    await Promise.resolve();

    expect(controller.reportProgress('open-1', { phase: 'opening', completed: 1, total: null })).toBe(true);
    expect(controller.reportProgress('missing', { phase: 'opening', completed: 1, total: null })).toBe(false);
    deferred.resolve(openResult);

    const result = await resultPromise;
    expect(result).toEqual(openResult);
    expect(progress).toEqual([{
      requestId: 'open-1',
      type: 'progress',
      phase: 'opening',
      completed: 1,
      total: null,
    }]);
    expectTypeOf(result).toEqualTypeOf<OpenDataSource>();
  });

  it('bridges AbortSignal to the active request and rejects its late completion', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const deferred = engine.deferRows();
    const abortController = new AbortController();
    const resultPromise = controller.execute(
      { requestId: 'rows-abort', type: 'rows', request: { tableId: 'table-1', offset: 0n, limit: 10 } },
      { signal: abortController.signal },
    );
    await Promise.resolve();

    abortController.abort();
    await expect(resultPromise).rejects.toMatchObject({ payload: { code: 'OPERATION_CANCELLED' } });
    expect(engine.calls.rows[0]?.signal.aborted).toBe(true);

    deferred.resolve(firstWindow);
    await Promise.resolve();
    await expect(resultPromise).rejects.toMatchObject({ payload: { code: 'OPERATION_CANCELLED' } });
  });

  it('cannot let a stale completion settle a newer operation that reuses the request ID', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const staleDeferred = engine.deferRows();
    const currentDeferred = engine.deferRows();
    const request = { requestId: 'rows-reused', type: 'rows', request: { tableId: 'table-1', offset: 0n, limit: 10 } } as const;

    const stalePromise = controller.execute(request);
    await Promise.resolve();
    expect(controller.cancel('rows-reused')).toBe(true);
    await expect(stalePromise).rejects.toMatchObject({ payload: { code: 'OPERATION_CANCELLED' } });

    const currentPromise = controller.execute(request);
    let currentSettled = false;
    void currentPromise.finally(() => {
      currentSettled = true;
    });
    await Promise.resolve();

    staleDeferred.resolve(firstWindow);
    await Promise.resolve();
    await Promise.resolve();
    expect(currentSettled).toBe(false);

    currentDeferred.resolve(secondWindow);
    const result = await currentPromise;
    expect(result).toEqual(secondWindow);
    expectTypeOf(result).toEqualTypeOf<RowWindow>();
  });

  it('owns duplicate request IDs and redacts raw engine failures without logging', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const deferred = engine.deferRows();
    const token = 'raw-engine-error-canary-a43297';
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const request = { requestId: 'rows-duplicate', type: 'rows', request: { tableId: 'table-1', offset: 0n, limit: 10 } } as const;

    const ownedPromise = controller.execute(request);
    await Promise.resolve();
    await expect(controller.execute(request)).rejects.toMatchObject({ payload: { code: 'INVALID_REQUEST' } });

    deferred.reject(Object.assign(new Error(token), { result: token, sql: token }));
    const rejection = await ownedPromise.catch((error: unknown) => error);
    expect(rejection).toMatchObject({ payload: { code: 'OPERATION_FAILED' } });
    expect(JSON.stringify(rejection)).not.toContain(token);
    expect(consoleSpy).not.toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('rejects an unsafe number row count before it crosses the operation boundary', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const deferred = engine.deferRows();
    const resultPromise = controller.execute({
      requestId: 'unsafe-count',
      type: 'rows',
      request: { tableId: 'table-1', offset: 0n, limit: 10 },
    });
    await Promise.resolve();

    deferred.resolve({
      ...firstWindow,
      totalRows: { kind: 'known', value: Number.MAX_SAFE_INTEGER + 1 },
    } as unknown as RowWindow);

    await expect(resultPromise).rejects.toMatchObject({ payload: { code: 'OPERATION_FAILED' } });
  });

  it('rejects row and query results that exceed their requested window', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    const rowsDeferred = engine.deferRows();
    const queryDeferred = engine.deferQuery();
    const rowsPromise = controller.execute({
      requestId: 'rows-over-limit',
      type: 'rows',
      request: { tableId: 'table-1', offset: 0n, limit: 1 },
    });
    const queryPromise = controller.execute({
      requestId: 'query-over-limit',
      type: 'query',
      request: {
        sourceId: 'source-1',
        select: {} as QueryRequest['select'],
        offset: 0n,
        limit: 1,
      },
    });
    await Promise.resolve();

    rowsDeferred.resolve({ ...firstWindow, rows: [{ name: 'Ada' }, { name: 'Grace' }] });
    queryDeferred.resolve({
      ...firstWindow,
      rows: [{ name: 'Ada' }, { name: 'Grace' }],
      elapsedMs: 2,
      truncated: false,
    } as QueryResult);

    await expect(rowsPromise).rejects.toMatchObject({ payload: { code: 'OPERATION_FAILED' } });
    await expect(queryPromise).rejects.toMatchObject({ payload: { code: 'OPERATION_FAILED' } });
  });

  it('rejects invalid row and query requests before they reach the engine', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);

    await expect(controller.execute({
      requestId: 'rows-invalid-limit',
      type: 'rows',
      request: { tableId: 'table-1', offset: 0n, limit: 1_001 },
    })).rejects.toMatchObject({ payload: { code: 'INVALID_REQUEST' } });
    await expect(controller.execute({
      requestId: 'query-invalid-limit',
      type: 'query',
      request: {
        sourceId: 'source-1',
        select: {} as QueryRequest['select'],
        offset: 0n,
        limit: 1_001,
      },
    })).rejects.toMatchObject({ payload: { code: 'INVALID_REQUEST' } });

    expect(engine.calls.rows).toHaveLength(0);
    expect(engine.calls.query).toHaveLength(0);
  });

  it('closes once, rejects pending work, and keeps close idempotent', async () => {
    const engine = new TestDataEngine();
    const controller = new EngineOperationController(engine);
    engine.deferRows();
    const pending = controller.execute({
      requestId: 'rows-on-close',
      type: 'rows',
      request: { tableId: 'table-1', offset: 0n, limit: 10 },
    });
    await Promise.resolve();

    const firstClose = controller.close();
    const secondClose = controller.close();

    expect(secondClose).toBe(firstClose);
    await expect(pending).rejects.toMatchObject({ payload: { code: 'ENGINE_CLOSED' } });
    await expect(firstClose).resolves.toBeUndefined();
    expect(engine.closeCallCount).toBe(1);
    await expect(controller.execute({
      requestId: 'after-close',
      type: 'rows',
      request: { tableId: 'table-1', offset: 0n, limit: 10 },
    })).rejects.toMatchObject({ payload: { code: 'ENGINE_CLOSED' } });
    expect(engine.calls.rows).toHaveLength(1);
  });
});
