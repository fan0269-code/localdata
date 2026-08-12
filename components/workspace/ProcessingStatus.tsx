import { ProgressBar } from '../ui/ProgressBar';
import { Toast } from '../ui/Toast';
import { safeFileName } from './filePresentation';

type ProcessingStatusProps = {
  label: string;
  progress?: number;
  fileName?: string;
  hideFilename?: boolean;
};

export function ProcessingStatus({ label, progress, fileName, hideFilename = false }: ProcessingStatusProps) {
  const announcedProgress = progress === undefined ? undefined : Math.floor(Math.min(100, Math.max(0, progress)) / 10) * 10;
  return <div className="workspace-state processing-status">
    <Toast>{label}{announcedProgress === undefined ? '' : ` · ${announcedProgress}%`}</Toast>
    {fileName && !hideFilename ? <p className="workspace-state__filename">{safeFileName(fileName)}</p> : null}
    <ProgressBar label={`${label} progress`} value={progress} />
  </div>;
}
