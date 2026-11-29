import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { paths } from '@/config/paths';
import { useCreateComplaint } from '@/features/complaints/api/create-complaint';
import { COMPLAINT_TYPES, createComplaintSchema } from '@/features/complaints/utils/complaint-meta';
import { cn } from '@/utils/cn';

const fieldClass =
  'h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20';

const toOptionalNumber = (value) => (value && String(value).trim() ? Number(value) : null);

export const ComplaintForm = ({ defaultOrderId = '', defaultAuctionId = '' }) => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createComplaintSchema),
    defaultValues: {
      complaintType: defaultOrderId ? 'ORDER_INCIDENT' : 'GENERAL',
      orderId: defaultOrderId ? String(defaultOrderId) : '',
      auctionId: defaultAuctionId ? String(defaultAuctionId) : '',
      complaintContent: '',
    },
  });

  const createMutation = useCreateComplaint({
    mutationConfig: {
      onSuccess: (data) => {
        if (data?.complaintId) {
          navigate(paths.app.complaintDetail.getHref(data.complaintId));
        } else {
          navigate(paths.app.complaints.getHref());
        }
      },
    },
  });

  const contentValue = useWatch({ control, name: 'complaintContent' });
  const contentLength = (contentValue || '').length;

  const onSubmit = (values) => {
    createMutation.mutate({
      complaintType: values.complaintType,
      orderId: toOptionalNumber(values.orderId),
      auctionId: toOptionalNumber(values.auctionId),
      complaintContent: values.complaintContent.trim(),
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl py-2">
      <nav className="mb-3 flex items-center gap-1 text-xs font-medium text-[#62626C]">
        <Link to={paths.app.complaints.getHref()} className="hover:text-[#FE6807]">
          Khiếu nại của tôi
        </Link>
        <span className="material-symbols-outlined text-sm">chevron_right</span>
        <span className="text-[#09080E]">Gửi khiếu nại</span>
      </nav>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#09080E]">
          Gửi khiếu nại &amp; yêu cầu hỗ trợ
        </h1>
        <p className="mt-1 text-sm text-[#62626C]">
          Mô tả rõ vấn đề bạn gặp phải. Bộ phận hỗ trợ sẽ tiếp nhận và phản hồi qua thông báo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xs"
      >
        <fieldset>
          <legend className="mb-3 block text-sm font-semibold text-[#09080E]">
            Loại khiếu nại <span className="text-[#ba1a1a]">*</span>
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {COMPLAINT_TYPES.map((type) => (
              <label
                key={type.value}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E5E5E9] px-4 py-3 text-sm font-medium text-[#09080E] has-[:checked]:border-[#FE6807] has-[:checked]:bg-[#FFF1E8]"
              >
                <input
                  type="radio"
                  value={type.value}
                  className="accent-[#FE6807]"
                  {...register('complaintType')}
                />
                {type.label}
              </label>
            ))}
          </div>
          {errors.complaintType && (
            <p className="mt-1.5 text-xs text-[#ba1a1a]">{errors.complaintType.message}</p>
          )}
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="complaint-order-id" className="block text-sm font-semibold">
              Mã đơn hàng (tùy chọn)
            </label>
            <input
              id="complaint-order-id"
              inputMode="numeric"
              placeholder="Ví dụ: 2001"
              className={fieldClass}
              {...register('orderId')}
            />
            {errors.orderId && <p className="text-xs text-[#ba1a1a]">{errors.orderId.message}</p>}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="complaint-auction-id" className="block text-sm font-semibold">
              Mã phiên đấu giá (tùy chọn)
            </label>
            <input
              id="complaint-auction-id"
              inputMode="numeric"
              placeholder="Ví dụ: 1004"
              className={fieldClass}
              {...register('auctionId')}
            />
            {errors.auctionId && (
              <p className="text-xs text-[#ba1a1a]">{errors.auctionId.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="complaint-content" className="block text-sm font-semibold">
            Nội dung khiếu nại <span className="text-[#ba1a1a]">*</span>
          </label>
          <textarea
            id="complaint-content"
            rows={6}
            placeholder="Mô tả chi tiết vấn đề, thời điểm xảy ra và mong muốn xử lý của bạn…"
            className={cn(fieldClass, 'h-auto py-3')}
            {...register('complaintContent')}
          />
          <div className="flex justify-between text-xs">
            <span className="text-[#ba1a1a]">{errors.complaintContent?.message}</span>
            <span className="text-[#62626C]">{contentLength}/1000</span>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#854D0E]">
          <span className="material-symbols-outlined text-lg">info</span>
          <p>
            Nếu bộ phận hỗ trợ cần thêm bằng chứng, bạn sẽ nhận được yêu cầu bổ sung trong trang chi
            tiết khiếu nại và trung tâm thông báo.
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-[#E5E5E9] pt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(paths.app.complaints.getHref())}
          >
            Hủy
          </Button>
          <Button type="submit" isLoading={createMutation.isPending}>
            Gửi khiếu nại
          </Button>
        </div>
      </form>
    </div>
  );
};
