import { Router } from 'express';
import { ChatController } from '../controllers/ChatController';
import { ChatService } from '../services/ChatService';
import { UserRepository } from '../repositories/UserRepository';
import { ChatMessageRepository } from '../repositories/ChatMessageRepository';
import { SubscriptionBundleRepository } from '../../subscriptions/repositories/SubscriptionBundleRepository';

const router = Router();

// Initialize dependencies
const userRepository = new UserRepository();
const chatMessageRepository = new ChatMessageRepository();
const subscriptionRepository = new SubscriptionBundleRepository();
const chatService = new ChatService(
  userRepository,
  chatMessageRepository,
  subscriptionRepository
);
const chatController = new ChatController(chatService);

// Routes
router.post('/messages', chatController.sendMessage);

export default router;

