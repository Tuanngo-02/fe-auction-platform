// Lưu lịch sử chat trong sessionStorage: đóng tab là mất, không lưu lên máy chủ.
const STORAGE_KEY = 'auctionhub.chatbot';
const MAX_MESSAGES = 40;

const newSessionId = () =>
  globalThis.crypto?.randomUUID?.() ?? `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const loadChatSession = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.sessionId && Array.isArray(parsed.messages)) return parsed;
    }
  } catch {
    // sessionStorage bị chặn hoặc dữ liệu hỏng: bắt đầu phiên mới
  }
  return { sessionId: newSessionId(), messages: [] };
};

export const saveChatSession = (session) => {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...session, messages: session.messages.slice(-MAX_MESSAGES) }),
    );
  } catch {
    // bỏ qua khi không lưu được
  }
};

export const resetChatSession = () => {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // bỏ qua
  }
  return { sessionId: newSessionId(), messages: [] };
};

/** Nhãn hiển thị dưới câu trả lời theo status của chatbot. */
export const STATUS_BADGES = {
  GROUNDED: { label: 'Theo tài liệu AuctionHub', className: 'bg-emerald-50 text-emerald-700' },
  GENERAL_KNOWLEDGE: {
    label: 'Pháp luật chung · tham khảo',
    className: 'bg-amber-50 text-amber-700',
  },
  ABSTAINED: { label: 'Chưa có trong tài liệu', className: 'bg-slate-100 text-slate-600' },
  OUT_OF_SCOPE: { label: 'Ngoài phạm vi', className: 'bg-slate-100 text-slate-600' },
  BLOCKED: { label: 'Đã chặn', className: 'bg-red-50 text-red-700' },
  RATE_LIMITED: { label: 'Gửi quá nhanh', className: 'bg-red-50 text-red-700' },
  FALLBACK: { label: 'Tạm gián đoạn', className: 'bg-red-50 text-red-700' },
};

export const SUGGESTED_QUESTIONS = [
  'Làm sao để tham gia một phiên đấu giá?',
  'Tiền đặt cọc được hoàn lại khi nào?',
  'Điều khoản sử dụng quy định gì về hủy đơn?',
];
