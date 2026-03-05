"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";

type AdjustStockDialogProps = {
  productName: string;
  isPending: boolean;
  onConfirm: (delta: number) => void;
};

export function AdjustStockDialog({
  productName,
  isPending,
  onConfirm,
}: AdjustStockDialogProps) {
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState("1");

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button type="button" className="secondary-btn">
          Ajustar stock
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-content">
          <Dialog.Title>Ajustar inventario</Dialog.Title>
          <Dialog.Description>
            Ingresa un delta para <strong>{productName}</strong>. Usa positivo para sumar y negativo para descontar.
          </Dialog.Description>

          <label>
            Delta de stock
            <input
              type="number"
              value={delta}
              onChange={(event) => setDelta(event.target.value)}
              placeholder="Ej: 5 o -3"
            />
          </label>

          <div className="alert-actions">
            <button type="button" className="secondary-btn" onClick={() => setOpen(false)}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => {
                const parsed = Number(delta);
                if (Number.isNaN(parsed)) {
                  toast.error("Delta invalido");
                  return;
                }
                onConfirm(parsed);
                setOpen(false);
              }}
            >
              {isPending ? "Ajustando..." : "Confirmar ajuste"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

