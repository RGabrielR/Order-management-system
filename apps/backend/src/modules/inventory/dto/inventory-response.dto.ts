import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InventoryResponseDto {
  @ApiProperty({ example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e' })
  id: string;

  @ApiProperty({ example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e' })
  productId: string;

  @ApiProperty({ example: 10 })
  stockAvailable: number;

  @ApiPropertyOptional({ example: 0 })
  stockReserved?: number;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  updatedAt: string;
}
