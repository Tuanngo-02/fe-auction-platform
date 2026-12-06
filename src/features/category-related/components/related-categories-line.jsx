import { useRelatedCategories } from '@/features/category-related/api/get-related-categories';

/**
 * Dòng "Người quan tâm {danh mục} cũng xem: Máy ảnh, Trang sức" ở trang danh mục.
 * Ẩn khi đang tải, lỗi hoặc chưa có danh mục liên quan. `onSelect(categoryId)` khi bấm một danh mục.
 */
export const RelatedCategoriesLine = ({ categoryId, onSelect }) => {
  const query = useRelatedCategories({ categoryId });
  const data = query.data;

  if (!categoryId || query.isLoading || query.isError || !data || data.related.length === 0) {
    return null;
  }

  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-slate-600">
      <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-[#FE6807]">
        group
      </span>
      <span>Người quan tâm {data.categoryName} cũng xem:</span>
      {data.related.map((c, i) => (
        <span key={c.categoryId}>
          <button
            type="button"
            onClick={() => onSelect?.(String(c.categoryId))}
            className="font-semibold text-[#09080E] underline-offset-2 hover:text-[#FE6807] hover:underline"
          >
            {c.categoryName}
          </button>
          {i < data.related.length - 1 ? ',' : ''}
        </span>
      ))}
    </p>
  );
};
