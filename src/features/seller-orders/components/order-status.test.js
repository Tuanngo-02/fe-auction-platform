import { describe, expect, it } from 'vitest';

import { getTimelineStatusLabel } from './order-status';

describe('getTimelineStatusLabel', () => {
  it('ánh xạ các mã trạng thái timeline sang nhãn tiếng Việt', () => {
    expect(getTimelineStatusLabel('ORDER_CREATED')).toBe('Tạo đơn hàng');
    expect(getTimelineStatusLabel('PAYMENT_PAID')).toBe('Đã thanh toán');
    expect(getTimelineStatusLabel('PAYMENT_COMPLETED')).toBe('Đã thanh toán');
    expect(getTimelineStatusLabel('PAYMENT_SUCCESS')).toBe('Đã thanh toán');
    expect(getTimelineStatusLabel('PAYMENT_PENDING')).toBe('Chờ thanh toán');
    expect(getTimelineStatusLabel('SHIPMENT_PREPARING')).toBe('Đang chuẩn bị hàng');
    expect(getTimelineStatusLabel('SHIPMENT_IN_TRANSIT')).toBe('Đang vận chuyển');
    expect(getTimelineStatusLabel('SHIPPING')).toBe('Đang vận chuyển');
    expect(getTimelineStatusLabel('SHIPMENT_DELIVERED')).toBe('Đã giao hàng');
    expect(getTimelineStatusLabel('ORDER_COMPLETED')).toBe('Hoàn tất');
  });

  it('giữ nguyên mã gốc đối với trạng thái không xác định', () => {
    expect(getTimelineStatusLabel('UNKNOWN_CUSTOM_EVENT')).toBe('UNKNOWN_CUSTOM_EVENT');
    expect(getTimelineStatusLabel('')).toBe('—');
  });
});
