import { SubscriptionBundleRepository } from '../repositories/SubscriptionBundleRepository';
import { UserRepository } from '../../chat/repositories/UserRepository';
import {
  SubscriptionBundle,
  BundleTier,
  BillingCycle,
} from '../../domain/entities/SubscriptionBundle';
import { NotFoundError, ValidationError } from '../../domain/errors/AppError';

export interface CreateSubscriptionRequest {
  userId: string;
  tier: BundleTier;
  billingCycle: BillingCycle;
  autoRenew: boolean;
}

export interface SubscriptionResponse {
  id: string;
  tier: BundleTier;
  maxMessages: number;
  remainingMessages: number;
  price: number;
  billingCycle: BillingCycle;
  autoRenew: boolean;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  renewalDate: Date | null;
  createdAt: Date;
}

export interface ISubscriptionService {
  createSubscription(request: CreateSubscriptionRequest): Promise<SubscriptionResponse>;
  cancelSubscription(bundleId: string): Promise<SubscriptionResponse>;
  getUserSubscriptions(userId: string): Promise<SubscriptionResponse[]>;
  processRenewals(): Promise<void>;
  simulatePaymentFailure(bundleId: string): Promise<void>;
}

export class SubscriptionService implements ISubscriptionService {
  private readonly TIER_CONFIG = {
    [BundleTier.BASIC]: { maxMessages: 10, price: { monthly: 9.99, yearly: 99.99 } },
    [BundleTier.PRO]: { maxMessages: 100, price: { monthly: 29.99, yearly: 299.99 } },
    [BundleTier.ENTERPRISE]: {
      maxMessages: -1, // Unlimited
      price: { monthly: 99.99, yearly: 999.99 },
    },
  };

  constructor(
    private subscriptionRepository: SubscriptionBundleRepository,
    private userRepository: UserRepository
  ) {}

  async createSubscription(request: CreateSubscriptionRequest): Promise<SubscriptionResponse> {
    // Validate user exists
    const user = await this.userRepository.findById(request.userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Validate tier
    if (!Object.values(BundleTier).includes(request.tier)) {
      throw new ValidationError('Invalid bundle tier');
    }

    // Validate billing cycle
    if (!Object.values(BillingCycle).includes(request.billingCycle)) {
      throw new ValidationError('Invalid billing cycle');
    }

    // Get tier configuration
    const tierConfig = this.TIER_CONFIG[request.tier];
    const price = tierConfig.price[request.billingCycle];

    // Calculate dates
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    if (request.billingCycle === BillingCycle.MONTHLY) {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    const renewalDate = request.autoRenew ? new Date(endDate) : null;

    // Create subscription bundle
    const bundle = new SubscriptionBundle();
    bundle.userId = request.userId;
    bundle.user = user;
    bundle.tier = request.tier;
    bundle.maxMessages = tierConfig.maxMessages;
    bundle.remainingMessages = tierConfig.maxMessages;
    bundle.price = price;
    bundle.billingCycle = request.billingCycle;
    bundle.autoRenew = request.autoRenew;
    bundle.isActive = true;
    bundle.startDate = startDate;
    bundle.endDate = endDate;
    bundle.renewalDate = renewalDate;

    const savedBundle = await this.subscriptionRepository.save(bundle);

    return this.mapToResponse(savedBundle);
  }

  async cancelSubscription(bundleId: string): Promise<SubscriptionResponse> {
    const bundle = await this.subscriptionRepository.findById(bundleId);
    if (!bundle) {
      throw new NotFoundError('Subscription bundle');
    }

    // Disable auto-renew and mark as inactive at end of billing cycle
    bundle.autoRenew = false;
    // Keep isActive true until endDate, but prevent renewal

    const updatedBundle = await this.subscriptionRepository.save(bundle);

    return this.mapToResponse(updatedBundle);
  }

  async getUserSubscriptions(userId: string): Promise<SubscriptionResponse[]> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    const bundles = await this.subscriptionRepository.findByUserId(userId);
    return bundles.map((bundle) => this.mapToResponse(bundle));
  }

  async processRenewals(): Promise<void> {
    const bundlesNeedingRenewal = await this.subscriptionRepository.findBundlesNeedingRenewal();

    for (const bundle of bundlesNeedingRenewal) {
      // Simulate payment (randomly fail 10% of the time)
      const paymentSuccess = Math.random() > 0.1;

      if (paymentSuccess) {
        // Renew subscription
        const newStartDate = new Date(bundle.endDate);
        newStartDate.setHours(0, 0, 0, 0);

        const newEndDate = new Date(newStartDate);
        if (bundle.billingCycle === BillingCycle.MONTHLY) {
          newEndDate.setMonth(newEndDate.getMonth() + 1);
        } else {
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
        }

        const tierConfig = this.TIER_CONFIG[bundle.tier];

        bundle.startDate = newStartDate;
        bundle.endDate = newEndDate;
        bundle.renewalDate = bundle.autoRenew ? newEndDate : null;
        // Reset remaining messages (Enterprise stays at -1 for unlimited)
        bundle.remainingMessages = tierConfig.maxMessages;
        bundle.isActive = true;

        await this.subscriptionRepository.save(bundle);
      } else {
        // Payment failed - mark as inactive
        await this.subscriptionRepository.updateActiveStatus(bundle.id, false);
      }
    }
  }

  async simulatePaymentFailure(bundleId: string): Promise<void> {
    const bundle = await this.subscriptionRepository.findById(bundleId);
    if (!bundle) {
      throw new NotFoundError('Subscription bundle');
    }

    await this.subscriptionRepository.updateActiveStatus(bundle.id, false);
  }

  private mapToResponse(bundle: SubscriptionBundle): SubscriptionResponse {
    return {
      id: bundle.id,
      tier: bundle.tier,
      maxMessages: bundle.maxMessages,
      remainingMessages: bundle.remainingMessages,
      price: Number(bundle.price),
      billingCycle: bundle.billingCycle,
      autoRenew: bundle.autoRenew,
      isActive: bundle.isActive,
      startDate: bundle.startDate,
      endDate: bundle.endDate,
      renewalDate: bundle.renewalDate,
      createdAt: bundle.createdAt,
    };
  }
}

