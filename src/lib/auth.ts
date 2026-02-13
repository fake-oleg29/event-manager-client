import Cookies from 'js-cookie';
import { apiClient } from './axios';
import { AuthResponse, LoginCredentials, RegisterCredentials, User } from '@/types/auth.type';

const TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const COOKIE_OPTIONS = {
  expires: 7,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
};

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      '/auth/login',
      credentials
    );

    if (typeof window !== 'undefined') {
      Cookies.set(TOKEN_KEY, response.data.accessToken, COOKIE_OPTIONS);
      Cookies.set(REFRESH_TOKEN_KEY, response.data.refreshToken, COOKIE_OPTIONS);
    }

    return response.data;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(
      '/auth/register',
      credentials
    );

    if (typeof window !== 'undefined') {
      Cookies.set(TOKEN_KEY, response.data.accessToken, COOKIE_OPTIONS);
      Cookies.set(REFRESH_TOKEN_KEY, response.data.refreshToken, COOKIE_OPTIONS);
    }

    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      if (typeof window !== 'undefined') {
        Cookies.remove(TOKEN_KEY, { path: '/' });
        Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
        window.location.href = '/login';
      }
    }
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<User>('/auth/profile');
    return response.data;
  },

  getToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }
    return Cookies.get(TOKEN_KEY) || null;
  },

  isAuthenticated(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const token = Cookies.get(TOKEN_KEY);
    if (!token) {
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = payload.exp * 1000 < Date.now();
      return !isExpired;
    } catch {
      return false;
    }
  },

  clearTokens(): void {
    if (typeof window !== 'undefined') {
      Cookies.remove(TOKEN_KEY, { path: '/' });
      Cookies.remove(REFRESH_TOKEN_KEY, { path: '/' });
    }
  },
};
