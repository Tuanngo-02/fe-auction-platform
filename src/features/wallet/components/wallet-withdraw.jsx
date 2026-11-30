import { useState } from 'react';

import { ConfirmDialog } from '@/components/ui/dialog/confirm-dialog';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDateTime } from '@/utils/format';

import {
  useCancelWithdrawal,
  useLastBankAccount,
  useRequestWithdrawal,
  useWalletOverview,
  useWithdrawals,
} from '../api/wallet';
import {
  BANKS,
  WITHDRAWAL_STATUSES,
  digitsOnly,
  formatDigits,
  useWalletPaths,
} from '../utils/wallet-meta';

import { ActionButton, Badge, Card, ErrorBlock, LoadingBlock, PageHeader } from './wallet-ui';

const removeDiacritics = (value) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');

const fieldClass = (invalid) =>
  cn(
    'mt-1.5 h-11 w-full rounded-lg border bg-white px-3 text-sm text-[#09080E] outline-none focus:border-[#FE6807] focus:ring-[3px] focus:ring-[#FE6807]/15',
    invalid ? 'border-[#B91C1C]' : 'border-[#E5E5E9]',
  );

const STEPS = [
  ['Gửi yêu cầu', 'Số tiền được trừ khỏi số dư khả dụng và giữ chờ xử lý.'],
  ['Tài chính xét duyệt', 'Bộ phận Tài chính kiểm tra thông tin tài khoản nhận.'],
  ['Chuyển khoản', 'Tiền được chuyển về ngân hàng; nếu bị từ chối, tiền giữ chỗ hoàn lại ví.'],
];

