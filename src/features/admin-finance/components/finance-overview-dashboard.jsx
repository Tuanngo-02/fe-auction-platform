import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useExportFinancialReport,
  useFinanceOverview,
  useFinanceTransactions,
} from '../api/admin-finance';

import { FinanceStatusBadge } from './finance-status-badge';

export const FinanceOverviewDashboard = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const overviewQuery = useFinanceOverview({ fromDate, toDate });
  const txQuery = useFinanceTransactions({ page: 0, size: 8 });
  const exportMutation = useExportFinancialReport();

  const o = overviewQuery.data || {};
  const recentTxs = Array.isArray(txQuery.data?.items) ? txQuery.data.items : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">FIN-01: Tổng quan tài chính</h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Giám sát dòng tiền nạp/rút, tiền ký quỹ Escrow, doanh thu phí dịch vụ và cảnh báo cần xử
            lý.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs"
          />
          <Button
            type="button"
            isLoading={exportMutation.isPending}
            onClick={() => exportMutation.mutate({ reportType: 'CUSTOM', fromDate, toDate })}
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Xuất báo cáo (CSV)</span>
          </Button>
        </div>
      </div>

      {overviewQuery.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-[#62626C]">Tổng tiền nạp thành công</span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#166534]">
                {formatCurrency(o.totalDeposit ?? 0)}
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
              <span className="text-xs font-semibold text-[#62626C]">Tổng tiền đã duyệt rút</span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#09080E]">
                {formatCurrency(o.totalWithdraw ?? 0)}
              </div>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-5 shadow-xs">
              <span className="text-xs font-semibold text-[#854D0E]">
                Tiền cọc đang khóa (Escrow)
              </span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#854D0E]">
                {formatCurrency(o.totalEscrow ?? 0)}
              </div>
            </div>
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 shadow-xs">
              <span className="text-xs font-semibold text-[#166534]">Doanh thu phí dịch vụ</span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#166534]">
                {formatCurrency(o.totalRevenue ?? 0)}
              </div>
            </div>
          </div>

          {/* Pending Action Queues */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Link
              to={paths.adminPortal.financeWithdrawals.getHref()}
              className="flex items-center justify-between rounded-xl border border-[#E5E5E9] bg-white p-4 hover:border-[#FE6807]"
            >
              <div>
                <p className="text-xs font-semibold text-[#62626C]">Yêu cầu rút tiền chờ duyệt</p>
                <p className="mt-1 font-mono text-xl font-bold text-[#09080E]">
                  {o.pendingWithdrawals ?? 0}
                </p>
              </div>
              <span className="material-symbols-outlined text-2xl text-[#FE6807]">payments</span>
            </Link>
            <Link
              to={paths.adminPortal.financeRefunds.getHref()}
              className="flex items-center justify-between rounded-xl border border-[#E5E5E9] bg-white p-4 hover:border-[#FE6807]"
            >
              <div>
                <p className="text-xs font-semibold text-[#62626C]">Yêu cầu hoàn tiền chờ duyệt</p>
                <p className="mt-1 font-mono text-xl font-bold text-[#09080E]">
                  {o.pendingRefunds ?? 0}
                </p>
              </div>
              <span className="material-symbols-outlined text-2xl text-[#FE6807]">undo</span>
            </Link>
            <Link
              to={paths.adminPortal.financeAbnormal.getHref()}
              className="flex items-center justify-between rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 hover:border-[#B91C1C]"
            >
              <div>
                <p className="text-xs font-semibold text-[#B91C1C]">
                  Cảnh báo giao dịch bất thường
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-[#B91C1C]">
                  {o.openAbnormalAlerts ?? 0}
                </p>
              </div>
              <span className="material-symbols-outlined text-2xl text-[#B91C1C]">
                report_problem
              </span>
            </Link>
          </div>
        </>
      )}

      {/* Recent Transactions */}
      <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E5E5E9] px-5 py-3.5">
          <h2 className="text-base font-bold text-[#09080E]">Giao dịch tài chính gần nhất</h2>
          <Link
            to={paths.adminPortal.financeTransactions.getHref()}
            className="text-xs font-semibold text-[#FE6807] hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F7F5] text-[#62626C]">
              <tr>
                <th className="px-4 py-3 font-semibold">Mã GD</th>
                <th className="px-4 py-3 font-semibold">Người dùng</th>
                <th className="px-4 py-3 font-semibold">Loại</th>
                <th className="px-4 py-3 font-semibold">Số tiền</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 font-semibold">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E9]">
              {recentTxs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#62626C]">
                    Chưa có giao dịch nào.
                  </td>
                </tr>
              ) : (
                recentTxs.map((t) => (
                  <tr key={t.transactionId} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-4 py-3 font-mono font-semibold text-[#09080E]">
                      #TX-{t.transactionId}
                    </td>
                    <td className="px-4 py-3">{t.userName || `User #${t.userId}`}</td>
                    <td className="px-4 py-3 font-mono">{t.type}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#09080E]">
                      {formatCurrency(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <FinanceStatusBadge status={t.status} />
                    </td>
                    <td className="px-4 py-3 text-[#62626C]">{formatDateTime(t.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
