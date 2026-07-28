import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  AdjustmentRequest,
  AdjustmentResponse,
  CardAnalysisResponse,
  CardTransactionListResponse,
  CardAnalysisJourneyInfo,
  PagedResponse,
} from '../types';

const BASE = '/v1/cards';

/**
 * Card Analysis API client.
 */
export const analysisApi = {
  /** GET /v1/cards/{cardNumber}/analysis */
  getAnalysis: (cardNumber: string) =>
    axiosInstance.get<ApiResponse<CardAnalysisResponse>>(
      `${BASE}/${cardNumber}/analysis`,
    ),

  /** GET /v1/cards/{cardNumber}/transactions */
  getTransactions: (
    cardNumber: string,
    page = 0,
    size = 10,
    sortBy = 'transactionTime',
    direction: 'ASC' | 'DESC' = 'DESC',
  ) =>
    axiosInstance.get<ApiResponse<PagedResponse<CardTransactionListResponse>>>(
      `${BASE}/${cardNumber}/transactions`,
      { params: { page, size, sortBy, direction } },
    ),

  /** GET /v1/cards/{cardNumber}/journey */
  getJourney: (cardNumber: string) =>
    axiosInstance.get<ApiResponse<CardAnalysisJourneyInfo>>(
      `${BASE}/${cardNumber}/journey`,
    ),

  /** POST /v1/cards/{cardNumber}/adjust */
  adjust: (cardNumber: string, data: AdjustmentRequest) =>
    axiosInstance.post<ApiResponse<AdjustmentResponse>>(
      `${BASE}/${cardNumber}/adjust`,
      data,
    ),
};
