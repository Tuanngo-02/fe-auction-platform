import { useState } from 'react';

import { Spinner } from '@/components/ui/spinner/spinner';
import { cn } from '@/utils/cn';

import {
  MAX_INTEREST_CATEGORIES,
  MAX_INTEREST_KEYWORDS,
  useInterestCategories,
} from '@/features/interests/api/interests';

/**
 * Chọn 1–5 danh mục dạng thẻ + ô từ khóa (không bắt buộc).
 * `renderActions({ value, valid })` vẽ các nút ở chân (Lưu / Bỏ qua ...).
 */
export const InterestsPicker = ({ initialValue, renderActions }) => {
  const categories = useInterestCategories();
  const [selected, setSelected] = useState(() => (initialValue?.categoryIds || []).map(Number));
  const [keywords, setKeywords] = useState(initialValue?.keywords || '');

  const toggle = (id) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_INTEREST_CATEGORIES) return prev;
      return [...prev, id];
    });
  };

  const list = categories.data || [];
  const full = selected.length >= MAX_INTEREST_CATEGORIES;
  const valid = selected.length >= 1 && keywords.length <= MAX_INTEREST_KEYWORDS;

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-[#09080E]">Danh mục quan tâm</span>
          <span className={cn('text-xs', full ? 'font-semibold text-[#FE6807]' : 'text-slate-500')}>
            Đã chọn {selected.length}/{MAX_INTEREST_CATEGORIES}
          </span>
        </div>
        {categories.isLoading ? (
          <div className="flex h-24 items-center justify-center">
            <Spinner />
          </div>
        ) : categories.isError ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-lg border border-[#ffdad6] bg-[#fff8f7] px-4 py-5 text-center text-sm text-[#93000a]"
          >
            <span>Không tải được danh sách danh mục.</span>
            <button
              type="button"
              onClick={() => categories.refetch()}
              className="font-semibold text-[#FE6807] hover:underline"
            >
              Thử lại
            </button>
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#E5E5E9] px-4 py-5 text-center text-sm text-slate-500">
            Hệ thống chưa có danh mục nào để chọn. Vui lòng quay lại sau.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Danh mục">
            {list.map((c) => {
              const id = Number(c.categoryId);
              const active = selected.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  disabled={!active && full}
                  onClick={() => toggle(id)}
                  className={cn(
                    'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-semibold transition-colors',
                    active
                      ? 'border-[#FE6807] bg-[#FFF1E8] text-[#09080E]'
                      : 'border-[#E5E5E9] bg-white text-slate-700 hover:border-[#FE6807]',
                    !active && full && 'cursor-not-allowed opacity-50 hover:border-[#E5E5E9]',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'material-symbols-outlined text-[18px]',
                      active ? 'text-[#FE6807]' : 'text-slate-400',
                    )}
                  >
                    {active ? 'check_circle' : 'add_circle'}
                  </span>
                  <span className="truncate">{c.categoryName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="interest-keywords"
          className="mb-2 block text-sm font-semibold text-[#09080E]"
        >
          Bạn đang tìm gì cụ thể?{' '}
          <span className="font-normal text-slate-500">(không bắt buộc)</span>
        </label>
        <input
          id="interest-keywords"
          type="text"
          value={keywords}
          maxLength={MAX_INTEREST_KEYWORDS}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="đồng hồ cơ cổ, gốm Bát Tràng..."
          className="w-full rounded-lg border border-[#E5E5E9] px-3 py-2.5 text-sm outline-none focus:border-[#FE6807] focus:ring-2 focus:ring-[#FE6807]/20"
        />
      </div>

      {renderActions?.({ value: { categoryIds: selected, keywords }, valid })}
    </div>
  );
};
