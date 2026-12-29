"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Boxes, ClipboardList, FlaskConical, History, LayoutDashboard, LogOut, Plus, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/src/features/auth/context/use-auth";
import { resetDemo } from "@/src/shared/lib/api/demo/demo-adapter";
import { isDemoMode } from "@/src/shared/lib/api/demo/demo-mode";
import { cn } from "@/src/shared/lib/utils";

const REPO = "https://github.com/RGabrielR/Order-management-system";

const items = [
  { href: "/", label: "Resumen", icon: LayoutDashboard },
  { href: "/products", label: "Stock", icon: Boxes },
  { href: "/orders", label: "Órdenes", icon: ClipboardList },
  { href: "/notifications", label: "Actividad", icon: History },
  { href: "/lab", label: "Pruebas", icon: FlaskConical },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, clearSession } = useAuth();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="shell">
      <aside className="side">
        <Link href="/" className="brand">
          <img src="/icon.svg" alt="" width={32} height={32} />
          <span>Order Management System</span>
        </Link>

        <Link href="/orders/new" className="btn new-order">
          <Plus aria-hidden="true" /> Nueva orden
        </Link>

        <nav className="nav" aria-label="Secciones">
          {items.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cn("nav-link", isActive(href) && "active")} aria-current={isActive(href) ? "page" : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {isDemoMode ? (
          <div className={cn("side-foot", pathname !== "/" && "home-only")}>
            <p>
              Demo con datos de ejemplo, que solo ves vos. Aplica las mismas reglas que{" "}
              <a href={REPO} target="_blank" rel="noreferrer">el backend</a>.
            </p>
            <button
              type="button"
              className="btn quiet small"
              onClick={() => {
                resetDemo();
                void queryClient.invalidateQueries();
                toast.success("Datos de ejemplo restaurados");
              }}
            >
              <RotateCcw aria-hidden="true" /> Reiniciar datos
            </button>
          </div>
        ) : (
          <div className="side-foot">
            <p>{user?.username}</p>
            <button
              type="button"
              className="btn quiet small"
              onClick={() => {
                clearSession();
                router.replace("/login");
              }}
            >
              <LogOut aria-hidden="true" /> Cerrar sesión
            </button>
          </div>
        )}
      </aside>

      <main className="main">{children}</main>
    </div>
  );
}
