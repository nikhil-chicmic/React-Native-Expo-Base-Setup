// Mock react-native-mmkv for Jest environments
jest.mock('react-native-mmkv', () => {
  const store = new Map();
  const mockInstance = {
    set: (key, value) => {
      store.set(key, String(value));
    },
    getString: (key) => {
      return store.get(key) || undefined;
    },
    delete: (key) => {
      store.delete(key);
    },
    remove: (key) => {
      store.delete(key);
    },
    clearAll: () => {
      store.clear();
    },
  };
  return {
    MMKV: jest.fn().mockImplementation(() => mockInstance),
    createMMKV: jest.fn().mockReturnValue(mockInstance),
  };
});
