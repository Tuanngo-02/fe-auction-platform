import { useParams } from 'react-router';

import { AuctionLiveRoom } from '@/features/bidding/components/auction-live-room';

const AuctionLiveRoute = () => {
  const { auctionId } = useParams();
  return <AuctionLiveRoom auctionId={auctionId} />;
};

export default AuctionLiveRoute;
