/** Tỷ lệ tiền cọc tham gia mặc định (không có cột riêng trong CSDL nên tính theo giá khởi điểm). */
export const DEPOSIT_RATE = 0.1;

export const toNumber = (v) => (v === null || v === undefined || v === '' ? null : Number(v));

export const depositOf = (startingPrice) => {
  const start = toNumber(startingPrice);
  return start ? Math.round(start * DEPOSIT_RATE) : null;
};

export const percentOf = (part, whole) => {
  const p = toNumber(part);
  const w = toNumber(whole);
  if (!p || !w) return null;
  return Math.round((p / w) * 1000) / 10;
};

export const AUCTION_TYPE_LABELS = {
  ENGLISH: 'Đấu giá Anh (Ascending English)',
};

/** "Xuất xứ & niên đại" ghép từ xuất xứ + năm sản xuất. */
export const originAndYear = (origin, year) => [origin, year].filter(Boolean).join(' · ') || null;
