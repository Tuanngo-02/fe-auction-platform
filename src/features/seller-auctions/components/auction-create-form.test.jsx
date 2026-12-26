import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { AuctionCreateForm } from './auction-create-form';
import { toDateTimeLocalValue, toIsoUtcString } from './auction-status';

vi.mock('@/lib/api-client', () => ({
  api: { get: vi.fn(), post: vi.fn() },
  getErrorMessage: (e) => e?.message || 'Đã có lỗi xảy ra',
}));

const mockApprovedProducts = {
  statusCode: 200,
  message: 'OK',
  data: {
    items: [
      {
        productId: 101,
        productInformation: 'Đồng hồ Rolex Submariner Date 126610LN',
        thumbnailUrl: '/api/files/rolex.jpg',
        categoryName: 'Đồng hồ xa xỉ',
        approvalStatus: 'APPROVED',
      },
      {
        productId: 102,
        productInformation: 'Bình gốm Chu Đậu men lam',
        thumbnailUrl: '/api/files/vase.jpg',
        categoryName: 'Đồ cổ & Gốm sứ',
        approvalStatus: 'APPROVED',
      },
    ],
    totalElements: 2,
    page: 0,
    size: 100,
  },
};

const getFutureLocalDateTime = (hoursFromNow) =>
  toDateTimeLocalValue(new Date(Date.now() + hoursFromNow * 60 * 60 * 1000).toISOString());

