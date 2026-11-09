import React, { useCallback, useEffect, useState } from 'react';
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { useAuth } from '@/contexts/AuthContext';
import UserLayout from '@/layouts/UserLayout';
import { API_BASE_URL } from '@/constants/api';
import AutoDismissMessage from '@/components/common/AutoDismissMessage';
import { toast } from 'sonner';
import {
  communityApi,
  type CommunityPost,
  type ReactionType,
} from '@/services/api/communityApi';
import './community.css';

const rssToJsonUrl = 'https://rss2json.vercel.app/api';
const healthyFoodSearch =
  '("thực phẩm giàu dinh dưỡng" OR "thực phẩm tốt cho sức khỏe" OR "dinh dưỡng lành mạnh") (site:laodong.vn OR site:tuoitre.vn OR site:vnexpress.net OR site:suckhoedoisong.vn OR site:vov.vn OR site:thanhnien.vn) when:30d';
const healthyFoodFeedUrl = new URL('https://news.google.com/rss/search');
healthyFoodFeedUrl.searchParams.set('q', healthyFoodSearch);
healthyFoodFeedUrl.searchParams.set('hl', 'vi');
healthyFoodFeedUrl.searchParams.set('gl', 'VN');
healthyFoodFeedUrl.searchParams.set('ceid', 'VN:vi');
const healthyFoodFeed =
  healthyFoodFeedUrl.toString();
const newsSources = [
  {
    id: 'healthy-food-news',
    title: 'Tin dinh dưỡng · Google Tin tức',
    feedUrl: healthyFoodFeed,
  },
] as const;

interface NewsArticle {
  title: string;
  url: string;
  lastModified?: string | null;
  summary?: string | null;
  content?: string | null;
  pubDate?: string | null;
  thumbnail?: string | null;
  enclosure?: { url?: string | null } | null;
  imageUrl?: string;
}

interface NewsSourceState {
  id: string;
  title: string;
  status: 'loading' | 'loaded' | 'error';
  articles: NewsArticle[];
  error?: string;
}

