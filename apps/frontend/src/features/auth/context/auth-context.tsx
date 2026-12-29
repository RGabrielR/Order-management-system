"use client";

import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { me } from "@/src/features/auth/service/auth-service";
import type { AuthUser } from "@/src/features/auth/types/auth.types";
import { isDemoMode } from "@/src/shared/lib/api/demo/demo-mode";
import { sessionStore } from "@/src/shared/session/session-store";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  setSession: (token: string, user: AuthUser) => void;
  clearSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // The demo has no accounts: every visitor is already in, with their own data.
    if (isDemoMode) sessionStore.setToken("demo-session");
    const token = sessionStore.getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }

    me()
      .then(setUser)
      .catch(() => {
        sessionStore.clear();
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      setSession: (token, nextUser) => {
        sessionStore.setToken(token);
        setUser(nextUser);
      },
      clearSession: () => {
        sessionStore.clear();
        setUser(null);
      },
    }),
    [user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used inside AuthProvider");
  }
  return context;
}

