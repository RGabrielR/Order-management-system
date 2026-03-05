"use client";

import { useAuthContext } from "@/src/features/auth/context/auth-context";

export function useAuth() {
  return useAuthContext();
}

