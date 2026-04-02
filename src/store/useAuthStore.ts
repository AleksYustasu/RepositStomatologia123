import { create } from 'zustand';
import type { User, SupportedLanguage, RegisterData } from '@/types/user';
import AppStorage from '@/utils/storage';
import TokenManager from '@/utils/token';
import AuthService from '@/services/auth.service';
import { changeLanguage } from '@/i18n';
import { Config } from '@/constants/config';

interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  language: SupportedLanguage;
  biometricEnabled: boolean;
}

interface AuthActions {
  login: (phone: string, otp: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setLanguage: (lang: SupportedLanguage) => Promise<void>;
  setBiometricEnabled: (enabled: boolean) => void;
  clearError: () => void;
  initialize: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  token: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  language: (AppStorage.getLanguage() as SupportedLanguage) || Config.DEFAULT_LANGUAGE,
  biometricEnabled: AppStorage.isBiometricEnabled(),

  initialize: () => {
    const accessToken = AppStorage.getAccessToken();
    const storedRefreshToken = AppStorage.getRefreshToken();
    const savedUser = AppStorage.getUser<User>();
    const savedLanguage = AppStorage.getLanguage() as SupportedLanguage | undefined;

    if (accessToken && storedRefreshToken && !TokenManager.isTokenExpired()) {
      set({
        user: savedUser || null,
        token: accessToken,
        refreshToken: storedRefreshToken,
        isAuthenticated: true,
        language: savedLanguage || Config.DEFAULT_LANGUAGE,
        biometricEnabled: AppStorage.isBiometricEnabled(),
      });
    } else if (storedRefreshToken && !TokenManager.isTokenExpired(storedRefreshToken)) {
      get().refreshSession();
    } else {
      TokenManager.clearTokens();
      set({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        language: savedLanguage || Config.DEFAULT_LANGUAGE,
        biometricEnabled: AppStorage.isBiometricEnabled(),
      });
    }
  },

  login: async (phone: string, otp: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await AuthService.verifyOtp(phone, otp);
      const { user, tokens } = response;

      TokenManager.saveTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresIn);
      AppStorage.setUser(user);

      set({
        user,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  register: async (data: RegisterData) => {
    set({ isLoading: true, error: null });

    try {
      const response = await AuthService.register(data);
      const { user, tokens } = response;

      TokenManager.saveTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresIn);
      AppStorage.setUser(user);

      if (data.language) {
        await changeLanguage(data.language);
      }

      set({
        user,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        language: data.language || get().language,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });

    try {
      await AuthService.logout();
    } catch {
      // Proceed with local logout even if server call fails
    } finally {
      TokenManager.clearTokens();
      AppStorage.removeUser();
      set({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  refreshSession: async () => {
    const currentRefreshToken = get().refreshToken || AppStorage.getRefreshToken();
    if (!currentRefreshToken) {
      set({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      });
      return;
    }

    try {
      const tokens = await AuthService.refreshToken(currentRefreshToken);
      TokenManager.saveTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresIn);

      const user = await AuthService.getProfile();
      AppStorage.setUser(user);

      set({
        user,
        token: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isAuthenticated: true,
      });
    } catch {
      TokenManager.clearTokens();
      AppStorage.removeUser();
      set({
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    }
  },

  setLanguage: async (lang: SupportedLanguage) => {
    await changeLanguage(lang);
    set({ language: lang });

    const { user, isAuthenticated } = get();
    if (isAuthenticated && user) {
      try {
        await AuthService.updateProfile({ language: lang });
        set({ user: { ...user, language: lang } });
        AppStorage.setUser({ ...user, language: lang });
      } catch {
        // Language saved locally even if server update fails
      }
    }
  },

  setBiometricEnabled: (enabled: boolean) => {
    AppStorage.setBiometricEnabled(enabled);
    set({ biometricEnabled: enabled });

    const { user } = get();
    if (user) {
      const updatedUser = { ...user, biometricEnabled: enabled };
      set({ user: updatedUser });
      AppStorage.setUser(updatedUser);
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useAuthStore;
