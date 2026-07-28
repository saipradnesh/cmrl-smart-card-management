import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  CardReadResponse,
  CardReplacementRequest,
  CardReplacementResponse,
  PagedResponse,
  ReplacementHistoryItem,
} from '../types';

const BASE = '/v1/cards';

/**
 * Card Replacement API client.
 */
export const replacementApi = {
  /**
   * POST /v1/cards/read-new
   * Simulates reading a blank replacement card on the NFC reader.
   * Returns a unique new card reference number.
   */
  readNewCard: () =>
    axiosInstance.post<ApiResponse<CardReadResponse>>(`${BASE}/read-new`),

  /**
   * POST /v1/cards/replacement
   * Replaces an old card with a new one, transferring balance atomically.
   */
  replaceCard: (data: CardReplacementRequest) =>
    axiosInstance.post<ApiResponse<CardReplacementResponse>>(
      `${BASE}/replacement`,
      data,
    ),

  /**
   * GET /v1/cards/{cardNumber}/replacement-history
   * Returns paginated replacement history for a card.
   */
  getHistory: (cardNumber: string, page = 0, size = 10) =>
    axiosInstance.get<ApiResponse<PagedResponse<ReplacementHistoryItem>>>(
      `${BASE}/${cardNumber}/replacement-history`,
      { params: { page, size } },
    ),
};
