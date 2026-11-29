import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ComplaintForm } from '../complaint-form';

vi.mock('@/lib/api-client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe('ComplaintForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('chặn gửi khi nội dung quá ngắn', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ComplaintForm />);

    await user.type(screen.getByLabelText(/Nội dung khiếu nại/), 'ngắn');
    await user.click(screen.getByRole('button', { name: /Gửi khiếu nại/ }));

    expect(await screen.findByText(/ít nhất 10 ký tự/)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('gửi đúng payload với mã loại khớp backend', async () => {
    const user = userEvent.setup();
    api.post.mockResolvedValue({
      statusCode: 201,
      message: 'Created',
      data: { complaintId: 15, status: 'PENDING' },
    });
    renderWithProviders(<ComplaintForm defaultOrderId="2001" />);

    await user.click(screen.getByLabelText('Sự cố giao hàng'));
    await user.type(
      screen.getByLabelText(/Nội dung khiếu nại/),
      'Hàng giao trễ hơn 7 ngày so với cam kết',
    );
    await user.click(screen.getByRole('button', { name: /Gửi khiếu nại/ }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/complaints', {
        complaintType: 'SHIPMENT_INCIDENT',
        orderId: 2001,
        auctionId: null,
        complaintContent: 'Hàng giao trễ hơn 7 ngày so với cam kết',
      }),
    );
  });
});
