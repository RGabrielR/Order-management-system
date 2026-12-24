"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/src/features/auth/context/use-auth";
import { cn } from "@/src/shared/lib/utils";
import { DemoBanner } from "@/src/shared/ui/demo-banner";

const items = [
  { href: "/", label: "Vista general" },
  { href: "/products", label: "Productos" },
  { href: "/products/new", label: "Crear producto" },
  { href: "/orders/new", label: "Crear orden" },
  { href: "/orders", label: "Ordenes" },
  { href: "/notifications", label: "Notificaciones" },
  { href: "/lab", label: "Pruebas de consistencia" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearSession } = useAuth();

  return (
    <div className="app-bg">
      <header className="top-header">
        <div>
          <p className="brand-kicker">Mini OMS</p>
          <h1>Midas Commerce</h1>
        </div>
        <div className="header-actions">
          <span>{user?.username}</span>
          <button
            type="button"
            onClick={() => {
              clearSession();
              router.replace("/login");
            }}
          >
            Cerrar sesion
          </button>
        </div>
      </header>

      <DemoBanner />

      <div className="app-grid">
        <nav className="left-nav">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className={cn("nav-link", pathname === item.href && "active") }>
              {item.label}
            </Link>
          ))}
        </nav>

        <main className="content-area">{children}</main>
      </div>
    </div>
  );
}

