import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  PagedResponse,
  RechargeRequest,
  TransactionResponse,
} from '../types';

const BASE = '/v1/transactions';

/**
 * Transaction API client.
 */
export const transactionApi = {
  recharge: (data: RechargeRequest, operatorId: string) =>
    axiosInstance.post<ApiResponse<TransactionResponse>>(`${BASE}/recharge`, data, {
      headers: { 'X-Operator-Id': operatorId },
    }),

  getById: (id: string) =>
    axiosInstance.get<ApiResponse<TransactionResponse>>(`${BASE}/${id}`),

  getByReference: (referenceNumber: string) =>
    axiosInstance.get<ApiResponse<TransactionResponse>>(`${BASE}/reference/${referenceNumber}`),

  getByCard: (smartCardId: string, params: { page?: number; size?: number }) =>
    axiosInstance.get<ApiResponse<PagedResponse<TransactionResponse>>>(
      `${BASE}/card/${smartCardId}`,
      { params },
    ),

  getByDateRange: (from: string, to: string, params: { page?: number; size?: number }) =>
    axiosInstance.get<ApiResponse<PagedResponse<TransactionResponse>>>(`${BASE}/date-range`, {
      params: { from, to, ...params },
    }),
};
