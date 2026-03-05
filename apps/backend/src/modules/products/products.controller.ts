import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsQueryDto } from './dto/products-query.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { ProductsListResponseDto } from './dto/products-list-response.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { ParseObjectIdPipe } from '@/common/pipes/parse-object-id.pipe';

@ApiTags('products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiDefaultResponses(true)
  @ApiCreatedResponse({ type: ProductResponseDto })
  async create(@Body() body: CreateProductDto) {
    const data = await this.productsService.create(body);
    return prepareResponse(201, 'Created', data);
  }

  @Get()
  @ApiDefaultResponses()
  @ApiOkResponse({ type: ProductsListResponseDto })
  async findAll(@Query() query: ProductsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.productsService.findAll(page, limit, query.q);
    return prepareResponse(200, 'Products list', result.data, {
      count: result.count,
      page: result.page,
      size: result.size,
    });
  }

  @Get(':id')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: ProductResponseDto })
  async findOne(@Param('id', ParseObjectIdPipe) id: string) {
    const data = await this.productsService.findById(id);
    return prepareResponse(200, 'Product detail', data);
  }

  @Patch(':id')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: ProductResponseDto })
  async update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: UpdateProductDto,
  ) {
    const data = await this.productsService.update(id, body);
    return prepareResponse(200, 'Updated', data);
  }

  @Delete(':id')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse()
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    await this.productsService.remove(id);
    return prepareResponse(200, 'Deleted');
  }
}
