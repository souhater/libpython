# Fraud Shield Verifier - Whop App Setup Guide

## 🎯 Overview

Fraud Shield Verifier is a comprehensive anti-fraud application for Whop that protects creators from fraudulent purchases, bot activity, and duplicate accounts. This guide will walk you through setting up and deploying your Whop app.

## 📋 Prerequisites

- Node.js 18+ installed
- A Whop account (creator/company account)
- Access to Whop Developer Portal
- Basic knowledge of Next.js and TypeScript

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Configure Environment Variables

Copy the `.env.example` file to `.env.local`:

```bash
cp .env.example .env.local
```

Then fill in your Whop credentials:

```env
WHOP_API_KEY=your_whop_api_key_here
WHOP_CLIENT_ID=your_whop_client_id_here
WHOP_CLIENT_SECRET=your_whop_client_secret_here
WHOP_WEBHOOK_SECRET=your_webhook_secret_here

NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Fraud Detection Settings (optional - defaults provided)
MAX_PURCHASES_PER_IP=3
MAX_PURCHASES_PER_EMAIL=2
SUSPICIOUS_IP_THRESHOLD=5
BOT_DETECTION_THRESHOLD=0.7
```

### 3. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see your dashboard!

## 🔧 Whop Developer Portal Setup

### Step 1: Create a Whop App

