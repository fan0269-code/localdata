'use client';

import { useRouter } from 'next/navigation';

import { FileDropzone } from '../workspace/FileDropzone';
import { useWorkspace } from '../workspace/WorkspaceProvider';
import { FormatBadge } from './FormatBadge';
import { PrivacyBadge } from './PrivacyBadge';

export function HomeHero() {
  const router = useRouter();
  const { cancel, selectFiles, state } = useWorkspace();

  async function handleFiles(files: File[]) {
    const result = await selectFiles(files);
    if (result?.status === 'detected') router.push('/workspace/');
  }

  return <section aria-labelledby="home-title" className="hero" data-section="hero">
    <div className="hero__copy">
      <p className="eyebrow">Browser-local data workspace</p>
      <h1 id="home-title">LocalData</h1>
      <p className="hero__subtitle">A calm place to inspect and prepare data on your device. The interface is ready; the data engine is deliberately deferred.</p>
    </div>
    <FileDropzone
      accept=".csv,.json,.parquet,.sqlite,.sqlite3,.db"
      multiple={false}
      onCancel={cancel}
      onFiles={(files) => { void handleFiles(files).catch(() => undefined); }}
      state={state.status === 'validating'
        ? { status: 'loading' }
        : state.status === 'error'
          ? { status: 'error', message: state.error.message }
          : state.status === 'cancelled'
            ? { status: 'cancelled' }
            : { status: 'idle' }}
    />
    <div className="hero__details">
      <PrivacyBadge />
      <div aria-label="Formats and limits" className="format-row">
        <span>Presentation formats</span>
        {['CSV', 'JSON', 'Parquet', 'SQLite'].map((format) => <FormatBadge format={format} key={format} />)}
        <span className="format-row__limit">Bounded format detection only · no data engine</span>
      </div>
    </div>
  </section>;
}
