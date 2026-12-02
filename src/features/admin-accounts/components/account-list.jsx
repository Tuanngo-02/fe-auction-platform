import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { Spinner } from '@/components/ui/spinner/spinner';
import {
  useAdminAccounts,
  useAdminAccountsMeta,
  useResendActivation,
  useUpdateAccountStatus,
} from '@/features/admin-accounts/api/admin-accounts';
import { ActivationLinkDialog } from '@/features/admin-accounts/components/activation-link-dialog';
import { CreateAccountDialog } from '@/features/admin-accounts/components/create-account-dialog';
import {
  DEFAULT_ASSIGNABLE_ROLES,
  ROLE_LABELS,
  STATUS_META,
  STATUS_TABS,
  roleLabel,
} from '@/features/admin-accounts/utils/account-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;
const FILTER_ROLES = ['ROLE_SUPER_ADMIN', ...DEFAULT_ASSIGNABLE_ROLES];

const StatusBadge = ({ status }) => {
  const meta = STATUS_META[status] || { label: status, className: 'bg-[#F4F4F2] text-[#62626C]' };
  return (
    <span
      className={cn(
        'whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
};

export const AccountList = () => {
  const [status, setStatus] = useState('');
  const [role, setRole] = useState('');
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [linkResult, setLinkResult] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  const meta = useAdminAccountsMeta();
  const query = useAdminAccounts({ status, role, keyword, page, size: PAGE_SIZE });
  const resend = useResendActivation({ onSuccess: (data) => setLinkResult(data) });
  const updateStatus = useUpdateAccountStatus({
    successMessage: 'Đã cập nhật trạng thái tài khoản',
    onSuccess: () => setStatusTarget(null),
  });

  const items = query.data?.items || [];
  const total = query.data?.totalElements ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const locking = statusTarget?.status !== 'LOCKED';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E9] pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Quản lý tài khoản</h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Tạo tài khoản cho quản trị viên, người bán, người mua và quản lý trạng thái tài khoản.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-lg">
            person_add
          </span>
          Tạo tài khoản
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(0);
            }}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold',
              status === tab.value
                ? 'border-[#09080E] bg-[#09080E] text-white'
                : 'border-[#E5E5E9] bg-white text-[#62626C] hover:border-[#FE6807]',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setKeyword(keywordInput.trim());
          setPage(0);
        }}
      >
        <input
          aria-label="Từ khóa"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          placeholder="Tìm theo họ tên, email hoặc số điện thoại…"
          className="h-10 min-w-[240px] flex-1 rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm focus:border-[#FE6807] focus:outline-none"
        />
        <select
          aria-label="Vai trò"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm focus:border-[#FE6807] focus:outline-none"
        >
          <option value="">Tất cả vai trò</option>
          {FILTER_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
        >
          Tìm kiếm
        </button>
      </form>

      {query.isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : query.isError ? (
        <div className="rounded-xl border border-[#ffdad6] bg-[#fff8f7] p-6 text-center text-sm text-[#93000a]">
          Không tải được danh sách tài khoản.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E9] bg-white py-14 text-center text-sm text-[#62626C]">
          Không có tài khoản nào.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="bg-[#F7F7F5] text-[11px] uppercase tracking-wider text-[#62626C]">
                {['Họ tên', 'Email', 'Điện thoại', 'Vai trò', 'Trạng thái', 'Ngày tạo', ''].map(
                  (h) => (
                    <th key={h} className="px-4 py-3 font-bold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {items.map((a) => {
                const isSuper = a.roles?.includes('ROLE_SUPER_ADMIN');
                return (
                  <tr key={a.id} className="border-t border-[#F1F1EF] hover:bg-[#FAFAF8]">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">
                      {a.fullName || a.login}
                    </td>
                    <td className="px-4 py-3">{a.email || '—'}</td>
                    <td className="px-4 py-3">{a.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(a.roles || []).map((r) => (
                          <span
                            key={r}
                            className="whitespace-nowrap rounded-md bg-[#FFF1E8] px-2 py-0.5 text-xs font-semibold text-[#B44A05]"
                          >
                            {roleLabel(r)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-[#62626C]">
                      {formatDateTime(a.createdDate)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        {a.status === 'PENDING' && (
                          <button
                            type="button"
                            disabled={resend.isPending}
                            onClick={() => resend.mutate({ userId: a.id })}
                            className="h-8 whitespace-nowrap rounded-lg border border-[#E5E5E9] px-2.5 text-xs font-semibold disabled:opacity-50"
                          >
                            Gửi lại kích hoạt
                          </button>
                        )}
                        {!isSuper && (
                          <button
                            type="button"
                            onClick={() => setStatusTarget(a)}
                            className={cn(
                              'h-8 rounded-lg px-2.5 text-xs font-semibold',
                              a.status === 'LOCKED'
                                ? 'border border-[#E5E5E9]'
                                : 'bg-[#FEF2F2] text-[#B91C1C]',
                            )}
                          >
                            {a.status === 'LOCKED' ? 'Mở khóa' : 'Khóa'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className="flex items-center justify-between text-sm text-[#62626C]">
          <span>
            Trang {page + 1}/{totalPages} · {total} tài khoản
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E5E5E9] bg-white px-3 py-1.5 disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      )}

      <CreateAccountDialog
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        roles={meta.data?.assignableRoles}
        mailConfigured={meta.data?.mailConfigured}
        onCreated={(data) => {
          setCreateOpen(false);
          setLinkResult(data);
        }}
      />

      <ActivationLinkDialog result={linkResult} onClose={() => setLinkResult(null)} />

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={() =>
          updateStatus.mutate({
            userId: statusTarget.id,
            status: locking ? 'LOCKED' : 'ACTIVE',
          })
        }
        title={locking ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
        description={
          locking
            ? `Tài khoản ${statusTarget?.email} sẽ không đăng nhập được và mọi phiên đăng nhập hiện tại bị thu hồi.`
            : `Tài khoản ${statusTarget?.email} sẽ đăng nhập lại được.`
        }
        confirmText={locking ? 'Khóa tài khoản' : 'Mở khóa'}
        variant={locking ? 'danger' : 'primary'}
        icon={locking ? 'lock' : 'lock_open'}
        isLoading={updateStatus.isPending}
      />
    </div>
  );
};
