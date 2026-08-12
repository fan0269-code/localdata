'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { DataFormat } from '../../tools/types';

import { detectFormat } from '../../lib/files/detect-format';
import type { FormatDetectionResult } from '../../lib/files/detect-format';
import { redactError } from '../../lib/errors/redact-error';
import { selectSingleFile } from '../../lib/files/file-policy';
import { toSafeFileMetadata } from '../../lib/files/safe-metadata';
import {
  initialWorkspaceState,
  workspaceReducer,
} from './workspace-state';
import type { WorkspaceError, WorkspaceState } from './workspace-state';

type WorkspaceContextValue = Readonly<{
  state: WorkspaceState;
  file: File | null;
  selectFile: (file: File, acceptedFormats?: readonly DataFormat[]) => Promise<FormatDetectionResult>;
  selectFiles: (files: Iterable<File>, acceptedFormats?: readonly DataFormat[]) => Promise<FormatDetectionResult | null>;
  replaceFile: (file: File, acceptedFormats?: readonly DataFormat[]) => Promise<FormatDetectionResult>;
  enforceAcceptedFormats: (acceptedFormats: readonly DataFormat[]) => void;
  cancel: () => void;
  reset: () => void;
}>;

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function detectionError(result: FormatDetectionResult): WorkspaceError {
  const code = result.status === 'empty'
    ? 'EMPTY_FILE'
    : result.status === 'conflict'
      ? 'FORMAT_CONFLICT'
      : result.status === 'ambiguous'
        ? 'FORMAT_AMBIGUOUS'
        : 'UNSUPPORTED_FORMAT';
  return redactError(result, {
    code,
    details: result.format ? { format: result.format } : undefined,
  });
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(workspaceReducer, initialWorkspaceState);
  const [file, setFile] = useState<File | null>(null);
  const requestSequence = useRef(0);
  const currentRequestId = useRef<string | null>(null);
  const activeProbe = useRef<AbortController | null>(null);

  const startSelection = useCallback(async (
    selectedFile: File,
    replacing: boolean,
    acceptedFormats?: readonly DataFormat[],
  ) => {
    activeProbe.current?.abort();
    const controller = new AbortController();
    const requestId = `workspace-${requestSequence.current += 1}`;
    currentRequestId.current = requestId;
    activeProbe.current = controller;
    setFile(selectedFile);
    dispatch({
      type: replacing ? 'replace' : 'select',
      requestId,
      metadata: toSafeFileMetadata(selectedFile),
    });

    try {
      const result = await detectFormat(selectedFile, { signal: controller.signal });
      if (currentRequestId.current !== requestId) {
        throw new DOMException('The selection is no longer current.', 'AbortError');
      }
      activeProbe.current = null;
      if (
        result.status === 'detected'
        && result.format
        && acceptedFormats
        && !acceptedFormats.includes(result.format)
      ) {
        const unsupported: FormatDetectionResult = {
          ...result,
          status: 'unsupported',
          reason: 'The detected format is outside this tool input boundary.',
        };
        setFile(null);
        dispatch({ type: 'fail', requestId, error: detectionError(unsupported) });
        return unsupported;
      }
      if (result.status === 'detected') {
        dispatch({ type: 'validation-unavailable', requestId, detection: result });
      } else {
        setFile(null);
        dispatch({ type: 'fail', requestId, error: detectionError(result) });
      }
      return result;
    } catch (error: unknown) {
      if (currentRequestId.current !== requestId) {
        throw new DOMException('The selection was replaced by a newer request.', 'AbortError');
      }
      activeProbe.current = null;
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      setFile(null);
      dispatch({
        type: 'fail',
        requestId,
        error: redactError(error, { code: 'FILE_READ_FAILED' }),
      });
      throw new DOMException('The selected file could not be checked.', 'NotReadableError');
    }
  }, []);

  const selectFile = useCallback(
    (selectedFile: File, acceptedFormats?: readonly DataFormat[]) => startSelection(selectedFile, file !== null, acceptedFormats),
    [file, startSelection],
  );
  const replaceFile = useCallback(
    (selectedFile: File, acceptedFormats?: readonly DataFormat[]) => startSelection(selectedFile, true, acceptedFormats),
    [startSelection],
  );
  const selectFiles = useCallback((files: Iterable<File>, acceptedFormats?: readonly DataFormat[]) => {
    const selection = selectSingleFile(files);
    if (!selection.ok) return Promise.resolve(null);
    return selectFile(selection.file, acceptedFormats);
  }, [selectFile]);

  const cancel = useCallback(() => {
    activeProbe.current?.abort();
    activeProbe.current = null;
    setFile(null);
    const requestId = currentRequestId.current;
    if (requestId) dispatch({ type: 'cancel', requestId });
  }, []);

  const reset = useCallback(() => {
    activeProbe.current?.abort();
    activeProbe.current = null;
    currentRequestId.current = null;
    setFile(null);
    dispatch({ type: 'reset' });
  }, []);

  const enforceAcceptedFormats = useCallback((acceptedFormats: readonly DataFormat[]) => {
    if (
      state.status !== 'unavailable'
      || !state.detection.format
      || acceptedFormats.includes(state.detection.format)
    ) {
      return;
    }
    setFile(null);
    dispatch({
      type: 'fail',
      requestId: state.requestId,
      error: redactError(undefined, { code: 'UNSUPPORTED_FORMAT' }),
    });
  }, [state]);

  useEffect(() => () => {
    activeProbe.current?.abort();
    activeProbe.current = null;
    currentRequestId.current = null;
  }, []);

  const value = useMemo<WorkspaceContextValue>(() => ({
    state,
    file,
    selectFile,
    selectFiles,
    replaceFile,
    enforceAcceptedFormats,
    cancel,
    reset,
  }), [state, file, selectFile, selectFiles, replaceFile, enforceAcceptedFormats, cancel, reset]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('useWorkspace must be used within WorkspaceProvider.');
  return workspace;
}
