"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { resetDemo } from "@/src/shared/lib/api/demo/demo-adapter";
import { isDemoMode } from "@/src/shared/lib/api/demo/demo-mode";

export function DemoBanner() {
  const queryClient = useQueryClient();
  if (!isDemoMode) return null;

  return (
    <aside className="demo-banner">
      <p>
        Demo en tu navegador, con las reglas del backend y datos de ejemplo.{" "}
        <a href="https://github.com/RGabrielR/Order-management-system" target="_blank" rel="noreferrer">
          Ver el backend en GitHub
        </a>
      </p>
      <button
        type="button"
        className="secondary-btn"
        onClick={() => {
          resetDemo();
          void queryClient.invalidateQueries();
          toast.success("Datos de ejemplo restaurados");
        }}
      >
        Reiniciar datos
      </button>
    </aside>
  );
}
