import api from './api';
import type {
  User,
  AuthTokens,
  OtpRequest,
  OtpVerification,
  RegisterData,
  LoginResponse,
  UserUpdateData,
} from '@/types/user';

export interface OtpRequestResponse {
  success: boolean;
  expiresIn: number;
  retryAfter: number;
}

export interface LoginCredentials {
  phone: string;
  password: string;
}

export interface TwoFactorSetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export const AuthService = {
  async requestOtp(phone: string): Promise<OtpRequestResponse> {
    const payload: OtpRequest = { phone };
    const response = await api.post<OtpRequestResponse>('/auth/otp/request', payload);
    return response.data;
  },

  async verifyOtp(phone: string, code: string): Promise<LoginResponse> {
    const payload: OtpVerification = { phone, code };
    const response = await api.post<LoginResponse>('/auth/otp/verify', payload);
    return response.data;
  },

  async register(data: RegisterData): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>('/auth/register', data);
    return response.data;
  },

  async login(phone: string, password: string): Promise<LoginResponse> {
    const payload: LoginCredentials = { phone, password };
    const response = await api.post<LoginResponse>('/auth/login', payload);
    return response.data;
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const response = await api.post<AuthTokens>('/auth/refresh', { refreshToken });
    return response.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },

  async logoutAllDevices(): Promise<void> {
    await api.post('/auth/logout-all');
  },

  async enable2FA(): Promise<TwoFactorSetupResponse> {
    const response = await api.post<TwoFactorSetupResponse>('/auth/2fa/enable');
    return response.data;
  },

  async getProfile(): Promise<User> {
    const response = await api.get<User>('/auth/profile');
    return response.data;
  },

  async updateProfile(data: UserUpdateData): Promise<User> {
    const response = await api.put<User>('/auth/profile', data);
    return response.data;
  },
};

export default AuthService;
