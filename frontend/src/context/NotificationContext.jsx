import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useLocation } from "react-router-dom";
import { notificationService } from "../services/notificationService";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

const normalizeNotifications = (response) => {
  let dataToSet = [];
  if (Array.isArray(response)) {
    dataToSet = response;
  } else if (response && Array.isArray(response.data)) {
    dataToSet = response.data;
  } else if (response && Array.isArray(response.notifications)) {
    dataToSet = response.notifications;
  } else if (response && typeof response === "object") {
    dataToSet = [response];
  } else if (response && typeof response === "string") {
    dataToSet = [{ message: response }];
  }

  let localNotifs = [];
  try {
    localNotifs = JSON.parse(localStorage.getItem("localNotifications") || "[]");
  } catch {
    localNotifs = [];
  }

  const combined = [...localNotifs, ...dataToSet];
  const seen = new Set();
  const deduped = combined.filter((n) => {
    const key =
      (n.message || n.content || n.body || "") +
      (n.title || n.header || "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  deduped.sort((a, b) => {
    const dateA = new Date(a.createdAt || a.date || a.timestamp || 0);
    const dateB = new Date(b.createdAt || b.date || b.timestamp || 0);
    return dateB - dateA;
  });

  return deduped;
};

export const NotificationProvider = ({ children }) => {
  const { isAuthenticated, isBuyer } = useAuth();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toastNotification, setToastNotification] = useState(null);

  const prevCountRef = useRef(-1);
  const toastTimerRef = useRef(null);
  const pathnameRef = useRef(location.pathname);

  useEffect(() => {
    pathnameRef.current = location.pathname;
    if (location.pathname === "/notifications" && isAuthenticated && isBuyer) {
      localStorage.setItem(
        "readNotificationsCount",
        notifications.length.toString()
      );
      setUnreadCount(0);
    }
  }, [location.pathname, notifications.length, isAuthenticated, isBuyer]);

  const dismissToast = useCallback(() => {
    setToastNotification(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const fetchNotifications = useCallback(
    async ({ showLoading = false } = {}) => {
      if (!isAuthenticated || !isBuyer) {
        setNotifications([]);
        setUnreadCount(0);
        setError(null);
        setLoading(false);
        prevCountRef.current = -1;
        return;
      }

      if (showLoading) {
        setLoading(true);
      }

      try {
        const response = await notificationService.getNotifications();
        const normalized = normalizeNotifications(response);

        setNotifications(normalized);
        setError(null);

        const totalCount = normalized.length;
        const prevCount = prevCountRef.current;

        if (pathnameRef.current === "/notifications") {
          localStorage.setItem("readNotificationsCount", totalCount.toString());
          setUnreadCount(0);
        } else {
          const readCount = parseInt(
            localStorage.getItem("readNotificationsCount") || "0",
            10
          );
          setUnreadCount(Math.max(0, totalCount - readCount));
        }

        if (totalCount > prevCount && prevCount !== -1) {
          const newest = normalized[0];
          setToastNotification(newest);
          if (toastTimerRef.current) {
            clearTimeout(toastTimerRef.current);
          }
          toastTimerRef.current = setTimeout(() => {
            setToastNotification(null);
          }, 5000);
        }

        prevCountRef.current = totalCount;
      } catch (err) {
        console.error("Error fetching notifications:", err);
        const fallback = normalizeNotifications([]);
        setNotifications(fallback);

        if (err.message && err.message.includes("404")) {
          setError(null);
        } else {
          setError(err.message || "Failed to load notifications.");
        }
      } finally {
        if (showLoading) {
          setLoading(false);
        }
      }
    },
    [isAuthenticated, isBuyer]
  );

  useEffect(() => {
    if (!isAuthenticated || !isBuyer) {
      setNotifications([]);
      setUnreadCount(0);
      setError(null);
      prevCountRef.current = -1;
      return;
    }

    fetchNotifications({ showLoading: true });
    const interval = setInterval(() => {
      fetchNotifications({ showLoading: false });
    }, 10000);

    return () => {
      clearInterval(interval);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [isAuthenticated, isBuyer, fetchNotifications]);

  const refreshNotifications = useCallback(
    () => fetchNotifications({ showLoading: prevCountRef.current === -1 }),
    [fetchNotifications]
  );

  const contextValue = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      toastNotification,
      dismissToast,
      refreshNotifications,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      toastNotification,
      dismissToast,
      refreshNotifications,
    ]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}
    </NotificationContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider"
    );
  }
  return context;
};
