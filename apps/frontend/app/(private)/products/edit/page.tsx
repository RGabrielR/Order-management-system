"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { EditProductScreen } from "@/src/features/products/components/edit-product-screen";

function EditProduct() {
  const id = useSearchParams().get("id");
  return id ? <EditProductScreen productId={id} /> : <p>Falta indicar el producto.</p>;
}

export default function EditProductPage() {
  return (
    <Suspense>
      <EditProduct />
    </Suspense>
  );
}
