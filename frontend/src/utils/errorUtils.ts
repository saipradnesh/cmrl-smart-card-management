import { AxiosError } from 'axios';
import type { ApiResponse } from '../types';

/**
 * Extracts a human-readable error message from an Axios error response.
 * Falls back to a generic message if the server error shape is unrecognised.
 */
export const extractErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiResponse<unknown> | undefined;
    if (data?.message) return data.message;
    if (error.response?.status === 404) return 'The requested resource was not found.';
    if (error.response?.status === 409) return 'A duplicate resource already exists.';
    if (error.response?.status === 422) return 'The operation violates a business rule.';
    if (error.response?.status === 500) return 'A server error occurred. Please try again later.';
    if (error.message) return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred.';
};
