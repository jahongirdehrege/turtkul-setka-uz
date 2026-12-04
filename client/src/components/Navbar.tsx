import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLockBodyScroll, useScrollDirection } from '../hooks/useApi';
import { phoneHref, telegramHref } from '../utils/format';
import { Close, Menu, Phone, Send } from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';

const LINKS = [
  { to: '/', key: 'home' },
  { to: '/catalog', key: 'catalog' },
  { to: '/categories', key: 'categories' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
] as const;

export function Navbar() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const location = useLocation();
  const direction = useScrollDirection();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useLockBodyScroll(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const hidden = direction === 'down' && scrolled && !open;

  return (
    <>
      <motion.header
        className={`navbar ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}
        initial={false}
        animate={{ y: hidden ? '-115%' : 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="container navbar__inner">
          <Link to="/" className="brand">
            <span className="brand__mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="brand__text">
              TURTKUL <b>SETKA</b>
              <em>UZ</em>
            </span>
          </Link>

          <nav className="navbar__links" aria-label="Main navigation">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `navbar__link ${isActive ? 'is-active' : ''}`}
              >
                {t(`nav.${link.key}`)}
              </NavLink>
            ))}
          </nav>

          <div className="navbar__actions">
            <LanguageSwitcher />
            <ThemeSwitcher />
            <a className="navbar__phone" href={phoneHref(settings.phone)} aria-label={t('common.call')}>
              <Phone size={17} />
              <span>{settings.phone}</span>
            </a>
            <button
              type="button"
              className="navbar__burger"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t('common.close') : t('nav.menu', { defaultValue: 'Menu' })}
            >
              {open ? <Close size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <div className="mobile-menu__bg" aria-hidden="true" />
            <div className="mobile-menu__inner">
              <nav className="mobile-menu__links" aria-label="Mobile navigation">
                {LINKS.map((link, index) => (
                  <motion.div
                    key={link.to}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * index + 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <NavLink
                      to={link.to}
                      end={link.to === '/'}
                      className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                    >
                      <span className="mobile-menu__index">0{index + 1}</span>
                      {t(`nav.${link.key}`)}
                    </NavLink>
                  </motion.div>
                ))}
              </nav>

              <div className="mobile-menu__footer">
                <a className="btn btn--primary" href={phoneHref(settings.phone)}>
                  <Phone size={17} />
                  {settings.phone}
                </a>
                <a
                  className="btn btn--ghost"
                  href={telegramHref(settings.telegram)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send size={17} />
                  Telegram
                </a>
                <div className="mobile-menu__tools">
                  <LanguageSwitcher compact />
                  <ThemeSwitcher />
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
