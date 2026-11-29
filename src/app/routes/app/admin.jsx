import { Navigate } from 'react-router';

import { paths } from '@/config/paths';

const AdminDashboardRoute = () => <Navigate to={paths.adminPortal.root.getHref()} replace />;

export default AdminDashboardRoute;
