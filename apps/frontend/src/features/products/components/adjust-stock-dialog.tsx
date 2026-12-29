"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Minus, Plus } from "lucide-react";

type AdjustStockDialogProps = {
  productName: string;
  available: number;
  isPending: boolean;
  onConfirm: (delta: number) => void;
};

export function AdjustStockDialog({ productName, available, isPending, onConfirm }: AdjustStockDialogProps) {
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState(String(available));
  const value = Number(next);
  const isValid = next !== "" && Number.isInteger(value) && value >= 0;
  const delta = value - available;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(isOpen) => {
        setNext(String(available));
        setOpen(isOpen);
      }}
    >
      <Dialog.Trigger asChild>
        <button type="button" className="btn quiet small">Ajustar</button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="dialog">
          <Dialog.Title>Ajustar stock</Dialog.Title>
          <Dialog.Description>{productName}: hay {available} disponibles. Las reservadas no cambian.</Dialog.Description>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (delta) onConfirm(delta);
              setOpen(false);
            }}
          >
            <div className="stepper large">
              <button type="button" aria-label="Quitar una unidad" disabled={!isValid || value === 0} onClick={() => setNext(String(value - 1))}><Minus aria-hidden="true" /></button>
              <input type="number" min="0" step="1" aria-label="Unidades disponibles" value={next} onChange={(event) => setNext(event.target.value)} />
              <button type="button" aria-label="Sumar una unidad" disabled={!isValid} onClick={() => setNext(String(value + 1))}><Plus aria-hidden="true" /></button>
            </div>
            <div className="dialog-actions">
              <Dialog.Close asChild><button type="button" className="btn quiet">Cancelar</button></Dialog.Close>
              <button type="submit" className="btn" disabled={isPending || !isValid}>
                {isValid && delta ? `Guardar (${delta > 0 ? "+" : "−"}${Math.abs(delta)})` : "Guardar"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
