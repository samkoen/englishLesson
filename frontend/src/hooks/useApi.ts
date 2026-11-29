import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { errorMessage } from '../i18n/he';

interface ApiState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

/** Loads data once on mount, with Hebrew error messages. */
export function useApi<T>(load: () => Promise<T>, deps: unknown[] = []): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableLoad = useCallback(load, deps);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    stableLoad()
      .then((value) => active && setData(value))
      .catch((caught) => active && setError(errorMessage(caught instanceof ApiError ? caught.code : 'UNKNOWN')))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [stableLoad, version]);

  return { data, error, loading, reload: () => setVersion((v) => v + 1) };
}
