import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { JoinedAuctionsSection } from './joined-auctions-section';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message,
}));

const hours = (n) => new Date(Date.now() + n * 3_600_000).toISOString();
const item = (auctionId, over = {}) => ({
  auctionId,
  productTitle: `Đồng hồ ${auctionId}`,
  imageUrl: null,
  currentPrice: 1000000,
  startAt: hours(-1),
  endAt: hours(5),
  auctionStatus: 'ACTIVE',
  depositStatus: 'LOCKED',
  eligibilityStatus: 'ELIGIBLE',
  ...over,
});
const mockItems = (items) => api.get.mockResolvedValue({ data: { items, total: items.length } });

describe('Phiên đang tham gia', () => {
  beforeEach(() => vi.clearAllMocks());

  it('trang chủ: chỉ hiện phiên còn hiệu lực, phiên sắp hết giờ đứng trước', async () => {
    mockItems([
      item(1),
      item(2, { endAt: hours(1) }),
      item(3, { auctionStatus: 'FINISHED' }),
      item(4, { eligibilityStatus: 'CANCELLED' }),
      item(5, { endAt: hours(-1) }),
      item(6, {
        auctionStatus: 'SCHEDULED',
        eligibilityStatus: 'PENDING_DEPOSIT',
        depositStatus: 'NONE',
      }),
    ]);
    renderWithProviders(<JoinedAuctionsSection limit={5} />);

    const cards = await screen.findAllByRole('listitem');
    expect(cards.map((c) => within(c).getByText(/^Đồng hồ/).textContent)).toEqual([
      'Đồng hồ 2',
      'Đồng hồ 1',
      'Đồng hồ 6',
    ]);
    expect(within(cards[0]).getByRole('link', { name: 'Vào phòng đấu giá' })).toBeInTheDocument();
    expect(within(cards[2]).getByRole('link', { name: 'Đặt cọc để tham gia' })).toBeInTheDocument();
  });

  it('trang chủ: không tham gia phiên nào thì ẩn cả mục', async () => {
    mockItems([]);
    renderWithProviders(<JoinedAuctionsSection />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.queryByText('Phiên bạn đang tham gia')).not.toBeInTheDocument();
  });
});
