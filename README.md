# AI Chat and Subscription Bundle Management System

A RESTful API system built with TypeScript, Express, and PostgreSQL following Clean Architecture and Domain-Driven Design principles. The system provides AI chat functionality with usage tracking and subscription bundle management.

## Features

### Module 1: AI Chat Module
- Accepts user questions and returns mocked OpenAI responses
- Stores questions, answers, and token usage in the database
- Tracks monthly usage per user:
  - 3 free messages per month per user
  - Auto-resets on the 1st of each month
- Supports multiple active subscription bundles per user:
  - **Basic**: 10 responses
  - **Pro**: 100 responses
  - **Enterprise**: Unlimited responses
- Deducts usage from the bundle with the latest remaining quota
- Throws structured errors when quota is exceeded
- Simulates OpenAI API response delay (1 second)

### Module 2: Subscription Bundle Module
- Create subscription bundles (Basic, Pro, Enterprise)
- Choose billing cycle: monthly or yearly
- Toggle auto-renew functionality
- Each subscription includes:
  - `maxMessages`: Maximum messages allowed
  - `price`: Subscription price
  - `startDate`: Subscription start date
  - `endDate`: Subscription end date
  - `renewalDate`: Next renewal date (if auto-renew enabled)
- Simulates billing logic:
  - Auto-renews subscriptions if enabled
  - Randomly fails payment 10% of the time, marking subscription inactive
- Supports cancellation:
  - Ends at current billing cycle
  - Prevents renewal
  - Preserves usage history

## Architecture

The project follows **Clean Architecture** and **Domain-Driven Design** principles:

```
src/
├── domain/              # Domain layer (entities, errors)
│   ├── entities/        # Domain entities (User, ChatMessage, SubscriptionBundle)
│   └── errors/          # Custom error classes
├── chat/                # Chat module
│   ├── repositories/    # Data access layer
│   ├── services/        # Business logic
│   ├── controllers/     # HTTP handlers
│   └── routes/          # Route definitions
├── subscriptions/       # Subscription module
│   ├── repositories/    # Data access layer
│   ├── services/        # Business logic
│   ├── controllers/     # HTTP handlers
│   └── routes/          # Route definitions
├── config/              # Configuration (database, etc.)
├── middleware/          # Express middleware
└── index.ts             # Application entry point
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd <repository-name>
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=ai_chat_subscription
PORT=3000
NODE_ENV=development
```

4. Create the PostgreSQL database:
```bash
createdb ai_chat_subscription
```

5. Build the project:
```bash
npm run build
```

6. Start the server:
```bash
# Development mode (with hot reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Endpoints

### Health Check
```
GET /health
```

### Chat Module

#### Send a Chat Message
```
POST /api/chat/messages
Content-Type: application/json

{
  "userId": "user-uuid",
  "question": "What is TypeScript?"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "message-uuid",
    "question": "What is TypeScript?",
    "answer": "This is a mocked AI response...",
    "tokensUsed": 45,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (Quota Exceeded):**
```json
{
  "success": false,
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "You have exceeded your free quota and have no active subscription with remaining messages."
  }
}
```

### Subscription Module

#### Create a Subscription Bundle
```
POST /api/subscriptions/bundles
Content-Type: application/json

{
  "userId": "user-uuid",
  "tier": "Basic",
  "billingCycle": "monthly",
  "autoRenew": true
}
```

**Available Tiers:**
- `Basic`: 10 messages, $9.99/month or $99.99/year
- `Pro`: 100 messages, $29.99/month or $299.99/year
- `Enterprise`: Unlimited messages, $99.99/month or $999.99/year

**Available Billing Cycles:**
- `monthly`
- `yearly`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "bundle-uuid",
    "tier": "Basic",
    "maxMessages": 10,
    "remainingMessages": 10,
    "price": 9.99,
    "billingCycle": "monthly",
    "autoRenew": true,
    "isActive": true,
    "startDate": "2024-01-15",
    "endDate": "2024-02-15",
    "renewalDate": "2024-02-15",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Cancel a Subscription
```
PATCH /api/subscriptions/bundles/:bundleId/cancel
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "bundle-uuid",
    "autoRenew": false,
    ...
  },
  "message": "Subscription cancelled. It will remain active until the end of the billing cycle."
}
```

#### Get User Subscriptions
```
GET /api/subscriptions/users/:userId/bundles
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "bundle-uuid",
      "tier": "Pro",
      ...
    }
  ]
}
```

## Usage Flow

1. **Create a User** (manually in database or via a user creation endpoint if added)
2. **Send Chat Messages**:
   - First 3 messages per month use free quota
   - After that, requires an active subscription bundle
3. **Create Subscription Bundle**:
   - Choose tier and billing cycle
   - Bundle becomes active immediately
4. **Usage Tracking**:
   - Messages are deducted from the latest bundle with remaining quota
   - Enterprise tier never deducts (unlimited)
5. **Auto-Renewal**:
   - Background job processes renewals every hour
   - 10% chance of payment failure (random simulation)

## Database Schema

### Users
- `id` (UUID, Primary Key)
- `email` (VARCHAR)
- `name` (VARCHAR)
- `freeMessagesUsedThisMonth` (INT, default: 0)
- `lastFreeQuotaResetDate` (DATE, nullable)
- `createdAt` (TIMESTAMP)

### Chat Messages
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `question` (TEXT)
- `answer` (TEXT)
- `tokensUsed` (INT)
- `usedFreeQuota` (BOOLEAN)
- `bundleId` (UUID, Foreign Key, nullable)
- `createdAt` (TIMESTAMP)

### Subscription Bundles
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `tier` (ENUM: Basic, Pro, Enterprise)
- `maxMessages` (INT, -1 for Enterprise = unlimited)
- `remainingMessages` (INT, -1 for Enterprise = unlimited)
- `price` (DECIMAL)
- `billingCycle` (ENUM: monthly, yearly)
- `autoRenew` (BOOLEAN)
- `isActive` (BOOLEAN)
- `startDate` (DATE)
- `endDate` (DATE)
- `renewalDate` (DATE, nullable)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

## Development

### Code Quality

The project uses:
- **ESLint** for linting
- **Prettier** for code formatting
- **TypeScript** for type safety

Run linting:
```bash
npm run lint
npm run lint:fix
```

Format code:
```bash
npm run format
```

### TypeScript Compilation

Build the project:
```bash
npm run build
```

## Background Jobs

The system includes a background job that:
- Runs every hour
- Processes subscription renewals
- Simulates payment processing (10% failure rate)
- Automatically renews active subscriptions with auto-renew enabled

## Error Handling

The system uses structured error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

**Error Codes:**
- `QUOTA_EXCEEDED`: User has exceeded their quota
- `NO_ACTIVE_SUBSCRIPTION`: No active subscription found
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Request validation failed
- `INTERNAL_ERROR`: Unexpected server error

## Testing

To test the API, you can use tools like:
- **Postman**
- **curl**
- **HTTPie**

Example with curl:
```bash
# Send a chat message
curl -X POST http://localhost:3000/api/chat/messages \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-uuid", "question": "Hello"}'

# Create a subscription
curl -X POST http://localhost:3000/api/subscriptions/bundles \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-uuid", "tier": "Basic", "billingCycle": "monthly", "autoRenew": true}'
```

## Notes

- The system uses TypeORM with database synchronization enabled in development mode
- In production, you should use migrations instead of `synchronize: true`
- The OpenAI API response is mocked with a 1-second delay
- Free quota automatically resets on the 1st of each month
- Enterprise tier subscriptions have unlimited messages (remainingMessages = -1)

## License

MIT

