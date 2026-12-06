import { useState } from 'react';

import { Spinner } from '@/components/ui/spinner/spinner';
import { useNotificationsList } from '@/features/notifications/api/get-notifications';
import { useMarkAllNotificationsRead } from '@/features/notifications/api/mark-all-notifications-read';
import { useMarkNotificationRead } from '@/features/notifications/api/mark-notification-read';
import {
  formatRelativeTime,
  getNotificationTypeMeta,
  isTodayInVietnam,
  NOTIFICATION_TYPES,
} from '@/features/notifications/utils/notification-meta';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

const PAGE_SIZE = 10;

const NotificationCard = ({ item, onMarkRead, isMarking }) => {
  const meta = getNotificationTypeMeta(item.notificationType);
  const isUnread = !item.isRead;

  const handleClick = () => {
    if (isUnread && !isMarking) {
      onMarkRead(item.notificationId);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'group relative w-full rounded-xl border p-4 text-left transition-all sm:p-5',
        isUnread
          ? cn(
              'bg-[#FFFBF7] shadow-[0_1px_2px_rgba(9,8,14,0.05)] hover:-translate-y-px hover:bg-[#FFF6EE] hover:shadow-[0_4px_12px_rgba(9,8,14,0.07)]',
              meta.cardAccentClass,
            )
          : 'border-[#E5E5E9] bg-white hover:border-[#D4D4D8] hover:bg-[#FAFAFA]',
      )}
    >
      {isUnread && (
        <span
          aria-label="Chưa đọc"
          className={cn(
            'absolute left-3 top-6 h-2.5 w-2.5 rounded-full shadow-[0_0_6px_rgba(254,104,7,0.65)]',
            meta.dotClass,
          )}
        />
      )}

      <div className={cn('flex items-start gap-3.5 sm:gap-4', isUnread && 'pl-4')}>
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
            meta.iconClass,
          )}
        >
          <span
            aria-hidden="true"
            className={cn('material-symbols-outlined text-[22px]', isUnread && 'filled-symbol')}
          >
            {meta.icon}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider',
                meta.badgeClass,
              )}
            >
              {meta.label}
            </span>
            {isUnread && (
              <span className="inline-flex items-center rounded-full bg-[#FE6807]/15 px-2 py-0.5 text-[11px] font-semibold text-[#AD4300]">
                Chưa đọc
              </span>
            )}
          </div>

          <p
            className={cn(
              'text-sm leading-relaxed',
              isUnread ? 'font-semibold text-[#09080E]' : 'font-normal text-[#62626C]',
            )}
          >
            {item.content}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
            <span
              title={formatDateTime(item.createdAt)}
              className="inline-flex items-center gap-1 font-medium"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'material-symbols-outlined text-[14px]',
                  isUnread ? 'text-[#FE6807]' : 'text-[#9E9EA7]',
                )}
              >
                schedule
              </span>
              {formatRelativeTime(item.createdAt)}
            </span>
            {!isUnread && (
              <>
                <span aria-hidden="true">•</span>
                <span>Đã đọc</span>
              </>
            )}
          </div>
        </div>
      </div>
    </button>
  );
};

