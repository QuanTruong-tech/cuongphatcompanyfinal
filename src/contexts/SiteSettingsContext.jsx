
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';

import { getSiteSettings } from '../lib/siteSettings';

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshSettings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getSiteSettings();

      setSettings(data);

      return data;
    } catch (err) {
      console.error('Site settings:', err);

      setError('Không thể tải cài đặt website.');

      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        setSettings,
        loading,
        error,
        refreshSettings,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const context = useContext(SiteSettingsContext);

  if (!context) {
    throw new Error(
      'useSiteSettings phải nằm trong SiteSettingsProvider.'
    );
  }

  return context;
}
