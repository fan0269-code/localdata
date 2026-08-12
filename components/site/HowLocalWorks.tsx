const steps = [
  ['01', 'Choose on this device', 'The browser file picker provides the file reference. This site does not upload it.'],
  ['02', 'Review the boundary', 'The current phase stops before reading, querying, converting, or persisting any data.'],
  ['03', 'Stay in control', 'Cancel or reselect whenever you need. Future engine behavior must pass separate verification.'],
] as const;

export function HowLocalWorks() {
  return <section aria-labelledby="how-local-works" className="page-section page-section--tinted" data-section="how-local-works">
    <div className="section-heading"><p className="eyebrow">Clear by design</p><h2 id="how-local-works">How local works</h2></div>
    <ol className="steps">{steps.map(([number, title, description]) => <li key={number}>
      <span aria-hidden="true" className="steps__number">{number}</span><div><h3>{title}</h3><p>{description}</p></div>
    </li>)}</ol>
  </section>;
}
