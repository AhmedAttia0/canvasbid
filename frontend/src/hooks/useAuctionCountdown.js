import { useState, useEffect, useRef } from "react";
import { bidService } from "../services/bidService";

export const useAuctionCountdown = ({ artworkId, startTime, endTime }) => {
  const [timeLeft, setTimeLeft] = useState("");
  const [isAuctionClosed, setIsAuctionClosed] = useState(false);
  const [isAuctionStarted, setIsAuctionStarted] = useState(true);
  const closingRequestedRef = useRef(false);

  useEffect(() => {
    closingRequestedRef.current = false;
  }, [artworkId]);

  useEffect(() => {
    if (!endTime) return;

    const calculateTimeLeft = () => {
      const end = new Date(endTime);

      if (end.getFullYear() <= 1) {
        setTimeLeft("No End Time Set");
        return true;
      }

      const now = Date.now();

      if (startTime) {
        const start = new Date(startTime);
        const startTimeMs = start.getTime();

        if (start.getFullYear() > 1 && startTimeMs > now) {
          setIsAuctionStarted(false);
          const startDiff = startTimeMs - now;
          const days = Math.floor(startDiff / (1000 * 60 * 60 * 24));
          const hours = Math.floor(
            (startDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
          );
          const minutes = Math.floor(
            (startDiff % (1000 * 60 * 60)) / (1000 * 60)
          );
          const seconds = Math.floor((startDiff % (1000 * 60)) / 1000);
          setTimeLeft(
            `Starts in: ${days > 0 ? days + "d " : ""}${hours}h ${minutes}m ${seconds}s`
          );
          return false;
        }
      }

      setIsAuctionStarted(true);

      const difference = end.getTime() - now;

      if (difference <= 0) {
        setTimeLeft("Auction Ended");
        setIsAuctionClosed(true);

        if (!closingRequestedRef.current && artworkId) {
          closingRequestedRef.current = true;
          bidService.closeAuction(artworkId).catch((err) => {
            console.error("Failed to close auction", err);
          });
        }
        return true;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft(
        `${days > 0 ? days + "d " : ""}${hours}h ${minutes}m ${seconds}s`
      );
      return false;
    };

    const isEnded = calculateTimeLeft();
    if (isEnded) return;

    const timer = setInterval(() => {
      const ended = calculateTimeLeft();
      if (ended) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [artworkId, startTime, endTime]);

  return { timeLeft, isAuctionStarted, isAuctionClosed };
};
