import { Head } from '@/components/seo/head';
import { ProductCreateForm } from '@/features/seller-products/components/product-create-form';

const SellerProductNewRoute = () => {
  return (
    <>
      <Head title="Đăng tải sản phẩm mới" />
      <ProductCreateForm />
    </>
  );
};

export default SellerProductNewRoute;
