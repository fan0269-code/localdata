type ErrorStateProps = {
  title: string;
  description: string;
};

export function ErrorState({ title, description }: ErrorStateProps) {
  return <section aria-label={title} className="workspace-state workspace-state--error" role="alert">
    <span aria-hidden="true" className="workspace-state__icon">!</span>
    <h3>{title}</h3>
    <p>{description}</p>
  </section>;
}
