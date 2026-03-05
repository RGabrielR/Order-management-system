import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { CustomHttpException } from '@/common/errors/http-exception';
import { UsersRepository } from '@/modules/users/users.repository';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: JwtService;
  let usersRepository: jest.Mocked<UsersRepository>;

  const configServiceMock = {
    get: (key: string) => {
      if (key === 'JWT') {
        return {
          SECRET: 'test-secret',
          EXPIRES_IN: '1h',
        };
      }
      return undefined;
    },
  };

  const jwtServiceMock = {
    signAsync: jest.fn().mockResolvedValue('test-token'),
  };

  jest.mocked(bcrypt.compare).mockResolvedValue(true);

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtServiceMock },
        { provide: ConfigService, useValue: configServiceMock },
        {
          provide: UsersRepository,
          useValue: {
            findByUsername: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(AuthService);
    jwtService = moduleRef.get(JwtService);
    usersRepository = moduleRef.get(UsersRepository);
  });

  it('validates the seed user credentials', async () => {
    usersRepository.findByUsername.mockResolvedValue({
      _id: { toHexString: () => 'user-1' },
      username: 'admin',
      password: 'hashed',
    } as any);

    const user = await service.validateUser('admin', 'admin123');
    expect(user).toEqual({ id: 'user-1', username: 'admin' });
  });

  it('throws on invalid credentials', async () => {
    usersRepository.findByUsername.mockResolvedValue(null);
    await expect(service.validateUser('admin', 'wrong')).rejects.toBeInstanceOf(
      CustomHttpException,
    );
  });

  it('returns token on login', async () => {
    usersRepository.findByUsername.mockResolvedValue({
      _id: { toHexString: () => 'user-1' },
      username: 'admin',
      password: 'hashed',
    } as any);

    const response = await service.login('admin', 'admin123');
    expect(response).toEqual({
      accessToken: 'test-token',
      tokenType: 'Bearer',
      expiresIn: '1h',
    });
    expect(jwtService.signAsync).toHaveBeenCalledTimes(1);
  });
});
