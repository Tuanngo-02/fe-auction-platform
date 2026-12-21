import { useState } from 'react';

import { Button } from '@/components/ui/button/button';
import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import {
  useCreateCategory,
  useDeleteCategory,
  useManagedCategories,
  useUpdateCategory,
} from '@/features/admin-auction/api/admin-auction';
import { PageHeader, QueryState, Td } from '@/features/admin-auction/components/admin-ui';
import { getErrorMessage } from '@/lib/api-client';

const MIN_LENGTH = 2;
const MAX_LENGTH = 150;

const normalize = (value) => value.replace(/\s+/g, ' ').trim();

/**
 * Hộp thoại thêm / đổi tên danh mục. Mount lại mỗi lần mở (key) để reset form.
 * Lỗi từ BE (trùng tên, sai độ dài) hiển thị ngay trong hộp thoại.
 */
const CategoryFormDialog = ({ category, onClose }) => {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.categoryName ?? '');
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const mutation = isEdit ? updateMutation : createMutation;

  const value = normalize(name);
  const lengthValid = value.length >= MIN_LENGTH && value.length <= MAX_LENGTH;
  const unchanged = isEdit && value === category.categoryName;
  const serverError = mutation.isError ? getErrorMessage(mutation.error) : null;

  const submit = () => {
    if (!lengthValid || unchanged) return;
    const payload = isEdit
      ? { categoryId: category.categoryId, categoryName: value }
      : { categoryName: value };
    mutation.mutate(payload, { onSuccess: onClose });
  };

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      title={isEdit ? 'Đổi tên danh mục' : 'Thêm danh mục'}
      description={
        isEdit
          ? 'Tên mới hiển thị ngay cho người bán và người mua. Phần gợi ý sản phẩm sẽ tự cập nhật theo tên mới.'
          : 'Danh mục mới sẽ xuất hiện trong form đăng sản phẩm của người bán.'
      }
      confirmText={isEdit ? 'Lưu' : 'Thêm'}
      variant="primary"
      icon={isEdit ? 'edit' : 'add'}
      isLoading={mutation.isPending}
      confirmDisabled={!lengthValid || unchanged}
      onConfirm={submit}
    >
      <form
        className="space-y-1.5 text-left"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label htmlFor="category-name" className="block text-sm font-semibold text-[#09080E]">
          Tên danh mục <span className="text-[#ba1a1a]">*</span>
        </label>
        <input
          id="category-name"
          autoFocus
          value={name}
          maxLength={MAX_LENGTH}
          onChange={(e) => {
            setName(e.target.value);
            if (mutation.isError) mutation.reset();
          }}
          placeholder="Ví dụ: Đồ gỗ cổ"
          className="h-11 w-full rounded-lg border border-[#E5E5E9] px-3.5 text-sm focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
        />
        <div className="flex justify-between gap-3 text-xs">
          <span className="text-[#ba1a1a]">
            {serverError ||
              (value.length > 0 && value.length < MIN_LENGTH
                ? `Tối thiểu ${MIN_LENGTH} ký tự`
                : '')}
          </span>
          <span className="text-[#62626C]">
            {value.length}/{MAX_LENGTH}
          </span>
        </div>
      </form>
    </ConfirmDialog>
  );
};

const DeleteCategoryDialog = ({ category, onClose }) => {
  const mutation = useDeleteCategory();
  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      title="Xóa danh mục"
      description={`Xóa danh mục "${category.categoryName}"? Danh mục cũng được bỏ khỏi sở thích của người dùng đã chọn nó. Thao tác này không hoàn tác được.`}
      confirmText="Xóa"
      variant="danger"
      icon="delete"
      isLoading={mutation.isPending}
      onConfirm={() => mutation.mutate({ categoryId: category.categoryId }, { onSuccess: onClose })}
    />
  );
};

export const CategoryManagement = () => {
  const query = useManagedCategories();
  const categories = query.data ?? [];
  // { type: 'create' | 'edit' | 'delete', category?, key }
  const [dialog, setDialog] = useState(null);
  const open = (type, category) => setDialog({ type, category, key: Date.now() });
  const close = () => setDialog(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Danh mục sản phẩm"
        description="Thêm, đổi tên hoặc xóa danh mục. Chỉ xóa được danh mục chưa có sản phẩm nào."
        actions={
          <Button size="sm" className="whitespace-nowrap" onClick={() => open('create')}>
            <span aria-hidden="true" className="material-symbols-outlined text-base">
              add
            </span>
            Thêm danh mục
          </Button>
        }
      />

      <QueryState query={query} empty={categories.length === 0} emptyText="Chưa có danh mục nào.">
        {/* Bảng riêng (không dùng TableShell min-w 860px) để cột thao tác luôn nằm trong khung */}
        <div className="overflow-x-auto rounded-2xl border border-[#E5E5E9] bg-white shadow-xs">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr>
                {['Mã', 'Tên danh mục', 'Số sản phẩm', ''].map((h) => (
                  <th
                    key={h || 'actions'}
                    className="bg-[#F7F7F5] px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#62626C]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => {
                const inUse = c.productCount > 0;
                return (
                  <tr key={c.categoryId} className="hover:bg-[#FAFAF9]">
                    <Td className="w-20 font-mono text-xs text-[#62626C]">#{c.categoryId}</Td>
                    <Td className="font-semibold text-[#09080E]">{c.categoryName}</Td>
                    <Td className="w-32">{c.productCount}</Td>
                    <Td className="w-44 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => open('edit', c)}>
                          Đổi tên
                        </Button>
                        {/* span giữ tooltip: nút bị vô hiệu có pointer-events-none */}
                        <span
                          title={inUse ? 'Danh mục đang có sản phẩm, không thể xóa' : undefined}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={inUse}
                            onClick={() => open('delete', c)}
                            className="text-[#ba1a1a] disabled:opacity-40"
                          >
                            Xóa
                          </Button>
                        </span>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </QueryState>

      {dialog?.type === 'create' && <CategoryFormDialog key={dialog.key} onClose={close} />}
      {dialog?.type === 'edit' && (
        <CategoryFormDialog key={dialog.key} category={dialog.category} onClose={close} />
      )}
      {dialog?.type === 'delete' && (
        <DeleteCategoryDialog key={dialog.key} category={dialog.category} onClose={close} />
      )}
    </div>
  );
};
