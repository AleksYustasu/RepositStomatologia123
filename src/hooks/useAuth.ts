import { useCallback, useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useBiometrics } from './useBiometrics';
import AppStorage from '@/utils/storage';
import TokenManager from '@/utils/token';
import { Config } from '@/constants/config';
import type { SupportedLanguage, RegisterData } from '@/types/user';

export function useAuth() {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    language,
    biometricEnabled,
    login,
    register,
    logout,
    refreshSession,
    setLanguage,
    setBiometricEnabled,
    clearError,
    initialize,
  } = useAuthStore();

  const { authenticate: biometricAuthenticate, isAvailable: biometricAvailable } = useBiometrics();
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      initialize();
    }
  }, [initialize]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      return;
    }

    function scheduleRefresh(): void {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }

      const expiry = TokenManager.shouldRefreshToken();
      if (expiry) {
        refreshSession();
        return;
      }

      const expiryTime = AppStorage.getTokenExpiry() || 0;

      const now = Date.now();
      const thresholdMs = Config.TOKEN_REFRESH_THRESHOLD * 1000;
      const refreshAt = expiryTime - thresholdMs;
      const delay = Math.max(refreshAt - now, 10000);

      refreshTimerRef.current = setTimeout(() => {
        refreshSession();
      }, delay);
    }

    scheduleRefresh();

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [isAuthenticated, token, refreshSession]);

  const loginWithBiometrics = useCallback(async (): Promise<boolean> => {
    if (!biometricEnabled || !biometricAvailable) {
      return false;
    }

    const success = await biometricAuthenticate('Authenticate to access your account');
    if (!success) {
      return false;
    }

    if (TokenManager.hasValidTokens()) {
      if (TokenManager.shouldRefreshToken()) {
        await refreshSession();
      }
      return true;
    }

    return false;
  }, [biometricEnabled, biometricAvailable, biometricAuthenticate, refreshSession]);

  const loginWithOtp = useCallback(
    async (phone: string, otp: string): Promise<void> => {
      await login(phone, otp);
    },
    [login],
  );

  const registerUser = useCallback(
    async (data: RegisterData): Promise<void> => {
      await register(data);
    },
    [register],
  );

  const logoutUser = useCallback(async (): Promise<void> => {
    await logout();
  }, [logout]);

  const changeLanguage = useCallback(
    async (lang: SupportedLanguage): Promise<void> => {
      await setLanguage(lang);
    },
    [setLanguage],
  );

  const toggleBiometrics = useCallback(
    (enabled: boolean): void => {
      setBiometricEnabled(enabled);
    },
    [setBiometricEnabled],
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    language,
    biometricEnabled,
    biometricAvailable,
    loginWithOtp,
    loginWithBiometrics,
    registerUser,
    logoutUser,
    refreshSession,
    changeLanguage,
    toggleBiometrics,
    clearError,
  };
}

export default useAuth;
