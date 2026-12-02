import { useState } from 'react';

import { Button } from '@/components/ui/button/button';

/** Hiển thị liên kết kích hoạt sau khi tạo tài khoản hoặc cấp lại liên kết. */
export const ActivationLinkDialog = ({ result, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!result) return null;
  const { account, activationLink, emailSent, activationExpiresInHours = 24 } = result;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(activationLink);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="activation-link-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09080E]/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-[560px] rounded-2xl border border-[#E5E5E9] bg-white p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF3] text-[#067647]">
            <span aria-hidden="true" className="material-symbols-outlined">
              mark_email_read
            </span>
          </span>
          <h2 id="activation-link-title" className="text-lg font-bold text-[#09080E]">
            Liên kết kích hoạt
          </h2>
        </div>
        <p className="mt-4 text-sm text-[#62626C]">
          Tài khoản <b className="text-[#09080E]">{account?.email}</b>{' '}
          {emailSent
            ? 'đã được gửi liên kết kích hoạt qua email.'
            : 'chưa được gửi email. Hãy sao chép liên kết dưới đây và gửi cho người dùng.'}{' '}
          Liên kết có hiệu lực {activationExpiresInHours} giờ và chỉ dùng được một lần.
        </p>
        <div className="mt-4 flex gap-2">
          <input
            readOnly
            aria-label="Liên kết kích hoạt"
            value={activationLink || ''}
            onFocus={(event) => event.target.select()}
            className="h-10 flex-1 rounded-lg border border-[#E5E5E9] bg-[#F7F7F5] px-3 text-xs text-[#09080E]"
          />
          <Button type="button" variant="outline" onClick={copy}>
            {copied ? 'Đã sao chép' : 'Sao chép'}
          </Button>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="button" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
};
