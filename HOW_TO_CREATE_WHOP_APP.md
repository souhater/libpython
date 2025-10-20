# How to Create a Whop App: Complete Guide

This guide walks you through creating a Whop app from scratch, using Fraud Shield Verifier as a reference implementation.

## 📖 Table of Contents

1. [Understanding Whop Apps](#understanding-whop-apps)
2. [Prerequisites](#prerequisites)
3. [Step-by-Step Tutorial](#step-by-step-tutorial)
4. [Whop Developer Portal Setup](#whop-developer-portal-setup)
5. [Building Your App](#building-your-app)
6. [Testing Your App](#testing-your-app)
7. [Deploying Your App](#deploying-your-app)
8. [Publishing to Whop Marketplace](#publishing-to-whop-marketplace)

---

## Understanding Whop Apps

### What is a Whop App?

Whop apps are third-party applications that integrate with the Whop platform to extend functionality for creators and their customers. Apps can:

- Access Whop's API to read/write data
- Receive webhook events in real-time
- Provide custom dashboards and interfaces
- Automate workflows and processes
- Integrate with external services

### Types of Whop Apps

1. **Analytics Apps**: Track sales, memberships, and user behavior
2. **Security Apps**: Fraud prevention, access control (like Fraud Shield)
3. **Marketing Apps**: Email campaigns, social media automation
4. **Customer Management**: CRM, support tickets, onboarding
5. **Content Apps**: Course delivery, content protection
6. **Payment Apps**: Invoicing, subscription management

---

## Prerequisites

Before you start, ensure you have:

### Required
- ✅ Whop account (creator/company account)
- ✅ Node.js 18 or higher installed
- ✅ Basic knowledge of JavaScript/TypeScript
- ✅ Understanding of REST APIs and webhooks
- ✅ Git installed on your machine

### Recommended
- 💡 Experience with Next.js or React
- 💡 Understanding of OAuth 2.0
- 💡 Basic database knowledge (PostgreSQL, MongoDB, etc.)
- 💡 Deployment experience (Vercel, AWS, etc.)

---

## Step-by-Step Tutorial

### Step 1: Set Up Your Development Environment

```bash
# Create a new Next.js project
npx create-next-app@latest my-whop-app --typescript --tailwind --app

# Navigate to project directory
cd my-whop-app

# Install Whop SDK and dependencies
npm install axios date-fns
npm install -D @types/node
```

### Step 2: Configure Your Project Structure

Create the following directory structure:

```
my-whop-app/
├── lib/                 # Business logic
│   └── whop.ts         # Whop API client
├── pages/
│   ├── api/            # API routes
│   │   └── webhook.ts  # Webhook handler
│   └── index.tsx       # Main dashboard
├── types/              # TypeScript types
│   └── index.ts
└── .env.example        # Environment template
```

### Step 3: Create Environment Configuration

Create `.env.example`:

```env
# Whop API Configuration
WHOP_API_KEY=
WHOP_CLIENT_ID=
WHOP_CLIENT_SECRET=
WHOP_WEBHOOK_SECRET=

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### Step 4: Build Whop API Client

Create `lib/whop.ts`:

```typescript
import axios from 'axios';

const WHOP_API_BASE = 'https://api.whop.com/v1';

export class WhopClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async getUser(userId: string) {
    const response = await axios.get(
      `${WHOP_API_BASE}/users/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      }
    );
    return response.data;
  }

  async getPayment(paymentId: string) {
    const response = await axios.get(
      `${WHOP_API_BASE}/payments/${paymentId}`,
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      }
    );
    return response.data;
  }

  verifyWebhook(signature: string, payload: string): boolean {
    // Implement signature verification
    // Use WHOP_WEBHOOK_SECRET to verify authenticity
    return true;
  }
}

export const whopClient = new WhopClient(
  process.env.WHOP_API_KEY || ''
);
```

### Step 5: Create Webhook Handler

Create `pages/api/webhook.ts`:

```typescript
import type { NextApiRequest, NextApiResponse } from 'next';
import { whopClient } from '@/lib/whop';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify webhook signature
    const signature = req.headers['x-whop-signature'] as string;
    const isValid = whopClient.verifyWebhook(
      signature,
      JSON.stringify(req.body)
    );

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const event = req.body;

    // Handle different event types
    switch (event.type) {
      case 'payment.succeeded':
        await handlePaymentSucceeded(event.data);
        break;
      case 'membership.created':
        await handleMembershipCreated(event.data);
        break;
      default:
        console.log(`Unhandled event: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function handlePaymentSucceeded(data: any) {
  console.log('Payment succeeded:', data.id);
  // Your custom logic here
}

async function handleMembershipCreated(data: any) {
  console.log('Membership created:', data.id);
  // Your custom logic here
}
```

### Step 6: Build Your Dashboard

Create `pages/index.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    // Fetch your app's statistics
    const response = await fetch('/api/stats');
    const data = await response.json();
    setStats(data);
  };

  return (
    <>
      <Head>
        <title>My Whop App</title>
      </Head>

      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold mb-8">
            My Whop App Dashboard
          </h1>
          
          {/* Your dashboard content */}
        </div>
      </main>
    </>
  );
}
```

---

## Whop Developer Portal Setup

### Step 1: Access Developer Portal

1. Log in to your Whop account
2. Navigate to [https://whop.com/developers](https://whop.com/developers)
3. Click "Create New App"

### Step 2: Fill in App Details

**Basic Information:**
- **App Name**: Your app's name (e.g., "Fraud Shield Verifier")
- **Description**: What your app does (1-2 sentences)
- **Category**: Select appropriate category
- **Website**: Your app's homepage URL
- **Support Email**: Contact email for users

**Technical Information:**
- **Redirect URLs**: OAuth callback URLs
  - Development: `http://localhost:3000/api/auth/callback`
  - Production: `https://yourapp.com/api/auth/callback`

### Step 3: Configure OAuth Scopes

Select the permissions your app needs:

**Common Scopes:**
- `read:user` - Read user profile information
- `read:payments` - Access payment data
- `write:payments` - Process refunds
- `read:memberships` - View membership data
- `write:memberships` - Modify memberships
- `read:products` - View product information

**Example for Fraud Shield:**
```
read:payments
read:users
write:users (for blocking)
write:payments (for refunds)
read:memberships
```

### Step 4: Set Up Webhooks

1. Go to "Webhooks" section in your app settings
2. Add webhook endpoint URL:
   - Development: `https://your-ngrok-url.ngrok.io/api/webhook`
   - Production: `https://yourapp.com/api/webhook`

3. Subscribe to events:
   - `payment.created`
   - `payment.succeeded`
   - `payment.failed`
   - `membership.created`
   - `membership.updated`
   - `membership.deleted`
   - `user.created`

### Step 5: Get Your API Credentials

After creating your app, you'll receive:

1. **API Key**: For server-to-server requests
2. **Client ID**: For OAuth flows
3. **Client Secret**: Keep this secure!
4. **Webhook Secret**: For verifying webhook authenticity

Copy these to your `.env.local` file:

```env
WHOP_API_KEY=whop_sk_...
WHOP_CLIENT_ID=client_...
WHOP_CLIENT_SECRET=secret_...
WHOP_WEBHOOK_SECRET=whsec_...
```

---

## Building Your App

### Essential Features Every Whop App Should Have

#### 1. Authentication & Authorization

Implement OAuth 2.0 flow:

```typescript
// pages/api/auth/login.ts
export default function handler(req, res) {
  const authUrl = `https://whop.com/oauth/authorize?client_id=${process.env.WHOP_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.NEXT_PUBLIC_APP_URL + '/api/auth/callback')}&scope=read:user`;
  
  res.redirect(authUrl);
}

// pages/api/auth/callback.ts
export default async function handler(req, res) {
  const { code } = req.query;
  
  // Exchange code for access token
  const tokenResponse = await fetch('https://whop.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.WHOP_CLIENT_ID,
      client_secret: process.env.WHOP_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    }),
  });
  
  const { access_token } = await tokenResponse.json();
  
  // Store token securely and redirect to dashboard
  res.redirect('/dashboard');
}
```

#### 2. Webhook Security

Always verify webhook signatures:

```typescript
import crypto from 'crypto';

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const hmac = crypto.createHmac('sha256', secret);
  const digest = hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(digest)
  );
}
```

#### 3. Error Handling

Implement proper error handling:

```typescript
try {
  const data = await whopClient.getUser(userId);
  return data;
} catch (error) {
  if (error.response?.status === 401) {
    // Handle unauthorized
  } else if (error.response?.status === 404) {
    // Handle not found
  } else {
    // Handle other errors
  }
  throw error;
}
```

#### 4. Rate Limiting

Implement rate limiting to prevent abuse:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
```

---

## Testing Your App

### Local Testing with ngrok

1. Install ngrok:
```bash
npm install -g ngrok
```

2. Start your Next.js app:
```bash
npm run dev
```

3. Expose local server:
```bash
ngrok http 3000
```

4. Update webhook URL in Whop Developer Portal with ngrok URL

### Test Webhook Manually

```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-whop-signature: test_sig" \
  -d '{
    "type": "payment.succeeded",
    "data": {
      "id": "payment_123",
      "amount": 99.99,
      "user_id": "user_456"
    }
  }'
```

### Automated Testing

Create tests with Jest:

```typescript
// __tests__/webhook.test.ts
import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/webhook';

describe('/api/webhook', () => {
  it('handles payment.succeeded event', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        type: 'payment.succeeded',
        data: { id: 'payment_123' },
      },
    });

    await handler(req, res);

    expect(res._getStatusCode()).toBe(200);
  });
});
```

---

## Deploying Your App

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI:**
```bash
npm install -g vercel
```

2. **Deploy:**
```bash
vercel
```

3. **Add Environment Variables:**
   - Go to Vercel dashboard
   - Navigate to your project settings
   - Add all environment variables from `.env.local`

4. **Update Whop App Settings:**
   - Update webhook URL to your Vercel domain
   - Update redirect URLs for OAuth

### Deploy to AWS

```bash
# Install Serverless Framework
npm install -g serverless

# Deploy
serverless deploy
```

### Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

---

## Publishing to Whop Marketplace

### Step 1: Complete Your App Profile

In the Whop Developer Portal:

1. **App Branding:**
   - Upload app icon (512x512px)
   - Add screenshots (at least 3)
   - Write detailed description
   - Add feature list

2. **Pricing:**
   - Set up pricing tiers
   - Configure free trial (optional)
   - Set up billing

3. **Support:**
   - Add documentation URL
   - Provide support email
   - Link to Discord/Slack community

### Step 2: Create App Manifest

Create `whop.json`:

```json
{
  "name": "Your App Name",
  "description": "Brief description",
  "version": "1.0.0",
  "author": "Your Name/Company",
  "homepage": "https://yourapp.com",
  "icon": "https://yourapp.com/icon.png",
  "categories": ["security", "analytics"],
  "scopes": [
    "read:payments",
    "read:users"
  ],
  "webhooks": [
    "payment.succeeded",
    "membership.created"
  ]
}
```

### Step 3: Submit for Review

1. Click "Submit for Review" in Developer Portal
2. Wait for Whop team to review (usually 2-5 business days)
3. Address any feedback
4. Get approved and published!

### Step 4: Marketing Your App

- Create demo video
- Write blog post announcement
- Share on social media
- Join Whop creator communities
- Offer launch discount

---

## Best Practices

### Security
- ✅ Always verify webhook signatures
- ✅ Use HTTPS in production
- ✅ Store secrets in environment variables
- ✅ Implement rate limiting
- ✅ Validate all user inputs

### Performance
- ✅ Cache frequently accessed data
- ✅ Use database indexing
- ✅ Implement pagination
- ✅ Optimize API calls
- ✅ Use CDN for static assets

### User Experience
- ✅ Provide clear error messages
- ✅ Show loading states
- ✅ Make UI responsive
- ✅ Add helpful tooltips
- ✅ Include onboarding tutorial

### Code Quality
- ✅ Write TypeScript for type safety
- ✅ Add unit tests
- ✅ Document your code
- ✅ Use consistent code style
- ✅ Handle errors gracefully

---

## Common Pitfalls to Avoid

❌ **Not verifying webhook signatures** → Security vulnerability
❌ **Hardcoding API keys** → Security risk
❌ **No error handling** → Poor user experience  
❌ **Missing rate limits** → Server overload
❌ **No logging** → Difficult to debug
❌ **Poor documentation** → User confusion
❌ **Not testing webhooks** → Bugs in production

---

## Additional Resources

### Official Documentation
- [Whop API Docs](https://docs.whop.com/api)
- [Whop Developer Portal](https://whop.com/developers)
- [Whop OAuth Guide](https://docs.whop.com/oauth)

### Community
- [Whop Discord](https://discord.gg/whop)
- [Whop Developer Forum](https://forum.whop.com)

### Tools & Libraries
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## Need Help?

If you get stuck:

1. Check the [FAQ](#faq)
2. Search existing issues on GitHub
3. Ask in Whop developer community
4. Contact Whop support

---

## Conclusion

You've now learned how to create a Whop app from scratch! The Fraud Shield Verifier in this repository serves as a complete, production-ready reference implementation.

**Next Steps:**
1. Customize the app for your use case
2. Add your own unique features
3. Test thoroughly
4. Deploy to production
5. Submit to Whop Marketplace

Good luck building your Whop app! 🚀

---

**Questions?** Open an issue or reach out to the community!
