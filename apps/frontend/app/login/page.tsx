"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoginForm } from "@/src/features/auth/components/login-form";
import { useAuth } from "@/src/features/auth/context/use-auth";

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [isLoading, router, user]);

  return (
    <main className="login-page">
      <LoginForm />
    </main>
  );
}

