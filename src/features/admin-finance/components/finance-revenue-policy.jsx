import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useExportFinancialReport,
  useFinanceFeePolicy,
  useFinanceRevenue,
  useUpdateFeePolicy,
} from '../api/admin-finance';

export const FinanceRevenueView = () => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const query = useFinanceRevenue({ fromDate, toDate });
  const exportMutation = useExportFinancialReport();
  const d = query.data || {};
  const breakdown = Array.isArray(d.breakdown) ? d.breakdown : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#09080E]">FIN-09: Phí và doanh thu</h1>
          <p className="mt-1 text-xs text-[#62626C]">
            Tổng hợp doanh thu phí dịch vụ đấu giá và xuất báo cáo tài chính định kỳ (FIN-14).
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
            onClick={() => exportMutation.mutate({ reportType: 'MONTHLY', fromDate, toDate })}
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Xuất báo cáo (FIN-14)</span>
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5">
              <span className="text-xs font-semibold text-[#166534]">Tổng doanh thu phí</span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#166534]">
                {formatCurrency(d.totalRevenue ?? 0)}
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5">
              <span className="text-xs font-semibold text-[#62626C]">
                Tổng giá trị giao dịch đã thu
              </span>
              <div className="mt-2 font-mono text-2xl font-bold text-[#09080E]">
                {formatCurrency(d.totalPaidVolume ?? 0)}
              </div>
            </div>
            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5">
              <span className="text-xs font-semibold text-[#62626C]">Chính sách hiện hành</span>
              <div className="mt-2 text-sm font-bold text-[#09080E]">
                Phí DV: {d.serviceFeePercent ?? 2.5}% • Cọc: {d.depositPercent ?? 10}%
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-xs">
            <div className="border-b border-[#E5E5E9] px-5 py-3.5 font-bold text-[#09080E]">
              Cơ cấu nguồn thu
            </div>
            <div className="divide-y divide-[#E5E5E9] text-sm">
              {breakdown.map((b) => (
                <div key={b.type} className="flex items-center justify-between px-5 py-3.5">
                  <span className="font-medium text-[#09080E]">{b.label || b.type}</span>
                  <span className="font-mono font-bold text-[#166534]">
                    {formatCurrency(b.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const FinanceFeePolicyView = () => {
  const query = useFinanceFeePolicy();
  const updateMutation = useUpdateFeePolicy();

  const [serviceFeePercent, setServiceFeePercent] = useState(null);
  const [depositPercent, setDepositPercent] = useState(null);

  if (query.isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const currentService = serviceFeePercent ?? query.data?.serviceFeePercent ?? 2.5;
  const currentDeposit = depositPercent ?? query.data?.depositPercent ?? 10.0;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#09080E]">FIN-10: Cấu hình chính sách phí</h1>
        <p className="mt-1 text-xs text-[#62626C]">
          Thiết lập tỷ lệ phần trăm phí dịch vụ đấu giá và tỷ lệ đặt cọc tối thiểu trên giá khởi
          điểm.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateMutation.mutate({
            serviceFeePercent: Number(currentService),
            depositPercent: Number(currentDeposit),
          });
        }}
        className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-xs"
      >
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#09080E]">
            Phí dịch vụ đấu giá (%)
          </label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="50"
            value={currentService}
            onChange={(e) => setServiceFeePercent(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#E5E5E9] px-3 font-mono text-sm font-bold"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#09080E]">
            Tỷ lệ tiền đặt cọc trên giá khởi điểm (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="1"
            max="100"
            value={currentDeposit}
            onChange={(e) => setDepositPercent(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#E5E5E9] px-3 font-mono text-sm font-bold"
          />
        </div>
        {query.data?.updatedAt && (
          <p className="text-xs text-[#62626C]">
            Cập nhật gần nhất: {formatDateTime(query.data.updatedAt)}
          </p>
        )}
        <div className="flex justify-end pt-2">
          <Button type="submit" isLoading={updateMutation.isPending}>
            Lưu chính sách phí
          </Button>
        </div>
      </form>
    </div>
  );
};
