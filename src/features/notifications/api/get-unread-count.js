import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getUnreadCount = async () => {
  const res = await api.get('/me/notifications/unread-count');
  const data = unwrapResponse(res) || {};
  return Number(data.unreadCount ?? 0);
};

export const getUnreadCountQueryOptions = () =>
  queryOptions({
    queryKey: ['notifications', 'unread-count'],
    queryFn: getUnreadCount,
  });

export const useUnreadCount = ({ queryConfig } = {}) =>
  useQuery({
    ...getUnreadCountQueryOptions(),
    refetchInterval: 30000,
    ...queryConfig,
  });
