export type ApiErrorDetail = {
  name: string;
  code: string;
  message: {
    en: string;
    es: string;
  };
  status: number;
};

export type ApiPagination = {
  count: number;
  page: number;
  size: number;
};

export type ApiResponse<T> = {
  status: number;
  message: string | null;
  data: T;
  pagination?: ApiPagination;
  error?: ApiErrorDetail;
};

export type ApiListResponse<T> = ApiResponse<T[]>;

