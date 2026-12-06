import { hasAnyAdminRole } from '@/config/admin-nav';
import { paths } from '@/config/paths';

/** Gộp role từ cả `roles` và `authorities` của /users/me. */
export const getRoles = (user) => [
  ...new Set([...(user?.roles || []), ...(user?.authorities || [])]),
];

const isSafeInternalPath = (to) =>
  typeof to === 'string' && to.startsWith('/') && !to.startsWith('//');

const startsWithSegment = (to, prefix) => to === prefix || to.startsWith(`${prefix}/`);

/**
 * Trang đích sau khi đăng nhập (một trang login duy nhất cho mọi tài khoản):
 * - Admin (bất kỳ role quản trị nào) → Cổng quản trị /admin
 * - Người bán (ROLE_SELLER) → Cổng người bán /seller
 * - Người mua (ROLE_BIDDER) → trang chủ
 * `redirectTo` chỉ được dùng khi trang đó phù hợp với role (không đưa người thường vào /admin,
 * không đưa người không phải seller vào /seller, không đưa admin ra trang của người dùng).
 */
export const getPostLoginPath = (user, redirectTo) => {
  const roles = getRoles(user);
  const isAdmin = hasAnyAdminRole(roles);
  const isSeller = roles.includes('ROLE_SELLER');
  const target = isSafeInternalPath(redirectTo) ? redirectTo : null;
  const isAuthPage = target && startsWithSegment(target, '/auth');

  if (isAdmin) {
    return target && startsWithSegment(target, '/admin') && !target.startsWith('/admin/login')
      ? target
      : paths.adminPortal.root.getHref();
  }
  if (target && !isAuthPage && !startsWithSegment(target, '/admin')) {
    if (!startsWithSegment(target, '/seller') || isSeller) return target;
  }
  return isSeller ? paths.sellerPortal.root.getHref() : paths.home.getHref();
};
