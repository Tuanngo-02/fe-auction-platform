import { Head } from '@/components/seo/head';
import { WatchlistList } from '@/features/watchlist/components/watchlist-list';

const WatchlistRoute = () => {
  return (
    <>
      <Head title="Danh sách phiên yêu thích" />
      <WatchlistList />
    </>
  );
};

export default WatchlistRoute;
