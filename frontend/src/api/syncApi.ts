import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  BalanceSyncInfoResponse,
  BalanceSyncResponse,
  PagedResponse,
  SyncHistoryItem,
} from '../types';

const BASE = '/v1/sync';

export const syncApi = {
  getCardInfo: (cardNumber: string) =>
    axiosInstance.get<ApiResponse<BalanceSyncInfoResponse>>(`${BASE}/card-info`, {
      params: { cardNumber },
    }),

  executeSync: (cardNumber: string) =>
    axiosInstance.post<ApiResponse<BalanceSyncResponse>>(`${BASE}/execute`, { cardNumber }),

  getHistory: (cardNumber: string, page = 0, size = 10) =>
    axiosInstance.get<ApiResponse<PagedResponse<SyncHistoryItem>>>(
      `${BASE}/history/${cardNumber}`,
      { params: { page, size } },
    ),
};
