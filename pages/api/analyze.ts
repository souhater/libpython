import type { NextApiRequest, NextApiResponse } from 'next';
import { fraudDetector } from '@/lib/fraudDetection';
import { Purchase } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const purchase: Purchase = req.body;

    // Validate required fields
    if (!purchase.id || !purchase.user_id || !purchase.email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Analyze the purchase
    const fraudScore = await fraudDetector.analyzePurchase(purchase);
    const alerts = fraudDetector.createAlert(purchase, fraudScore);

    res.status(200).json({
      fraud_score: fraudScore,
      alerts,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
