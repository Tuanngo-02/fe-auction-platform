import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

import { unwrapResponse } from './unwrap';

export const getSellerStatistics = async ({ fromDate, toDate } = {}) => {
  const params = {};
  if (fromDate) {
    params.fromDate = fromDate;
  }
  if (toDate) {
    params.toDate = toDate;
  }

  const res = await api.get('/seller/statistics', { params });
  const data = unwrapResponse(res) || {};
  return {
    totalProducts: Number(data.totalProducts ?? 0),
    approvedProducts: Number(data.approvedProducts ?? 0),
    totalAuctions: Number(data.totalAuctions ?? 0),
    activeAuctions: Number(data.activeAuctions ?? 0),
    finishedAuctions: Number(data.finishedAuctions ?? 0),
    auctionsWithWinner: Number(data.auctionsWithWinner ?? 0),
    totalOrders: Number(data.totalOrders ?? 0),
    completedOrders: Number(data.completedOrders ?? 0),
    totalOrderValue: Number(data.totalOrderValue ?? 0),
    paidValue: Number(data.paidValue ?? 0),
    successRate: data.successRate ?? 0,
    revenueByDay: Array.isArray(data.revenueByDay) ? data.revenueByDay : [],
    auctionsByStatus: Array.isArray(data.auctionsByStatus) ? data.auctionsByStatus : [],
    topProducts: Array.isArray(data.topProducts) ? data.topProducts : [],
  };
};

export const getSellerStatisticsQueryOptions = (range = {}) =>
  queryOptions({
    queryKey: ['seller-statistics', range],
    queryFn: () => getSellerStatistics(range),
  });

export const useSellerStatistics = ({ range = {}, queryConfig } = {}) =>
  useQuery({
    ...getSellerStatisticsQueryOptions(range),
    placeholderData: keepPreviousData,
    ...queryConfig,
  });
