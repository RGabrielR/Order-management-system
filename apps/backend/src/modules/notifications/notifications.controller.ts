import { Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { NotificationsService } from './services/notifications.service';
import { NotificationResponseDto } from './dto/notification-response.dto';
import { MarkAllReadResponseDto } from './dto/mark-all-read-response.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { AuthUser } from '@/modules/auth/interfaces/auth-user.interface';
import { ParseObjectIdPipe } from '@/common/pipes/parse-object-id.pipe';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiDefaultResponses()
  @ApiOkResponse({ type: [NotificationResponseDto] })
  async getNotifications(
    @Req() req: Request,
    @Query('limit') limit?: string,
  ) {
    const user = req.user as AuthUser;
    const parsedLimit = limit ? Number(limit) : 20;
    const data = await this.notificationsService.getByUser(
      user.id,
      Number.isNaN(parsedLimit) ? 20 : parsedLimit,
    );
    return prepareResponse(200, 'Notifications list', data);
  }

  @Patch(':id/read')
  @ApiDefaultResponses()
  @ApiParam({
    name: 'id',
    type: String,
    example: 'a0ac6f2f-8e48-4e7f-b320-8d0878dc0e9e',
  })
  @ApiOkResponse({ type: NotificationResponseDto })
  async markAsRead(
    @Req() req: Request,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    const user = req.user as AuthUser;
    const data = await this.notificationsService.markAsRead(user.id, id);
    return prepareResponse(200, 'Notification marked as read', data);
  }

  @Patch('read-all')
  @ApiDefaultResponses()
  @ApiOkResponse({ type: MarkAllReadResponseDto })
  async markAllAsRead(@Req() req: Request) {
    const user = req.user as AuthUser;
    const data = await this.notificationsService.markAllAsRead(user.id);
    return prepareResponse(200, 'All notifications marked as read', data);
  }
}
