import type { ApiErrorDetail } from "@/src/shared/types/api.types";

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: ApiErrorDetail;

  constructor(message: string, status: number, code?: string, details?: ApiErrorDetail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

