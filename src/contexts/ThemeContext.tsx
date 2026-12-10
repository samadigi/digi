import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_APPEARANCE } from '../lib/themes';
import {
  saveAppearanceSettings,
  subscribeAppearanceSettings,
  uploadBrandLogo,
} from '../services/settings';
import type { AppearanceSettings } from '../types';

interface ThemeContextValue {
  settings: AppearanceSettings;
  loading: boolean;
  saveSettings: (
    next: Pick<AppearanceSettings, 'themeId' | 'logoUrl' | 'brandName' | 'spotlightEnabled'>,
    adminUid: string
  ) => Promise<void>;
  uploadLogo: (file: File, onProgress?: (pct: number) => void) => Promise<string>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings>(DEFAULT_APPEARANCE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeAppearanceSettings((next) => {
      setSettings(next);
      setLoading(false);
    });
    return unsub;
  }, []);

  // Apply global data-theme attribute on <html> whenever settings change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.themeId);
    document.title = `${settings.brandName || 'SAMA DIGI'} LMS | Pusat Pembelajaran Member`;
  }, [settings.themeId, settings.brandName]);

  return (
    <ThemeContext.Provider
      value={{
        settings,
        loading,
        saveSettings: saveAppearanceSettings,
        uploadLogo: uploadBrandLogo,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
