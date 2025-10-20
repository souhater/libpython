import { Purchase, FraudScore, FraudAlert, IPAnalysis, UserProfile } from '@/types';

export class FraudDetector {
  private purchaseHistory: Purchase[] = [];
  private userProfiles: Map<string, UserProfile> = new Map();
  private ipAnalysis: Map<string, IPAnalysis> = new Map();

  constructor() {
    // In production, this would load from a database
  }

  /**
   * Analyze a purchase for potential fraud
   */
  async analyzePurchase(purchase: Purchase): Promise<FraudScore> {
    const factors = {
      bot_probability: await this.detectBotActivity(purchase),
      duplicate_account_risk: await this.checkDuplicateAccounts(purchase),
      ip_reputation: await this.analyzeIPReputation(purchase),
      velocity_risk: await this.checkVelocity(purchase),
      device_fingerprint_risk: await this.analyzeDeviceFingerprint(purchase),
    };

    const score = this.calculateFraudScore(factors);
    const recommendation = this.getRecommendation(score);

    return {
      score,
      factors,
      recommendation,
    };
  }

  /**
   * Detect bot-like behavior based on user agent and timing patterns
   */
  private async detectBotActivity(purchase: Purchase): Promise<number> {
    let botScore = 0;

    // Check user agent
    const ua = purchase.user_agent.toLowerCase();
    const botKeywords = ['bot', 'crawler', 'spider', 'scraper', 'curl', 'wget'];
    
    if (botKeywords.some(keyword => ua.includes(keyword))) {
      botScore += 0.8;
    }

    // Check for missing or suspicious user agent
    if (!purchase.user_agent || purchase.user_agent.length < 10) {
      botScore += 0.5;
    }

    // Check purchase timing patterns (suspicious if too fast)
    const recentPurchases = this.purchaseHistory.filter(
      p => p.ip_address === purchase.ip_address && 
           p.timestamp > purchase.timestamp - 300000 // Last 5 minutes
    );

    if (recentPurchases.length > 3) {
      botScore += 0.6;
    }

    return Math.min(botScore, 1);
  }

  /**
   * Check for duplicate accounts using email similarity and device fingerprints
   */
  private async checkDuplicateAccounts(purchase: Purchase): Promise<number> {
    let duplicateScore = 0;

    // Check for similar emails
    const similarEmails = this.findSimilarEmails(purchase.email);
    if (similarEmails.length > 0) {
      duplicateScore += 0.4 * Math.min(similarEmails.length / 3, 1);
    }

    // Check for same IP with different accounts
    const accountsFromIP = this.purchaseHistory.filter(
      p => p.ip_address === purchase.ip_address && p.email !== purchase.email
    );

    if (accountsFromIP.length > parseInt(process.env.MAX_PURCHASES_PER_IP || '3')) {
      duplicateScore += 0.6;
    }

    return Math.min(duplicateScore, 1);
  }

  /**
   * Analyze IP address reputation and patterns
   */
  private async analyzeIPReputation(purchase: Purchase): Promise<number> {
    let ipScore = 0;

    // Check if IP is from a known VPN/Proxy (simplified check)
    // In production, use a service like IPQualityScore or similar
    const ipAnalysis = this.getIPAnalysis(purchase.ip_address);
    
    if (ipAnalysis.is_vpn || ipAnalysis.is_proxy) {
      ipScore += 0.3;
    }

    if (ipAnalysis.is_tor) {
      ipScore += 0.7;
    }

    // Check purchase volume from this IP
    if (ipAnalysis.purchase_count > parseInt(process.env.SUSPICIOUS_IP_THRESHOLD || '5')) {
      ipScore += 0.5;
    }

    // Check if multiple users from same IP
    if (ipAnalysis.unique_users > 5) {
      ipScore += 0.4;
    }

    return Math.min(ipScore, 1);
  }

  /**
   * Check purchase velocity (rapid successive purchases)
   */
  private async checkVelocity(purchase: Purchase): Promise<number> {
    const timeWindow = 3600000; // 1 hour
    const recentPurchases = this.purchaseHistory.filter(
      p => (p.email === purchase.email || p.ip_address === purchase.ip_address) &&
           p.timestamp > purchase.timestamp - timeWindow
    );

    const velocityScore = Math.min(recentPurchases.length / 5, 1);
    return velocityScore;
  }

  /**
   * Analyze device fingerprint patterns
   */
  private async analyzeDeviceFingerprint(purchase: Purchase): Promise<number> {
    let fingerprintScore = 0;

    // Check if user agent changes frequently for same email
    const userPurchases = this.purchaseHistory.filter(p => p.email === purchase.email);
    const uniqueAgents = new Set(userPurchases.map(p => p.user_agent));

    if (uniqueAgents.size > 3 && userPurchases.length > 3) {
      fingerprintScore += 0.5;
    }

    return fingerprintScore;
  }

