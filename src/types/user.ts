export interface User {
  id: string;
  phone: string;
  email: string | null;
  firstName: string;
  lastName: string;
  middleName: string | null;
  avatarUrl: string | null;
  dateOfBirth: string | null;
  gender: 'male' | 'female' | 'other' | null;
  language: SupportedLanguage;
  biometricEnabled: boolean;
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SupportedLanguage = 'ru' | 'en' | 'zh-Hans' | 'zh-Hant' | 'ar';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface OtpRequest {
  phone: string;
}

export interface OtpVerification {
  phone: string;
  code: string;
}

export interface RegisterData {
  phone: string;
  otp: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  language?: SupportedLanguage;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface UserUpdateData {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  language?: SupportedLanguage;
  avatarUrl?: string;
  notificationsEnabled?: boolean;
}
