import { useId } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { formatMoneyInput } from '@/features/seller-products/components/product-schemas';
import { cn } from '@/utils/cn';

const inputClass =
  'h-11 w-full rounded-lg border border-[#E5E5E9] bg-white px-3.5 text-sm text-[#09080E] placeholder:text-[#9E9EA7] focus:border-[#FE6807] focus:outline-none focus:ring-2 focus:ring-[#FE6807]/20';

const AUCTION_TYPES = [
  { value: 'ENGLISH', label: 'Đấu giá Anh (Ascending English - Tăng dần)', enabled: true },
  { value: 'CANDLE', label: 'Đấu giá nến (Candle Auction - Ngẫu nhiên kết thúc)', enabled: false },
  {
    value: 'DUTCH',
    label: 'Đấu giá Hà Lan (Dutch Auction - Giảm dần theo thời gian)',
    enabled: false,
  },
];

const DURATIONS = [
  { value: '24', label: '24 giờ (Khuyên dùng cho sản phẩm hot)' },
  { value: '48', label: '48 giờ (Tiêu chuẩn tối ưu lượt trả giá)' },
  { value: '72', label: '72 giờ (Phiên đặc biệt)' },
];

const START_MODES = [
  {
    value: 'AFTER_APPROVAL',
    label: 'Mở phiên ngay sau khi duyệt',
    hint: 'Tối ưu thời gian thanh khoản (Khuyến nghị)',
  },
  {
    value: 'SCHEDULED',
    label: 'Hẹn ngày giờ phát sóng cụ thể',
    hint: 'Chọn khung giờ vàng mong muốn',
  },
];

const FieldError = ({ error }) =>
  error ? (
    <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
      {error.message}
    </p>
  ) : null;

const Required = () => <span className="text-[#ba1a1a]">*</span>;

const MoneyField = ({ control, name, label, required, placeholder, hint, error }) => {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-[#09080E]">
        {label} {required && <Required />}
      </label>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <div className="relative">
            <input
              id={id}
              type="text"
              inputMode="numeric"
              placeholder={placeholder}
              className={cn(inputClass, 'pr-9')}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(formatMoneyInput(e.target.value))}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-[#62626C]">
              đ
            </span>
          </div>
        )}
      />
      {hint && <p className="text-xs text-[#62626C]">{hint}</p>}
      <FieldError error={error} />
    </div>
  );
};

/** Khối "Tùy chọn tạo phiên đấu giá tự động" (SEL-02). */
export const AutoAuctionFields = ({ register, control, errors }) => {
  const enabledId = useId();
  const typeId = useId();
  const durationId = useId();
  const startAtId = useId();
  const enabled = useWatch({ control, name: 'autoEnabled' });
  const startMode = useWatch({ control, name: 'startMode' });

  return (
    <div className="space-y-6 rounded-xl border border-[#E5E5E9] bg-white p-6 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#E5E5E9] pb-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#09080E]">
          <span aria-hidden="true" className="material-symbols-outlined text-[#FE6807]">
            event_upcoming
          </span>
          <span>Tùy chọn tạo phiên đấu giá tự động</span>
        </h2>
        <span className="rounded-full border border-[#FE6807]/30 bg-[#FFF1E8] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#AD4300]">
          Khuyến nghị
        </span>
      </div>

      <label
        htmlFor={enabledId}
        className={cn(
          'flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors',
          enabled ? 'border-[#FE6807] bg-[#FFF1E8]/60' : 'border-[#E5E5E9] bg-white',
        )}
      >
        <input
          id={enabledId}
          type="checkbox"
          className="mt-0.5 h-4 w-4 accent-[#FE6807]"
          {...register('autoEnabled')}
        />
        <span className="text-sm font-semibold text-[#09080E]">
          Tự động tạo và lên lịch phiên đấu giá ngay sau khi sản phẩm được phê duyệt
        </span>
      </label>

      {enabled && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label htmlFor={typeId} className="block text-sm font-semibold text-[#09080E]">
              Hình thức đấu giá <Required />
            </label>
            <select id={typeId} className={inputClass} {...register('auctionType')}>
              {AUCTION_TYPES.map((t) => (
                <option key={t.value} value={t.value} disabled={!t.enabled}>
                  {t.label}
                  {t.enabled ? '' : ' — sắp ra mắt'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoneyField
              control={control}
              name="startingPrice"
              label="Giá khởi điểm (VND)"
              required
              placeholder="620.000.000"
              error={errors.startingPrice}
            />
            <MoneyField
              control={control}
              name="reservePrice"
              label="Giá sàn bảo lưu (Reserve Price)"
              placeholder="700.000.000"
              hint="Chỉ chốt bán nếu giá đấu đạt hoặc vượt mức này."
              error={errors.reservePrice}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MoneyField
              control={control}
              name="bidIncrement"
              label="Bước giá tối thiểu (VND)"
              required
              placeholder="10.000.000"
              error={errors.bidIncrement}
            />
            <div className="space-y-1.5">
              <label htmlFor={durationId} className="block text-sm font-semibold text-[#09080E]">
                Thời lượng phiên <Required />
              </label>
              <select id={durationId} className={inputClass} {...register('durationHours')}>
                {DURATIONS.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="block text-sm font-semibold text-[#09080E]">
              Thời điểm mở phiên mong muốn <Required />
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {START_MODES.map((mode) => (
                <label
                  key={mode.value}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors',
                    startMode === mode.value
                      ? 'border-[#FE6807] bg-[#FFF1E8]/60'
                      : 'border-[#E5E5E9] bg-white hover:border-[#FE6807]/60',
                  )}
                >
                  <input
                    type="radio"
                    value={mode.value}
                    className="mt-0.5 h-4 w-4 accent-[#FE6807]"
                    {...register('startMode')}
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#09080E]">{mode.label}</span>
                    <span className="block text-xs text-[#62626C]">{mode.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {startMode === 'SCHEDULED' && (
              <div className="space-y-1.5 pt-1">
                <label htmlFor={startAtId} className="block text-sm font-semibold text-[#09080E]">
                  Ngày giờ mở phiên <Required />
                </label>
                <input
                  id={startAtId}
                  type="datetime-local"
                  className={inputClass}
                  {...register('startAt')}
                />
                <FieldError error={errors.startAt} />
              </div>
            )}
          </fieldset>
        </div>
      )}
    </div>
  );
};
