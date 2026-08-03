import React from 'react';

export const NotificationToast = ({ notification }) => {
  if (!notification) return null;

  const style = {
    background: notification.type === 'error' ? '#DC2626' : '#111827',
  };

  return (
    <div className="notification" style={style}>
      {notification.message}
    </div>
  );
};
