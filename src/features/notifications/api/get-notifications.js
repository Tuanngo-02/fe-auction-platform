import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getNotifications = async ({ isRead, type, page = 0, size = 10 } = {}) => {
  const params = { page, size };
  if (typeof isRead === 'boolean') {
    params.isRead = isRead;
  }
  if (type) {
    params.type = type;
  }

  const res = await api.get('/me/notifications', { params });
  const data = unwrapResponse(res) || {};
  return {
    items: Array.isArray(data.items) ? data.items : [],
    totalElements: Number(data.totalElements ?? 0),
    page: Number(data.page ?? page),
    size: Number(data.size ?? size),
    unreadCount: Number(data.unreadCount ?? 0),
  };
};

export const getNotificationsQueryOptions = (filters = {}) =>
  queryOptions({
    queryKey: ['notifications', 'list', filters],
    queryFn: () => getNotifications(filters),
  });

export const useNotificationsList = ({ filters = {}, queryConfig } = {}) =>
  useQuery({
    ...getNotificationsQueryOptions(filters),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
