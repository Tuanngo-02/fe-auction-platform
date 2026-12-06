import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { getSimilarAuctions } from '@/features/similar-auctions/api/get-similar-auctions';
import { SimilarAuctionsSection } from '@/features/similar-auctions/components/similar-auctions-section';

// Thẻ đơn giản thay cho AuctionCard của feature auctions (được ghép ở tầng app).
const renderCard = (a) => <a href={`/auctions/${a.auctionId}`}>{a.productTitle}</a>;

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn() },
}));

const SIMILAR = [
  {
    auctionId: 11,
    productTitle: 'Đồng hồ Rolex Submariner',
    status: 'ACTIVE',
    score: 1.1,
    similarityMode: 'CONTENT',
  },
  {
    auctionId: 12,
    productTitle: 'Đồng hồ Longines Master',
    status: 'ACTIVE',
    score: 0.9,
    similarityMode: 'CONTENT',
  },
];

describe('getSimilarAuctions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('gọi /auctions/{id}/similar kèm limit và bóc lớp data', async () => {
    api.get.mockResolvedValue({ statusCode: 200, data: SIMILAR });
    const data = await getSimilarAuctions({ auctionId: 10, limit: 4 });
    expect(api.get).toHaveBeenCalledWith('/auctions/10/similar', { params: { limit: 4 } });
    expect(data).toHaveLength(2);
  });

  it('trả mảng rỗng khi dữ liệu không hợp lệ', async () => {
    api.get.mockResolvedValue({ data: null });
    expect(await getSimilarAuctions({ auctionId: 10 })).toEqual([]);
    expect(api.get).toHaveBeenCalledWith('/auctions/10/similar', { params: {} });
  });
});

describe('SimilarAuctionsSection', () => {
  beforeEach(() => vi.clearAllMocks());

  it('hiển thị thẻ phiên theo thứ tự trả về', async () => {
    api.get.mockResolvedValue({ data: SIMILAR });
    renderWithProviders(<SimilarAuctionsSection auctionId="10" renderCard={renderCard} />);

    expect(await screen.findByRole('heading', { name: /Phiên tương tự/ })).toBeInTheDocument();
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/auctions/11', '/auctions/12']);
    expect(api.get).toHaveBeenCalledWith('/auctions/10/similar', { params: { limit: 4 } });
  });

  it('ẩn hẳn khi không có phiên tương tự', async () => {
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<SimilarAuctionsSection auctionId="10" renderCard={renderCard} />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: /Phiên tương tự/ })).not.toBeInTheDocument();
  });

  it('ẩn khi gọi API lỗi', async () => {
    api.get.mockRejectedValue(new Error('boom'));
    renderWithProviders(<SimilarAuctionsSection auctionId="10" renderCard={renderCard} />);

    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.queryByRole('heading', { name: /Phiên tương tự/ })).not.toBeInTheDocument();
  });
});
