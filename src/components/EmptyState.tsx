import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
}

export function EmptyState({ icon, title, description, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-20 w-20 rounded-full bg-dark-100 flex items-center justify-center mb-5 text-dark-200">
        {icon}
      </div>
      <h3 className="font-display font-bold text-xl text-dark-900">{title}</h3>
      {description && <p className="text-dark-700 mt-2 max-w-sm">{description}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="h-20 w-20 rounded-full bg-error-100 flex items-center justify-center mb-5 text-error-600 text-3xl font-bold">
        !
      </div>
      <h3 className="font-display font-bold text-xl text-dark-900">Algo deu errado</h3>
      <p className="text-dark-700 mt-2 max-w-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary mt-6">
          Tentar novamente
        </button>
      )}
    </div>
  );
}
