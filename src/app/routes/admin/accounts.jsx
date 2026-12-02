import { Head } from '@/components/seo/head';
import { AccountList } from '@/features/admin-accounts/components/account-list';

const AdminAccountsRoute = () => (
  <>
    <Head title="Quản lý tài khoản" />
    <AccountList />
  </>
);

export default AdminAccountsRoute;
