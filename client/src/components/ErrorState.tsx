import { useTranslation } from 'react-i18next';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function ErrorState({ title, message, onRetry, compact }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <div className={`error-state ${compact ? 'error-state--compact' : ''}`}>
      <span className="error-state__mark" aria-hidden="true">
        !
      </span>
      <h3>{title ?? t('common.error')}</h3>
      <p>{message ?? t('common.errorText')}</p>
      {onRetry ? (
        <button type="button" className="btn btn--sm" onClick={onRetry}>
          {t('common.retry')}
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: React.ReactNode }) {
  return (
    <div className="error-state">
      <span className="error-state__mark" aria-hidden="true">
        ∅
      </span>
      <h3>{title}</h3>
      {message ? <p>{message}</p> : null}
      {action}
    </div>
  );
}
