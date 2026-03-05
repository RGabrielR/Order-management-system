import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

export class AdjustInventoryDto {
  @ApiProperty({ example: -2 })
  @Type(() => Number)
  @IsInt()
  delta: number;
}
