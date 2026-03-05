import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto, MeResponseDto } from './dto/auth-response.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { prepareResponse } from '@/common/utils/api-response';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthUser } from './interfaces/auth-user.interface';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiDefaultResponses()
  @ApiOkResponse({ type: LoginResponseDto })
  async login(@Body() body: LoginDto) {
    const data = await this.authService.login(body.username, body.password);
    return prepareResponse(200, 'Login successful', data);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiDefaultResponses()
  @ApiOkResponse({ type: MeResponseDto })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async me(@Req() req: Request) {
    const user = req.user as AuthUser;
    return prepareResponse(200, 'Authenticated user', user);
  }
}
