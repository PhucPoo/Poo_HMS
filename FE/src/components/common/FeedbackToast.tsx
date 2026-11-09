import { useEffect, useId } from 'react';
import { toast } from 'sonner';

interface FeedbackToastProps {
  message: string;
  type: 'success' | 'error';
  trigger?: unknown;
}

export default function FeedbackToast({ message, type, trigger }: FeedbackToastProps) {
  const id = useId();

  useEffect(() => {
    if (message) {
      toast[type](message, { id });
    }
  }, [id, message, type, trigger]);

  return null;
}
