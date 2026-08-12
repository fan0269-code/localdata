const workflows = [
  { label: 'Inspect a CSV', format: 'CSV', description: 'Review structure before you decide what to do next.' },
  { label: 'Explore JSON', format: 'JSON', description: 'Prepare to inspect nested records in a focused workspace.' },
  { label: 'Understand a database', format: 'SQLite', description: 'See the planned path for a local database file.' },
];

export function PopularWorkflows() {
  return <section aria-labelledby="popular-workflows" className="page-section" data-section="popular-workflows">
    <div className="section-heading"><p className="eyebrow">Start with an intent</p><h2 id="popular-workflows">Popular workflows</h2><p>Preview the workspace directions planned for the next phases.</p></div>
    <div className="card-grid">{workflows.map((workflow) => <article className="workflow-card" key={workflow.label}>
      <span className="workflow-card__format">{workflow.format}</span>
      <h3>{workflow.label}</h3>
      <p>{workflow.description}</p>
      <span className="planned-label">Planned</span>
    </article>)}</div>
  </section>;
}
