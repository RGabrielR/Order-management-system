// src/common/filters/global-exception.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { CustomHttpException } from '../errors/http-exception';
import { ApiError } from '@/models';
import { SupportedLanguages, supportedLanguages } from '@/config';
import { ConfigService } from '@nestjs/config';
import { errors } from '../errors/error-messages';

@Catch()
@Injectable()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly configService: ConfigService) {}

  getPreferredLanguage = (req: Request): SupportedLanguages => {
    return (
      (req.acceptsLanguages(
        Array.from(supportedLanguages),
      ) as SupportedLanguages) || this.configService.get('DEFAULT_LANGUAGE')
    );
  };

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    const traceId = req['trace-id'] || undefined;
    const lang = this.getPreferredLanguage(req);

    let response: {
      status: number;
      message: string;
      error: ApiError;
    };
    let statusCode: number;

    if (exception instanceof CustomHttpException) {
      const err = exception.errorItem;
      response = {
        status: err.status,
        error: {
          name: err.name,
          code: err.code,
          message: err.message[lang],
          traceId,
        },
        message: err.message[lang],
      };
      statusCode = err.status;
    } else if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const defaultMsg =
        exception.message || HttpStatus[status] || 'Internal Server Error';

      response = {
        error: {
          name: 'HttpException',
          code: `HTTP_${status}`,
          message:
            typeof defaultMsg === 'string'
              ? defaultMsg
              : JSON.stringify(defaultMsg),
          traceId,
        },
        message:
          typeof defaultMsg === 'string'
            ? defaultMsg
            : JSON.stringify(defaultMsg),
        status: status,
      };
      statusCode = status;
    } else {
      const internalError = errors.general.internalServerError;
      response = {
        error: {
          name: internalError.name,
          code: internalError.code,
          message: internalError.message[lang],
          traceId,
        },
        message: internalError.message[lang],
        status: 500,
      };
      statusCode = 500;
    }

    req.log?.error?.(response); // Log the error response with pino logger
    res.status(statusCode).json(response);
  }
}
