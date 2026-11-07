import { useEffect, useState, type ReactNode } from 'react';

interface AutoDismissMessageProps {
  children: ReactNode;
  resetKey: unknown;
  delayMs?: number;
}

export default function AutoDismissMessage({
  children,
  resetKey,
  delayMs = 5000,
}: AutoDismissMessageProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const timeoutId = window.setTimeout(() => setVisible(false), delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [resetKey, delayMs]);

  return visible ? children : null;
}
