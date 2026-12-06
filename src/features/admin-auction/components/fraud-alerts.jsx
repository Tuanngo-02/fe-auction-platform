import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import { useFraudAlert, useFraudAlerts } from '@/features/admin-auction/api/admin-auction';
import { BidTable } from '@/features/admin-auction/components/admin-auction-detail';
import {
  Card,
  InfoRow,
  PageHeader,
  Pager,
  QueryState,
  StatusBadge,
} from '@/features/admin-auction/components/admin-ui';
import { AUCTION_STATUS } from '@/features/admin-auction/utils/admin-auction-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const AlertDetail = ({ alertId }) => {
  const query = useFraudAlert(alertId);
  const f = query.data;
  return (
    <QueryState query={query}>
      {f && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-bold text-[#62626C]">#ALT-{f.alertId}</p>
            <p className="mt-1 font-semibold text-[#7F1D1D]">{f.abnormalBehavior}</p>
          </div>
          <InfoRow label="Phiên">
            <Link
              to={paths.adminPortal.auctionAuction.getHref(f.auctionId)}
              className="text-[#FE6807]"
            >
              #AUC-{f.auctionId}
            </Link>
          </InfoRow>
          <InfoRow label="Trạng thái phiên">
            <StatusBadge map={AUCTION_STATUS} value={f.auctionStatus} />
          </InfoRow>
          <InfoRow label="Phát hiện lúc">{formatDateTime(f.createdAt)}</InfoRow>
          <div>
            <p className="mb-2 text-sm font-semibold">Lượt đặt giá ±30 phút quanh cảnh báo</p>
            <BidTable bids={f.relatedBids} />
          </div>
          <Link
            to={paths.adminPortal.auctionLive.getHref(f.auctionId)}
            className="inline-flex h-10 items-center rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E]"
          >
            Mở giám sát phiên
          </Link>
        </div>
      )}
    </QueryState>
  );
};

export const FraudAlerts = () => {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const query = useFraudAlerts({ page, size: PAGE_SIZE });
  const items = query.data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Cảnh báo bất thường"
        description="Danh sách hành vi đặt giá bất thường do hệ thống phát hiện để quản trị viên đối chiếu."
      />
      <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-sm text-[#854D0E]">
        <span aria-hidden="true" className="material-symbols-outlined text-lg">
          info
        </span>
        Cảnh báo không phải là kết luận gian lận. Hãy đối chiếu lịch sử đặt giá trước khi tạm dừng
        hoặc hủy phiên.
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <QueryState query={query} empty={items.length === 0} emptyText="Chưa có cảnh báo nào.">
            <ul className="space-y-3">
              {items.map((f) => (
                <li key={f.alertId}>
                  <button
                    type="button"
                    onClick={() => setSelected(f.alertId)}
                    className={cn(
                      'w-full rounded-2xl border bg-white p-4 text-left shadow-xs transition',
                      selected === f.alertId
                        ? 'border-[#FE6807]'
                        : 'border-[#E5E5E9] hover:border-[#FE6807]/50',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#62626C]">
                        #ALT-{f.alertId} · Phiên #AUC-{f.auctionId}
                      </span>
                      <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-bold text-[#B91C1C]">
                        {f.status === 'OPEN' ? 'CHƯA XỬ LÝ' : f.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#09080E]">
                      {f.abnormalBehavior}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-[#62626C]">
                      {f.productInformation} · {formatDateTime(f.createdAt)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
            <Pager
              page={page}
              size={PAGE_SIZE}
              total={query.data?.totalElements ?? 0}
              onChange={setPage}
            />
          </QueryState>
        </div>
        <div className="lg:col-span-2">
          <Card title="Chi tiết cảnh báo">
            {selected ? (
              <AlertDetail alertId={selected} />
            ) : (
              <p className="text-sm text-[#62626C]">Chọn một cảnh báo để xem dữ liệu đối chiếu.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
