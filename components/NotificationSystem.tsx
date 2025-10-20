import React, { useState, useEffect } from 'react';
import { FraudAlert } from '@/types';
import { cn, getSeverityColor } from '@/utils/helpers';

interface Notification {
  id: string;
  message: string;
  severity: FraudAlert['severity'];
  timestamp: number;
}

export function NotificationSystem() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Simulate real-time notifications
    const interval = setInterval(() => {
      // In production, this would connect to a WebSocket or Server-Sent Events
      // For demo, we'll randomly generate notifications
      if (Math.random() > 0.7) {
        addNotification({
          id: `notif_${Date.now()}`,
          message: 'New suspicious purchase detected',
          severity: 'high',
          timestamp: Date.now(),
        });
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 5));
    setIsVisible(true);

    // Auto-hide after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={cn(
            'bg-white rounded-lg shadow-lg p-4 max-w-sm animate-slide-in',
            'border-l-4',
            notif.severity === 'critical' && 'border-red-500',
            notif.severity === 'high' && 'border-orange-500',
            notif.severity === 'medium' && 'border-yellow-500',
            notif.severity === 'low' && 'border-blue-500'
          )}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🔔</span>
                <span className={cn(
                  'px-2 py-0.5 text-xs font-medium rounded-full',
                  getSeverityColor(notif.severity)
                )}>
                  {notif.severity}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-900">{notif.message}</p>
            </div>
            <button
              onClick={() => dismissNotification(notif.id)}
              className="ml-4 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
