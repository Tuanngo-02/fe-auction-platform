import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { ProductModerationDetail } from '@/features/admin-auction/components/product-moderation-detail';

const AdminProductDetailRoute = () => {
  const { productId } = useParams();
  return (
    <>
      <Head title="Xét duyệt sản phẩm" />
      <ProductModerationDetail productId={productId} />
    </>
  );
};

export default AdminProductDetailRoute;
