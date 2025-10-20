import axios from 'axios';

const WHOP_API_BASE = 'https://api.whop.com/v1';

export class WhopClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Verify webhook signature
   */
  verifyWebhook(signature: string, payload: string): boolean {
    const webhookSecret = process.env.WHOP_WEBHOOK_SECRET || '';
    // Implement signature verification logic
    // This is a placeholder - actual implementation depends on Whop's signature method
    return true;
  }

  /**
   * Get user information
   */
  async getUser(userId: string) {
    try {
      const response = await axios.get(`${WHOP_API_BASE}/users/${userId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  /**
   * Get purchase/payment information
   */
  async getPayment(paymentId: string) {
    try {
      const response = await axios.get(`${WHOP_API_BASE}/payments/${paymentId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching payment:', error);
      throw error;
    }
  }

  /**
   * Block a user
   */
  async blockUser(userId: string, reason: string) {
    try {
      const response = await axios.post(
        `${WHOP_API_BASE}/users/${userId}/block`,
        { reason },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error blocking user:', error);
      throw error;
    }
  }

  /**
   * Refund a payment
   */
  async refundPayment(paymentId: string, reason: string) {
    try {
      const response = await axios.post(
        `${WHOP_API_BASE}/payments/${paymentId}/refund`,
        { reason },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error refunding payment:', error);
      throw error;
    }
  }

  /**
   * Get company information
   */
  async getCompany(companyId: string) {
    try {
      const response = await axios.get(`${WHOP_API_BASE}/companies/${companyId}`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching company:', error);
      throw error;
    }
  }
}

export const whopClient = new WhopClient(process.env.WHOP_API_KEY || '');
