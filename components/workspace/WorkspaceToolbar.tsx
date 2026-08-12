'use client';

import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import type { DataFormat } from '../../tools/types';

import { Button } from '../ui/Button';
import { useWorkspace } from './WorkspaceProvider';

const supportedFileTypes = '.csv,.tsv,.json,.parquet,.sqlite,.sqlite3,.db';

export function WorkspaceToolbar({
  accept = supportedFileTypes,
  inputFormats,
}: {
  accept?: string;
  inputFormats?: readonly DataFormat[];
} = {}) {
  const replacementInput = useRef<HTMLInputElement>(null);
  const { cancel, file, replaceFile, reset, state } = useWorkspace();
  const busy = state.status === 'validating';

  function handleReplacement(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (selected) void replaceFile(selected, inputFormats).catch(() => undefined);
  }

  return <div aria-label="Workspace controls" className="workspace-toolbar" role="toolbar">
    <Button disabled={!file && !busy} onClick={cancel} variant="quiet">Cancel</Button>
    <input
      accept={accept}
      aria-label="Replacement file"
      className="visually-hidden"
      onChange={handleReplacement}
      ref={replacementInput}
      tabIndex={-1}
      type="file"
    />
    <Button onClick={() => replacementInput.current?.click()} variant="secondary">Replace file</Button>
    <Button onClick={reset} variant="quiet">Reset workspace</Button>
  </div>;
}
