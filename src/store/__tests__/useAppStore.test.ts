import { useAppStore } from '../useAppStore';

describe('useAppStore', () => {
  beforeEach(() => {
    // Reset state before each test
    useAppStore.setState({
      user: null,
      authToken: null,
      refreshToken: null,
      isAuthenticated: false,
      themePreference: 'system',
      isInitialized: false,
      isNetworkConnected: true,
    });
  });

  it('should initialize with default states', () => {
    const state = useAppStore.getState();
    expect(state.user).toBeNull();
    expect(state.authToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBeFalsy();
    expect(state.themePreference).toBe('system');
    expect(state.isInitialized).toBeFalsy();
    expect(state.isNetworkConnected).toBeTruthy();
  });

  it('should handle login and logout successfully', () => {
    const mockUser = {
      id: 'usr_123',
      email: 'test@example.com',
      firstName: 'John',
      lastName: 'Doe',
    };
    const mockToken = 'mock_jwt_token';

    // Perform Login
    useAppStore.getState().login(mockUser, mockToken);

    let state = useAppStore.getState();
    expect(state.isAuthenticated).toBeTruthy();
    expect(state.user).toEqual(mockUser);
    expect(state.authToken).toBe(mockToken);

    // Perform Logout
    useAppStore.getState().logout();

    state = useAppStore.getState();
    expect(state.isAuthenticated).toBeFalsy();
    expect(state.user).toBeNull();
    expect(state.authToken).toBeNull();
  });

  it('should support updating user details', () => {
    const mockUser = {
      id: 'usr_123',
      email: 'test@example.com',
      firstName: 'John',
    };
    useAppStore.getState().login(mockUser, 'token');

    // Perform partial update
    useAppStore.getState().updateUser({ firstName: 'Johnny', lastName: 'Appleseed' });

    const state = useAppStore.getState();
    expect(state.user).toEqual({
      id: 'usr_123',
      email: 'test@example.com',
      firstName: 'Johnny',
      lastName: 'Appleseed',
    });
  });

  it('should toggle theme preferences correctly', () => {
    expect(useAppStore.getState().themePreference).toBe('system');

    useAppStore.getState().setThemePreference('dark');
    expect(useAppStore.getState().themePreference).toBe('dark');

    useAppStore.getState().setThemePreference('light');
    expect(useAppStore.getState().themePreference).toBe('light');
  });

  it('should toggle network and initialization status', () => {
    useAppStore.getState().setInitialized(true);
    expect(useAppStore.getState().isInitialized).toBeTruthy();

    useAppStore.getState().setNetworkConnected(false);
    expect(useAppStore.getState().isNetworkConnected).toBeFalsy();
  });
});
