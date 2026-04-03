import { Platform } from 'react-native';

// Web fallback using localStorage
class WebStorage {
  getString(key: string): string | undefined {
    try { return localStorage.getItem(key) ?? undefined; } catch { return undefined; }
  }
  set(key: string, value: string | number | boolean): void {
    try { localStorage.setItem(key, String(value)); } catch {}
  }
  getNumber(key: string): number | undefined {
    const v = this.getString(key);
    return v !== undefined ? Number(v) : undefined;
  }
  getBoolean(key: string): boolean | undefined {
    const v = this.getString(key);
    return v !== undefined ? v === 'true' : undefined;
  }
  delete(key: string): void {
    try { localStorage.removeItem(key); } catch {}
  }
  clearAll(): void {
    try { localStorage.clear(); } catch {}
  }
  contains(key: string): boolean {
    try { return localStorage.getItem(key) !== null; } catch { return false; }
  }
}

let storage: any;

if (Platform.OS === 'web') {
  storage = new WebStorage();
} else {
  const { MMKV } = require('react-native-mmkv');
  storage = new MMKV({ id: 'dental-clinic-storage' });
}

const StorageKeys = {
  ACCESS_TOKEN: 'auth.accessToken',
  REFRESH_TOKEN: 'auth.refreshToken',
  TOKEN_EXPIRY: 'auth.tokenExpiry',
  USER: 'auth.user',
  LANGUAGE: 'settings.language',
  BIOMETRIC_ENABLED: 'settings.biometricEnabled',
  ONBOARDING_COMPLETED: 'settings.onboardingCompleted',
  NOTIFICATION_TOKEN: 'notifications.pushToken',
  LAST_NOTIFICATION_CHECK: 'notifications.lastCheck',
} as const;

export const AppStorage = {
  getString(key: string): string | undefined {
    return storage.getString(key);
  },
  setString(key: string, value: string): void {
    storage.set(key, value);
  },
  getNumber(key: string): number | undefined {
    return storage.getNumber(key);
  },
  setNumber(key: string, value: number): void {
    storage.set(key, value);
  },
  getBoolean(key: string): boolean | undefined {
    return storage.getBoolean(key);
  },
  setBoolean(key: string, value: boolean): void {
    storage.set(key, value);
  },
  getObject<T>(key: string): T | undefined {
    const json = storage.getString(key);
    if (!json) return undefined;
    try { return JSON.parse(json) as T; } catch { return undefined; }
  },
  setObject<T>(key: string, value: T): void {
    storage.set(key, JSON.stringify(value));
  },
  delete(key: string): void {
    storage.delete(key);
  },
  clearAll(): void {
    storage.clearAll();
  },
  contains(key: string): boolean {
    return storage.contains(key);
  },
  getAccessToken(): string | undefined {
    return storage.getString(StorageKeys.ACCESS_TOKEN);
  },
  setAccessToken(token: string): void {
    storage.set(StorageKeys.ACCESS_TOKEN, token);
  },
  getRefreshToken(): string | undefined {
    return storage.getString(StorageKeys.REFRESH_TOKEN);
  },
  setRefreshToken(token: string): void {
    storage.set(StorageKeys.REFRESH_TOKEN, token);
  },
  getTokenExpiry(): number | undefined {
    return storage.getNumber(StorageKeys.TOKEN_EXPIRY);
  },
  setTokenExpiry(expiry: number): void {
    storage.set(StorageKeys.TOKEN_EXPIRY, expiry);
  },
  getUser<T>(): T | undefined {
    return AppStorage.getObject<T>(StorageKeys.USER);
  },
  setUser<T>(user: T): void {
    AppStorage.setObject(StorageKeys.USER, user);
  },
  removeUser(): void {
    storage.delete(StorageKeys.USER);
  },
  getLanguage(): string | undefined {
    return storage.getString(StorageKeys.LANGUAGE);
  },
  setLanguage(lang: string): void {
    storage.set(StorageKeys.LANGUAGE, lang);
  },
  isBiometricEnabled(): boolean {
    return storage.getBoolean(StorageKeys.BIOMETRIC_ENABLED) ?? false;
  },
  setBiometricEnabled(enabled: boolean): void {
    storage.set(StorageKeys.BIOMETRIC_ENABLED, enabled);
  },
  isOnboardingCompleted(): boolean {
    return storage.getBoolean(StorageKeys.ONBOARDING_COMPLETED) ?? false;
  },
  setOnboardingCompleted(completed: boolean): void {
    storage.set(StorageKeys.ONBOARDING_COMPLETED, completed);
  },
  clearAuth(): void {
    storage.delete(StorageKeys.ACCESS_TOKEN);
    storage.delete(StorageKeys.REFRESH_TOKEN);
    storage.delete(StorageKeys.TOKEN_EXPIRY);
    storage.delete(StorageKeys.USER);
  },
};

export { StorageKeys };
export default AppStorage;
