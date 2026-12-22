import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { Button } from '@/components/ui/button/button';
import { Spinner } from '@/components/ui/spinner/spinner';
import { paths } from '@/config/paths';
import { getErrorMessage } from '@/lib/api-client';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

import {
  useOrderPaymentSummary,
  usePayWinningAuction,
  useRequestPaymentOtp,
} from '../api/order-payment-api';

const METHOD_META = {
  WALLET: {
    icon: 'account_balance_wallet',
    desc: 'Trừ trực tiếp từ số dư khả dụng trong ví AuctionHub của bạn.',
  },
  SANDBOX: {
    icon: 'terminal',
    desc: 'Thanh toán giả lập Sandbox để kiểm thử luồng xác nhận đơn hàng.',
  },
  SEPAY: {
    icon: 'qr_code_2',
    desc: 'Chuyển khoản ngân hàng qua VietQR / SePay (tự động đối soát).',
  },
};

export const OrderPaymentView = ({ orderId }) => {
  const navigate = useNavigate();
  const summaryQuery = useOrderPaymentSummary(orderId);
  const [paymentMethod, setPaymentMethod] = useState('WALLET');
  const [agreed, setAgreed] = useState(true);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [otpStep, setOtpStep] = useState('confirm');
  const [otpCode, setOtpCode] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  const requestOtpMutation = useRequestPaymentOtp();
  const payMutation = usePayWinningAuction({
    onSuccess: () => {
      setOtpModalOpen(false);
      navigate(paths.app.orderPaymentResult.getHref(orderId));
    },
  });

  if (summaryQuery.isLoading) {
    return (
      <div className="flex h-48 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-8 text-center text-sm text-[#B91C1C]">
        {getErrorMessage(summaryQuery.error)}
      </div>
    );
  }

  const s = summaryQuery.data;
  const isPaid = s.orderStatus && s.orderStatus !== 'PENDING_PAYMENT' && s.orderStatus !== 'UNPAID';
  const methods = Array.isArray(s.paymentMethods) ? s.paymentMethods : [];
  // Tiền đang giữ cho chính giá trúng này sẽ được dùng để trả đơn nên tính vào khả năng thanh toán.
  const heldBidAmount = Number(s.heldBidAmount ?? 0);
  const spendable = Number(s.spendableBalance ?? s.availableBalance ?? 0);
  const insufficientWallet = paymentMethod === 'WALLET' && spendable < Number(s.payableAmount ?? 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-[#62626C]">
        <Link to={paths.home.getHref()} className="hover:text-[#09080E]">
          Trang chủ
        </Link>
        <span>/</span>
        <Link to={paths.app.bidding.results.getHref()} className="hover:text-[#09080E]">
          Kết quả đấu giá
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#09080E]">Thanh toán #ORD-{s.orderId}</span>
      </nav>

      {/* Stepper (Stitch PAY-01) */}
      <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#09080E]">Thanh toán sản phẩm thắng đấu giá</h1>
            <p className="mt-1 text-xs text-[#62626C]">
              Đơn hàng <strong className="font-mono text-[#09080E]">#ORD-{s.orderId}</strong> • Lô{' '}
              <strong className="font-mono text-[#09080E]">#AUC-{s.auctionId}</strong>
            </p>
          </div>
          <span className="rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-bold text-[#AD4300]">
            {isPaid ? `Trạng thái: ${s.orderStatus}` : 'Chờ thanh toán'}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E5E5E9] pt-4 sm:grid-cols-4">
          {[
            { step: '1', label: 'Trúng đấu giá', sub: 'Đã chốt kết quả', done: true },
            {
              step: '2',
              label: 'Thanh toán phần còn lại',
              sub: isPaid ? 'Đã hoàn tất' : 'Đang xử lý',
              active: !isPaid,
              done: isPaid,
            },
            { step: '3', label: 'Chờ giao hàng', sub: 'AWAITTING DELIVERY', active: isPaid },
            { step: '4', label: 'Nghiệm thu & Đánh giá', sub: 'Hoàn tất giao dịch' },
          ].map((item) => (
            <div
              key={item.step}
              className={cn(
                'rounded-lg border p-3 text-xs',
                item.done
                  ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                  : item.active
                    ? 'border-[#FE6807] bg-[#FFF7ED] text-[#AD4300]'
                    : 'border-[#E5E5E9] bg-[#F7F7F5] text-[#62626C]',
              )}
            >
              <div className="font-bold">
                Bước {item.step}: {item.label}
              </div>
              <div className="mt-0.5 text-[11px] opacity-80">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {isPaid ? (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-6 text-center">
          <p className="text-base font-bold text-[#166534]">
            Đơn hàng #ORD-{s.orderId} đã được thanh toán ({s.orderStatus}).
          </p>
          <Link
            to={paths.app.orderPaymentResult.getHref(s.orderId)}
            className="mt-4 inline-flex h-10 items-center justify-center rounded-lg bg-[#09080E] px-5 text-sm font-bold text-white"
          >
            Xem kết quả thanh toán (PAY-02)
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Payment Methods */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#854D0E]">
              <strong className="block font-bold">Nghĩa vụ thanh toán tài sản trúng đấu giá</strong>
              <p className="mt-1 leading-relaxed">
                Số tiền phải thanh toán được tính bằng{' '}
                <strong>Giá thắng đấu giá - Tiền đặt cọc đã khóa</strong> (không thu thêm phí). Sau
                khi thanh toán thành công, đơn hàng chuyển sang trạng thái{' '}
                <strong>AWAITTING DELIVERY</strong>.
              </p>
            </div>

            <div className="rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-xs">
              <h2 className="text-base font-bold text-[#09080E]">Chọn phương thức thanh toán</h2>
              <div className="mt-4 space-y-3">
                {methods.map((m) => {
                  const meta = METHOD_META[m.code] || { icon: 'payments', desc: '' };
                  const selected = paymentMethod === m.code;
                  return (
                    <button
                      key={m.code}
                      type="button"
                      disabled={!m.enabled}
                      onClick={() => setPaymentMethod(m.code)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-all',
                        selected
                          ? 'border-2 border-[#FE6807] bg-[#FFF7ED]'
                          : 'border-[#E5E5E9] bg-white hover:border-[#09080E]',
                        !m.enabled && 'cursor-not-allowed opacity-50',
                      )}
                    >
                      <span className="material-symbols-outlined mt-0.5 text-xl text-[#FE6807]">
                        {meta.icon}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#09080E]">{m.name}</span>
                          {!m.enabled && (
                            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              Chưa kích hoạt
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#62626C]">{meta.desc}</p>
                        {m.code === 'WALLET' && (
                          <p className="mt-1.5 font-mono text-xs font-semibold text-[#09080E]">
                            Số dư ví hiện tại: {formatCurrency(s.availableBalance)}
                            {heldBidAmount > 0 && (
                              <span className="mt-0.5 block font-sans font-normal text-[#62626C]">
                                + {formatCurrency(heldBidAmount)} đang giữ cho giá trúng của bạn
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {insufficientWallet && (
                <div className="mt-4 flex items-center justify-between rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                  <span>Số dư ví hiện tại không đủ để thanh toán bằng Ví nội bộ.</span>
                  <Link
                    to={paths.app.walletTopup.getHref()}
                    className="font-bold underline hover:text-[#991B1B]"
                  >
                    Nạp thêm tiền
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-20 space-y-4 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-sm">
              <h2 className="border-b border-[#E5E5E9] pb-3 text-base font-bold text-[#09080E]">
                Tóm tắt đơn hàng #ORD-{s.orderId}
              </h2>

              <div className="flex items-center gap-3">
                {s.imageUrl ? (
                  <img
                    src={s.imageUrl}
                    alt={s.productTitle || ''}
                    className="h-16 w-20 rounded-lg border border-[#E5E5E9] object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-20 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                    Ảnh SP
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-bold text-[#09080E]">
                    {s.productTitle || `Phiên đấu giá #AUC-${s.auctionId}`}
                  </p>
                  {s.sellerName && (
                    <p className="mt-0.5 text-xs text-[#62626C]">Người bán: {s.sellerName}</p>
                  )}
                </div>
              </div>

              {s.shippingAddress && (
                <div className="rounded-lg bg-[#F7F7F5] p-3 text-xs text-[#62626C]">
                  <strong className="text-[#09080E]">Địa chỉ giao nhận: </strong>
                  {s.shippingAddress}
                </div>
              )}

              <div className="space-y-2 border-t border-[#E5E5E9] pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#62626C]">Giá trúng đấu giá chính thức:</span>
                  <span className="font-mono font-bold text-[#09080E]">
                    {formatCurrency(s.winningPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-[#166534]">
                  <span>Khấu trừ tiền đặt cọc đã khóa:</span>
                  <span className="font-mono font-bold">-{formatCurrency(s.lockedDeposit)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E5E5E9] pt-2 text-base font-extrabold text-[#09080E]">
                  <span>Tổng cần thanh toán:</span>
                  <span className="font-mono text-xl text-[#FE6807]">
                    {formatCurrency(s.payableAmount)}
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 text-xs text-[#62626C]">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300"
                />
                <span>
                  Tôi xác nhận thanh toán số tiền còn lại {formatCurrency(s.payableAmount)} cho đơn
                  hàng #ORD-{s.orderId}.
                </span>
              </label>

              {insufficientWallet && (
                <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
                  Số dư ví ({formatCurrency(spendable)}) không đủ để thanh toán{' '}
                  <strong>{formatCurrency(s.payableAmount)}</strong>. Vui lòng{' '}
                  <Link to={paths.app.walletTopup.getHref()} className="font-bold underline">
                    nạp thêm tiền
                  </Link>{' '}
                  hoặc chọn phương thức <strong>Sandbox</strong>.
                </div>
              )}

              {payMutation.isError && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                  {getErrorMessage(payMutation.error)}
                </p>
              )}

              <Button
                type="button"
                className="h-12 w-full text-sm font-bold"
                disabled={!agreed || insufficientWallet}
                onClick={() => {
                  setOtpStep('confirm');
                  setOtpCode('');
                  setOtpModalOpen(true);
                }}
              >
                Thanh toán ({formatCurrency(s.payableAmount)})
              </Button>

              <Link
                to={paths.app.bidding.results.getHref()}
                className="block text-center text-xs font-semibold text-[#62626C] hover:text-[#09080E]"
              >
                ← Quay lại kết quả đấu giá
              </Link>
            </div>
          </div>
        </div>
      )}

      {otpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5E9] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#09080E]">
                  {otpStep === 'confirm' ? 'Xác nhận thanh toán đơn hàng' : 'Nhập mã OTP xác thực'}
                </h2>
                <p className="mt-0.5 text-xs text-[#62626C]">
                  Đơn hàng #ORD-{s.orderId} • Phương thức: <strong>{paymentMethod}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOtpModalOpen(false)}
                className="rounded-lg p-1 text-[#62626C] hover:bg-[#F7F7F5]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {otpStep === 'confirm' ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-[#E5E5E9] bg-[#F7F7F5] p-4 text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#62626C]">Sản phẩm:</span>
                    <strong className="text-right text-[#09080E]">{s.productTitle}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#62626C]">Số tiền thanh toán:</span>
                    <strong className="font-mono text-[#FE6807]">
                      {formatCurrency(s.payableAmount)}
                    </strong>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#62626C]">
                  Hệ thống sẽ gửi mã OTP gồm 6 chữ số về email tài khoản của bạn để xác nhận giao
                  dịch thanh toán này.
                </p>
                {requestOtpMutation.isError && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                    {getErrorMessage(requestOtpMutation.error)}
                  </p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setOtpModalOpen(false)}>
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    isLoading={requestOtpMutation.isPending}
                    onClick={async () => {
                      try {
                        const res = await requestOtpMutation.mutateAsync({
                          orderId: s.orderId,
                          paymentMethod,
                        });
                        setMaskedEmail(res?.email || '');
                        setOtpStep('otp');
                      } catch {
                        // Error is displayed via requestOtpMutation.isError & toast
                      }
                    }}
                  >
                    Xác nhận &amp; Gửi OTP về email
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-[#62626C]">
                  Mã OTP đã được gửi tới email{' '}
                  <strong className="text-[#09080E]">{maskedEmail || 'của bạn'}</strong>. Vui lòng
                  nhập mã để hoàn tất thanh toán{' '}
                  <strong className="font-mono text-[#FE6807]">
                    {formatCurrency(s.payableAmount)}
                  </strong>
                  .
                </p>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#09080E]">
                    Mã xác nhận OTP (6 chữ số)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Nhập mã OTP..."
                    className="h-11 w-full rounded-lg border border-[#7B7B85] px-3 text-center font-mono text-lg font-bold tracking-widest focus:border-2 focus:border-[#09080E] focus:outline-none"
                  />
                </div>
                {payMutation.isError && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
                    {getErrorMessage(payMutation.error)}
                  </p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    disabled={requestOtpMutation.isPending}
                    onClick={async () => {
                      try {
                        const res = await requestOtpMutation.mutateAsync({
                          orderId: s.orderId,
                          paymentMethod,
                        });
                        setMaskedEmail(res?.email || '');
                      } catch {
                        // Error is displayed via requestOtpMutation.isError & toast
                      }
                    }}
                    className="text-xs font-semibold text-[#FE6807] hover:underline disabled:opacity-50"
                  >
                    Gửi lại OTP
                  </button>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => setOtpModalOpen(false)}>
                      Đóng
                    </Button>
                    <Button
                      type="button"
                      isLoading={payMutation.isPending}
                      disabled={otpCode.trim().length < 6}
                      onClick={() =>
                        payMutation.mutate({
                          orderId: s.orderId,
                          paymentMethod,
                          amount: Number(s.payableAmount),
                          otpCode: otpCode.trim(),
                        })
                      }
                    >
                      Xác nhận thanh toán
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
