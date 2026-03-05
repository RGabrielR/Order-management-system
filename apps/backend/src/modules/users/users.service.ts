import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { QueryFailedError } from 'typeorm';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';
import { toUserResponse } from './mappers/user.mapper';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByUsername(dto.username);
    if (existing) {
      throw new CustomHttpException(errors.user.usernameAlreadyExists);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    try {
      const user = await this.usersRepository.create({
        username: dto.username,
        password: hashedPassword,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      return toUserResponse(user);
    } catch (error) {
      if (
        error instanceof QueryFailedError &&
        (error as QueryFailedError & { driverError?: { code?: string } })
          .driverError?.code === '23505'
      ) {
        throw new CustomHttpException(errors.user.usernameAlreadyExists);
      }
      throw error;
    }
  }
}
