import { formatAiProbabilityPercent } from '../utils/ai-image-upload';

export const AiImageVerificationList = ({
  realImages = [],
  rejectedAiImages = [],
  onRemoveRealImage,
  onRemoveRejectedImage,
}) => {
  const totalChecked = realImages.length + rejectedAiImages.length;
  const reviewImagesCount = realImages.filter(
    (img) => img.needsReview || (img.aiProbability != null && Number(img.aiProbability) > 0.6),
  ).length;
  const cleanRealCount = realImages.length - reviewImagesCount;

  return (
    <div className="space-y-3 rounded-xl border border-[#E5E5E9] bg-white p-5 shadow-[0_1px_2px_rgba(9,8,14,0.04)]">
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="material-symbols-outlined shrink-0 text-2xl text-[#FE6807]"
        >
          smart_toy
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-[#09080E]">
            Kiểm tra tự động bằng AI (AI Image Verification)
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#62626C]">
            Ảnh nghi ngờ AI &ge; 85% bị chặn trước khi lưu lên Cloudinary. Ảnh &gt; 60% đến dưới 85%
            vẫn được tải lên nhưng sẽ đánh dấu để Admin xem xét thủ công.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#F7F7F5] px-3 py-2 text-xs">
        <span className="text-[#62626C]">Kết quả kiểm tra ảnh:</span>
        {totalChecked === 0 ? (
          <span className="font-semibold text-[#09080E]">Chưa có ảnh</span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {cleanRealCount > 0 && (
              <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 font-semibold text-[#166534]">
                {cleanRealCount} ảnh thật
              </span>
            )}
            {reviewImagesCount > 0 && (
              <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 font-semibold text-[#92400E]">
                {reviewImagesCount} cần xem xét
              </span>
            )}
            {rejectedAiImages.length > 0 && (
              <span className="rounded-full bg-[#FEE2E2] px-2 py-0.5 font-semibold text-[#991B1B]">
                {rejectedAiImages.length} nghi ngờ AI
              </span>
            )}
          </div>
        )}
      </div>

      {totalChecked > 0 && (
        <ul className="space-y-2" aria-label="Danh sách kết quả kiểm tra AI từng ảnh">
          {realImages.map((img, index) => {
            const aiPct = formatAiProbabilityPercent(img.aiProbability);
            const isReview =
              Boolean(img.needsReview) ||
              (img.aiProbability != null && Number(img.aiProbability) > 0.6);
            return (
              <li
                key={`real-${img.fileUrl || img.fileName}-${index}`}
                className={
                  isReview
                    ? 'flex items-center gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB]/80 p-2.5'
                    : 'flex items-center gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4]/60 p-2.5'
                }
              >
                <img
                  src={img.fileUrl}
                  alt=""
                  aria-hidden="true"
                  className="h-11 w-11 shrink-0 rounded-md border border-[#E5E5E9] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-[#09080E]">
                    {img.fileName || `Ảnh #${index + 1}`}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {isReview ? (
                      <>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                          Cần xem xét{aiPct !== null ? ` · ${aiPct}% nghi ngờ AI` : ''}
                        </span>
                        <span className="text-[11px] text-[#92400E]">
                          Admin sẽ kiểm tra thủ công khi duyệt
                        </span>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                        Ảnh thật
                        {aiPct !== null ? ` · ${aiPct}% nghi ngờ AI` : ''}
                      </span>
                    )}
                  </div>
                </div>
                {onRemoveRealImage && (
                  <button
                    type="button"
                    onClick={() => onRemoveRealImage(index)}
                    className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-[#62626C] transition-colors hover:bg-white hover:text-[#ba1a1a]"
                  >
                    Xóa
                  </button>
                )}
              </li>
            );
          })}

          {rejectedAiImages.map((img, index) => (
            <li
              key={`ai-${img.id || img.fileName}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-2.5"
            >
              {img.previewUrl ? (
                <img
                  src={img.previewUrl}
                  alt=""
                  aria-hidden="true"
                  className="h-11 w-11 shrink-0 rounded-md border border-[#FECACA] object-cover opacity-80"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[#FECACA] bg-white text-[#991B1B]">
                  <span aria-hidden="true" className="material-symbols-outlined text-lg">
                    warning
                  </span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#09080E]">{img.fileName}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEE2E2] px-2 py-0.5 text-[11px] font-bold text-[#991B1B]">
                    Nghi ngờ AI
                    {img.aiPercent !== null && img.aiPercent !== undefined
                      ? ` (${img.aiPercent}%)`
                      : ''}
                  </span>
                  <span className="text-[11px] text-[#7F1D1D]">
                    Không lưu lên máy chủ — vui lòng gỡ bỏ
                  </span>
                </div>
              </div>
              {onRemoveRejectedImage && (
                <button
                  type="button"
                  onClick={() => onRemoveRejectedImage(img.id)}
                  className="shrink-0 rounded-md border border-[#FCA5A5] bg-white px-2 py-1 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#FEE2E2]"
                >
                  Gỡ bỏ
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
