import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import { UsersService } from './users.service';
import { UsersRepository } from './users.repository';
import { CustomHttpException } from '@/common/errors/http-exception';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}));

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<UsersRepository>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: {
            findByUsername: jest.fn(),
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
    repository = moduleRef.get(UsersRepository);
    jest.mocked(bcrypt.hash).mockResolvedValue('hashed');
  });

  it('creates a user', async () => {
    repository.findByUsername.mockResolvedValue(null);
    repository.create.mockResolvedValue({
      _id: { toHexString: () => 'user-1' },
      username: 'admin',
      isActive: true,
      createdAt: new Date('2025-01-01T00:00:00.000Z'),
      updatedAt: new Date('2025-01-02T00:00:00.000Z'),
    } as any);

    const response = await service.create({
      username: 'admin',
      password: 'secret123',
    });

    expect(response).toEqual({
      id: 'user-1',
      username: 'admin',
      isActive: true,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-02T00:00:00.000Z',
    });
  });

  it('throws on duplicate username', async () => {
    repository.findByUsername.mockResolvedValue({} as any);

    await expect(
      service.create({ username: 'admin', password: 'secret123' }),
    ).rejects.toBeInstanceOf(CustomHttpException);
  });
});
