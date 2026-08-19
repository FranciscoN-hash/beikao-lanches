import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { StoreSettings } from '@/types';
import { isStoreOpen as checkIsOpen } from '@/utils/format';

export function useStoreSettings() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('store_settings').select('*').limit(1).maybeSingle();
      const s = data as StoreSettings | null;
      setSettings(s);
      if (s) {
        setIsOpen(checkIsOpen(s));
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  return { settings, loading, isOpen };
}
