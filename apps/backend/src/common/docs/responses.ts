import { ErrorItem } from '@/models';
import { ApiProperty } from '@nestjs/swagger';

export class SuccessResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'Success message' })
  message: string;
}

export class CreatedResponseDto {
  @ApiProperty({ example: 201 })
  status: number;

  @ApiProperty({ example: 'Created successfully' })
  message: string = 'Created successfully';
}
export class ForbiddenResponseDto {
  @ApiProperty({ example: 403 })
  status: number;

  @ApiProperty({ example: 'Forbidden' })
  message: string = 'Forbidden';

  @ApiProperty({
    example: {
      name: 'ForbiddenError',
      code: 'FORBIDDEN',
      message: 'Forbidden',
      status: 403,
    },
  })
  error: ErrorItem;
}

export class NotFoundResponseDto {
  @ApiProperty({ example: 404 })
  status: number;

  @ApiProperty({ example: 'Not found' })
  message: string = 'Not found';

  @ApiProperty({
    example: {
      name: 'NotFoundError',
      code: 'NOT_FOUND',
      message: 'Not found',
      status: 404,
    },
  })
  error: ErrorItem;
}

export class InternalServerErrorResponseDto {
  @ApiProperty({ example: 500 })
  status: number;

  @ApiProperty({ example: 'Internal server error' })
  message: string = 'Internal server error';

  @ApiProperty({
    example: {
      name: 'InternalServerError',
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
      status: 400,
    },
  })
  error: ErrorItem;
}

export class BadRequestResponseDto {
  @ApiProperty({ example: 400 })
  status: number;

  @ApiProperty({ example: 'Bad Request' })
  message: string = 'Bad Request';

  @ApiProperty({
    example: {
      name: 'BadRequestError',
      code: 'BAD_REQUEST',
      message: 'Bad Request',
      status: 400,
    },
  })
  error: ErrorItem;
}
export class UnauthorizedResponseDto {
  @ApiProperty({ example: 401 })
  status: number;

  @ApiProperty({ example: 'Unauthorized error' })
  message: string = 'Unauthorized error';

  @ApiProperty({
    example: {
      name: 'UnauthorizedError',
      code: 'UNAUTHORIZED',
      message: 'Unauthorized',
      status: 401,
    },
  })
  error: ErrorItem;
}

export class ConflictResponseDto {
  @ApiProperty({ example: 409 })
  status: number;

  @ApiProperty({ example: 'Conflic' })
  message: string = 'Conflic';

  @ApiProperty({
    example: {
      name: 'ConflictError',
      code: 'CONFLICT',
      message: 'Conflict',
      status: 409,
    },
  })
  error: ErrorItem;
}
