import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';

const Icon = ({ name, className }) => (
  <span aria-hidden="true" className={cn('material-symbols-outlined', className)}>
    {name}
  </span>
);

/** Bỏ ký hiệu định dạng (**, _, [..](..), "- ") để lấy đoạn mô tả ngắn. */
const plainText = (text) =>
  String(text || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|__?/g, '')
    .replace(/^\s*-\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();

const initials = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

const Modal = ({ title, onClose, wide, children }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080E]/70 p-4"
      onClick={onClose}
    >
      <div
        className={cn(
          'max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-xl',
          wide ? 'max-w-4xl' : 'max-w-lg',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#09080E]">{title}</h2>
          <button
            type="button"
            aria-label="Đóng"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F4F4F2]"
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const DossierRow = ({ label, children }) => (
  <div className="flex justify-between gap-4 border-b border-[#F1F1EF] py-2 text-sm last:border-0">
    <span className="text-[#62626C]">{label}</span>
    <span className="text-right font-semibold text-[#09080E]">{children || '—'}</span>
  </div>
);

/**
 * Thẻ thông tin hiện vật trong màn theo dõi phiên (seller / bidder / admin):
 * ảnh lớn + "Xem ảnh HD", tên, mô tả ngắn, người bán và nút xem hồ sơ thẩm định.
 */
export const AuctionProductCard = ({ product, seller, className }) => {
  const [modal, setModal] = useState(null);
  const [active, setActive] = useState(0);
  if (!product) return null;

  const images = product.images || [];
  const cover = images[0]?.imageUrl;
  const name =
    product.productName || product.productInformation || `Sản phẩm #PRD-${product.productId}`;
  const summary = plainText(product.description);
  const verified = seller?.sellerVerificationStatus === 'VERIFIED';
  const close = () => setModal(null);

  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border border-[#E5E5E9] bg-white shadow-[0_1px_2px_rgba(9,8,14,0.04)]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full bg-[#F4F4F2]">
        {cover ? (
          <img src={cover} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-[#9E9EA7]">
            <Icon name="image" className="text-5xl" />
          </span>
        )}
        {images.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setActive(0);
              setModal('images');
            }}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#09080E] shadow-sm hover:bg-white"
          >
            <Icon name="visibility" className="text-base" />
            Xem ảnh HD ({images.length} ảnh)
          </button>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h2 className="text-lg font-bold leading-snug text-[#09080E]">{name}</h2>
          {summary && <p className="mt-1 line-clamp-2 text-xs text-[#62626C]">{summary}</p>}
        </div>

        {seller && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F1E3C8] bg-[#FFFBF2] p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F5D58A] bg-[#FFF4D6] text-xs font-bold text-[#8A5A00]">
                {initials(seller.fullName)}
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-1 truncate text-sm font-bold text-[#09080E]">
                  {seller.fullName || `Người bán #${seller.sellerId}`}
                  {verified && <Icon name="verified" className="text-base text-[#D97706]" />}
                </p>
                <p
                  className={cn(
                    'flex items-center gap-1 text-[11px]',
                    verified ? 'text-[#16A34A]' : 'text-[#62626C]',
                  )}
                >
                  <Icon name={verified ? 'check_circle' : 'info'} className="text-xs" />
                  {verified ? 'Người bán đã xác minh danh tính' : 'Người bán chưa xác minh'}
                  {seller.reputation && ` · ${seller.reputation}★`}
                </p>
              </div>
            </div>
            {seller.sellerId && (
              <Link
                to={paths.seller.getHref(seller.sellerId)}
                className="shrink-0 text-xs font-semibold text-[#09080E] hover:text-[#FE6807]"
              >
                Hồ sơ →
              </Link>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setModal('dossier')}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-[#F4F4F2] py-2.5 text-xs font-semibold text-[#09080E] hover:bg-[#EDEDEA]"
        >
          <Icon name="description" className="text-base" />
          Xem hồ sơ thẩm định gốc (#PRD-{product.productId})
        </button>
      </div>

      {modal === 'images' && (
        <Modal title={`Ảnh hiện vật (${images.length} ảnh)`} onClose={close} wide>
          <div className="space-y-3">
            <div className="flex items-center justify-center rounded-xl bg-[#F7F7F5]">
              <img
                src={images[active]?.imageUrl}
                alt={`${name} - ảnh ${active + 1}`}
                className="max-h-[60vh] max-w-full object-contain"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {images.map((img, idx) => (
                <button
                  key={img.imageId ?? idx}
                  type="button"
                  aria-label={`Xem ảnh ${idx + 1}`}
                  onClick={() => setActive(idx)}
                  className={cn(
                    'h-16 w-16 overflow-hidden rounded-lg border-2',
                    idx === active ? 'border-[#FE6807]' : 'border-transparent',
                  )}
                >
                  <img src={img.imageUrl} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {modal === 'dossier' && (
        <Modal title={`Hồ sơ thẩm định #PRD-${product.productId}`} onClose={close}>
          <p className="mb-3 font-bold text-[#09080E]">{name}</p>
          <DossierRow label="Danh mục">{product.categoryName}</DossierRow>
          <DossierRow label="Tình trạng">{product.conditionLabel || product.condition}</DossierRow>
          <DossierRow label="Thương hiệu">{product.brand}</DossierRow>
          <DossierRow label="Năm sản xuất">{product.manufactureYear}</DossierRow>
          <DossierRow label="Xuất xứ">{product.origin}</DossierRow>
          <DossierRow label="Số ảnh thực tế">{images.length} ảnh</DossierRow>
          <div className="mt-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#62626C]">
              Mô tả chi tiết
            </p>
            <p className="whitespace-pre-line text-sm leading-6 text-[#3A3A44]">
              {String(product.description || '')
                .split('\n')
                .map((line) => (line.trim() ? plainText(line) : ''))
                .join('\n')
                .trim() || '—'}
            </p>
          </div>
        </Modal>
      )}
    </section>
  );
};
