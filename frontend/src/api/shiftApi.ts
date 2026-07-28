import axiosInstance from './axiosInstance';
import type {
  ApiResponse,
  ShiftSummaryResponse,
  ShiftCloseRequest,
  ShiftCloseResponse,
  EosReportResponse,
} from '../types';

const BASE = '/v1/shifts';

export const shiftApi = {
  getCurrentShift: () =>
    axiosInstance.get<ApiResponse<ShiftSummaryResponse>>(`${BASE}/current`),

  getShiftSummary: () =>
    axiosInstance.get<ApiResponse<ShiftSummaryResponse>>(`${BASE}/current/summary`),

  closeShift: (data: ShiftCloseRequest) =>
    axiosInstance.post<ApiResponse<ShiftCloseResponse>>(`${BASE}/current/close`, data),

  getEosReport: (shiftId: string) =>
    axiosInstance.get<ApiResponse<EosReportResponse>>(`${BASE}/${shiftId}/report`),
};
