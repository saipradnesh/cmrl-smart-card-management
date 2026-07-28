import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  BlockCustomerSearchResponse,
  CardBlockResponse,
  GenerateOtpRequest,
  GenerateOtpResponse,
  VerifyOtpAndBlockRequest,
} from '../types';

const BASE = '/v1/block';

/**
 * Card Block API client — OTP-based card blocking workflow.
 */
export const blockApi = {
  /** GET /v1/block/customer-search?mobile= */
  searchCustomer: (mobile: string) =>
    axiosInstance.get<ApiResponse<BlockCustomerSearchResponse>>(
      `${BASE}/customer-search`,
      { params: { mobile } },
    ),

  /** POST /v1/block/generate-otp */
  generateOtp: (data: GenerateOtpRequest) =>
    axiosInstance.post<ApiResponse<GenerateOtpResponse>>(
      `${BASE}/generate-otp`,
      data,
    ),

  /** POST /v1/block/verify-and-block */
  verifyAndBlock: (data: VerifyOtpAndBlockRequest) =>
    axiosInstance.post<ApiResponse<CardBlockResponse>>(
      `${BASE}/verify-and-block`,
      data,
    ),
};
