const tone = {
  green: 'bg-[#DCFCE7] text-[#166534]',
  yellow: 'bg-[#FEF9C3] text-[#854D0E]',
  red: 'bg-[#FEF2F2] text-[#B91C1C]',
  gray: 'bg-slate-100 text-slate-600',
};

const AUCTION_STATUS = {
  SCHEDULED: { label: 'Sắp diễn ra', className: tone.yellow },
  ACTIVE: { label: 'Đang diễn ra', className: tone.green },
  PAUSED: { label: 'Tạm dừng', className: tone.gray },
  FINISHED: { label: 'Đã kết thúc', className: tone.gray },
  CANCELLED: { label: 'Đã hủy', className: tone.red },
};

const DEPOSIT_STATUS = {
  NONE: { label: 'Chưa đặt cọc', className: tone.gray },
  LOCKED: { label: 'Đã đặt cọc', className: tone.green },
  APPLIED: { label: 'Đã trừ vào đơn hàng', className: tone.green },
  REFUNDED: { label: 'Đã hoàn cọc', className: tone.gray },
  RELEASED: { label: 'Đã hoàn cọc', className: tone.gray },
};

const ELIGIBILITY_STATUS = {
  ELIGIBLE: { label: 'Đủ điều kiện', className: tone.green },
  PENDING_DEPOSIT: { label: 'Chờ đặt cọc', className: tone.yellow },
  CANCELLED: { label: 'Đã hủy đăng ký', className: tone.gray },
};

const metaOf = (map, status) =>
  map[status] || { label: status || 'Không xác định', className: tone.gray };

export const auctionStatusMeta = (status) => metaOf(AUCTION_STATUS, status);
export const depositStatusMeta = (status) => metaOf(DEPOSIT_STATUS, status || 'NONE');
export const eligibilityStatusMeta = (status) => metaOf(ELIGIBILITY_STATUS, status);

/** Đã đủ điều kiện và phiên đang mở: vào được phòng đấu giá. */
export const canEnterLiveRoom = (item) =>
  item.eligibilityStatus === 'ELIGIBLE' && item.auctionStatus === 'ACTIVE';

const isOpenAuction = (item) =>
  item.auctionStatus !== 'FINISHED' && item.auctionStatus !== 'CANCELLED';

/** Chỉ tự hủy được khi chưa khóa cọc (cùng điều kiện với BE); đã cọc thì phải gửi khiếu nại. */
export const canCancelRegistration = (item) =>
  item.eligibilityStatus !== 'CANCELLED' && item.depositStatus !== 'LOCKED' && isOpenAuction(item);

export const mustComplainToStop = (item) =>
  item.eligibilityStatus !== 'CANCELLED' && item.depositStatus === 'LOCKED' && isOpenAuction(item);

const JOINED_ORDER = { ACTIVE: 0, PAUSED: 1, SCHEDULED: 2 };

/** Các phiên người dùng còn đang tham gia (chưa kết thúc, chưa hủy); đang diễn ra và sắp hết giờ đứng trước. */
export const pickJoinedAuctions = (items = [], now = Date.now()) =>
  items
    .filter(
      (item) =>
        item.eligibilityStatus !== 'CANCELLED' &&
        item.auctionStatus in JOINED_ORDER &&
        !(item.auctionStatus === 'ACTIVE' && item.endAt && new Date(item.endAt).getTime() <= now),
    )
    .sort(
      (a, b) =>
        JOINED_ORDER[a.auctionStatus] - JOINED_ORDER[b.auctionStatus] ||
        new Date(a.endAt || 0) - new Date(b.endAt || 0),
    );
