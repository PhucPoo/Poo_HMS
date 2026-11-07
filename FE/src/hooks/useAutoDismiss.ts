import { useEffect, useRef } from 'react';

export function useAutoDismiss(
  isActive: boolean,
  onDismiss: () => void,
  resetKey?: unknown,
  delayMs = 5000,
) {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (!isActive) return;

    const timeoutId = window.setTimeout(() => onDismissRef.current(), delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [isActive, resetKey, delayMs]);
}
