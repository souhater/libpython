import type { NextApiRequest, NextApiResponse } from 'next';
import { FraudAlert } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    return getAlerts(req, res);
  } else if (req.method === 'PATCH') {
    return updateAlert(req, res);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

async function getAlerts(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { status } = req.query;

    // In production, fetch from database
    const mockAlerts: FraudAlert[] = [
      {
        id: 'alert_1',
        purchase_id: 'purchase_123',
        type: 'bot_activity',
        severity: 'critical',
        description: 'High bot activity detected (85%)',
        timestamp: Date.now() - 300000,
        resolved: false,
      },
      {
        id: 'alert_2',
        purchase_id: 'purchase_124',
        type: 'suspicious_ip',
        severity: 'high',
        description: 'Suspicious IP address detected',
        timestamp: Date.now() - 600000,
        resolved: false,
      },
      {
        id: 'alert_3',
        purchase_id: 'purchase_125',
        type: 'duplicate_account',
        severity: 'medium',
        description: 'Potential duplicate account detected',
        timestamp: Date.now() - 900000,
        resolved: false,
      },
    ];

    const filteredAlerts = status === 'resolved'
      ? mockAlerts.filter(a => a.resolved)
      : mockAlerts.filter(a => !a.resolved);

    res.status(200).json(filteredAlerts);
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateAlert(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { id, resolved } = req.body;

    if (!id || typeof resolved !== 'boolean') {
      return res.status(400).json({ error: 'Invalid request' });
    }

    // In production, update in database
    res.status(200).json({ success: true, id, resolved });
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
