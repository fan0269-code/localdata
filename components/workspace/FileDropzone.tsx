'use client';

import { useId, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';

import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { Toast } from '../ui/Toast';
import { VisuallyHidden } from '../ui/VisuallyHidden';
import { safeFileName } from './filePresentation';

export type FileDropzoneState =
  | { status: 'idle' }
  | { status: 'disabled' }
  | { status: 'loading'; progress?: number }
  | { status: 'error'; message: string }
  | { status: 'cancelled'; message?: string }
  | { status: 'ready'; fileName?: string };

export type FileDropzoneProps = {
  accept: string;
  multiple: boolean;
  state: FileDropzoneState;
  onFiles: (files: File[]) => void;
  onCancel: () => void;
  diagnostic?: string;
};

type DragState = 'idle' | 'valid' | 'invalid';

function extension(name: string) {
  const safeName = safeFileName(name);
  const dot = safeName.lastIndexOf('.');
  return dot >= 0 ? safeName.slice(dot).toLowerCase() : 'unknown';
}

function accepts(file: File, accept: string) {
  const rules = accept.split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  if (rules.length === 0) return true;
  const fileExtension = extension(file.name);
  return rules.some((rule) => rule === fileExtension || rule === file.type.toLowerCase());
}

export function FileDropzone({ accept, multiple, state, onFiles, onCancel, diagnostic }: FileDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [dragState, setDragState] = useState<DragState>('idle');
  const [localError, setLocalError] = useState<string>();
  const [selectedName, setSelectedName] = useState<string>();
  const disabled = state.status === 'disabled' || state.status === 'loading';

  function inspect(files: File[]) {
    if (!multiple && files.length > 1) return 'Choose one file only';
    const unsupported = files.find((file) => !accepts(file, accept));
    if (unsupported) return `Unsupported format: ${extension(unsupported.name)}`;
    return undefined;
  }

  function select(files: File[]) {
    const reason = inspect(files);
    setLocalError(reason);
    if (reason || files.length === 0) {
      setSelectedName(undefined);
      return;
    }
    setSelectedName(files.length === 1 ? safeFileName(files[0].name) : `${files.length} files selected`);
    onFiles(files);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    select(Array.from(event.currentTarget.files ?? []));
    event.currentTarget.value = '';
  }

  function draggedFiles(event: DragEvent<HTMLElement>) {
    const files = Array.from(event.dataTransfer.files ?? []);
    if (files.length > 0) return files;
    return Array.from(event.dataTransfer.items ?? [])
      .filter((item) => item.kind === 'file')
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
  }

  function handleDragEnter(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (disabled) return;
    dragDepth.current += 1;
    const files = draggedFiles(event);
    if (files.length === 0) return;
    const reason = inspect(files);
    setDragState(reason ? 'invalid' : 'valid');
    setLocalError(reason);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) {
      setDragState('idle');
      setLocalError(undefined);
    }
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    if (disabled) return;
    const files = draggedFiles(event);
    dragDepth.current = 0;
    setDragState('idle');
    select(files);
  }

  function openPicker() {
    if (!disabled) inputRef.current?.click();
  }

  const statusError = state.status === 'error' ? state.message : localError;
  const instruction = dragState === 'valid'
    ? 'Release to select this file'
    : 'Drop a CSV, JSON, Parquet, or SQLite file here';

  return <section
    aria-label="File selection"
    className={`file-dropzone file-dropzone--${dragState} file-dropzone--${state.status}`}
    data-drag-state={dragState}
    onDragEnter={handleDragEnter}
    onDragOver={(event) => event.preventDefault()}
    onDragLeave={handleDragLeave}
    onDrop={handleDrop}
    role="region"
  >
    <div aria-hidden="true" className="file-dropzone__mark">↘</div>
    <p className="file-dropzone__instruction">{instruction}</p>
    <p className="file-dropzone__hint">Files stay on this device. This phase presents file selection only.</p>
    <input
      accept={accept}
      aria-label="Choose a file"
      className="visually-hidden"
      disabled={disabled}
      id={inputId}
      multiple={multiple}
      onChange={handleChange}
      ref={inputRef}
      tabIndex={-1}
      type="file"
    />
    <Button aria-controls={inputId} className="file-dropzone__choose" disabled={disabled} onClick={openPicker}>
      Choose a file
    </Button>
    {selectedName || (state.status === 'ready' && state.fileName) ? <p className="file-dropzone__filename"><VisuallyHidden>Selected: </VisuallyHidden>{selectedName ?? (state.status === 'ready' ? safeFileName(state.fileName ?? '') : '')}</p> : null}
    {state.status === 'loading' ? <div className="file-dropzone__progress"><ProgressBar label="File selection progress" value={state.progress} /><Button onClick={onCancel} variant="quiet">Cancel</Button></div> : null}
    {statusError ? <Toast tone="error">{statusError}</Toast> : null}
    {state.status === 'cancelled' ? <Toast>{state.message ?? 'Selection cancelled. You can choose another file.'}</Toast> : null}
    {state.status === 'ready' ? <Toast>Ready to choose another file.</Toast> : null}
    {diagnostic && !localError ? <Toast>{diagnostic}</Toast> : null}
  </section>;
}
