import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import {
  getNotifications,
  useNotificationsList,
} from '@/features/notifications/api/get-notifications';
import { useUnreadCount } from '@/features/notifications/api/get-unread-count';
import { useMarkAllNotificationsRead } from '@/features/notifications/api/mark-all-notifications-read';
import { useMarkNotificationRead } from '@/features/notifications/api/mark-notification-read';
import {
  formatRelativeTime,
  getNotificationTypeMeta,
} from '@/features/notifications/utils/notification-meta';
import { useNotifications } from '@/stores/notifications';
import { cn } from '@/utils/cn';

const DROPDOWN_FILTERS = { page: 0, size: 5 };

export const NotificationBell = ({ viewAllHref = paths.app.notifications.getHref() }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const prevUnreadCountRef = useRef(null);
  const queryClient = useQueryClient();

  const unreadCountQuery = useUnreadCount();
  const latestNotificationsQuery = useNotificationsList({
    filters: DROPDOWN_FILTERS,
    queryConfig: { enabled: isOpen },
  });
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  const unreadCount = unreadCountQuery.data ?? 0;
  const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);
  const latestItems = latestNotificationsQuery.data?.items || [];

  // Đóng dropdown khi click ra ngoài hoặc nhấn phím Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Hiển thị toast khi số thông báo chưa đọc tăng so với lần trước
  useEffect(() => {
    if (unreadCountQuery.data === undefined) {
      return undefined;
    }

    const currentCount = unreadCountQuery.data;
    const prevCount = prevUnreadCountRef.current;
    prevUnreadCountRef.current = currentCount;

    if (prevCount === null || currentCount <= prevCount) {
      return undefined;
    }

    let active = true;
    queryClient.invalidateQueries({ queryKey: ['notifications', 'list'] });

    getNotifications({ page: 0, size: 1 })
      .then((res) => {
        if (!active) return;
        const latest = res.items?.[0];
        const meta = getNotificationTypeMeta(latest?.notificationType);
        useNotifications.getState().addNotification({
          type: meta.toastType,
          title: latest ? meta.label : 'Thông báo mới',
          message: latest?.content || 'Bạn vừa nhận được thông báo mới.',
        });
      })
      .catch(() => {
        if (!active) return;
        useNotifications.getState().addNotification({
          type: 'info',
          title: 'Thông báo mới',
          message: 'Bạn vừa nhận được thông báo mới.',
        });
      });

    return () => {
      active = false;
    };
  }, [unreadCountQuery.data, queryClient]);

  const handleItemClick = (item) => {
    if (!item.isRead && !markReadMutation.isPending) {
      markReadMutation.mutate(item.notificationId);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Thông báo"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-all',
          isOpen
            ? 'border-[#FE6807] bg-[#1C1A24] text-[#FE6807] shadow-[0_0_12px_rgba(254,104,7,0.3)]'
            : 'border-white/15 bg-white/5 text-white/85 hover:border-[#FE6807] hover:bg-white/10 hover:text-[#FE6807]',
        )}
      >
        <span
          aria-hidden="true"
          className={cn('material-symbols-outlined text-[21px]', isOpen && 'filled-symbol')}
        >
          notifications
        </span>

        {unreadCount > 0 && (
          <span
            data-testid="notification-badge"
            className="absolute -right-1.5 -top-1.5 flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full border-2 border-[#2f3039] bg-[#FE6807] px-1 text-[10px] font-extrabold leading-none text-[#09080E] shadow-sm"
          >
            {badgeText}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          aria-label="Danh sách thông báo mới nhất"
          className="absolute right-0 top-[calc(100%+10px)] z-50 flex w-[380px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-[#E5E5E9] bg-white text-[#09080E] shadow-[0_12px_36px_rgba(9,8,14,0.18)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E5E5E9] bg-white px-4 py-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-[#09080E]">Thông báo</h2>
              {unreadCount > 0 && (
                <span className="rounded-full border border-[#FE6807]/30 bg-[#FFF1E8] px-2 py-0.5 text-[11px] font-bold text-[#AD4300]">
                  {unreadCount} mới
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => markAllReadMutation.mutate()}
              disabled={unreadCount === 0 || markAllReadMutation.isPending}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#AD4300] transition-colors hover:text-[#09080E] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true" className="material-symbols-outlined text-[15px]">
                done_all
              </span>
              <span>Đánh dấu tất cả đã đọc</span>
            </button>
          </div>

          {/* Body */}
          <div className="max-h-[380px] divide-y divide-[#F0F0F2] overflow-y-auto">
            {latestNotificationsQuery.isLoading ? (
              <div className="flex items-center justify-center gap-2 py-10">
                <Spinner size="sm" />
                <span className="text-xs text-[#62626C]">Đang tải...</span>
              </div>
            ) : latestNotificationsQuery.isError ? (
              <div className="px-4 py-8 text-center text-xs text-[#B91C1C]">
                Không thể tải thông báo.
              </div>
            ) : latestItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-3xl text-[#9E9EA7]"
                >
                  notifications_none
                </span>
                <p className="text-xs text-[#62626C]">Chưa có thông báo nào.</p>
              </div>
            ) : (
              latestItems.map((item) => {
                const meta = getNotificationTypeMeta(item.notificationType);
                const isUnread = !item.isRead;

                return (
                  <button
                    key={item.notificationId}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={cn(
                      'relative flex w-full items-start gap-3 p-3.5 text-left transition-colors',
                      isUnread
                        ? 'bg-[#FFFBF7] pl-6 hover:bg-[#FFF5EC]'
                        : 'bg-white pl-4 hover:bg-[#FAFAF9]',
                    )}
                  >
                    {isUnread && (
                      <span
                        aria-label="Chưa đọc"
                        className={cn(
                          'absolute left-2.5 top-5 h-2 w-2 rounded-full',
                          meta.dotClass,
                        )}
                      />
                    )}

                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                        meta.iconClass,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'material-symbols-outlined text-[18px]',
                          isUnread && 'filled-symbol',
                        )}
                      >
                        {meta.icon}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[11px] font-bold uppercase tracking-wider text-[#AD4300]">
                          {meta.label}
                        </span>
                        <span className="shrink-0 text-[11px] text-[#9E9EA7]">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p
                        className={cn(
                          'mt-1 line-clamp-2 text-xs leading-relaxed',
                          isUnread ? 'font-semibold text-[#09080E]' : 'text-[#62626C]',
                        )}
                      >
                        {item.content}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-[#E5E5E9] bg-[#F7F7F5] p-2.5 text-center">
            <Link
              to={viewAllHref}
              onClick={() => setIsOpen(false)}
              className="group inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#09080E] transition-colors hover:bg-[#FFF1E8] hover:text-[#AD4300]"
            >
              <span>Xem tất cả</span>
              <span
                aria-hidden="true"
                className="material-symbols-outlined text-[15px] transition-transform group-hover:translate-x-0.5"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
};
