import axiosInstance from './axiosInstance';
import type { ApiResponse, StationResponse } from '../types';

const BASE = '/v1/stations';

/**
 * Station API client.
 */
export const stationApi = {
  listAll: () =>
    axiosInstance.get<ApiResponse<StationResponse[]>>(BASE),

  getById: (id: string) =>
    axiosInstance.get<ApiResponse<StationResponse>>(`${BASE}/${id}`),

  getByCode: (stationCode: string) =>
    axiosInstance.get<ApiResponse<StationResponse>>(`${BASE}/code/${stationCode}`),

  getByLine: (line: 'BLUE_LINE' | 'GREEN_LINE') =>
    axiosInstance.get<ApiResponse<StationResponse[]>>(`${BASE}/line`, {
      params: { line },
    }),
};
