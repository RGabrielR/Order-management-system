"use client";

import Link from "next/link";
import { useState } from "react";

export type ProductFormValues = { sku: string; name: string; description: string; price: string; stockAvailable: string };
const EMPTY: ProductFormValues = { sku: "", name: "", description: "", price: "", stockAvailable: "0" };

type ProductFormProps = {
  initial?: ProductFormValues;
  stockLabel: string;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (values: ProductFormValues) => void;
};

export function ProductForm({ initial = EMPTY, stockLabel, submitLabel, isPending, onSubmit }: ProductFormProps) {
  const [form, setForm] = useState(initial);
  const field = (name: keyof ProductFormValues) => ({
    value: form[name],
    onChange: (event: { target: { value: string } }) => setForm((previous) => ({ ...previous, [name]: event.target.value })),
  });

  return (
    <form
      className="card form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(form);
      }}
    >
      <label>Nombre<input required {...field("name")} /></label>
      <label>SKU<input required {...field("sku")} /></label>
      <label className="wide">Descripción<textarea rows={3} {...field("description")} /></label>
      <label>Precio<input type="number" min="0" step="0.01" {...field("price")} /></label>
      <label>{stockLabel}<input type="number" min="0" step="1" required {...field("stockAvailable")} /></label>
      <div className="form-actions wide">
        <Link href="/products" className="btn quiet">Cancelar</Link>
        <button type="submit" className="btn" disabled={isPending}>{isPending ? "Guardando…" : submitLabel}</button>
      </div>
    </form>
  );
}
