import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderItemResponseDto } from './order-item-response.dto';
import { OrderStatus } from '../order-status.enum';

export class OrderResponseDto {
  @ApiProperty({ example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e' })
  id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  userId: string;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PENDING })
  status: OrderStatus;

  @ApiProperty({ type: [OrderItemResponseDto] })
  items: OrderItemResponseDto[];

  @ApiPropertyOptional({ example: 99.99 })
  totalAmount?: number;

  @ApiPropertyOptional({ example: '2025-01-01T00:00:00.000Z' })
  reservedUntil?: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  updatedAt: string;
}
