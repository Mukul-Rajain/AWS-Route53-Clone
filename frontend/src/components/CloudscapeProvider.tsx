"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import '@cloudscape-design/global-styles/index.css';
import { applyMode, Mode } from '@cloudscape-design/global-styles';
import { AuthProvider } from '@/hooks/useAuth';
import { NotificationProvider } from './Notification';

type ThemeContextType = {
  mode: Mode;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a CloudscapeProvider');
  }
  return context;
};

export default function CloudscapeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>(Mode.Dark);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('awsThemeMode') as Mode;
      if (savedMode === Mode.Light || savedMode === Mode.Dark) {
        setMode(savedMode);
      }
    }
  }, []);

  useEffect(() => {
    applyMode(mode);
  }, [mode]);

  const toggleMode = () => {
    setMode((prev) => {
      const newMode = prev === Mode.Light ? Mode.Dark : Mode.Light;
      if (typeof window !== 'undefined') {
        localStorage.setItem('awsThemeMode', newMode);
      }
      return newMode;
    });
  };

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      <AuthProvider>
        <NotificationProvider>
          {children}
        </NotificationProvider>
      </AuthProvider>
    </ThemeContext.Provider>
  );
}
