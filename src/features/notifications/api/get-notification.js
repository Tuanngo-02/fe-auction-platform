import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getNotification = async (notificationId) => {
  const res = await api.get(`/me/notifications/${notificationId}`);
  return unwrapResponse(res);
};

export const getNotificationQueryOptions = (notificationId) =>
  queryOptions({
    queryKey: ['notifications', 'detail', notificationId],
    queryFn: () => getNotification(notificationId),
  });

export const useNotification = ({ notificationId, queryConfig } = {}) =>
  useQuery({
    ...getNotificationQueryOptions(notificationId),
    enabled: Boolean(notificationId),
    ...queryConfig,
  });
