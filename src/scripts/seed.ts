import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import { User } from '../domain/entities/User';
import { SubscriptionBundle, BundleTier, BillingCycle } from '../domain/entities/SubscriptionBundle';

async function seed() {
  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const bundleRepository = AppDataSource.getRepository(SubscriptionBundle);

    // Create a test user
    const testUser = new User();
    testUser.email = 'test@example.com';
    testUser.name = 'Test User';
    testUser.freeMessagesUsedThisMonth = 0;
    testUser.lastFreeQuotaResetDate = null;

    const savedUser = await userRepository.save(testUser);
    console.log('Created test user:', savedUser.id);

    // Create a sample subscription bundle
    const testBundle = new SubscriptionBundle();
    testBundle.userId = savedUser.id;
    testBundle.user = savedUser;
    testBundle.tier = BundleTier.PRO;
    testBundle.maxMessages = 100;
    testBundle.remainingMessages = 100;
    testBundle.price = 29.99;
    testBundle.billingCycle = BillingCycle.MONTHLY;
    testBundle.autoRenew = true;
    testBundle.isActive = true;
    testBundle.startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 1);
    testBundle.endDate = endDate;
    testBundle.renewalDate = endDate;

    const savedBundle = await bundleRepository.save(testBundle);
    console.log('Created test subscription bundle:', savedBundle.id);

    console.log('\nSeed data created successfully!');
    console.log('Test User ID:', savedUser.id);
    console.log('Test Bundle ID:', savedBundle.id);
    console.log('\nYou can now use these IDs to test the API endpoints.');

    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();

