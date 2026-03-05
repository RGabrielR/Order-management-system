import { PartialType } from '@nestjs/swagger';
import { UpsertInventoryDto } from './upsert-inventory.dto';

export class UpdateInventoryDto extends PartialType(UpsertInventoryDto) {}
