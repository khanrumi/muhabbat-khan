import 'reflect-metadata';
import express, { Express } from 'express';
import { AppDataSource } from './config/database';
import chatRoutes from './chat/routes/chatRoutes';
import subscriptionRoutes from './subscriptions/routes/subscriptionRoutes';
import { errorHandler } from './middleware/errorHandler';
import { SubscriptionService } from './subscriptions/services/SubscriptionService';
import { SubscriptionBundleRepository } from './subscriptions/repositories/SubscriptionBundleRepository';
import { UserRepository } from './chat/repositories/UserRepository';
import * as dotenv from 'dotenv';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Initialize database and start server
async function startServer(): Promise<void> {
  try {
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    // Start renewal processing job (runs every hour)
    startRenewalProcessingJob();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`Chat API: http://localhost:${PORT}/api/chat`);
      console.log(`Subscriptions API: http://localhost:${PORT}/api/subscriptions`);
    });
  } catch (error) {
    console.error('Error starting server:', error);
    process.exit(1);
  }
}

// Background job to process renewals
function startRenewalProcessingJob(): void {
  const subscriptionRepository = new SubscriptionBundleRepository();
  const userRepository = new UserRepository();
  const subscriptionService = new SubscriptionService(subscriptionRepository, userRepository);

  // Process renewals every hour
  setInterval(async () => {
    try {
      await subscriptionService.processRenewals();
      console.log('Renewal processing completed');
    } catch (error) {
      console.error('Error processing renewals:', error);
    }
  }, 60 * 60 * 1000); // 1 hour

  // Also run immediately on startup
  subscriptionService.processRenewals().catch((error) => {
    console.error('Error processing renewals on startup:', error);
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await AppDataSource.destroy();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await AppDataSource.destroy();
  process.exit(0);
});

startServer();

