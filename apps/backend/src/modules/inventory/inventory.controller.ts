import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { UpsertInventoryDto } from './dto/upsert-inventory.dto';
import { UpdateInventoryDto } from './dto/update-inventory.dto';
import { AdjustInventoryDto } from './dto/adjust-inventory.dto';
import { InventoryResponseDto } from './dto/inventory-response.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ParseObjectIdPipe } from '@/common/pipes/parse-object-id.pipe';

@ApiTags('inventory')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products/:id/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: InventoryResponseDto })
  async getInventory(@Param('id', ParseObjectIdPipe) id: string) {
    const data = await this.inventoryService.getInventory(id);
    return prepareResponse(200, 'Inventory detail', data);
  }

  @Put()
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: InventoryResponseDto })
  async upsertInventory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpsertInventoryDto,
  ) {
    const data = await this.inventoryService.upsertInventory(id, body);
    return prepareResponse(200, 'Inventory upserted', data);
  }

  @Patch()
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: InventoryResponseDto })
  async updateInventory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateInventoryDto,
  ) {
    const data = await this.inventoryService.updateInventory(id, body);
    return prepareResponse(200, 'Inventory updated', data);
  }

  @Delete()
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse()
  async deleteInventory(@Param('id', ParseObjectIdPipe) id: string) {
    await this.inventoryService.deleteInventory(id);
    return prepareResponse(200, 'Inventory deleted');
  }

  @Post('adjust')
  @HttpCode(200)
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: InventoryResponseDto })
  async adjustInventory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: AdjustInventoryDto,
  ) {
    const data = await this.inventoryService.adjustInventory(id, body);
    return prepareResponse(200, 'Inventory adjusted', data);
  }
}
