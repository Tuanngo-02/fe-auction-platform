import { Head } from '@/components/seo/head';
import { ProductModerationList } from '@/features/admin-auction/components/product-moderation-list';

const AdminProductsRoute = () => {
  return (
    <>
      <Head title="Kiểm duyệt sản phẩm" />
      <ProductModerationList />
    </>
  );
};

export default AdminProductsRoute;
