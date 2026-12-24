import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/testing/test-utils';

import TermsRoute from '../terms';

describe('Trang Điều khoản sử dụng', () => {
  it('mỗi mục lục trỏ tới đúng phần, gồm các phần được link từ chân trang', () => {
    const { container } = renderWithProviders(<TermsRoute />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Điều khoản sử dụng' }),
    ).toBeInTheDocument();
    const links = screen
      .getByRole('navigation', { name: 'Mục lục điều khoản' })
      .querySelectorAll('a');
    expect(links).toHaveLength(17);
    links.forEach((a) => expect(container.querySelector(a.getAttribute('href'))).not.toBeNull());
    expect(container.querySelector('#du-lieu-ca-nhan')).not.toBeNull();
    expect(container.querySelector('#xac-minh-nguoi-ban')).not.toBeNull();
  });

  it('mở link có mã mục thì cuộn tới mục đó', () => {
    const scrolled = [];
    Element.prototype.scrollIntoView = vi.fn(function () {
      scrolled.push(this.id);
    });
    renderWithProviders(<TermsRoute />, { route: '/terms#du-lieu-ca-nhan' });

    expect(scrolled).toEqual(['du-lieu-ca-nhan']);
    delete Element.prototype.scrollIntoView;
  });
});
