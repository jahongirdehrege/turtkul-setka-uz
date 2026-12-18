import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useOutlet } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { ThemeProvider } from './contexts/ThemeContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollProgress } from './components/ScrollProgress';
import { ScrollToTop } from './components/ScrollToTop';
import { PageTransition } from './components/PageTransition';
import { AnimatedCursor } from './components/AnimatedCursor';
import { LoadingScreen } from './components/LoadingScreen';
import { CallFab } from './components/CallFab';
import {
  loadAbout,
  loadAdmin,
  loadCatalog,
  loadCategories,
  loadContact,
  loadHome,
  loadNotFound,
  loadProductDetails,
  prefetchPublicRoutes,
  prefetchRoute,
} from './utils/prefetch';

const Home = lazy(loadHome);
const Catalog = lazy(loadCatalog);
const Categories = lazy(loadCategories);
const ProductDetails = lazy(loadProductDetails);
const About = lazy(loadAbout);
const Contact = lazy(loadContact);
const NotFound = lazy(loadNotFound);
const AdminRoutes = lazy(loadAdmin);

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="route-fallback__bar" />
    </div>
  );
}

function PublicLayout() {
  const location = useLocation();
  const outlet = useOutlet();
  const { t } = useTranslation();

  return (
    <>
      <a href="#main" className="skip-link">
        {t('common.skip')}
      </a>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <PageTransition key={location.pathname}>{outlet}</PageTransition>
      </main>
      <Footer />
      <CallFab />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/product/:slug" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/*" element={<AdminRoutes />} />
    </Routes>
  );
}

function Shell() {
  useEffect(() => {
    let timer = 0;
    const schedule = () => {
      timer = window.setTimeout(prefetchPublicRoutes, 1400);
    };
    if (document.documentElement.classList.contains('is-intro-ready')) {
      schedule();
    } else {
      window.addEventListener('ts:intro-ready', schedule, { once: true });
    }

    // Warm the next route's chunk as soon as the visitor shows intent on any
    // same-origin link, so navigation never waits on a lazy chunk.
    const onIntent = (event: Event) => {
      const target = event.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin === window.location.origin) prefetchRoute(url.pathname);
      } catch {
        /* ignore malformed hrefs */
      }
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent, { passive: true });
    document.addEventListener('touchstart', onIntent, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('ts:intro-ready', schedule);
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('focusin', onIntent);
      document.removeEventListener('touchstart', onIntent);
    };
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <AppRoutes />
      </Suspense>
      <AnimatedCursor />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <SettingsProvider>
          <AuthProvider>
            <Shell />
            <LoadingScreen />
          </AuthProvider>
        </SettingsProvider>
      </ThemeProvider>
    </HelmetProvider>
  );
}
