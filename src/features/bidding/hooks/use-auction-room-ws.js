import { Client } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { env } from '@/config/env';
import { storage } from '@/lib/storage';

const resolveWsUrl = () => {
  const apiUrl = env.API_URL || 'http://localhost:8081/api';
  if (apiUrl.startsWith('http://') || apiUrl.startsWith('https://')) {
    const url = new URL(apiUrl);
    const proto = url.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${url.host}/ws`;
  }
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
};

export const useAuctionRoomWs = ({ auctionId, bidderId, enabled = true }) => {
  const qc = useQueryClient();
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [liveError, setLiveError] = useState(null);
  const [lastEvent, setLastEvent] = useState(null);

  useEffect(() => {
    if (!auctionId || !enabled) return undefined;
    const token = storage.getToken();

    const client = new Client({
      brokerURL: resolveWsUrl(),
      connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
      reconnectDelay: 3000,
      onConnect: () => {
        setConnected(true);
        setLiveError(null);

        client.subscribe(`/topic/auction/${auctionId}`, (msg) => {
          try {
            const payload = JSON.parse(msg.body);
            setLastEvent(payload);
            if (payload?.event === 'NEW_BID' && payload?.currentPrice != null) {
              qc.setQueryData(['auction', String(auctionId)], (prev) => {
                if (!prev) return prev;
                const inner = prev.data ?? prev;
                const updated = {
                  ...inner,
                  currentPrice: payload.currentPrice,
                  bidCount: Number(inner.bidCount ?? 0) + 1,
                };
                return prev.data ? { ...prev, data: updated } : updated;
              });
            }
            if (payload?.event === 'AUCTION_EXTENDED' && payload?.newEndAt) {
              qc.setQueryData(['auction', String(auctionId)], (prev) => {
                if (!prev) return prev;
                const inner = prev.data ?? prev;
                const updated = { ...inner, endAt: payload.newEndAt };
                return prev.data ? { ...prev, data: updated } : updated;
              });
            }
            if (payload?.event === 'AUCTION_ENDED') {
              qc.setQueryData(['auction', String(auctionId)], (prev) => {
                if (!prev) return prev;
                const inner = prev.data ?? prev;
                const updated = {
                  ...inner,
                  status: payload.status || 'FINISHED',
                  ...(payload.winningPrice != null ? { currentPrice: payload.winningPrice } : {}),
                };
                return prev.data ? { ...prev, data: updated } : updated;
              });
              qc.invalidateQueries({ queryKey: ['my-auction-results'] });
              qc.invalidateQueries({ queryKey: ['my-notifications'] });
              qc.invalidateQueries({ queryKey: ['notifications-unread-count'] });
            }
            qc.invalidateQueries({ queryKey: ['auction', String(auctionId)] });
            qc.invalidateQueries({ queryKey: ['auction-bids', String(auctionId)] });
            qc.invalidateQueries({ queryKey: ['authenticated-user'] });
            qc.invalidateQueries({ queryKey: ['my-bids'] });
          } catch {
            // ignore malformed frame
          }
        });

        if (token) {
          client.subscribe('/user/queue/errors', (msg) => {
            try {
              const payload = JSON.parse(msg.body);
              setLiveError(payload?.message || 'Không thể đặt giá');
            } catch {
              setLiveError('Không thể đặt giá');
            }
          });
        }
      },
      onDisconnect: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
      onStompError: (frame) => {
        setConnected(false);
        setLiveError(frame?.headers?.message || 'Lỗi kết nối phòng đấu giá');
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      clientRef.current = null;
      client.deactivate();
      setConnected(false);
    };
  }, [auctionId, enabled, qc]);

  const placeBid = useCallback(
    (bidAmount) => {
      setLiveError(null);
      const client = clientRef.current;
      if (!client || !client.connected) {
        setLiveError('Chưa kết nối tới máy chủ thời gian thực, vui lòng thử lại.');
        return false;
      }
      client.publish({
        destination: `/app/auction/${auctionId}/bid`,
        body: JSON.stringify({ bidderId, bidAmount }),
      });
      return true;
    },
    [auctionId, bidderId],
  );

  return { connected, liveError, lastEvent, placeBid, clearError: () => setLiveError(null) };
};
