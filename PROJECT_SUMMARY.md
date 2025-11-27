# Project Summary

## Requirements Checklist

### Module 1: AI Chat Module ✅

- [x] Accepts a user question
- [x] Returns a mocked OpenAI response
- [x] Stores question, answer, and tokens in the database
- [x] Tracks monthly usage per user (3 free messages per month)
- [x] Supports multiple active bundles per user with different tiers:
  - [x] Basic (10 responses)
  - [x] Pro (100 responses)
  - [x] Enterprise (unlimited)
- [x] Deducts usage from the bundle with the latest remaining quota
- [x] Auto-resets free quota on the 1st of each month
- [x] Throws structured errors if user exceeds quota
- [x] Simulates OpenAI API response time delay (1 second)

### Module 2: Subscription Bundle Module ✅

- [x] Allows users to create subscription bundles (Basic, Pro, Enterprise)
- [x] Choose billing cycle: monthly or yearly
- [x] Toggle auto-renew
- [x] Each subscription includes:
  - [x] maxMessages
  - [x] price
  - [x] startDate
  - [x] endDate
  - [x] renewalDate
- [x] Simulates billing logic:
  - [x] Auto-renews subscriptions if enabled
  - [x] Randomly fails payment 10% of the time, marks subscription inactive
- [x] Supports cancellation:
  - [x] Ends current billing cycle
  - [x] Prevents renewal
  - [x] Preserves usage history

### Architecture ✅

- [x] Clean Architecture (DDD-style)
- [x] Layers: domain/entities, services, repositories, controllers
- [x] Modules organized independently (chat/, subscriptions/)
- [x] TypeScript-first
- [x] Prettier configured
- [x] ESLint configured

## Project Structure

```
Test One/
├── src/
│   ├── domain/              # Domain layer
│   │   ├── entities/        # User, ChatMessage, SubscriptionBundle
│   │   └── errors/          # Custom error classes
│   ├── chat/                # Chat module
│   │   ├── repositories/   # UserRepository, ChatMessageRepository
│   │   ├── services/        # ChatService
│   │   ├── controllers/     # ChatController
│   │   └── routes/          # chatRoutes
│   ├── subscriptions/      # Subscription module
│   │   ├── repositories/   # SubscriptionBundleRepository
│   │   ├── services/        # SubscriptionService
│   │   ├── controllers/     # SubscriptionController
│   │   └── routes/          # subscriptionRoutes
│   ├── config/              # Database configuration
│   ├── middleware/          # Error handler
│   ├── scripts/             # Seed script
│   └── index.ts             # Application entry point
├── package.json
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
├── README.md
├── API_EXAMPLES.md
└── PROJECT_SUMMARY.md
```

## Key Features Implemented

1. **Quota Management**
   - Free quota: 3 messages/month, auto-resets on 1st of month
   - Subscription quotas: Deducted from latest bundle with remaining quota
   - Enterprise: Unlimited (remainingMessages = -1)

2. **Subscription Tiers**
   - Basic: 10 messages, $9.99/month or $99.99/year
   - Pro: 100 messages, $29.99/month or $299.99/year
   - Enterprise: Unlimited, $99.99/month or $999.99/year

3. **Billing & Renewal**
   - Auto-renewal background job (runs every hour)
   - Payment simulation (10% failure rate)
   - Cancellation preserves usage history

4. **Error Handling**
   - Structured error responses
   - Custom error classes (QuotaExceededError, NotFoundError, etc.)

5. **API Delay Simulation**
   - 1 second delay to simulate OpenAI API response time

## Technology Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: TypeORM
- **Code Quality**: ESLint, Prettier

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment: Copy `.env.example` to `.env` and configure
3. Create database: `createdb ai_chat_subscription`
4. Seed database: `npm run seed`
5. Start server: `npm run dev`

## API Endpoints

- `POST /api/chat/messages` - Send chat message
- `POST /api/subscriptions/bundles` - Create subscription
- `GET /api/subscriptions/users/:userId/bundles` - Get user subscriptions
- `PATCH /api/subscriptions/bundles/:bundleId/cancel` - Cancel subscription
- `GET /health` - Health check

## Testing

See `API_EXAMPLES.md` for detailed API usage examples and testing scenarios.

## Notes

- Database synchronization is enabled in development mode
- In production, use migrations instead of `synchronize: true`
- Background renewal job runs every hour
- Free quota resets on the 1st of each month
- Enterprise tier has unlimited messages (not deducted)

