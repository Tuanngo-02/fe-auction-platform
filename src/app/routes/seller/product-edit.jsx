import { useParams } from 'react-router';

import { Head } from '@/components/seo/head';
import { ProductEditForm } from '@/features/seller-products/components/product-edit-form';

const SellerProductEditRoute = () => {
  const { productId } = useParams();

  return (
    <>
      <Head title={`Chỉnh sửa sản phẩm #PRD-${productId}`} />
      <ProductEditForm productId={productId} />
    </>
  );
};

export default SellerProductEditRoute;
