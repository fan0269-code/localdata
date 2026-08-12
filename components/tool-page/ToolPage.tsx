import Link from 'next/link';

import { buildToolStructuredData, serializeStructuredData } from '../../seo/structured-data';
import { getToolDefinition } from '../../tools/registry';
import type { ToolDefinition } from '../../tools/types';
import { Breadcrumbs } from '../site/Breadcrumbs';
import { ToolOperationSlot } from './ToolOperationSlot';

function formatLabel(format: string) {
  return format === 'sqlite' ? 'SQLite' : format.toUpperCase();
}

export function ToolPage({ tool }: { tool: ToolDefinition }) {
  const structuredData = buildToolStructuredData(tool);

  return <article className="tool-page">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: tool.name }]} />
    <header className="tool-page__hero">
      <div>
        <p className="eyebrow">{tool.searchIntent}</p>
        <h1>{tool.h1}</h1>
        <p className="tool-page__intro">{tool.intro}</p>
      </div>
      <aside aria-label="Capability status" className="tool-status">
        <span className="planned-label">Planned</span>
        <strong>Not available in this candidate</strong>
        <p>Only bounded local format detection is present. No engine, processing, or result generation is available.</p>
      </aside>
    </header>

    <ToolOperationSlot inputFormats={tool.inputFormats} />

    <section aria-labelledby="input-output-boundary" className="tool-page__section tool-boundary">
      <div>
        <h2 id="input-output-boundary">Input and output boundary</h2>
        <p>The formats below describe the intended task contract. They are not available controls or verified support claims.</p>
      </div>
      <dl>
        <div><dt>Planned input</dt><dd>{tool.inputFormats.map(formatLabel).join(', ')}</dd></div>
        <div><dt>Planned output</dt><dd>{tool.outputFormats.length > 0 ? tool.outputFormats.map(formatLabel).join(', ') : 'No generated format in this viewing or query plan'}</dd></div>
      </dl>
    </section>

    <section aria-labelledby="current-limitations" className="tool-page__section">
      <h2 id="current-limitations">Current limitations</h2>
      <ul className="boundary-list">{tool.currentLimitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul>
    </section>

    <section aria-labelledby="future-capability" className="tool-page__section">
      <h2 id="future-capability">Future capability</h2>
      <p>{tool.futureCapability}</p>
    </section>

    <section aria-label="Task-specific explanation" className="tool-page__section" data-section="task-specific-content">
      {tool.bodyPoints.map((point) => <div className="tool-content-point" key={point.title}>
        <h2>{point.title}</h2><p>{point.body}</p>
      </div>)}
    </section>

    <section aria-labelledby="planned-steps" className="tool-page__section">
      <h2 id="planned-steps">Steps after this capability is released</h2>
      <ol className="tool-steps">{tool.steps.map((step, index) => <li key={step.title}>
        <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h3>{step.title}</h3><p>{step.body}</p></div>
      </li>)}</ol>
    </section>

    <section aria-labelledby="tool-faq" className="tool-page__section">
      <h2 id="tool-faq">Frequently asked questions</h2>
      <dl className="tool-faq">{tool.faqs.map((faq) => <div key={faq.question}><dt>{faq.question}</dt><dd>{faq.answer}</dd></div>)}</dl>
    </section>

    <section aria-labelledby="related-tools" className="tool-page__section" data-section="related-tools">
      <h2 id="related-tools">Related tools</h2>
      <ul className="related-tools">{tool.relatedToolSlugs.map((slug) => {
        const related = getToolDefinition(slug);
        if (!related) return null;
        return <li key={slug}><Link href={related.route}>{related.name}<span>Planned</span></Link></li>;
      })}</ul>
    </section>

    <section aria-labelledby="trust-pages" className="tool-page__section tool-trust">
      <div><h2 id="trust-pages">Trust and release evidence</h2><p>Review current site behavior and the locked dependency inventory before treating any future capability as available.</p></div>
      <nav aria-label="Tool trust pages"><Link href="/privacy/">Privacy</Link><Link href="/licenses/">Licenses</Link></nav>
    </section>

    {structuredData.map((entry) => <script
      dangerouslySetInnerHTML={{ __html: serializeStructuredData(entry) }}
      key={String(entry['@type'])}
      type="application/ld+json"
    />)}
  </article>;
}
