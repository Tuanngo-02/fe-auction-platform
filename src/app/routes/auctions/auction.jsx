import { useState } from 'react';
import { Link, useParams } from 'react-router';

import { paths } from '@/config/paths';
import { AuctionView } from '@/features/auctions/components/auction-view';
import {
  useAuctionPublicBids,
  useParticipatedAuctions,
} from '@/features/bidding/api/bidding-api';
import { CancelRegistrationModal } from '@/features/bidding/components/cancel-registration-modal';
import { DepositConfirmModal } from '@/features/bidding/components/deposit-confirm-modal';
import { RegisterAuctionModal } from '@/features/bidding/components/register-auction-modal';
import { useUser } from '@/lib/auth';
import { useNotifications } from '@/stores/notifications';

const AuctionRoute = () => {
  const { auctionId } = useParams();
  const user = useUser();
  const { addNotification } = useNotifications();
  const publicBidsQuery = useAuctionPublicBids({ auctionId });
  const participatedQuery = useParticipatedAuctions({ enabled: Boolean(user.data) });

  const [activeAuction, setActiveAuction] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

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

                {user.data && isRegistered && openForRegister && (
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
              </div>
            </>
          );
        }}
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
    </>
  );
};

export default AuctionRoute;