export const NotificationCenter = () => {
  const [statusTab, setStatusTab] = useState('all');
  const [selectedType, setSelectedType] = useState('');
  const [page, setPage] = useState(0);

  const filters = {
    isRead: statusTab === 'unread' ? false : undefined,
    type: selectedType || undefined,
    page,
    size: PAGE_SIZE,
  };

  const notificationsQuery = useNotificationsList({ filters });
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const items = notificationsQuery.data?.items || [];
  const totalElements = notificationsQuery.data?.totalElements ?? 0;
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const todayItems = items.filter((item) => isTodayInVietnam(item.createdAt));
  const earlierItems = items.filter((item) => !isTodayInVietnam(item.createdAt));

  const hasActiveFilter = statusTab !== 'all' || Boolean(selectedType);

  const handleTabChange = (nextTab) => {
    setStatusTab(nextTab);
    setPage(0);
  };

  const handleTypeChange = (nextType) => {
    setSelectedType(nextType);
    setPage(0);
  };

  const handleResetFilters = () => {
    setStatusTab('all');
    setSelectedType('');
    setPage(0);
  };

  const startIndex = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
  const endIndex = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <div className="mx-auto w-full max-w-[1200px] py-2">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E5E9] pb-6 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Trung tâm thông báo
            </h1>
            {unreadCount > 0 ? (
              <span className="inline-flex items-center rounded-full border border-[#FE6807]/25 bg-[#FFF1E8] px-2.5 py-0.5 text-xs font-bold text-[#AD4300]">
                {unreadCount} tin chưa đọc
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-[#E5E5E9] bg-[#F4F4F2] px-2.5 py-0.5 text-xs font-semibold text-[#62626C]">
                Tất cả đã đọc
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[#62626C]">
            Theo dõi biến động phiên đấu giá, đơn hàng, kiểm duyệt và phản hồi hỗ trợ của bạn
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => markAllReadMutation.mutate()}
            disabled={unreadCount === 0 || markAllReadMutation.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#09080E] shadow-[0_1px_2px_rgba(9,8,14,0.04)] transition-all hover:border-[#D4D4D8] hover:bg-[#F7F7F5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">
              done_all
            </span>
            <span>Đánh dấu tất cả đã đọc</span>
          </button>

          <button
            type="button"
            onClick={() => notificationsQuery.refetch()}
            disabled={notificationsQuery.isFetching}
            title="Làm mới"
            aria-label="Làm mới danh sách thông báo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white text-[#62626C] transition-colors hover:bg-[#F7F7F5] hover:text-[#09080E] disabled:opacity-50"
          >
            <span
              aria-hidden="true"
              className={cn(
                'material-symbols-outlined text-[18px]',
                notificationsQuery.isFetching && 'animate-spin',
              )}
            >
              refresh
            </span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Type Pills */}
      <div className="mt-6 flex flex-col gap-4">
        <div
          role="tablist"
          aria-label="Trạng thái đọc thông báo"
          className="inline-flex w-fit items-center gap-1 rounded-xl border border-[#E5E5E9] bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusTab === 'all'}
            onClick={() => handleTabChange('all')}
            className={cn(
              'rounded-lg px-4 py-2 text-xs font-semibold transition-all',
              statusTab === 'all'
                ? 'bg-[#09080E] text-white shadow-xs'
                : 'text-[#62626C] hover:bg-[#F7F7F5] hover:text-[#09080E]',
            )}
          >
            Tất cả
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusTab === 'unread'}
            onClick={() => handleTabChange('unread')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-all',
              statusTab === 'unread'
                ? 'bg-[#09080E] text-white shadow-xs'
                : 'text-[#62626C] hover:bg-[#F7F7F5] hover:text-[#09080E]',
            )}
          >
            <span>Chưa đọc</span>
            {unreadCount > 0 && (
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.2 text-[11px] font-bold',
                  statusTab === 'unread'
                    ? 'bg-[#FE6807] text-[#09080E]'
                    : 'bg-[#FFF1E8] text-[#AD4300]',
                )}
              >
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* Type Filter Chips */}
        <div
          role="group"
          aria-label="Lọc theo loại thông báo"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={selectedType === ''}
            onClick={() => handleTypeChange('')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
              selectedType === ''
                ? 'border-[#09080E] bg-[#09080E] text-white shadow-xs'
                : 'border-[#E5E5E9] bg-white text-[#09080E] hover:border-[#D4D4D8] hover:bg-[#F7F7F5]',
            )}
          >
            Tất cả loại
          </button>

          {NOTIFICATION_TYPES.map((typeMeta) => {
            const isActive = selectedType === typeMeta.value;
            return (
              <button
                key={typeMeta.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleTypeChange(isActive ? '' : typeMeta.value)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all',
                  isActive
                    ? 'border-[#FE6807] bg-[#FFF1E8] text-[#AD4300] shadow-xs'
                    : 'border-[#E5E5E9] bg-white text-[#09080E] hover:border-[#D4D4D8] hover:bg-[#F7F7F5]',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('h-2 w-2 rounded-full', typeMeta.dotClass)}
                />
                <span>{typeMeta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification List */}
      <div className="mt-6">
        {notificationsQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white py-16">
            <Spinner size="lg" />
            <p className="text-sm text-[#62626C]">Đang tải thông báo...</p>
          </div>
        ) : notificationsQuery.isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center">
            <span aria-hidden="true" className="material-symbols-outlined text-4xl text-[#B91C1C]">
              error
            </span>
            <p className="text-sm font-semibold text-[#B91C1C]">
              Không thể tải danh sách thông báo. Vui lòng thử lại.
            </p>
            <button
              type="button"
              onClick={() => notificationsQuery.refetch()}
              className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#09080E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2f3039]"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-base">
                refresh
              </span>
              Thử lại
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4F4F2] text-[#62626C]">
              <span aria-hidden="true" className="material-symbols-outlined text-3xl">
                notifications_off
              </span>
            </div>
            <h2 className="text-base font-bold text-[#09080E]">
              {hasActiveFilter ? 'Không có thông báo phù hợp' : 'Bạn chưa có thông báo nào'}
            </h2>
            <p className="max-w-md text-xs leading-relaxed text-[#62626C]">
              {hasActiveFilter
                ? 'Thử thay đổi bộ lọc trạng thái hoặc loại thông báo để xem các tin khác.'
                : 'Khi có biến động về phiên đấu giá, thanh toán hoặc kiểm duyệt, thông báo sẽ xuất hiện tại đây.'}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-2 inline-flex h-9 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-xs font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {todayItems.length > 0 && (
              <section aria-label="Thông báo hôm nay" className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
                    Hôm nay
                  </h2>
                  <div className="h-px flex-1 bg-[#E5E5E9]" />
                </div>
                {todayItems.map((item) => (
                  <NotificationCard
                    key={item.notificationId}
                    item={item}
                    onMarkRead={(id) => markReadMutation.mutate(id)}
                    isMarking={markReadMutation.isPending}
                  />
                ))}
              </section>
            )}

            {earlierItems.length > 0 && (
              <section aria-label="Thông báo trước đó" className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
                    Trước đó
                  </h2>
                  <div className="h-px flex-1 bg-[#E5E5E9]" />
                </div>
                {earlierItems.map((item) => (
                  <NotificationCard
                    key={item.notificationId}
                    item={item}
                    onMarkRead={(id) => markReadMutation.mutate(id)}
                    isMarking={markReadMutation.isPending}
                  />
                ))}
              </section>
            )}
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {totalElements > 0 && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#E5E5E9] pt-4 md:flex-row">
          <div className="text-xs text-[#62626C]">
            Hiển thị{' '}
            <span className="font-bold text-[#09080E]">
              {startIndex} - {endIndex}
            </span>{' '}
            trong tổng số <span className="font-bold text-[#09080E]">{totalElements}</span> thông
            báo
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(0, prev - 1))}
              disabled={page <= 0}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-medium text-[#09080E] transition-all hover:border-[#D4D4D8] hover:bg-[#F7F7F5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                chevron_left
              </span>
              <span>Trước</span>
            </button>

            <span className="px-3 text-xs font-semibold text-[#09080E]">
              Trang {page + 1} / {totalPages}
            </span>

            <button
              type="button"
              onClick={() => setPage((prev) => Math.min(totalPages - 1, prev + 1))}
              disabled={page >= totalPages - 1}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#E5E5E9] bg-white px-3 text-xs font-medium text-[#09080E] transition-all hover:border-[#D4D4D8] hover:bg-[#F7F7F5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Sau</span>
              <span aria-hidden="true" className="material-symbols-outlined text-[16px]">
                chevron_right
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
