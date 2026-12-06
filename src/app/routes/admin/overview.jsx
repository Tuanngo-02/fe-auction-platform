import { Link, useOutletContext } from 'react-router';

import { Head } from '@/components/seo/head';
import { canAccessAdminGroup, getAdminNavGroups } from '@/config/admin-nav';
import { AuctionOverviewCards } from '@/features/admin-auction/components/auction-overview-cards';
import { SupportOverviewCards } from '@/features/admin-support/components/support-overview-cards';
import { useUser } from '@/lib/auth';

const AdminOverviewRoute = () => {
  const { roles = [] } = useOutletContext() || {};
  const user = useUser();
  const groups = getAdminNavGroups(roles);
  const name = user.data?.fullName || user.data?.email || 'Quản trị viên';

  return (
    <div className="space-y-8">
      <Head title="Tổng quan quản trị" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Xin chào, {name}</h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Truy cập nhanh các chức năng quản trị theo quyền được phân công.
        </p>
      </div>

      {canAccessAdminGroup(roles, 'auction') && <AuctionOverviewCards />}
      {canAccessAdminGroup(roles, 'support') && <SupportOverviewCards />}

      {groups.map((group) => (
        <section key={group.key}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#62626C]">
            {group.title}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.items.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className="flex items-center gap-4 rounded-2xl border border-[#E5E5E9] bg-white p-5 shadow-xs transition hover:border-[#FE6807]/60"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#FE6807]">
                  <span aria-hidden="true" className="material-symbols-outlined">
                    {item.icon}
                  </span>
                </span>
                <span className="font-semibold text-[#09080E]">{item.name}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {groups.length === 0 && (
        <p className="rounded-xl border border-dashed border-[#E5E5E9] bg-white p-8 text-center text-sm text-[#62626C]">
          Vai trò của bạn chưa có nhóm chức năng nào trong cổng này.
        </p>
      )}
    </div>
  );
};

export default AdminOverviewRoute;
