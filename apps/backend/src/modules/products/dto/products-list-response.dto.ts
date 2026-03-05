import { ApiProperty } from '@nestjs/swagger';
import { PaginationInfoDto } from '@/common/dtos/pagination-info.dto';
import { ProductResponseDto } from './product-response.dto';

export class ProductsListResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Products list' })
  message: string;

  @ApiProperty({ type: [ProductResponseDto] })
  data: ProductResponseDto[];

  @ApiProperty({ type: PaginationInfoDto })
  pagination: PaginationInfoDto;
}
