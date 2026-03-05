"use client";

import { AuthGuard } from "@/src/features/auth/components/auth-guard";
import { AppShell } from "@/src/shared/ui/app-shell";

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}

