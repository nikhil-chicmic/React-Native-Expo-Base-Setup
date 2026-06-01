import { useAppStore } from '@/store/useAppStore';
import { useToastStore } from '@/store/useToastStore';
import { ENV } from '@/config/env';

// ============================================================================
// Configuration & Instantiation
// ============================================================================

const BASE_URL = ENV.EXPO_PUBLIC_API_URL;
const DEFAULT_TIMEOUT_MS = 15000; // 15 seconds default timeout

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
  params?: Record<string, string | number | boolean | undefined>;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Headers;
}

// ============================================================================
// Uniform API Errors
// ============================================================================

export class ApiError extends Error {
  status: number;
  data?: any;
  code?: string;

  constructor(message: string, status: number, data?: any, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    this.code = code;

    // Ensure modern inheritance works correctly in ES5/ES6 runtimes
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

// ============================================================================
// Helper Utilities
// ============================================================================

/**
 * Builds a query string safely with correct URI encoding.
 */
function buildQueryString(params?: Record<string, string | number | boolean | undefined>): string {
  if (!params) return '';

  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

// ============================================================================
// Request Queuing & Refresh State
// ============================================================================

interface QueueItem {
  resolve: (token: string) => void;
  reject: (error: any) => void;
}

let isRefreshing = false;
let failedQueue: QueueItem[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

/**
 * Programmatically triggers the auth token refresh endpoint and returns the new accessToken.
 */
async function refreshAuthToken(): Promise<string> {
  const { refreshToken } = useAppStore.getState();

  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const headers = new Headers();
  headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');

  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    throw new Error(`Token refresh failed with status ${response.status}`);
  }

  const responseData = await response.json();
  const newAccessToken =
    responseData?.accessToken || responseData?.token || responseData?.data?.accessToken;
  const newRefreshToken = responseData?.refreshToken || responseData?.data?.refreshToken;

  if (!newAccessToken) {
    throw new Error('Access token missing from refresh response');
  }

  // Update token synchronously in store and persisted C++ MMKV storage
  const store = useAppStore.getState();
  store.setAuthToken(newAccessToken);
  if (newRefreshToken) {
    useAppStore.setState({ refreshToken: newRefreshToken });
  }

  return newAccessToken;
}

// ============================================================================
// Core Fetch Request Wrapper
// ============================================================================

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, params, ...fetchOptions } = options;

  // Resolve path parameters and attach to endpoint URL
  const query = buildQueryString(params);
  const url = endpoint.startsWith('http')
    ? `${endpoint}${query}`
    : `${BASE_URL}${endpoint}${query}`;

  // Grab the auth token directly from the Zustand store
  const token = useAppStore.getState().authToken;

  // Set up standard headers
  const headers = new Headers(fetchOptions.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // Request timeout controller
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const finalConfig: RequestInit = {
    ...fetchOptions,
    headers,
    signal: controller.signal,
  };

  try {
    const response = await fetch(url, finalConfig);
    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type');
    let responseData: any;

    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // Is this a request to an authentication route?
    const isAuthRoute =
      endpoint.includes('/auth/login') ||
      endpoint.includes('/auth/refresh') ||
      endpoint.includes('/auth/signup');
    const hasCredentialsToRefresh =
      useAppStore.getState().isAuthenticated && useAppStore.getState().refreshToken;

    // Handle 401 Unauthorized errors with Token Refresh & Request Queuing Interceptor
    if (response.status === 401 && !isAuthRoute && hasCredentialsToRefresh) {
      if (isRefreshing) {
        // If a token refresh is already in progress, queue this request until refresh completes
        try {
          const newToken = await new Promise<string>((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          });

          // Re-clone request options with the new token
          const retriedHeaders = new Headers(fetchOptions.headers);
          if (!retriedHeaders.has('Content-Type')) {
            retriedHeaders.set('Content-Type', 'application/json');
          }
          if (!retriedHeaders.has('Accept')) {
            retriedHeaders.set('Accept', 'application/json');
          }
          retriedHeaders.set('Authorization', `Bearer ${newToken}`);

          return await request<T>(endpoint, { ...options, headers: retriedHeaders });
        } catch (err) {
          throw err;
        }
      }

      isRefreshing = true;

      try {
        const newToken = await refreshAuthToken();
        processQueue(null, newToken);
        isRefreshing = false;

        // Retry original request with the new token
        const retriedHeaders = new Headers(fetchOptions.headers);
        retriedHeaders.set('Authorization', `Bearer ${newToken}`);
        return await request<T>(endpoint, { ...options, headers: retriedHeaders });
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        isRefreshing = false;

        // Force user logout and clear expired session credentials
        useAppStore.getState().logout();

        // Push descriptive session expired Toast notification to guide the user
        const { showToast } = useToastStore.getState();
        showToast({
          type: 'important',
          title: 'Session Expired',
          description: 'Your secure authentication session has expired. Please sign in again.',
        });

        throw new ApiError(
          'Your session has expired. Please sign in again.',
          401,
          null,
          'SESSION_EXPIRED',
        );
      }
    }

    if (!response.ok) {
      // Decode typical backend error responses (e.g. { message, code } formats)
      const errorMsg =
        responseData?.message ||
        responseData?.error ||
        `Request failed with status ${response.status}`;
      const errorCode = responseData?.code || responseData?.status_code;

      throw new ApiError(errorMsg, response.status, responseData, errorCode);
    }

    return {
      data: responseData as T,
      status: response.status,
      headers: response.headers,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error instanceof ApiError) {
      throw error;
    }

    // Capture explicit Abort errors
    if (error.name === 'AbortError') {
      throw new ApiError(`Request timed out after ${timeoutMs}ms`, 408, null, 'TIMEOUT');
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'A network connection issue occurred',
      500,
      null,
      'NETWORK_FAILURE',
    );
  }
}

// ============================================================================
// Public API Methods
// ============================================================================

export const api = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: any, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  put: <T>(endpoint: string, body?: any, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: <T>(endpoint: string, body?: any, options?: RequestOptions) =>
    request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(endpoint: string, options?: RequestOptions) =>
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
