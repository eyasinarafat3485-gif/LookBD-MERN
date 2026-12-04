import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-surface-soft border border-slate-200 rounded-lg p-10 text-center">
      <h3 className="text-lg font-heading font-bold text-ink mb-1.5">{title}</h3>
      <p className="text-sm text-ink-muted max-w-md mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}
