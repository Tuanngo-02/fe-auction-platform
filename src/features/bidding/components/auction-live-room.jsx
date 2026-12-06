import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useAuctionDetail,
  useAuctionPublicBids,
  useParticipatedAuctions,
} from '../api/bidding-api';
import { useAuctionRoomWs } from '../hooks/use-auction-room-ws';

const splitClock = (target, now) => {
  const diff = Math.max(0, new Date(target || now).getTime() - now);
  return {
    hours: String(Math.floor(diff / 3600000)).padStart(2, '0'),
    minutes: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
    seconds: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
  };
};

export const AuctionLiveRoom = ({ auctionId }) => {
  const user = useUser();
  const bidderId = user.data?.userId;
  const auctionQuery = useAuctionDetail({ auctionId, queryConfig: { refetchInterval: 10000 } });
  const bidsQuery = useAuctionPublicBids({ auctionId });
  const participatedQuery = useParticipatedAuctions({ enabled: Boolean(bidderId) });

  const { connected, liveError, lastEvent, placeBid, clearError } = useAuctionRoomWs({
    auctionId,
    bidderId,
    enabled: Boolean(auctionId),
  });

  const a = auctionQuery.data?.data ?? auctionQuery.data;
  const bidsPayload = bidsQuery.data?.items ?? bidsQuery.data ?? [];
  const bids = Array.isArray(bidsPayload) ? bidsPayload : [];

  const participation = (participatedQuery.data?.items || []).find(
    (p) => String(p.auctionId) === String(auctionId),
  );
  const isEligible =
    participation?.eligibilityStatus === 'ELIGIBLE' && participation?.depositStatus === 'LOCKED';

  const currentPrice = Number(a?.currentPrice ?? a?.startingPrice ?? 0);
  const increment = Number(a?.bidIncrement ?? 100000);
  const hasBids = bids.length > 0 || Number(a?.bidCount ?? 0) > 0;
  const minNextBid = hasBids ? currentPrice + increment : Number(a?.startingPrice ?? 0);

  const [customBid, setCustomBid] = useState('');
  const [confirmBeforeBid, setConfirmBeforeBid] = useState(true);
  const [pendingConfirmAmount, setPendingConfirmAmount] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (auctionQuery.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (auctionQuery.isError || !a?.auctionId) {
    return <p className="py-12 text-center text-[#62626C]">Không tìm thấy phòng đấu giá.</p>;
  }

  const product = a.product || {};
  const mainImg = product.images?.[0]?.imageUrl;
  const clock = splitClock(a.endAt, now);
  const effectiveBidAmount = customBid ? Number(customBid) : minNextBid;
  const isActive = a.status === 'ACTIVE';
  const topBid = bids[0];
  const isLeading = Boolean(bidderId && topBid?.bidderId && Number(topBid.bidderId) === bidderId);

  const handleSubmitBid = (amount) => {
    if (!amount || Number.isNaN(amount)) return;
    if (confirmBeforeBid) {
      setPendingConfirmAmount(amount);
      return;
    }
    if (placeBid(amount)) {
      setCustomBid('');
    }
  };

  return (
    <>
      <Head title={`Phòng đấu giá #AUC-${a.auctionId}`} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={paths.auction.getHref(auctionId)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#62626C] hover:text-[#09080E]"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          <span>Quay lại chi tiết phiên #AUC-{a.auctionId}</span>
        </Link>
        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold',
            connected
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#FDE68A] bg-[#FFFBEB] text-[#854D0E]',
          )}
        >
          <span
            className={cn(
              'h-2 w-2 rounded-full',
              connected ? 'animate-pulse bg-[#166534]' : 'bg-[#854D0E]',
            )}
          />
          <span>{connected ? 'Đã kết nối Realtime (STOMP)' : 'Đang kết nối lại...'}</span>
        </div>
      </div>

      {lastEvent?.event === 'AUCTION_EXTENDED' && (
        <div className="mb-4 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm font-medium text-[#854D0E]">
          Phiên vừa được tự động gia hạn tới {formatDateTime(lastEvent.newEndAt)} ({lastEvent.reason}
          ).
        </div>
      )}

      {lastEvent?.event === 'AUCTION_ENDED' && (
        <div
          role="status"
          className={cn(
            'mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium',
            bidderId && lastEvent.winnerId && Number(lastEvent.winnerId) === bidderId
              ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
              : 'border-[#E5E5E9] bg-[#F7F7F5] text-[#09080E]',
          )}
        >
          <div>
            {lastEvent.winnerId != null ? (
              bidderId && Number(lastEvent.winnerId) === bidderId ? (
                <span>
                  🎉 Chúc mừng! Phiên đấu giá đã kết thúc và bạn là người thắng cuộc với mức giá{' '}
                  <strong className="font-mono">{formatCurrency(lastEvent.winningPrice)}</strong>.
                </span>
              ) : (
                <span>
                  Phiên đấu giá đã kết thúc. Người thắng cuộc:{' '}
                  <strong className="font-mono">BID-{lastEvent.winnerId}</strong> với mức giá{' '}
                  <strong className="font-mono">{formatCurrency(lastEvent.winningPrice)}</strong>.
                </span>
              )
            ) : (
              <span>Phiên đấu giá đã kết thúc — Không có lượt trả giá thắng cuộc hợp lệ.</span>
            )}
          </div>
          <Link
            to={paths.app.bidding.results.getHref()}
            className="inline-flex items-center rounded-lg bg-[#09080E] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
          >
            Xem kết quả đấu giá
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* CỘT TRÁI (7 cols): Ảnh 16:9 + Lịch sử đặt giá Live */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="relative overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-sm">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-neutral-900">
              {mainImg ? (
                <img
                  src={mainImg}
                  alt={product.productName || 'Sản phẩm đấu giá'}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/50">
                  <span className="material-symbols-outlined text-6xl">gavel</span>
                </div>
              )}

              <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-lg bg-[#FE6807] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  {isActive ? 'PHIÊN TRỰC TIẾP (LIVE)' : a.status}
                </span>
                <span className="rounded-lg border border-white/10 bg-[#09080E]/80 px-2.5 py-1.5 font-mono text-xs text-white/90 backdrop-blur-md">
                  {a.bidderCount ?? 0} người tham gia
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#09080E] via-[#09080E]/85 to-transparent px-5 pb-4 pt-10 text-white">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#FE6807]">
                  {product.categoryName || 'Tài sản đấu giá'}
                </span>
                <h1 className="text-lg font-bold leading-tight text-white">
                  {product.productName || `Phiên #AUC-${a.auctionId}`}
                </h1>
              </div>
            </div>
          </div>

          {/* Live Bid History */}
          <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-[#FE6807]">history_edu</span>
                <h2 className="text-sm font-bold uppercase tracking-tight text-[#09080E]">
                  Lịch sử đặt giá thời gian thực{' '}
                  <span className="font-mono font-normal text-[#62626C]">({bids.length} lượt)</span>
                </h2>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {bids.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#62626C]">
                  Chưa có lượt đặt giá nào. Hãy là người đầu tiên trả giá!
                </p>
              ) : (
                bids.slice(0, 10).map((b, idx) => {
                  const isMine = bidderId && Number(b.bidderId) === bidderId;
                  const isTop = idx === 0;
                  return (
                    <div
                      key={b.bidId ?? idx}
                      className={cn(
                        'flex flex-wrap items-center justify-between gap-3 rounded-lg p-3 transition-colors',
                        isTop
                          ? 'border-l-4 border-[#FE6807] bg-[#FFF7ED] shadow-xs'
                          : 'border border-[#E5E5E9] bg-white hover:bg-[#F7F7F5]',
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        {isTop ? (
                          <span className="material-symbols-outlined text-xl text-[#FE6807]">
                            workspace_premium
                          </span>
                        ) : (
                          <span className="w-6 text-center font-mono text-xs font-bold text-[#62626C]">
                            #{bids.length - idx}
                          </span>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[#09080E]">
                              {b.bidderAlias ?? `BID-${b.bidderId}`}
                            </span>
                            {isMine && (
                              <span className="rounded bg-[#FE6807]/15 px-1.5 py-0.5 text-xs font-semibold text-[#FE6807]">
                                (Chính bạn)
                              </span>
                            )}
                            {isTop && (
                              <span className="rounded-md border border-[#166534]/30 bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                                Đang dẫn đầu
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="font-mono text-xs text-[#62626C]">
                        {formatDateTime(b.placedAt)}
                      </div>
                      <div className="text-right">
                        <span
                          className={cn(
                            'block font-mono font-bold',
                            isTop ? 'text-xl text-[#AD4300]' : 'text-sm text-[#09080E]',
                          )}
                        >
                          {formatCurrency(b.bidAmount)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (5 cols): Command Center */}
        <div className="sticky top-20 lg:col-span-5">
          <div className="rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-md">
            {/* Server Countdown */}
            <div className="mb-5 rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-center">
              <span className="block text-xs font-bold uppercase tracking-wider text-[#62626C]">
                THỜI GIAN CÒN LẠI CỦA PHIÊN ĐẤU GIÁ
              </span>
              <div className="my-2 flex items-center justify-center gap-2 font-mono text-4xl font-black tracking-wider text-[#09080E]">
                <div className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 shadow-xs">
                  {clock.hours}
                </div>
                <span className="text-[#FE6807]">:</span>
                <div className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 shadow-xs">
                  {clock.minutes}
                </div>
                <span className="text-[#FE6807]">:</span>
                <div className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 text-[#FE6807] shadow-xs">
                  {clock.seconds}
                </div>
              </div>
            </div>

            {/* Leading Price */}
            <div className="mb-5">
              <span className="text-xs font-bold uppercase tracking-wide text-[#62626C]">
                MỨC GIÁ DẪN ĐẦU HIỆN TẠI
              </span>
              <div className="mt-1 font-mono text-4xl font-black tracking-tight text-[#FE6807] tabular-nums">
                {formatCurrency(currentPrice)}
              </div>
              <div className="mt-1 flex items-center justify-between text-xs text-[#62626C]">
                <span>
                  Bước giá quy định:{' '}
                  <strong className="text-[#09080E]">{formatCurrency(increment)}</strong>
                </span>
                <span>
                  Giá khởi điểm:{' '}
                  <strong className="text-[#09080E]">{formatCurrency(a.startingPrice)}</strong>
                </span>
              </div>

              {isLeading && (
                <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs font-semibold text-[#166534]">
                  <span>🎉</span>
                  <div>
                    <span>Bạn hiện đang là người trả giá cao nhất!</span>
                    <span className="mt-0.5 block font-normal">
                      Mức tối thiểu tiếp theo: <strong>{formatCurrency(minNextBid)}</strong>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {!isEligible ? (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#854D0E]">
                <p className="font-semibold">Bạn chưa đủ điều kiện đặt giá cho phiên này.</p>
                <p className="mt-1 text-xs">
                  Vui lòng quay lại trang chi tiết phiên để đăng ký và khóa tiền cọc trước khi đặt
                  giá.
                </p>
                <Link
                  to={paths.auction.getHref(auctionId)}
                  className="mt-3 inline-flex h-10 items-center justify-center rounded-lg bg-[#09080E] px-4 text-xs font-bold text-white"
                >
                  Đăng ký &amp; Đặt cọc ngay
                </Link>
              </div>
            ) : !isActive ? (
              <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-center text-sm font-semibold text-[#62626C]">
                Phiên hiện đang ở trạng thái {a.status}, không thể đặt giá lúc này.
              </div>
            ) : (
              <>
                {/* Quick Bid Increment */}
                <div className="border-t border-[#E5E5E9] pt-4">
                  <label className="mb-2.5 block text-sm font-bold text-[#09080E]">
                    Chọn nhanh mức giá tiếp theo:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 5].map((step) => {
                      const val = hasBids
                        ? currentPrice + increment * step
                        : Number(a.startingPrice) + increment * (step - 1);
                      return (
                        <button
                          key={step}
                          type="button"
                          onClick={() => {
                            clearError();
                            setCustomBid(String(val));
                          }}
                          className={cn(
                            'flex h-[46px] flex-col items-center justify-center rounded-lg border text-xs transition-all',
                            effectiveBidAmount === val
                              ? 'border-2 border-[#09080E] bg-orange-50/60 font-bold text-[#09080E]'
                              : 'border-[#E5E5E9] bg-white font-medium text-[#09080E] hover:border-[#09080E]',
                          )}
                        >
                          <span>+{step} Bước</span>
                          <span className="font-mono text-[11px] text-[#AD4300]">
                            {formatCurrency(val)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Input */}
                <div className="mt-4">
                  <label
                    htmlFor="custom-bid-input"
                    className="mb-1.5 block text-xs font-semibold text-[#09080E]"
                  >
                    Hoặc nhập mức giá mong muốn (tối thiểu {formatCurrency(minNextBid)})
                  </label>
                  <input
                    id="custom-bid-input"
                    type="number"
                    step={increment}
                    min={minNextBid}
                    value={customBid || minNextBid}
                    onChange={(e) => {
                      clearError();
                      setCustomBid(e.target.value);
                    }}
                    className="h-12 w-full rounded-lg border border-[#62626C] bg-white px-4 font-mono text-lg font-bold text-[#09080E] focus:border-[#09080E] focus:outline-none"
                  />
                </div>

                {liveError && (
                  <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
                    {liveError}
                  </p>
                )}

                <div className="mt-4">
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => handleSubmitBid(effectiveBidAmount)}
                    className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-lg font-black text-[#09080E] shadow-lg transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="material-symbols-outlined text-2xl font-bold">gavel</span>
                    <span>ĐẶT GIÁ {formatCurrency(effectiveBidAmount)}</span>
                  </button>
                </div>

                <div className="mt-4 space-y-2 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-3.5 text-xs text-[#62626C]">
                  <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-1.5">
                    <span className="font-medium text-[#09080E]">Số dư khả dụng còn lại:</span>
                    <strong className="font-mono text-[#09080E]">
                      {formatCurrency(user.data?.availableBalance ?? 0)}
                    </strong>
                  </div>
                  <label className="flex cursor-pointer select-none items-start gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={confirmBeforeBid}
                      onChange={(e) => setConfirmBeforeBid(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#7B7B85]"
                    />
                    <span className="text-[11px] font-medium text-[#09080E]">
                      Nhắc hộp thoại xác nhận trước khi gửi lệnh đặt giá lên máy chủ
                    </span>
                  </label>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Bid Dialog */}
      {pendingConfirmAmount !== null && isActive && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#09080E]">Xác nhận gửi lệnh đặt giá</h3>
            <p className="mt-2 text-sm text-[#62626C]">
              Bạn xác nhận đặt mức giá{' '}
              <strong className="font-mono text-[#AD4300]">
                {formatCurrency(pendingConfirmAmount)}
              </strong>{' '}
              cho phiên #AUC-{a.auctionId}? Lệnh hợp lệ không thể rút lại.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPendingConfirmAmount(null)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const amt = pendingConfirmAmount;
                  setPendingConfirmAmount(null);
                  if (placeBid(amt)) {
                    setCustomBid('');
                  }
                }}
              >
                Xác nhận đặt giá
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
