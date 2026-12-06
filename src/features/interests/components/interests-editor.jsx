import { Button } from '@/components/ui/button/button';
import { useNotifications } from '@/stores/notifications';

import { useSaveInterests } from '@/features/interests/api/interests';
import { InterestsPicker } from '@/features/interests/components/interests-picker';

/** Mục "Sở thích" trong trang hồ sơ: sửa lại danh mục / từ khóa đã chọn (cùng PUT /users/me/interests). */
export const InterestsEditor = ({ interests }) => {
  const { addNotification } = useNotifications();
  const save = useSaveInterests({
    onSuccess: () =>
      addNotification({
        type: 'success',
        title: 'Đã lưu sở thích',
        message: 'Mục "Dành cho bạn" ở trang chủ sẽ gợi ý theo sở thích mới.',
      }),
  });
  const done = interests?.status === 'DONE';

  return (
    <div className="rounded-xl border border-[#E5E5E9] bg-white p-6">
      <p className="mb-5 text-sm text-slate-600">
        {done
          ? 'Sở thích giúp gợi ý phiên đấu giá khi bạn chưa có nhiều hoạt động.'
          : 'Bạn chưa chọn sở thích. Chọn 1–5 danh mục để nhận gợi ý phù hợp hơn.'}
      </p>
      <InterestsPicker
        key={(interests?.categoryIds || []).join(',') + (interests?.keywords || '')}
        initialValue={done ? interests : undefined}
        renderActions={({ value, valid }) => (
          <div className="flex justify-end border-t border-[#E5E5E9] pt-5">
            <Button
              disabled={!valid || save.isPending}
              isLoading={save.isPending}
              onClick={() => save.mutate(value)}
            >
              Lưu sở thích
            </Button>
          </div>
        )}
      />
    </div>
  );
};
