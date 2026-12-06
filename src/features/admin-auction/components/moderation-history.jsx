import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useModerationHistory } from '@/features/admin-auction/api/admin-auction';
import {
  PageHeader,
  Pager,
  QueryState,
  TableShell,
  Td,
} from '@/features/admin-auction/components/admin-ui';
import { ACTION_LABELS } from '@/features/admin-auction/utils/admin-auction-meta';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 15;
const inputClass =
  'h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm focus:border-[#FE6807] focus:outline-none';

export const ModerationHistory = () => {
  const [draft, setDraft] = useState({ targetType: '', targetId: '', fromDate: '', toDate: '' });
  const [filters, setFilters] = useState(draft);
  const [page, setPage] = useState(0);
  const query = useModerationHistory({ ...filters, page, size: PAGE_SIZE });
  const items = query.data?.items || [];

  const targetHref = (row) =>
    row.targetType === 'PRODUCT'
      ? paths.adminPortal.auctionProduct.getHref(row.targetId)
      : paths.adminPortal.auctionAuction.getHref(row.targetId);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lịch sử kiểm duyệt và can thiệp"
        description="Toàn bộ quyết định kiểm duyệt sản phẩm và thao tác can thiệp phiên đấu giá."
      />
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setFilters({ ...draft, targetId: draft.targetId.trim() });
          setPage(0);
        }}
      >
        <select
          aria-label="Loại đối tượng"
          value={draft.targetType}
          onChange={(e) => setDraft((d) => ({ ...d, targetType: e.target.value }))}
          className={inputClass}
        >
          <option value="">Tất cả đối tượng</option>
          <option value="PRODUCT">Sản phẩm</option>
          <option value="AUCTION">Phiên đấu giá</option>
        </select>
        <input
          aria-label="Mã đối tượng"
          inputMode="numeric"
          placeholder="Mã đối tượng"
          value={draft.targetId}
          onChange={(e) => setDraft((d) => ({ ...d, targetId: e.target.value }))}
          className={`${inputClass} w-36`}
        />
        <label className="text-xs text-[#62626C]">
          Từ ngày
          <input
            type="date"
            value={draft.fromDate}
            onChange={(e) => setDraft((d) => ({ ...d, fromDate: e.target.value }))}
            className={`${inputClass} mt-1 block`}
          />
        </label>
        <label className="text-xs text-[#62626C]">
          Đến ngày
          <input
            type="date"
            value={draft.toDate}
            onChange={(e) => setDraft((d) => ({ ...d, toDate: e.target.value }))}
            className={`${inputClass} mt-1 block`}
          />
        </label>
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
        >
          Lọc
        </button>
      </form>
      <QueryState query={query} empty={items.length === 0} emptyText="Chưa có lịch sử phù hợp.">
        <TableShell
          headers={['Thời gian', 'Đối tượng', 'Hành động', 'Quản trị viên', 'Lý do / ghi chú']}
        >
          {items.map((row) => (
            <tr key={row.actionId} className="hover:bg-[#FAFAF8]">
              <Td className="whitespace-nowrap text-xs text-[#62626C]">
                {formatDateTime(row.actionTime)}
              </Td>
              <Td>
                <Link to={targetHref(row)} className="font-semibold text-[#FE6807]">
                  {row.targetType === 'PRODUCT' ? `#PRD-${row.targetId}` : `#AUC-${row.targetId}`}
                </Link>
                <p className="line-clamp-1 max-w-[240px] text-xs text-[#62626C]">
                  {row.targetName}
                </p>
              </Td>
              <Td className="font-semibold">{ACTION_LABELS[row.actionType] || row.actionType}</Td>
              <Td>{row.adminName || (row.adminId ? `Admin #${row.adminId}` : '—')}</Td>
              <Td className="max-w-[320px] text-[#62626C]">{row.reason || '—'}</Td>
            </tr>
          ))}
        </TableShell>
        <Pager
          page={page}
          size={PAGE_SIZE}
          total={query.data?.totalElements ?? 0}
          onChange={setPage}
        />
      </QueryState>
    </div>
  );
};
