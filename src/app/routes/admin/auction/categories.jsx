import { Head } from '@/components/seo/head';
import { CategoryManagement } from '@/features/admin-auction/components/category-management';

const AdminCategoriesRoute = () => {
  return (
    <>
      <Head title="Danh mục sản phẩm" />
      <CategoryManagement />
    </>
  );
};

export default AdminCategoriesRoute;
