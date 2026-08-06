import { useState, useCallback } from "react";
import type { LoadingState } from "@/types";

export function useAsync<T>() {
  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (asyncFn: () => Promise<T>) => {
      setState({ isLoading: true, error: null });
      try {
        const data = await asyncFn();
        setState({ isLoading: false, error: null });
        return data;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An error occurred";
        setState({ isLoading: false, error: errorMessage });
        throw error;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null });
  }, []);

  return { ...state, execute, reset };
}
