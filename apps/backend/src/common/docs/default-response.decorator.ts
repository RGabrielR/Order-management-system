import { applyDecorators } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  BadRequestResponseDto,
  ConflictResponseDto,
  CreatedResponseDto,
  ForbiddenResponseDto,
  NotFoundResponseDto,
  SuccessResponseDto,
  UnauthorizedResponseDto,
} from './responses';

export function ApiDefaultResponses(isCreatedResponse = false) {
  return applyDecorators(
    isCreatedResponse
      ? ApiResponse({ type: CreatedResponseDto })
      : ApiResponse({ type: SuccessResponseDto }),
    ApiBadRequestResponse({ type: BadRequestResponseDto }),
    ApiUnauthorizedResponse({ type: UnauthorizedResponseDto }),
    ApiForbiddenResponse({ type: ForbiddenResponseDto }),
    ApiNotFoundResponse({ type: NotFoundResponseDto }),
    ApiConflictResponse({ type: ConflictResponseDto }),
  );
}