  /**
   * Calculate overall fraud score from individual factors
   */
  private calculateFraudScore(factors: FraudScore['factors']): number {
    const weights = {
      bot_probability: 0.25,
      duplicate_account_risk: 0.2,
      ip_reputation: 0.25,
      velocity_risk: 0.15,
      device_fingerprint_risk: 0.15,
    };

    const score = Object.entries(factors).reduce((total, [key, value]) => {
      return total + (value * weights[key as keyof typeof weights]);
    }, 0);

    return Math.round(score * 100); // Convert to 0-100 scale
  }

  /**
   * Get recommendation based on fraud score
   */
  private getRecommendation(score: number): 'allow' | 'review' | 'block' {
    const threshold = parseFloat(process.env.BOT_DETECTION_THRESHOLD || '0.7') * 100;
    
    if (score >= threshold) {
      return 'block';
    } else if (score >= threshold * 0.6) {
      return 'review';
    }
    return 'allow';
  }

  /**
   * Find similar email addresses (potential duplicate accounts)
   */
  private findSimilarEmails(email: string): string[] {
    const similar: string[] = [];
    const baseEmail = email.toLowerCase().replace(/\+.*@/, '@');

    this.purchaseHistory.forEach(p => {
      const compareEmail = p.email.toLowerCase().replace(/\+.*@/, '@');
      if (baseEmail === compareEmail && p.email !== email) {
        similar.push(p.email);
      }
    });

    return similar;
  }

  /**
   * Get or create IP analysis
   */
  private getIPAnalysis(ip: string): IPAnalysis {
    if (!this.ipAnalysis.has(ip)) {
      this.ipAnalysis.set(ip, {
        ip_address: ip,
        purchase_count: 0,
        unique_users: 0,
        is_vpn: false,
        is_proxy: false,
        is_tor: false,
        country: 'Unknown',
        risk_score: 0,
      });
    }
    return this.ipAnalysis.get(ip)!;
  }

  /**
   * Add purchase to history for analysis
   */
  addPurchaseToHistory(purchase: Purchase): void {
    this.purchaseHistory.push(purchase);
    this.updateIPAnalysis(purchase);
    this.updateUserProfile(purchase);
  }

  /**
   * Update IP analysis with new purchase
   */
  private updateIPAnalysis(purchase: Purchase): void {
    const analysis = this.getIPAnalysis(purchase.ip_address);
    analysis.purchase_count++;
    
    const uniqueEmails = new Set(
      this.purchaseHistory
        .filter(p => p.ip_address === purchase.ip_address)
        .map(p => p.email)
    );
    analysis.unique_users = uniqueEmails.size;
  }

  /**
   * Update user profile with new purchase
   */
  private updateUserProfile(purchase: Purchase): void {
    const profile = this.userProfiles.get(purchase.user_id) || {
      user_id: purchase.user_id,
      email: purchase.email,
      purchase_count: 0,
      first_purchase_date: purchase.timestamp,
      last_purchase_date: purchase.timestamp,
      total_spent: 0,
      ip_addresses: [],
      user_agents: [],
      fraud_score: 0,
      is_flagged: false,
    };

    profile.purchase_count++;
    profile.last_purchase_date = purchase.timestamp;
    profile.total_spent += purchase.amount;
    
    if (!profile.ip_addresses.includes(purchase.ip_address)) {
      profile.ip_addresses.push(purchase.ip_address);
    }
    
    if (!profile.user_agents.includes(purchase.user_agent)) {
      profile.user_agents.push(purchase.user_agent);
    }

    this.userProfiles.set(purchase.user_id, profile);
  }

  /**
   * Create fraud alert
   */
  createAlert(purchase: Purchase, fraudScore: FraudScore): FraudAlert[] {
    const alerts: FraudAlert[] = [];

    if (fraudScore.factors.bot_probability > 0.6) {
      alerts.push({
        id: `alert_${Date.now()}_bot`,
        purchase_id: purchase.id,
        type: 'bot_activity',
        severity: fraudScore.factors.bot_probability > 0.8 ? 'critical' : 'high',
        description: `High bot activity detected (${Math.round(fraudScore.factors.bot_probability * 100)}%)`,
        timestamp: Date.now(),
        resolved: false,
      });
    }

    if (fraudScore.factors.duplicate_account_risk > 0.5) {
      alerts.push({
        id: `alert_${Date.now()}_dup`,
        purchase_id: purchase.id,
        type: 'duplicate_account',
        severity: 'medium',
        description: 'Potential duplicate account detected',
        timestamp: Date.now(),
        resolved: false,
      });
    }

    if (fraudScore.factors.ip_reputation > 0.6) {
      alerts.push({
        id: `alert_${Date.now()}_ip`,
        purchase_id: purchase.id,
        type: 'suspicious_ip',
        severity: 'high',
        description: 'Suspicious IP address detected',
        timestamp: Date.now(),
        resolved: false,
      });
    }

    return alerts;
  }
}

// Singleton instance
export const fraudDetector = new FraudDetector();
