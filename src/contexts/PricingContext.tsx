import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  DEFAULT_SIZE_PRICES,
  DEFAULT_ITEM_PRICES,
  DayPromo,
  setPricingData,
  setItemPrices,
  setSupplementSizePrices,
  DEFAULT_SUPPLEMENT_SIZE_PRICES,
} from '@/lib/pricing';

interface PricingContextValue {
  sizePrices: Record<string, number>;
  dayPromos: DayPromo[];
  itemPrices: Record<string, number>;
  supplementSizePrices: Record<string, number>;
  loading: boolean;
  refresh: () => Promise<void>;
}

const PricingContext = createContext<PricingContextValue>({
  sizePrices: DEFAULT_SIZE_PRICES,
  dayPromos: [],
  itemPrices: DEFAULT_ITEM_PRICES,
  supplementSizePrices: DEFAULT_SUPPLEMENT_SIZE_PRICES,
  loading: true,
  refresh: async () => {},
});

export function PricingProvider({ children }: { children: ReactNode }) {
  const [sizePrices, setSizePrices] = useState<Record<string, number>>(DEFAULT_SIZE_PRICES);
  const [dayPromos, setDayPromos] = useState<DayPromo[]>([]);
  const [itemPrices, setItemPricesState] = useState<Record<string, number>>(DEFAULT_ITEM_PRICES);
  const [supplementSizePrices, setSuppState] = useState<Record<string, number>>(DEFAULT_SUPPLEMENT_SIZE_PRICES);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [sizeRes, promoRes, itemRes] = await Promise.all([
      supabase.from('pizza_size_prices').select('*'),
      supabase.from('pizza_day_promos').select('*'),
      supabase.from('menu_item_prices').select('*'),
    ]);

    const spMap: Record<string, number> = { ...DEFAULT_SIZE_PRICES };
    const suppMap: Record<string, number> = { ...DEFAULT_SUPPLEMENT_SIZE_PRICES };
    (sizeRes.data ?? []).forEach((row: any) => {
      spMap[row.size_id] = Number(row.price);
      if (row.supplement_price != null) suppMap[row.size_id] = Number(row.supplement_price);
    });

    const promos: DayPromo[] = (promoRes.data ?? []).map((row: any) => ({
      id: row.id,
      day_of_week: row.day_of_week,
      size_id: row.size_id,
      price: row.price != null ? Number(row.price) : null,
      label: row.label,
      is_active: row.is_active,
      recurrence: (row.recurrence ?? 'weekly') as 'weekly' | 'monthly' | 'once',
      week_of_month: row.week_of_month ?? null,
      specific_date: row.specific_date ?? null,
      promo_type: (row.promo_type ?? 'fixed') as 'fixed' | 'second_half' | 'bogo',
    }));

    const ipMap: Record<string, number> = { ...DEFAULT_ITEM_PRICES };
    (itemRes.data ?? []).forEach((row: any) => {
      ipMap[row.item_key] = Number(row.price);
    });

    setPricingData(spMap, promos);
    setItemPrices(ipMap);
    setSupplementSizePrices(suppMap);
    setSuppState(suppMap);
    setSizePrices(spMap);
    setDayPromos(promos);
    setItemPricesState(ipMap);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const channel = supabase
      .channel('pricing-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pizza_size_prices' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pizza_day_promos' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_item_prices' }, () => load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [load]);

  return (
    <PricingContext.Provider value={{ sizePrices, dayPromos, itemPrices, supplementSizePrices, loading, refresh: load }}>
      {children}
    </PricingContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const usePricing = () => useContext(PricingContext);
