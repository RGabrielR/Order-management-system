"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";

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
        <button type="button">Eliminar</button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="alert-overlay" />
        <AlertDialog.Content className="alert-content">
          <AlertDialog.Title>Confirmar eliminacion</AlertDialog.Title>
          <AlertDialog.Description>
            Se desactivara el producto <strong>{productName}</strong> (soft delete).
          </AlertDialog.Description>
          <div className="alert-actions">
            <AlertDialog.Cancel asChild>
              <button type="button" className="secondary-btn">
                Cancelar
              </button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <button
                type="button"
                className="danger-btn"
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

