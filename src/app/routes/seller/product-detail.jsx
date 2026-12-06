import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { SellerProductDetail } from '@/features/seller-products/components/seller-product-detail';

const SellerProductDetailRoute = () => {
  const { productId } = useParams();

  return (
    <>
      <Head title={`Chi tiết sản phẩm #PRD-${productId}`} />
      <SellerProductDetail productId={productId} />
    </>
  );
};

export default SellerProductDetailRoute;