describe('AuctionCreateForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(mockApprovedProducts);
  });

  it('hiển thị lỗi validate Zod khi bỏ trống các trường bắt buộc hoặc nhập giá dự trữ nhỏ hơn giá khởi điểm', async () => {
    const { user } = renderWithProviders(<AuctionCreateForm />, { route: '/seller/auctions/new' });

    await screen.findByRole('option', { name: /#PRD-101/ });

    await user.click(screen.getByRole('button', { name: 'Gửi duyệt' }));

    expect(await screen.findByText('Vui lòng chọn sản phẩm đấu giá')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập giá khởi điểm')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng nhập bước giá tối thiểu')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn thời gian bắt đầu')).toBeInTheDocument();
    expect(screen.getByText('Vui lòng chọn thời gian kết thúc')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Chọn sản phẩm/i), '101');
    await user.type(screen.getByLabelText(/Giá khởi điểm/i), '10000000');
    await user.type(screen.getByLabelText(/Giá dự trữ/i), '5000000');
    await user.type(screen.getByLabelText(/Bước giá tối thiểu/i), '500000');
    fireEvent.change(screen.getByLabelText(/Thời gian bắt đầu/i), {
      target: { value: getFutureLocalDateTime(48) },
    });
    fireEvent.change(screen.getByLabelText(/Thời gian kết thúc/i), {
      target: { value: getFutureLocalDateTime(24) },
    });

    await user.click(screen.getByRole('button', { name: 'Gửi duyệt' }));

    expect(
      await screen.findByText('Giá dự trữ phải lớn hơn hoặc bằng giá khởi điểm'),
    ).toBeInTheDocument();
    expect(screen.getByText('Thời gian kết thúc phải sau thời gian bắt đầu')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('tự động chọn sản phẩm theo query ?productId= và gửi lưu nháp với submitForReview=false', async () => {
    api.post.mockResolvedValue({
      statusCode: 201,
      message: 'Created',
      data: { auctionId: 777, status: 'DRAFT' },
    });

    const { user } = renderWithProviders(<AuctionCreateForm />, {
      route: '/seller/auctions/new?productId=102',
    });

    await screen.findByRole('option', { name: /#PRD-102/ });
    expect(screen.getByLabelText(/Chọn sản phẩm/i)).toHaveValue('102');

    const startLocal = getFutureLocalDateTime(24);
    const endLocal = getFutureLocalDateTime(72);

    await user.type(screen.getByLabelText(/Giá khởi điểm/i), '50000000');
    await user.type(screen.getByLabelText(/Giá dự trữ/i), '70000000');
    await user.type(screen.getByLabelText(/Bước giá tối thiểu/i), '2000000');
    fireEvent.change(screen.getByLabelText(/Thời gian bắt đầu/i), {
      target: { value: startLocal },
    });
    fireEvent.change(screen.getByLabelText(/Thời gian kết thúc/i), {
      target: { value: endLocal },
    });

    await user.click(screen.getByRole('button', { name: 'Lưu nháp' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/auctions', {
        productId: 102,
        startingPrice: 50000000,
        reservePrice: 70000000,
        bidIncrement: 2000000,
        startAt: toIsoUtcString(startLocal),
        endAt: toIsoUtcString(endLocal),
        submitForReview: false,
      }),
    );
  });

  it('đăng lại phiên cũ với ?relistFrom= điền sẵn sản phẩm và giá, để trống thời gian', async () => {
    api.get.mockImplementation((url) =>
      Promise.resolve(
        url === '/seller/auctions/903'
          ? {
              statusCode: 200,
              data: {
                auctionId: 903,
                status: 'FINISHED',
                startingPrice: 50000000,
                reservePrice: null,
                bidIncrement: 2000000,
                startAt: '2026-10-10T07:00:00Z',
                endAt: '2026-10-12T07:00:00Z',
                product: { productId: 102 },
              },
            }
          : mockApprovedProducts,
      ),
    );
    api.post.mockResolvedValue({ statusCode: 201, data: { auctionId: 779 } });

    const { user } = renderWithProviders(<AuctionCreateForm />, {
      route: '/seller/auctions/new?relistFrom=903',
    });

    expect(
      await screen.findByRole('heading', { name: 'Đăng lại phiên #AUC-903' }),
    ).toBeInTheDocument();
    await screen.findByRole('option', { name: /#PRD-102/ });
    expect(screen.getByLabelText(/Chọn sản phẩm/i)).toHaveValue('102');
    expect(screen.getByLabelText(/Giá khởi điểm/i)).toHaveValue(50000000);
    expect(screen.getByLabelText(/Giá dự trữ/i)).toHaveValue(null);
    expect(screen.getByLabelText(/Thời gian bắt đầu/i)).toHaveValue('');

    const startLocal = getFutureLocalDateTime(24);
    const endLocal = getFutureLocalDateTime(48);
    fireEvent.change(screen.getByLabelText(/Thời gian bắt đầu/i), {
      target: { value: startLocal },
    });
    fireEvent.change(screen.getByLabelText(/Thời gian kết thúc/i), {
      target: { value: endLocal },
    });
    await user.click(screen.getByRole('button', { name: 'Gửi duyệt' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/auctions', {
        productId: 102,
        startingPrice: 50000000,
        reservePrice: null,
        bidIncrement: 2000000,
        startAt: toIsoUtcString(startLocal),
        endAt: toIsoUtcString(endLocal),
        submitForReview: true,
      }),
    );
  });

  it('gửi duyệt với submitForReview=true và reservePrice=null khi để trống giá dự trữ', async () => {
    api.post.mockResolvedValue({
      statusCode: 201,
      message: 'Created',
      data: { auctionId: 778, status: 'PENDING_REVIEW' },
    });

    const { user } = renderWithProviders(<AuctionCreateForm />, { route: '/seller/auctions/new' });

    await screen.findByRole('option', { name: /#PRD-101/ });

    const startLocal = getFutureLocalDateTime(24);
    const endLocal = getFutureLocalDateTime(48);

    await user.selectOptions(screen.getByLabelText(/Chọn sản phẩm/i), '101');
    await user.type(screen.getByLabelText(/Giá khởi điểm/i), '100000000');
    await user.type(screen.getByLabelText(/Bước giá tối thiểu/i), '5000000');
    fireEvent.change(screen.getByLabelText(/Thời gian bắt đầu/i), {
      target: { value: startLocal },
    });
    fireEvent.change(screen.getByLabelText(/Thời gian kết thúc/i), {
      target: { value: endLocal },
    });

    await user.click(screen.getByRole('button', { name: 'Gửi duyệt' }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/seller/auctions', {
        productId: 101,
        startingPrice: 100000000,
        reservePrice: null,
        bidIncrement: 5000000,
        startAt: toIsoUtcString(startLocal),
        endAt: toIsoUtcString(endLocal),
        submitForReview: true,
      }),
    );
  });
});
