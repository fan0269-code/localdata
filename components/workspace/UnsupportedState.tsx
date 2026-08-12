type UnsupportedStateProps = {
  format: string;
  reason: string;
};

export function UnsupportedState({ format, reason }: UnsupportedStateProps) {
  const title = `Unsupported format: ${format}`;
  return <section aria-label={title} className="workspace-state workspace-state--error" role="alert">
    <span aria-hidden="true" className="workspace-state__icon">!</span>
    <h3>{title}</h3>
    <p>{reason}</p>
  </section>;
}
