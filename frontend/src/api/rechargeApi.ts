import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  PagedResponse,
  RechargeHistoryItem,
  RechargeReceiptResponse,
  RechargeRequest,
  RechargeResponse,
} from '../types';

const BASE = '/v1/recharge';

/**
 * Recharge API client — stored-value top-up workflow.
 */
export const rechargeApi = {
  /**
   * POST /v1/recharge
   * Recharge a smart card. Creates Transaction, Payment, and Receipt atomically.
   */
  recharge: (data: RechargeRequest) =>
    axiosInstance.post<ApiResponse<RechargeResponse>>(BASE, data),

  /**
   * GET /v1/recharge/history/{cardNumber}
   * Returns paginated recharge history for a card.
   */
  getHistory: (cardNumber: string, page = 0, size = 10) =>
    axiosInstance.get<ApiResponse<PagedResponse<RechargeHistoryItem>>>(
      `${BASE}/history/${cardNumber}`,
      { params: { page, size } },
    ),

  /**
   * GET /v1/recharge/receipt/{receiptNumber}
   * Fetches full receipt for display or reprint.
   */
  getReceipt: (receiptNumber: string) =>
    axiosInstance.get<ApiResponse<RechargeReceiptResponse>>(
      `${BASE}/receipt/${receiptNumber}`,
    ),
};
