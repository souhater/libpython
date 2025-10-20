import type { NextApiRequest, NextApiResponse } from 'next';
import { fraudDetector } from '@/lib/fraudDetection';
import { whopClient } from '@/lib/whop';
import { Purchase } from '@/types';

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
    const isValid = whopClient.verifyWebhook(signature, JSON.stringify(req.body));

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const event = req.body;

    // Handle different webhook events
    switch (event.type) {
      case 'payment.succeeded':
        await handlePaymentSucceeded(event.data);
        break;
      case 'payment.created':
        await handlePaymentCreated(event.data);
        break;
      case 'membership.created':
        await handleMembershipCreated(event.data);
        break;
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function handlePaymentSucceeded(data: any) {
  const purchase: Purchase = {
    id: data.id,
    user_id: data.user_id,
    product_id: data.product_id,
    email: data.email,
    ip_address: data.metadata?.ip_address || 'unknown',
    user_agent: data.metadata?.user_agent || 'unknown',
    timestamp: Date.now(),
    amount: data.amount,
    currency: data.currency,
    status: 'pending',
  };

  // Analyze for fraud
  const fraudScore = await fraudDetector.analyzePurchase(purchase);
  
  // Create alerts if needed
  const alerts = fraudDetector.createAlert(purchase, fraudScore);

  // Take action based on recommendation
  if (fraudScore.recommendation === 'block') {
    purchase.status = 'blocked';
    // Block user and refund payment
    await whopClient.blockUser(purchase.user_id, 'Fraudulent activity detected');
    await whopClient.refundPayment(purchase.id, 'Fraud prevention');
    
    console.log(`Purchase ${purchase.id} blocked - Fraud score: ${fraudScore.score}`);
  } else if (fraudScore.recommendation === 'review') {
    purchase.status = 'flagged';
    console.log(`Purchase ${purchase.id} flagged for review - Fraud score: ${fraudScore.score}`);
  } else {
    purchase.status = 'completed';
  }

  // Add to history
  fraudDetector.addPurchaseToHistory(purchase);

  // In production, save to database
  console.log('Fraud Analysis:', {
    purchase_id: purchase.id,
    fraud_score: fraudScore.score,
    recommendation: fraudScore.recommendation,
    alerts: alerts.length,
  });
}

async function handlePaymentCreated(data: any) {
  // Pre-emptive fraud check on payment creation
  console.log('Payment created:', data.id);
}

async function handleMembershipCreated(data: any) {
  console.log('Membership created:', data.id);
}
