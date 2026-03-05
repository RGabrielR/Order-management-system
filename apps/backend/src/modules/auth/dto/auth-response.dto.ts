import { ApiProperty } from '@nestjs/swagger';

class LoginDataDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ example: '1h' })
  expiresIn: string;
}

class MeDataDto {
  @ApiProperty({ example: 'seed-user-1' })
  id: string;

  @ApiProperty({ example: 'admin' })
  username: string;
}

export class LoginResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Login successful' })
  message: string;

  @ApiProperty({ type: LoginDataDto })
  data: LoginDataDto;
}

export class MeResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Authenticated user' })
  message: string;

  @ApiProperty({ type: MeDataDto })
  data: MeDataDto;
}
