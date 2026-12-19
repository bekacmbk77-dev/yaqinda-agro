// ============================================================
// SITE CONTEXT — Sayt sozlamalari (nom, banner, ogohlantirish,
// texnik ishlar rejimi, kategoriyalar) backenddan olinadi.
// ============================================================
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const DEFAULT_SETTINGS = {
  siteName: 'Yaqinda',
  bannerTitle: "Ko'chatlar bozori — yashil makon sari birinchi qadam",
  bannerSubtitle:
    "Fermerlar, pitomniklar va xaridorlar uchun bitta joy. Ko'chat, urug', o'g'it va agro-mahsulotlarni toping.",
  announcementText: '',
  maintenanceMode: false,
  autoApproveListings: false,
  categories: [
    { value: 'kochat', label: "Ko'chat" },
    { value: 'urug', label: "Urug'" },
    { value: 'ogit', label: "O'g'it" },
    { value: 'dori', label: 'Dori' },
    { value: 'agro-mahsulot', label: 'Agro-mahsulot' },
  ],
};

const SiteContext = createContext({ settings: DEFAULT_SETTINGS, refreshSettings: () => {} });

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const { data } = await api.get('/settings');
      if (data?.settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      }
    } catch {
      // Backend vaqtincha ishlamasa standart sozlamalar bilan davom etamiz
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteContext.Provider value={{ settings, loaded, refreshSettings, setSettings }}>
      {children}
    </SiteContext.Provider>
  );
}

export const useSite = () => useContext(SiteContext);
