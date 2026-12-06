import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { getForYou } from '@/features/for-you/api/get-for-you';
import { ForYouSection } from '@/features/for-you/components/for-you-section';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
}));

// Thẻ đơn giản thay cho AuctionCard của feature auctions (được ghép ở tầng app).
const renderCard = (a) => <a href={`/auctions/${a.auctionId}`}>{a.productTitle}</a>;

const ITEMS = [
  { auctionId: 21, productTitle: 'Đồng hồ Longines Master', score: 0.95 },
  { auctionId: 22, productTitle: 'Đồng hồ Omega', score: 0.9 },
];

describe('getForYou', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gọi /recommendations/for-you kèm limit và bóc lớp data', async () => {
    api.get.mockResolvedValue({ data: { source: 'HISTORY', items: ITEMS } });
    const data = await getForYou({ limit: 8 });
    expect(api.get).toHaveBeenCalledWith('/recommendations/for-you', { params: { limit: 8 } });
    expect(data).toEqual({ source: 'HISTORY', items: ITEMS });
  });

  it('mặc định POPULAR và mảng rỗng khi dữ liệu không hợp lệ', async () => {
    api.get.mockResolvedValue({ data: null });
    expect(await getForYou()).toEqual({ source: 'POPULAR', items: [] });
  });
});

describe('ForYouSection', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ['HISTORY', 'Dành cho bạn'],
    ['INTERESTS', 'Có thể bạn quan tâm'],
    ['POPULAR', 'Phiên hot'],
  ])('nguồn %s → tiêu đề "%s"', async (source, title) => {
    api.get.mockResolvedValue({ data: { source, items: ITEMS } });
    renderWithProviders(<ForYouSection renderCard={renderCard} />);

    expect(await screen.findByRole('heading', { name: new RegExp(title) })).toBeInTheDocument();
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual([
      '/auctions/21',
      '/auctions/22',
    ]);
  });

  it('báo trống khi không có phiên', async () => {
    api.get.mockResolvedValue({ data: { source: 'POPULAR', items: [] } });
    renderWithProviders(<ForYouSection renderCard={renderCard} />);
    expect(await screen.findByText('Hiện chưa có phiên nào đang diễn ra.')).toBeInTheDocument();
  });
});
