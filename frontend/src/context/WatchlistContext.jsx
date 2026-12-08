import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { artworkService } from "../services/artworkService";
import { useAuth } from "./AuthContext";

const WatchlistContext = createContext(null);

export const WatchlistProvider = ({ children }) => {
  const { isAuthenticated, isBuyer } = useAuth();
  const [watchlistItems, setWatchlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState(null);

  const fetchWatchlist = useCallback(async () => {
    if (!isAuthenticated || !isBuyer) {
      setWatchlistItems([]);
      setError(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await artworkService.getWatchlist();
      setWatchlistItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load watchlist");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isBuyer]);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  const isInWatchlist = useCallback(
    (artworkId) => {
      const numericId = parseInt(artworkId, 10);
      return watchlistItems.some((item) => item.artworkId === numericId);
    },
    [watchlistItems]
  );

  const toggleWatchlist = useCallback(
    async (artworkId) => {
      const numericId = parseInt(artworkId, 10);
      const currentlyWatched = watchlistItems.some(
        (item) => item.artworkId === numericId
      );

      const previousItems = watchlistItems;
      setMutating(true);

      try {
        if (currentlyWatched) {
          setWatchlistItems((prev) =>
            prev.filter((item) => item.artworkId !== numericId)
          );
          await artworkService.removeFromWatchlist(numericId);
          return { added: false };
        } else {
          setWatchlistItems((prev) => [...prev, { artworkId: numericId }]);
          await artworkService.addToWatchlist(numericId);
          // Sync full item metadata (title, image) from server
          const synced = await artworkService.getWatchlist();
          if (Array.isArray(synced)) {
            setWatchlistItems(synced);
          }
          return { added: true };
        }
      } catch (err) {
        setWatchlistItems(previousItems);
        throw err;
      } finally {
        setMutating(false);
      }
    },
    [watchlistItems]
  );

  const removeFromWatchlist = useCallback(
    async (artworkId) => {
      const numericId = parseInt(artworkId, 10);
      const previousItems = watchlistItems;
      setMutating(true);
      setWatchlistItems((prev) =>
        prev.filter((item) => item.artworkId !== numericId)
      );

      try {
        await artworkService.removeFromWatchlist(numericId);
      } catch (err) {
        setWatchlistItems(previousItems);
        throw err;
      } finally {
        setMutating(false);
      }
    },
    [watchlistItems]
  );

  const contextValue = useMemo(
    () => ({
      watchlistItems,
      loading,
      mutating,
      error,
      isInWatchlist,
      toggleWatchlist,
      removeFromWatchlist,
      refreshWatchlist: fetchWatchlist,
    }),
    [
      watchlistItems,
      loading,
      mutating,
      error,
      isInWatchlist,
      toggleWatchlist,
      removeFromWatchlist,
      fetchWatchlist,
    ]
  );

  return (
    <WatchlistContext.Provider value={contextValue}>
      {children}
    </WatchlistContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error("useWatchlist must be used within a WatchlistProvider");
  }
  return context;
};
