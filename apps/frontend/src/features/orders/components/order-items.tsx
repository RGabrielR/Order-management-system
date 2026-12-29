import { ProductImage } from "@/src/features/products/components/product-image";
import type { StockedProduct } from "@/src/features/products/hooks";
import type { Order } from "@/src/features/orders/types/order.types";

export function OrderItems({ order, products }: { order: Order; products: StockedProduct[] }) {
  const lines = order.items.map((item) => ({ ...item, product: products.find(({ id }) => id === item.productId) }));
  return (
    <div className="order-items">
      <div className="thumbs">
        {lines.slice(0, 3).map(({ productId, product }) => (
          <ProductImage key={productId} sku={product?.sku} />
        ))}
      </div>
      <p>{lines.map(({ quantity, product }) => `${quantity} × ${product?.name ?? "Producto eliminado"}`).join(", ")}</p>
    </div>
  );
}
