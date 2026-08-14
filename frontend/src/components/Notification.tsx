"use client";

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { FlashbarProps } from '@cloudscape-design/components/flashbar';

type NotificationContextType = {
  notifications: FlashbarProps.MessageDefinition[];
  addNotification: (message: Omit<FlashbarProps.MessageDefinition, 'dismissible'>) => void;
  clearNotifications: () => void;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<FlashbarProps.MessageDefinition[]>([]);

  const addNotification = useCallback((message: Omit<FlashbarProps.MessageDefinition, 'dismissible'>) => {
    const id = message.id || Math.random().toString(36).substring(7);
    setNotifications((prev) => [...prev, {
      ...message,
      id,
      onDismiss: () => setNotifications((current) => current.filter((n) => n.id !== id)),
      dismissible: true
    }]);
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
};
