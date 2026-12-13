import { createContext, useContext } from 'react';
import { getLocale } from './locales.js';

export const LocaleContext = createContext(getLocale('en'));
export const useLocale = () => useContext(LocaleContext);
