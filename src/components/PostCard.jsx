
import { Link } from 'react-router-dom';
import fallbackImage from '../assets/cleaning-hero.jpg';
import '../styles/news.css';

export function formatPostDate(value) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

export default function PostCard({ post }) {
  const postUrl = `/tin-tuc/${post.slug}`;

  return (
    <article className="cp-news-card">

      <Link
        to={postUrl}
        className="cp-news-card-image"
        aria-label={post.title}
      >
        <img
          src={post.thumbnail_url || fallbackImage}
          alt={post.image_alt || post.title}
          loading="lazy"
          decoding="async"
          width="640"
          height="400"
          onError={event => {
            event.currentTarget.onerror = null;

            if (event.currentTarget.src !== fallbackImage) {
              event.currentTarget.src = fallbackImage;
            }
          }}
        />
      </Link>

      <div className="cp-news-card-body">

        <div className="cp-news-meta">
          <span className="cp-news-category">
            {post.category || 'Tin tức'}
          </span>

          <time dateTime={post.published_at || post.created_at}>
            {formatPostDate(
              post.published_at || post.created_at
            )}
          </time>
        </div>

        <h3 className="cp-news-card-title">
          <Link to={postUrl}>
            {post.title}
          </Link>
        </h3>

        <p className="cp-news-excerpt">
          {post.excerpt}
        </p>

        <Link
          to={postUrl}
          className="cp-news-read-more"
        >
          Xem chi tiết <span aria-hidden="true">→</span>
        </Link>

      </div>
    </article>
  );
}
