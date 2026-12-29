"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  adjustInventory,
  deleteProduct,
  fetchProducts,
  getInventory,
} from "@/src/features/products/service/products-service";
import type { ProductFilters } from "@/src/features/products/types/product.types";
import { AdjustStockDialog } from "@/src/features/products/components/adjust-stock-dialog";
import { DeleteProductDialog } from "@/src/features/products/components/delete-product-dialog";
import { formatCurrency } from "@/src/shared/lib/format";

export function ProductsScreen() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<ProductFilters>({
    query: "",
    stock: "all",
    sort: "newest",
  });

  const productsQuery = useQuery({
    queryKey: ["products", filters.query],
    queryFn: async () => {
      const response = await fetchProducts(1, 100, filters.query);
      const rows = await Promise.all(
        response.data.map(async (product) => {
          try {
            const inventory = await getInventory(product.id);
            return { ...product, stockAvailable: inventory.stockAvailable };
          } catch {
            return { ...product, stockAvailable: null };
          }
        }),
      );
      return rows;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("Producto eliminado");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const adjustMutation = useMutation({
    mutationFn: ({ id, delta }: { id: string; delta: number }) => adjustInventory(id, delta),
    onSuccess: () => {
      toast.success("Inventario ajustado");
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const visible = useMemo(() => {
    const base = [...(productsQuery.data ?? [])].sort((a, b) => {
      const delta = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return filters.sort === "newest" ? -delta : delta;
    });

    if (filters.stock === "in") {
      return base.filter((item) => (item.stockAvailable ?? 0) > 0);
    }

    if (filters.stock === "out") {
      return base.filter((item) => (item.stockAvailable ?? 0) <= 0);
    }

    return base;
  }, [filters.sort, filters.stock, productsQuery.data]);

  return (
    <section>
      <h2>Productos</h2>
      <p className="subtitle">Listado con stock y acciones de mantenimiento.</p>

      <div className="filter-row">
        <input
          placeholder="Buscar por SKU o nombre"
          value={filters.query}
          onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
        />
        <select value={filters.stock} onChange={(event) => setFilters((prev) => ({ ...prev, stock: event.target.value as ProductFilters["stock"] }))}>
          <option value="all">Todos</option>
          <option value="in">En stock</option>
          <option value="out">Sin stock</option>
        </select>
        <select value={filters.sort} onChange={(event) => setFilters((prev) => ({ ...prev, sort: event.target.value as ProductFilters["sort"] }))}>
          <option value="newest">Mas nuevos</option>
          <option value="oldest">Mas antiguos</option>
        </select>
      </div>

      <div className="product-grid">
        {productsQuery.isLoading ? <p>Cargando productos...</p> : null}
        {visible.map((product) => (
          <article key={product.id} className="product-card">
            <div className="product-title-row">
              <div>
                <small>{product.sku}</small>
                <h3>{product.name}</h3>
              </div>
              <span className={(product.stockAvailable ?? 0) > 0 ? "stock in" : "stock out"}>
                {(product.stockAvailable ?? 0) > 0 ? "En stock" : "Sin stock"}
              </span>
            </div>

            <p>{product.description || "Sin descripcion"}</p>
            <p className="price">{formatCurrency(product.price)}</p>
            <p>Stock disponible: {product.stockAvailable ?? "No cargado"}</p>

            <div className="actions-row">
              <AdjustStockDialog
                productName={product.name}
                isPending={adjustMutation.isPending}
                onConfirm={(delta) => adjustMutation.mutate({ id: product.id, delta })}
              />
              <Link
                href={`/products/edit?id=${product.id}`}
                className="secondary-btn link-btn"
              >
                Editar
              </Link>
              <DeleteProductDialog
                productName={product.name}
                isPending={deleteMutation.isPending}
                onConfirm={() => deleteMutation.mutate(product.id)}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

