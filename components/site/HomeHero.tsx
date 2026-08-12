'use client';

import { useState } from 'react';

import { FileDropzone } from '../workspace/FileDropzone';
import { FormatBadge } from './FormatBadge';
import { PrivacyBadge } from './PrivacyBadge';

export function HomeHero() {
  const [diagnostic, setDiagnostic] = useState<string>();

  return <section aria-labelledby="home-title" className="hero" data-section="hero">
    <div className="hero__copy">
      <p className="eyebrow">Browser-local data workspace</p>
      <h1 id="home-title">LocalData</h1>
      <p className="hero__subtitle">A calm place to inspect and prepare data on your device. The interface is ready; the data engine is deliberately deferred.</p>
    </div>
    <FileDropzone
      accept=".csv,.json,.parquet,.sqlite,.sqlite3,.db"
      diagnostic={diagnostic}
      multiple={false}
      onCancel={() => setDiagnostic('Selection cancelled. You can choose another file.')}
      onFiles={() => setDiagnostic('Data engine is not available in this phase')}
      state={{ status: 'idle' }}
    />
    <div className="hero__details">
      <PrivacyBadge />
      <div aria-label="Formats and limits" className="format-row">
        <span>Presentation formats</span>
        {['CSV', 'JSON', 'Parquet', 'SQLite'].map((format) => <FormatBadge format={format} key={format} />)}
        <span className="format-row__limit">File selection only in this phase</span>
      </div>
    </div>
  </section>;
}
