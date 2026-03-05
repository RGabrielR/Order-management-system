import type { ApiResponse, ApiError, PaginationInfo } from '@/models/index.js';

export function prepareResponse<T>(
  status: number,
  message: string | null,
  data?: T | null,
  pagination?: PaginationInfo,
  error?: ApiError,
): ApiResponse<T> {
  return {
    status,
    message,
    data,
    pagination,
    error,
  };
}
