import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { statusCode, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

/** Số danh mục tối đa (khớp personal.interests.max_categories phía BE). */
export const MAX_INTEREST_CATEGORIES = 5;
export const MAX_INTEREST_KEYWORDS = 200;

/** Danh sách lựa chọn: dùng lại GET /api/categories có sẵn. */
export const getInterestCategories = async () => {
  const data = unwrap(await api.get('/categories'));
  return Array.isArray(data) ? data : [];
};

export const useInterestCategories = ({ enabled = true } = {}) =>
  useQuery(
    queryOptions({
      queryKey: ['categories'],
      queryFn: getInterestCategories,
      staleTime: 5 * 60 * 1000,
      enabled,
    }),
  );

/** PUT /api/users/me/interests: { categoryIds, keywords } → InterestsDTO (status DONE). */
export const saveInterests = async ({ categoryIds, keywords }) =>
  unwrap(await api.put('/users/me/interests', { categoryIds, keywords: keywords?.trim() || null }));

/** POST /api/users/me/interests/skip → InterestsDTO (status SKIPPED). */
export const skipInterests = async () => unwrap(await api.post('/users/me/interests/skip'));

const useInterestMutation = (mutationFn, { onSuccess } = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      // Cập nhật cờ needsInterestOnboarding / interests trong /users/me và mục "Dành cho bạn".
      queryClient.invalidateQueries({ queryKey: ['authenticated-user'] });
      queryClient.invalidateQueries({ queryKey: ['for-you'] });
      onSuccess?.(data);
    },
  });
};

export const useSaveInterests = (options) => useInterestMutation(saveInterests, options);

export const useSkipInterests = (options) => useInterestMutation(skipInterests, options);
