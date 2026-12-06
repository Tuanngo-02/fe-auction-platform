import { Head } from '@/components/seo/head';
import { SellerProductList } from '@/features/seller-products/components/seller-product-list';

const SellerProductsRoute = () => {
  return (
    <>
      <Head title="Sản phẩm của tôi" />
      <SellerProductList />
    </>
  );
};

export default SellerProductsRoute;
