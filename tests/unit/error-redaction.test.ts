import { describe, expect, it, vi } from 'vitest';

import { ENGINE_ERROR_DEFINITIONS, type EngineErrorCode } from '../../lib/errors/error-codes';
import { EngineOperationError, redactError } from '../../lib/errors/redact-error';

const secretTokens = {
  filename: 'filename-canary-6a4be812.csv',
  path: '/Users/canary-9337/private/source.csv',
  header: 'header-canary-bb3940',
  cell: 'cell-canary-33ffc9',
  sql: 'SELECT sql_canary_1cb8 FROM data',
  result: 'result-canary-901e2d',
  local: 'local-canary-9d4730',
};

describe('engine error redaction', () => {
  it('emits only allowlisted code, message, recovery flag, and safe primitive details', () => {
    const consoleSpies = [
      vi.spyOn(console, 'log').mockImplementation(() => undefined),
      vi.spyOn(console, 'info').mockImplementation(() => undefined),
      vi.spyOn(console, 'warn').mockImplementation(() => undefined),
      vi.spyOn(console, 'error').mockImplementation(() => undefined),
    ];
    const rawError = Object.assign(
      new Error(Object.values(secretTokens).join(' | ')),
      {
        fileName: secretTokens.filename,
        path: secretTokens.path,
        csvHeader: secretTokens.header,
        cell: secretTokens.cell,
        sql: secretTokens.sql,
        result: secretTokens.result,
        localVariables: { token: secretTokens.local },
      },
    );

    const payload = redactError(rawError, {
      code: 'OPERATION_FAILED',
      details: {
        operation: 'rows',
        phase: 'querying',
        rowNumber: 17,
        retryAfterMs: 250,
        cancelled: false,
        filename: secretTokens.filename,
        unsafeString: secretTokens.cell,
        rawError,
      },
    });
    const surfacedError = new EngineOperationError(payload);
    const serialized = JSON.stringify({ payload, surfacedError });
    const userMessage = surfacedError.message;

    expect(payload).toEqual({
      code: 'OPERATION_FAILED',
      message: ENGINE_ERROR_DEFINITIONS.OPERATION_FAILED.message,
      recoverable: true,
      details: {
        operation: 'rows',
        phase: 'querying',
        rowNumber: 17,
        retryAfterMs: 250,
        cancelled: false,
      },
    });
    for (const token of Object.values(secretTokens)) {
      expect(serialized).not.toContain(token);
      expect(userMessage).not.toContain(token);
    }
    for (const spy of consoleSpies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
  });

  it('uses fixed allowlisted messages for every public error code', () => {
    for (const code of Object.keys(ENGINE_ERROR_DEFINITIONS) as EngineErrorCode[]) {
      const payload = redactError(new Error(secretTokens.sql), { code });
      expect(payload).toEqual({ code, ...ENGINE_ERROR_DEFINITIONS[code] });
      expect(JSON.stringify(payload)).not.toContain(secretTokens.sql);
    }
  });

  it('fails closed to a fixed error when a runtime caller supplies an unknown code', () => {
    const unknownCode = `UNKNOWN_${secretTokens.local}` as EngineErrorCode;

    const payload = redactError(new Error(secretTokens.result), { code: unknownCode });

    expect(payload).toEqual({
      code: 'OPERATION_FAILED',
      ...ENGINE_ERROR_DEFINITIONS.OPERATION_FAILED,
    });
    expect(JSON.stringify(payload)).not.toContain(secretTokens.local);
    expect(JSON.stringify(payload)).not.toContain(secretTokens.result);
  });
});
