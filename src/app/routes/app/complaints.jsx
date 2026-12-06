import { Head } from '@/components/seo/head';
import { ComplaintsList } from '@/features/complaints/components/complaints-list';

const AppComplaintsRoute = () => (
  <>
    <Head title="Khiếu nại của tôi" />
    <ComplaintsList />
  </>
);

export default AppComplaintsRoute;
