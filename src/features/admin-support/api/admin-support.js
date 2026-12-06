import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';

const BASE = '/admin/support';
const KEY = 'admin-support';

const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

export const useSupportOverview = () =>
  useQuery({
    queryKey: [KEY, 'overview'],
    queryFn: async () => unwrap(await api.get(`${BASE}/overview`)),
  });

export const useSupportComplaints = (params) =>
  useQuery({
    queryKey: [KEY, 'complaints', params],
    queryFn: async () => {
      const data = unwrap(await api.get(`${BASE}/complaints`, { params: clean(params) })) || {};
      return {
        items: Array.isArray(data.items) ? data.items : [],
        totalElements: Number(data.totalElements ?? 0),
      };
    },
    placeholderData: keepPreviousData,
  });

export const useSupportComplaint = (complaintId) =>
  useQuery({
    queryKey: [KEY, 'complaint', String(complaintId)],
    queryFn: async () => unwrap(await api.get(`${BASE}/complaints/${complaintId}`)),
    enabled: Boolean(complaintId),
  });

const useSupportMutation = (mutationFn, message) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KEY] });
      useNotifications
        .getState()
        .addNotification({ type: 'success', title: 'Thành công', message });
    },
  });
};

export const useAssignComplaint = () =>
  useSupportMutation(
    ({ complaintId }) => api.patch(`${BASE}/complaints/${complaintId}/assign`, {}),
    'Đã tiếp nhận khiếu nại',
  );

export const useResolveComplaint = () =>
  useSupportMutation(
    ({ complaintId, resolutionNote }) =>
      api.patch(`${BASE}/complaints/${complaintId}/process`, {
        status: 'RESOLVED',
        resolutionNote,
      }),
    'Đã đóng khiếu nại với kết quả xử lý',
  );

export const useRequestEvidence = () =>
  useSupportMutation(
    ({ complaintId, recipientIds, content }) =>
      api.post(`${BASE}/complaints/${complaintId}/evidence-requests`, { recipientIds, content }),
    'Đã gửi yêu cầu bổ sung bằng chứng',
  );

export const useSendComplaintResponse = () =>
  useSupportMutation(
    ({ complaintId, recipientIds, content }) =>
      api.post(`${BASE}/complaints/${complaintId}/responses`, { recipientIds, content }),
    'Đã gửi phản hồi',
  );
