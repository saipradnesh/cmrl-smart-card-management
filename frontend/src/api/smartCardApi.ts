import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  PagedResponse,
  SmartCardRequest,
  SmartCardResponse,
} from '../types';

const BASE = '/v1/smart-cards';

/**
 * Smart Card API client — wraps all card-related endpoints.
 */
export const smartCardApi = {
  issueCard: (data: SmartCardRequest) =>
    axiosInstance.post<ApiResponse<SmartCardResponse>>(BASE, data),

  getById: (id: string) =>
    axiosInstance.get<ApiResponse<SmartCardResponse>>(`${BASE}/${id}`),

  getByCardNumber: (cardNumber: string) =>
    axiosInstance.get<ApiResponse<SmartCardResponse>>(`${BASE}/number/${cardNumber}`),

  listAll: (params: { page?: number; size?: number; sortBy?: string; direction?: string }) =>
    axiosInstance.get<ApiResponse<PagedResponse<SmartCardResponse>>>(BASE, { params }),

  updateCard: (id: string, data: SmartCardRequest) =>
    axiosInstance.put<ApiResponse<SmartCardResponse>>(`${BASE}/${id}`, data),

  updateStatus: (id: string, status: string) =>
    axiosInstance.patch<ApiResponse<SmartCardResponse>>(`${BASE}/${id}/status`, null, {
      params: { status },
    }),

  blockCard: (id: string, reason?: string) =>
    axiosInstance.patch<ApiResponse<void>>(`${BASE}/${id}/block`, null, {
      params: { reason },
    }),

  unblockCard: (id: string) =>
    axiosInstance.patch<ApiResponse<void>>(`${BASE}/${id}/unblock`),
};