export const WalletWithdraw = () => {
  const wp = useWalletPaths();
  const overview = useWalletOverview();
  const lastBank = useLastBankAccount();
  const withdrawals = useWithdrawals({ page: 0, size: 5 });
  const [edited, setForm] = useState(null);
  // Mặc định điền sẵn tài khoản của lần rút gần nhất cho tới khi người dùng sửa form.
  const last = lastBank.data || {};
  const form = edited || {
    digits: '',
    bankName: last.bankName || '',
    number: last.bankAccountNumber || '',
    holder: last.bankAccountHolder || '',
  };
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [done, setDone] = useState(null);

  const request = useRequestWithdrawal({
    onSuccess: (data) => {
      setDone(data);
      setForm({ ...form, digits: '' });
      setAgree(false);
      setTouched(false);
    },
  });
  const cancel = useCancelWithdrawal({ onSuccess: () => setCancelTarget(null) });

  if (overview.isLoading) return <LoadingBlock />;
  if (overview.isError) return <ErrorBlock onRetry={() => overview.refetch()} />;

  const available = Number(overview.data?.availableBalance ?? 0);
  const min = Number(overview.data?.limits?.minWithdrawal ?? 50000);
  const amount = Number(form.digits || 0);
  const errors = {
    amount: !form.digits
      ? 'Vui lòng nhập số tiền rút'
      : amount < min
        ? `Số tiền rút tối thiểu là ${formatCurrency(min)}`
        : amount > available
          ? 'Số tiền vượt quá số dư khả dụng'
          : null,
    bankName: form.bankName ? null : 'Vui lòng chọn ngân hàng',
    number: /^\d{6,20}$/.test(form.number) ? null : 'Số tài khoản gồm 6–20 chữ số',
    holder: /^[A-Z ]{3,100}$/.test(form.holder.trim())
      ? null
      : 'Tên chủ tài khoản IN HOA, không dấu',
    agree: agree ? null : 'Vui lòng xác nhận thông tin',
  };
  const hasError = Object.values(errors).some(Boolean);
  const show = (key) => touched && errors[key];

  const submit = (event) => {
    event.preventDefault();
    setTouched(true);
    setDone(null);
    if (hasError) return;
    request.mutate({
      amount,
      bankName: form.bankName,
      bankAccountNumber: form.number,
      bankAccountHolder: form.holder.trim(),
    });
  };

  const items = withdrawals.data?.items || [];

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 py-2">
      <PageHeader
        crumbs={[{ label: 'Ví của tôi', to: wp.wallet }, { label: 'Rút tiền' }]}
        title="Yêu cầu rút tiền"
        description="Rút số dư khả dụng về tài khoản ngân hàng. Tiền đang khóa cọc không thể rút."
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#FE6807]/30 bg-[#FFF1E8] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#AD4300]">
                Số dư khả dụng
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#09080E]">
                {formatCurrency(available)}
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#62626C]">
                Đang khóa cọc
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#62626C]">
                {formatCurrency(overview.data?.lockedBalance)}
              </p>
              <p className="text-[11px] text-[#62626C]">Không thể rút</p>
            </div>
          </div>

          {done && (
            <div
              role="status"
              className="mt-5 flex gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 text-sm text-[#166534]"
            >
              <span className="material-symbols-outlined">check_circle</span>
              <p>
                Đã tiếp nhận yêu cầu <strong>#{done.code}</strong> rút {formatCurrency(done.amount)}{' '}
                về {done.bankName} {done.bankAccountMasked}. Số tiền đang được giữ chờ Tài chính xử
                lý.
              </p>
            </div>
          )}

          <form onSubmit={submit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="wd-amount" className="text-sm font-bold text-[#09080E]">
                Số tiền rút (₫) <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="wd-amount"
                  inputMode="numeric"
                  placeholder={`Tối thiểu ${formatDigits(String(min))}`}
                  value={formatDigits(form.digits)}
                  onChange={(e) =>
                    setForm({ ...form, digits: digitsOnly(e.target.value).slice(0, 12) })
                  }
                  aria-invalid={Boolean(show('amount'))}
                  className={cn(fieldClass(show('amount')), 'text-lg font-bold')}
                />
                <ActionButton
                  variant="secondary"
                  className="mt-1.5 shrink-0"
                  onClick={() => setForm({ ...form, digits: String(Math.floor(available)) })}
                >
                  Rút tối đa
                </ActionButton>
              </div>
              {show('amount') && <p className="mt-1 text-xs text-[#B91C1C]">{errors.amount}</p>}
            </div>

            <fieldset className="space-y-4 rounded-lg border border-[#E5E5E9] p-4">
              <legend className="px-1 text-sm font-bold text-[#09080E]">Tài khoản nhận tiền</legend>
              <div>
                <label htmlFor="wd-bank" className="text-xs font-semibold text-[#62626C]">
                  Ngân hàng *
                </label>
                <select
                  id="wd-bank"
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                  className={fieldClass(show('bankName'))}
                >
                  <option value="">— Chọn ngân hàng —</option>
                  {BANKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {show('bankName') && (
                  <p className="mt-1 text-xs text-[#B91C1C]">{errors.bankName}</p>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wd-number" className="text-xs font-semibold text-[#62626C]">
                    Số tài khoản *
                  </label>
                  <input
                    id="wd-number"
                    inputMode="numeric"
                    autoComplete="off"
                    value={form.number}
                    onChange={(e) =>
                      setForm({ ...form, number: digitsOnly(e.target.value).slice(0, 20) })
                    }
                    className={fieldClass(show('number'))}
                  />
                  {show('number') && <p className="mt-1 text-xs text-[#B91C1C]">{errors.number}</p>}
                </div>
                <div>
                  <label htmlFor="wd-holder" className="text-xs font-semibold text-[#62626C]">
                    Tên chủ tài khoản *
                  </label>
                  <input
                    id="wd-holder"
                    autoComplete="off"
                    placeholder="NGUYEN VAN A"
                    value={form.holder}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        holder: removeDiacritics(e.target.value)
                          .toUpperCase()
                          .replace(/[^A-Z ]/g, ''),
                      })
                    }
                    className={fieldClass(show('holder'))}
                  />
                  {show('holder') && <p className="mt-1 text-xs text-[#B91C1C]">{errors.holder}</p>}
                </div>
              </div>
            </fieldset>

            <label className="flex items-start gap-2 text-sm text-[#09080E]">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-0.5 h-[18px] w-[18px] accent-[#FE6807]"
              />
              Tôi xác nhận thông tin tài khoản nhận tiền là chính xác và thuộc sở hữu của tôi.
            </label>
            {show('agree') && <p className="-mt-3 text-xs text-[#B91C1C]">{errors.agree}</p>}

            <ActionButton
              type="submit"
              icon="send"
              loading={request.isPending}
              className="h-12 w-full text-base"
            >
              Gửi yêu cầu rút
            </ActionButton>
          </form>
        </Card>

        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <h2 className="text-lg font-bold text-[#09080E]">Quy trình xử lý</h2>
            <ol className="mt-4 space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#09080E] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#09080E]">{title}</p>
                    <p className="text-xs text-[#62626C]">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 rounded-lg bg-[#F7F7F5] p-3 text-xs text-[#62626C]">
              Rút tối thiểu {formatCurrency(min)} · tối đa{' '}
              {overview.data?.limits?.maxPendingWithdrawals ?? 3} yêu cầu chờ xử lý cùng lúc.
            </p>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="px-5 py-4 text-lg font-bold text-[#09080E]">Yêu cầu rút gần đây</h2>
            {items.length === 0 ? (
              <p className="border-t border-[#E5E5E9] px-5 py-6 text-center text-xs text-[#62626C]">
                Chưa có yêu cầu rút tiền nào.
              </p>
            ) : (
              <ul className="divide-y divide-[#E5E5E9] border-t border-[#E5E5E9]">
                {items.map((w) => (
                  <li key={w.withdrawalId} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#09080E]">
                        #{w.code} · {formatCurrency(w.amount)}
                      </p>
                      <p className="truncate text-xs text-[#62626C]">
                        {w.bankName} {w.bankAccountMasked} · {formatDateTime(w.createdAt)}
                      </p>
                      {w.rejectReason && (
                        <p className="text-xs text-[#B91C1C]">Lý do: {w.rejectReason}</p>
                      )}
                    </div>
                    <Badge meta={WITHDRAWAL_STATUSES[w.status]} />
                    {w.status === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(w)}
                        className="text-xs font-semibold text-[#B91C1C] hover:underline"
                      >
                        Hủy
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancel.mutate(cancelTarget.withdrawalId)}
        isLoading={cancel.isPending}
        title={`Hủy yêu cầu rút #${cancelTarget?.code ?? ''}?`}
        description={`${formatCurrency(cancelTarget?.amount)} đang giữ chỗ sẽ được hoàn về số dư khả dụng.`}
        confirmText="Hủy yêu cầu"
        cancelText="Giữ lại"
        variant="warning"
      />
    </div>
  );
};
