import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from './Icons';

/**
 * Floating circular back control for inner public pages.
 * It sits inside the fixed navbar row (before the brand), so it never covers
 * content, the logo, or the floating call button at any viewport width.
 */
export function BackFab() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = useCallback(() => {
    const state = window.history.state as { idx?: number } | null;
    const idx = typeof state?.idx === 'number' ? state.idx : 0;
    if (idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  }, [navigate]);

  // location is used only to keep this component in sync with route changes
  // (and to let assistive tech read the current path when needed).
  const label = t('common.back');

  return (
    <div className="back-fab" data-path={location.pathname}>
      <button type="button" className="back-fab__btn" onClick={goBack} aria-label={label}>
        <span className="back-fab__halo" aria-hidden="true" />
        <span className="back-fab__icon" aria-hidden="true">
          <ArrowLeft size={19} />
        </span>
      </button>
      <span className="back-fab__label" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
