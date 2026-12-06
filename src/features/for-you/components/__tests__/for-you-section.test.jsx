import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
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

  it('thẻ khám phá có nhãn "vì bạn quan tâm", thẻ thường không có', async () => {
    api.get.mockResolvedValue({
      data: {
        source: 'HISTORY',
        items: [
          { ...ITEMS[0], reason: 'PERSONAL' },
          {
            auctionId: 23,
            productTitle: 'Máy ảnh Canon AE-1',
            reason: 'EXPLORE',
            exploreFrom: 'Đồng hồ',
          },
        ],
      },
    });
    renderWithProviders(<ForYouSection renderCard={renderCard} />);

    expect(await screen.findByText(/Khám phá · vì bạn quan tâm Đồng hồ/)).toBeInTheDocument();
    expect(screen.getAllByText(/Khám phá/)).toHaveLength(1);
  });

  it.each([
    ['Máy ảnh Canon AE-1', '/auctions/23?ref=foryou_explore'],
    ['Đồng hồ Longines Master', '/auctions/21?ref=foryou_personal'],
  ])('bấm "%s" thì mở %s', async (name, expected) => {
    api.get.mockResolvedValue({
      data: {
        source: 'HISTORY',
        items: [
          { ...ITEMS[0], reason: 'PERSONAL' },
          {
            auctionId: 23,
            productTitle: 'Máy ảnh Canon AE-1',
            reason: 'EXPLORE',
            exploreFrom: 'Đồng hồ',
          },
        ],
      },
    });
    const LocationProbe = () => {
      const location = useLocation();
      return <p data-testid="location">{`${location.pathname}${location.search}`}</p>;
    };
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/" element={<ForYouSection renderCard={renderCard} />} />
        <Route path="/auctions/:id" element={<LocationProbe />} />
      </Routes>,
    );

    await user.click(await screen.findByRole('link', { name }));
    expect(await screen.findByTestId('location')).toHaveTextContent(expected);
  });

  it('báo trống khi không có phiên', async () => {
    api.get.mockResolvedValue({ data: { source: 'POPULAR', items: [] } });
    renderWithProviders(<ForYouSection renderCard={renderCard} />);
    expect(await screen.findByText('Hiện chưa có phiên nào đang diễn ra.')).toBeInTheDocument();
  });
});
