import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiDefaultResponses } from '@/common/docs/default-response.decorator';
import { UserResponseDto } from './dto/user-response.dto';
import { prepareResponse } from '@/common/utils/api-response';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiDefaultResponses(true)
  @ApiCreatedResponse({ type: UserResponseDto })
  async create(@Body() body: CreateUserDto) {
    const data = await this.usersService.create(body);
    return prepareResponse(201, 'Created', data);
  }
}
