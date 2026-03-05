import { apiClient } from "@/src/shared/lib/api/api-client";
import type { ApiResponse } from "@/src/shared/types/api.types";
import type { AuthLoginPayload, AuthUser, LoginData } from "@/src/features/auth/types/auth.types";

export async function login(payload: AuthLoginPayload) {
  const { data } = await apiClient.post<ApiResponse<LoginData>>("/auth/login", payload);
  return data.data;
}

export async function me() {
  const { data } = await apiClient.get<ApiResponse<AuthUser>>("/auth/me");
  return data.data;
}

