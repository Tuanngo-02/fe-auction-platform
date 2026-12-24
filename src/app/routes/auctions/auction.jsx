import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { paths } from '@/config/paths';
import { AlsoInterestedSection } from '@/features/also-interested/components/also-interested-section';
import { AuctionCard } from '@/features/auctions/components/auction-card';
import { AuctionView } from '@/features/auctions/components/auction-view';
import { useAuctionPublicBids, useParticipatedAuctions } from '@/features/bidding/api/bidding-api';
import { CancelRegistrationModal } from '@/features/bidding/components/cancel-registration-modal';
import { DepositConfirmModal } from '@/features/bidding/components/deposit-confirm-modal';
import { RegisterAuctionModal } from '@/features/bidding/components/register-auction-modal';
import { ReportAuctionModal } from '@/features/reports/components/report-auction-modal';
import { SimilarAuctionsSection } from '@/features/similar-auctions/components/similar-auctions-section';
import {
  useAddToWatchlist,
  useRemoveFromWatchlist,
  useWatchlist,
} from '@/features/watchlist/api/watchlist-api';
import { useUser } from '@/lib/auth';
import { useNotifications } from '@/stores/notifications';

const AuctionRoute = () => {
  const { auctionId } = useParams();
  const navigate = useNavigate();
  const user = useUser();
  const { addNotification } = useNotifications();
  const publicBidsQuery = useAuctionPublicBids({ auctionId });
  const participatedQuery = useParticipatedAuctions({ enabled: Boolean(user.data) });
  const watchlistQuery = useWatchlist({ enabled: Boolean(user.data) });
  const addWatchlist = useAddToWatchlist();
  const removeWatchlist = useRemoveFromWatchlist();

  const isWatchlisted = useMemo(() => {
    const items = Array.isArray(watchlistQuery.data) ? watchlistQuery.data : [];
    return items.some((item) => String(item.auctionId) === String(auctionId));
  }, [watchlistQuery.data, auctionId]);

  const [activeAuction, setActiveAuction] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const publicBidsRaw = publicBidsQuery.data?.items ?? publicBidsQuery.data ?? [];
  const publicBids = Array.isArray(publicBidsRaw) ? publicBidsRaw : [];

  const participation = (participatedQuery.data?.items || []).find(
    (p) => String(p.auctionId) === String(auctionId),
  );
  const isRegistered = participation && participation.eligibilityStatus !== 'CANCELLED';
  const isEligible =
    participation?.eligibilityStatus === 'ELIGIBLE' && participation?.depositStatus === 'LOCKED';

  return (
    <>
      <AuctionView
        auctionId={auctionId}
        publicBids={publicBids}
        renderFavoriteButton={(a) => (
          <button
            type="button"
            disabled={addWatchlist.isPending || removeWatchlist.isPending}
            onClick={() => {
              if (!user.data) {
                navigate(paths.auth.login.getHref(paths.auction.getHref(a.auctionId)));
                return;
              }
              if (isWatchlisted) {
                removeWatchlist.mutate(a.auctionId);
              } else if (
                a.product?.seller?.sellerId &&
                Number(a.product.seller.sellerId) === Number(user.data.userId)
              ) {
                addNotification({
                  type: 'error',
                  title: 'Không thể thêm',
                  message: 'Không thể thêm phiên đấu giá từ sản phẩm của bạn.',
                });
              } else if (a.status === 'FINISHED' || a.status === 'ENDED') {
                addNotification({
                  type: 'error',
                  title: 'Không thể thêm',
                  message: 'Không thể thêm vì phiên đấu giá đã kết thúc.',
                });
              } else {
                addWatchlist.mutate(a.auctionId);
              }
            }}
            className="absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full border border-[#E5E5E9] bg-white/95 px-3 py-1.5 text-xs font-bold text-[#B91C1C] shadow-sm backdrop-blur transition hover:bg-white"
          >
            <span
              className="material-symbols-outlined text-[18px]"
              style={isWatchlisted ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              favorite
            </span>
            <span>{isWatchlisted ? 'Đã yêu thích' : 'Yêu thích'}</span>
          </button>
        )}
        renderBiddingActions={(a) => {
          const upcoming = a.status === 'SCHEDULED';
          const running = a.status === 'ACTIVE';
          const openForRegister = upcoming || running;

          return (
            <>
              {isEligible && (
                <div className="flex items-start gap-2.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#166534]">
                  <span className="material-symbols-outlined mt-0.5 text-lg">task_alt</span>
                  <div>
                    <strong>Tài khoản đã đủ điều kiện tham gia.</strong>
                    <span className="block">
                      Đã khóa tiền đặt trước cho phiên #AUC-{a.auctionId}.
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                {!user.data ? (
                  <Link
                    to={paths.auth.login.getHref(paths.auction.getHref(a.auctionId))}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold text-[#09080E] shadow-sm hover:bg-[#E05600]"
                  >
                    <span>ĐĂNG NHẬP ĐỂ THAM GIA ĐẤU GIÁ</span>
                    <span className="material-symbols-outlined text-xl">login</span>
                  </Link>
                ) : isEligible && running ? (
                  <Link
                    to={paths.auctionLive.getHref(a.auctionId)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold text-[#09080E] shadow-sm hover:bg-[#E05600]"
                  >
                    <span>VÀO PHÒNG ĐẤU GIÁ TRỰC TIẾP</span>
                    <span className="material-symbols-outlined text-xl">arrow_forward</span>
                  </Link>
                ) : isRegistered && !isEligible && openForRegister ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAuction(a);
                      setShowDepositModal(true);
                    }}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold text-[#09080E] shadow-sm hover:bg-[#E05600]"
                  >
                    <span className="material-symbols-outlined text-xl">lock</span>
                    <span>XÁC NHẬN ĐẶT CỌC ĐỂ ĐẤU GIÁ</span>
                  </button>
                ) : openForRegister && !isRegistered ? (
                  <button
                    type="button"
                    onClick={() => {
                      const sellerId = a.product?.seller?.sellerId;
                      if (sellerId && Number(sellerId) === Number(user.data?.userId)) {
                        addNotification({
                          type: 'error',
                          title: 'Không thể tham gia',
                          message: 'Không thể tham gia phiên đấu giá từ sản phẩm của bạn.',
                        });
                        return;
                      }
                      setActiveAuction(a);
                      setShowRegisterModal(true);
                    }}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#FE6807] text-sm font-bold text-[#09080E] shadow-sm hover:bg-[#E05600]"
                  >
                    <span className="material-symbols-outlined text-xl">how_to_reg</span>
                    <span>ĐĂNG KÝ THAM GIA PHIÊN</span>
                  </button>
                ) : (
                  <Link
                    to={paths.auctions.getHref()}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#09080E] bg-white text-sm font-bold text-[#09080E] hover:bg-[#F7F7F5]"
                  >
                    <span>QUAY LẠI DANH SÁCH PHIÊN</span>
                  </Link>
                )}

                {user.data && isRegistered && !isEligible && openForRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAuction(a);
                      setShowCancelModal(true);
                    }}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#FECACA] bg-white text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    Hủy đăng ký tham gia phiên
                  </button>
                )}

                {isEligible && openForRegister && (
                  <p className="text-center text-xs leading-relaxed text-[#62626C]">
                    Bạn đã đặt cọc nên không thể tự hủy. Muốn ngừng tham gia, hãy{' '}
                    <Link
                      to={paths.app.complaintNew.getHref({ auctionId: a.auctionId })}
                      className="font-semibold text-[#a23f00] underline"
                    >
                      gửi khiếu nại
                    </Link>
                    .
                  </p>
                )}
              </div>
            </>
          );
        }}
        renderReportAction={(a) => (
          <button
            type="button"
            onClick={() => {
              if (!user.data) {
                navigate(paths.auth.login.getHref(paths.auction.getHref(a.auctionId)));
                return;
              }
              const sellerId = a.product?.seller?.sellerId;
              if (sellerId && Number(sellerId) === Number(user.data?.userId)) {
                addNotification({
                  type: 'error',
                  title: 'Không thể báo cáo',
                  message: 'Không thể báo cáo phiên đấu giá từ sản phẩm của bạn.',
                });
                return;
              }
              setActiveAuction(a);
              setShowReportModal(true);
            }}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-xs font-semibold text-[#62626C] transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
          >
            <span className="material-symbols-outlined text-base">flag</span>
            <span>Báo cáo vi phạm phiên đấu giá</span>
          </button>
        )}
      />

      <SimilarAuctionsSection
        auctionId={auctionId}
        renderCard={(auction) => <AuctionCard auction={auction} />}
      />

      <AlsoInterestedSection
        auctionId={auctionId}
        renderCard={(auction) => <AuctionCard auction={auction} />}
      />

      <RegisterAuctionModal
        auction={activeAuction}
        open={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onRegistered={() => {
          setShowRegisterModal(false);
          setShowDepositModal(true);
        }}
      />

      <DepositConfirmModal
        auction={activeAuction}
        open={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        onDeposited={() => setShowDepositModal(false)}
      />

      <CancelRegistrationModal
        auctionId={activeAuction?.auctionId}
        productTitle={activeAuction?.product?.productName}
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onCancelled={() => setShowCancelModal(false)}
      />

      <ReportAuctionModal
        auction={activeAuction}
        open={showReportModal}
        onClose={() => setShowReportModal(false)}
      />
    </>
  );
};

export default AuctionRoute;
