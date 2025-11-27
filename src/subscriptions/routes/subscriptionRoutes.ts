import { Router } from 'express';
import { SubscriptionController } from '../controllers/SubscriptionController';
import { SubscriptionService } from '../services/SubscriptionService';
import { SubscriptionBundleRepository } from '../repositories/SubscriptionBundleRepository';
import { UserRepository } from '../../chat/repositories/UserRepository';

const router = Router();

// Initialize dependencies
const subscriptionRepository = new SubscriptionBundleRepository();
const userRepository = new UserRepository();
const subscriptionService = new SubscriptionService(subscriptionRepository, userRepository);
const subscriptionController = new SubscriptionController(subscriptionService);

// Routes
router.post('/bundles', subscriptionController.createSubscription);
router.patch('/bundles/:bundleId/cancel', subscriptionController.cancelSubscription);
router.get('/users/:userId/bundles', subscriptionController.getUserSubscriptions);

export default router;

