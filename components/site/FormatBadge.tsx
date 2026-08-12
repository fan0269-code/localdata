export function FormatBadge({ format }: { format: string }) {
  return <span aria-label={`Supported format: ${format}`} className="format-badge">{format}</span>;
}
