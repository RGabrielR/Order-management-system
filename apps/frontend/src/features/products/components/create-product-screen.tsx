"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ProductForm, type ProductFormValues } from "@/src/features/products/components/product-form";
import { createProduct, upsertInventory } from "@/src/features/products/service/products-service";

export function CreateProductScreen() {
  const queryClient = useQueryClient();
  const [created, setCreated] = useState(0);

  const mutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const product = await createProduct({
        sku: values.sku.trim(),
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        price: values.price ? Number(values.price) : undefined,
      });
      await upsertInventory(product.id, Number(values.stockAvailable), 0);
      return product;
    },
    onSuccess: (product) => {
      toast.success(`${product.name} ya está en el catálogo`);
      setCreated((count) => count + 1);
      return queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    <>
      <header className="page-head"><h1>Agregar producto</h1></header>
      {/* A new key empties the form after each product. */}
      <ProductForm key={created} stockLabel="Stock inicial" submitLabel="Crear producto" isPending={mutation.isPending} onSubmit={mutation.mutate} />
    </>
  );
}
