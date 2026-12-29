"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ProductForm, type ProductFormValues } from "@/src/features/products/components/product-form";
import { ProductImage } from "@/src/features/products/components/product-image";
import {
  adjustInventory,
  fetchProductById,
  getInventory,
  updateProduct,
  upsertInventory,
} from "@/src/features/products/service/products-service";

export function EditProductScreen({ productId }: { productId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["product", productId],
    gcTime: 0,
    queryFn: async () => ({
      product: await fetchProductById(productId),
      inventory: await getInventory(productId).catch(() => null),
    }),
  });

  const mutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      await updateProduct(productId, {
        sku: values.sku.trim(),
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        price: values.price ? Number(values.price) : undefined,
      });
      const inventory = query.data?.inventory;
      const stock = Number(values.stockAvailable);
      // A delta keeps any reservation made while this form was open.
      if (!inventory) await upsertInventory(productId, stock);
      else if (stock !== inventory.stockAvailable) await adjustInventory(productId, stock - inventory.stockAvailable);
    },
    onSuccess: async () => {
      toast.success("Producto actualizado");
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      router.push("/products");
    },
  });

  if (query.isError) return <p className="card empty">Ese producto no existe o fue eliminado.</p>;
  if (!query.data) return null;
  const { product, inventory } = query.data;

  return (
    <>
      <header className="page-head with-photo">
        <ProductImage sku={product.sku} />
        <h1>{product.name}</h1>
      </header>
      <ProductForm
        initial={{
          sku: product.sku,
          name: product.name,
          description: product.description ?? "",
          price: product.price?.toString() ?? "",
          stockAvailable: String(inventory?.stockAvailable ?? 0),
        }}
        stockLabel="Stock disponible"
        submitLabel="Guardar cambios"
        isPending={mutation.isPending}
        onSubmit={mutation.mutate}
      />
    </>
  );
}
