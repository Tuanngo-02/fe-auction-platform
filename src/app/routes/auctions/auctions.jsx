import { useMemo } from 'react';
import { useNavigate } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { AuctionsList } from '@/features/auctions/components/auctions-list';
import { useAddToWatchlist, useWatchlist } from '@/features/watchlist/api/watchlist-api';
import { useUser } from '@/lib/auth';
import { useNotifications } from '@/stores/notifications';

const AuctionsRoute = () => {
  const navigate = useNavigate();
  const user = useUser();
  const { addNotification } = useNotifications();
  const watchlistQuery = useWatchlist({ enabled: Boolean(user.data) });
  const addMutation = useAddToWatchlist();

  const watchlistedIds = useMemo(() => {
    const items = Array.isArray(watchlistQuery.data) ? watchlistQuery.data : [];
    return new Set(items.map((item) => Number(item.auctionId)));
  }, [watchlistQuery.data]);

  return (
    <>
      <Head title="Phiên đấu giá" />
      <h1 className="mb-6 text-2xl font-bold">Phiên đấu giá</h1>
      <AuctionsList
        renderFavoriteButton={(auction) => {
          const auctionId = auction.auctionId ?? auction.id;
          const isSaved = watchlistedIds.has(Number(auctionId));
          return (
            <button
              type="button"
              title={isSaved ? 'Đã thêm vào mục yêu thích' : 'Thêm vào mục yêu thích'}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!user.data) {
                  navigate(paths.auth.login.getHref(paths.auctions.getHref()));
                  return;
                }
                if (
                  auction.sellerId &&
                  Number(auction.sellerId) === Number(user.data.userId)
                ) {
                  addNotification({
                    type: 'error',
                    title: 'Không thể thêm',
                    message: 'Không thể thêm phiên đấu giá từ sản phẩm của bạn.',
                  });
                  return;
                }
                if (!isSaved && (auction.status === 'FINISHED' || auction.status === 'ENDED')) {
                  addNotification({
                    type: 'error',
                    title: 'Không thể thêm',
                    message: 'Không thể thêm vì phiên đấu giá đã kết thúc.',
                  });
                  return;
                }
                addMutation.mutate(auctionId);
              }}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#B91C1C] shadow backdrop-blur transition-transform hover:bg-white active:scale-95"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                style={isSaved ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                favorite
              </span>
            </button>
          );
        }}
      />
    </>
  );
};

export default AuctionsRoute;
