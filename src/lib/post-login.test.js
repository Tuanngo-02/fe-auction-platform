import { describe, expect, it } from 'vitest';

import { getPostLoginPath } from './post-login';

const user = (...roles) => ({ roles });

describe('getPostLoginPath', () => {
  it('đưa mọi loại admin về Cổng quản trị', () => {
    expect(getPostLoginPath(user('ROLE_SUPER_ADMIN'))).toBe('/admin');
    expect(getPostLoginPath(user('ROLE_AUCTION_ADMIN'))).toBe('/admin');
    expect(getPostLoginPath(user('ROLE_SUPPORT_ADMIN'), '/')).toBe('/admin');
    expect(getPostLoginPath({ authorities: ['ROLE_AUCTION_ADMIN'] })).toBe('/admin');
  });

  it('admin quay lại đúng trang quản trị đang mở trước khi đăng nhập', () => {
    expect(getPostLoginPath(user('ROLE_AUCTION_ADMIN'), '/admin/auction/products')).toBe(
      '/admin/auction/products',
    );
    expect(getPostLoginPath(user('ROLE_AUCTION_ADMIN'), '/seller')).toBe('/admin');
  });

  it('seller về Cổng người bán, hoặc trang đang mở trước đó', () => {
    expect(getPostLoginPath(user('ROLE_SELLER', 'ROLE_BIDDER'))).toBe('/seller');
    expect(getPostLoginPath(user('ROLE_SELLER', 'ROLE_BIDDER'), '/seller/auctions/5/live')).toBe(
      '/seller/auctions/5/live',
    );
  });

  it('bidder về trang chủ, không được chuyển vào /admin hoặc /seller', () => {
    expect(getPostLoginPath(user('ROLE_BIDDER'))).toBe('/');
    expect(getPostLoginPath(user('ROLE_BIDDER'), '/auctions/5004')).toBe('/auctions/5004');
    expect(getPostLoginPath(user('ROLE_BIDDER'), '/admin')).toBe('/');
    expect(getPostLoginPath(user('ROLE_BIDDER'), '/seller')).toBe('/');
    expect(getPostLoginPath(user('ROLE_BIDDER'), '//evil.example')).toBe('/');
  });
});
