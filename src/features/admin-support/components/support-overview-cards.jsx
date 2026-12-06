import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useSupportOverview } from '@/features/admin-support/api/admin-support';

export const SupportOverviewCards = () => {
  const query = useSupportOverview();
  const o = query.data;
  if (!o) return null;
  const cards = [
    { label: 'Chờ tiếp nhận', value: o.pending, icon: 'inbox', status: 'PENDING' },
    { label: 'Đang xử lý', value: o.inProgress, icon: 'pending_actions', status: 'IN_PROGRESS' },
    {
      label: 'Chờ bổ sung',
      value: o.waitingEvidence,
      icon: 'assignment_late',
      status: 'WAITING_EVIDENCE',
    },
    { label: 'Đã giải quyết', value: o.resolved, icon: 'task_alt', status: 'RESOLVED' },
    { label: 'Tôi đang phụ trách', value: o.assignedToMe, icon: 'person', status: 'ALL' },
    { label: 'Mới trong 7 ngày', value: o.newLast7Days, icon: 'schedule', status: 'ALL' },
  ];
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => (
        <Link
          key={c.label}
          to={paths.adminPortal.supportComplaints.getHref(c.status)}
          className="rounded-2xl border border-[#E5E5E9] bg-white p-4 shadow-xs transition hover:border-[#FE6807]/60"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
            {c.icon}
          </span>
          <p className="mt-2 text-2xl font-bold text-[#09080E]">{c.value ?? 0}</p>
          <p className="text-xs text-[#62626C]">{c.label}</p>
        </Link>
      ))}
    </div>
  );
};
