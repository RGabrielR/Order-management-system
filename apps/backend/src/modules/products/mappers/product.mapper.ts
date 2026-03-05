import { ProductDocument } from '../schemas/product.schema';
import { ProductResponseDto } from '../dto/product-response.dto';

export const toProductResponse = (
  product: ProductDocument,
): ProductResponseDto => {
  return {
    id: product._id,
    sku: product.sku,
    name: product.name,
    description: product.description,
    price: product.price,
    isActive: product.isActive,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
};
