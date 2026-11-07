import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import AutoDismissMessage from './AutoDismissMessage';
import { aiChatApi, type AiChatMessage } from '@/services/api/aiChatApi';
import './AIChatWidget.css';

function getErrorMessage(error: unknown) {
  if (isAxiosError<{ detail?: string; message?: string; title?: string }>(error)) {
    return error.response?.data?.detail
      || error.response?.data?.message
      || error.response?.data?.title
      || 'Không thể kết nối với trợ lý AI. Vui lòng thử lại.';
  }
  return error instanceof Error ? error.message : 'Không thể gửi tin nhắn. Vui lòng thử lại.';
}

export default function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messageListRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight });
      inputRef.current?.focus();
    }
  }, [isOpen, loading, messages]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || loading) return;

    const conversation = [...messages.slice(-14), { role: 'user' as const, content }];
    setMessages(conversation);
    setDraft('');
    setError(null);
    setLoading(true);

    try {
      const response = await aiChatApi.sendMessage(conversation);
      if (!response.data.success || !response.data.reply?.trim()) {
        throw new Error(response.data.message || 'Trợ lý AI chưa thể trả lời tin nhắn này.');
      }
      setMessages([...conversation, { role: 'assistant', content: response.data.reply.trim() }]);
    } catch (requestError) {
      console.error('Failed to send AI chat message:', requestError);
      setMessages(messages);
      setDraft(content);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    if (loading) return;
    setMessages([]);
    setError(null);
    setDraft('');
    inputRef.current?.focus();
  };

  return (
    <div className="ai-chat-widget">
      {isOpen && (
        <section className="ai-chat-panel" aria-label="Trò chuyện với trợ lý AI">
          <header className="ai-chat-header">
            <div className="ai-chat-heading">
              <span className="ai-chat-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42" />
                  <circle cx="12" cy="12" r="5" />
                </svg>
              </span>
              <div>
                <h2>Trợ lý AI</h2>
                <p>Tư vấn dinh dưỡng và sống khỏe</p>
              </div>
            </div>
            <div className="ai-chat-header-actions">
              <button
                type="button"
                className="ai-chat-icon-button"
                aria-label="Bắt đầu cuộc trò chuyện mới"
                title="Cuộc trò chuyện mới"
                disabled={loading || messages.length === 0}
                onClick={handleNewConversation}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
              <button
                type="button"
                className="ai-chat-icon-button"
                aria-label="Đóng cửa sổ chat"
                onClick={() => setIsOpen(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </button>
            </div>
          </header>

          <div className="ai-chat-messages" ref={messageListRef} aria-live="polite">
            {messages.length === 0 && (
              <div className="ai-chat-welcome">
                <span className="ai-chat-welcome-icon" aria-hidden="true">✦</span>
                <h3>Xin chào! Mình có thể giúp gì cho bạn?</h3>
                <p>Hỏi mình về dinh dưỡng, món ăn hoặc thói quen sống khỏe nhé.</p>
              </div>
            )}
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`ai-chat-message ${message.role === 'user' ? 'is-user' : 'is-assistant'}`}
              >
                {message.content}
              </div>
            ))}
            {loading && (
              <div className="ai-chat-message is-assistant ai-chat-typing" role="status">
                <span />
                <span />
                <span />
                <span className="ai-chat-sr-only">AI đang trả lời</span>
              </div>
            )}
            {error && (
              <AutoDismissMessage resetKey={error}>
                <p className="ai-chat-error" role="alert">{error}</p>
              </AutoDismissMessage>
            )}
          </div>

          <form className="ai-chat-form" onSubmit={handleSubmit}>
            <label className="ai-chat-sr-only" htmlFor="ai-chat-input">Tin nhắn</label>
            <input
              id="ai-chat-input"
              ref={inputRef}
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Nhập câu hỏi của bạn..."
              maxLength={2000}
              disabled={loading}
            />
            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              disabled={loading || !draft.trim()}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            </button>
          </form>
          <p className="ai-chat-disclaimer">AI có thể mắc lỗi. Thông tin không thay thế tư vấn y tế.</p>
        </section>
      )}

      <button
        type="button"
        className={`ai-chat-launcher${isOpen ? ' is-open' : ''}`}
        aria-label={isOpen ? 'Đóng chat với trợ lý AI' : 'Chat với trợ lý AI'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          </svg>
        )}
        {!isOpen && <span className="ai-chat-launcher-label">Chat AI</span>}
      </button>
    </div>
  );
}
