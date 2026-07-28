import axiosInstance from './axiosInstance';
import type { ApiResponse } from '../types';

export interface DeviceMaintenanceResponse {
  id: string;
  deviceCode: string;
  serialNumber: string;
  deviceType: string;
  deviceStatus: string;
  manufacturer: string;
  modelNumber: string;
  firmwareVersion: string;
  softwareVersion: string;
  lastOnlineAt: string | null;
}

const BASE = '/v1/maintenance';

export const maintenanceApi = {
  getDevices: () =>
    axiosInstance.get<ApiResponse<DeviceMaintenanceResponse[]>>(`${BASE}/devices`),

  checkStatus: (deviceId: string) =>
    axiosInstance.post<ApiResponse<DeviceMaintenanceResponse>>(`${BASE}/devices/check`, { deviceId }),

  testCardReader: (deviceId: string) =>
    axiosInstance.post<ApiResponse<DeviceMaintenanceResponse>>(`${BASE}/card-reader/test`, { deviceId }),

  testQrScanner: (deviceId: string) =>
    axiosInstance.post<ApiResponse<DeviceMaintenanceResponse>>(`${BASE}/qr-scanner/test`, { deviceId }),

  testPrinter: (deviceId: string) =>
    axiosInstance.post<ApiResponse<DeviceMaintenanceResponse>>(`${BASE}/printer/test`, { deviceId }),

  testEdc: (deviceId: string) =>
    axiosInstance.post<ApiResponse<DeviceMaintenanceResponse>>(`${BASE}/edc/test`, { deviceId }),
};
