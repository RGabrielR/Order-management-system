"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { Trash2 } from "lucide-react";

type DeleteProductDialogProps = {
  productName: string;
  onConfirm: () => void;
  isPending: boolean;
};

export function DeleteProductDialog({
  productName,
  onConfirm,
  isPending,
}: DeleteProductDialogProps) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <button type="button" className="btn icon" aria-label={`Eliminar ${productName}`} title="Eliminar"><Trash2 aria-hidden="true" /></button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="overlay" />
        <AlertDialog.Content className="dialog">
          <AlertDialog.Title>¿Eliminar este producto?</AlertDialog.Title>
          <AlertDialog.Description>
            {productName} deja de aparecer en el catálogo. Las órdenes que ya lo incluyen no cambian.
          </AlertDialog.Description>
          <div className="dialog-actions">
            <AlertDialog.Cancel asChild>
              <button type="button" className="btn quiet">
                Cancelar
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                type="button"
                className="btn danger"
                disabled={isPending}
                onClick={onConfirm}
              >
                {isPending ? "Eliminando..." : "Eliminar"}
              </button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

