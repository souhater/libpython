import type { NextApiRequest, NextApiResponse } from 'next';
import { DashboardStats } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // In production, fetch from database
    const stats: DashboardStats = {
      total_purchases: 1234,
      flagged_purchases: 89,
      blocked_purchases: 34,
      fraud_rate: 7.2,
      alerts_today: 23,
      revenue_protected: 12450.00,
    };

    res.status(200).json(stats);
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
