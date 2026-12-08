import { Link } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { paths } from '@/config/paths';
import { useSubmitSellerVerification } from '@/features/users/api/profile';
import { getErrorMessage } from '@/lib/api-client';

const inputClass = 'block w-full rounded-lg border border-[#7B7B85] bg-white p-2.5 text-sm';
const imageFields = [
  ['front', 'Ảnh mặt trước'],
  ['back', 'Ảnh mặt sau'],
];

export const SellerVerificationForm = ({
  sellerStatus,
  reason,
  onRefresh,
  refreshing,
  needsLogin,
}) => {
  const submit = useSubmitSellerVerification();

  if (sellerStatus === 'VERIFIED') {
    return (
      <section className="space-y-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 text-[#166534]">
        <h2 className="text-lg font-bold">Tài khoản người bán đã được xác minh</h2>
        <Link
          className="text-sm font-semibold underline"
          to={
            needsLogin
              ? paths.auth.login.getHref(paths.sellerPortal.root.getHref())
              : paths.sellerPortal.root.getHref()
          }
        >
          {needsLogin ? 'Đăng nhập lại để mở cổng người bán' : 'Mở cổng người bán'}
        </Link>
      </section>
    );
  }

  if (sellerStatus === 'PENDING') {
    return (
      <section className="space-y-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-6 text-[#854D0E]">
        <h2 className="text-lg font-bold">Hồ sơ đang chờ duyệt</h2>
        <p className="text-sm">Bạn sẽ nhận được thông báo khi quản trị viên xử lý hồ sơ.</p>
        <Button variant="outline" size="sm" onClick={onRefresh} isLoading={refreshing}>
          Cập nhật trạng thái
        </Button>
      </section>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    submit.mutate(new FormData(event.currentTarget));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-[#E5E5E9] bg-white p-6"
    >
      <header className="space-y-1">
        <h2 className="text-lg font-bold text-[#09080E]">Xác minh người bán</h2>
        <p className="text-sm text-[#62626C]">
          Tải ảnh rõ nét của cả hai mặt CCCD hoặc CMND. Mỗi ảnh tối đa 5 MB, định dạng JPEG hoặc
          PNG.
        </p>
      </header>
      {sellerStatus === 'REJECTED' && (
        <div role="status" className="space-y-1 rounded-lg bg-[#FEF2F2] p-3 text-sm text-[#991B1B]">
          <p className="font-semibold">Hồ sơ bị từ chối</p>
          <p className="break-words">{reason}</p>
          <p>Bạn có thể cập nhật giấy tờ và gửi lại hồ sơ.</p>
        </div>
      )}
      <label className="block space-y-1.5 text-sm font-semibold">
        <span>Số CCCD / CMND</span>
        <input
          name="idCardNumber"
          className={inputClass}
          inputMode="numeric"
          pattern="[0-9]{9}|[0-9]{12}"
          title="Nhập 9 hoặc 12 chữ số"
          maxLength={12}
          required
        />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        {imageFields.map(([name, label]) => (
          <label key={name} className="block space-y-1.5 text-sm font-semibold">
            <span>{label}</span>
            <input
              type="file"
              name={name}
              className={inputClass}
              accept="image/jpeg,image/png"
              required
            />
          </label>
        ))}
      </div>
      {submit.isError && (
        <p role="alert" className="text-sm text-[#991B1B]">
          {getErrorMessage(submit.error)}
        </p>
      )}
      <div className="flex justify-end border-t border-[#E5E5E9] pt-4">
        <Button type="submit" isLoading={submit.isPending}>
          Gửi hồ sơ xác minh
        </Button>
      </div>
    </form>
  );
};
