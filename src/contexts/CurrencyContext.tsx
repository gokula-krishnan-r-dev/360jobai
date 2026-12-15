import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '@/db/supabase';

export interface Currency {
  code: string;
  symbol: string;
  name: string;
  flag: string;
}

export const SUPPORTED_CURRENCIES: Currency[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee',      flag: '🇮🇳' },
  { code: 'USD', symbol: '$', name: 'US Dollar',          flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', name: 'Euro',               flag: '🇪🇺' },
  { code: 'GBP', symbol: '£', name: 'British Pound',      flag: '🇬🇧' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham',       flag: '🇦🇪' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal',        flag: '🇸🇦' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen',       flag: '🇯🇵' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan',       flag: '🇨🇳' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar',  flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', flag: '🇦🇺' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar',  flag: '🇸🇬' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real',    flag: '🇧🇷' },
  { code: 'MXN', symbol: '$',  name: 'Mexican Peso',      flag: '🇲🇽' },
  { code: 'ZAR', symbol: 'R',  name: 'South African Rand',flag: '🇿🇦' },
];

// Country code → currency mapping
const COUNTRY_CURRENCY_MAP: Record<string, string> = {
  IN: 'INR', US: 'USD', GB: 'GBP', AU: 'AUD', CA: 'CAD',
  AE: 'AED', SA: 'SAR', JP: 'JPY', CN: 'CNY', SG: 'SGD',
  BR: 'BRL', MX: 'MXN', ZA: 'ZAR',
  DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', NL: 'EUR',
  AT: 'EUR', BE: 'EUR', FI: 'EUR', GR: 'EUR', PT: 'EUR',
  PK: 'INR', BD: 'INR', LK: 'INR', NP: 'INR', // South Asia defaults to INR
};

// Fallback: detect from browser locale
function detectCurrencyFromLocale(): { currency: string; country: string } {
  try {
    const lang = navigator.language || 'en-US';
    const region = lang.split('-')[1]?.toUpperCase() ?? '';
    return { currency: COUNTRY_CURRENCY_MAP[region] ?? 'USD', country: region };
  } catch {
    return { currency: 'USD', country: '' };
  }
}

const GEO_CACHE_KEY = 'geo_country';
const GEO_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

async function detectCountryFromIP(): Promise<{ country: string; currency: string }> {
  // Check cache
  try {
    const cached = localStorage.getItem(GEO_CACHE_KEY);
    if (cached) {
      const { timestamp, country } = JSON.parse(cached) as { timestamp: number; country: string };
      if (Date.now() - timestamp < GEO_CACHE_TTL) {
        return { country, currency: COUNTRY_CURRENCY_MAP[country] ?? 'USD' };
      }
    }
  } catch { /* ignore */ }

  try {
    const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error('geo fetch failed');
    const data = await res.json() as { country_code?: string };
    const country = data.country_code?.toUpperCase() ?? '';
    if (country) {
      localStorage.setItem(GEO_CACHE_KEY, JSON.stringify({ timestamp: Date.now(), country }));
      return { country, currency: COUNTRY_CURRENCY_MAP[country] ?? 'USD' };
    }
  } catch { /* fall through */ }

  return detectCurrencyFromLocale();
}

interface CurrencyContextValue {
  currency: Currency;
  rates: Record<string, number>;
  loading: boolean;
  userCountry: string; // ISO 2-letter, e.g. "IN", "US"
  setCurrency: (code: string) => void;
  convertAmount: (amountInINR: number) => string;
  formatAmount: (amount: number, fromCurrency?: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const CACHE_KEY = 'fx_rates_inr';
const CACHE_TTL = 4 * 60 * 60 * 1000; // 4 hours
// Separate key that is ONLY written when the user explicitly picks a currency
const USER_PICKED_KEY = 'currency_user_picked';

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  // Start with user's explicit pick if it exists, otherwise INR
  const [currencyCode, setCurrencyCode] = useState<string>(
    localStorage.getItem(USER_PICKED_KEY) ?? 'INR'
  );
  const [userCountry, setUserCountry] = useState<string>('');
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Defer IP geo-detection until browser is idle — avoids a long task during paint.
  // ipapi.co is a third-party network request; scheduling it after idle means it
  // never competes with LCP resources.
  useEffect(() => {
    const schedule = (cb: () => void) =>
      'requestIdleCallback' in window
        ? (window as any).requestIdleCallback(cb, { timeout: 5000 })
        : setTimeout(cb, 2500);
    const id = schedule(() => {
      detectCountryFromIP().then(({ country, currency }) => {
        setUserCountry(country);
        const userPicked = localStorage.getItem(USER_PICKED_KEY);
        if (!userPicked) setCurrencyCode(currency);
      });
    });
    return () => {
      if ('requestIdleCallback' in window) (window as any).cancelIdleCallback(id);
      else clearTimeout(id as ReturnType<typeof setTimeout>);
    };
  }, []);

  const fetchRates = useCallback(async () => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const { timestamp, data } = JSON.parse(cached) as { timestamp: number; data: Record<string, number> };
        if (Date.now() - timestamp < CACHE_TTL) {
          setRates(data);
          setLoading(false);
          return;
        }
      }
    } catch { /* ignore */ }

    try {
      const { data, error } = await supabase.functions.invoke('exchange_rate', {
        body: { base_currency: 'INR' },
      });
      if (error) throw error;
      if (data?.result === 'success' && data.conversion_rates) {
        const r = data.conversion_rates as Record<string, number>;
        setRates(r);
        localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: r }));
      }
    } catch (e) {
      // Production: silently swallow currency fetch errors
    } finally {
      setLoading(false);
    }
  }, []);

  // Defer exchange-rate fetch until after first paint — cached result serves
  // subsequent visits instantly; the 1s delay is invisible to the user.
  useEffect(() => {
    const id = setTimeout(() => { fetchRates(); }, 1000);
    return () => clearTimeout(id);
  }, [fetchRates]);

  const setCurrency = (code: string) => {
    setCurrencyCode(code);
    // Write to USER_PICKED_KEY so IP detection doesn't override explicit choices
    localStorage.setItem(USER_PICKED_KEY, code);
  };

  const currency = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode)
    ?? SUPPORTED_CURRENCIES.find(c => c.code === 'INR')
    ?? SUPPORTED_CURRENCIES[0];

  // Convert from INR to current display currency
  const convertAmount = useCallback((amountInINR: number): string => {
    if (currencyCode === 'INR' || !rates[currencyCode]) {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amountInINR);
    }
    const converted = amountInINR * rates[currencyCode];
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: currencyCode === 'JPY' ? 0 : 0,
    }).format(converted);
  }, [currencyCode, rates]);

  // Format amount already in a given source currency, converting to display currency
  const formatAmount = useCallback((amount: number, fromCurrency = 'INR'): string => {
    if (!rates[currencyCode] || !rates[fromCurrency]) {
      // No rates yet — just show raw with symbol
      const sym = SUPPORTED_CURRENCIES.find(c => c.code === currencyCode)?.symbol ?? currencyCode;
      return `${sym}${amount >= 1000 ? `${(amount / 1000).toFixed(0)}k` : amount}`;
    }
    // Convert: amount (fromCurrency) → INR → target currency
    const inINR = fromCurrency === 'INR' ? amount : amount / rates[fromCurrency];
    const converted = inINR * rates[currencyCode];
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: currencyCode === 'JPY' ? 0 : 0,
    }).format(converted);
  }, [currencyCode, rates]);

  return (
    <CurrencyContext.Provider value={{ currency, rates, loading, userCountry, setCurrency, convertAmount, formatAmount }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    // Return safe INR defaults when called outside provider (e.g. during HMR re-render)
    const inr = SUPPORTED_CURRENCIES.find(c => c.code === 'INR') ?? SUPPORTED_CURRENCIES[0];
    return {
      currency: inr,
      rates: {} as Record<string, number>,
      loading: true,
      userCountry: 'IN',
      setCurrency: (_code: string) => {},
      convertAmount: (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount),
      formatAmount: (amount: number) =>
        new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount),
    };
  }
  return ctx;
}
