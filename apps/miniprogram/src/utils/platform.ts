import Taro from '@tarojs/taro';
import type { ThemeMode } from './storage';

interface CapacitorWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      App?: {
        addListener?: (
          eventName: 'backButton',
          cb: (data: { canGoBack: boolean }) => void
        ) => void;
        exitApp?: () => void;
      };
      StatusBar?: {
        setBackgroundColor?: (opts: { color: string }) => Promise<void>;
        setStyle?: (opts: { style: 'DARK' | 'LIGHT' | 'DEFAULT' }) => Promise<void>;
      };
      Share?: {
        share?: (opts: {
          title?: string;
          text?: string;
          url?: string;
          files?: string[];
          dialogTitle?: string;
        }) => Promise<void>;
      };
      Filesystem?: {
        writeFile?: (opts: {
          path: string;
          data: string;
          directory: 'CACHE' | 'DOCUMENTS';
        }) => Promise<{ uri: string }>;
      };
    };
  };
}

export function isH5Env(): boolean {
  return process.env.TARO_ENV === 'h5';
}

function getCapWindow(): CapacitorWindow | null {
  if (!isH5Env() || typeof window === 'undefined') return null;
  return window as CapacitorWindow;
}

export function isCapacitorNative(): boolean {
  const win = getCapWindow();
  return Boolean(win && win.Capacitor && win.Capacitor.isNativePlatform && win.Capacitor.isNativePlatform());
}

export function syncNativeStatusBar(theme: ThemeMode): void {
  const isDark = theme === 'dark';
  const bg =
    theme === 'dark' ? '#0B0B0B' : theme === 'sepia' ? '#F3ECE0' : '#F4F4F0';

  if (isH5Env()) {
    if (typeof document !== 'undefined') {
      document.documentElement.style.backgroundColor = bg;
      if (document.body) {
        document.body.style.backgroundColor = bg;
      }
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', bg);
      }
    }

    const win = getCapWindow();
    const statusBar = win?.Capacitor?.Plugins?.StatusBar;
    if (statusBar) {
      statusBar.setBackgroundColor?.({ color: bg }).catch(() => {});
      // Capacitor StatusBar: DARK means light icons on dark bar; LIGHT means dark icons on light bar
      statusBar.setStyle?.({ style: isDark ? 'DARK' : 'LIGHT' }).catch(() => {});
    }
    return;
  }

  try {
    Taro.setNavigationBarColor({
      frontColor: isDark ? '#ffffff' : '#000000',
      backgroundColor: bg,
      animation: {
        duration: 150,
        timingFunc: 'easeIn',
      },
    });
  } catch {
    // Ignore when unsupported
  }
}

let backButtonRegistered = false;
let lastBackPressAt = 0;

export function setupAndroidBackButton(): void {
  if (!isH5Env() || backButtonRegistered) return;
  const win = getCapWindow();
  const appPlugin = win?.Capacitor?.Plugins?.App;
  if (!appPlugin || typeof appPlugin.addListener !== 'function') return;

  backButtonRegistered = true;
  appPlugin.addListener('backButton', ({ canGoBack }) => {
    const hash = win?.location?.hash || '';
    const onLibraryHome =
      hash === '' || hash === '#/' || hash.includes('/pages/library/index');

    if (!onLibraryHome && canGoBack) {
      Taro.navigateBack().catch(() => {
        win?.history.back();
      });
      return;
    }

    const now = Date.now();
    if (now - lastBackPressAt < 2000) {
      appPlugin.exitApp?.();
    } else {
      lastBackPressAt = now;
      Taro.showToast({
        title: '再按一次退出深度解读',
        icon: 'none',
        duration: 1800,
      });
    }
  });
}

export async function shareTextCrossPlatform(
  title: string,
  text: string
): Promise<void> {
  const win = getCapWindow();
  const capShare = win?.Capacitor?.Plugins?.Share;

  if (capShare && typeof capShare.share === 'function') {
    try {
      await capShare.share({
        title,
        text,
        dialogTitle: '分享给好友',
      });
      return;
    } catch {
      // User cancelled or plugin failed; fall through only if non-cancel
      return;
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return;
    } catch {
      return;
    }
  }

  await Taro.setClipboardData({ data: `${title}\n${text}` });
  Taro.showToast({ title: '已复制分享文案', icon: 'none' });
}

export async function shareOrDownloadImageH5(
  dataUrl: string,
  filename: string,
  preferDownload = false
): Promise<void> {
  const win = getCapWindow();
  const base64Body = dataUrl.replace(/^data:image\/\w+;base64,/, '');

  const capFs = win?.Capacitor?.Plugins?.Filesystem;
  const capShare = win?.Capacitor?.Plugins?.Share;

  if (capFs && typeof capFs.writeFile === 'function') {
    try {
      const saved = await capFs.writeFile({
        path: filename,
        data: base64Body,
        directory: 'CACHE',
      });

      if (capShare && typeof capShare.share === 'function') {
        await capShare.share({
          title: '深度解读 · 金句卡片',
          files: [saved.uri],
          dialogTitle: preferDownload ? '保存或转发卡片' : '转发金句卡片',
        });
        return;
      }
    } catch {
      // Fallback below
    }
  }

  if (typeof document !== 'undefined') {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    Taro.showToast({ title: '卡片图片已导出', icon: 'success' });
  }
}
