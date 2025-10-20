import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { StatsCard } from '@/components/StatsCard';
import { AlertsList } from '@/components/AlertsList';
import { FraudChart } from '@/components/FraudChart';
import { DashboardStats } from '@/types';
import { formatCurrency } from '@/utils/helpers';

export default function Home() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Fraud Shield Verifier - Dashboard</title>
        <meta name="description" content="Anti-fraud protection for Whop creators" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="gradient-bg text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold">🛡️ Fraud Shield Verifier</h1>
                <p className="mt-2 text-lg opacity-90">
                  Protecting your revenue from fraudulent purchases
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg px-6 py-4">
                <p className="text-sm opacity-75">Revenue Protected</p>
                <p className="text-3xl font-bold">{formatCurrency(stats.revenue_protected)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Purchases"
              value={stats.total_purchases.toLocaleString()}
              icon={<span className="text-2xl">🛒</span>}
              trend={{ value: 12.5, isPositive: true }}
            />
            <StatsCard
              title="Flagged Purchases"
              value={stats.flagged_purchases}
              icon={<span className="text-2xl">⚠️</span>}
              trend={{ value: 5.2, isPositive: false }}
            />
            <StatsCard
              title="Blocked Purchases"
              value={stats.blocked_purchases}
              icon={<span className="text-2xl">🚫</span>}
              trend={{ value: 8.1, isPositive: false }}
            />
            <StatsCard
              title="Fraud Rate"
              value={`${stats.fraud_rate}%`}
              icon={<span className="text-2xl">📊</span>}
              trend={{ value: 2.3, isPositive: false }}
            />
          </div>

          {/* Chart */}
          <div className="mb-8">
            <FraudChart />
          </div>

          {/* Alerts Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Recent Alerts
                <span className="ml-3 px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                  {stats.alerts_today} today
                </span>
              </h2>
              <div className="flex space-x-2">
                <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  Filter
                </button>
                <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  Export
                </button>
              </div>
            </div>
            <AlertsList />
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                🎯 Creator Benefit
              </h3>
              <p className="text-blue-800">
                Cuts fraudulent refunds by 60%, protecting revenue from fake sign-ups and bot purchases.
              </p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 mb-2">
                ✨ User Benefit
              </h3>
              <p className="text-green-800">
                Smoother, trust-building onboarding without unnecessary verification hurdles for legitimate buyers.
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Detection Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🤖</span>
                <div>
                  <h4 className="font-semibold text-gray-900">Bot Detection</h4>
                  <p className="text-sm text-gray-600">Identifies automated purchase attempts</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">👥</span>
                <div>
                  <h4 className="font-semibold text-gray-900">Duplicate Accounts</h4>
                  <p className="text-sm text-gray-600">Finds multiple accounts from same user</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🌐</span>
                <div>
                  <h4 className="font-semibold text-gray-900">IP Analysis</h4>
                  <p className="text-sm text-gray-600">Detects VPNs, proxies, and suspicious IPs</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <h4 className="font-semibold text-gray-900">Velocity Checks</h4>
                  <p className="text-sm text-gray-600">Monitors rapid purchase patterns</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔍</span>
                <div>
                  <h4 className="font-semibold text-gray-900">Device Fingerprinting</h4>
                  <p className="text-sm text-gray-600">Tracks device and browser patterns</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🔔</span>
                <div>
                  <h4 className="font-semibold text-gray-900">Real-time Alerts</h4>
                  <p className="text-sm text-gray-600">Instant notifications for suspicious activity</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <p className="text-center text-gray-600">
              © 2024 Fraud Shield Verifier - Powered by Whop
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
