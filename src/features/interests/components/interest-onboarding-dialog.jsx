import { useId, useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { useUser } from '@/lib/auth';

import {
  useInterestCategories,
  useSaveInterests,
  useSkipInterests,
} from '@/features/interests/api/interests';
import { InterestsPicker } from '@/features/interests/components/interests-picker';

const isAdmin = (roles = []) => roles.some((r) => typeof r === 'string' && r.endsWith('_ADMIN'));

/**
 * Hộp thoại "Bạn quan tâm gì?" sau lần đăng nhập đầu tiên (needsInterestOnboarding = true).
 * Lưu → PUT /users/me/interests; Bỏ qua → POST /users/me/interests/skip (không hỏi lại).
 * Chỉ hiện khi đã tải được danh mục: nếu hệ thống chưa có danh mục (hoặc API lỗi) người dùng chỉ còn
 * nút "Bỏ qua" và sẽ bị đánh dấu SKIPPED vĩnh viễn, nên để lần đăng nhập sau hỏi lại.
 */
export const InterestOnboardingDialog = () => {
  const user = useUser();
  const titleId = useId();
  const [closed, setClosed] = useState(false);
  const save = useSaveInterests({ onSuccess: () => setClosed(true) });
  const skip = useSkipInterests({ onSuccess: () => setClosed(true) });

  const u = user.data;
  const shouldAsk = Boolean(u?.needsInterestOnboarding) && !isAdmin(u?.roles);
  const categories = useInterestCategories({ enabled: shouldAsk });
  const hasCategories = categories.isSuccess && categories.data.length > 0;

  if (closed || !shouldAsk || !hasCategories) {
    return null;
  }
  const busy = save.isPending || skip.isPending;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080E]/50 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-[#E5E5E9] bg-white shadow-2xl">
        <div className="flex items-center gap-4 border-b border-[#E5E5E9] p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#FE6807]/30 bg-[#FFF1E8] text-[#FE6807]">
            <span aria-hidden="true" className="material-symbols-outlined">
              interests
            </span>
          </div>
          <div>
            <h2 id={titleId} className="text-xl font-bold text-[#09080E]">
              Bạn quan tâm gì?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chọn 1–5 danh mục để chúng tôi gợi ý những phiên đấu giá phù hợp với bạn.
            </p>
          </div>
        </div>
        <div className="overflow-y-auto p-6">
          <InterestsPicker
            renderActions={({ value, valid }) => (
              <div className="flex flex-col-reverse gap-3 border-t border-[#E5E5E9] pt-5 sm:flex-row sm:justify-end">
                <Button variant="outline" disabled={busy} onClick={() => skip.mutate()}>
                  Bỏ qua
                </Button>
                <Button
                  disabled={!valid || busy}
                  isLoading={save.isPending}
                  onClick={() => save.mutate(value)}
                >
                  Lưu
                </Button>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
};
