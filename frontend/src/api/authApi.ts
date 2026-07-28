import axiosInstance from './axiosInstance';
import type { ApiResponse, LoginRequest, LoginResponse, OperatorProfile } from '../types';

/**
 * Authentication API client.
 * These calls use the shared axiosInstance but the auth endpoints
 * are public — no Bearer token is attached by the request interceptor
 * when no token exists yet.
 */
export const authApi = {
  login: (data: LoginRequest) =>
    axiosInstance.post<ApiResponse<LoginResponse>>('/v1/auth/login', data),

  refresh: (refreshToken: string) =>
    axiosInstance.post<ApiResponse<LoginResponse>>('/v1/auth/refresh', { refreshToken }),

  logout: () =>
    axiosInstance.post<ApiResponse<void>>('/v1/auth/logout'),

  getProfile: () =>
    axiosInstance.get<ApiResponse<OperatorProfile>>('/v1/auth/me'),
};
