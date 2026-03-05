import { Injectable, PipeTransform } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaginationQueryDto } from '../dtos/pagination-query.dto';

@Injectable()
export class PaginationPipe implements PipeTransform {
  constructor(private readonly configService: ConfigService) {}

  transform(value: PaginationQueryDto) {
    const defaultLimit = +this.configService.get(
      'DEFAULT_PAGINATION_LIMIT',
      10,
    );

    const page = Number(value.page ?? 1);

    const limit = Number(value.size ?? defaultLimit);
    const skip = (page - 1) * limit;

    return {
      page,
      limit,
      skip,
      offset: skip,
    };
  }
}
