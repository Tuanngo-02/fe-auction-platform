import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { getUser } from '@/lib/auth';
import { storage } from '@/lib/storage';

vi.mock('@/lib/api-client', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const tokenWith = (auth) => `header.${btoa(JSON.stringify({ auth }))}.signature`;
const verified = { sellerStatus: 'VERIFIED', roles: ['ROLE_BIDDER', 'ROLE_SELLER'] };

describe('seller verification session', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    storage.setToken(tokenWith('ROLE_BIDDER'));
    localStorage.setItem('auctionhub_refresh_token', 'refresh');
  });

  afterEach(() => {
    storage.clearToken();
    localStorage.removeItem('auctionhub_refresh_token');
  });

  it('updates the access token after approval and preserves session storage', async () => {
    const accessToken = tokenWith('ROLE_BIDDER ROLE_SELLER');
    api.get.mockResolvedValue({ data: verified });
    api.post.mockResolvedValue({ data: { accessToken } });

    expect(await getUser()).toEqual(verified);
    expect(api.post).toHaveBeenCalledWith(
      '/auth/refresh-token',
      { refreshToken: 'refresh' },
      { skipErrorNotification: true },
    );
    expect(storage.getToken()).toBe(accessToken);
    expect(localStorage.getItem('auction.jwt')).toBeNull();
  });

  it('keeps the verified profile available when the user needs to sign in again', async () => {
    api.get.mockResolvedValue({ data: verified });
    api.post.mockRejectedValue(new Error('Refresh expired'));

    expect(await getUser()).toEqual({ ...verified, sellerSessionNeedsRefresh: true });
  });
});
