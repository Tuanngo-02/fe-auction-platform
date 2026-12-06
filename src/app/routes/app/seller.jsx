import { Navigate } from 'react-router';

import { paths } from '@/config/paths';

const SellerHomeRoute = () => {
  return <Navigate to={paths.sellerPortal.root.getHref()} replace />;
};

export default SellerHomeRoute;
