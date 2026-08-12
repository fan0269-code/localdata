type ProgressBarProps = {
  label: string;
  value?: number;
};

export function ProgressBar({ label, value }: ProgressBarProps) {
  const normalized = value === undefined ? undefined : Math.min(100, Math.max(0, value));
  return <div
    aria-label={label}
    aria-valuemax={100}
    aria-valuemin={0}
    aria-valuenow={normalized}
    className="progress-bar"
    role="progressbar"
  >
    <span className={normalized === undefined ? 'progress-bar__fill progress-bar__fill--indeterminate' : 'progress-bar__fill'} style={normalized === undefined ? undefined : { width: `${normalized}%` }} />
  </div>;
}
