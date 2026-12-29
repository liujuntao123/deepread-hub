import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMobileRedirectUrl,
  resolveForcedViewMode,
  shouldUseMobileApp,
} from './mobileRedirect.ts';

test('shouldUseMobileApp detects mobile UAs and narrow touch devices while leaving desktop alone', () => {
  assert.equal(
    shouldUseMobileApp({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36',
      viewportWidth: 412,
      maxTouchPoints: 5,
      coarsePointer: true,
      search: '',
    }),
    true
  );

  assert.equal(
    shouldUseMobileApp({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
      viewportWidth: 1440,
      maxTouchPoints: 0,
      coarsePointer: false,
      search: '',
    }),
    false
  );

  // Desktop browser resized narrow without touch/coarse pointer stays desktop
  assert.equal(
    shouldUseMobileApp({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0.0.0 Safari/537.36',
      viewportWidth: 640,
      maxTouchPoints: 0,
      coarsePointer: false,
      search: '',
    }),
    false
  );
});

test('resolveForcedViewMode honors explicit ?view=desktop and ?view=mobile overrides', () => {
  assert.equal(resolveForcedViewMode('?view=desktop', 'mobile'), 'desktop');
  assert.equal(resolveForcedViewMode('?view=mobile', 'desktop'), 'mobile');
  assert.equal(resolveForcedViewMode('', 'desktop'), 'desktop');

  assert.equal(
    shouldUseMobileApp({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148',
      viewportWidth: 390,
      maxTouchPoints: 5,
      coarsePointer: true,
      search: '?view=desktop',
    }),
    false
  );
});

test('buildMobileRedirectUrl preserves book and section routes across root and subpath hosts', () => {
  assert.equal(buildMobileRedirectUrl('/', ''), '/m/#/pages/library/index');
  assert.equal(
    buildMobileRedirectUrl('/', '?book=sapiens'),
    '/m/#/pages/reader/index?slug=sapiens'
  );
  assert.equal(
    buildMobileRedirectUrl('/deepread-hub/index.html', '?book=sapiens&section=art-02'),
    '/deepread-hub/m/#/pages/reader/index?slug=sapiens&section=art-02'
  );
});
