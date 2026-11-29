import { z } from 'zod';

export const RATING_LABELS = {
  1: 'Rất không hài lòng',
  2: 'Không hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Xuất sắc - Rất hài lòng',
};

const ROLE_LABELS = {
  SELLER: 'Người bán',
  ROLE_SELLER: 'Người bán',
  BIDDER: 'Người mua',
  BUYER: 'Người mua',
  ROLE_BIDDER: 'Người mua',
};

export const getCounterpartRoleLabel = (role) => {
  if (!role) return '—';
  const key = String(role).toUpperCase();
  return ROLE_LABELS[key] || String(role);
};

export const createReviewSchema = z.object({
  rating: z
    .number({ error: 'Vui lòng chọn số sao từ 1 đến 5' })
    .int('Số sao phải là số nguyên')
    .min(1, 'Vui lòng chọn số sao từ 1 đến 5')
    .max(5, 'Số sao tối đa là 5'),
  reviewContent: z
    .string()
    .trim()
    .max(1000, 'Nội dung đánh giá không được vượt quá 1000 ký tự')
    .optional()
    .default(''),
});
