import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async create(data: Partial<UserDocument>): Promise<UserDocument> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async findByUsername(
    username: string,
    includePassword = false,
  ): Promise<UserDocument | null> {
    const user = await this.repo.findOne({ where: { username, isActive: true } });
    if (!user) {
      return null;
    }
    if (!includePassword) {
      delete (user as Partial<UserDocument>).password;
    }
    return user;
  }
}
