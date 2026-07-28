import { useState, useCallback } from 'react';
import { extractErrorMessage } from '../utils/errorUtils';

interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (...args: unknown[]) => Promise<T | null>;
  reset: () => void;
}

/**
 * Generic hook for managing async API call state.
 *
 * @example
 * const { data, isLoading, error, execute } = useApi(smartCardApi.getById);
 * useEffect(() => { execute(cardId); }, [cardId]);
 */
export const useApi = <T>(
  apiFunction: (...args: unknown[]) => Promise<{ data: { data: T } }>,
): UseApiReturn<T> => {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: unknown[]): Promise<T | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        const response = await apiFunction(...args);
        const data = response.data.data;
        setState({ data, isLoading: false, error: null });
        return data;
      } catch (err) {
        const errorMessage = extractErrorMessage(err);
        setState((prev) => ({ ...prev, isLoading: false, error: errorMessage }));
        return null;
      }
    },
    [apiFunction],
  );

  const reset = useCallback(() => {
    setState({ data: null, isLoading: false, error: null });
  }, []);

  return { ...state, execute, reset };
};
