import { QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/src/shared/lib/api/api-error";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry(failureCount, error) {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        onError(error) {
          if (error instanceof ApiError) {
            toast.error(error.details?.message?.es ?? error.message);
          } else {
            toast.error("Ocurrio un error inesperado");
          }
        },
      },
    },
  });
}

