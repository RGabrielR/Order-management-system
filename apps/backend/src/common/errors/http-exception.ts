import { ErrorItem } from '@/models';
import { HttpException } from '@nestjs/common';

export class CustomHttpException extends HttpException {
  constructor(public readonly errorItem: ErrorItem) {
    super(errorItem.message, errorItem.status);
  }
}
