import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useDeleteSellerProductImage } from '@/features/seller-products/api/delete-seller-product-image';
import { useCategories } from '@/features/seller-products/api/get-categories';
import { useConditions } from '@/features/seller-products/api/get-conditions';
import { useSellerProduct } from '@/features/seller-products/api/get-seller-product';
import { useUpdateSellerProduct } from '@/features/seller-products/api/update-seller-product';
import { uploadProductImage } from '@/features/seller-products/api/upload-product-image';
import { AiImageVerificationList } from '@/features/seller-products/components/ai-image-verification-list';
import { ApprovalStatusBadge } from '@/features/seller-products/components/product-status-badge';
import { AutoAuctionFields } from '@/features/seller-products/components/auto-auction-fields';
import { ProductInfoFields } from '@/features/seller-products/components/product-info-fields';
import {
  autoAuctionToFormValues,
  editSellerProductSchema,
  toProductPayload,
} from '@/features/seller-products/components/product-schemas';
import {
  parseAiUploadError,
  safeCreatePreviewUrl,
  safeRevokePreviewUrl,
} from '@/features/seller-products/utils/ai-image-upload';
import { getErrorMessage } from '@/lib/api-client';
import { useNotifications } from '@/stores/notifications';
import { cn } from '@/utils/cn';

const MAX_IMAGES = 10;

