"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchProductById,
  getInventory,
  updateProduct,
  upsertInventory,
} from "@/src/features/products/service/products-service";

type EditProductScreenProps = {
  productId: string;
};

export function EditProductScreen({ productId }: EditProductScreenProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    sku: "",
    name: "",
    description: "",
    price: "",
    stockAvailable: "",
  });

  const productQuery = useQuery({
    queryKey: ["product", productId],
    queryFn: async () => {
      const product = await fetchProductById(productId);
      const inventory = await getInventory(productId).catch(() => null);
      return {
        product,
        stockAvailable: inventory?.stockAvailable ?? 0,
        stockReserved: inventory?.stockReserved ?? 0,
      };
    },
  });

  useEffect(() => {
    if (!productQuery.data) {
      return;
    }

    const { product, stockAvailable } = productQuery.data;
    setForm({
      sku: product.sku,
      name: product.name,
      description: product.description ?? "",
      price: product.price?.toString() ?? "",
      stockAvailable: stockAvailable.toString(),
    });
  }, [productQuery.data]);

  const mutation = useMutation({
    mutationFn: async () => {
      const price = form.price ? Number(form.price) : undefined;
      const stockAvailable = Number(form.stockAvailable);

      if (Number.isNaN(stockAvailable) || stockAvailable < 0) {
        throw new Error("Stock invalido");
      }

      await updateProduct(productId, {
        sku: form.sku.trim(),
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        price,
      });
      await upsertInventory(productId, stockAvailable, productQuery.data?.stockReserved ?? 0);
    },
    onSuccess: () => {
      toast.success("Producto actualizado");
      router.push("/products");
    },
  });

  if (productQuery.isLoading) {
    return <p>Cargando producto...</p>;
  }

  return (
    <section className="panel-card">
      <h2>Editar producto</h2>
      <p className="subtitle">Actualiza datos generales e inventario.</p>

      <form
        className="panel-form"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <label>
          SKU
          <input
            value={form.sku}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, sku: event.target.value }))
            }
          />
        </label>
        <label>
          Nombre
          <input
            value={form.name}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, name: event.target.value }))
            }
          />
        </label>
        <label>
          Descripcion
          <textarea
            value={form.description}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, description: event.target.value }))
            }
          />
        </label>
        <label>
          Precio
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, price: event.target.value }))
            }
          />
        </label>
        <label>
          Stock disponible
          <input
            type="number"
            min="0"
            value={form.stockAvailable}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, stockAvailable: event.target.value }))
            }
          />
        </label>
        <div className="actions-row">
          <button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Guardando..." : "Guardar cambios"}
          </button>
          <Link href="/products" className="secondary-btn link-btn">
            Volver
          </Link>
        </div>
      </form>
    </section>
  );
}

