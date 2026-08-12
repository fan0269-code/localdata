import type { ReactNode } from 'react';

type ToastProps = {
  children: ReactNode;
  tone?: 'neutral' | 'error';
};

export function Toast({ children, tone = 'neutral' }: ToastProps) {
  return <div aria-atomic="true" aria-live={tone === 'error' ? 'assertive' : 'polite'} className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
    {tone === 'error' ? <span aria-hidden="true" className="notice__icon">!</span> : null}
    <span>{children}</span>
  </div>;
}
