import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { getAlsoInterested } from '@/features/also-interested/api/get-also-interested';
import { AlsoInterestedSection } from '@/features/also-interested/components/also-interested-section';

// Thẻ đơn giản thay cho AuctionCard của feature auctions (được ghép ở tầng app).
const renderCard = (a) => <a href={`/auctions/${a.auctionId}`}>{a.productTitle}</a>;

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
}));

const ITEMS = [
  { auctionId: 21, productTitle: 'Máy ảnh Canon AE-1', status: 'ACTIVE', score: 0.6667 },
  { auctionId: 22, productTitle: 'Đồng hồ Orient Bambino', status: 'ACTIVE', score: 0.5 },
  { auctionId: 23, productTitle: 'Đồng hồ Citizen', status: 'ACTIVE', score: 0.3333 },
];

describe('getAlsoInterested', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gọi /auctions/{id}/also-interested kèm limit và bóc lớp data', async () => {
    api.get.mockResolvedValue({
      statusCode: 200,
      data: { available: true, interestedUsers: 12, items: ITEMS },
    });
    const data = await getAlsoInterested({ auctionId: 10, limit: 4 });
    expect(api.get).toHaveBeenCalledWith('/auctions/10/also-interested', { params: { limit: 4 } });
    expect(data).toEqual({ available: true, interestedUsers: 12, items: ITEMS });
  });

  it('dữ liệu không hợp lệ thì coi như không có', async () => {
    api.get.mockResolvedValue({ data: null });
    expect(await getAlsoInterested({ auctionId: 10 })).toEqual({
      available: false,
      interestedUsers: 0,
      items: [],
    });
  });
});

describe('AlsoInterestedSection', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hiện tiêu đề, số người và thẻ phiên theo thứ tự khi available', async () => {
    api.get.mockResolvedValue({ data: { available: true, interestedUsers: 12, items: ITEMS } });
    renderWithProviders(<AlsoInterestedSection auctionId="10" renderCard={renderCard} />);

    expect(
      await screen.findByRole('heading', { name: /Người xem phiên này cũng quan tâm/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('Dựa trên 12 người đã quan tâm phiên này.')).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/auctions/21',
      '/auctions/22',
      '/auctions/23',
    ]);
  });

  it('ẩn mục khi available = false (phiên mới, chưa đủ người)', async () => {
    api.get.mockResolvedValue({ data: { available: false, interestedUsers: 3, items: [] } });
    renderWithProviders(<AlsoInterestedSection auctionId="10" renderCard={renderCard} />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    await waitFor(() =>
      expect(screen.queryByText(/Người xem phiên này cũng quan tâm/)).not.toBeInTheDocument(),
    );
  });

  it('ẩn mục khi lỗi', async () => {
    api.get.mockRejectedValue(new Error('boom'));
    renderWithProviders(<AlsoInterestedSection auctionId="10" renderCard={renderCard} />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });
});
