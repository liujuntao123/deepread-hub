export interface NativeHttpRequestOptions {
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  data?: unknown;
  connectTimeout?: number;
  readTimeout?: number;
}

export interface NativeHttpResponse<T = unknown> {
  status: number;
  data: T;
  headers: Record<string, string>;
}

interface CapacitorHttpWindow extends Window {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      CapacitorHttp?: {
        request?: (opts: {
          url: string;
          method?: string;
          headers?: Record<string, string>;
          data?: unknown;
          connectTimeout?: number;
          readTimeout?: number;
          responseType?: 'json' | 'text';
        }) => Promise<{
          status: number;
          data: unknown;
          headers: Record<string, string>;
        }>;
      };
    };
  };
}

export function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as CapacitorHttpWindow).Capacitor;
  return Boolean(
    cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()
  );
}

/**
 * Performs an HTTP JSON request using Capacitor's native Android HTTP stack when inside APK
 * (completely bypassing WebView CORS restrictions for Feishu Open API), with a standard
 * fetch() fallback in browser/test environments.
 */
export async function nativeHttpJson<T = unknown>(
  options: NativeHttpRequestOptions
): Promise<NativeHttpResponse<T>> {
  const capHttp =
    typeof window !== 'undefined'
      ? (window as CapacitorHttpWindow).Capacitor?.Plugins?.CapacitorHttp
      : undefined;
  const method = options.method || 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.data !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (capHttp && typeof capHttp.request === 'function' && isCapacitorNative()) {
    const res = await capHttp.request({
      url: options.url,
      method,
      headers,
      data: options.data,
      connectTimeout: options.connectTimeout ?? 12000,
      readTimeout: options.readTimeout ?? 20000,
      responseType: 'json',
    });
    let parsed: unknown = res.data;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        // Keep raw string
      }
    }
    return {
      status: res.status,
      data: parsed as T,
      headers: res.headers || {},
    };
  }

  const response = await fetch(options.url, {
    method,
    headers,
    body: options.data !== undefined ? JSON.stringify(options.data) : undefined,
  });
  const text = await response.text();
  let parsed: unknown = text;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    // Keep raw text
  }
  const respHeaders: Record<string, string> = {};
  response.headers.forEach((v, k) => {
    respHeaders[k] = v;
  });
  return {
    status: response.status,
    data: parsed as T,
    headers: respHeaders,
  };
}
