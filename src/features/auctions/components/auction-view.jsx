import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import { useAuction } from '../api/get-auction';

const STATUS = {
  SCHEDULED: {
    label: 'SẮP DIỄN RA',
    className: 'border border-[#FEF08A] bg-[#FEFCE8] text-[#854D0E]',
  },
  ACTIVE: {
    label: 'ĐANG DIỄN RA TRỰC TIẾP',
    pulse: true,
    className: 'bg-[#FE6807] text-white',
  },
  PAUSED: {
    label: 'TẠM DỪNG',
    className: 'border border-[#DDD6FE] bg-[#F5F3FF] text-[#6D28D9]',
  },
  FINISHED: {
    label: 'ĐÃ KẾT THÚC',
    className: 'border border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]',
  },
  CANCELLED: {
    label: 'ĐÃ HỦY',
    className: 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
  },
};

const splitTime = (target, now) => {
  const diff = Math.max(0, new Date(target || now).getTime() - now);
  return {
    hours: String(Math.floor(diff / 3600000)).padStart(2, '0'),
    minutes: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
    seconds: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
  };
};

export const AuctionView = ({
  auctionId,
  publicBids = [],
  renderBiddingActions,
  renderFavoriteButton,
  renderReportAction,
}) => {
  const auction = useAuction({ auctionId, queryConfig: { refetchInterval: 5000 } });

  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (auction.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const a = auction.data?.data ?? auction.data;
  if (auction.isError || !a?.auctionId) {
    return <p className="py-12 text-center text-[#62626C]">Không tìm thấy phiên đấu giá.</p>;
  }

  const status = STATUS[a.status] || {
    label: a.status,
    className: 'border border-[#E5E5E9] bg-[#F4F4F2] text-[#09080E]',
  };
  const product = a.product || {};
  const images = product.images || [];
  const activeImage = images[selectedImgIdx] || images[0];
  const seller = product.seller || {};
  const upcoming = a.status === 'SCHEDULED';
  const running = a.status === 'ACTIVE';
  const clock = splitTime(upcoming ? a.startAt : a.endAt, now);

  return (
    <>
      <Head title={product.productName || `Phiên #AUC-${a.auctionId}`} />

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center space-x-2 text-xs font-medium text-[#62626C]"
      >
        <Link to={paths.auctions.getHref()} className="hover:text-[#09080E]">
          Danh sách phiên đấu giá
        </Link>
        <span className="material-symbols-outlined text-xs">chevron_right</span>
        <span className="font-semibold text-[#09080E]">
          {product.productName || `Phiên #AUC-${a.auctionId}`}
        </span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-sm">
            {activeImage?.imageUrl ? (
              <img
                src={activeImage.imageUrl}
                alt={product.productName || 'Sản phẩm đấu giá'}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-[#62626C]">
                <span className="material-symbols-outlined text-5xl text-[#9E9EA7]">image</span>
                <span className="text-sm">Chưa có hình ảnh sản phẩm</span>
              </div>
            )}

            <div className="absolute left-4 top-4 flex flex-col gap-2">
              <span className="flex items-center gap-1.5 rounded border border-white/10 bg-[#09080E]/90 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                <span className="material-symbols-outlined text-base text-[#FE6807]">gavel</span>
                Lô số: #AUC-{a.auctionId}
              </span>
            </div>

            {renderFavoriteButton?.(a)}

            <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white/95 p-2.5 text-[#09080E] shadow-sm backdrop-blur-md">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#166534] bg-[#F0FDF4] text-[#166534]">
                <span className="material-symbols-outlined text-lg">workspace_premium</span>
              </div>
              <div className="text-left text-[11px] leading-tight">
                <span className="block font-bold text-[#166534]">ĐÃ KIỂM ĐỊNH THÔNG TIN</span>
                <span className="text-[#62626C]">Mã phiên: #AUC-{a.auctionId}</span>
              </div>
            </div>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-4 gap-3">
              {images.slice(0, 4).map((img, idx) => (
                <button
                  key={img.imageId ?? idx}
                  type="button"
                  onClick={() => setSelectedImgIdx(idx)}
                  className={cn(
                    'relative aspect-[4/3] overflow-hidden rounded-lg bg-white p-0.5 transition-colors',
                    idx === selectedImgIdx
                      ? 'border-2 border-[#FE6807]'
                      : 'border border-[#E5E5E9] hover:border-[#09080E]',
                  )}
                >
                  <img
                    src={img.imageUrl}
                    alt={`Ảnh ${idx + 1}`}
                    className="h-full w-full rounded object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Seller Card */}
          <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] font-bold text-[#AD4300]">
                  <span className="material-symbols-outlined text-3xl">account_balance</span>
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#09080E]">
                    {seller.fullName || 'Người bán AuctionHub'}
                  </h4>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded border border-[#BBF7D0] bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-semibold text-[#166534]">
                      {seller.sellerVerificationStatus === 'VERIFIED'
                        ? '✓ Đã xác thực eKYC Người bán'
                        : 'Người bán đã đăng ký'}
                    </span>
                    <span className="flex items-center text-xs text-[#62626C]">
                      <span className="mr-1 font-bold text-[#FE6807]">
                        ★ {seller.reputation || '5.0'}/5.0
                      </span>
                    </span>
                  </div>
                </div>
              </div>
              {seller.sellerId && (
                <Link
                  to={paths.seller.getHref(seller.sellerId)}
                  className="flex items-center gap-1 self-start text-sm font-semibold text-[#AD4300] hover:underline sm:self-center"
                >
                  <span>Xem hồ sơ người bán</span>
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 pt-3 text-sm text-[#62626C] sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">category</span>
                <span>
                  Danh mục:{' '}
                  <strong className="text-[#09080E]">{product.categoryName || '—'}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">verified_user</span>
                <span>
                  Tình trạng:{' '}
                  <strong className="text-[#09080E]">
                    {product.conditionLabel || product.condition || 'Đã thẩm định'}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 flex flex-col gap-5 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
              <span
                className={cn(
                  'inline-flex items-center gap-2 rounded px-3 py-1 text-xs font-bold',
                  status.className,
                )}
              >
                {status.pulse && <span className="h-2 w-2 animate-pulse rounded-full bg-white" />}
                {status.label}
              </span>
              <span className="font-mono text-xs text-[#62626C]">#AUC-{a.auctionId}</span>
            </div>

            <h1 className="text-2xl font-bold leading-tight text-[#09080E]">
              {product.productName || `Phiên đấu giá #AUC-${a.auctionId}`}
            </h1>

            <div className="flex flex-col gap-3 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#62626C]">
                  {a.status === 'FINISHED' ? 'Giá chốt cuối cùng:' : 'Giá hiện tại dẫn đầu:'}
                </span>
                <span className="text-xs font-semibold text-[#09080E]">
                  {a.bidCount ?? 0} lượt trả giá · {a.bidderCount ?? 0} người tham gia
                </span>
              </div>
              <div className="text-3xl font-extrabold tracking-tight text-[#09080E] tabular-nums">
                {formatCurrency(a.currentPrice ?? a.startingPrice)}
              </div>

              <div className="grid grid-cols-2 gap-y-2 border-t border-[#E5E5E9] pt-2 text-xs text-[#62626C]">
                <div>
                  <span>Giá khởi điểm:</span>
                  <span className="mt-0.5 block font-semibold text-[#09080E] tabular-nums">
                    {formatCurrency(a.startingPrice)}
                  </span>
                </div>
                <div>
                  <span>Bước giá tối thiểu:</span>
                  <span className="mt-0.5 block font-semibold text-[#09080E] tabular-nums">
                    {formatCurrency(a.bidIncrement)}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#E5E5E9] bg-white p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1 text-xs font-medium text-[#62626C]">
                  <span className="material-symbols-outlined text-base text-[#FE6807]">timer</span>
                  {upcoming
                    ? 'Phiên sẽ mở sau:'
                    : running
                      ? 'Thời gian còn lại:'
                      : 'Thời gian phiên:'}
                </span>
                <span className="text-[11px] text-[#62626C]">
                  {upcoming
                    ? `Mở: ${formatDateTime(a.startAt)}`
                    : `Kết thúc: ${formatDateTime(a.endAt)}`}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] py-2">
                  <span className="block font-mono text-lg font-bold text-[#09080E] tabular-nums">
                    {clock.hours}
                  </span>
                  <span className="text-[11px] font-semibold uppercase text-[#62626C]">Giờ</span>
                </div>
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] py-2">
                  <span className="block font-mono text-lg font-bold text-[#09080E] tabular-nums">
                    {clock.minutes}
                  </span>
                  <span className="text-[11px] font-semibold uppercase text-[#62626C]">Phút</span>
                </div>
                <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] py-2">
                  <span className="block font-mono text-lg font-bold text-[#FE6807] tabular-nums">
                    {clock.seconds}
                  </span>
                  <span className="text-[11px] font-semibold uppercase text-[#62626C]">Giây</span>
                </div>
              </div>
            </div>

            {/* Bidding Flow Actions (composed at app layer) */}
            {renderBiddingActions ? (
              renderBiddingActions(a)
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to={paths.auctions.getHref()}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold text-[#09080E] shadow-sm hover:bg-[#E05600]"
                >
                  <span>QUAY LẠI DANH SÁCH PHIÊN</span>
                </Link>
              </div>
            )}

            {renderReportAction?.(a)}
          </div>
        </div>
      </div>

      {/* DETAILED TABS SECTION */}
      <section className="mt-8 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-6 border-b border-[#E5E5E9]">
          {[
            { id: 'description', icon: 'description', label: 'Mô tả chi tiết & Thông số' },
            {
              id: 'bids',
              icon: 'history',
              label: `Lịch sử đặt giá công khai (${publicBids.length} lượt)`,
            },
            { id: 'rules', icon: 'gavel', label: 'Quy chế đặt cọc & Bàn giao' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 border-b-2 pb-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-[#FE6807] text-[#AD4300]'
                    : 'border-transparent text-[#62626C] hover:text-[#09080E]',
                )}
              >
                <span className="material-symbols-outlined text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-6">
          {activeTab === 'description' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <h3 className="text-base font-bold text-[#09080E]">Thông tin mô tả tài sản</h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#62626C]">
                  {product.description || 'Chưa có mô tả chi tiết cho sản phẩm này.'}
                </p>
              </div>
              <div className="space-y-2 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm lg:col-span-4">
                <h4 className="font-bold text-[#09080E]">Thông số kiểm định</h4>
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Thương hiệu:</span>
                  <span className="font-medium text-[#09080E]">{product.brand || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Năm sản xuất:</span>
                  <span className="font-medium text-[#09080E]">
                    {product.manufactureYear || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Xuất xứ:</span>
                  <span className="font-medium text-[#09080E]">{product.origin || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Mở phiên:</span>
                  <span className="font-medium text-[#09080E]">{formatDateTime(a.startAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Kết thúc:</span>
                  <span className="font-medium text-[#09080E]">{formatDateTime(a.endAt)}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bids' && (
            <div>
              {publicBids.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#62626C]">
                  Chưa có lượt đặt giá nào được ghi nhận cho phiên này.
                </p>
              ) : (
                <div className="divide-y divide-[#E5E5E9]">
                  {publicBids.map((b, idx) => (
                    <div
                      key={b.bidId ?? idx}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <span className="font-mono font-semibold text-[#09080E]">
                        {b.bidderAlias ?? `BID-${b.bidderId}`}
                      </span>
                      <span className="text-xs text-[#62626C]">{formatDateTime(b.placedAt)}</span>
                      <span className="font-mono font-bold text-[#AD4300]">
                        {formatCurrency(b.bidAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-2 text-sm leading-relaxed text-[#62626C]">
              <p>1. Hình thức đấu giá: Đấu giá Anh (trả giá tăng dần theo bước giá tối thiểu).</p>
              <p>
                2. Người tham gia phải đăng ký và khóa tiền cọc trước khi đặt giá. Đã đặt cọc thì
                không thể tự hủy tham gia; muốn ngừng phải gửi khiếu nại.
              </p>
              <p>
                3. Phiên đấu giá tự động gia hạn 120 giây nếu có lượt trả giá hợp lệ trong 2 phút
                cuối.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
