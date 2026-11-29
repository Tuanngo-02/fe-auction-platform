import { useState } from 'react';
import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useCategories } from '@/features/seller-products/api/get-categories';
import { useConditions } from '@/features/seller-products/api/get-conditions';
import { useSellerProductDetails } from '@/features/seller-products/api/get-seller-product';
import { useSellerProducts } from '@/features/seller-products/api/get-seller-products';
import { DeleteProductDialog } from '@/features/seller-products/components/delete-product-dialog';
import {
  AiCheckBadge,
  ApprovalStatusBadge,
  AuctionStatusBadge,
} from '@/features/seller-products/components/product-status-badge';
import {
  APPROVAL_STATUS_OPTIONS,
  getConditionLabel,
} from '@/features/seller-products/components/product-status';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const getVisiblePages = (currentPage, totalPages) => {
  const maxVisible = 5;
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }
  const start = Math.max(0, Math.min(currentPage - 2, totalPages - maxVisible));
  return Array.from({ length: maxVisible }, (_, index) => start + index);
};

export const SellerProductList = () => {
  const [keywordInput, setKeywordInput] = useState('');
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');
  const [page, setPage] = useState(0);
  const [productToDelete, setProductToDelete] = useState(null);

  const categoriesQuery = useCategories();
  const conditionsQuery = useConditions();
  const productsQuery = useSellerProducts({
    filters: {
      keyword,
      categoryId,
      approvalStatus,
      page,
      size: PAGE_SIZE,
    },
  });

  const categories = categoriesQuery.data || [];
  const conditions = conditionsQuery.data || [];
  const data = productsQuery.data || { items: [], totalElements: 0, page: 0, size: PAGE_SIZE };
  const items = data.items;
  const editableCandidateIds = items
    .filter((item) => {
      if (typeof item.canEdit === 'boolean') return false;
      const normalizedApprovalStatus = String(item.approvalStatus || '').toUpperCase();
      return normalizedApprovalStatus !== 'APPROVED';
    })
    .map((item) => item.productId);
  const productDetailQueries = useSellerProductDetails(editableCandidateIds);
  const detailCanEditById = new Map(
    editableCandidateIds.map((productId, index) => [
      String(productId),
      productDetailQueries[index]?.data?.canEdit,
    ]),
  );
  const totalElements = data.totalElements;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));
  const hasActiveFilters = Boolean(keyword || categoryId || approvalStatus);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setKeyword(keywordInput.trim());
    setPage(0);
  };

  const handleResetFilters = () => {
    setKeywordInput('');
    setKeyword('');
    setCategoryId('');
    setApprovalStatus('');
    setPage(0);
  };

  const startIndex = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const endIndex = Math.min(totalElements, (page + 1) * PAGE_SIZE);
  const visiblePages = getVisiblePages(page, totalPages);

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
            Danh sách sản phẩm của tôi
          </h1>
          <p className="mt-1 text-sm text-[#62626C]">
            Quản lý toàn bộ sản phẩm đăng tải và theo dõi trạng thái kiểm duyệt
          </p>
        </div>
        <Link
          to={paths.sellerPortal.productNew.getHref()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#FE6807] px-5 text-sm font-bold text-[#09080E] shadow-xs transition-colors hover:bg-[#e05600]"
        >
          <span aria-hidden="true" className="material-symbols-outlined text-xl">
            add
          </span>
          <span>Đăng tải sản phẩm</span>
        </Link>
      </section>

      {/* Filter Toolbar */}
      <section className="rounded-xl border border-[#E5E5E9] bg-white p-4 shadow-2xs">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <span
              aria-hidden="true"
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#62626C]"
            >
              search
            </span>
            <input
              type="text"
              aria-label="Tìm kiếm sản phẩm"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="Tìm theo tên hoặc thông tin sản phẩm..."
              className="h-10 w-full rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] pl-9 pr-3 text-sm text-[#09080E] placeholder:text-[#62626C] transition-colors focus:border-[#FE6807] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:shrink-0">
            <select
              aria-label="Lọc theo danh mục"
              value={categoryId}
              onChange={(event) => {
                setCategoryId(event.target.value);
                setPage(0);
              }}
              className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm font-medium text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((category) => (
                <option key={category.categoryId} value={String(category.categoryId)}>
                  {category.categoryName}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo trạng thái duyệt"
              value={approvalStatus}
              onChange={(event) => {
                setApprovalStatus(event.target.value);
                setPage(0);
              }}
              className="h-10 rounded-lg border border-[#E5E5E9] bg-white px-3 text-sm font-medium text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
            >
              <option value="">Tất cả trạng thái duyệt</option>
              {APPROVAL_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" variant="dark" size="sm" className="h-10 px-4">
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                filter_list
              </span>
              <span>Tìm kiếm</span>
            </Button>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="h-10 px-3.5"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-base">
                  refresh
                </span>
                <span>Đặt lại</span>
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Main List Section */}
      <section className="overflow-hidden rounded-xl border border-[#E5E5E9] bg-white shadow-2xs">
        {productsQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16">
            <Spinner size="lg" />
            <p className="text-sm text-[#62626C]">Đang tải danh sách sản phẩm...</p>
          </div>
        ) : productsQuery.isError ? (
          <div role="alert" className="flex flex-col items-center justify-center gap-3 px-6 py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#B91C1C]">
              <span aria-hidden="true" className="material-symbols-outlined text-2xl">
                error_outline
              </span>
            </div>
            <p className="text-sm font-semibold text-[#09080E]">Không thể tải danh sách sản phẩm</p>
            <p className="text-center text-xs text-[#62626C]">
              {getErrorMessage(productsQuery.error)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => productsQuery.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                inventory_2
              </span>
            </div>
            <h2 className="text-base font-bold text-[#09080E]">
              {hasActiveFilters ? 'Không tìm thấy sản phẩm phù hợp' : 'Chưa có sản phẩm nào'}
            </h2>
            <p className="max-w-md text-sm text-[#62626C]">
              {hasActiveFilters
                ? 'Hãy thử thay đổi từ khóa hoặc đặt lại bộ lọc để xem các sản phẩm khác.'
                : 'Bắt đầu đăng tải sản phẩm đầu tiên của bạn để gửi kiểm duyệt và tạo phiên đấu giá.'}
            </p>
            {hasActiveFilters ? (
              <Button type="button" variant="outline" size="sm" onClick={handleResetFilters}>
                Xóa bộ lọc
              </Button>
            ) : (
              <Link
                to={paths.sellerPortal.productNew.getHref()}
                className="mt-1 inline-flex h-10 items-center gap-2 rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-lg">
                  add
                </span>
                <span>Đăng tải sản phẩm</span>
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-11 border-b border-[#E5E5E9] bg-[#F9F9F7] text-[11px] font-bold uppercase tracking-wider text-[#62626C]">
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3">Danh mục &amp; Tình trạng</th>
                    <th className="px-4 py-3">Kiểm tra AI</th>
                    <th className="px-4 py-3">Trạng thái duyệt</th>
                    <th className="px-4 py-3">Trạng thái phiên</th>
                    <th className="px-4 py-3">Ngày tạo</th>
                    <th className="px-5 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F2] text-sm">
                  {items.map((item) => {
                    const normalizedApprovalStatus = String(
                      item.approvalStatus || '',
                    ).toUpperCase();
                    const detailCanEdit = detailCanEditById.get(String(item.productId));
                    const canEditItem =
                      typeof item.canEdit === 'boolean'
                        ? item.canEdit
                        : normalizedApprovalStatus !== 'APPROVED' && detailCanEdit === true;
                    return (
                      <tr key={item.productId} className="transition-colors hover:bg-[#FAFAF9]">
                        <td className="max-w-[360px] px-4 py-3.5">
                          <div className="flex items-center gap-3.5">
                            {item.thumbnailUrl ? (
                              <img
                                src={item.thumbnailUrl}
                                alt={item.productName || item.productInformation}
                                className="h-14 w-14 shrink-0 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]">
                                <span
                                  aria-hidden="true"
                                  className="material-symbols-outlined text-2xl"
                                >
                                  image
                                </span>
                              </div>
                            )}
                            <div className="min-w-0">
                              <Link
                                to={paths.sellerPortal.productDetail.getHref(item.productId)}
                                className="line-clamp-2 font-semibold text-[#09080E] transition-colors hover:text-[#FE6807]"
                              >
                                {item.productName || item.productInformation}
                              </Link>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
                                <span className="font-mono font-semibold">
                                  #PRD-{item.productId}
                                </span>
                                {typeof item.imageCount === 'number' && (
                                  <>
                                    <span>•</span>
                                    <span>{item.imageCount} ảnh</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex flex-col">
                            <span className="font-medium text-[#09080E]">
                              {item.categoryName || '—'}
                            </span>
                            <span className="mt-0.5 text-xs text-[#62626C]">
                              {getConditionLabel(item.condition, conditions)}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <AiCheckBadge status={item.aiCheckStatus} />
                        </td>

                        <td className="px-4 py-3.5">
                          <ApprovalStatusBadge status={item.approvalStatus} />
                        </td>

                        <td className="px-4 py-3.5">
                          {item.auctionStatus ? (
                            <Link
                              to={paths.sellerPortal.auctionDetail.getHref(item.auctionId)}
                              title={`Xem phiên #AUC-${item.auctionId}`}
                              className="inline-flex flex-col items-start gap-1"
                            >
                              <AuctionStatusBadge status={item.auctionStatus} />
                              <span className="font-mono text-[11px] font-semibold text-[#62626C] hover:text-[#FE6807]">
                                #AUC-{item.auctionId}
                              </span>
                            </Link>
                          ) : (
                            <span className="text-xs text-[#62626C]">Chưa gắn phiên</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[#62626C]">
                          {formatDateTime(item.createdAt)}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={paths.sellerPortal.productDetail.getHref(item.productId)}
                              className="inline-flex items-center rounded-md border border-[#E5E5E9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2]"
                            >
                              Xem
                            </Link>
                            {canEditItem && (
                              <Link
                                to={paths.sellerPortal.productEdit.getHref(item.productId)}
                                className="inline-flex items-center rounded-md border border-[#E5E5E9] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2]"
                              >
                                Sửa
                              </Link>
                            )}
                            <button
                              type="button"
                              aria-label={`Xóa sản phẩm #PRD-${item.productId}`}
                              title="Xóa sản phẩm"
                              onClick={() => setProductToDelete(item)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#FCA5A5]/60 bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-[#FEE2E2]"
                            >
                              <span
                                aria-hidden="true"
                                className="material-symbols-outlined text-sm"
                              >
                                delete
                              </span>
                              <span>Xóa</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5E9] bg-white px-4 py-3.5 sm:flex-row">
              <p className="text-xs text-[#62626C]">
                Hiển thị{' '}
                <span className="font-semibold text-[#09080E]">
                  {startIndex}–{endIndex}
                </span>{' '}
                trong tổng số <span className="font-semibold text-[#09080E]">{totalElements}</span>{' '}
                sản phẩm
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={page === 0 || productsQuery.isFetching}
                  onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E5E9] bg-white px-3 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    chevron_left
                  </span>
                  <span>Trước</span>
                </button>

                {visiblePages.map((pageIndex) => (
                  <button
                    key={pageIndex}
                    type="button"
                    aria-current={pageIndex === page ? 'page' : undefined}
                    onClick={() => setPage(pageIndex)}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold transition-colors',
                      pageIndex === page
                        ? 'bg-[#FE6807] text-[#09080E]'
                        : 'border border-[#E5E5E9] bg-white text-[#09080E] hover:bg-[#F4F4F2]',
                    )}
                  >
                    {pageIndex + 1}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={page + 1 >= totalPages || productsQuery.isFetching}
                  onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[#E5E5E9] bg-white px-3 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F4F4F2] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>Sau</span>
                  <span aria-hidden="true" className="material-symbols-outlined text-sm">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* SEL-05 Delete Product Confirmation Dialog */}
      <DeleteProductDialog
        product={productToDelete}
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        onDeleted={() => {
          if (items.length === 1 && page > 0) {
            setPage((prev) => prev - 1);
          }
        }}
      />
    </div>
  );
};
