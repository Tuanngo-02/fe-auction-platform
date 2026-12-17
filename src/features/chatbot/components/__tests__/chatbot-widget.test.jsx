import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/api-client';
import { renderWithProviders } from '@/testing/test-utils';

import { ChatbotWidget } from '../chatbot-widget';

vi.mock('@/lib/api-client', () => ({
  api: { post: vi.fn() },
}));

describe('ChatbotWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    Element.prototype.scrollTo = vi.fn();
  });

  it('opens the panel and shows a grounded answer with its sources', async () => {
    api.post.mockResolvedValue({
      statusCode: 200,
      data: {
        status: 'GROUNDED',
        route: 'docs',
        answer: 'Bạn cần đặt cọc trước khi đặt giá.',
        citations: [
          {
            source_id: 'huong-dan#1',
            title: 'Hướng dẫn sử dụng',
            section: 'Đặt cọc',
            quote: 'Người tham gia phải đặt cọc.',
          },
        ],
        legal_references: [],
        disclaimer: '',
      },
    });
    const { user } = renderWithProviders(<ChatbotWidget />);

    await user.click(screen.getByRole('button', { name: 'Mở trợ lý AuctionHub' }));
    await user.type(screen.getByLabelText('Câu hỏi'), 'Đặt cọc thế nào?{Enter}');

    expect(await screen.findByText('Bạn cần đặt cọc trước khi đặt giá.')).toBeInTheDocument();
    expect(screen.getByText('Theo tài liệu AuctionHub')).toBeInTheDocument();
    expect(screen.getByText('Nguồn (1)')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith(
      '/chatbot/chat',
      expect.objectContaining({ message: 'Đặt cọc thế nào?' }),
      expect.objectContaining({ skipErrorNotification: true }),
    );
  });

  it('shows a friendly message when the service is unreachable', async () => {
    api.post.mockRejectedValue({ response: { status: 502 } });
    const { user } = renderWithProviders(<ChatbotWidget />);

    await user.click(screen.getByRole('button', { name: 'Mở trợ lý AuctionHub' }));
    await user.click(screen.getByRole('button', { name: 'Tiền đặt cọc được hoàn lại khi nào?' }));

    expect(await screen.findByText(/Không kết nối được trợ lý/)).toBeInTheDocument();
  });
});
