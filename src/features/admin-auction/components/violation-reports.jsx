import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import {
  useViolationReport,
  useViolationReports,
} from '@/features/admin-auction/api/admin-auction';
import { BidTable } from '@/features/admin-auction/components/admin-auction-detail';
import {
  Card,
  InfoRow,
  PageHeader,
  Pager,
  QueryState,
  StatusBadge,
  TableShell,
  Td,
} from '@/features/admin-auction/components/admin-ui';
import { AUCTION_STATUS } from '@/features/admin-auction/utils/admin-auction-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const ReportDetail = ({ reportId }) => {
  const query = useViolationReport(reportId);
  const r = query.data;
  return (
    <QueryState query={query}>
      {r && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold text-[#62626C]">#RPT-{r.reportId}</p>
            <p className="mt-1 whitespace-pre-line text-sm text-[#09080E]">{r.reportContent}</p>
          </div>
          <InfoRow label="Người báo cáo">{r.reporter?.fullName || '—'}</InfoRow>
          <InfoRow label="Thời gian">{formatDateTime(r.createdAt)}</InfoRow>
          <InfoRow label="Phiên">
            <Link
              to={paths.adminPortal.auctionAuction.getHref(r.auction?.auctionId)}
              className="text-[#FE6807]"
            >
              #AUC-{r.auction?.auctionId}
            </Link>
          </InfoRow>
          <InfoRow label="Trạng thái phiên">
            <StatusBadge map={AUCTION_STATUS} value={r.auction?.status} />
          </InfoRow>
          <InfoRow label="Người bán">{r.auction?.sellerName || '—'}</InfoRow>
          {(r.relatedAlerts || []).length > 0 && (
            <div>
              <p className="mb-2 text-sm font-semibold">Cảnh báo liên quan</p>
              <ul className="space-y-1.5">
                {r.relatedAlerts.map((a) => (
                  <li
                    key={a.alertId}
                    className="rounded-lg bg-[#FEF2F2] p-2 text-xs text-[#7F1D1D]"
                  >
                    {a.abnormalBehavior}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="mb-2 text-sm font-semibold">Lượt đặt giá gần nhất</p>
            <BidTable bids={r.recentBids} />
          </div>
          <div className="rounded-lg bg-[#F7F7F5] p-3 text-xs text-[#62626C]">
            Xử lý báo cáo bằng các thao tác Tạm dừng / Hủy tại trang chi tiết phiên. Hệ thống chưa
            lưu trạng thái xử lý báo cáo (thiếu cột trong CSDL).
          </div>
          <Link
            to={paths.adminPortal.auctionAuction.getHref(r.auction?.auctionId)}
            className="inline-flex h-10 items-center rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E]"
          >
            Xử lý tại chi tiết phiên
          </Link>
        </div>
      )}
    </QueryState>
  );
};

export const ViolationReports = () => {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const query = useViolationReports({ page, size: PAGE_SIZE });
  const items = query.data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Báo cáo vi phạm"
        description="Tiếp nhận báo cáo vi phạm từ người dùng về các phiên đấu giá."
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <QueryState query={query} empty={items.length === 0} emptyText="Chưa có báo cáo nào.">
            <TableShell headers={['Mã', 'Phiên', 'Người báo cáo', 'Nội dung', 'Thời gian']}>
              {items.map((r) => (
                <tr
                  key={r.reportId}
                  onClick={() => setSelected(r.reportId)}
                  className={cn(
                    'cursor-pointer hover:bg-[#FAFAF8]',
                    selected === r.reportId && 'bg-[#FFF1E8]',
                  )}
                >
                  <Td className="font-semibold">#RPT-{r.reportId}</Td>
                  <Td>
                    <p className="text-xs font-bold text-[#62626C]">#AUC-{r.auctionId}</p>
                    <StatusBadge map={AUCTION_STATUS} value={r.auctionStatus} />
                  </Td>
                  <Td>{r.reporterName || '—'}</Td>
                  <Td className="max-w-[280px]">
                    <span className="line-clamp-2">{r.contentPreview}</span>
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-[#62626C]">
                    {formatDateTime(r.createdAt)}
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
        <div className="xl:col-span-2">
          <Card title="Chi tiết báo cáo">
            {selected ? (
              <ReportDetail reportId={selected} />
            ) : (
              <p className="text-sm text-[#62626C]">Chọn một báo cáo để xem chi tiết.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
