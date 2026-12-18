
import { useEffect, useState } from 'react';

import {
  getPosts,
  toggleFeatured,
  updatePost,
} from '../lib/posts';

import './posts.css';

export default function AdminFeaturedPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadPosts() {
    try {
      setLoading(true);

      const data = await getPosts();

      const published = data
        .filter(post => post.status === 'published')
        .sort((a, b) => {
          return (a.sort_order ?? 0) - (b.sort_order ?? 0);
        });

      setPosts(published);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleToggle(post) {
    try {
      setSaving(true);
      setError('');
      setMessage('');

      await toggleFeatured(
        post.id,
        !post.is_featured
      );

      setMessage('Đã cập nhật tin nổi bật.');
      await loadPosts();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function changeOrder(id, value) {
    setPosts(previous =>
      previous.map(post =>
        post.id === id
          ? { ...post, sort_order: value }
          : post
      )
    );
  }

  async function saveOrder(post) {
    const order = Number(post.sort_order);

    if (!Number.isInteger(order) || order < 0) {
      setError('Thứ tự phải là số nguyên không âm.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setMessage('');

      await updatePost(post.id, {
        sort_order: order,
      });

      setMessage('Đã lưu thứ tự hiển thị.');
      await loadPosts();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const featuredCount = posts.filter(
    post => post.is_featured
  ).length;

  return (
    <div className="cp-posts-page">

      <div className="cp-posts-heading">
        <div>
          <h1>Tin nổi bật</h1>
          <p>Lựa chọn bài viết xuất hiện trên trang chủ.</p>
        </div>
      </div>

      {error && (
        <div className="cp-post-error">{error}</div>
      )}

      {message && (
        <div className="cp-post-success">{message}</div>
      )}

      <div className="cp-post-stats">

        <div className="cp-post-stat">
          <span>Bài đã xuất bản</span>
          <strong>{posts.length}</strong>
        </div>

        <div className="cp-post-stat">
          <span>Tin nổi bật</span>
          <strong>{featuredCount}</strong>
        </div>

        <div className="cp-post-stat">
          <span>Tối đa hiển thị trang chủ</span>
          <strong>4</strong>
        </div>

      </div>

      <div className="cp-post-panel">
        <h3>Danh sách bài viết đã xuất bản</h3>

        <p className="cp-post-hint">
          Thứ tự càng nhỏ thì bài viết càng được ưu tiên.
          Trang chủ dự kiến hiển thị tối đa 4 bài nổi bật.
        </p>

        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : posts.length === 0 ? (
          <div className="cp-post-empty">
            <h3>Chưa có bài viết xuất bản</h3>
            <p>
              Hãy xuất bản bài viết trong mục Quản lý bài viết.
            </p>
          </div>
        ) : (
          <div className="cp-featured-list">

            {posts.map(post => (
              <div
                className="cp-featured-item"
                key={post.id}
              >

                {post.thumbnail_url && (
                  <img
                    src={post.thumbnail_url}
                    alt={post.image_alt || ''}
                  />
                )}

                <div className="cp-featured-info">
                  <h3>{post.title}</h3>
                  <p>{post.category}</p>

                  <label className="cp-post-checkbox">
                    <input
                      type="checkbox"
                      checked={post.is_featured}
                      disabled={saving}
                      onChange={() => handleToggle(post)}
                    />

                    Hiển thị nổi bật
                  </label>
                </div>

                <div className="cp-featured-order">
                  <label>Thứ tự</label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={post.sort_order ?? 0}
                    disabled={saving}
                    onChange={e => changeOrder(
                      post.id,
                      e.target.value
                    )}
                  />

                  <button
                    className="cp-post-secondary"
                    disabled={saving}
                    onClick={() => saveOrder(post)}
                  >
                    Lưu thứ tự
                  </button>
                </div>

              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}
