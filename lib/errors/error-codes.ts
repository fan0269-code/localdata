export const ENGINE_ERROR_DEFINITIONS = {
  INVALID_REQUEST: {
    message: 'The requested operation is invalid.',
    recoverable: true,
  },
  OPERATION_CANCELLED: {
    message: 'The operation was cancelled.',
    recoverable: true,
  },
  OPERATION_STALE: {
    message: 'The operation is no longer current.',
    recoverable: true,
  },
  OPERATION_FAILED: {
    message: 'The operation could not be completed.',
    recoverable: true,
  },
  ENGINE_CLOSED: {
    message: 'The data engine is closed.',
    recoverable: true,
  },
  ENGINE_UNAVAILABLE: {
    message: 'The data engine is not available in this candidate.',
    recoverable: true,
  },
  FILE_READ_FAILED: {
    message: 'The selected file could not be read.',
    recoverable: true,
  },
  EMPTY_FILE: {
    message: 'The selected file is empty.',
    recoverable: true,
  },
  FORMAT_CONFLICT: {
    message: 'The selected file has conflicting format evidence.',
    recoverable: true,
  },
  FORMAT_AMBIGUOUS: {
    message: 'The selected file format could not be determined safely.',
    recoverable: true,
  },
  UNSUPPORTED_FORMAT: {
    message: 'The selected file format is not supported.',
    recoverable: true,
  },
} as const;

export type EngineErrorCode = keyof typeof ENGINE_ERROR_DEFINITIONS;
export type EngineErrorDetail = string | number | boolean | null;

export interface EngineErrorPayload {
  readonly code: EngineErrorCode;
  readonly message: (typeof ENGINE_ERROR_DEFINITIONS)[EngineErrorCode]['message'];
  readonly recoverable: boolean;
  readonly details?: Readonly<Record<string, EngineErrorDetail>>;
}
