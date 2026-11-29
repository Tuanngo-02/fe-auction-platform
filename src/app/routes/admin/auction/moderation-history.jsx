import { Head } from '@/components/seo/head';
import { ModerationHistory } from '@/features/admin-auction/components/moderation-history';

const AdminModerationHistoryRoute = () => {
  return (
    <>
      <Head title="Lịch sử kiểm duyệt" />
      <ModerationHistory />
    </>
  );
};

export default AdminModerationHistoryRoute;
