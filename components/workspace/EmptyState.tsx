type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return <section aria-label={title} className="workspace-state workspace-state--empty" role="status">
    <span aria-hidden="true" className="workspace-state__icon">○</span>
    <h3>{title}</h3>
    <p>{description}</p>
  </section>;
}