1. Go to [Whop Developer Portal](https://whop.com/developers)
2. Click "Create New App"
3. Fill in the details:
   - **App Name**: Fraud Shield Verifier
   - **Description**: Anti-fraud protection for your Whop business
   - **Category**: Security & Analytics
   - **Redirect URL**: `https://yourdomain.com/api/auth/callback`

### Step 2: Get Your API Credentials

After creating your app, you'll receive:
- **API Key**: Used for authenticating API requests
- **Client ID**: Used for OAuth flows
- **Client Secret**: Used for secure authentication
- **Webhook Secret**: Used to verify webhook authenticity

Copy these values to your `.env.local` file.

### Step 3: Configure Webhooks

1. In the Whop Developer Portal, go to your app settings
2. Navigate to "Webhooks" section
3. Add a new webhook endpoint: `https://yourdomain.com/api/webhook`
4. Subscribe to these events:
   - `payment.created`
   - `payment.succeeded`
   - `payment.failed`
   - `membership.created`
   - `membership.deleted`

### Step 4: Set OAuth Scopes

Request these OAuth scopes for your app:
- `read:payments` - Read payment information
- `read:users` - Read user profiles
- `write:users` - Block fraudulent users
- `write:payments` - Process refunds
- `read:memberships` - View membership data

## 🏗️ Project Structure

```
fraud-shield-verifier/
├── components/          # React components
│   ├── StatsCard.tsx
│   ├── AlertsList.tsx
│   ├── FraudChart.tsx
│   └── NotificationSystem.tsx
├── lib/                 # Core business logic
│   ├── fraudDetection.ts
│   ├── whop.ts
│   └── notifications.ts
├── pages/               # Next.js pages
│   ├── api/            # API routes
│   │   ├── webhook.ts  # Whop webhook handler
│   │   ├── analyze.ts  # Manual fraud analysis
│   │   ├── stats.ts    # Dashboard statistics
│   │   └── alerts.ts   # Alert management
│   ├── index.tsx       # Main dashboard
│   ├── _app.tsx
│   └── _document.tsx
├── types/              # TypeScript definitions
│   └── index.ts
├── utils/              # Utility functions
│   └── helpers.ts
└── styles/             # Global styles
    └── globals.css
```

## 🎨 Features

### 1. Fraud Detection

The app uses multiple signals to detect fraud:

- **Bot Detection**: Analyzes user agents and timing patterns
- **Duplicate Accounts**: Identifies similar emails and device fingerprints
- **IP Analysis**: Detects VPNs, proxies, and suspicious IPs
- **Velocity Checks**: Monitors rapid successive purchases
- **Device Fingerprinting**: Tracks device and browser patterns

### 2. Real-time Alerts

Get instant notifications when fraud is detected:

- In-dashboard notifications
- Email alerts
- Discord webhooks
- Slack integration
- Custom webhook support

### 3. Automatic Actions

Configure automatic responses to fraud:

- Block high-risk users automatically
- Auto-refund fraudulent purchases
- Flag suspicious purchases for review
- Whitelist trusted customers

## 🔐 Security Best Practices

1. **Never commit `.env` files** to version control
2. **Verify webhook signatures** before processing
3. **Use HTTPS** in production
4. **Rate limit** your API endpoints
5. **Sanitize** all user inputs
6. **Log** all fraud decisions for audit trails

## 📊 Customizing Fraud Detection

You can customize the fraud detection thresholds in your `.env` file:

```env
# Maximum purchases allowed from same IP
MAX_PURCHASES_PER_IP=3

# Maximum purchases allowed with same email
MAX_PURCHASES_PER_EMAIL=2

# IP threshold for suspicious activity
SUSPICIOUS_IP_THRESHOLD=5

# Bot detection confidence threshold (0.0 - 1.0)
BOT_DETECTION_THRESHOLD=0.7
```

### Adding Custom Detection Rules

Edit `lib/fraudDetection.ts` to add custom rules:

```typescript
private async checkCustomRule(purchase: Purchase): Promise<number> {
  let score = 0;
  
  // Your custom logic here
  if (purchase.amount > 1000) {
    score += 0.3;
  }
  
  return score;
}
```

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Visit [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables in Vercel dashboard
5. Deploy!

```bash
npm install -g vercel
vercel
```

### Deploy to Other Platforms

The app can also be deployed to:
- AWS (Lambda + API Gateway)
- Google Cloud Run
- Railway
- Render
- Any Node.js hosting platform

## 📈 Monitoring & Analytics

### View Dashboard Statistics

The dashboard shows:
- Total purchases
- Flagged purchases
- Blocked purchases
- Fraud rate percentage
- Revenue protected
- Daily trends

### Export Data

Use the export functionality to download:
- Fraud alerts history
- Blocked users list
- Purchase analytics
- IP reputation data

## 🔔 Notification Setup

### Discord Integration

1. Create a Discord webhook in your server settings
2. Add the webhook URL to your environment:

```env
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

### Slack Integration

1. Create a Slack app and incoming webhook
2. Add the webhook URL:

```env
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

### Email Notifications

Configure your email service (SendGrid, Mailgun, etc.):

```env
EMAIL_SERVICE_API_KEY=your_key
NOTIFICATION_EMAIL=alerts@yourdomain.com
```

## 🧪 Testing

### Test the Webhook

```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -H "x-whop-signature: test_signature" \
  -d '{
    "type": "payment.succeeded",
    "data": {
      "id": "payment_123",
      "user_id": "user_456",
      "email": "test@example.com",
      "amount": 99.99,
      "currency": "USD"
    }
  }'
```

### Test Fraud Analysis

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "id": "purchase_123",
    "user_id": "user_456",
    "email": "test@example.com",
    "ip_address": "1.2.3.4",
    "user_agent": "Mozilla/5.0...",
    "amount": 99.99
  }'
```

## 📱 App Manifest (whop.json)

Create a `whop.json` file for app marketplace listing:

```json
{
  "name": "Fraud Shield Verifier",
  "description": "Protect your revenue from fraudulent purchases and bot activity",
  "version": "1.0.0",
  "author": "Your Name",
  "homepage": "https://yourdomain.com",
  "icon": "https://yourdomain.com/icon.png",
  "categories": ["security", "analytics"],
  "scopes": [
    "read:payments",
    "read:users",
    "write:users",
    "write:payments",
    "read:memberships"
  ],
  "webhooks": [
    "payment.created",
    "payment.succeeded",
    "membership.created"
  ]
}
```

## 🆘 Troubleshooting

### Webhooks Not Receiving

1. Check webhook URL is publicly accessible
2. Verify webhook secret is correct
3. Check Whop Developer Portal logs
4. Ensure HTTPS in production

### High False Positive Rate

1. Adjust `BOT_DETECTION_THRESHOLD` higher
2. Review and tune individual detection factors
3. Whitelist known good IPs/users
4. Collect more training data

### Performance Issues

1. Implement caching for IP analysis
2. Use database instead of in-memory storage
3. Add rate limiting
4. Consider Redis for real-time data

## 📚 Additional Resources

- [Whop API Documentation](https://docs.whop.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Fraud Detection Best Practices](https://stripe.com/guides/fraud-detection)

## 🤝 Support

For issues and questions:
- GitHub Issues: [your-repo/issues]
- Discord: [your-discord-server]
- Email: support@yourdomain.com

## 📄 License

MIT License - feel free to use this in your projects!

---

Built with ❤️ for Whop creators
