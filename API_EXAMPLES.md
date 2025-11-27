# API Usage Examples

This document provides practical examples of how to use the API endpoints.

## Prerequisites

1. Start the server: `npm run dev`
2. Run the seed script to create a test user: `npm run seed`
3. Note the User ID and Bundle ID from the seed output

## Example 1: Send Chat Messages (Using Free Quota)

```bash
# Replace USER_ID with the ID from seed output
curl -X POST http://localhost:3000/api/chat/messages \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "question": "What is TypeScript?"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "message-uuid",
    "question": "What is TypeScript?",
    "answer": "This is a mocked AI response to your question: \"What is TypeScript?\". The AI has processed your request and provided this simulated answer.",
    "tokensUsed": 45,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

You can send up to 3 messages per month using the free quota.

## Example 2: Create a Basic Subscription

```bash
curl -X POST http://localhost:3000/api/subscriptions/bundles \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "tier": "Basic",
    "billingCycle": "monthly",
    "autoRenew": true
  }'
```

**Available Tiers:**
- `"Basic"` - 10 messages
- `"Pro"` - 100 messages
- `"Enterprise"` - Unlimited messages

**Available Billing Cycles:**
- `"monthly"`
- `"yearly"`

## Example 3: Create a Pro Subscription (Yearly)

```bash
curl -X POST http://localhost:3000/api/subscriptions/bundles \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "tier": "Pro",
    "billingCycle": "yearly",
    "autoRenew": true
  }'
```

## Example 4: Create an Enterprise Subscription

```bash
curl -X POST http://localhost:3000/api/subscriptions/bundles \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "tier": "Enterprise",
    "billingCycle": "monthly",
    "autoRenew": false
  }'
```

## Example 5: Get User Subscriptions

```bash
curl http://localhost:3000/api/subscriptions/users/USER_ID/bundles
```

## Example 6: Cancel a Subscription

```bash
# Replace BUNDLE_ID with the subscription bundle ID
curl -X PATCH http://localhost:3000/api/subscriptions/bundles/BUNDLE_ID/cancel
```

**Note:** The subscription remains active until the end of the billing cycle, but will not auto-renew.

## Example 7: Send Messages After Free Quota (Using Subscription)

After using your 3 free messages, subsequent messages will use your subscription bundle:

```bash
# This will use the subscription bundle if free quota is exhausted
curl -X POST http://localhost:3000/api/chat/messages \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER_ID",
    "question": "How does the subscription system work?"
  }'
```

## Example 8: Quota Exceeded Error

If you've exhausted both free quota and subscription quota, you'll receive:

```json
{
  "success": false,
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "You have exceeded your free quota and have no active subscription with remaining messages."
  }
}
```

## Testing Scenarios

### Scenario 1: Free Quota Usage
1. Create a user (via seed script)
2. Send 3 messages - all should use free quota
3. Send 4th message - should fail with QUOTA_EXCEEDED (unless you have a subscription)

### Scenario 2: Subscription Usage
1. Create a user
2. Create a Basic subscription (10 messages)
3. Send messages - they should use the subscription bundle
4. After 10 messages, you'll need to create another bundle or wait for renewal

### Scenario 3: Multiple Active Bundles
1. Create a user
2. Create a Basic subscription
3. Create a Pro subscription
4. Send messages - they should use the Pro subscription (latest with remaining quota)

### Scenario 4: Enterprise Unlimited
1. Create a user
2. Create an Enterprise subscription
3. Send unlimited messages - none will be deducted

## Using Postman

1. Import the following collection structure:
   - **POST** `/api/chat/messages`
   - **POST** `/api/subscriptions/bundles`
   - **GET** `/api/subscriptions/users/:userId/bundles`
   - **PATCH** `/api/subscriptions/bundles/:bundleId/cancel`

2. Set environment variables:
   - `base_url`: `http://localhost:3000`
   - `user_id`: (from seed output)
   - `bundle_id`: (from subscription creation)

## Using HTTPie

```bash
# Install HTTPie: pip install httpie

# Send message
http POST localhost:3000/api/chat/messages userId=USER_ID question="Hello"

# Create subscription
http POST localhost:3000/api/subscriptions/bundles \
  userId=USER_ID \
  tier=Pro \
  billingCycle=monthly \
  autoRenew:=true
```

