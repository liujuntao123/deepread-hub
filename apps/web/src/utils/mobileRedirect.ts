export type ForcedViewMode = 'mobile' | 'desktop' | null;

export interface DeviceDetectionInput {
  userAgent: string;
  viewportWidth: number;
  maxTouchPoints: number;
  coarsePointer: boolean;
  search: string;
  storedOverride?: string | null;
}

export const VIEW_OVERRIDE_STORAGE_KEY = 'deepread_force_view';

const MOBILE_UA_REGEX =
  /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|HarmonyOS|Mobile/i;

export function resolveForcedViewMode(
  search: string,
  storedOverride?: string | null
): ForcedViewMode {
  const params = new URLSearchParams(search);
  const queryView = params.get('view');
  if (queryView === 'desktop' || queryView === 'mobile') {
    return queryView;
  }
  if (storedOverride === 'desktop' || storedOverride === 'mobile') {
    return storedOverride;
  }
  return null;
}

export function shouldUseMobileApp(input: DeviceDetectionInput): boolean {
  const forced = resolveForcedViewMode(input.search, input.storedOverride);
  if (forced === 'desktop') return false;
  if (forced === 'mobile') return true;

  if (MOBILE_UA_REGEX.test(input.userAgent)) {
    return true;
  }

  // Catch touch-primary narrow mobile browsers (e.g. modern tablets/phones with desktop-like UA)
  if (
    input.viewportWidth > 0 &&
    input.viewportWidth <= 768 &&
    (input.coarsePointer || input.maxTouchPoints > 0)
  ) {
    return true;
  }

  return false;
}

/**
 * Converts a desktop Web pathname + query string (e.g. `/?book=sapiens&section=art-02`)
 * into the isomorphic mobile SPA route hosted under `<base>/m/#/...`.
 */
export function buildMobileRedirectUrl(pathname: string, search: string): string {
  // Strip trailing filename (e.g. index.html) and normalize directory base
  const dirBase = pathname.replace(/\/[^/]*\.[^/]*$/, '/').replace(/\/?$/, '/');
  const mobileBase = dirBase.endsWith('/m/') ? dirBase : `${dirBase}m/`;

  const params = new URLSearchParams(search);
  const bookSlug = params.get('book')?.trim();
  const sectionId = params.get('section')?.trim();

  if (bookSlug) {
    const readerParams = new URLSearchParams();
    readerParams.set('slug', bookSlug);
    if (sectionId) {
      readerParams.set('section', sectionId);
    }
    return `${mobileBase}#/pages/reader/index?${readerParams.toString()}`;
  }

  return `${mobileBase}#/pages/library/index`;
}

/**
 * Runs at Web APP boot before mounting the desktop React tree.
 * Returns true if a redirect to the isomorphic mobile app (`/m/`) was triggered.
 */
export function maybeRedirectToMobileApp(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const { pathname, search } = window.location;
  // Already inside the mobile SPA path
  if (/\/m(\/|$)/.test(pathname)) {
    return false;
  }

  let storedOverride: string | null = null;
  try {
    storedOverride = window.sessionStorage.getItem(VIEW_OVERRIDE_STORAGE_KEY);
    const params = new URLSearchParams(search);
    const queryView = params.get('view');
    if (queryView === 'desktop' || queryView === 'mobile') {
      window.sessionStorage.setItem(VIEW_OVERRIDE_STORAGE_KEY, queryView);
      storedOverride = queryView;
    }
  } catch {
    // Ignore restricted storage contexts
  }

  const coarsePointer =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;

  const isMobile = shouldUseMobileApp({
    userAgent: navigator.userAgent || '',
    viewportWidth: window.innerWidth || 0,
    maxTouchPoints: navigator.maxTouchPoints || 0,
    coarsePointer,
    search,
    storedOverride,
  });

  if (!isMobile) {
    return false;
  }

  const targetUrl = buildMobileRedirectUrl(pathname, search);
  window.location.replace(targetUrl);
  return true;
}
