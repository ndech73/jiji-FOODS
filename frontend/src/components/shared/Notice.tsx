import type { ReactNode } from 'react';

interface NoticeProps {
  children: ReactNode;
  tone?: 'info' | 'error' | 'success';
}

export function Notice({ children, tone = 'info' }: NoticeProps) {
  return (
    <p
      className={`notice notice--${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </p>
  );
}

export function UnavailableFeature({ feature }: { feature: string }) {
  return (
    <div className="unavailable-card">
      <span className="eyebrow">Backend integration needed</span>
      <h2>{feature}</h2>
      <p>
        This workflow needs a server API before it can be used. No sample or pretend
        data is shown here.
      </p>
    </div>
  );
}
