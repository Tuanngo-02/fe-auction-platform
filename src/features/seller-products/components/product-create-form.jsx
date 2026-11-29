import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { useCreateSellerProduct } from '@/features/seller-products/api/create-seller-product';
import { uploadProductImage } from '@/features/seller-products/api/upload-product-image';
import { AutoAuctionFields } from '@/features/seller-products/components/auto-auction-fields';
import { ProductInfoFields } from '@/features/seller-products/components/product-info-fields';
import {
  DEFAULT_AUTO_AUCTION_VALUES,
  createSellerProductSchema,
  toProductPayload,
} from '@/features/seller-products/components/product-schemas';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';

const MAX_IMAGES = 10;

export const ProductCreateForm = () => {
  const navigate = useNavigate();
  const fileInputId = useId();

  const [uploadedImages, setUploadedImages] = useState([]);
  const uploadedImagesRef = useRef([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [imageError, setImageError] = useState('');
  const [submitMode, setSubmitMode] = useState(null);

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
      productName: '',
      categoryId: '',
      condition: '',
      brand: '',
      manufactureYear: '',
      origin: '',
      description: '',
      imageUrls: [],
      ...DEFAULT_AUTO_AUCTION_VALUES,
    },
  });

  const autoEnabled = useWatch({ control, name: 'autoEnabled' });

  const handleUploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const remainingSlots = MAX_IMAGES - uploadedImagesRef.current.length;
    if (remainingSlots <= 0) {
      setUploadError(`Bạn chỉ có thể tải tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }
    setUploadError('');
    setImageError('');
    setIsUploading(true);
    const newImages = [];
    const failed = [];
    for (const file of files.slice(0, remainingSlots)) {
      try {
        const result = await uploadProductImage(file);
        if (result?.fileUrl) {
          newImages.push({ fileUrl: result.fileUrl, fileName: result.fileName || file.name });
        }
      } catch (error) {
        failed.push(`${file.name}: ${getErrorMessage(error)}`);
      }
    }
    if (newImages.length > 0) {
      const next = [...uploadedImagesRef.current, ...newImages];
      uploadedImagesRef.current = next;
      setUploadedImages(next);
      setValue(
        'imageUrls',
        next.map((img) => img.fileUrl),
        { shouldValidate: true },
      );
    }
    if (failed.length > 0) {
      setUploadError(`Một số ảnh không tải lên được: ${failed.join('. ')}`);
    }
    setIsUploading(false);
  };

  const handleRemoveImage = (indexToRemove) => {
    const next = uploadedImagesRef.current.filter((_, idx) => idx !== indexToRemove);
    uploadedImagesRef.current = next;
    setUploadedImages(next);
    setValue(
      'imageUrls',
      next.map((img) => img.fileUrl),
      { shouldValidate: true },
    );
  };

  const submit = (saveAsDraft) =>
    handleSubmit((values) => {
      if (!saveAsDraft && values.imageUrls.length === 0) {
        setImageError('Vui lòng tải lên ít nhất 1 ảnh thực tế để gửi thẩm định');
        return;
      }
      setSubmitMode(saveAsDraft ? 'draft' : 'submit');
      createMutation.mutate({
        ...toProductPayload(values),
        imageUrls: values.imageUrls,
        saveAsDraft,
      });
    });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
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
          Điền đầy đủ thông tin chi tiết và tải ảnh chụp thực tế để gửi kiểm định hồ sơ đấu giá
        </p>
      </div>

      <form onSubmit={submit(false)} noValidate className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <ProductInfoFields
              register={register}
              control={control}
              setValue={setValue}
              errors={errors}
            />
            <AutoAuctionFields register={register} control={control} errors={errors} />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
              <div className="flex items-center justify-between border-b border-[#E5E5E9] pb-3">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
                  <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
                    photo_camera
                  </span>
                  <span>Hình ảnh thực tế</span>
                </h2>
                <span className="text-xs font-medium text-[#62626C]">
                  Tối đa {MAX_IMAGES} ảnh · {uploadedImages.length}/{MAX_IMAGES}
                </span>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!isUploading) handleUploadFiles(e.dataTransfer.files);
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
                        Kéo thả ảnh vào đây hoặc bấm để tải lên
                      </p>
                      <p className="mt-1 text-xs text-[#62626C]">
                        Hỗ trợ định dạng JPG, PNG, WEBP (Tối thiểu 1200x1200px)
                      </p>
                    </>
                  )}
                </label>
                <input
                  id={fileInputId}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={isUploading}
                  className="sr-only"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    handleUploadFiles(files);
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
              {imageError && (
                <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
                  {imageError}
                </p>
              )}

              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 gap-3 pt-2">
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
                        <span className="absolute left-2 top-2 rounded bg-[#FE6807] px-2 py-0.5 text-[10px] font-bold text-[#09080E]">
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

            <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined shrink-0 text-2xl text-[#FE6807]"
                >
                  smart_toy
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#09080E]">
                    Kiểm tra tự động bằng AI (AI Image Verification)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#62626C]">
                    Hệ thống AI quét ảnh để phát hiện ảnh giả mạo hoặc ảnh do AI tạo. Chỉ có thể gửi
                    duyệt khi ảnh đạt chuẩn.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#F7F7F5] px-3 py-2 text-xs">
                <span className="text-[#62626C]">Trạng thái xác thực ảnh:</span>
                <span className="font-semibold text-[#09080E]">
                  {uploadedImages.length === 0
                    ? 'Chưa có ảnh'
                    : `${uploadedImages.length} ảnh sẽ được kiểm tra khi gửi`}
                </span>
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

        <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-[#E5E5E9] bg-white px-6 py-4 shadow-2xs">
          <Link
            to={paths.sellerPortal.products.getHref()}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#E5E5E9] bg-white px-5 text-sm font-semibold text-[#09080E] transition-colors hover:bg-[#F7F7F5]"
          >
            Hủy bỏ
          </Link>
          <Button
            type="button"
            variant="outline"
            onClick={submit(true)}
            isLoading={createMutation.isPending && submitMode === 'draft'}
            disabled={isUploading || createMutation.isPending}
          >
            Lưu nháp sản phẩm
          </Button>
          <Button
            type="submit"
            isLoading={createMutation.isPending && submitMode === 'submit'}
            disabled={isUploading || createMutation.isPending}
          >
            <span aria-hidden="true" className="material-symbols-outlined text-lg">
              rocket_launch
            </span>
            <span>{autoEnabled ? 'Gửi thẩm định & Đặt lịch phiên tự động' : 'Gửi thẩm định'}</span>
          </Button>
        </div>
      </form>
    </div>
  );
};
