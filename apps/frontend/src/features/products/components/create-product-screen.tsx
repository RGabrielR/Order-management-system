"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { createProduct, upsertInventory } from "@/src/features/products/service/products-service";

const createProductSchema = z.object({
  sku: z.string().min(1, "SKU requerido"),
  name: z.string().min(1, "Nombre requerido"),
  description: z.string().optional(),
  price: z.number().min(0).optional(),
  stockAvailable: z.number().int().min(0),
});

export function CreateProductScreen() {
  const [form, setForm] = useState({
    sku: "",
    name: "",
    description: "",
    price: "",
    stockAvailable: "0",
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const parsed = createProductSchema.parse({
        sku: form.sku,
        name: form.name,
        description: form.description || undefined,
        price: form.price ? Number(form.price) : undefined,
        stockAvailable: Number(form.stockAvailable),
      });

      const product = await createProduct({
        sku: parsed.sku,
        name: parsed.name,
        description: parsed.description,
        price: parsed.price,
      });

      await upsertInventory(product.id, parsed.stockAvailable, 0);
      return product;
    },
    onSuccess: (product) => {
      toast.success(`Producto ${product.name} creado con inventario`);
      setForm({
        sku: "",
        name: "",
        description: "",
        price: "",
        stockAvailable: "0",
      });
    },
  });

  return (
    <section className="panel-card">
      <h2>Crear producto</h2>
      <p className="subtitle">Alta de catalogo y asignacion de inventario inicial.</p>
      <form
        className="panel-form"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <label>
          SKU
          <input value={form.sku} onChange={(event) => setForm((prev) => ({ ...prev, sku: event.target.value }))} />
        </label>
        <label>
          Nombre
          <input value={form.name} onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))} />
        </label>
        <label>
          Descripcion
          <textarea value={form.description} onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))} />
        </label>
        <label>
          Precio
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
          />
        </label>
        <label>
          Stock inicial
          <input
            type="number"
            min="0"
            value={form.stockAvailable}
            onChange={(event) => setForm((prev) => ({ ...prev, stockAvailable: event.target.value }))}
          />
        </label>
        <button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Creando..." : "Crear producto"}
        </button>
      </form>
    </section>
  );
}

