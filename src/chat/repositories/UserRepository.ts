import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { User } from '../../domain/entities/User';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
  updateFreeQuota(userId: string, count: number, resetDate: Date): Promise<void>;
}

export class UserRepository implements IUserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async findById(id: string): Promise<User | null> {
    return this.repository.findOne({ where: { id } });
  }

  async save(user: User): Promise<User> {
    return this.repository.save(user);
  }

  async updateFreeQuota(userId: string, count: number, resetDate: Date): Promise<void> {
    await this.repository.update(userId, {
      freeMessagesUsedThisMonth: count,
      lastFreeQuotaResetDate: resetDate,
    });
  }
}

