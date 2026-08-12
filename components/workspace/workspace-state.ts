import type { FormatDetectionResult } from '../../lib/files/detect-format';
import type { SafeFileMetadata } from '../../lib/files/safe-metadata';
import type { EngineErrorPayload } from '../../lib/errors/error-codes';

type RequestContext = Readonly<{
  requestId: string;
  metadata: SafeFileMetadata;
}>;

type DetectedContext = RequestContext & Readonly<{
  detection: FormatDetectionResult;
}>;

export type WorkspaceError = EngineErrorPayload;

export type WorkspaceState =
  | Readonly<{ status: 'idle' }>
  | (Readonly<{ status: 'validating' }> & RequestContext)
  | (Readonly<{ status: 'loading-engine' | 'opening' | 'profiling' | 'ready' }> & DetectedContext)
  | (Readonly<{ status: 'querying' | 'converting' | 'exporting' }> & DetectedContext)
  | (Readonly<{ status: 'unavailable' }> & DetectedContext)
  | (Readonly<{ status: 'cancelled' }> & RequestContext)
  | (Readonly<{ status: 'error'; error: WorkspaceError }> & RequestContext);

export type WorkspaceOperation = 'querying' | 'converting' | 'exporting';

export type WorkspaceEvent =
  | Readonly<{ type: 'select' | 'replace'; requestId: string; metadata: SafeFileMetadata }>
  | Readonly<{ type: 'validated' | 'validation-unavailable'; requestId: string; detection: FormatDetectionResult }>
  | Readonly<{ type: 'engine-loaded' | 'opened' | 'profiled'; requestId: string }>
  | Readonly<{ type: 'operation-started' | 'operation-finished'; requestId: string; operation: WorkspaceOperation }>
  | Readonly<{ type: 'cancel'; requestId: string }>
  | Readonly<{ type: 'fail'; requestId: string; error: WorkspaceError }>
  | Readonly<{ type: 'reset' }>;

export const initialWorkspaceState: WorkspaceState = Object.freeze({ status: 'idle' });

function isCurrentRequest(state: WorkspaceState, requestId: string): state is Exclude<WorkspaceState, { status: 'idle' }> {
  return state.status !== 'idle' && state.requestId === requestId;
}

function isActive(state: WorkspaceState): state is Exclude<WorkspaceState, { status: 'idle' | 'cancelled' | 'error' }> {
  return !['idle', 'cancelled', 'error'].includes(state.status);
}

export function workspaceReducer(state: WorkspaceState, event: WorkspaceEvent): WorkspaceState {
  if (event.type === 'reset') return initialWorkspaceState;

  if (event.type === 'select' || event.type === 'replace') {
    return { status: 'validating', requestId: event.requestId, metadata: event.metadata };
  }

  if (!isCurrentRequest(state, event.requestId)) return state;

  if (event.type === 'cancel') {
    if (!isActive(state)) return state;
    return {
      status: 'cancelled',
      requestId: state.requestId,
      metadata: state.metadata,
    };
  }

  if (event.type === 'fail') {
    if (!isActive(state)) return state;
    return {
      status: 'error',
      requestId: state.requestId,
      metadata: state.metadata,
      error: event.error,
    };
  }

  if (event.type === 'validated' && state.status === 'validating') {
    return { ...state, status: 'loading-engine', detection: event.detection };
  }

  if (event.type === 'validation-unavailable' && state.status === 'validating') {
    return { ...state, status: 'unavailable', detection: event.detection };
  }

  if (event.type === 'engine-loaded' && state.status === 'loading-engine') {
    return { ...state, status: 'opening' };
  }

  if (event.type === 'opened' && state.status === 'opening') {
    return { ...state, status: 'profiling' };
  }

  if (event.type === 'profiled' && state.status === 'profiling') {
    return { ...state, status: 'ready' };
  }

  if (event.type === 'operation-started' && state.status === 'ready') {
    return { ...state, status: event.operation };
  }

  if (event.type === 'operation-finished' && state.status === event.operation) {
    return { ...state, status: 'ready' };
  }

  return state;
}
