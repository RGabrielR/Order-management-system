import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { CustomHttpException } from '@/common/errors/http-exception';
import { errors } from '@/common/errors/error-messages';
import { AuthUser } from './interfaces/auth-user.interface';
import { UsersRepository } from '@/modules/users/users.repository';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersRepository: UsersRepository,
  ) {}

  async validateUser(username: string, password: string): Promise<AuthUser> {
    const user = await this.usersRepository.findByUsername(username, true);
    if (!user) {
      throw new CustomHttpException(errors.user.invalidCredentials);
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new CustomHttpException(errors.user.invalidCredentials);
    }
    return { id: user._id, username: user.username };
  }

  async login(username: string, password: string) {
    const user = await this.validateUser(username, password);
    const payload = { sub: user.id, username: user.username };
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: this.configService.get('JWT').EXPIRES_IN,
    };
  }
}
