
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';

import {
  getPostBySlug,
  getPublishedPosts,
} from '../lib/posts';

import PageSEO, { SITE_URL } from '../components/PageSEO';
import PostCard, {
  formatPostDate,
} from '../components/PostCard';

import '../styles/news.css';

export default function PostDetailPage() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    window.scrollTo(0, 0);

    async function loadPost() {
      setLoading(true);
      setError('');
      setPost(null);
      setRelatedPosts([]);

      try {
        const data = await getPostBySlug(slug);

        if (ignore) return;

        setPost(data);
        setLoading(false);

        if (data) {
          try {
            const allPosts = await getPublishedPosts();

            const related = allPosts
              .filter(item => item.id !== data.id)
              .sort((a, b) => {
                return (
                  Number(b.category === data.category) -
                  Number(a.category === data.category)
                );
              })
              .slice(0, 3);

            if (!ignore) {
              setRelatedPosts(related);
            }
          } catch (relatedError) {
            console.error(relatedError);
          }
        }

      } catch (err) {
        console.error(err);

        if (!ignore) {
          setError('Không thể tải bài viết.');
          setLoading(false);
        }
      }
    }

    loadPost();

    return () => {
      ignore = true;
    };
  }, [slug]);

  const safeContent = useMemo(() => {
    return DOMPurify.sanitize(post?.content || '', {
      USE_PROFILES: { html: true },
      FORBID_TAGS: [
        'script',
        'iframe',
        'object',
        'embed',
        'form',
        'style',
      ],
    });
  }, [post?.content]);

  const articleSchema = useMemo(() => {
    if (!post) return null;

    const url = `${SITE_URL}/tin-tuc/${post.slug}`;

    return {
      '@context': 'https://schema.org',
      '@type': 'Article',

      headline: post.title,

      description:
        post.meta_description || post.excerpt || '',

      ...(post.thumbnail_url
        ? { image: [post.thumbnail_url] }
        : {}),

      ...(post.published_at
        ? { datePublished: post.published_at }
        : {}),

      dateModified:
        post.updated_at || post.created_at,

      author: {
        '@type': 'Organization',
        name: post.author || 'Cường Phát',
      },

      publisher: {
        '@type': 'Organization',
        name: 'Cường Phát',
        url: SITE_URL,
      },

      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
      },

      inLanguage: 'vi-VN',
    };
  }, [post]);

  if (loading) {
    return (
      <main className="cp-news-container cp-news-content">
        <div className="cp-news-skeleton cp-news-detail-skeleton" />
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="cp-news-container cp-news-content">

        <PageSEO
          title={
            error
              ? 'Không thể tải bài viết | Cường Phát'
              : 'Không tìm thấy bài viết | Cường Phát'
          }
          description=""
          path={`/tin-tuc/${slug}`}
          noindex
        />

        <div className="cp-news-empty">
          <h1>
            {error || 'Không tìm thấy bài viết'}
          </h1>

          <p>
            Bài viết có thể chưa được xuất bản
            hoặc không còn tồn tại.
          </p>

          <Link
            to="/tin-tuc"
            className="cp-news-view-all"
          >
            Quay lại tin tức
          </Link>
        </div>

      </main>
    );
  }

  const seoTitle =
    post.meta_title || `${post.title} | Cường Phát`;

  return (
    <main className="cp-post-detail-page">

      <PageSEO
        title={seoTitle}
        description={
          post.meta_description || post.excerpt || ''
        }
        path={`/tin-tuc/${post.slug}`}
        image={post.thumbnail_url}
        type="article"
        schema={articleSchema}
      />

      <div className="cp-news-container">

        <nav
          className="cp-news-breadcrumb"
          aria-label="Đường dẫn"
        >
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <Link to="/tin-tuc">Tin tức</Link>
          <span>/</span>
          <span>{post.title}</span>
        </nav>

        <div className="cp-article-layout">

          <article className="cp-article-main">

            <header className="cp-article-header">

              <span className="cp-news-category">
                {post.category || 'Tin tức'}
              </span>

              <h1>{post.title}</h1>

              <div className="cp-article-meta">
                <time dateTime={
                  post.published_at || post.created_at
                }>
                  {formatPostDate(
                    post.published_at || post.created_at
                  )}
                </time>

                <span>•</span>

                <span>
                  {post.author || 'Cường Phát'}
                </span>
              </div>

            </header>

            {post.excerpt && (
              <p className="cp-article-intro">
                {post.excerpt}
              </p>
            )}

            {post.thumbnail_url && (
              <img
                className="cp-article-cover"
                src={post.thumbnail_url}
                alt={post.image_alt || post.title}
                width="1200"
                height="675"
                fetchPriority="high"
              />
            )}

            <div
              className="cp-article-content"
              dangerouslySetInnerHTML={{
                __html: safeContent,
              }}
            />

            <div className="cp-article-bottom">

              <Link to="/tin-tuc">
                ← Quay lại danh sách tin tức
              </Link>

            </div>

          </article>

          <aside className="cp-article-sidebar">

            {relatedPosts.length > 0 && (
              <section className="cp-related-posts">

                <h2>Bài viết liên quan</h2>

                {relatedPosts.map(item => (
                  <PostCard
                    key={item.id}
                    post={item}
                  />
                ))}

              </section>
            )}

            <div className="cp-news-contact-box">

              <h2>Bạn cần tư vấn?</h2>

              <p>
                Liên hệ Cường Phát để tìm hiểu các
                giải pháp vệ sinh công nghiệp phù hợp.
              </p>

              <Link to="/#contact">
                Liên hệ ngay →
              </Link>

            </div>

          </aside>

        </div>

      </div>

    </main>
  );
}
