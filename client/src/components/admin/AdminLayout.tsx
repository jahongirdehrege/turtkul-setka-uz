import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AppstoreOutlined,
  LogoutOutlined,
  MenuOutlined,
  SettingOutlined,
  ShoppingOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { Close, ExternalLink } from '../Icons';

export function ProtectedRoute() {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="admin-boot">
        <span className="admin-boot__spinner" />
        <p>Admin panel</p>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

const NAV = [
  { to: '/admin', end: true, key: 'dashboard', icon: AppstoreOutlined },
  { to: '/admin/products', end: false, key: 'products', icon: ShoppingOutlined },
  { to: '/admin/categories', end: false, key: 'categories', icon: TagsOutlined },
  { to: '/admin/settings', end: false, key: 'settings', icon: SettingOutlined },
] as const;

export function AdminLayout() {
  const { t } = useTranslation();
  const { admin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const logout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className={`admin-shell ${open ? 'is-menu-open' : ''}`}>
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand__mark">TS</span>
          <span>
            TURTKUL <b>SETKA</b>
            <em>admin</em>
          </span>
        </Link>

        <nav className="admin-nav" aria-label="Admin navigation">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav__link ${isActive ? 'is-active' : ''}`}
              >
                <Icon />
                {t(`admin.nav.${item.key}`)}
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar__foot">
          <Link to="/" className="admin-nav__link" target="_blank" rel="noopener noreferrer">
            <ExternalLink size={17} />
            {t('admin.nav.site')}
          </Link>
          <button type="button" className="admin-nav__link admin-nav__link--button" onClick={() => void logout()}>
            <LogoutOutlined />
            {t('admin.nav.logout')}
          </button>
        </div>
      </aside>

      {open ? <button type="button" className="admin-overlay" onClick={() => setOpen(false)} aria-label={t('common.close')} /> : null}

      <div className="admin-main">
        <header className="admin-topbar">
          <button type="button" className="admin-topbar__burger" onClick={() => setOpen((value) => !value)} aria-label={t('admin.nav.menu')}>
            {open ? <Close size={20} /> : <MenuOutlined />}
          </button>
          <span className="admin-topbar__label">TURTKUL SETKA UZ · ADMIN</span>
          <div className="admin-topbar__user">
            <span className="admin-topbar__avatar">{admin?.name?.slice(0, 1).toUpperCase() ?? 'A'}</span>
            <span className="admin-topbar__user-text">
              <strong>{admin?.name ?? 'Admin'}</strong>
              <em>{admin?.email}</em>
            </span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
