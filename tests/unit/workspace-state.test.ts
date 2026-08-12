import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createElement, Fragment } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { WorkspaceProvider, useWorkspace } from '../../components/workspace/WorkspaceProvider';
import { WorkspaceShell } from '../../components/workspace/WorkspaceShell';
import { ToolOperationSlot } from '../../components/tool-page/ToolOperationSlot';
import {
  initialWorkspaceState,
  workspaceReducer,
} from '../../components/workspace/workspace-state';
import type { FormatDetectionResult } from '../../lib/files/detect-format';
import type { SafeFileMetadata } from '../../lib/files/safe-metadata';

const metadata: SafeFileMetadata = {
  displayName: 'records.csv',
  sizeBytes: 24,
  mimeType: 'text/csv',
};

const detection: FormatDetectionResult = {
  status: 'detected',
  format: 'csv',
  confidence: 'high',
  reason: 'The bounded probe agrees with the file metadata.',
  evidence: [
    { source: 'extension', format: 'csv', outcome: 'supports' },
    { source: 'probe', format: 'csv', outcome: 'supports' },
  ],
  bytesRead: 24,
};

afterEach(cleanup);

function ProviderHarness() {
  const workspace = useWorkspace();
  const csv = new File(['name,city\nAda,London\n'], 'records.csv', { type: 'text/csv' });
  const json = new File(['[{"name":"Lin"}]'], 'replacement.json', { type: 'application/json' });
  const invalid = new File(['not a database'], 'renamed.sqlite', { type: 'application/vnd.sqlite3' });

  return createElement(Fragment, null,
    createElement('output', { 'data-testid': 'status' }, workspace.state.status),
    createElement('output', { 'data-testid': 'file' }, workspace.file?.name ?? 'none'),
    createElement('button', { onClick: () => void workspace.selectFile(csv) }, 'Select CSV'),
    createElement('button', { onClick: () => void workspace.replaceFile(json) }, 'Replace JSON'),
    createElement('button', { onClick: () => void workspace.selectFile(invalid) }, 'Select invalid'),
    createElement('button', { onClick: workspace.cancel }, 'Cancel'),
    createElement('button', { onClick: workspace.reset }, 'Reset'),
  );
}

function FileReferenceStatus() {
  const workspace = useWorkspace();
  return createElement('output', { 'data-testid': 'tool-file' }, workspace.file?.name ?? 'none');
}

