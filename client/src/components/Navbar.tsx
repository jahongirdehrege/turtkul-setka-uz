import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLockBodyScroll } from '../hooks/useApi';
import { usePresence } from '../hooks/usePresence';
import { phoneHref, telegramHref } from '../utils/format';
import { Close, Menu, Phone, Send } from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeSwitcher } from './ThemeSwitcher';
import { BackFab } from './BackFab';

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
  const headerRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const { mounted: menuMounted, closing: menuClosing } = usePresence(open, 260);
  useLockBodyScroll(open);

  // Imperative class toggles on scroll: zero React renders and compositor-only
  // transform transitions for the hide/reveal effect.
  useEffect(() => {
    const node = headerRef.current;
    if (!node) return;
    let raf = 0;
    let lastY = window.scrollY;
    let hidden = false;

    const paint = () => {
      raf = 0;
      const y = window.scrollY;
      const scrolled = y > 24;
      node.classList.toggle('is-scrolled', scrolled);
      if (y <= 140) {
        hidden = false;
      } else if (y > lastY + 6) {
        hidden = true;
      } else if (y < lastY - 6) {
        hidden = false;
      }
      lastY = y;
      node.classList.toggle('is-hidden', hidden);
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  // While the mobile menu is open the header must stay pinned in view.
  useEffect(() => {
    headerRef.current?.classList.toggle('is-hidden', false);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const showBack = location.pathname !== '/';

  return (
    <>
      <header ref={headerRef} className={`navbar ${open ? 'is-open' : ''}`}>
        <div className={`container navbar__inner ${showBack ? 'has-back' : ''}`}>
          {showBack ? <BackFab /> : null}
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
      </header>

      {menuMounted ? (
        <div
          id="mobile-menu"
          className={`mobile-menu ${open ? 'is-open' : 'is-closing'}`}
          aria-hidden={!open}
        >
          <div className="mobile-menu__bg" aria-hidden="true" />
          <div className="mobile-menu__inner">
            <nav className="mobile-menu__links" aria-label="Mobile navigation">
              {LINKS.map((link, index) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  style={{ ['--menu-i' as string]: index }}
                  className={({ isActive }) => `mobile-menu__link ${isActive ? 'is-active' : ''}`}
                >
                  <span className="mobile-menu__index">0{index + 1}</span>
                  {t(`nav.${link.key}`)}
                </NavLink>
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
        </div>
      ) : null}
    </>
  );
}
