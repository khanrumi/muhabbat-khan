import { Repository } from 'typeorm';
import { AppDataSource } from '../../config/database';
import { SubscriptionBundle, BundleTier } from '../../domain/entities/SubscriptionBundle';

export interface ISubscriptionBundleRepository {
  save(bundle: SubscriptionBundle): Promise<SubscriptionBundle>;
  findById(id: string): Promise<SubscriptionBundle | null>;
  findByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findActiveByUserId(userId: string): Promise<SubscriptionBundle[]>;
  findLatestWithRemainingQuota(userId: string): Promise<SubscriptionBundle | null>;
  updateRemainingMessages(bundleId: string, remaining: number): Promise<void>;
  updateActiveStatus(bundleId: string, isActive: boolean): Promise<void>;
  findBundlesNeedingRenewal(): Promise<SubscriptionBundle[]>;
}

export class SubscriptionBundleRepository implements ISubscriptionBundleRepository {
  private repository: Repository<SubscriptionBundle>;

  constructor() {
    this.repository = AppDataSource.getRepository(SubscriptionBundle);
  }

  async save(bundle: SubscriptionBundle): Promise<SubscriptionBundle> {
    return this.repository.save(bundle);
  }

  async findById(id: string): Promise<SubscriptionBundle | null> {
    return this.repository.findOne({ where: { id } });
  }

  async findByUserId(userId: string): Promise<SubscriptionBundle[]> {
    return this.repository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveByUserId(userId: string): Promise<SubscriptionBundle[]> {
    return this.repository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findLatestWithRemainingQuota(userId: string): Promise<SubscriptionBundle | null> {
    // Find bundles with remaining quota (Enterprise has -1 for unlimited)
    return this.repository
      .createQueryBuilder('bundle')
      .where('bundle.userId = :userId', { userId })
      .andWhere('bundle.isActive = :isActive', { isActive: true })
      .andWhere('(bundle.remainingMessages > :remaining OR bundle.remainingMessages = :unlimited)', {
        remaining: 0,
        unlimited: -1,
      })
      .orderBy('bundle.createdAt', 'DESC')
      .getOne();
  }

  async updateRemainingMessages(bundleId: string, remaining: number): Promise<void> {
    await this.repository.update(bundleId, { remainingMessages: remaining });
  }

  async updateActiveStatus(bundleId: string, isActive: boolean): Promise<void> {
    await this.repository.update(bundleId, { isActive });
  }

  async findBundlesNeedingRenewal(): Promise<SubscriptionBundle[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return this.repository
      .createQueryBuilder('bundle')
      .where('bundle.autoRenew = :autoRenew', { autoRenew: true })
      .andWhere('bundle.isActive = :isActive', { isActive: true })
      .andWhere('bundle.endDate <= :today', { today })
      .getMany();
  }
}