describe('workspaceReducer', () => {
  it('follows the complete approved operation transition table', () => {
    let state = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });
    expect(state.status).toBe('validating');

    state = workspaceReducer(state, {
      type: 'validated', requestId: 'request-1', detection,
    });
    expect(state.status).toBe('loading-engine');

    state = workspaceReducer(state, { type: 'engine-loaded', requestId: 'request-1' });
    expect(state.status).toBe('opening');
    state = workspaceReducer(state, { type: 'opened', requestId: 'request-1' });
    expect(state.status).toBe('profiling');
    state = workspaceReducer(state, { type: 'profiled', requestId: 'request-1' });
    expect(state.status).toBe('ready');

    for (const operation of ['querying', 'converting', 'exporting'] as const) {
      state = workspaceReducer(state, {
        type: 'operation-started', requestId: 'request-1', operation,
      });
      expect(state.status).toBe(operation);
      state = workspaceReducer(state, {
        type: 'operation-finished', requestId: 'request-1', operation,
      });
      expect(state.status).toBe('ready');
    }
  });

  it('represents this phase success as unavailable without entering engine states', () => {
    const validating = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });

    const unavailable = workspaceReducer(validating, {
      type: 'validation-unavailable', requestId: 'request-1', detection,
    });

    expect(unavailable).toMatchObject({
      status: 'unavailable',
      requestId: 'request-1',
      metadata,
      detection,
    });
  });

  it.each([
    'validating',
    'loading-engine',
    'opening',
    'profiling',
    'ready',
    'querying',
    'converting',
    'exporting',
  ] as const)('allows %s to be cancelled', (target) => {
    let state = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });
    if (target !== 'validating') {
      state = workspaceReducer(state, { type: 'validated', requestId: 'request-1', detection });
    }
    if (['opening', 'profiling', 'ready', 'querying', 'converting', 'exporting'].includes(target)) {
      state = workspaceReducer(state, { type: 'engine-loaded', requestId: 'request-1' });
    }
    if (['profiling', 'ready', 'querying', 'converting', 'exporting'].includes(target)) {
      state = workspaceReducer(state, { type: 'opened', requestId: 'request-1' });
    }
    if (['ready', 'querying', 'converting', 'exporting'].includes(target)) {
      state = workspaceReducer(state, { type: 'profiled', requestId: 'request-1' });
    }
    if (target === 'querying' || target === 'converting' || target === 'exporting') {
      state = workspaceReducer(state, {
        type: 'operation-started', requestId: 'request-1', operation: target,
      });
    }

    expect(state.status).toBe(target);
    expect(workspaceReducer(state, { type: 'cancel', requestId: 'request-1' }).status).toBe('cancelled');
  });

  it('moves an active request to a structured error state', () => {
    const validating = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });

    expect(workspaceReducer(validating, {
      type: 'fail',
      requestId: 'request-1',
      error: { code: 'UNSUPPORTED_FORMAT', message: 'The selected file format is not supported.', recoverable: true },
    })).toMatchObject({
      status: 'error',
      error: { code: 'UNSUPPORTED_FORMAT', recoverable: true },
    });
  });

  it('ignores a late event from a replaced request', () => {
    const first = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });
    const replacement = workspaceReducer(first, {
      type: 'replace',
      requestId: 'request-2',
      metadata: { ...metadata, displayName: 'replacement.json' },
    });

    const afterLateCompletion = workspaceReducer(replacement, {
      type: 'validation-unavailable', requestId: 'request-1', detection,
    });

    expect(afterLateCompletion).toBe(replacement);
  });

  it('resets every state to the same data-free idle state repeatedly', () => {
    const validating = workspaceReducer(initialWorkspaceState, {
      type: 'select', requestId: 'request-1', metadata,
    });
    const resetOnce = workspaceReducer(validating, { type: 'reset' });
    const resetTwice = workspaceReducer(resetOnce, { type: 'reset' });

    expect(resetOnce).toEqual(initialWorkspaceState);
    expect(resetTwice).toEqual(initialWorkspaceState);
    expect(JSON.stringify(resetTwice)).not.toContain('records.csv');
  });
});

describe('WorkspaceProvider lifecycle', () => {
  it('starts after refresh without a serialized File', () => {
    render(createElement(WorkspaceProvider, null, createElement(ProviderHarness)));

    expect(screen.getByTestId('status')).toHaveTextContent('idle');
    expect(screen.getByTestId('file')).toHaveTextContent('none');
    expect(window.location.search).not.toContain('records.csv');
    expect(window.localStorage).toHaveLength(0);
    expect(window.sessionStorage).toHaveLength(0);
  });

  it('holds a validated File only in provider memory and replaces it', async () => {
    render(createElement(WorkspaceProvider, null, createElement(ProviderHarness)));

    fireEvent.click(screen.getByRole('button', { name: 'Select CSV' }));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unavailable'));
    expect(screen.getByTestId('file')).toHaveTextContent('records.csv');

    fireEvent.click(screen.getByRole('button', { name: 'Replace JSON' }));
    await waitFor(() => expect(screen.getByTestId('file')).toHaveTextContent('replacement.json'));
    expect(screen.getByTestId('status')).toHaveTextContent('unavailable');
  });

  it('releases the File on cancel and permits repeated reset', async () => {
    render(createElement(WorkspaceProvider, null, createElement(ProviderHarness)));
    fireEvent.click(screen.getByRole('button', { name: 'Select CSV' }));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('unavailable'));

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByTestId('status')).toHaveTextContent('cancelled');
    expect(screen.getByTestId('file')).toHaveTextContent('none');

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('status')).toHaveTextContent('idle');
    expect(screen.getByTestId('file')).toHaveTextContent('none');
  });

  it('releases a file whose bounded evidence conflicts', async () => {
    render(createElement(WorkspaceProvider, null, createElement(ProviderHarness)));

    fireEvent.click(screen.getByRole('button', { name: 'Select invalid' }));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('error'));

    expect(screen.getByTestId('file')).toHaveTextContent('none');
  });
});

