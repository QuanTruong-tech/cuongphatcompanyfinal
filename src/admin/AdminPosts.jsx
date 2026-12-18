
import { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';

import {
  getPosts,
  createPost,
  updatePost,
  deletePost,
  toggleFeatured,
  createSlug,
} from '../lib/posts';

import { supabase } from '../lib/supabase';
import PostEditor from './PostEditor';
import './posts.css';

const EMPTY_POST = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  thumbnail_url: '',
  image_alt: '',
  category: 'Tin công ty',
  author: 'Cường Phát',
  status: 'draft',
  is_featured: false,
  sort_order: 0,
  meta_title: '',
  meta_description: '',
};

const CATEGORIES = [
  'Tin công ty',
  'Kiến thức vệ sinh',
  'Dịch vụ',
  'Dự án',
  'Thiết bị vệ sinh',
];

export default function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_POST });
  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [preview, setPreview] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadPosts() {
    try {
      setLoading(true);
      const data = await getPosts();
      setPosts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  function changeField(name, value) {
    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleTitleChange(value) {
    setForm(previous => ({
      ...previous,
      title: value,
      slug: editingId
        ? previous.slug
        : createSlug(value),
    }));
  }

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_POST });
    setError('');
    setMessage('');
    setPreview(false);
    setShowForm(true);
  }

  function openEdit(post) {
    const fields = Object.fromEntries(
      Object.keys(EMPTY_POST).map(key => [
        key,
        post[key] ?? EMPTY_POST[key],
      ])
    );

    setEditingId(post.id);
    setForm(fields);
    setError('');
    setMessage('');
    setPreview(false);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setPreview(false);
    setEditingId(null);
    setError('');
  }

  async function uploadThumbnail(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');

    const allowed = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    if (!allowed[file.type]) {
      setError('Chỉ hỗ trợ JPG, PNG và WebP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh không được vượt quá 5MB.');
      return;
    }

    try {
      setUploading(true);

      const path =
        `thumbnails/${crypto.randomUUID()}.${allowed[file.type]}`;

      const { error: uploadError } = await supabase.storage
        .from('website-media')
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('website-media')
        .getPublicUrl(path);

      changeField('thumbnail_url', data.publicUrl);

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (saving || uploading) return;

    setError('');
    setMessage('');

    if (!form.title.trim()) {
      setError('Vui lòng nhập tiêu đề bài viết.');
      return;
    }

    const slug = createSlug(form.slug || form.title);

    if (!slug) {
      setError('Slug không hợp lệ.');
      return;
    }

    const safeContent = DOMPurify.sanitize(form.content);

    if (form.status === 'published') {
      const doc = new DOMParser()
        .parseFromString(safeContent, 'text/html');

      if (!doc.body.textContent.trim()) {
        setError('Bài xuất bản cần có nội dung.');
        return;
      }

      if (!form.thumbnail_url.trim()) {
        setError('Vui lòng thêm ảnh đại diện.');
        return;
      }

      if (!form.image_alt.trim()) {
        setError('Vui lòng nhập mô tả ảnh đại diện.');
        return;
      }
    }

    if (form.thumbnail_url.trim()) {
      try {
        const url = new URL(form.thumbnail_url);

        if (url.protocol !== 'https:') {
          throw new Error();
        }
      } catch {
        setError('URL ảnh đại diện phải là HTTPS hợp lệ.');
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        slug,
        content: safeContent,
        sort_order: Number(form.sort_order) || 0,
        meta_title: form.meta_title.trim() || form.title.trim(),
        meta_description:
          form.meta_description.trim() || form.excerpt.trim(),
      };

      if (editingId) {
        await updatePost(editingId, payload);
      } else {
        await createPost(payload);
      }

      closeForm();
      setMessage('Đã lưu bài viết thành công.');
      await loadPosts();

    } catch (err) {
      if (err.code === '23505') {
        setError('Slug đã tồn tại. Hãy chọn đường dẫn khác.');
      } else {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(post) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa bài viết "${post.title}" không?`
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      setError('');
      await deletePost(post.id);
      setMessage('Đã xóa bài viết.');
      await loadPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleFeatured(post) {
    try {
      setSaving(true);
      setError('');

      await toggleFeatured(
        post.id,
        !post.is_featured
      );

      setMessage('Đã cập nhật trạng thái nổi bật.');
      await loadPosts();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const filteredPosts = posts.filter(post => {
    const keyword = search.toLowerCase().trim();

    const matchesSearch =
      post.title?.toLowerCase().includes(keyword) ||
      post.category?.toLowerCase().includes(keyword);

    const matchesStatus =
      statusFilter === 'all' ||
      post.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const publishedCount = posts.filter(
    post => post.status === 'published'
  ).length;

  const draftCount = posts.filter(
    post => post.status === 'draft'
  ).length;

  return (
    <div className="cp-posts-page">

      <div className="cp-posts-heading">
        <div>
          <h1>Quản lý bài viết</h1>
          <p>Quản lý tin tức và nội dung website.</p>
        </div>

        {!showForm && (
          <button
            className="cp-post-primary"
            onClick={openCreate}
          >
            + Thêm bài viết
          </button>
        )}
      </div>

      {error && (
        <div className="cp-post-error">{error}</div>
      )}

      {message && (
        <div className="cp-post-success">{message}</div>
      )}

      {!showForm ? (
        <>
          <div className="cp-post-stats">
            <div className="cp-post-stat">
              <span>Tổng bài viết</span>
              <strong>{posts.length}</strong>
            </div>

            <div className="cp-post-stat">
              <span>Đã xuất bản</span>
              <strong>{publishedCount}</strong>
            </div>

            <div className="cp-post-stat">
              <span>Bản nháp</span>
              <strong>{draftCount}</strong>
            </div>
          </div>

          <div className="cp-post-panel">

            <div className="cp-post-filters">
              <input
                type="search"
                placeholder="Tìm kiếm bài viết..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="published">Đã xuất bản</option>
                <option value="draft">Bản nháp</option>
              </select>
            </div>

            {loading ? (
              <p>Đang tải bài viết...</p>
            ) : filteredPosts.length === 0 ? (
              <div className="cp-post-empty">
                <h3>Không có bài viết</h3>
                <p>Hãy tạo bài viết hoặc thay đổi bộ lọc.</p>

                <button
                  className="cp-post-primary"
                  onClick={openCreate}
                >
                  Thêm bài viết
                </button>
              </div>
            ) : (
              <div className="cp-post-table-wrap">
                <table className="cp-post-table">
                  <thead>
                    <tr>
                      <th>Bài viết</th>
                      <th>Danh mục</th>
                      <th>Trạng thái</th>
                      <th>Nổi bật</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPosts.map(post => (
                      <tr key={post.id}>
                        <td>
                          <div className="cp-post-item">
                            {post.thumbnail_url ? (
                              <img
                                src={post.thumbnail_url}
                                alt={post.image_alt || ''}
                              />
                            ) : (
                              <div className="cp-post-no-image">
                                Chưa có ảnh
                              </div>
                            )}

                            <div>
                              <strong>{post.title}</strong>
                              <small>{post.slug}</small>
                            </div>
                          </div>
                        </td>

                        <td>{post.category}</td>

                        <td>
                          <span className={
                            `cp-post-status ${post.status}`
                          }>
                            {post.status === 'published'
                              ? 'Đã xuất bản'
                              : 'Bản nháp'}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            disabled={saving}
                            className="cp-post-star"
                            aria-label="Thay đổi trạng thái nổi bật"
                            aria-pressed={post.is_featured}
                            onClick={() => handleFeatured(post)}
                          >
                            {post.is_featured ? '★' : '☆'}
                          </button>
                        </td>

                        <td>
                          <div className="cp-post-actions">
                            <button
                              className="cp-post-secondary"
                              onClick={() => openEdit(post)}
                            >
                              Sửa
                            </button>

                            <button
                              className="cp-post-danger"
                              disabled={saving}
                              onClick={() => handleDelete(post)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSave}>

          <div className="cp-post-form-heading">
            <h2>
              {editingId
                ? 'Chỉnh sửa bài viết'
                : 'Tạo bài viết mới'}
            </h2>

            <button
              type="button"
              className="cp-post-secondary"
              disabled={saving || uploading}
              onClick={closeForm}
            >
              Quay lại
            </button>
          </div>

          <div className="cp-post-form-grid">

            <div className="cp-post-main">

              <div className="cp-post-panel">
                <h3>Thông tin bài viết</h3>

                <label>Tiêu đề *</label>
                <input
                  required
                  value={form.title}
                  onChange={e => handleTitleChange(e.target.value)}
                  placeholder="Nhập tiêu đề bài viết"
                />

                <label>Đường dẫn (Slug) *</label>
                <input
                  required
                  value={form.slug}
                  onChange={e => changeField('slug', e.target.value)}
                />

                <small className="cp-post-hint">
                  /tin-tuc/{createSlug(form.slug)}
                </small>

                <label>Mô tả ngắn</label>
                <textarea
                  rows={4}
                  value={form.excerpt}
                  onChange={e => changeField('excerpt', e.target.value)}
                />
              </div>

              <div className="cp-post-panel">
                <div className="cp-post-form-heading">
                  <h3>Nội dung bài viết</h3>

                  <button
                    type="button"
                    className="cp-post-secondary"
                    onClick={() => setPreview(!preview)}
                  >
                    {preview ? 'Soạn thảo' : 'Xem trước'}
                  </button>
                </div>

                {preview ? (
                  <article
                    className="cp-post-preview"
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(form.content),
                    }}
                  />
                ) : (
                  <PostEditor
                    value={form.content}
                    onChange={value => changeField('content', value)}
                  />
                )}
              </div>

              <div className="cp-post-panel">
                <h3>Tối ưu SEO</h3>

                <label>Meta Title</label>
                <input
                  value={form.meta_title}
                  onChange={e => changeField('meta_title', e.target.value)}
                />

                <small className="cp-post-hint">
                  {form.meta_title.length} ký tự — gợi ý khoảng 50–60
                </small>

                <label>Meta Description</label>
                <textarea
                  rows={3}
                  value={form.meta_description}
                  onChange={e => changeField(
                    'meta_description',
                    e.target.value
                  )}
                />

                <small className="cp-post-hint">
                  {form.meta_description.length} ký tự — gợi ý khoảng 150–160
                </small>

                <div className="cp-post-seo-preview">
                  <small>Xem trước kết quả tìm kiếm</small>

                  <h4>{form.meta_title || form.title}</h4>

                  <span>/tin-tuc/{createSlug(form.slug)}</span>

                  <p>{form.meta_description || form.excerpt}</p>
                </div>
              </div>

            </div>

            <aside className="cp-post-sidebar">

              <div className="cp-post-panel">
                <h3>Xuất bản</h3>

                <label>Trạng thái</label>
                <select
                  value={form.status}
                  onChange={e => changeField('status', e.target.value)}
                >
                  <option value="draft">Bản nháp</option>
                  <option value="published">Xuất bản</option>
                </select>

                <label className="cp-post-checkbox">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={e => changeField(
                      'is_featured',
                      e.target.checked
                    )}
                  />
                  Bài viết nổi bật
                </label>

                <label>Thứ tự hiển thị</label>
                <input
                  type="number"
                  min="0"
                  value={form.sort_order}
                  onChange={e => changeField('sort_order', e.target.value)}
                />

                <button
                  type="submit"
                  className="cp-post-primary cp-post-full"
                  disabled={saving || uploading}
                >
                  {saving
                    ? 'Đang lưu...'
                    : form.status === 'published'
                      ? 'Lưu và xuất bản'
                      : 'Lưu bản nháp'}
                </button>
              </div>

              <div className="cp-post-panel">
                <h3>Ảnh đại diện</h3>

                {form.thumbnail_url && (
                  <img
                    className="cp-post-thumbnail"
                    src={form.thumbnail_url}
                    alt={form.image_alt || ''}
                  />
                )}

                <label>Tải ảnh lên</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={uploadThumbnail}
                  disabled={uploading || saving}
                />

                {uploading && <p>Đang tải ảnh...</p>}

                <label>Hoặc nhập URL ảnh</label>
                <input
                  value={form.thumbnail_url}
                  onChange={e => changeField(
                    'thumbnail_url',
                    e.target.value
                  )}
                  placeholder="https://..."
                />

                <label>Alt Text</label>
                <input
                  value={form.image_alt}
                  onChange={e => changeField('image_alt', e.target.value)}
                  placeholder="Mô tả nội dung hình ảnh"
                />

                <button
                  type="button"
                  className="cp-post-secondary cp-post-full"
                  onClick={() => changeField('thumbnail_url', '')}
                >
                  Bỏ ảnh đại diện
                </button>
              </div>

              <div className="cp-post-panel">
                <h3>Phân loại</h3>

                <label>Danh mục</label>
                <select
                  value={form.category}
                  onChange={e => changeField('category', e.target.value)}
                >
                  {CATEGORIES.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <label>Tác giả</label>
                <input
                  value={form.author}
                  onChange={e => changeField('author', e.target.value)}
                />
              </div>

            </aside>

          </div>
        </form>
      )}

    </div>
  );
}
