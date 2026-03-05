import { ApiProperty } from '@nestjs/swagger';

class HealthDataDto {
  @ApiProperty({ example: 'ok' })
  status: string;

  @ApiProperty({ example: '2026-01-14T12:00:00.000Z' })
  timestamp: string;
}

export class HealthResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'OK' })
  message: string;

  @ApiProperty({ type: HealthDataDto })
  data: HealthDataDto;
}
