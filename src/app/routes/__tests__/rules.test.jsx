import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/testing/test-utils';

import RulesRoute from '../rules';

describe('Trang Quy chế đấu giá', () => {
  it('mỗi mục lục trỏ tới đúng phần có trong trang', () => {
    const { container } = renderWithProviders(<RulesRoute />);

    expect(screen.getByRole('heading', { level: 1, name: 'Quy chế đấu giá' })).toBeInTheDocument();
    const links = screen.getByRole('navigation', { name: 'Mục lục quy chế' }).querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((a) => expect(container.querySelector(a.getAttribute('href'))).not.toBeNull());
    expect(container.querySelector('#dat-coc')).not.toBeNull();
    expect(container.querySelector('#huy-tham-gia')).toHaveTextContent('phải gửi khiếu nại');
  });
});
