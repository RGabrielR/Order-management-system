import { Injectable, PipeTransform } from '@nestjs/common';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';

@Injectable()
export class ParseObjectIdPipe
  implements PipeTransform<string, string>
{
  transform(value: string): string {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      throw new CustomHttpException({
        ...errors.general.badRequest,
        message: {
          en: 'Invalid id',
          es: 'Id invalido',
        },
      });
    }

    return value;
  }
}
