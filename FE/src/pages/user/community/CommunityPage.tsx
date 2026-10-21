import React, { useCallback, useEffect, useState } from 'react';
import UserLayout from '@/layouts/UserLayout';
import './community.css';

const categories = ['Tất cả bài viết', 'Thảo luận', 'Câu hỏi', 'Hình ảnh'];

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

export const CommunityPage: React.FC = () => {
  const [sourceStates, setSourceStates] = useState<NewsSourceState[]>(
    newsSources.map((source) => ({
      id: source.id,
      title: source.title,
      status: 'loading',
      articles: [],
    })),
  );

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

          <div className="community-toolbar">
            <nav className="community-tabs" aria-label="Danh mục cộng đồng">
              {categories.map((category, index) => (
                <button
                  key={category}
                  type="button"
                  className={`community-tab${index === 0 ? ' active' : ''}`}
                  disabled={index !== 0}
                  title={index === 0 ? undefined : 'Danh mục sẽ khả dụng khi bảng tin được kết nối'}
                >
                  {category}
                </button>
              ))}
            </nav>
            <label className="community-search">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4 4" />
              </svg>
              <input
                type="search"
                aria-label="Tìm kiếm bài viết"
                placeholder="Tìm kiếm bài viết"
                disabled
              />
            </label>
          </div>

          <div className="community-columns">
            <main className="community-feed" aria-label="Bảng tin cộng đồng">
              <section className="community-feed-card">
                <div className="community-feed-card-heading">
                  <div>
                    <h2>Bảng tin cộng đồng</h2>
                    <p>Những câu chuyện và chia sẻ từ các thành viên</p>
                  </div>
                  <span className="community-live-indicator">
                    <span />
                    Cộng đồng
                  </span>
                </div>
                <EmptyState
                  title="Bảng tin đang được chuẩn bị"
                  description="Bài viết và thảo luận sẽ xuất hiện tại đây khi tính năng cộng đồng được kết nối."
                  icon={
                    <svg viewBox="0 0 48 48" fill="none">
                      <path d="M11 13.5h26A3.5 3.5 0 0 1 40.5 17v17a3.5 3.5 0 0 1-3.5 3.5H18l-9 5V17a3.5 3.5 0 0 1 3.5-3.5Z" />
                      <path d="M17 22h14M17 29h9" />
                      <path d="m33 9 1.5 3.5L38 14l-3.5 1.5L33 19l-1.5-3.5L28 14l3.5-1.5L33 9Z" />
                    </svg>
                  }
                />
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
                    <div className="community-news-error" role="alert">
                      <p>Không tải được tin từ nguồn này. {source.error}</p>
                      <button type="button" onClick={() => void loadArticles()}>Thử lại</button>
                    </div>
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
