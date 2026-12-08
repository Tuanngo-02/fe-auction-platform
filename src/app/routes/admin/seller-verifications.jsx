import { Head } from '@/components/seo/head';
import { SellerVerificationQueue } from '@/features/admin-accounts/components/seller-verification-queue';

const AdminSellerVerificationsRoute = () => (
  <>
    <Head title="Xác minh người bán" />
    <SellerVerificationQueue />
  </>
);

export default AdminSellerVerificationsRoute;
