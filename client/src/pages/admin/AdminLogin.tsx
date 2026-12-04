import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, App as AntdApp } from 'antd';
import { useAuth } from '../../contexts/AuthContext';
import { apiErrorMessage } from '../../services/api';
import { Seo } from '../../components/Seo';
import { Lock, ArrowRight, Eye } from '../../components/Icons';

export default function AdminLogin() {
  const { t } = useTranslation();
  const { message } = AntdApp.useApp();
  const { admin, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  useEffect(() => {
    if (!loading && admin) navigate(from, { replace: true });
  }, [admin, loading, from, navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError(t('admin.login.required'));
      return;
    }
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      message.success(t('admin.login.title'));
      navigate(from, { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err) === 'NETWORK_ERROR' ? t('errors.network') : t('admin.login.error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Seo title={t('admin.login.title')} noIndex />
      <div className="admin-login">
        <div className="admin-login__bg" aria-hidden="true" />
        <div className="admin-login__grid" aria-hidden="true" />

        <div className="admin-login__panel">
          <Link to="/" className="admin-login__brand">
            <span className="admin-brand__mark">TS</span>
            <span>
              TURTKUL <b>SETKA</b>
              <em>UZ</em>
            </span>
          </Link>

          <div className="admin-login__head">
            <span className="admin-login__icon">
              <Lock size={22} />
            </span>
            <h1>{t('admin.login.title')}</h1>
            <p>{t('admin.login.subtitle')}</p>
          </div>

          <form onSubmit={(event) => void submit(event)} className="admin-login__form">
            {error ? <Alert type="error" message={error} showIcon /> : null}

            <label className="field">
              <span>{t('admin.login.email')}</span>
              <input
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('admin.login.emailPlaceholder')}
                required
              />
            </label>

            <label className="field">
              <span>{t('admin.login.password')}</span>
              <span className="admin-login__password">
                <input
                  className="input"
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={t('admin.login.passwordPlaceholder')}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? t('common.close') : t('admin.login.password')}
                  tabIndex={-1}
                >
                  <Eye size={17} />
                </button>
              </span>
            </label>

            <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={submitting}>
              {submitting ? t('common.loading') : t('admin.login.submit')}
              {!submitting ? <ArrowRight size={18} /> : null}
            </button>
          </form>

          <div className="admin-login__foot">
            <span className="admin-login__secure">
              <Lock size={13} />
              {t('admin.login.secure')}
            </span>
            <Link to="/">{t('admin.login.back')}</Link>
          </div>
        </div>
      </div>
    </>
  );
}
