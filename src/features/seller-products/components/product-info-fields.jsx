import { useId, useRef } from 'react';
import { useWatch } from 'react-hook-form';

import { Spinner } from '@/components/ui/spinner/spinner';
import { useCategories } from '@/features/seller-products/api/get-categories';
import { useConditions } from '@/features/seller-products/api/get-conditions';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';

const inputClass =
  'h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20 disabled:bg-[#F7F7F5]';

const FieldError = ({ error }) =>
  error ? (
    <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
      {error.message}
    </p>
  ) : null;

const Required = () => <span className="text-[#ba1a1a]">*</span>;

/** Định dạng nhanh cho ô mô tả (lưu dạng văn bản, cú pháp markdown đơn giản). */
const FORMAT_ACTIONS = [
  { key: 'bold', icon: 'format_bold', label: 'In đậm', wrap: ['**', '**'] },
  { key: 'italic', icon: 'format_italic', label: 'In nghiêng', wrap: ['_', '_'] },
  { key: 'list', icon: 'format_list_bulleted', label: 'Danh sách', prefix: '- ' },
  { key: 'link', icon: 'link', label: 'Chèn liên kết', wrap: ['[', '](https://)'] },
];

/**
 * Khối "Thông tin chi tiết sản phẩm" (SEL-02 / SEL-04): tên, danh mục, tình trạng, thương hiệu,
 * năm sản xuất, xuất xứ, mô tả chi tiết.
 */
