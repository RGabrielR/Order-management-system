import { ApiProperty } from '@nestjs/swagger';

export class PaginationInfoDto {
  @ApiProperty({ example: 1 })
  count: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  size: number;
}
