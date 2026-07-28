import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  CardDetailResponse,
  CardReadResponse,
  IssueCardRequest,
  IssueCardResponse,
} from '../types';

const BASE = '/v1/cards';

/**
 * Card issuance API client — TOM workflow endpoints.
 */
export const cardApi = {
  /**
   * POST /v1/cards/read
   * Simulates a physical card reader scan.
   * Returns a generated unique card reference number.
   */
  readCard: () =>
    axiosInstance.post<ApiResponse<CardReadResponse>>(`${BASE}/read`),

  /**
   * POST /v1/cards/issue
   * Issues a new smart card — creates Customer, SmartCard,
   * Transaction, and Receipt atomically.
   */
  issueCard: (data: IssueCardRequest) =>
    axiosInstance.post<ApiResponse<IssueCardResponse>>(`${BASE}/issue`, data),

  /**
   * GET /v1/cards/{cardNumber}
   * Retrieves full card + customer details by card number.
   */
  getCard: (cardNumber: string) =>
    axiosInstance.get<ApiResponse<CardDetailResponse>>(`${BASE}/${cardNumber}`),
};