export const ProductInfoFields = ({ register, control, setValue, errors }) => {
  const nameId = useId();
  const categoryId = useId();
  const brandId = useId();
  const yearId = useId();
  const originId = useId();
  const descriptionId = useId();
  const descriptionRef = useRef(null);

  const categoriesQuery = useCategories();
  const conditionsQuery = useConditions();
  const categories = categoriesQuery.data || [];
  const conditions = conditionsQuery.data || [];
  const selectedCondition = useWatch({ control, name: 'condition' }) || '';
  const description = useWatch({ control, name: 'description' }) || '';

  const descriptionRegister = register('description');

  const applyFormat = (action) => {
    const el = descriptionRef.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const selected = value.slice(start, end);
    let next;
    let cursor;
    if (action.prefix) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      next = value.slice(0, lineStart) + action.prefix + value.slice(lineStart);
      cursor = end + action.prefix.length;
    } else {
      const [before, after] = action.wrap;
      const inner = selected || (action.key === 'link' ? 'văn bản' : 'nội dung');
      next = value.slice(0, start) + before + inner + after + value.slice(end);
      cursor = start + before.length + inner.length;
    }
    setValue('description', next, { shouldValidate: true, shouldDirty: true });
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <div className="space-y-6 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
      <h2 className="flex items-center gap-2 border-b border-[#E5E5E9] pb-4 text-base font-bold text-[#09080E]">
        <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
          info
        </span>
        <span>Thông tin chi tiết sản phẩm</span>
      </h2>

      <div className="space-y-1.5">
        <label htmlFor={nameId} className="block text-sm font-semibold text-[#09080E]">
          Tên sản phẩm <Required />
        </label>
        <input
          id={nameId}
          type="text"
          placeholder="Đồng hồ Patek Philippe Calatrava 5227R Rose Gold"
          className={inputClass}
          {...register('productName')}
        />
        <p className="text-xs text-[#62626C]">
          Nhập tên thương hiệu, dòng sản phẩm và phiên bản đặc trưng.
        </p>
        <FieldError error={errors.productName} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor={categoryId} className="block text-sm font-semibold text-[#09080E]">
          Danh mục sản phẩm <Required />
        </label>
        <select
          id={categoryId}
          disabled={categoriesQuery.isLoading}
          className={inputClass}
          {...register('categoryId')}
        >
          <option value="">
            {categoriesQuery.isLoading ? 'Đang tải danh mục...' : '-- Chọn danh mục --'}
          </option>
          {categories.map((c) => (
            <option key={c.categoryId} value={String(c.categoryId)}>
              {c.categoryName}
            </option>
          ))}
        </select>
        {categoriesQuery.isError && (
          <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
            Không thể tải danh mục: {getErrorMessage(categoriesQuery.error)}
          </p>
        )}
        <FieldError error={errors.categoryId} />
      </div>

      <fieldset className="space-y-2">
        <legend className="block text-sm font-semibold text-[#09080E]">
          Tình trạng sản phẩm <Required />
        </legend>
        {conditionsQuery.isLoading ? (
          <div className="flex items-center gap-2 py-2 text-xs text-[#62626C]">
            <Spinner size="sm" />
            <span>Đang tải danh sách tình trạng...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            {conditions.map((item) => {
              const selected = selectedCondition === item.code;
              return (
                <label
                  key={item.code}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors',
                    selected
                      ? 'border-[#FE6807] bg-[#FFF1E8]/60'
                      : 'border-[#E5E5E9] bg-white hover:border-[#FE6807]/60',
                  )}
                >
                  <input
                    type="radio"
                    value={item.code}
                    className="mt-0.5 h-4 w-4 accent-[#FE6807]"
                    {...register('condition')}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#09080E]">{item.label}</span>
                    {item.description && (
                      <span className="block text-xs text-[#62626C]">{item.description}</span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        )}
        <FieldError error={errors.condition} />
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor={brandId} className="block text-sm font-semibold text-[#09080E]">
            Thương hiệu
          </label>
          <input
            id={brandId}
            type="text"
            placeholder="Patek Philippe"
            className={inputClass}
            {...register('brand')}
          />
          <FieldError error={errors.brand} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={yearId} className="block text-sm font-semibold text-[#09080E]">
            Năm sản xuất
          </label>
          <input
            id={yearId}
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="2022"
            className={inputClass}
            {...register('manufactureYear')}
          />
          <FieldError error={errors.manufactureYear} />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={originId} className="block text-sm font-semibold text-[#09080E]">
            Xuất xứ
          </label>
          <input
            id={originId}
            type="text"
            placeholder="Thụy Sĩ"
            className={inputClass}
            {...register('origin')}
          />
          <FieldError error={errors.origin} />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor={descriptionId} className="block text-sm font-semibold text-[#09080E]">
            Mô tả chi tiết <Required />
          </label>
          <span className="text-xs text-[#62626C]">{description.length}/3000</span>
        </div>
        <div className="overflow-hidden rounded-lg border border-[#E5E5E9] focus-within:border-[#FE6807] focus-within:ring-2 focus-within:ring-[#FE6807]/20">
          <div className="flex items-center gap-1 border-b border-[#E5E5E9] bg-[#F9F9F7] px-2 py-1.5">
            {FORMAT_ACTIONS.map((action) => (
              <button
                key={action.key}
                type="button"
                title={action.label}
                aria-label={action.label}
                onClick={() => applyFormat(action)}
                className="flex h-8 w-8 items-center justify-center rounded text-[#62626C] transition-colors hover:bg-white hover:text-[#09080E]"
              >
                <span aria-hidden="true" className="material-symbols-outlined text-[20px]">
                  {action.icon}
                </span>
              </button>
            ))}
          </div>
          <textarea
            id={descriptionId}
            rows={6}
            placeholder="Ghi rõ lịch sử sở hữu, phụ kiện đi kèm (hộp, sổ, thẻ bảo hành), tình trạng hoạt động và các chi tiết đặc biệt cần lưu ý cho người mua đấu giá..."
            className="block w-full resize-y border-0 bg-white p-3.5 text-sm leading-relaxed text-[#09080E] placeholder:text-[#9E9EA7] focus:outline-none"
            {...descriptionRegister}
            ref={(el) => {
              descriptionRegister.ref(el);
              descriptionRef.current = el;
            }}
          />
        </div>
        <FieldError error={errors.description} />
      </div>
    </div>
  );
};
