import { InventoryDocument } from '../schemas/inventory.schema';
import { InventoryResponseDto } from '../dto/inventory-response.dto';

export const toInventoryResponse = (
  inventory: InventoryDocument,
): InventoryResponseDto => {
  return {
    id: inventory._id,
    productId: inventory.productId,
    stockAvailable: inventory.stockAvailable,
    stockReserved: inventory.stockReserved,
    createdAt: inventory.createdAt.toISOString(),
    updatedAt: inventory.updatedAt.toISOString(),
  };
};
