import React, { useState, useEffect } from 'react';
import { FraudAlert } from '@/types';
import { formatDate, getSeverityColor } from '@/utils/helpers';
import { cn } from '@/utils/helpers';

export function AlertsList() {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/alerts');
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: alertId, resolved: true }),
      });
      
      setAlerts(alerts.filter(a => a.id !== alertId));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const getAlertIcon = (type: FraudAlert['type']) => {
    const icons = {
      bot_activity: '🤖',
      duplicate_account: '👥',
      suspicious_ip: '🌐',
      velocity_check: '⚡',
      high_risk: '⚠️',
    };
    return icons[type];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {alerts.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500">No active alerts</p>
        </div>
      ) : (
        alerts.map((alert) => (
          <div
            key={alert.id}
            className="bg-white rounded-lg shadow-md p-6 card-hover"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="text-3xl">{getAlertIcon(alert.type)}</div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-900">
                      {alert.type.split('_').map(word => 
                        word.charAt(0).toUpperCase() + word.slice(1)
                      ).join(' ')}
                    </h3>
                    <span className={cn(
                      'px-2 py-1 text-xs font-medium rounded-full',
                      getSeverityColor(alert.severity)
                    )}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-gray-600 mt-1">{alert.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                    <span>Purchase ID: {alert.purchase_id}</span>
                    <span>•</span>
                    <span>{formatDate(alert.timestamp)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => resolveAlert(alert.id)}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Resolve
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
