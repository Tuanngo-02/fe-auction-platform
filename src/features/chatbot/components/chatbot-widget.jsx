import { useEffect, useRef, useState } from 'react';

import { useSendChatMessage } from '@/features/chatbot/api/send-chat-message';
import {
  loadChatSession,
  resetChatSession,
  saveChatSession,
  STATUS_BADGES,
  SUGGESTED_QUESTIONS,
} from '@/features/chatbot/utils/chat-session';
import { cn } from '@/utils/cn';

const MAX_LENGTH = 2000;

const WELCOME =
  'Xin chào! Mình là Trợ lý AuctionHub. Bạn có thể hỏi về cách sử dụng website, điều khoản sử dụng, quy chế đấu giá hoặc pháp luật chung liên quan.';

const errorReply = (error) => ({
  role: 'assistant',
  status: 'FALLBACK',
  text:
    error?.response?.status === 400
      ? 'Câu hỏi trống hoặc dài quá 2000 ký tự.'
      : 'Không kết nối được trợ lý lúc này. Bạn vui lòng thử lại sau.',
});

const toAssistantMessage = (data) => ({
  role: 'assistant',
  status: data?.status || 'FALLBACK',
  text: data?.answer || 'Xin lỗi, mình chưa có câu trả lời cho câu hỏi này.',
  citations: Array.isArray(data?.citations) ? data.citations : [],
  legalReferences: Array.isArray(data?.legal_references) ? data.legal_references : [],
  disclaimer: data?.disclaimer || '',
});

const Citations = ({ citations }) => {
  if (!citations?.length) return null;
  // Gộp trích dẫn trùng mục
  const unique = citations.filter(
    (c, i, arr) => arr.findIndex((x) => x.title === c.title && x.section === c.section) === i,
  );
  return (
    <details className="mt-2 text-xs text-[#62626C]">
      <summary className="cursor-pointer select-none font-semibold text-[#FE6807]">
        Nguồn ({unique.length})
      </summary>
      <ul className="mt-1.5 space-y-1.5">
        {unique.map((c) => (
          <li key={c.source_id} className="rounded-md border border-[#E5E5E9] bg-[#F7F7F5] p-2">
            <div className="font-semibold text-[#09080E]">
              {c.title}
              {c.section ? ` · ${c.section}` : ''}
            </div>
            {c.quote && <div className="mt-0.5 line-clamp-3 italic">“{c.quote}”</div>}
          </li>
        ))}
      </ul>
    </details>
  );
};

const LegalReferences = ({ references }) => {
  if (!references?.length) return null;
  return (
    <div className="mt-2 text-xs text-[#62626C]">
      <span className="font-semibold">Văn bản nhắc tới: </span>
      {references.map((r) => [r.document, r.article].filter(Boolean).join(' – ')).join('; ')}
    </div>
  );
};

const MessageBubble = ({ message }) => {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#FE6807] px-3.5 py-2 text-sm text-white">
          {message.text}
        </div>
      </div>
    );
  }
  const badge = message.status ? STATUS_BADGES[message.status] : null;
  return (
    <div className="flex items-end gap-2">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f3039] text-white">
        <span className="material-symbols-outlined text-base">smart_toy</span>
      </div>
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-[#E5E5E9] bg-white px-3.5 py-2 text-sm text-[#09080E] shadow-sm">
        <div className="whitespace-pre-wrap break-words">{message.text}</div>
        <Citations citations={message.citations} />
        <LegalReferences references={message.legalReferences} />
        {message.disclaimer && (
          <div className="mt-2 border-t border-[#E5E5E9] pt-1.5 text-[11px] italic text-[#62626C]">
            {message.disclaimer}
          </div>
        )}
        {badge && (
          <span
            className={cn(
              'mt-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold',
              badge.className,
            )}
          >
            {badge.label}
          </span>
        )}
      </div>
    </div>
  );
};

