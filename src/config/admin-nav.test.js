import { describe, expect, it } from 'vitest';

import { getAdminNav, hasAnyAdminRole } from '@/config/admin-nav';

const names = (nav) => [
  nav.overview.name,
  ...nav.groups.flatMap((g) => g.items.map((i) => i.name)),
];

describe('admin navbar theo vai trò', () => {
  it('Auction Admin có đúng 7 mục', () => {
    expect(names(getAdminNav(['ROLE_AUCTION_ADMIN']))).toEqual([
      'Tổng quan',
      'Kiểm duyệt sản phẩm',
      'Danh sách phiên đấu giá',
      'Danh mục sản phẩm',
      'Cảnh báo bất thường',
      'Báo cáo vi phạm',
      'Thống kê',
    ]);
  });

  it('Support Admin có đúng 2 mục', () => {
    expect(names(getAdminNav(['ROLE_SUPPORT_ADMIN']))).toEqual([
      'Tổng quan',
      'Tiếp nhận khiếu nại',
    ]);
  });

  it('Super Admin thấy hợp tất cả nhóm, Tổng quan chỉ 1 lần, có tiêu đề nhóm', () => {
    const nav = getAdminNav(['ROLE_SUPER_ADMIN']);
    const all = names(nav);
    expect(all.filter((n) => n === 'Tổng quan')).toHaveLength(1);
    expect(all).toContain('Kiểm duyệt sản phẩm');
    expect(all).toContain('Tiếp nhận khiếu nại');
    expect(nav.showGroupTitles).toBe(true);
    expect(all).toContain('Quản lý tài khoản');
  });

  it('Chỉ Super Admin thấy Quản lý tài khoản', () => {
    for (const role of [
      'ROLE_SYSTEM_ADMIN',
      'ROLE_AUCTION_ADMIN',
      'ROLE_FINANCE_ADMIN',
      'ROLE_SUPPORT_ADMIN',
    ]) {
      expect(names(getAdminNav([role]))).not.toContain('Quản lý tài khoản');
    }
  });

  it('Bidder không phải admin', () => {
    expect(hasAnyAdminRole(['ROLE_BIDDER'])).toBe(false);
    expect(getAdminNav(['ROLE_BIDDER']).groups).toHaveLength(0);
  });
});
