import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationEventType } from '../notification-event.enum';

export class NotificationResponseDto {
  @ApiProperty({ example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e' })
  id: string;

  @ApiProperty({ example: '507f1f77bcf86cd799439012' })
  userId: string;

  @ApiProperty({ enum: NotificationEventType })
  type: NotificationEventType;

  @ApiPropertyOptional({ example: { orderId: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e' } })
  payload?: Record<string, unknown>;

  @ApiProperty({ example: false })
  isRead: boolean;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  updatedAt: string;
}
