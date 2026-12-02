import { describe, expect, it } from 'vitest';

import { roleLabel, validateAccountForm } from '@/features/admin-accounts/utils/account-meta';

describe('validateAccountForm', () => {
  it('hợp lệ khi đủ họ tên, email, vai trò (số điện thoại không bắt buộc)', () => {
    expect(
      validateAccountForm({
        fullName: 'Nguyễn Văn A',
        email: 'a@auctionhub.vn',
        phone: '',
        role: 'ROLE_BIDDER',
      }),
    ).toEqual({});
  });

  it('báo lỗi từng trường sai', () => {
    const errors = validateAccountForm({
      fullName: 'A',
      email: 'sai-email',
      phone: '123',
      role: '',
    });
    expect(Object.keys(errors).sort()).toEqual(['email', 'fullName', 'phone', 'role']);
  });

  it('nhận số điện thoại 10-11 số bắt đầu bằng 0', () => {
    const base = { fullName: 'Người Bán', email: 'b@x.vn', role: 'ROLE_SELLER' };
    expect(validateAccountForm({ ...base, phone: '0905111222' })).toEqual({});
    expect(validateAccountForm({ ...base, phone: '09051112223' })).toEqual({});
    expect(validateAccountForm({ ...base, phone: '9905111222' }).phone).toBeTruthy();
  });
});

describe('roleLabel', () => {
  it('hiển thị tên tiếng Việt cho role', () => {
    expect(roleLabel('ROLE_FINANCE_ADMIN')).toBe('Quản trị tài chính');
    expect(roleLabel('ROLE_SELLER')).toBe('Người bán');
    expect(roleLabel('ROLE_OTHER')).toBe('OTHER');
  });
});
