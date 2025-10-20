export interface Purchase {
  id: string;
  user_id: string;
  product_id: string;
  email: string;
  ip_address: string;
  user_agent: string;
  timestamp: number;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'flagged' | 'blocked';
}

export interface FraudAlert {
  id: string;
  purchase_id: string;
  type: 'bot_activity' | 'duplicate_account' | 'suspicious_ip' | 'velocity_check' | 'high_risk';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  timestamp: number;
  resolved: boolean;
  metadata?: Record<string, any>;
}

export interface FraudScore {
  score: number; // 0-100, where 100 is most suspicious
  factors: {
    bot_probability: number;
    duplicate_account_risk: number;
    ip_reputation: number;
    velocity_risk: number;
    device_fingerprint_risk: number;
  };
  recommendation: 'allow' | 'review' | 'block';
}

export interface UserProfile {
  user_id: string;
  email: string;
  purchase_count: number;
  first_purchase_date: number;
  last_purchase_date: number;
  total_spent: number;
  ip_addresses: string[];
  user_agents: string[];
  fraud_score: number;
  is_flagged: boolean;
}

export interface IPAnalysis {
  ip_address: string;
  purchase_count: number;
  unique_users: number;
  is_vpn: boolean;
  is_proxy: boolean;
  is_tor: boolean;
  country: string;
  risk_score: number;
}

export interface DashboardStats {
  total_purchases: number;
  flagged_purchases: number;
  blocked_purchases: number;
  fraud_rate: number;
  alerts_today: number;
  revenue_protected: number;
}