const TypingIndicator = () => (
  <div className="flex items-end gap-2" aria-label="Trợ lý đang trả lời">
    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2f3039] text-white">
      <span className="material-symbols-outlined text-base">smart_toy</span>
    </div>
    <div className="flex gap-1 rounded-2xl rounded-bl-md border border-[#E5E5E9] bg-white px-3.5 py-3 shadow-sm">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#62626C]"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  </div>
);

/**
 * Nút trợ lý nổi ở góc phải dưới + khung chat.
 * Gắn một lần trong layout (route root). Không cần đăng nhập.
 */
export const ChatbotWidget = () => {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(loadChatSession);
  const [input, setInput] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const sendMessage = useSendChatMessage();

  useEffect(() => {
    saveChatSession(session);
  }, [session]);

  useEffect(() => {
    if (!open) return;
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [open, session.messages.length, sendMessage.isPending]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const append = (message) => setSession((s) => ({ ...s, messages: [...s.messages, message] }));

  const submit = (text) => {
    const message = text.trim();
    if (!message || sendMessage.isPending) return;
    append({ role: 'user', text: message });
    setInput('');
    sendMessage.mutate(
      { message, sessionId: session.sessionId },
      {
        onSuccess: (data) => append(toAssistantMessage(data)),
        onError: (error) => append(errorReply(error)),
      },
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(input);
    }
  };

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-label="Trợ lý AuctionHub"
          className="fixed bottom-24 right-4 z-[60] flex h-[min(600px,calc(100vh-8rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#E5E5E9] bg-[#F7F7F5] shadow-2xl sm:right-6"
        >
          <header className="flex items-center justify-between bg-[#2f3039] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FE6807]">
                <span className="material-symbols-outlined text-xl">smart_toy</span>
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">Trợ lý AuctionHub</div>
                <div className="text-[11px] text-white/60">
                  Hỏi về hướng dẫn, điều khoản, quy chế
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Cuộc trò chuyện mới"
                aria-label="Cuộc trò chuyện mới"
                onClick={() => setSession(resetChatSession())}
                className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="material-symbols-outlined text-xl">refresh</span>
              </button>
              <button
                type="button"
                title="Đóng"
                aria-label="Đóng trợ lý"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span className="material-symbols-outlined text-xl">close</span>
              </button>
            </div>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
            <MessageBubble message={{ role: 'assistant', text: WELCOME }} />
            {session.messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pl-9">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => submit(q)}
                    className="rounded-full border border-[#FE6807]/40 bg-white px-3 py-1 text-xs font-medium text-[#FE6807] transition-colors hover:bg-[#FE6807] hover:text-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {session.messages.map((m, i) => (
              <MessageBubble key={i} message={m} />
            ))}
            {sendMessage.isPending && <TypingIndicator />}
          </div>

          <form
            className="border-t border-[#E5E5E9] bg-white p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit(input);
            }}
          >
            <div className="flex items-end gap-2 rounded-xl border border-[#E5E5E9] px-3 py-2 focus-within:border-[#FE6807] focus-within:ring-1 focus-within:ring-[#FE6807]">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_LENGTH}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Nhập câu hỏi của bạn..."
                aria-label="Câu hỏi"
                className="max-h-28 flex-1 resize-none bg-transparent text-sm text-[#09080E] placeholder-[#62626C]/70 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Gửi"
                disabled={!input.trim() || sendMessage.isPending}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FE6807] text-white transition-colors hover:bg-[#e05800] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-lg">send</span>
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] text-[#62626C]">
              Trợ lý AI có thể sai sót. Thông tin pháp luật chỉ mang tính tham khảo.
            </p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Đóng trợ lý' : 'Mở trợ lý AuctionHub'}
        aria-expanded={open}
        className="fixed bottom-5 right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#FE6807] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#e05800] sm:right-6"
      >
        <span className="material-symbols-outlined text-3xl">{open ? 'close' : 'chat'}</span>
      </button>
    </>
  );
};
