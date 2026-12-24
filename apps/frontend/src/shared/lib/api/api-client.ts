import axios from "axios";
import { sessionStore } from "@/src/shared/session/session-store";
import { ApiError } from "@/src/shared/lib/api/api-error";
import { demoAdapter } from "@/src/shared/lib/api/demo/demo-adapter";
import { isDemoMode } from "@/src/shared/lib/api/demo/demo-mode";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api/v1";

export const apiClient = axios.create({
  baseURL,
  ...(isDemoMode ? { adapter: demoAdapter } : {}),
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStore.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status ?? 500;
    const payload = error?.response?.data;
    const message = payload?.error?.message?.es ?? payload?.message ?? "Error de servidor";
    throw new ApiError(message, status, payload?.error?.code, payload?.error);
  },
);

