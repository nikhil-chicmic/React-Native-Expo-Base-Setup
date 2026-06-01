import { api, ApiError } from '../api';
import { useAppStore } from '@/store/useAppStore';
import { useToastStore } from '@/store/useToastStore';

describe('API Service Client', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    useAppStore.setState({
      user: null,
      authToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
    // Define a basic mock for global fetch
    global.fetch = jest.fn();
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  it('should make successful GET requests', async () => {
    const mockData = { id: 1, title: 'Test Post' };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => mockData,
    });

    const response = await api.get('/posts/1');

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/posts/1'),
      expect.objectContaining({
        method: 'GET',
        headers: expect.any(Headers),
      }),
    );
    expect(response.data).toEqual(mockData);
    expect(response.status).toBe(200);
  });

  it('should automatically inject Bearer Authorization header if token exists in store', async () => {
    const mockToken = 'jwt_test_token_123';
    useAppStore.setState({ authToken: mockToken });

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ success: true }),
    });

    await api.get('/secure-profile');

    const fetchCallArgs = (global.fetch as jest.Mock).mock.calls[0];
    const requestConfig = fetchCallArgs[1] as RequestInit;
    const headers = requestConfig.headers as Headers;

    expect(headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
  });

  it('should handle and format failed HTTP responses into ApiError', async () => {
    const errorBody = { message: 'Invalid credentials', code: 'UNAUTHORIZED' };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => errorBody,
    });

    try {
      await api.get('/invalid-endpoint');
    } catch (error: any) {
      expect(error).toBeInstanceOf(ApiError);
      expect(error.status).toBe(401);
      expect(error.message).toBe('Invalid credentials');
      expect(error.code).toBe('UNAUTHORIZED');
      expect(error.data).toEqual(errorBody);
    }
  });

  it('should support POST requests with JSON payload', async () => {
    const postPayload = { title: 'New Post', body: 'Hello World' };
    const responseData = { id: 101, ...postPayload };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 201,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => responseData,
    });

    const response = await api.post('/posts', postPayload);

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/posts'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify(postPayload),
      }),
    );
    expect(response.data).toEqual(responseData);
    expect(response.status).toBe(201);
  });

  it('should automatically refresh access token and retry failed requests on 401 when authenticated', async () => {
    useAppStore.setState({
      isAuthenticated: true,
      authToken: 'old_access_token',
      refreshToken: 'valid_refresh_token',
    });

    const expectedData = { secret: 'top_secret_data' };

    // 1. Initial request fails with 401
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Token has expired' }),
    });

    // 2. Token refresh request succeeds with new tokens
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        accessToken: 'new_access_token',
        refreshToken: 'new_refresh_token_rotated',
      }),
    });

    // 3. Retry request succeeds with 200
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => expectedData,
    });

    const response = await api.get('/secure/info');

    // Assert three fetches were made: original (401), refresh (200), retry (200)
    expect(global.fetch).toHaveBeenCalledTimes(3);

    // Verify token refreshed inside the Zustand store
    expect(useAppStore.getState().authToken).toBe('new_access_token');
    expect(useAppStore.getState().refreshToken).toBe('new_refresh_token_rotated');
    expect(response.data).toEqual(expectedData);
  });

  it('should handle token refresh failure by performing global logout, toast, and rejecting original request', async () => {
    useAppStore.setState({
      isAuthenticated: true,
      authToken: 'old_access_token',
      refreshToken: 'broken_refresh_token',
    });

    const toastSpy = jest.spyOn(useToastStore.getState(), 'showToast');

    // 1. Initial request fails with 401
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Token has expired' }),
    });

    // 2. Token refresh request fails with 400 Bad Request
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Refresh token invalid' }),
    });

    try {
      await api.get('/secure/data');
      fail('Expected request to throw ApiError');
    } catch (error: any) {
      expect(error).toBeInstanceOf(ApiError);
      expect(error.status).toBe(401);
      expect(error.code).toBe('SESSION_EXPIRED');

      // Verify that user state has been cleaned up and logged out
      expect(useAppStore.getState().isAuthenticated).toBe(false);
      expect(useAppStore.getState().authToken).toBeNull();
      expect(useAppStore.getState().refreshToken).toBeNull();

      // Verify global Toast alert was presented
      expect(toastSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'important',
          title: 'Session Expired',
        }),
      );
    }
  });

  it('should queue concurrent 401 requests and retry all of them after successful token refresh', async () => {
    useAppStore.setState({
      isAuthenticated: true,
      authToken: 'expired_token',
      refreshToken: 'workable_refresh_token',
    });

    // Request 1: GET /profile -> fails with 401 -> starts refresh
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Expired' }),
    });

    // Request 2: GET /settings -> fails with 401 -> joins queue
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'Expired' }),
    });

    // Refresh fetch call -> succeeds with 200
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ accessToken: 'brand_new_token' }),
    });

    // Request 1 retry -> succeeds with 200
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ profile: 'User Info' }),
    });

    // Request 2 retry -> succeeds with 200
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ settings: 'User Settings' }),
    });

    // Fire both requests concurrently
    const [res1, res2] = await Promise.all([api.get('/profile'), api.get('/settings')]);

    expect(res1.data).toEqual({ profile: 'User Info' });
    expect(res2.data).toEqual({ settings: 'User Settings' });
    expect(useAppStore.getState().authToken).toBe('brand_new_token');

    // Total fetches made = 5 (2 failures, 1 refresh, 2 retries)
    expect(global.fetch).toHaveBeenCalledTimes(5);
  });
});
