import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { getHotAuctions } from '@/features/hot-auctions/api/get-hot-auctions';
import {
  HotAuctionsSection,
  RankBadge,
} from '@/features/hot-auctions/components/hot-auctions-section';

// Thẻ đơn giản thay cho AuctionCard của feature auctions (được ghép ở tầng app).
const renderCard = (a) => (
  <a href={`/auctions/${a.auctionId}`}>
    {a.productTitle}
    <RankBadge rank={a.rank} />
  </a>
);

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
}));

const HOT = [
  {
    auctionId: 102,
    productTitle: 'Đồng hồ cổ',
    currentPrice: 5000000,
    status: 'ACTIVE',
    endAt: new Date(Date.now() + 3600000).toISOString(),
    bidCount: 0,
    rank: 1,
    hotScore: 5,
  },
  {
    auctionId: 104,
    productTitle: 'Máy ảnh film',
    currentPrice: 7000000,
    status: 'ACTIVE',
    endAt: new Date(Date.now() + 7200000).toISOString(),
    bidCount: 1,
    rank: 2,
    hotScore: 4,
  },
];

describe('getHotAuctions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gọi /auctions/hot kèm categoryId, limit và bóc lớp data', async () => {
    api.get.mockResolvedValue({ status: 200, data: HOT });
    const data = await getHotAuctions({ categoryId: 3, limit: 4 });
    expect(api.get).toHaveBeenCalledWith('/auctions/hot', { params: { categoryId: 3, limit: 4 } });
    expect(data).toHaveLength(2);
  });

  it('không gửi tham số rỗng và trả mảng rỗng khi dữ liệu không hợp lệ', async () => {
    api.get.mockResolvedValue({ data: null });
    expect(await getHotAuctions()).toEqual([]);
    expect(api.get).toHaveBeenCalledWith('/auctions/hot', { params: {} });
  });
});

describe('HotAuctionsSection', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hiển thị thẻ phiên theo thứ tự hạng kèm huy hiệu', async () => {
    api.get.mockResolvedValue({ data: HOT });
    renderWithProviders(<HotAuctionsSection renderCard={renderCard} />);

    expect(await screen.findByText('Đồng hồ cổ')).toBeInTheDocument();
    const badges = screen.getAllByLabelText(/Hạng \d/);
    expect(badges.map((b) => b.getAttribute('aria-label'))).toEqual(['Hạng 1', 'Hạng 2']);
    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/auctions/102');
    expect(links[1]).toHaveAttribute('href', '/auctions/104');
  });

  it('báo trống khi chưa có phiên đang diễn ra', async () => {
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<HotAuctionsSection categoryId="9" renderCard={renderCard} />);
    expect(await screen.findByText('Hiện chưa có phiên nào đang diễn ra.')).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/auctions/hot', { params: { categoryId: '9' } });
  });
});
