import { useEffect, useRef, useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
import {
  aiChatApi,
  type AiChatConversation,
  type AiChatMessage,
} from '@/services/api/aiChatApi';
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
  const [conversations, setConversations] = useState<AiChatConversation[]>([]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [tokenLimitReached, setTokenLimitReached] = useState(false);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const messageListRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    aiChatApi.getConversations()
      .then(({ data }) => setConversations(data))
      .catch((error: unknown) => {
        console.error('Failed to load AI chat history:', error);
        toast.error(getErrorMessage(error));
      });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || suggestions.length > 0) return;

    aiChatApi.getSuggestions()
      .then(({ data }) => setSuggestions(data))
      .catch((error: unknown) => console.error('Failed to load AI chat suggestions:', error));
  }, [isOpen, suggestions.length]);

  useEffect(() => {
    if (isOpen) {
      messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight });
      inputRef.current?.focus();
    }
  }, [isOpen, loading, messages]);

  const sendContent = async (rawContent: string) => {
    const content = rawContent.trim();
    if (!content || loading) return;

    const previousMessages = messages;
    const updatedMessages = [...messages, { role: 'user' as const, content }];
    setMessages(updatedMessages);
    setDraft('');
    setLoading(true);

    try {
      const response = await aiChatApi.sendMessage(conversationId, content);
      if (!response.data.success || !response.data.reply?.trim()) {
        throw new Error(response.data.message || 'Trợ lý AI chưa thể trả lời tin nhắn này.');
      }
      setMessages([...updatedMessages, { role: 'assistant', content: response.data.reply.trim() }]);
      setConversationId(response.data.conversationId);
      setTokenLimitReached(response.data.tokenLimitReached);
      try {
        const { data: updatedConversations } = await aiChatApi.getConversations();
        setConversations(updatedConversations);
      } catch (historyError) {
        console.error('Failed to refresh AI chat history:', historyError);
      }
    } catch (requestError) {
      console.error('Failed to send AI chat message:', requestError);
      setMessages(previousMessages);
      setDraft(content);
      if (isAxiosError(requestError) && requestError.response?.status === 409) {
        setTokenLimitReached(true);
      }
      toast.error(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendContent(draft);
  };

  const handleNewConversation = () => {
    if (loading) return;
    setMessages([]);
    setConversationId(null);
    setTokenLimitReached(false);
    setDraft('');
    setShowHistory(false);
    inputRef.current?.focus();
  };

  const handleOpenConversation = async (id: number) => {
    if (loading) return;
    setLoading(true);
    try {
      const { data } = await aiChatApi.getConversation(id);
      setConversationId(data.conversationId);
      setMessages(data.messages);
      setTokenLimitReached(data.tokenLimitReached);
      setShowHistory(false);
    } catch (error) {
      console.error('Failed to open AI chat conversation:', error);
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConversation = async (id: number) => {
    try {
      await aiChatApi.deleteConversation(id);
      setConversations((current) => current.filter((conversation) => conversation.conversationId !== id));
      if (conversationId === id) handleNewConversation();
    } catch (error) {
      console.error('Failed to delete AI chat conversation:', error);
      toast.error(getErrorMessage(error));
    }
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
                aria-label="Xem lịch sử trò chuyện"
                title="Lịch sử trò chuyện"
                disabled={loading}
                onClick={() => setShowHistory((visible) => !visible)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12a9 9 0 1 0 2.64-6.36L3 8" />
                  <path d="M3 3v5h5m4-1v5l3 2" />
                </svg>
              </button>
              <button
                type="button"
                className="ai-chat-icon-button"
                aria-label="Bắt đầu cuộc trò chuyện mới"
                title="Cuộc trò chuyện mới"
                disabled={loading || (messages.length === 0 && conversationId === null)}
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
            {showHistory ? (
              <div className="ai-chat-history">
                <div className="ai-chat-history-heading">
                  <h3>Lịch sử trò chuyện</h3>
                  <button type="button" onClick={handleNewConversation} disabled={loading}>
                    Cuộc trò chuyện mới
                  </button>
                </div>
                {conversations.length === 0 ? (
                  <p className="ai-chat-history-empty">Chưa có cuộc trò chuyện nào được lưu.</p>
                ) : conversations.map((conversation) => (
                  <div className="ai-chat-history-item" key={conversation.conversationId}>
                    <button
                      type="button"
                      className="ai-chat-history-open"
                      onClick={() => void handleOpenConversation(conversation.conversationId)}
                      disabled={loading}
                    >
                      <span>{conversation.title}</span>
                    </button>
                    <button
                      type="button"
                      className="ai-chat-history-delete"
                      aria-label={`Xóa cuộc trò chuyện ${conversation.title}`}
                      onClick={() => void handleDeleteConversation(conversation.conversationId)}
                      disabled={loading}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="ai-chat-welcome">
                <span className="ai-chat-welcome-icon" aria-hidden="true">✦</span>
                <h3>Xin chào! Mình có thể giúp gì cho bạn?</h3>
                <p>Hỏi mình về dinh dưỡng, món ăn hoặc thói quen sống khỏe nhé.</p>
                {suggestions.length > 0 && (
                  <div className="ai-chat-suggestions" aria-label="Câu hỏi gợi ý">
                    {suggestions.map((suggestion) => (
                      <button
                        type="button"
                        key={suggestion}
                        disabled={loading || tokenLimitReached}
                        onClick={() => void sendContent(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
            {!showHistory && messages.length > 0 && messages.map((message, index) => (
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
          </div>

          {tokenLimitReached && !showHistory && (
            <p className="ai-chat-limit-notice">
              Cuộc trò chuyện đã đạt giới hạn 50.000 token. Hãy bắt đầu cuộc trò chuyện mới.
            </p>
          )}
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
              disabled={loading || tokenLimitReached || showHistory}
            />
            <button
              type="submit"
              aria-label="Gửi tin nhắn"
              disabled={loading || tokenLimitReached || showHistory || !draft.trim()}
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
