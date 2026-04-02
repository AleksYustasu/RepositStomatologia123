import AppStorage from './storage';
import { Config } from '@/constants/config';

interface JwtPayload {
  sub: string;
  iat: number;
  exp: number;
  role?: string;
  [key: string]: unknown;
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padding = base64.length % 4;
  if (padding) {
    base64 += '='.repeat(4 - padding);
  }
  try {
    return atob(base64);
  } catch {
    return '';
  }
}

export const TokenManager = {
  saveTokens(accessToken: string, refreshToken: string, expiresIn: number): void {
    const expiryTimestamp = Date.now() + expiresIn * 1000;
    AppStorage.setAccessToken(accessToken);
    AppStorage.setRefreshToken(refreshToken);
    AppStorage.setTokenExpiry(expiryTimestamp);
  },

  getAccessToken(): string | undefined {
    return AppStorage.getAccessToken();
  },

  getRefreshToken(): string | undefined {
    return AppStorage.getRefreshToken();
  },

  decodeToken(token: string): JwtPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = base64UrlDecode(parts[1]);
      return JSON.parse(payload) as JwtPayload;
    } catch {
      return null;
    }
  },

  isTokenExpired(token?: string): boolean {
    if (!token) {
      const expiry = AppStorage.getTokenExpiry();
      if (!expiry) return true;
      return Date.now() >= expiry;
    }

    const decoded = TokenManager.decodeToken(token);
    if (!decoded || !decoded.exp) return true;
    return Date.now() >= decoded.exp * 1000;
  },

  shouldRefreshToken(): boolean {
    const expiry = AppStorage.getTokenExpiry();
    if (!expiry) return true;
    const thresholdMs = Config.TOKEN_REFRESH_THRESHOLD * 1000;
    return Date.now() >= expiry - thresholdMs;
  },

  getUserIdFromToken(): string | null {
    const token = AppStorage.getAccessToken();
    if (!token) return null;
    const decoded = TokenManager.decodeToken(token);
    return decoded?.sub ?? null;
  },

  clearTokens(): void {
    AppStorage.clearAuth();
  },

  hasValidTokens(): boolean {
    const accessToken = AppStorage.getAccessToken();
    const refreshToken = AppStorage.getRefreshToken();
    if (!accessToken || !refreshToken) return false;
    return !TokenManager.isTokenExpired(refreshToken);
  },

  getAuthorizationHeader(): string | null {
    const token = AppStorage.getAccessToken();
    if (!token) return null;
    return `Bearer ${token}`;
  },
};

export default TokenManager;
