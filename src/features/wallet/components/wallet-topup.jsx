import { useState } from 'react';
import { useNavigate } from 'react-router';

import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

import { useCreateTopup, useWalletOverview } from '../api/wallet';
import { QUICK_AMOUNTS, digitsOnly, formatDigits, useWalletPaths } from '../utils/wallet-meta';

import {
  ActionButton,
  Card,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  TopupStepper,
} from './wallet-ui';

const GATEWAY_META = {
  SEPAY: {
    icon: 'account_balance',
    note: 'Quét QR hoặc chuyển khoản tới tài khoản của sàn; tiền được cộng tự động khi ngân hàng xác nhận.',
  },
  SANDBOX: {
    icon: 'terminal',
    note: 'Môi trường thử nghiệm: chọn kết quả Thành công / Thất bại / Hủy để kiểm thử luồng nạp, không trừ tiền thật.',
  },
};

const UPCOMING_GATEWAYS = [
  { code: 'VNPAY', name: 'VNPay QR', icon: 'qr_code_2' },
  { code: 'MOMO', name: 'Ví MoMo', icon: 'smartphone' },
];

export const WalletTopup = () => {
  const wp = useWalletPaths();
  const navigate = useNavigate();
  const overview = useWalletOverview();
  const [digits, setDigits] = useState('');
  const [picked, setPicked] = useState(null);
  const [touched, setTouched] = useState(false);

  const createTopup = useCreateTopup({
    onSuccess: (data) => {
      const ref = data?.transaction?.referenceCode;
      if (ref) navigate(wp.gatewayPage(data?.transaction?.gateway, ref));
    },
  });

  if (overview.isLoading) return <LoadingBlock />;
  if (overview.isError) return <ErrorBlock onRetry={() => overview.refetch()} />;

  const limits = overview.data?.limits || {};
  const min = Number(limits.minTopup ?? 10000);
  const max = Number(limits.maxTopup ?? 500000000);
  const amount = Number(digits || 0);
  const error = !digits
    ? 'Vui lòng nhập số tiền cần nạp'
    : amount < min || amount > max
      ? `Số tiền không hợp lệ: tối thiểu ${formatCurrency(min)}, tối đa ${formatCurrency(max)}`
      : null;
  const gateways = (overview.data?.gateways || []).filter((g) => g.enabled);
  // Mặc định ưu tiên chuyển khoản SePay khi đã được cấu hình.
  const gateway =
    picked ?? (gateways.find((g) => g.code === 'SEPAY') || gateways[0])?.code ?? 'SANDBOX';
  const available = Number(overview.data?.availableBalance ?? 0);

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;
    createTopup.mutate({ amount, gateway });
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Ví của tôi', to: wp.wallet }, { label: 'Nạp tiền' }]}
        title="Nạp tiền vào ví"
        description="Tạo yêu cầu nạp và chuyển sang cổng thanh toán. Số dư chỉ được cộng khi hệ thống nhận xác nhận từ cổng."
      />
      <TopupStepper current={1} />

      <form onSubmit={submit} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="space-y-6 p-6 lg:col-span-7">
          <div>
            <label htmlFor="topup-amount" className="text-sm font-bold text-[#09080E]">
              Số tiền nạp (VNĐ) <span className="text-[#B91C1C]">*</span>
            </label>
            <div
              className={cn(
                'mt-2 flex h-14 items-center rounded-lg border bg-white px-4 focus-within:border-[#FE6807] focus-within:ring-[3px] focus-within:ring-[#FE6807]/15',
                touched && error ? 'border-[#B91C1C]' : 'border-[#E5E5E9]',
              )}
            >
              <input
                id="topup-amount"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Ví dụ: 1.000.000"
                value={formatDigits(digits)}
                onChange={(e) => setDigits(digitsOnly(e.target.value).slice(0, 12))}
                onBlur={() => setTouched(true)}
                aria-invalid={Boolean(touched && error)}
                aria-describedby="topup-hint"
                className="w-full bg-transparent text-2xl font-bold text-[#09080E] outline-none tabular-nums placeholder:text-base placeholder:font-normal placeholder:text-[#9E9EA7]"
              />
              <span className="text-xl font-bold text-[#62626C]">₫</span>
            </div>
            <p
              id="topup-hint"
              className={cn('mt-2 text-xs', touched && error ? 'text-[#B91C1C]' : 'text-[#62626C]')}
            >
              {touched && error
                ? error
                : `Tối thiểu ${formatCurrency(min)}, tối đa ${formatCurrency(max)} mỗi giao dịch`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setDigits(String(v));
                    setTouched(true);
                  }}
                  className={cn(
                    'h-9 rounded-lg border px-3 text-xs font-semibold transition-colors',
                    amount === v
                      ? 'border-[#FE6807] bg-[#FFF1E8] text-[#AD4300]'
                      : 'border-[#E5E5E9] bg-[#F7F7F5] text-[#09080E] hover:border-[#FE6807]',
                  )}
                >
                  {formatCurrency(v)}
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-bold text-[#09080E]">
              Phương thức thanh toán <span className="text-[#B91C1C]">*</span>
            </legend>
            <div className="mt-3 space-y-3">
              {gateways.map((g) => (
                <label
                  key={g.code}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border p-4',
                    gateway === g.code ? 'border-[#FE6807] bg-[#FFFBF5]' : 'border-[#E5E5E9]',
                  )}
                >
                  <input
                    type="radio"
                    name="gateway"
                    value={g.code}
                    checked={gateway === g.code}
                    onChange={() => setPicked(g.code)}
                    className="mt-1 accent-[#FE6807]"
                  />
                  <span className="material-symbols-outlined text-[#AD4300]">
                    {(GATEWAY_META[g.code] || GATEWAY_META.SANDBOX).icon}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-[#09080E]">{g.name}</span>
                    <span className="block text-xs text-[#62626C]">
                      {(GATEWAY_META[g.code] || GATEWAY_META.SANDBOX).note}
                    </span>
                  </span>
                </label>
              ))}
              {UPCOMING_GATEWAYS.map((g) => (
                <div
                  key={g.code}
                  aria-disabled="true"
                  className="flex cursor-not-allowed items-center gap-3 rounded-lg border border-[#E5E5E9] p-4 opacity-60"
                >
                  <input type="radio" disabled className="accent-[#FE6807]" />
                  <span className="material-symbols-outlined text-[#62626C]">{g.icon}</span>
                  <span className="flex-1 text-sm font-semibold text-[#09080E]">{g.name}</span>
                  <span className="rounded-full bg-[#EEEEEC] px-2 py-0.5 text-[11px] font-semibold text-[#62626C]">
                    Sắp hỗ trợ
                  </span>
                </div>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card className="space-y-4 p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#09080E]">
            <span className="material-symbols-outlined">receipt_long</span>
            Tóm tắt giao dịch
          </h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#62626C]">Số tiền nạp</dt>
              <dd className="font-bold text-[#09080E]">{formatCurrency(amount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#62626C]">Phí giao dịch</dt>
              <dd className="font-bold text-[#166534]">Miễn phí</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#62626C]">Tỷ giá quy đổi</dt>
              <dd className="font-semibold text-[#09080E]">1 coin = 1 ₫</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#62626C]">Số coin nhận được</dt>
              <dd className="font-bold text-[#AD4300]">{amount.toLocaleString('vi-VN')} coin</dd>
            </div>
            <div className="border-t border-dashed border-[#E5E5E9] pt-3" />
            <div className="flex justify-between">
              <dt className="text-[#62626C]">Số dư khả dụng hiện tại</dt>
              <dd className="font-semibold text-[#09080E]">{formatCurrency(available)}</dd>
            </div>
            <div className="flex items-end justify-between">
              <dt className="text-[#62626C]">Số dư sau nạp dự kiến</dt>
              <dd className="text-2xl font-extrabold text-[#09080E]">
                {formatCurrency(available + amount)}
              </dd>
            </div>
          </dl>
          <ActionButton
            type="submit"
            icon="arrow_forward"
            loading={createTopup.isPending}
            className="h-12 w-full text-base"
          >
            Tiếp tục thanh toán
          </ActionButton>
          <p className="text-center text-xs italic text-[#62626C]">
            Số dư chỉ được cộng khi hệ thống nhận xác nhận từ cổng thanh toán.
          </p>
        </Card>
      </form>
    </div>
  );
};
