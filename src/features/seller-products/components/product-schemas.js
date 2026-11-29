import { z } from 'zod';

const CURRENT_YEAR = new Date().getFullYear();

/** Chuỗi tiền dạng "620.000.000" → số; rỗng → null. */
export const parseMoney = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits ? Number(digits) : null;
};

/** Số → "620.000.000". */
export const formatMoneyInput = (value) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
};

const productInfoShape = {
  productName: z
    .string()
    .trim()
    .min(5, 'Tên sản phẩm phải có ít nhất 5 ký tự')
    .max(200, 'Tên sản phẩm tối đa 200 ký tự'),
  categoryId: z.string().min(1, 'Vui lòng chọn danh mục sản phẩm'),
  condition: z.string().min(1, 'Vui lòng chọn tình trạng sản phẩm'),
  brand: z.string().trim().max(100, 'Thương hiệu tối đa 100 ký tự').optional().default(''),
  manufactureYear: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine(
      (v) => !v || (/^\d{4}$/.test(v) && Number(v) >= 1000 && Number(v) <= CURRENT_YEAR),
      `Năm sản xuất phải là năm hợp lệ (≤ ${CURRENT_YEAR})`,
    ),
  origin: z.string().trim().max(100, 'Xuất xứ tối đa 100 ký tự').optional().default(''),
  description: z
    .string()
    .trim()
    .min(20, 'Mô tả chi tiết phải có ít nhất 20 ký tự')
    .max(3000, 'Mô tả chi tiết tối đa 3000 ký tự'),
};

const autoAuctionShape = {
  autoEnabled: z.boolean().default(true),
  auctionType: z.string().default('ENGLISH'),
  startingPrice: z.string().optional().default(''),
  reservePrice: z.string().optional().default(''),
  bidIncrement: z.string().optional().default(''),
  durationHours: z.string().default('48'),
  startMode: z.enum(['AFTER_APPROVAL', 'SCHEDULED']).default('AFTER_APPROVAL'),
  startAt: z.string().optional().default(''),
};

const refineAutoAuction = (values, ctx) => {
  if (!values.autoEnabled) return;
  const starting = parseMoney(values.startingPrice);
  const reserve = parseMoney(values.reservePrice);
  const increment = parseMoney(values.bidIncrement);
  if (!starting || starting <= 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['startingPrice'],
      message: 'Nhập giá khởi điểm lớn hơn 0',
    });
  }
  if (!increment || increment <= 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['bidIncrement'],
      message: 'Nhập bước giá tối thiểu lớn hơn 0',
    });
  }
  if (reserve != null && starting && reserve < starting) {
    ctx.addIssue({
      code: 'custom',
      path: ['reservePrice'],
      message: 'Giá sàn bảo lưu phải lớn hơn hoặc bằng giá khởi điểm',
    });
  }
  if (values.startMode === 'SCHEDULED') {
    if (!values.startAt || new Date(values.startAt).getTime() <= Date.now()) {
      ctx.addIssue({
        code: 'custom',
        path: ['startAt'],
        message: 'Chọn thời điểm mở phiên trong tương lai',
      });
    }
  }
};

export const createSellerProductSchema = z
  .object({
    ...productInfoShape,
    ...autoAuctionShape,
    imageUrls: z.array(z.string().min(1)).default([]),
  })
  .superRefine(refineAutoAuction);

export const editSellerProductSchema = z
  .object({
    ...productInfoShape,
    ...autoAuctionShape,
  })
  .superRefine(refineAutoAuction);

export const DEFAULT_AUTO_AUCTION_VALUES = {
  autoEnabled: true,
  auctionType: 'ENGLISH',
  startingPrice: '',
  reservePrice: '',
  bidIncrement: '',
  durationHours: '48',
  startMode: 'AFTER_APPROVAL',
  startAt: '',
};

/** Giá trị form → payload API (trường có cấu trúc + autoAuction). */
export const toProductPayload = (values) => ({
  productName: values.productName.trim(),
  brand: values.brand?.trim() || null,
  manufactureYear: values.manufactureYear?.trim() || null,
  origin: values.origin?.trim() || null,
  description: values.description.trim(),
  categoryId: Number(values.categoryId),
  condition: values.condition,
  autoAuction: values.autoEnabled
    ? {
        enabled: true,
        auctionType: values.auctionType,
        startingPrice: parseMoney(values.startingPrice),
        reservePrice: parseMoney(values.reservePrice),
        bidIncrement: parseMoney(values.bidIncrement),
        durationHours: Number(values.durationHours),
        startMode: values.startMode,
        startAt:
          values.startMode === 'SCHEDULED' && values.startAt
            ? new Date(values.startAt).toISOString()
            : null,
      }
    : { enabled: false },
});

/** Cấu hình phiên tự động từ API chi tiết → giá trị form. */
export const autoAuctionToFormValues = (autoAuction) => {
  if (!autoAuction) return { ...DEFAULT_AUTO_AUCTION_VALUES, autoEnabled: false };
  const toLocalInput = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  return {
    autoEnabled: true,
    auctionType: autoAuction.auctionType || 'ENGLISH',
    startingPrice: formatMoneyInput(autoAuction.startingPrice),
    reservePrice: formatMoneyInput(autoAuction.reservePrice),
    bidIncrement: formatMoneyInput(autoAuction.bidIncrement),
    durationHours: String(autoAuction.durationHours || 48),
    startMode: autoAuction.startMode || 'AFTER_APPROVAL',
    startAt: toLocalInput(autoAuction.startAt),
  };
};

export const resubmitSellerProductSchema = z.object({
  note: z.string().trim().max(500, 'Ghi chú tối đa 500 ký tự').optional().default(''),
});