describe('WorkspaceShell', () => {
  it('asks for reselection after a direct refresh has no in-memory File', () => {
    render(createElement(WorkspaceProvider, null, createElement(WorkspaceShell)));

    expect(screen.getByText(/Choose the file again/i)).toBeVisible();
    expect(screen.getByLabelText('Choose a file')).toHaveAttribute('type', 'file');
  });

  it('shows bounded detection evidence and the truthful unavailable state', async () => {
    render(createElement(WorkspaceProvider, null, createElement(WorkspaceShell)));
    const csv = new File(['name,city\nAda,London\n'], 'records.csv', { type: 'text/csv' });

    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [csv] } });

    await waitFor(() => expect(screen.getByText('Not available in this candidate')).toBeVisible());
    expect(screen.getByText('Planned')).toBeVisible();
    expect(screen.getByText(/^Detected format:/i).parentElement).toHaveTextContent('CSV');
    expect(screen.getByText(/No parsing, query, conversion, export, or persistence occurred/i)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Replace file' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset workspace' })).toBeEnabled();
  });

  it('supports cancel, reset, and toolbar replacement without an engine', async () => {
    render(createElement(WorkspaceProvider, null, createElement(WorkspaceShell)));
    fireEvent.change(screen.getByLabelText('Choose a file'), {
      target: { files: [new File(['a,b\n1,2\n'], 'records.csv', { type: 'text/csv' })] },
    });
    await screen.findByText('Not available in this candidate');

    fireEvent.change(screen.getByLabelText('Replacement file'), {
      target: { files: [new File(['[{"city":"上海"}]'], 'records.json', { type: 'application/json' })] },
    });
    await waitFor(() => expect(screen.getByText(/^Detected format:/i).parentElement).toHaveTextContent('JSON'));

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText(/Choose the file again/i)).toBeVisible();

    fireEvent.click(screen.getByRole('button', { name: 'Reset workspace' }));
    expect(screen.getByText(/Choose the file again/i)).toBeVisible();
  });
});

describe('ToolOperationSlot', () => {
  it('exposes cancel, replace, and reset after a supported detection', async () => {
    render(createElement(WorkspaceProvider, null,
      createElement(ToolOperationSlot, { inputFormats: ['sqlite'] }),
      createElement(FileReferenceStatus),
    ));
    const sqlite = new File([
      new TextEncoder().encode('SQLite format 3\0'),
      new Uint8Array(32),
    ], 'catalog.sqlite', { type: 'application/vnd.sqlite3' });

    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [sqlite] } });
    await screen.findByText(/Format evidence is ready/i);

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Replace file' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset workspace' })).toBeEnabled();
  });

  it('releases a detected file outside the tool input boundary', async () => {
    render(createElement(WorkspaceProvider, null,
      createElement(ToolOperationSlot, { inputFormats: ['sqlite'] }),
      createElement(FileReferenceStatus),
    ));
    const csv = new File(['name,city\nAda,London\n'], 'records.csv', { type: 'text/csv' });

    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [csv] } });

    await screen.findByText('The selected file format is not supported.');
    expect(screen.getByTestId('tool-file')).toHaveTextContent('none');
  });

  it('revalidates a retained file when client navigation changes the tool boundary', async () => {
    const view = render(createElement(WorkspaceProvider, null,
      createElement(ToolOperationSlot, { inputFormats: ['csv'] }),
      createElement(FileReferenceStatus),
    ));
    const csv = new File(['name,city\nAda,London\n'], 'records.csv', { type: 'text/csv' });
    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [csv] } });
    await screen.findByText(/Format evidence is ready/i);

    view.rerender(createElement(WorkspaceProvider, null,
      createElement(ToolOperationSlot, { inputFormats: ['sqlite'] }),
      createElement(FileReferenceStatus),
    ));

    await screen.findByText('The selected file format is not supported.');
    expect(screen.getByTestId('tool-file')).toHaveTextContent('none');
  });
});
