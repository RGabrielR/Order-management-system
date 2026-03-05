import { Injectable, PipeTransform, ArgumentMetadata } from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors, validationMessages } from '@/common/errors/error-messages';
import { Request } from 'express';
import { SupportedLanguages, supportedLanguages } from '@/config';
import { configLoader } from '@/config/config-loader';

@Injectable()
export class CustomValidationPipe implements PipeTransform<any> {
  async transform(value: any, metadata: ArgumentMetadata) {
    const { metatype } = metadata;

    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const object = plainToInstance(metatype, value, {
      enableImplicitConversion: true,
    });
    const errorsList = await validate(object, {
      whitelist: true,
      forbidNonWhitelisted: true,
      validationError: { target: false },
    });

    if (errorsList.length > 0) {
      const req: Request = (globalThis as any).request; // see middleware note
      const lang = this.getLangFromRequest(req);

      const messages = errorsList.flatMap((err) => {
        const property = err.property || 'value';
        return Object.keys(err.constraints || {}).map((constraintKey) => {
          const constraintMessage =
            validationMessages[constraintKey]?.[lang] ??
            err.constraints?.[constraintKey] ??
            'Invalid value';
          return `${property} ${constraintMessage}`;
        });
      });

      throw new CustomHttpException({
        ...errors.general.badRequest,
        message: {
          en: messages.join('; '),
          es: messages.join('; '),
        },
      });
    }

    return value;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  private getLangFromRequest(req: Request | undefined): SupportedLanguages {
    const headerLang = req?.headers['accept-language'];
    if (
      headerLang &&
      typeof headerLang === 'string' &&
      supportedLanguages.includes(
        headerLang.toLowerCase() as SupportedLanguages,
      )
    ) {
      return headerLang.toLowerCase() as SupportedLanguages;
    }
    return configLoader().DEFAULT_LANGUAGE as SupportedLanguages;
  }
}
