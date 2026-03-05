import { EditProductScreen } from "@/src/features/products/components/edit-product-screen";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProductScreen productId={id} />;
}
