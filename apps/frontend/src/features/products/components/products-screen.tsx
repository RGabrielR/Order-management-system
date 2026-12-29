"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { AdjustStockDialog } from "@/src/features/products/components/adjust-stock-dialog";
import { DeleteProductDialog } from "@/src/features/products/components/delete-product-dialog";
import { ProductImage } from "@/src/features/products/components/product-image";
import { StockBadge, StockBar } from "@/src/features/products/components/stock-level";
import { useStock, type StockLevel } from "@/src/features/products/hooks";
import { adjustInventory, deleteProduct } from "@/src/features/products/service/products-service";
import { formatCurrency } from "@/src/shared/lib/format";

const FILTERS: { value: "all" | StockLevel; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "ok", label: "En stock" },
  { value: "low", label: "Stock bajo" },
  { value: "out", label: "Sin stock" },
];

export function ProductsScreen() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<"all" | StockLevel>("all");
  const query = useStock(search);
  const products = query.data ?? [];
  const visible = products.filter((item) => level === "all" || item.level === level);

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("Producto eliminado");
      return queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
  const adjustMutation = useMutation({
    mutationFn: ({ id, delta }: { id: string; delta: number }) => adjustInventory(id, delta),
    onSuccess: () => {
      toast.success("Stock actualizado");
      return queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    <>
      <header className="page-head">
        <h1>Stock</h1>
        <Link href="/products/new" className="btn quiet"><Plus aria-hidden="true" /> Agregar producto</Link>
      </header>

      <div className="toolbar">
        <label className="search">
          <Search aria-hidden="true" />
          <input type="search" aria-label="Buscar por nombre o SKU" placeholder="Buscar por nombre o SKU" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <div className="segments" role="group" aria-label="Filtrar por stock">
          {FILTERS.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={level === value} onClick={() => setLevel(value)}>
              {label} <span>{value === "all" ? products.length : products.filter((item) => item.level === value).length}</span>
            </button>
          ))}
        </div>
      </div>

      {query.isSuccess && visible.length === 0 ? <p className="card empty">No hay productos con ese filtro.</p> : null}
      <ul className="stock-list">
        {visible.map((product) => (
          <li key={product.id}>
            <ProductImage sku={product.sku} />
            <div className="stock-name">
              <h2>{product.name}</h2>
              <p>{product.sku} · {formatCurrency(product.price)}</p>
            </div>
            <div className="stock-state">
              <div className="stock-numbers">
                <span><b className={product.level}>{product.available}</b> disponibles</span>
                <span>{product.reserved} reservadas</span>
              </div>
              <StockBar available={product.available} reserved={product.reserved} />
            </div>
            <StockBadge level={product.level} />
            <div className="stock-actions">
              <AdjustStockDialog
                productName={product.name}
                available={product.available}
                isPending={adjustMutation.isPending}
                onConfirm={(delta) => adjustMutation.mutate({ id: product.id, delta })}
              />
              <Link href={`/products/edit?id=${product.id}`} className="btn icon" aria-label={`Editar ${product.name}`} title="Editar">
                <Pencil aria-hidden="true" />
              </Link>
              <DeleteProductDialog
                productName={product.name}
                isPending={deleteMutation.isPending}
                onConfirm={() => deleteMutation.mutate(product.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
