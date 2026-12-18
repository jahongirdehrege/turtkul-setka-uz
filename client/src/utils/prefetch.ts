export const loadHome = () => import('../pages/Home');
export const loadCatalog = () => import('../pages/Catalog');
export const loadCategories = () => import('../pages/Categories');
export const loadProductDetails = () => import('../pages/ProductDetails');
export const loadAbout = () => import('../pages/About');
export const loadContact = () => import('../pages/Contact');
export const loadNotFound = () => import('../pages/NotFound');
export const loadAdmin = () => import('../admin/AdminRoutes');

type PrefetchablePath = '/catalog' | '/categories' | '/about' | '/contact' | '/product' | '/admin';

const PREFETCH: Record<PrefetchablePath, () => Promise<unknown>> = {
  '/catalog': loadCatalog,
  '/categories': loadCategories,
  '/about': loadAbout,
  '/contact': loadContact,
  '/product': loadProductDetails,
  '/admin': loadAdmin,
};

/** Warm the lazy route chunk on hover/focus/touch so navigation never waits on the network. */
export function prefetchRoute(path: string) {
  let key: PrefetchablePath | null = null;
  if (path.startsWith('/catalog')) key = '/catalog';
  else if (path.startsWith('/categories')) key = '/categories';
  else if (path.startsWith('/about')) key = '/about';
  else if (path.startsWith('/contact')) key = '/contact';
  else if (path.startsWith('/product/')) key = '/product';
  else if (path.startsWith('/admin')) key = '/admin';
  if (!key) return;
  void PREFETCH[key]().catch(() => {});
}

export function prefetchProductDetails() {
  void loadProductDetails().catch(() => {});
}

/** Load the remaining public pages during idle time after the intro. */
export function prefetchPublicRoutes() {
  const run = () => {
    void loadCatalog().catch(() => {});
    void loadCategories().catch(() => {});
    void loadAbout().catch(() => {});
    void loadContact().catch(() => {});
  };
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number }).requestIdleCallback;
  if (typeof idle === 'function') {
    idle(run, { timeout: 2600 });
  } else {
    window.setTimeout(run, 900);
  }
}

/** Prefetch the three.js scene chunk without mounting the WebGL canvas yet. */
export function prefetchHeroScene() {
  void import('../components/HeroScene').catch(() => {});
}
