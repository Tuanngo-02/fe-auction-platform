import { useState } from 'react';
import { Link } from 'react-router';

import { paths } from '@/config/paths';
import {
  useAdminCategories,
  useModerationProducts,
} from '@/features/admin-auction/api/admin-auction';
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
import {
  AI_STATUS,
  PRODUCT_STATUS,
  PRODUCT_TABS,
} from '@/features/admin-auction/utils/admin-auction-meta';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

export const ProductModerationList = ({ initialStatus = 'PENDING' }) => {
  const [status, setStatus] = useState(initialStatus);
  const [aiCheckStatus, setAiCheckStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const categories = useAdminCategories();
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(0);

  const query = useModerationProducts({
    approvalStatus: status,
    aiCheckStatus,
    categoryId,
    keyword,
    page,
    size: PAGE_SIZE,
  });
  const items = query.data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Kiểm duyệt sản phẩm"
        description="Xem xét sản phẩm người bán gửi lên, kết quả kiểm tra ảnh AI và đưa ra quyết định."
        actions={
          <Link
            to={paths.adminPortal.moderationHistory.getHref()}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              history
            </span>
            Lịch sử kiểm duyệt
          </Link>
        }
      />

      <Tabs
        tabs={PRODUCT_TABS}
        value={status}
        onChange={(v) => {
          setStatus(v);
          setPage(0);
        }}
      />

      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setKeyword(keywordInput.trim());
          setPage(0);
        }}
      >
        <input
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          placeholder="Tìm theo thông tin sản phẩm…"
          aria-label="Từ khóa"
          className="h-10 min-w-[260px] flex-1 rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm focus:border-[#FE6807] focus:outline-none"
        />
        <select
          aria-label="Danh mục"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm"
        >
          <option value="">Tất cả danh mục</option>
          {(categories.data || []).map((c) => (
            <option key={c.categoryId} value={c.categoryId}>
              {c.categoryName}
            </option>
          ))}
        </select>
        <select
          aria-label="Kết quả AI"
          value={aiCheckStatus}
          onChange={(e) => {
            setAiCheckStatus(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm"
        >
          <option value="">Tất cả kết quả AI</option>
          <option value="PASSED">Ảnh đạt chuẩn</option>
          <option value="FAILED">Nghi ảnh AI</option>
          <option value="PENDING">Chưa kiểm tra</option>
        </select>
        <button
          type="submit"
          className="h-10 rounded-lg bg-[#09080E] px-4 text-sm font-semibold text-white"
        >
          Tìm kiếm
        </button>
      </form>

      <QueryState
        query={query}
        empty={items.length === 0}
        emptyText="Không có sản phẩm nào ở trạng thái này."
      >
        <TableShell
          headers={[
            'Sản phẩm',
            'Người bán',
            'Danh mục',
            'Kiểm tra AI',
            'Trạng thái',
            'Ngày gửi',
            '',
          ]}
        >
          {items.map((p) => (
            <tr key={p.productId} className="hover:bg-[#FAFAF8]">
              <Td>
                <div className="flex items-center gap-3">
                  <Thumb src={p.thumbnailUrl} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#62626C]">#PRD-{p.productId}</p>
                    <p className="line-clamp-2 max-w-[320px] font-semibold text-[#09080E]">
                      {p.productName || p.productInformation}
                    </p>
                  </div>
                </div>
              </Td>
              <Td>{p.sellerName || '—'}</Td>
              <Td>{p.categoryName || '—'}</Td>
              <Td>
                <StatusBadge map={AI_STATUS} value={p.aiCheckStatus} />
              </Td>
              <Td>
                <StatusBadge map={PRODUCT_STATUS} value={p.approvalStatus} />
              </Td>
              <Td className="whitespace-nowrap text-[#62626C]">{formatDateTime(p.createdAt)}</Td>
              <Td>
                <Link
                  to={paths.adminPortal.auctionProduct.getHref(p.productId)}
                  className="inline-flex h-9 items-center rounded-lg bg-[#FE6807] px-3 text-xs font-bold text-[#09080E]"
                >
                  {p.approvalStatus === 'PENDING' ? 'Xét duyệt' : 'Xem'}
                </Link>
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
