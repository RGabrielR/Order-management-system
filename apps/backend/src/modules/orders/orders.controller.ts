import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiHeader,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersListResponseDto } from './dto/orders-list-response.dto';
import { OrderResponseDto } from './dto/order-response.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { AuthUser } from '@/modules/auth/interfaces/auth-user.interface';
import { ParseObjectIdPipe } from '@/common/pipes/parse-object-id.pipe';
import { IdempotencyService } from '@/common/idempotency/idempotency.service';
import { PaginationQueryDto } from '@/common/dtos/pagination-query.dto';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly idempotencyService: IdempotencyService,
  ) {}

  @Get()
  @ApiDefaultResponses()
  @ApiOkResponse({ type: OrdersListResponseDto })
  async findByUser(@Req() req: Request, @Query() query: PaginationQueryDto) {
    const user = req.user as AuthUser;
    const page = query.page ?? 1;
    const size = query.size ?? 20;
    const result = await this.ordersService.findByUser(user.id, page, size);
    return prepareResponse(200, 'Orders list', result.data, {
      count: result.count,
      page: result.page,
      size: result.size,
    });
  }

  @Post()
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Idempotency key for safe retries',
  })
  @ApiDefaultResponses(true)
  @ApiCreatedResponse({ type: OrderResponseDto })
  async create(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: CreateOrderDto,
  ) {
    const user = req.user as AuthUser;
    const idempotencyKey = req.header('Idempotency-Key');
    if (idempotencyKey) {
      const result = await this.idempotencyService.execute({
        key: idempotencyKey,
        userId: user.id,
        route: 'POST /orders',
        body,
        handler: async () => {
          const data = await this.ordersService.create(user.id, body);
          return {
            status: 201,
            body: prepareResponse(201, 'Order created', data),
          };
        },
      });
      res.status(result.status);
      return result.body;
    }

    const data = await this.ordersService.create(user.id, body);
    res.status(201);
    return prepareResponse(201, 'Order created', data);
  }

  @Post(':id/reserve')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'Idempotency key for safe retries',
  })
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: OrderResponseDto })
  async reserve(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    const user = req.user as AuthUser;
    const idempotencyKey = req.header('Idempotency-Key');
    if (idempotencyKey) {
      const result = await this.idempotencyService.execute({
        key: idempotencyKey,
        userId: user.id,
        route: `POST /orders/${id}/reserve`,
        body: {},
        handler: async () => {
          const data = await this.ordersService.reserve(id, user.id);
          return {
            status: 200,
            body: prepareResponse(200, 'Order reserved', data),
          };
        },
      });
      res.status(result.status);
      return result.body;
    }

    const data = await this.ordersService.reserve(id, user.id);
    res.status(200);
    return prepareResponse(200, 'Order reserved', data);
  }

  @Post(':id/cancel')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: OrderResponseDto })
  async cancel(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    const user = req.user as AuthUser;
    const data = await this.ordersService.cancel(id, user.id);
    res.status(200);
    return prepareResponse(200, 'Order cancelled', data);
  }

  @Post(':id/expire')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: OrderResponseDto })
  async expire(
    @Res({ passthrough: true }) res: Response,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    const data = await this.ordersService.expire(id);
    res.status(200);
    return prepareResponse(200, 'Order expired', data);
  }
}