interface RssToJsonResponse {
  channel: { title?: string | null };
  items?: NewsArticle[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNewsArticle(value: unknown): value is NewsArticle {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.title === 'string' &&
    typeof value.url === 'string' &&
    (value.lastModified === undefined ||
      value.lastModified === null ||
      typeof value.lastModified === 'string') &&
    (value.summary === undefined || value.summary === null || typeof value.summary === 'string') &&
    (value.content === undefined || value.content === null || typeof value.content === 'string') &&
    (value.pubDate === undefined || value.pubDate === null || typeof value.pubDate === 'string') &&
    (value.thumbnail === undefined || value.thumbnail === null || typeof value.thumbnail === 'string') &&
    (value.enclosure === undefined ||
      value.enclosure === null ||
      (isRecord(value.enclosure) &&
        (value.enclosure.url === undefined ||
          value.enclosure.url === null ||
          typeof value.enclosure.url === 'string')))
  );
}

function isRssToJsonResponse(value: unknown): value is RssToJsonResponse {
  return (
    isRecord(value) &&
    isRecord(value.channel) &&
    (value.channel.title === undefined ||
      value.channel.title === null ||
      typeof value.channel.title === 'string') &&
    (value.items === undefined ||
      (Array.isArray(value.items) && value.items.every(isNewsArticle)))
  );
}

function getSafeArticleUrl(link: string): string | null {
  try {
    const url = new URL(link);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function formatPublishedDate(pubDate: string | null | undefined): string | null {
  if (!pubDate) {
    return null;
  }

  const date = new Date(pubDate);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function getArticleImageUrl(article: NewsArticle): string | null {
  const imageUrl = article.thumbnail || article.enclosure?.url;
  return imageUrl ? getSafeArticleUrl(imageUrl) : null;
}

function isHealthyFoodArticle(article: NewsArticle): boolean {
  const title = article.title.toLocaleLowerCase('vi');
  const matchesHealthyFoodTopic =
    /dinh dưỡng|thực phẩm|món ăn|ăn uống|bữa ăn|ăn sáng|trái cây|vitamin|protein|chất xơ|đường huyết|tim mạch|lợi ích|tốt cho|chế độ ăn|calo|muối|thức uống|(?:^|[^\p{L}\p{M}])(?:rau|củ|quả|cá|thịt|trứng|sữa|đậu|hạt|lạc|gan)(?=$|[^\p{L}\p{M}])/iu.test(
      title,
    );
  const isFoodSafetyIncident =
    /ngộ độc|vi phạm an toàn thực phẩm|không rõ nguồn gốc|bị xử phạt|ra mắt|thương hiệu|sự nghiệp/.test(
      title,
    );

  return matchesHealthyFoodTopic && !isFoodSafetyIncident;
}

function isRecentArticle(pubDate: string | undefined): boolean {
  if (!pubDate) {
    return false;
  }

  const publishedAt = Date.parse(pubDate);
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return Number.isFinite(publishedAt) && publishedAt >= thirtyDaysAgo;
}

interface EmptyStateProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({ title, description, icon }) => (
  <div className="community-empty-state">
    <div className="community-empty-icon" aria-hidden="true">
      {icon}
    </div>
    <h3>{title}</h3>
    <p>{description}</p>
  </div>
);

const reactions: { type: ReactionType; label: string; emoji: string }[] = [
  { type: 'like', label: 'Thích', emoji: '👍' },
  { type: 'love', label: 'Yêu thích', emoji: '❤️' },
  { type: 'haha', label: 'Haha', emoji: '😂' },
  { type: 'wow', label: 'Wow', emoji: '😮' },
  { type: 'sad', label: 'Buồn', emoji: '😢' },
  { type: 'angry', label: 'Phẫn nộ', emoji: '😡' },
];

const maxCommunityImageSize = 5 * 1024 * 1024;

function getHubUrl(): string {
  const url = new URL(API_BASE_URL);
  url.pathname = `${url.pathname.replace(/\/api\/?$/i, '').replace(/\/$/, '')}/hubs/community`;
  return url.toString();
}

function getCommunityImageUrl(imagePath: string): string {
  const apiRoot = new URL(API_BASE_URL);
  apiRoot.pathname = `${apiRoot.pathname.replace(/\/api\/?$/i, '').replace(/\/$/, '')}/`;
  return new URL(imagePath.replace(/^\/+/, ''), apiRoot).toString();
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error.response;
    if (typeof response === 'object' && response !== null && 'data' in response) {
      const data = response.data;
      if (typeof data === 'object' && data !== null && 'message' in data &&
        typeof data.message === 'string') {
        return data.message;
      }
    }
  }

  return error instanceof Error ? error.message : 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export const CommunityPage: React.FC = () => {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [communityError, setCommunityError] = useState('');
  const [postContent, setPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [commentContent, setCommentContent] = useState<Record<number, string>>({});
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [submittingCommentId, setSubmittingCommentId] = useState<number | null>(null);
  const [connectionState, setConnectionState] = useState<'connecting' | 'connected' | 'disconnected'>(
    'connecting',
  );
  const [sourceStates, setSourceStates] = useState<NewsSourceState[]>(
    newsSources.map((source) => ({
      id: source.id,
      title: source.title,
      status: 'loading',
      articles: [],
    })),
  );

  const loadPosts = useCallback(async () => {
    try {
      const result = await communityApi.getPosts();
      setPosts(result);
      setCommunityError('');
    } catch (error) {
      setCommunityError(getErrorMessage(error));
    } finally {
      setIsLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null);
      return;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  useEffect(() => {
    if (!token) {
      setConnectionState('disconnected');
      return;
    }

    let active = true;
    const connection = new HubConnectionBuilder()
      .withUrl(getHubUrl(), { accessTokenFactory: () => token })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on('CommunityUpdated', () => {
      void loadPosts();
    });
    connection.onreconnecting(() => {
      if (active) {
        setConnectionState('connecting');
      }
    });
    connection.onreconnected(() => {
      if (active) {
        setConnectionState('connected');
        void loadPosts();
      }
    });
    connection.onclose(() => {
      if (active) {
        setConnectionState('disconnected');
      }
    });

    void connection.start()
      .then(() => {
        if (active) {
          setConnectionState('connected');
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setConnectionState('disconnected');
          setCommunityError(`Không thể kết nối cập nhật trực tiếp: ${getErrorMessage(error)}`);
        }
      });

    return () => {
      active = false;
      void connection.stop();
    };
  }, [loadPosts, token]);

  const submitPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!postContent.trim() && !selectedImage) {
      return;
    }

    setIsSubmittingPost(true);
    setCommunityError('');
    try {
      await communityApi.createPost(postContent.trim(), selectedImage);
      setPostContent('');
      setSelectedImage(null);
      await loadPosts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSubmittingPost(false);
    }
  };

  const submitComment = async (event: React.FormEvent<HTMLFormElement>, postId: number) => {
    event.preventDefault();
    const content = commentContent[postId]?.trim();
    if (!content) {
      return;
    }

    setSubmittingCommentId(postId);
    setCommunityError('');
    try {
      await communityApi.addComment(postId, content);
      setCommentContent((current) => ({ ...current, [postId]: '' }));
      await loadPosts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmittingCommentId(null);
    }
  };

  const toggleReaction = async (postId: number, reaction: ReactionType) => {
    setCommunityError('');
    try {
      await communityApi.toggleReaction(postId, reaction);
      await loadPosts();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const loadArticles = useCallback(async () => {
    setSourceStates(
      newsSources.map((source) => ({
        id: source.id,
        title: source.title,
        status: 'loading',
        articles: [],
      })),
    );

    const results = await Promise.all(
      newsSources.map(async (source): Promise<NewsSourceState> => {
        try {
          const url = new URL(rssToJsonUrl);
          url.searchParams.set('url', source.feedUrl);

          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`Nguồn tin phản hồi lỗi ${response.status}.`);
          }

          const payload: unknown = await response.json();
          if (!isRssToJsonResponse(payload)) {
            throw new Error('Dữ liệu bài viết trả về không hợp lệ.');
          }
          const articles = (payload.items ?? [])
            .map((article) => ({
              ...article,
              url: getSafeArticleUrl(article.url) ?? '',
              pubDate: article.pubDate || article.lastModified || undefined,
              imageUrl: getArticleImageUrl(article) ?? undefined,
            }))
            .filter(
              (article) =>
                article.url.length > 0 &&
                isHealthyFoodArticle(article) &&
                isRecentArticle(article.pubDate),
            )
            .sort((first, second) => {
              const firstDate = first.pubDate ? Date.parse(first.pubDate) : 0;
              const secondDate = second.pubDate ? Date.parse(second.pubDate) : 0;
              return secondDate - firstDate;
            })
            .slice(0, 8);

          return { id: source.id, title: source.title, status: 'loaded', articles };
        } catch (error) {
          return {
            id: source.id,
            title: source.title,
            status: 'error',
            articles: [],
            error: error instanceof Error ? error.message : 'Đã xảy ra lỗi khi tải bài viết.',
          };
        }
      }),
    );

    setSourceStates(results);
  }, []);

  useEffect(() => {
    void loadArticles();
  }, [loadArticles]);

  return (
    <UserLayout>
      <div className="community-page">
        <div className="community-container">
          <header className="community-heading">
            <div>
              <span className="community-eyebrow">ĂN KHỎE · KẾT NỐI VÀ LAN TỎA</span>
              <h1>Cộng đồng sức khỏe</h1>
              <p>Cùng chia sẻ hành trình ăn khỏe và sống năng động mỗi ngày.</p>
            </div>
            <div className="community-heading-mark" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none">
                <path d="M24 40V20" />
                <path d="M24 25C13 25 8 19 8 9c10 0 16 5 16 16Z" />
                <path d="M24 31c0-10 5-16 16-16 0 10-6 16-16 16Z" />
              </svg>
            </div>
          </header>

          <div className="community-columns">
            <main className="community-feed" aria-label="Bảng tin cộng đồng">
              <section className="community-feed-card">
                <div className="community-feed-card-heading">
                  <div>
                    <h2>Bảng tin cộng đồng</h2>
                    <p>Những câu chuyện và chia sẻ từ các thành viên</p>
                  </div>
                  <span className={`community-live-status ${connectionState}`} role="status">
                    {connectionState === 'connected'
                      ? 'Đang trực tiếp'
                      : connectionState === 'connecting'
                        ? 'Đang kết nối'
                        : 'Ngoại tuyến'}
                  </span>
                </div>
                <form className="community-composer" onSubmit={submitPost}>
                  <div className="community-composer-author">
                    <span className="community-avatar" aria-hidden="true">
                      {user?.fullName?.charAt(0).toLocaleUpperCase('vi') ?? 'B'}
                    </span>
                    <span>Chia sẻ cùng cộng đồng</span>
                  </div>
                  <textarea
                    aria-label="Nội dung bài viết"
                    maxLength={5000}
                    onChange={(event) => setPostContent(event.target.value)}
                    placeholder="Bạn muốn chia sẻ điều gì về hành trình sống khỏe?"
                    value={postContent}
                  />
                  {imagePreviewUrl && (
                    <div className="community-image-preview">
                      <img src={imagePreviewUrl} alt="Ảnh xem trước bài đăng" />
                      <button
                        type="button"
                        onClick={() => setSelectedImage(null)}
                        aria-label="Gỡ ảnh khỏi bài đăng"
                      >
                        ×
                      </button>
                    </div>
                  )}
                  <div className="community-composer-footer">
                    <div className="community-composer-actions">
                      <label className="community-image-picker">
                        <span aria-hidden="true">▧</span>
                        Ảnh
                        <input
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          aria-label="Chọn ảnh cho bài đăng"
                          type="file"
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0] ?? null;
                            event.currentTarget.value = '';
                            if (file && file.size > maxCommunityImageSize) {
                              setCommunityError('Ảnh không được vượt quá 5 MB.');
                              return;
                            }
                            setCommunityError('');
                            setSelectedImage(file);
                          }}
                        />
                      </label>
                      <span>{postContent.length}/5000</span>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmittingPost || (!postContent.trim() && !selectedImage)}
                    >
                      {isSubmittingPost ? 'Đang đăng...' : 'Đăng bài'}
                    </button>
                  </div>
                </form>

                {communityError && (
                  <AutoDismissMessage resetKey={communityError}>
                    <p className="community-error" role="alert">{communityError}</p>
                  </AutoDismissMessage>
                )}

                {isLoadingPosts ? (
                  <p className="community-posts-message" role="status">Đang tải bài viết...</p>
                ) : posts.length === 0 ? (
                  <EmptyState
                    title="Chưa có bài viết nào"
                    description="Hãy là người đầu tiên chia sẻ câu chuyện hoặc kinh nghiệm sống khỏe."
                    icon={
                      <svg viewBox="0 0 48 48" fill="none">
                        <path d="M11 13.5h26A3.5 3.5 0 0 1 40.5 17v17a3.5 3.5 0 0 1-3.5 3.5H18l-9 5V17a3.5 3.5 0 0 1 3.5-3.5Z" />
                        <path d="M17 22h14M17 29h9" />
                      </svg>
                    }
                  />
                ) : (
                  <div className="community-post-list">
                    {posts.map((post) => (
                      <article className="community-post" key={post.id}>
                        <div className="community-post-author">
                          <span className="community-avatar" aria-hidden="true">
                            {post.authorName.charAt(0).toLocaleUpperCase('vi')}
                          </span>
                          <div>
                            <strong>{post.authorName}</strong>
                            <time dateTime={post.createdAt}>
                              {new Date(post.createdAt).toLocaleString('vi-VN', {
                                dateStyle: 'short',
                                timeStyle: 'short',
                              })}
                            </time>
                          </div>
                        </div>
                        <p className="community-post-content">{post.content}</p>
                        {post.image && (
                          <img
                            className="community-post-image"
                            src={getCommunityImageUrl(post.image)}
                            alt={`Ảnh trong bài đăng của ${post.authorName}`}
                            loading="lazy"
                          />
                        )}
                        <div className="community-reactions" aria-label="Cảm xúc bài viết">
                          {reactions.map((reaction) => {
                            const count = post.reactions.find((item) => item.type === reaction.type)?.count ?? 0;
                            return (
                              <button
                                aria-pressed={post.myReaction === reaction.type}
                                className={post.myReaction === reaction.type ? 'selected' : ''}
                                key={reaction.type}
                                onClick={() => void toggleReaction(post.id, reaction.type)}
                                title={reaction.label}
                                type="button"
                              >
                                <span aria-hidden="true">{reaction.emoji}</span>
                                {count > 0 && <span>{count}</span>}
                              </button>
                            );
                          })}
                        </div>
                        <section className="community-comments" aria-label="Bình luận">
                          <h3>{post.comments.length} bình luận</h3>
                          {post.comments.map((comment) => (
                            <div className="community-comment" key={comment.id}>
                              <span className="community-avatar small" aria-hidden="true">
                                {comment.authorName.charAt(0).toLocaleUpperCase('vi')}
                              </span>
                              <div>
                                <strong>{comment.authorName}</strong>
                                <p>{comment.content}</p>
                              </div>
                            </div>
                          ))}
                          <form
                            className="community-comment-form"
                            onSubmit={(event) => void submitComment(event, post.id)}
                          >
                            <input
                              aria-label="Viết bình luận"
                              maxLength={2000}
                              onChange={(event) =>
                                setCommentContent((current) => ({ ...current, [post.id]: event.target.value }))
                              }
                              placeholder="Viết bình luận..."
                              value={commentContent[post.id] ?? ''}
                            />
                            <button
                              type="submit"
                              disabled={submittingCommentId === post.id || !commentContent[post.id]?.trim()}
                            >
                              Gửi
                            </button>
                          </form>
                        </section>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </main>

            <aside className="community-sidebar" aria-label="Bài viết về dinh dưỡng và thực phẩm">
              <div className="community-news-heading">
                <div>
                  <h2>Ăn ngon, sống khỏe</h2>
                  <p>Bài viết mới về thực phẩm và dinh dưỡng</p>
                </div>
                <button
                  type="button"
                  className="community-news-refresh"
                  onClick={() => void loadArticles()}
                  aria-label="Tải lại bài viết"
                  title="Tải lại bài viết"
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M20 7v5h-5M4 17v-5h5" />
                    <path d="M6.1 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 11.9-3" />
                  </svg>
                </button>
              </div>

              {sourceStates.map((source) => (
                <section className="community-side-card community-news-card" key={source.id}>
                  <div className="community-side-heading">
                    <h3>{source.title}</h3>
                    <span className="community-news-source-mark" aria-hidden="true">↗</span>
                  </div>

                  {source.status === 'loading' && (
                    <p className="community-news-message" role="status">Đang tải bài viết...</p>
                  )}

                  {source.status === 'error' && (
                    <AutoDismissMessage resetKey={source.error}>
                      <div className="community-news-error" role="alert">
                        <p>Không tải được tin từ nguồn này. {source.error}</p>
                        <button type="button" onClick={() => void loadArticles()}>Thử lại</button>
                      </div>
                    </AutoDismissMessage>
                  )}

                  {source.status === 'loaded' && source.articles.length === 0 && (
                    <p className="community-news-message">Nguồn này hiện chưa có bài viết.</p>
                  )}

                  {source.status === 'loaded' && source.articles.length > 0 && (
                    <ul className="community-news-list">
                      {source.articles.map((article) => (
                        <li key={article.url}>
                          <a
                            href={article.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={article.imageUrl ? 'with-image' : undefined}
                          >
                            {article.imageUrl && (
                              <img
                                className="community-news-image"
                                src={article.imageUrl}
                                alt=""
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.hidden = true;
                                }}
                              />
                            )}
                            <span className="community-news-content">
                              <span className="community-news-title">{article.title}</span>
                              {formatPublishedDate(article.pubDate) && (
                                <span className="community-news-date">
                                  {formatPublishedDate(article.pubDate)}
                                </span>
                              )}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
              <p className="community-news-attribution">
                Tin được tìm từ Google Tin tức, cập nhật theo bài đăng mới. Chọn bài để đọc tại báo gốc.
              </p>
            </aside>
          </div>
        </div>
      </div>
    </UserLayout>
  );
};

export default CommunityPage;
