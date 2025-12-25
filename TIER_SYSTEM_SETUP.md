# Revidify User Tier & Subscription System

## Overview
Complete implementation of user tiers, subscription management, billing integration, and admin controls.

---

## 🎯 User Tiers

### FREE (Default)
- **Videos**: 3/month
- **Tokens**: 1,000/month
- **Price**: $0
- **Features**: Basic styles, Standard quality

### STARTER
- **Videos**: 15/month
- **Tokens**: 5,000/month
- **Price**: $29/month
- **Features**: All styles, HD quality, Priority support

### PRO
- **Videos**: 50/month
- **Tokens**: 20,000/month
- **Price**: $99/month
- **Features**: All styles, 4K quality, Priority support, Custom branding

### ENTERPRISE
- **Videos**: 200/month
- **Tokens**: 100,000/month
- **Price**: $299/month
- **Features**: All features + API access, Dedicated support

### ADMIN (Special)
- **Videos**: ∞ Unlimited
- **Tokens**: ∞ Unlimited
- **Price**: N/A
- **Features**: Full platform access, User management

---

## 🔧 Database Setup

### 1. Run Initial Migration
The user tier system is already set up via migrations. The following was created:

```sql
-- User role enum
CREATE TYPE user_role AS ENUM ('FREE', 'STARTER', 'PRO', 'ENTERPRISE', 'ADMIN');

-- Profiles table updates
ALTER TABLE profiles 
ADD COLUMN user_role user_role NOT NULL DEFAULT 'FREE',
ADD COLUMN subscription_status text CHECK (subscription_status IN ('active', 'inactive', 'cancelled')),
ADD COLUMN subscription_plan text;
```

### 2. Create an Admin User
Run this SQL in Supabase SQL Editor:

```sql
UPDATE profiles 
SET user_role = 'ADMIN',
    subscription_plan = 'Admin Access',
    subscription_status = 'active'
WHERE email = 'your-email@example.com';
```

### 3. Token Allocation
Monthly token allocations are automatically managed:
- Resets on the 1st of each month
- Rollover tokens from previous month (if not used)
- Tracked in `profiles.videos_remaining`, `tokens_remaining`, `videos_rollover`, `tokens_rollover`

---

## 💳 Stripe Integration Setup

### 1. Install Stripe CLI (for webhook testing)
```bash
npm install stripe
# Install Stripe CLI: https://stripe.com/docs/stripe-cli
```

### 2. Environment Variables
Add to `.env.local`:

```bash
# Stripe Keys (get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# Stripe Webhook Secret (get from CLI or Dashboard)
STRIPE_WEBHOOK_SECRET=whsec_...

# Stripe Price IDs (create products in Stripe Dashboard)
STRIPE_STARTER_PRICE_ID=price_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_ENTERPRISE_PRICE_ID=price_...
```

