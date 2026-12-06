import { z } from 'zod';

const validateAuctionPricingAndSchedule = (data, ctx) => {
  const startingPrice = Number(data.startingPrice);
  if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['startingPrice'],
      message: 'Giá khởi điểm phải lớn hơn 0',
    });
  }

  const bidIncrement = Number(data.bidIncrement);
  if (!Number.isFinite(bidIncrement) || bidIncrement <= 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['bidIncrement'],
      message: 'Bước giá tối thiểu phải lớn hơn 0',
    });
  }

  const reserveRaw = typeof data.reservePrice === 'string' ? data.reservePrice.trim() : '';
  if (reserveRaw !== '') {
    const reservePrice = Number(reserveRaw);
    if (!Number.isFinite(reservePrice) || reservePrice <= 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['reservePrice'],
        message: 'Giá dự trữ phải lớn hơn 0',
      });
    } else if (
      Number.isFinite(startingPrice) &&
      startingPrice > 0 &&
      reservePrice < startingPrice
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['reservePrice'],
        message: 'Giá dự trữ phải lớn hơn hoặc bằng giá khởi điểm',
      });
    }
  }

  const startDate = data.startAt ? new Date(data.startAt) : null;
  const endDate = data.endAt ? new Date(data.endAt) : null;

  if (startDate && Number.isNaN(startDate.getTime())) {
    ctx.addIssue({
      code: 'custom',
      path: ['startAt'],
      message: 'Thời gian bắt đầu không hợp lệ',
    });
  } else if (startDate && startDate.getTime() <= Date.now()) {
    ctx.addIssue({
      code: 'custom',
      path: ['startAt'],
      message: 'Thời gian bắt đầu phải ở tương lai',
    });
  }

  if (endDate && Number.isNaN(endDate.getTime())) {
    ctx.addIssue({
      code: 'custom',
      path: ['endAt'],
      message: 'Thời gian kết thúc không hợp lệ',
    });
  } else if (
    startDate &&
    endDate &&
    !Number.isNaN(startDate.getTime()) &&
    !Number.isNaN(endDate.getTime()) &&
    endDate.getTime() <= startDate.getTime()
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['endAt'],
      message: 'Thời gian kết thúc phải sau thời gian bắt đầu',
    });
  }
};

export const createSellerAuctionSchema = z
  .object({
    productId: z.string().min(1, 'Vui lòng chọn sản phẩm đấu giá'),
    startingPrice: z.string().trim().min(1, 'Vui lòng nhập giá khởi điểm'),
    reservePrice: z.string().trim().optional().default(''),
    bidIncrement: z.string().trim().min(1, 'Vui lòng nhập bước giá tối thiểu'),
    startAt: z.string().trim().min(1, 'Vui lòng chọn thời gian bắt đầu'),
    endAt: z.string().trim().min(1, 'Vui lòng chọn thời gian kết thúc'),
  })
  .superRefine(validateAuctionPricingAndSchedule);

export const editSellerAuctionSchema = z
  .object({
    startingPrice: z.string().trim().min(1, 'Vui lòng nhập giá khởi điểm'),
    reservePrice: z.string().trim().optional().default(''),
    bidIncrement: z.string().trim().min(1, 'Vui lòng nhập bước giá tối thiểu'),
    startAt: z.string().trim().min(1, 'Vui lòng chọn thời gian bắt đầu'),
    endAt: z.string().trim().min(1, 'Vui lòng chọn thời gian kết thúc'),
  })
  .superRefine(validateAuctionPricingAndSchedule);
