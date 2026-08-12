import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { FileDropzone } from '../../components/workspace/FileDropzone';

const csvFile = new File(['name\nAda'], 'people.csv', { type: 'text/csv' });

afterEach(cleanup);

describe('FileDropzone', () => {
  it('connects the visible control to the real file input', () => {
    render(<FileDropzone accept=".csv,.json,.parquet,.sqlite" multiple={false} state={{ status: 'idle' }} onFiles={vi.fn()} onCancel={vi.fn()} />);
    const input = screen.getByLabelText('Choose a file') as HTMLInputElement;
    const open = vi.spyOn(input, 'click');

    fireEvent.click(screen.getByRole('button', { name: 'Choose a file' }));

    expect(open).toHaveBeenCalledOnce();
    expect(input.type).toBe('file');
  });

  it('highlights a drag that matches an accepted format', () => {
    render(<FileDropzone accept=".csv,.json" multiple={false} state={{ status: 'idle' }} onFiles={vi.fn()} onCancel={vi.fn()} />);
    const region = screen.getByRole('region', { name: 'File selection' });

    fireEvent.dragEnter(region, { dataTransfer: { files: [], items: [{ kind: 'file', type: 'text/csv', getAsFile: () => csvFile }] } });

    expect(region).toHaveAttribute('data-drag-state', 'valid');
    expect(screen.getByText('Release to select this file')).toBeVisible();
  });

  it('defers a dragged format mismatch to bounded detection', () => {
    const onFiles = vi.fn();
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'idle' }} onFiles={onFiles} onCancel={vi.fn()} />);
    const region = screen.getByRole('region', { name: 'File selection' });
    const image = new File(['pixels'], 'photo.png', { type: 'image/png' });
    const dataTransfer = { files: [], items: [{ kind: 'file', type: 'image/png', getAsFile: () => image }] };

    fireEvent.dragEnter(region, { dataTransfer });
    fireEvent.drop(region, { dataTransfer });

    expect(onFiles).toHaveBeenCalledWith([image]);
    expect(screen.queryByText(/Unsupported format/i)).not.toBeInTheDocument();
  });

  it('keeps a valid drag state while crossing a child', () => {
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'idle' }} onFiles={vi.fn()} onCancel={vi.fn()} />);
    const region = screen.getByRole('region', { name: 'File selection' });
    const child = screen.getByText('Drop a CSV, JSON, Parquet, or SQLite file here');
    const dataTransfer = { files: [], items: [{ kind: 'file', type: 'text/csv', getAsFile: () => csvFile }] };

    fireEvent.dragEnter(region, { dataTransfer });
    fireEvent.dragEnter(child, { dataTransfer });
    fireEvent.dragLeave(child, { dataTransfer });

    expect(region).toHaveAttribute('data-drag-state', 'valid');
  });

  it('rejects multiple files when multiple is false', () => {
    const onFiles = vi.fn();
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'idle' }} onFiles={onFiles} onCancel={vi.fn()} />);
    const input = screen.getByLabelText('Choose a file');

    fireEvent.change(input, { target: { files: [csvFile, new File(['x'], 'other.csv', { type: 'text/csv' })] } });

    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Choose one file only');
  });

  it('keeps the file control dimensions stable while loading', () => {
    const { rerender } = render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'idle' }} onFiles={vi.fn()} onCancel={vi.fn()} />);
    const idleClass = screen.getByRole('button', { name: 'Choose a file' }).className;

    rerender(<FileDropzone accept=".csv" multiple={false} state={{ status: 'loading', progress: 42 }} onFiles={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Choose a file' })).toHaveClass(idleClass);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
  });

  it('exposes cancellation while loading', () => {
    const onCancel = vi.fn();
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'loading' }} onFiles={vi.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('allows a new choice after an error', () => {
    const onFiles = vi.fn();
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'error', message: 'The file could not be read' }} onFiles={onFiles} onCancel={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('The file could not be read');
    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [csvFile] } });

    expect(onFiles).toHaveBeenCalledWith([csvFile]);
  });

  it('replaces the displayed filename while deferring reselection evidence', () => {
    const onFiles = vi.fn();
    render(<FileDropzone accept=".csv" diagnostic="Data engine is not available in this phase" multiple={false} state={{ status: 'idle' }} onFiles={onFiles} onCancel={vi.fn()} />);
    const input = screen.getByLabelText('Choose a file');
    fireEvent.change(input, { target: { files: [csvFile] } });
    expect(screen.getByText('people.csv')).toBeVisible();

    const image = new File(['x'], 'photo.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [image] } });

    expect(screen.queryByText('people.csv')).not.toBeInTheDocument();
    expect(screen.getByText('photo.png')).toBeVisible();
    expect(onFiles).toHaveBeenLastCalledWith([image]);
    expect(screen.queryByText(/Unsupported format/i)).not.toBeInTheDocument();
  });

  it('offers reselection from a ready state', () => {
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'ready', fileName: '/private/data/people.csv' }} onFiles={vi.fn()} onCancel={vi.fn()} />);

    expect(screen.getByText('Ready to choose another file.')).toBeVisible();
    expect(screen.getByText('people.csv')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Choose a file' })).toBeEnabled();
    expect(screen.queryByText('/private/data/people.csv')).not.toBeInTheDocument();
  });

  it('renders only the basename, never a supplied full path', () => {
    render(<FileDropzone accept=".csv" multiple={false} state={{ status: 'idle' }} onFiles={vi.fn()} onCancel={vi.fn()} />);
    const pathLikeFile = new File(['x'], 'C:\\Users\\Ada\\private.csv', { type: 'text/csv' });

    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [pathLikeFile] } });

    expect(screen.getByText('private.csv')).toBeVisible();
    expect(screen.queryByText(/Users|Ada/)).not.toBeInTheDocument();
  });
});
