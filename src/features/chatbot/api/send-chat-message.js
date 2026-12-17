import { useMutation } from '@tanstack/react-query';

import { api } from '@/lib/api-client';

// api-client trả body { statusCode, message, data }; lấy phần data.
const unwrap = (res) => (res && typeof res === 'object' && 'data' in res ? res.data : res);

const post = (message, sessionId) =>
  api.post('/chatbot/chat', { message, sessionId }, { skipErrorNotification: true });

/**
 * POST /api/chatbot/chat (công khai, cả khách và người đã đăng nhập).
 * Trả về { status, route, answer, citations[], legal_references[], verified, disclaimer, reason }.
 * status: GROUNDED | GENERAL_KNOWLEDGE | ABSTAINED | BLOCKED | OUT_OF_SCOPE | RATE_LIMITED | FALLBACK.
 */
export const sendChatMessage = async ({ message, sessionId }) => {
  try {
    return unwrap(await post(message, sessionId));
  } catch (error) {
    // Token cũ hết hạn: api-client đã xóa token, gửi lại một lần dưới dạng khách.
    if (error?.response?.status === 401) {
      return unwrap(await post(message, sessionId));
    }
    throw error;
  }
};

export const useSendChatMessage = ({ mutationConfig } = {}) =>
  useMutation({ mutationFn: sendChatMessage, ...mutationConfig });
