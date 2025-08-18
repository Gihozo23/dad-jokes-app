import { useState, useEffect } from 'react';

export type Language = 'en' | 'es' | 'fr';

const STORAGE_KEY = 'dad-jokes-language';

export const useLanguage = () => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  return { language, setLanguage };
};