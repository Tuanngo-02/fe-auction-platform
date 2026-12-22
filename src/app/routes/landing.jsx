import { Link } from 'react-router';

import { Head } from '@/components/seo/head';
import { paths } from '@/config/paths';
import { AuctionCard } from '@/features/auctions/components/auction-card';
import { JoinedAuctionsSection } from '@/features/bidding/components/joined-auctions-section';
import { ForYouSection } from '@/features/for-you/components/for-you-section';
import {
  HotAuctionsLink,
  HotAuctionsSection,
  RankBadge,
} from '@/features/hot-auctions/components/hot-auctions-section';
import { useUser } from '@/lib/auth';

const LandingRoute = () => {
  const user = useUser();

  return (
    <>
      <Head />
      <section className="py-16 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          Nền tảng <span className="text-brand-600">đấu giá trực tuyến</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Đặt giá theo thời gian thực, minh bạch và an toàn.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            to={paths.auctions.getHref()}
            className="rounded-md bg-brand-600 px-5 py-2.5 font-medium text-white hover:bg-brand-700"
          >
            Xem phiên đấu giá
          </Link>
          {!user.data && (
            <Link
              to={paths.auth.register.getHref()}
              className="rounded-md border border-slate-300 bg-white px-5 py-2.5 font-medium hover:bg-slate-100"
            >
              Tạo tài khoản
            </Link>
          )}
        </div>
      </section>
      <div className="pb-16">
        {user.data && <JoinedAuctionsSection />}
        {user.isLoading ? null : user.data ? (
          // Đã đăng nhập: "Dành cho bạn" / "Có thể bạn quan tâm" / "Phiên hot" theo source của /for-you.
          <ForYouSection
            limit={8}
            renderCard={(auction) => (
              <AuctionCard
                auction={auction}
                renderFavoriteButton={(a) => (a.rank ? <RankBadge rank={a.rank} /> : null)}
              />
            )}
            action={
              <HotAuctionsLink to={paths.hotAuctions.getHref()}>Xem phiên hot →</HotAuctionsLink>
            }
          />
        ) : (
          <HotAuctionsSection
            limit={4}
            renderCard={(auction) => (
              <AuctionCard
                auction={auction}
                renderFavoriteButton={(a) => <RankBadge rank={a.rank} />}
              />
            )}
            action={
              <HotAuctionsLink to={paths.hotAuctions.getHref()}>
                Xem theo danh mục →
              </HotAuctionsLink>
            }
          />
        )}
      </div>
    </>
  );
};

export default LandingRoute;
