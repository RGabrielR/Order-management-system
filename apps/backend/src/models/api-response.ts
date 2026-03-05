import { ErrorItem } from './error.model';

export interface ApiResponse<T> {
  status: number;
  message: string | null;
  data?: T | null;
  error?: ApiError;
  pagination?: PaginationInfo;
}

export interface ApiError extends Omit<ErrorItem, 'message' | 'status'> {
  message: string;
  traceId?: string;
}

export interface PaginationInfo {
  count: number;
  page: number;
  size: number;
}

export interface PaginationFilter {
  skip: number;
  limit: number;
  page: number;
}
