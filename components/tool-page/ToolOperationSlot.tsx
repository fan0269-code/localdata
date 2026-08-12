'use client';

import { useEffect } from 'react';
import type { DataFormat } from '../../tools/types';
import { FileDropzone } from '../workspace/FileDropzone';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { WorkspaceToolbar } from '../workspace/WorkspaceToolbar';

const extensionsByFormat: Readonly<Record<DataFormat, readonly string[]>> = {
  csv: ['.csv'],
  tsv: ['.tsv'],
  json: ['.json'],
  ndjson: ['.ndjson', '.jsonl'],
  parquet: ['.parquet'],
  sqlite: ['.sqlite', '.sqlite3', '.db'],
};

export function ToolOperationSlot({ inputFormats }: { inputFormats: readonly DataFormat[] }) {
  const { cancel, enforceAcceptedFormats, selectFiles, state } = useWorkspace();
  const accept = inputFormats.flatMap((format) => extensionsByFormat[format]).join(',');
  const diagnostic = state.status === 'unavailable'
    ? 'Format evidence is ready. The planned data operation is not available in this candidate.'
    : undefined;

  useEffect(() => {
    enforceAcceptedFormats(inputFormats);
  }, [enforceAcceptedFormats, inputFormats]);

  return <section aria-labelledby="tool-operation" className="tool-page__section tool-operation-slot">
    <div>
      <p className="eyebrow">Local file entry</p>
      <h2 id="tool-operation">Check a file format locally</h2>
      <p>The browser reads at most the first 64 KiB to combine file metadata, signatures, and bounded format evidence.</p>
    </div>
    <FileDropzone
      accept={accept}
      diagnostic={diagnostic}
      multiple={false}
      onCancel={cancel}
      onFiles={(files) => { void selectFiles(files, inputFormats).catch(() => undefined); }}
      state={state.status === 'validating'
        ? { status: 'loading' }
        : state.status === 'error'
          ? { status: 'error', message: state.error.message }
          : state.status === 'cancelled'
            ? { status: 'cancelled' }
            : { status: 'idle' }}
    />
    {state.status === 'unavailable' ? <WorkspaceToolbar accept={accept} inputFormats={inputFormats} /> : null}
    <p className="tool-operation-slot__boundary"><strong>Planned · Not available in this candidate.</strong> No engine, parsing, query, conversion, result, export, or persistence is present.</p>
  </section>;
}
