import React from 'react';

interface NotificationProps {
  message: string;
  visible: boolean;
}

export const Notification: React.FC<NotificationProps> = ({ message, visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-green-500 text-white py-2 px-6 rounded-full shadow-lg flex items-center gap-3 animate-slide-in-up z-50">
      <i className="fas fa-check-circle"></i>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
};
