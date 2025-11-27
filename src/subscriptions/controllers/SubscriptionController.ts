import { Request, Response, NextFunction } from 'express';
import { SubscriptionService } from '../services/SubscriptionService';
import { BundleTier, BillingCycle } from '../../domain/entities/SubscriptionBundle';

export class SubscriptionController {
  constructor(private subscriptionService: SubscriptionService) {}

  createSubscription = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId, tier, billingCycle, autoRenew } = req.body;

      if (!userId || !tier || !billingCycle) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'userId, tier, and billingCycle are required',
          },
        });
        return;
      }

      if (!Object.values(BundleTier).includes(tier)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: `Invalid tier. Must be one of: ${Object.values(BundleTier).join(', ')}`,
          },
        });
        return;
      }

      if (!Object.values(BillingCycle).includes(billingCycle)) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: `Invalid billingCycle. Must be one of: ${Object.values(BillingCycle).join(
              ', '
            )}`,
          },
        });
        return;
      }

      const subscription = await this.subscriptionService.createSubscription({
        userId,
        tier,
        billingCycle,
        autoRenew: autoRenew !== undefined ? autoRenew : true,
      });

      res.status(201).json({
        success: true,
        data: subscription,
      });
    } catch (error) {
      next(error);
    }
  };

  cancelSubscription = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { bundleId } = req.params;

      if (!bundleId) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'bundleId is required',
          },
        });
        return;
      }

      const subscription = await this.subscriptionService.cancelSubscription(bundleId);

      res.status(200).json({
        success: true,
        data: subscription,
        message: 'Subscription cancelled. It will remain active until the end of the billing cycle.',
      });
    } catch (error) {
      next(error);
    }
  };

  getUserSubscriptions = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { userId } = req.params;

      if (!userId) {
        res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'userId is required',
          },
        });
        return;
      }

      const subscriptions = await this.subscriptionService.getUserSubscriptions(userId);

      res.status(200).json({
        success: true,
        data: subscriptions,
      });
    } catch (error) {
      next(error);
    }
  };
}

