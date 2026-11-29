import { describe, expect, it } from 'vitest';

import { activationSchema } from '@/features/admin-auth/utils/admin-auth-utils';

describe('activationSchema', () => {
  it('chấp nhận mật khẩu mạnh và khớp', () => {
    expect(
      activationSchema.safeParse({ newPassword: 'Admin1234', confirmPassword: 'Admin1234' })
        .success,
    ).toBe(true);
  });

  it('từ chối mật khẩu yếu hoặc không khớp', () => {
    expect(
      activationSchema.safeParse({ newPassword: 'admin123', confirmPassword: 'admin123' }).success,
    ).toBe(false);
    expect(
      activationSchema.safeParse({ newPassword: 'Admin1234', confirmPassword: 'Admin12345' })
        .success,
    ).toBe(false);
  });
});