const ProductEditFormContent = ({ product }) => {
  const navigate = useNavigate();
  const fileInputId = useId();

  const [newImages, setNewImages] = useState([]);
  const [rejectedAiImages, setRejectedAiImages] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [imageCountError, setImageCountError] = useState('');
  const [imageToDelete, setImageToDelete] = useState(null);

  const existingImages = Array.isArray(product.images) ? product.images : [];
  const totalImages = existingImages.length + newImages.length;

  const updateMutation = useUpdateSellerProduct({
    mutationConfig: {
      onSuccess: () => {
        navigate(paths.sellerPortal.productDetail.getHref(product.productId), { replace: true });
      },
    },
  });

  const deleteImageMutation = useDeleteSellerProductImage({
    mutationConfig: {
      onSuccess: () => {
        setImageToDelete(null);
      },
    },
  });

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editSellerProductSchema),
    defaultValues: {
      productName: product.productName || product.productInformation || '',
      categoryId:
        product.categoryId !== null && product.categoryId !== undefined
          ? String(product.categoryId)
          : '',
      condition: product.condition || '',
      brand: product.brand || '',
      manufactureYear: product.manufactureYear || '',
      origin: product.origin || '',
      description: product.description || '',
      ...autoAuctionToFormValues(product.autoAuction),
    },
  });

  const handleUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const remainingSlots = MAX_IMAGES - totalImages;
    if (remainingSlots <= 0) {
      setUploadError(`Tổng số ảnh tối đa là ${MAX_IMAGES} ảnh.`);
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploadError('');
    setImageCountError('');
    setIsUploading(true);

    const uploaded = [];
    const newRejectedAi = [];
    const failedMessages = [];

    for (const file of filesToUpload) {
      try {
        const result = await uploadProductImage(file);
        if (result?.fileUrl) {
          uploaded.push({
            fileUrl: result.fileUrl,
            fileName: result.fileName || file.name,
            aiProbability: result.aiProbability ?? null,
            aiLabel: result.aiLabel ?? null,
            needsReview: Boolean(result.needsReview),
          });
        }
      } catch (error) {
        const parsed = parseAiUploadError(error, getErrorMessage);
        if (parsed.isAiRejected) {
          newRejectedAi.push({
            id: `${file.name}-${Date.now()}-${Math.random()}`,
            fileName: file.name,
            aiPercent: parsed.aiPercent,
            previewUrl: safeCreatePreviewUrl(file),
          });
        } else {
          failedMessages.push(`${file.name}: ${parsed.message}`);
        }
      }
    }

    if (uploaded.length > 0) {
      setNewImages((prev) => [...prev, ...uploaded]);
    }

    if (newRejectedAi.length > 0) {
      setRejectedAiImages((prev) => [...prev, ...newRejectedAi]);
    }

    if (failedMessages.length > 0) {
      setUploadError(`Một số ảnh không tải lên được: ${failedMessages.join('. ')}`);
      useNotifications.getState().addNotification({
        type: 'error',
        title: 'Không thể tải ảnh',
        message: failedMessages.join('. '),
      });
    } else if (newRejectedAi.length > 0) {
      useNotifications.getState().addNotification({
        type: 'warning',
        title: 'Đã kiểm tra xong ảnh tải lên',
        message:
          uploaded.length > 0
            ? `Đã tải ${uploaded.length} ảnh thật lên; phát hiện ${newRejectedAi.length} ảnh nghi ngờ AI.`
            : `Phát hiện ${newRejectedAi.length} ảnh nghi ngờ do AI tạo (chưa lưu lên máy chủ).`,
      });
    } else if (uploaded.length > 0) {
      useNotifications.getState().addNotification({
        type: 'success',
        title: 'Đã tải ảnh lên',
        message: `Đã tải ${uploaded.length} ảnh thật lên thành công.`,
      });
    }

    setIsUploading(false);
  };

  const handleRemoveNewImage = (indexToRemove) => {
    setNewImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleConfirmDeleteExistingImage = () => {
    if (!imageToDelete?.imageId) return;
    deleteImageMutation.mutate({
      productId: product.productId,
      imageId: imageToDelete.imageId,
    });
  };

  const onSubmit = (values) => {
    if (totalImages < 1) {
      setImageCountError('Sản phẩm cần có ít nhất 1 hình ảnh.');
      return;
    }
    setImageCountError('');
    updateMutation.mutate({
      productId: product.productId,
      ...toProductPayload(values),
      imageUrls: newImages.map((img) => img.fileUrl),
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb & Header */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="mb-1 flex items-center gap-1.5 text-xs text-[#62626C]"
        >
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="transition-colors hover:text-[#FE6807]"
          >
            Sản phẩm của tôi
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-xs">
            chevron_right
          </span>
          <Link
            to={paths.sellerPortal.productDetail.getHref(product.productId)}
            className="transition-colors hover:text-[#FE6807]"
          >
            #PRD-{product.productId}
          </Link>
          <span aria-hidden="true" className="material-symbols-outlined text-xs">
            chevron_right
          </span>
          <span className="font-semibold text-[#09080E]">Chỉnh sửa</span>
        </nav>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
              Chỉnh sửa sản phẩm #PRD-{product.productId}
            </h1>
            <p className="mt-1 text-sm text-[#62626C]">
              Cập nhật thông tin sản phẩm và quản lý hình ảnh trước khi gửi kiểm duyệt
            </p>
          </div>
          <ApprovalStatusBadge status={product.approvalStatus} />
        </div>
      </div>

      {/* Banner lưu ý & lý do kiểm duyệt trước đó */}
      <div className="flex items-start gap-3 rounded-xl border border-[#854D0E]/30 bg-[#FFFBEB] p-4 text-[#854D0E]">
        <span aria-hidden="true" className="material-symbols-outlined mt-0.5 shrink-0 text-xl">
          info
        </span>
        <div className="text-sm">
          <p className="font-bold">
            Lưu ý: Sản phẩm chỉ được phép chỉnh sửa khi chưa gắn vào phiên đấu giá.
          </p>
          {product.latestModeration?.reason && (
            <p className="mt-1 text-xs leading-relaxed text-[#78350F]">
              Phản hồi kiểm duyệt gần nhất: {product.latestModeration.reason}
            </p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cột trái: Thông tin sản phẩm + phiên tự động */}
          <div className="space-y-6 lg:col-span-7">
            <ProductInfoFields
              register={register}
              control={control}
              setValue={setValue}
              errors={errors}
            />
            <AutoAuctionFields register={register} control={control} errors={errors} />
          </div>

          {/* Cột phải: Quản lý ảnh */}
          <div className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-2xs lg:col-span-5">
            <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
                <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                  photo_camera
                </span>
                <span>Quản lý hình ảnh</span>
              </h2>
              <span className="text-xs font-semibold text-[#62626C]">
                {totalImages}/{MAX_IMAGES} ảnh
              </span>
            </div>

            <p className="text-xs text-[#62626C]">
              Bạn có thể xóa ảnh cũ cần thay thế và tải thêm ảnh mới. Khi lưu, chỉ các ảnh mới tải
              lên sẽ được bổ sung vào sản phẩm.
            </p>

            {/* Existing + New Images Grid */}
            <div className="grid grid-cols-2 gap-3">
              {existingImages.map((image) => (
                <div
                  key={image.imageId}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-lg border-2 bg-[#F4F4F2]',
                    image.isAiGenerated ? 'border-[#B91C1C]' : 'border-[#E5E5E9]',
                  )}
                >
                  <img
                    src={image.imageUrl}
                    alt={`Ảnh hiện có #${image.imageId}`}
                    className="h-full w-full object-cover"
                  />
                  {image.isAiGenerated && (
                    <div className="absolute inset-x-0 bottom-0 bg-[#991B1B]/90 px-2 py-1 text-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-white">
                        Nghi ngờ AI - Nên thay
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    aria-label={`Xóa ảnh hiện có #${image.imageId}`}
                    onClick={() => setImageToDelete(image)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-xs transition-colors hover:bg-[#991B1B]"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-sm">
                      delete
                    </span>
                  </button>
                </div>
              ))}

              {newImages.map((image, index) => (
                <div
                  key={`${image.fileUrl}-${index}`}
                  className="relative aspect-square overflow-hidden rounded-lg border-2 border-[#166534] bg-[#F4F4F2]"
                >
                  <img
                    src={image.fileUrl}
                    alt={image.fileName || `Ảnh mới ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-[#166534]/90 px-2 py-1 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white">
                      Ảnh mới tải
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Bỏ ảnh mới ${index + 1}`}
                    onClick={() => handleRemoveNewImage(index)}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#09080E]/75 text-white shadow-xs transition-colors hover:bg-[#ba1a1a]"
                  >
                    <span aria-hidden="true" className="material-symbols-outlined text-sm">
                      close
                    </span>
                  </button>
                </div>
              ))}

              {/* Upload New Image Slot */}
              {totalImages < MAX_IMAGES && (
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
                      'flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#D4D4D8] bg-[#F9F9F7] p-4 text-center transition-colors hover:border-[#FE6807] hover:bg-[#FFF1E8]/30',
                      isUploading && 'pointer-events-none opacity-60',
                    )}
                  >
                    {isUploading ? (
                      <>
                        <Spinner size="sm" />
                        <span className="mt-2 text-xs font-semibold text-[#09080E]">
                          Đang tải...
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          aria-hidden="true"
                          className="material-symbols-outlined mb-1.5 text-3xl text-[#FE6807]"
                        >
                          cloud_upload
                        </span>
                        <span className="text-xs font-semibold text-[#09080E]">
                          Tải ảnh mới lên
                        </span>
                        <span className="mt-0.5 text-[11px] text-[#62626C]">JPG, PNG, WEBP</span>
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
              )}
            </div>

            {uploadError && (
              <p
                role="alert"
                className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#93000a]"
              >
                {uploadError}
              </p>
            )}

            {imageCountError && (
              <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                {imageCountError}
              </p>
            )}

            {(newImages.length > 0 || rejectedAiImages.length > 0) && (
              <AiImageVerificationList
                realImages={newImages}
                rejectedAiImages={rejectedAiImages}
                onRemoveRealImage={(idx) =>
                  setNewImages((prev) => prev.filter((_, i) => i !== idx))
                }
                onRemoveRejectedImage={(idToRemove) =>
                  setRejectedAiImages((prev) => {
                    const target = prev.find((item) => item.id === idToRemove);
                    if (target?.previewUrl) {
                      safeRevokePreviewUrl(target.previewUrl);
                    }
                    return prev.filter((item) => item.id !== idToRemove);
                  })
                }
              />
            )}
          </div>
        </div>

        {updateMutation.isError && (
          <p
            role="alert"
            className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#93000a]"
          >
            {getErrorMessage(updateMutation.error)}
          </p>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-4 shadow-2xs">
          <Link
            to={paths.sellerPortal.productDetail.getHref(product.productId)}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-5 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Hủy bỏ
          </Link>
          <Button type="submit" isLoading={updateMutation.isPending} disabled={isUploading}>
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              save
            </span>
            <span>Lưu thay đổi</span>
          </Button>
        </div>
      </form>

      {/* Confirm Delete Existing Image */}
      <ConfirmDialog
        isOpen={Boolean(imageToDelete)}
        onClose={() => {
          deleteImageMutation.reset();
          setImageToDelete(null);
        }}
        onConfirm={handleConfirmDeleteExistingImage}
        title="Xác nhận xóa hình ảnh"
        description="Bạn có chắc chắn muốn xóa hình ảnh này khỏi sản phẩm? Hành động này không thể hoàn tác."
        confirmText="Xóa hình ảnh"
        cancelText="Hủy bỏ"
        variant="danger"
        icon="delete"
        isLoading={deleteImageMutation.isPending}
      >
        {imageToDelete && (
          <div className="flex justify-center">
            <img
              src={imageToDelete.imageUrl}
              alt="Ảnh sắp xóa"
              className="max-h-48 rounded-lg border border-[#E5E5E9] object-contain"
            />
          </div>
        )}
        {deleteImageMutation.isError && (
          <p
            role="alert"
            className="rounded-lg border border-[#B91C1C]/30 bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#93000a]"
          >
            {getErrorMessage(deleteImageMutation.error)}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
};

export const ProductEditForm = ({ productId }) => {
  const productQuery = useSellerProduct({ productId });
  const categoriesQuery = useCategories();
  const conditionsQuery = useConditions();

  if (productQuery.isLoading || categoriesQuery.isLoading || conditionsQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <Spinner size="lg" />
        <p className="text-sm text-[#62626C]">Đang tải dữ liệu sản phẩm...</p>
      </div>
    );
  }

  if (productQuery.isError || !productQuery.data) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-xl rounded-xl border border-[#E5E5E9] bg-white p-8 text-center shadow-2xs"
      >
        <h1 className="text-lg font-bold text-[#09080E]">Không thể tải thông tin sản phẩm</h1>
        <p className="mt-1.5 text-sm text-[#62626C]">
          {productQuery.isError
            ? getErrorMessage(productQuery.error)
            : 'Sản phẩm không tồn tại hoặc bạn không có quyền truy cập.'}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] hover:bg-[#F7F7F5]"
          >
            Về danh sách sản phẩm
          </Link>
        </div>
      </div>
    );
  }

  const product = productQuery.data;

  if (product.canEdit === false) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-[#E5E5E9] bg-white p-8 text-center shadow-2xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#854D0E]/30 bg-[#FFFBEB] text-[#854D0E]">
          <span aria-hidden="true" className="material-symbols-outlined text-3xl">
            lock
          </span>
        </div>
        <h1 className="text-xl font-bold text-[#09080E]">Không thể chỉnh sửa sản phẩm này</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#62626C]">
          {product.linkedAuctionId
            ? `Sản phẩm #PRD-${product.productId} đã được gắn vào phiên đấu giá #${product.linkedAuctionId} nên không thể chỉnh sửa.`
            : `Sản phẩm #PRD-${product.productId} đang ở trạng thái không cho phép chỉnh sửa.`}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={paths.sellerPortal.productDetail.getHref(product.productId)}
            className="inline-flex h-10 items-center rounded-lg bg-[#FE6807] px-4 text-sm font-bold text-[#09080E] transition-colors hover:bg-[#e05600]"
          >
            Xem chi tiết sản phẩm
          </Link>
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-10 items-center rounded-lg border border-[#E5E5E9] bg-white px-4 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Về danh sách sản phẩm
          </Link>
        </div>
      </div>
    );
  }

  return <ProductEditFormContent key={product.productId} product={product} />;
};
