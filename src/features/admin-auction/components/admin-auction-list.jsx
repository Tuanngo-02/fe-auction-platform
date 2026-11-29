import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useAdminAuctions } from '@/features/admin-auction/api/admin-auction';
import {
  PageHeader,
  Pager,
  QueryState,
  StatusBadge,
  TableShell,
  Tabs,
  Td,
  Thumb,
} from '@/features/admin-auction/components/admin-ui';
import { AUCTION_STATUS, AUCTION_TABS } from '@/features/admin-auction/utils/admin-auction-meta';
import { formatCurrency, formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const inputClass =
  'h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm focus:border-[#FE6807] focus:outline-none';

export const AdminAuctionList = ({ initialStatus = 'ALL' }) => {
  const [status, setStatus] = useState(initialStatus);
  const [keywordInput, setKeywordInput] = useState('');
  const [filters, setFilters] = useState({ keyword: '', fromDate: '', toDate: '' });
  const [range, setRange] = useState({ fromDate: '', toDate: '' });
  const [page, setPage] = useState(0);

  const query = useAdminAuctions({ status, ...filters, page, size: PAGE_SIZE });
  const items = query.data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Danh sách phiên đấu giá"
        description="Tra cứu, xét duyệt và giám sát toàn bộ phiên đấu giá trên sàn."
      />
      <Tabs
        tabs={AUCTION_TABS}
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(0);
        }}
      />
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setFilters({ keyword: keywordInput.trim(), ...range });
          setPage(0);
        }}
      >
        <input
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          placeholder="Tìm theo sản phẩm…"
          aria-label="Từ khóa"
          className={`${inputClass} min-w-[240px] flex-1`}
        />
        <label className="text-xs text-[#62626C]">
          Bắt đầu từ
          <input
            type="date"
            value={range.fromDate}
            onChange={(e) => setRange((r) => ({ ...r, fromDate: e.target.value }))}
            className={`${inputClass} mt-1 block`}
          />
        </label>
        <label className="text-xs text-[#62626C]">
          Đến ngày
          <input
            type="date"
            value={range.toDate}
            onChange={(e) => setRange((r) => ({ ...r, toDate: e.target.value }))}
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

      <QueryState query={query} empty={items.length === 0} emptyText="Không có phiên phù hợp.">
        <TableShell
          headers={[
            'Phiên / Sản phẩm',
            'Người bán',
            'Giá khởi điểm',
            'Giá hiện tại',
            'Lượt bid',
            'Thời gian',
            'Cảnh báo',
            'Trạng thái',
            '',
          ]}
        >
          {items.map((a) => (
            <tr key={a.auctionId} className="hover:bg-[#FAFAF8]">
              <Td>
                <div className="flex items-center gap-3">
                  <Thumb src={a.thumbnailUrl} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#62626C]">#AUC-{a.auctionId}</p>
                    <p className="line-clamp-2 max-w-[260px] font-semibold">
                      {a.productInformation}
                    </p>
                  </div>
                </div>
              </Td>
              <Td>{a.sellerName || '—'}</Td>
              <Td className="whitespace-nowrap">{formatCurrency(a.startingPrice)}</Td>
              <Td className="whitespace-nowrap font-semibold text-[#FE6807]">
                {formatCurrency(a.currentPrice)}
              </Td>
              <Td>{a.bidCount}</Td>
              <Td className="whitespace-nowrap text-xs text-[#62626C]">
                <div>BĐ: {formatDateTime(a.startAt)}</div>
                <div>KT: {formatDateTime(a.endAt)}</div>
              </Td>
              <Td>
                {a.alertCount > 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C]">
                    <span aria-hidden="true" className="material-symbols-outlined text-base">
                      warning
                    </span>
                    {a.alertCount}
                  </span>
                ) : (
                  <span className="text-xs text-[#62626C]">0</span>
                )}
              </Td>
              <Td>
                <StatusBadge map={AUCTION_STATUS} value={a.status} />
              </Td>
              <Td>
                <div className="flex flex-wrap gap-1.5">
                  <Link
                    to={paths.adminPortal.auctionAuction.getHref(a.auctionId)}
                    className="inline-flex h-8 items-center rounded-lg border border-[#E5E5E9] px-2.5 text-xs font-semibold"
                  >
                    {a.status === 'PENDING_REVIEW' ? 'Xét duyệt' : 'Xem'}
                  </Link>
                  {['ACTIVE', 'PAUSED'].includes(a.status) && (
                    <Link
                      to={paths.adminPortal.auctionLive.getHref(a.auctionId)}
                      className="inline-flex h-8 items-center rounded-lg bg-[#FE6807] px-2.5 text-xs font-bold text-[#09080E]"
                    >
                      Giám sát
                    </Link>
                  )}
                  {a.status === 'FINISHED' && (
                    <Link
                      to={paths.adminPortal.auctionResult.getHref(a.auctionId)}
                      className="inline-flex h-8 items-center rounded-lg border border-[#166534]/40 px-2.5 text-xs font-semibold text-[#166534]"
                    >
                      Kết quả
                    </Link>
                  )}
                </div>
              </Td>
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
