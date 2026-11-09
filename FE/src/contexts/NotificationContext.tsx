import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { isAxiosError } from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { notificationApi } from '@/services/api/notificationApi';
import type { NotificationItem } from '@/types/notification';

const REFRESH_INTERVAL_MS = 60_000;

interface NotificationState {
  identity: string | null;
  items: NotificationItem[];
  error: string | null;
}

interface NotificationContextValue {
  notifications: NotificationItem[];
  notificationsError: string | null;
  markAsRead: (notification: NotificationItem) => Promise<boolean>;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user, token } = useAuth();
  const identity = isAuthenticated && user && token ? `${user.id}:${token}` : null;
  const [state, setState] = useState<NotificationState>({ identity: null, items: [], error: null });
  const reads = useRef<{ identity: string | null; revision: number; revisions: Map<number, number> }>({
    identity: null,
    revision: 0,
    revisions: new Map(),
  });

  useEffect(() => {
    reads.current = { identity, revision: 0, revisions: new Map() };
    if (!identity) {
      setState({ identity: null, items: [], error: null });
      return;
    }

    let active = true;
    let timeoutId: number | undefined;
    const controller = new AbortController();
    setState({ identity, items: [], error: null });

    const loadNotifications = async () => {
      const requestRevision = reads.current.revision;
      try {
        const response = await notificationApi.getAll(controller.signal);
        if (!response.data.success) {
          throw new Error(response.data.message || 'Không thể tải thông báo.');
        }
        if (active) {
          setState((current) => ({
            identity,
            items: (response.data.items ?? []).map((item) => {
              const readRevision = reads.current.revisions.get(item.notificationID) ?? 0;
              if (readRevision <= requestRevision) return item;
              return current.items.find((previous) => previous.notificationID === item.notificationID) ?? item;
            }),
            error: null,
          }));
        }
      } catch (error) {
        if (active) {
          console.error('Failed to load notifications:', error);
          setState((current) => current.identity === identity
            ? { ...current, error: getErrorMessage(error, 'Không thể tải thông báo.') }
            : current);
        }
      } finally {
        if (active) {
          timeoutId = window.setTimeout(() => void loadNotifications(), REFRESH_INTERVAL_MS);
        }
      }
    };

    timeoutId = window.setTimeout(() => void loadNotifications(), 0);
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [identity]);

  const markAsRead = useCallback(async (notification: NotificationItem) => {
    if (notification.isRead) return true;
    if (!identity) return false;

    try {
      const response = await notificationApi.markAsRead(notification.notificationID);
      if (!response.data.success) {
        throw new Error(response.data.message || 'Không thể đánh dấu thông báo đã đọc.');
      }
      const readAt = response.data.data?.readAt ?? new Date().toISOString();
      if (reads.current.identity === identity) {
        reads.current.revision += 1;
        reads.current.revisions.set(notification.notificationID, reads.current.revision);
      }
      setState((current) => current.identity === identity
        ? {
            ...current,
            error: null,
            items: current.items.map((item) => item.notificationID === notification.notificationID
              ? { ...item, isRead: true, readAt }
              : item),
          }
        : current);
      return true;
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      setState((current) => current.identity === identity
        ? { ...current, error: getErrorMessage(error, 'Không thể đánh dấu thông báo đã đọc.') }
        : current);
      return false;
    }
  }, [identity]);

  const currentState = state.identity === identity ? state : null;
  return (
    <NotificationContext.Provider value={{
      notifications: currentState?.items ?? [],
      notificationsError: currentState?.error ?? null,
      markAsRead,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used inside NotificationProvider');
  }
  return context;
}
