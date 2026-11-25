import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '../api/api';
import { DEFAULT_SETTINGS, type StoreSettings } from '../pricing';

/**
 * The delivery fee and tax the admin set. Shows the defaults until loaded,
 * so the cart can always show an estimate.
 */
export function useStoreSettings(): StoreSettings {
  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: () => settingsApi.get(),
    staleTime: 5 * 60 * 1000,
  });
  return data ?? DEFAULT_SETTINGS;
}