### 3. Create Stripe Products & Prices
In Stripe Dashboard (https://dashboard.stripe.com/products):

**STARTER Plan:**
- Name: "Revidify Starter"
- Price: $29/month
- Copy the Price ID → `STRIPE_STARTER_PRICE_ID`

**PRO Plan:**
- Name: "Revidify Pro"
- Price: $99/month
- Copy the Price ID → `STRIPE_PRO_PRICE_ID`

**ENTERPRISE Plan:**
- Name: "Revidify Enterprise"
- Price: $299/month
- Copy the Price ID → `STRIPE_ENTERPRISE_PRICE_ID`

### 4. Set Up Webhook Endpoint
In Stripe Dashboard (https://dashboard.stripe.com/webhooks):

1. Click "Add endpoint"
2. Endpoint URL: `https://your-domain.com/api/stripe/webhook`
3. Listen to events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copy the Signing Secret → `STRIPE_WEBHOOK_SECRET`

### 5. Test Webhooks Locally
```bash
# Forward Stripe webhooks to local dev server
stripe listen --forward-to localhost:3000/api/stripe/webhook

# Use the webhook signing secret from CLI output
```

---

## 🎨 UI Components

### TokenBalanceDisplay
Shows current tier badge and token/video balance:
```tsx
import { TokenBalanceDisplay } from "@/components/TokenBalanceDisplay";

<TokenBalanceDisplay />
```

### TierBadge
Shows user's subscription tier with icon:
```tsx
import { TierBadge } from "@/components/TierBadge";

<TierBadge tier="PRO" />
```

### UpgradePrompt
Modal dialog prompting users to upgrade:
```tsx
import { UpgradePrompt } from "@/components/UpgradePrompt";

<UpgradePrompt
  isOpen={showUpgrade}
  onClose={() => setShowUpgrade(false)}
  reason="You've used all your monthly videos"
  currentTier="FREE"
/>
```

---

## 🔐 Feature Gating

### In Components
```tsx
import { canGenerateVideo, getUserTier, isAdmin } from "@/services/tokenService";

// Check if user can generate video
const canGenerate = await canGenerateVideo();
if (!canGenerate) {
  setShowUpgradePrompt(true);
  return;
}

// Check admin status
const admin = await isAdmin();
if (admin) {
  // Show admin features
}

// Get tier limits
const tier = await getUserTier();
console.log(tier.videoLimit); // 3, 15, 50, 200, or -1 (unlimited)
```

### Token Deduction
```tsx
import { deductTokens } from "@/services/tokenService";

// Deduct tokens for an action
const success = await deductTokens(50, "Image Generation");
if (!success) {
  toast({
    title: "Insufficient Tokens",
    description: "Please upgrade your plan",
    variant: "destructive"
  });
}
```

---

## 📊 Admin Dashboard

### Access
- URL: `/admin/users`
- Requires: `ADMIN` role
- Automatically redirects non-admins

### Features
1. **View All Users** - List with search/filter
2. **Manage Tiers** - Upgrade/downgrade any user
3. **View Usage** - See token/video consumption
4. **Subscription Status** - Active, inactive, cancelled

---

## 🚀 User Flows

### 1. Upgrade Flow
```
User clicks "Upgrade" → 
  Pricing page (/pricing) → 
  Select plan → 
  Stripe Checkout → 
  Payment → 
  Webhook updates user_role → 
  User redirected to profile → 
  New tier activated
```

### 2. Downgrade Flow
```
Admin dashboard → 
  Find user → 
  Select tier → 
  Update → 
  User sees new limits
```

### 3. Token Depletion Flow
```
User attempts action → 
  Check tokens → 
  Insufficient → 
  Show UpgradePrompt → 
  User upgrades or waits for reset
```

---

## 🧪 Testing

### Test Stripe Integration
Use Stripe test cards: https://stripe.com/docs/testing

**Successful Payment:**
```
Card: 4242 4242 4242 4242
Expiry: Any future date
CVC: Any 3 digits
```

**Declined Payment:**
```
Card: 4000 0000 0000 0002
```

### Test Tier Changes
1. Create test user with FREE tier
2. Run SQL to upgrade to STARTER:
   ```sql
   UPDATE profiles SET user_role = 'STARTER' WHERE email = 'test@example.com';
   ```
3. Verify token limits updated
4. Test feature gating

---

## 📝 API Endpoints

### Create Checkout Session
```
POST /api/stripe/create-checkout-session
Body: {
  targetRole: "STARTER" | "PRO" | "ENTERPRISE",
  billingCycle: "monthly" | "yearly",
  successUrl: "https://...",
  cancelUrl: "https://..."
}
```

### Webhook Handler
```
POST /api/stripe/webhook
Headers: { stripe-signature: "..." }
Body: Stripe event JSON
```

---

## 🔍 Debugging

### Check User Tier
```sql
SELECT email, user_role, subscription_status, videos_remaining, tokens_remaining 
FROM profiles 
WHERE email = 'user@example.com';
```

### View Token Transactions
```sql
SELECT * FROM token_transactions 
WHERE user_id = 'user-uuid' 
ORDER BY created_at DESC 
LIMIT 10;
```

### Reset Monthly Tokens (Manual)
```sql
UPDATE profiles 
SET videos_remaining = 
  CASE user_role
    WHEN 'FREE' THEN 3
    WHEN 'STARTER' THEN 15
    WHEN 'PRO' THEN 50
    WHEN 'ENTERPRISE' THEN 200
    WHEN 'ADMIN' THEN -1
  END,
  tokens_remaining = 
  CASE user_role
    WHEN 'FREE' THEN 1000
    WHEN 'STARTER' THEN 5000
    WHEN 'PRO' THEN 20000
    WHEN 'ENTERPRISE' THEN 100000
    WHEN 'ADMIN' THEN -1
  END
WHERE email = 'user@example.com';
```

---

## 🎯 Next Steps

1. ✅ Set up Stripe account and get API keys
2. ✅ Create Stripe products and prices
3. ✅ Configure webhook endpoint
4. ✅ Create an admin user
5. ✅ Test upgrade flow end-to-end
6. ✅ Test feature gating in UI
7. ✅ Set up monthly token reset cron job (optional)

---

## 🆘 Troubleshooting

### "Insufficient tokens" but user has tokens
- Check `tokens_remaining` in database
- Verify token cost matches `TOKEN_COSTS` constant
- Check `token_transactions` table for recent deductions

### Stripe webhook not working
- Verify `STRIPE_WEBHOOK_SECRET` is correct
- Check webhook signature validation
- Test with Stripe CLI: `stripe trigger checkout.session.completed`

### User not upgraded after payment
- Check webhook logs in Stripe Dashboard
- Verify `checkout.session.completed` event is being received
- Check server logs for webhook processing errors

---

## 📚 Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Supabase RLS Policies](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)