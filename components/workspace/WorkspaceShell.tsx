'use client';

import { FileDropzone } from './FileDropzone';
import { WorkspaceToolbar } from './WorkspaceToolbar';
import { useWorkspace } from './WorkspaceProvider';

const supportedFileTypes = '.csv,.tsv,.json,.parquet,.sqlite,.sqlite3,.db';

function formatLabel(format: string | null) {
  if (!format) return 'Not established';
  return format === 'sqlite' ? 'SQLite' : format.toUpperCase();
}

export function WorkspaceShell() {
  const { cancel, selectFiles, state } = useWorkspace();
  const unavailable = state.status === 'unavailable';

  return <section aria-labelledby="workspace-title" className="workspace-shell">
    <header>
      <p className="eyebrow">Session-only local workspace</p>
      <h1 id="workspace-title">Data workspace</h1>
      <p>A bounded prefix is checked locally for format evidence. No data engine is present in this candidate.</p>
    </header>

    <WorkspaceToolbar />

    {unavailable ? <section aria-labelledby="workspace-unavailable" className="workspace-state" role="status">
      <span className="planned-label">Planned</span>
      <h2 id="workspace-unavailable">Not available in this candidate</h2>
      <p><strong>Detected format:</strong> {formatLabel(state.detection.format)}</p>
      <p>{state.metadata.displayName} · {state.metadata.sizeBytes.toLocaleString('en-US')} bytes · {state.detection.bytesRead.toLocaleString('en-US')} bytes checked locally</p>
      <ul aria-label="Format evidence">
        {state.detection.evidence.map((item) => <li key={`${item.source}-${item.format ?? item.outcome}`}>
          {item.source}: {item.format ? formatLabel(item.format) : 'inconclusive'}
        </li>)}
      </ul>
      <p>No parsing, query, conversion, export, or persistence occurred. The selected file was not uploaded.</p>
    </section> : <div>
      <h2>Choose the file again</h2>
      <p>{state.status === 'error'
        ? state.error.message
        : state.status === 'cancelled'
          ? 'The previous selection was cancelled and its in-memory reference was released.'
          : 'A browser refresh cannot restore an in-memory file reference.'}</p>
      <FileDropzone
        accept={supportedFileTypes}
        multiple={false}
        onCancel={cancel}
        onFiles={(files) => { void selectFiles(files).catch(() => undefined); }}
        state={state.status === 'validating'
          ? { status: 'loading' }
          : state.status === 'error'
            ? { status: 'error', message: state.error.message }
            : state.status === 'cancelled'
              ? { status: 'cancelled' }
              : { status: 'idle' }}
      />
    </div>}
  </section>;
}
