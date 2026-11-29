import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useCreateSellerProduct } from '@/features/seller-products/api/create-seller-product';
import { useCategories } from '@/features/seller-products/api/get-categories';
import { useConditions } from '@/features/seller-products/api/get-conditions';
import { uploadProductImage } from '@/features/seller-products/api/upload-product-image';
import { createSellerProductSchema } from '@/features/seller-products/components/product-schemas';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';

const MAX_IMAGES = 10;

export const ProductCreateForm = () => {
  const navigate = useNavigate();
  const infoId = useId();
  const categoryIdField = useId();
  const fileInputId = useId();

  const [uploadedImages, setUploadedImages] = useState([]);
  const uploadedImagesRef = useRef([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const categoriesQuery = useCategories();
  const conditionsQuery = useConditions();
  const createMutation = useCreateSellerProduct({
    mutationConfig: {
      onSuccess: (created) => {
        if (created?.productId) {
          navigate(paths.sellerPortal.productDetail.getHref(created.productId), { replace: true });
        } else {
          navigate(paths.sellerPortal.products.getHref(), { replace: true });
        }
      },
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createSellerProductSchema),
    defaultValues: {
      productInformation: '',
      categoryId: '',
      condition: '',
      imageUrls: [],
    },
  });

  const productInfoValue = useWatch({ control, name: 'productInformation' }) || '';
  const selectedCondition = useWatch({ control, name: 'condition' }) || '';

  const categories = categoriesQuery.data || [];
  const conditions = conditionsQuery.data || [];

  const handleUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const remainingSlots = MAX_IMAGES - uploadedImagesRef.current.length;
    if (remainingSlots <= 0) {
      setUploadError(`Bạn chỉ có thể tải tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploadError('');
    setIsUploading(true);

    const newImages = [];
    const failedMessages = [];

    for (const file of filesToUpload) {
      try {
        const result = await uploadProductImage(file);
        if (result?.fileUrl) {
          newImages.push({
            fileUrl: result.fileUrl,
            fileName: result.fileName || file.name,
          });
        }
      } catch (error) {
        failedMessages.push(`${file.name}: ${getErrorMessage(error)}`);
      }
    }

    if (newImages.length > 0) {
      const nextImages = [...uploadedImagesRef.current, ...newImages];
      uploadedImagesRef.current = nextImages;
      setUploadedImages(nextImages);
      setValue(
        'imageUrls',
        nextImages.map((img) => img.fileUrl),
        { shouldValidate: true },
      );
    }

    if (failedMessages.length > 0) {
      setUploadError(`Một số ảnh không tải lên được: ${failedMessages.join('. ')}`);
    }

    setIsUploading(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    const nextImages = uploadedImagesRef.current.filter((_, idx) => idx !== indexToRemove);
    uploadedImagesRef.current = nextImages;
    setUploadedImages(nextImages);
    setValue(
      'imageUrls',
      nextImages.map((img) => img.fileUrl),
      { shouldValidate: true },
    );
  };

  const onSubmit = (values) => {
    createMutation.mutate({
      productInformation: values.productInformation,
      categoryId: Number(values.categoryId),
      condition: values.condition,
      imageUrls: values.imageUrls,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-1 flex items-center gap-2 text-xs text-[#62626C]"
        >
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="transition-colors hover:text-[#FE6807]"
          >
            Sản phẩm của tôi
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#09080E]">Đăng tải sản phẩm mới</span>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">Đăng tải sản phẩm mới</h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Điền đầy đủ thông tin chi tiết và tải ảnh chụp thực tế để gửi kiểm duyệt sản phẩm
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Cột trái: Thông tin sản phẩm */}
          <div className="space-y-6 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs lg:col-span-7">
            <h2 className="flex items-center gap-2 border-b border-[#E5E5E9] pb-4 text-base font-bold text-[#09080E]">
              <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                info
              </span>
              <span>Thông tin chi tiết sản phẩm</span>
            </h2>

            {/* Thông tin sản phẩm */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor={infoId} className="block text-sm font-semibold text-[#09080E]">
                  Thông tin sản phẩm <span className="text-[#ba1a1a]">*</span>
                </label>
                <span className="text-xs text-[#62626C]">{productInfoValue.length}/2000 ký tự</span>
              </div>
              <textarea
                id={infoId}
                rows={6}
                placeholder="Nhập tên sản phẩm, thương hiệu, xuất xứ, phụ kiện đi kèm và mô tả chi tiết tình trạng..."
                className="w-full rounded-lg border border-[#E5E5E9] bg-white p-3.5 text-sm leading-relaxed text-[#09080E] placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20"
                {...register('productInformation')}
              />
              <p className="text-xs text-[#62626C]">
                Tối thiểu 5 ký tự, tối đa 2000 ký tự. Ghi rõ tên sản phẩm và các chi tiết cần lưu ý.
              </p>
              {errors.productInformation && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.productInformation.message}
                </p>
              )}
            </div>

            {/* Danh mục sản phẩm */}
            <div className="space-y-1.5">
              <label
                htmlFor={categoryIdField}
                className="block text-sm font-semibold text-[#09080E]"
              >
                Danh mục sản phẩm <span className="text-[#ba1a1a]">*</span>
              </label>
              <select
                id={categoryIdField}
                disabled={categoriesQuery.isLoading}
                className="h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20 disabled:bg-[#F7F7F5]"
                {...register('categoryId')}
              >
                <option value="">
                  {categoriesQuery.isLoading ? 'Đang tải danh mục...' : '-- Chọn danh mục --'}
                </option>
                {categories.map((category) => (
                  <option key={category.categoryId} value={String(category.categoryId)}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
              {categoriesQuery.isError && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  Không thể tải danh mục: {getErrorMessage(categoriesQuery.error)}
                </p>
              )}
              {errors.categoryId && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            {/* Tình trạng sản phẩm */}
            <fieldset className="space-y-2">
              <legend className="block text-sm font-semibold text-[#09080E]">
                Tình trạng sản phẩm <span className="text-[#ba1a1a]">*</span>
              </legend>

              {conditionsQuery.isLoading ? (
                <div className="flex items-center gap-2 py-2 text-xs text-[#62626C]">
                  <Spinner size="sm" />
                  <span>Đang tải danh sách tình trạng...</span>
                </div>
              ) : conditionsQuery.isError ? (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  Không thể tải danh sách tình trạng: {getErrorMessage(conditionsQuery.error)}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  {conditions.map((item) => {
                    const isSelected = selectedCondition === item.code;
                    return (
                      <label
                        key={item.code}
                        className={cn(
                          'flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors',
                          isSelected
                            ? 'border-[#FE6807] bg-[#FFF1E8]/50'
                            : 'border-[#E5E5E9] bg-white hover:border-[#FE6807]/60',
                        )}
                      >
                        <input
                          type="radio"
                          value={item.code}
                          className="h-4 w-4 accent-[#FE6807]"
                          {...register('condition')}
                        />
                        <span className="text-sm font-medium text-[#09080E]">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              )}

              {errors.condition && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.condition.message}
                </p>
              )}
            </fieldset>
          </div>

          {/* Cột phải: Tải ảnh sản phẩm */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs">
              <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
                  <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                    photo_camera
                  </span>
                  <span>
                    Hình ảnh thực tế <span className="text-[#ba1a1a]">*</span>
                  </span>
                </h2>
                <span className="text-xs font-medium text-[#62626C]">
                  {uploadedImages.length}/{MAX_IMAGES} ảnh
                </span>
              </div>

              {/* Upload Zone */}
              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (!isUploading) {
                    handleUploadFiles(event.dataTransfer.files);
                  }
                }}
              >
                <label
                  htmlFor={fileInputId}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D4D4D8] bg-[#F9F9F7] p-6 text-center transition-colors hover:border-[#FE6807] hover:bg-[#FFF1E8]/30',
                    isUploading && 'pointer-events-none opacity-60',
                  )}
                >
                  {isUploading ? (
                    <>
                      <Spinner size="md" />
                      <p className="mt-2 text-sm font-semibold text-[#09080E]">
                        Đang tải ảnh lên...
                      </p>
                    </>
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined mb-2 text-4xl text-[#FE6807]"
                      >
                        cloud_upload
                      </span>
                      <p className="text-sm font-semibold text-[#09080E]">
                        Tải ảnh lên hoặc kéo thả vào đây
                      </p>
                      <p className="mt-1 text-xs text-[#62626C]">
                        Hỗ trợ JPG, PNG, WEBP. Tối thiểu 1 ảnh, tối đa {MAX_IMAGES} ảnh.
                      </p>
                    </>
                  )}
                </label>
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isUploading}
                  className="sr-only"
                  onChange={(event) => {
                    const selectedFiles = Array.from(event.target.files || []);
                    event.target.value = '';
                    handleUploadFiles(selectedFiles);
                  }}
                />
              </div>

              {uploadError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#93000a]"
                >
                  {uploadError}
                </p>
              )}

              {errors.imageUrls && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {errors.imageUrls.message}
                </p>
              )}

              {/* Preview Grid */}
              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {uploadedImages.map((image, index) => (
                    <div
                      key={`${image.fileUrl}-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-lg border border-[#E5E5E9] bg-[#F7F7F5]"
                    >
                      <img
                        src={image.fileUrl}
                        alt={image.fileName || `Ảnh sản phẩm ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {index === 0 && (
                        <span className="absolute left-2 top-2 rounded bg-[#FE6807] px-2 py-0.5 text-[10px] font-bold text-[#09080E] shadow-xs">
                          Ảnh bìa
                        </span>
                      )}
                      <button
                        type="button"
                        aria-label={`Xóa ảnh ${index + 1}`}
                        onClick={() => handleRemoveImage(index)}
                        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#09080E]/75 text-white transition-colors hover:bg-[#ba1a1a]"
                      >
                        <span aria-hidden="true" className="material-symbols-outlined text-sm">
                          delete
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lưu ý kiểm duyệt AI */}
            <div className="rounded-xl border border-[#854D0E]/30 bg-[#FFFBEB] p-5 text-[#854D0E]">
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="material-symbols-outlined shrink-0 text-2xl">
                  smart_toy
                </span>
                <div>
                  <h3 className="text-sm font-bold">Kiểm duyệt ảnh tự động bằng AI</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#854D0E]/90">
                    Sau khi đăng tải, hệ thống AI sẽ kiểm tra hình ảnh để phát hiện ảnh giả mạo hoặc
                    ảnh tạo sinh trước khi chuyển cho ban kiểm duyệt phê duyệt.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {createMutation.isError && (
          <p
            role="alert"
            className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#93000a]"
          >
            {getErrorMessage(createMutation.error)}
          </p>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-4 shadow-2xs">
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-5 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Hủy bỏ
          </Link>
          <Button
            type="submit"
            isLoading={createMutation.isPending}
            disabled={isUploading}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              publish
            </span>
            <span>Đăng tải sản phẩm</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
