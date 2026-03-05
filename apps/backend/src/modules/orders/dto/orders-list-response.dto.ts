import { ApiProperty } from '@nestjs/swagger';
import { PaginationInfoDto } from '@/common/dtos/pagination-info.dto';
import { OrderResponseDto } from './order-response.dto';

export class OrdersListResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Orders list' })
  message: string;

  @ApiProperty({ type: [OrderResponseDto] })
  data: OrderResponseDto[];

  @ApiProperty({ type: PaginationInfoDto })
  pagination: PaginationInfoDto;
}
