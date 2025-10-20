import { FraudAlert } from '@/types';

export class NotificationService {
  private subscribers: Set<(alert: FraudAlert) => void> = new Set();

  /**
   * Subscribe to real-time notifications
   */
  subscribe(callback: (alert: FraudAlert) => void): () => void {
    this.subscribers.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Notify all subscribers of a new alert
   */
  notify(alert: FraudAlert): void {
    this.subscribers.forEach(callback => {
      try {
        callback(alert);
      } catch (error) {
        console.error('Error in notification subscriber:', error);
      }
    });
  }

  /**
   * Send webhook notification to external services
   */
  async sendWebhook(alert: FraudAlert, webhookUrl: string): Promise<void> {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'fraud_alert',
          alert,
          timestamp: Date.now(),
        }),
      });
    } catch (error) {
      console.error('Error sending webhook:', error);
    }
  }

  /**
   * Send email notification
   */
  async sendEmail(alert: FraudAlert, recipientEmail: string): Promise<void> {
    // In production, integrate with SendGrid, Mailgun, or similar
    console.log(`Sending email to ${recipientEmail}:`, alert);
    
    // Example email content
    const emailContent = {
      to: recipientEmail,
      subject: `[Fraud Alert] ${alert.type} - ${alert.severity} severity`,
      body: `
        A new fraud alert has been triggered:
        
        Type: ${alert.type}
        Severity: ${alert.severity}
        Description: ${alert.description}
        Purchase ID: ${alert.purchase_id}
        Timestamp: ${new Date(alert.timestamp).toLocaleString()}
        
        Please review this alert in your Fraud Shield dashboard.
      `,
    };

    // TODO: Implement actual email sending
  }

  /**
   * Send Discord notification
   */
  async sendDiscord(alert: FraudAlert, webhookUrl: string): Promise<void> {
    const color = {
      low: 3447003,      // Blue
      medium: 16776960,  // Yellow
      high: 16753920,    // Orange
      critical: 15158332, // Red
    }[alert.severity];

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          embeds: [{
            title: '🛡️ Fraud Alert',
            description: alert.description,
            color,
            fields: [
              { name: 'Type', value: alert.type, inline: true },
              { name: 'Severity', value: alert.severity, inline: true },
              { name: 'Purchase ID', value: alert.purchase_id, inline: false },
            ],
            timestamp: new Date(alert.timestamp).toISOString(),
          }],
        }),
      });
    } catch (error) {
      console.error('Error sending Discord notification:', error);
    }
  }

  /**
   * Send Slack notification
   */
  async sendSlack(alert: FraudAlert, webhookUrl: string): Promise<void> {
    const color = {
      low: '#3498db',
      medium: '#f1c40f',
      high: '#e67e22',
      critical: '#e74c3c',
    }[alert.severity];

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attachments: [{
            color,
            title: '🛡️ Fraud Alert',
            text: alert.description,
            fields: [
              { title: 'Type', value: alert.type, short: true },
              { title: 'Severity', value: alert.severity, short: true },
              { title: 'Purchase ID', value: alert.purchase_id, short: false },
            ],
            timestamp: Math.floor(alert.timestamp / 1000),
          }],
        }),
      });
    } catch (error) {
      console.error('Error sending Slack notification:', error);
    }
  }
}

export const notificationService = new NotificationService();
