import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Breadcrumbs } from '../../components/site/Breadcrumbs';
import { FormatBadge } from '../../components/site/FormatBadge';
import { PrivacyBadge } from '../../components/site/PrivacyBadge';
import { ToolDirectoryPreview } from '../../components/site/ToolDirectoryPreview';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { EmptyState } from '../../components/workspace/EmptyState';
import { ErrorState } from '../../components/workspace/ErrorState';
import { ProcessingStatus } from '../../components/workspace/ProcessingStatus';
import { UnsupportedState } from '../../components/workspace/UnsupportedState';
import { FileDropzone } from '../../components/workspace/FileDropzone';

afterEach(cleanup);

describe('accessible UI states', () => {
  it('keeps semantic colors tokenized and native controls simple', () => {
    const css = readFileSync(resolve('app/globals.css'), 'utf8');
    const fileDropzone = readFileSync(resolve('components/workspace/FileDropzone.tsx'), 'utf8');
    const processingStatus = readFileSync(resolve('components/workspace/ProcessingStatus.tsx'), 'utf8');
    const filePresentation = readFileSync(resolve('components/workspace/filePresentation.ts'), 'utf8');
    const safeMetadata = readFileSync(resolve('lib/files/safe-metadata.ts'), 'utf8');
    const workspaceProvider = readFileSync(resolve('components/workspace/WorkspaceProvider.tsx'), 'utf8');
    const cssAfterTokens = css.slice(css.indexOf('}') + 1);

    expect(cssAfterTokens.match(/#[0-9a-f]{3,8}/gi)).toEqual(null);
    expect(fileDropzone).not.toMatch(/KeyboardEvent|handlePickerKeyDown|onKeyDown/);
    expect(`${fileDropzone}\n${processingStatus}\n${filePresentation}\n${safeMetadata}`.match(/\.split\(\/\[\\\\\/\]\//g)).toHaveLength(1);
    expect(workspaceProvider).not.toMatch(/currentRequestId\.current !== requestId\) return result/);
  });

  it('provides names for navigation, privacy, and format context', () => {
    render(<>
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'CSV viewer' }]} />
      <PrivacyBadge href="/privacy/#verification-limits" />
      <FormatBadge format="CSV" />
    </>);

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Bounded local detection · No upload in this flow' })).toHaveAttribute('href', '/privacy#verification-limits');
    expect(screen.getByText('CSV')).toHaveAccessibleName('Supported format: CSV');
  });

  it('keeps a focus-visible styling hook on interactive primitives', () => {
    render(<Button>Retry</Button>);
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveClass('button');
  });

  it('throttles polite progress announcements without hiding exact progress', () => {
    const { rerender } = render(<ProcessingStatus label="Preparing file" progress={21} fileName="people.csv" />);
    const announcement = screen.getByRole('status');
    expect(announcement).toHaveTextContent('Preparing file · 20%');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '21');

    rerender(<ProcessingStatus label="Preparing file" progress={24} fileName="people.csv" />);
    expect(announcement).toHaveTextContent('Preparing file · 20%');

    rerender(<ProcessingStatus label="Preparing file" progress={31} fileName="people.csv" />);
    expect(announcement).toHaveTextContent('Preparing file · 30%');
  });

  it('supports determinate and indeterminate progress semantics', () => {
    const { rerender } = render(<ProgressBar label="Import progress" value={64} />);
    expect(screen.getByRole('progressbar', { name: 'Import progress' })).toHaveAttribute('aria-valuenow', '64');

    rerender(<ProgressBar label="Import progress" />);
    expect(screen.getByRole('progressbar', { name: 'Import progress' })).not.toHaveAttribute('aria-valuenow');
  });

  it('can hide a filename while preserving useful status', () => {
    render(<ProcessingStatus label="Inspecting metadata" progress={5} fileName="private.csv" hideFilename />);
    expect(screen.queryByText('private.csv')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Inspecting metadata');
  });

  it('forwards a metadata mismatch to bounded detection instead of deciding from one signal', () => {
    const onFiles = vi.fn();
    const selected = new File(['bounded evidence'], 'renamed.bin', { type: 'application/octet-stream' });
    render(<FileDropzone
      accept=".csv"
      multiple={false}
      onCancel={() => undefined}
      onFiles={onFiles}
      state={{ status: 'idle' }}
    />);

    fireEvent.change(screen.getByLabelText('Choose a file'), { target: { files: [selected] } });

    expect(onFiles).toHaveBeenCalledWith([selected]);
    expect(screen.queryByText(/Unsupported format/i)).not.toBeInTheDocument();
  });

  it('renders empty, error, and unsupported states without colour-only meaning', () => {
    render(<>
      <EmptyState title="No file selected" description="Choose a supported local file." />
      <ErrorState title="Selection failed" description="Try choosing the file again." />
      <UnsupportedState format="PNG" reason="Image files are outside this phase." />
    </>);

    expect(screen.getByRole('status', { name: 'No file selected' })).toHaveTextContent('Choose a supported local file.');
    expect(screen.getByRole('alert', { name: 'Selection failed' })).toHaveTextContent('Try choosing the file again.');
    expect(screen.getByRole('alert', { name: 'Unsupported format: PNG' })).toHaveTextContent('Image files are outside this phase.');
    expect(screen.getAllByText('!')).toHaveLength(2);
  });

  it('renders directory input as safe text and labels every route as planned', () => {
    render(<ToolDirectoryPreview groups={[{
      label: 'Inspect',
      tools: [{ label: '<img src=x onerror=alert(1)>', route: '/csv-viewer/' }],
    }]} />);

    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByText('Planned')).toBeVisible();
    expect(screen.queryByText(/^working$/i)).not.toBeInTheDocument();
  });
});
