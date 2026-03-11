import { useState, useEffect, useCallback, useRef } from 'react';
import { StorageService } from '../services/storage';

export function useStorage<T>(key: string, initialValue: T) {
  const [data, setData] = useState<T>(initialValue);
  const [loading, setLoading] = useState(true);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      const stored = await StorageService.get<T>(key);
      if (stored !== null) setData(stored);
      loaded.current = true;
      setLoading(false);
    })();
  }, [key]);

  const save = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setData((prev) => {
        const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;
        if (loaded.current) StorageService.set(key, next);
        return next;
      });
    },
    [key]
  );

  return { data, save, loading } as const;
}
