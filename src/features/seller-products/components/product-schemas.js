import { z } from 'zod';

export const createSellerProductSchema = z.object({
  productInformation: z
    .string()
    .trim()
    .min(5, 'Thông tin sản phẩm phải có ít nhất 5 ký tự')
    .max(2000, 'Thông tin sản phẩm tối đa 2000 ký tự'),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục sản phẩm'),
  condition: z.string().min(1, 'Vui lòng chọn tình trạng sản phẩm'),
  imageUrls: z
    .array(z.string().min(1))
    .min(1, 'Vui lòng tải lên ít nhất 1 hình ảnh sản phẩm'),
});

export const editSellerProductSchema = z.object({
  productInformation: z
    .string()
    .trim()
    .min(5, 'Thông tin sản phẩm phải có ít nhất 5 ký tự')
    .max(2000, 'Thông tin sản phẩm tối đa 2000 ký tự'),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục sản phẩm'),
  condition: z.string().min(1, 'Vui lòng chọn tình trạng sản phẩm'),
});

export const resubmitSellerProductSchema = z.object({
  note: z
    .string()
    .trim()
    .max(500, 'Ghi chú tối đa 500 ký tự')
    .optional()
    .default(''),
});
