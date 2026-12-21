import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook to execute API calls with loading, error, and refetch states.
 */
export function useApi(apiFn, immediate = true, defaultData = null) {
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(
    async (...args) => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiFn(...args);
        const result = response.data !== undefined ? response.data : response;
        setData(result);
        return result;
      } catch (err) {
        setError(err.message || 'Failed to fetch data');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [apiFn]
  );

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { data, loading, error, refetch: execute, setData };
}
