
import { useEffect, useState } from 'react';

import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Save,
  X,
  Image as ImageIcon
} from 'lucide-react';

import ImageUploader from './ImageUploader';

import {
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBanner
} from '../lib/banners';

const initialForm = {
  title: '',
  description: '',
  image_url: '',
  mobile_image_url: '',
  image_alt: '',
  button_text: 'Tìm hiểu thêm',
  button_link: '',
  sort_order: 0,
  is_active: true
};

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadBanners() {
    try {
      setLoading(true);
      const data = await getBanners();
      setBanners(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBanners();
  }, []);

  function updateField(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function openCreateForm() {
    setForm({
      ...initialForm,
      sort_order: banners.length
        ? Math.max(...banners.map(
            (banner) => banner.sort_order ?? 0
          )) + 1
        : 1
    });

    setEditingId(null);
    setError('');
    setMessage('');
    setFormOpen(true);
  }

  function openEditForm(banner) {
    setForm({
      title: banner.title ?? '',
      description: banner.description ?? '',
      image_url: banner.image_url ?? '',
      mobile_image_url: banner.mobile_image_url ?? '',
      image_alt: banner.image_alt ?? '',
      button_text: banner.button_text ?? '',
      button_link: banner.button_link ?? '',
      sort_order: banner.sort_order ?? 0,
      is_active: banner.is_active ?? true
    });

    setEditingId(banner.id);
    setError('');
    setMessage('');
    setFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(initialForm);
  }

  function validLink(link) {
    if (!link) return true;
    if (/^#[\w-]+$/.test(link)) return true;

    if (link.startsWith('/') && !link.startsWith('//')) {
      return !link.includes('\\');
    }

    try {
      return ['https:', 'http:'].includes(
        new URL(link).protocol
      );
    } catch {
      return false;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setMessage('');

    if (!form.title.trim()) {
      setError('Vui lòng nhập tiêu đề banner.');
      return;
    }

    if (!form.image_url.trim()) {
      setError('Vui lòng chọn hình ảnh banner.');
      return;
    }

    if (
      !validLink(form.image_url.trim()) ||
      !validLink(form.mobile_image_url.trim()) ||
      !validLink(form.button_link.trim())
    ) {
      setError('Đường dẫn hình ảnh hoặc nút bấm không hợp lệ.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        image_url: form.image_url.trim(),
        mobile_image_url: form.mobile_image_url.trim() || null,
        button_link: form.button_link.trim() || null,
        sort_order: Number(form.sort_order)
      };

      if (editingId) {
        await updateBanner(editingId, payload);
        setMessage('Cập nhật banner thành công!');
      } else {
        await createBanner(payload);
        setMessage('Thêm banner thành công!');
      }

      closeForm();
      await loadBanners();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(banner) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa banner "${banner.title}"?`
    );

    if (!confirmed) return;

    setError('');
    setMessage('');
    setSaving(true);

    try {
      await deleteBanner(banner.id);
      setMessage('Đã xóa banner.');
      await loadBanners();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(banner) {
    setError('');
    setMessage('');
    setSaving(true);

    try {
      await toggleBanner(
        banner.id,
        !banner.is_active
      );

      setMessage('Đã cập nhật trạng thái banner.');
      await loadBanners();

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>

      <div className="cp-banner-heading">

        <div className="cp-admin-page-heading">
          <h1>Banner trang chủ</h1>
          <p>
            Quản lý hình ảnh và nội dung trình chiếu.
          </p>
        </div>

        <button
          className="cp-admin-btn primary"
          onClick={openCreateForm}
          disabled={saving || formOpen}
        >
          <Plus size={19} />
          Thêm banner
        </button>

      </div>

      {error && (
        <div className="cp-admin-error">
          {error}
        </div>
      )}

      {message && (
        <div className="cp-admin-success">
          {message}
        </div>
      )}

      <div className="cp-admin-stats">

        <div className="cp-admin-stat-card">
          <ImageIcon size={25} />
          <p>Tổng banner</p>
          <h2>{loading ? '—' : banners.length}</h2>
        </div>

        <div className="cp-admin-stat-card">
          <Eye size={25} />
          <p>Đang hiển thị</p>
          <h2>
            {loading ? '—' : banners.filter(
              (banner) => banner.is_active
            ).length}
          </h2>
        </div>

        <div className="cp-admin-stat-card">
          <EyeOff size={25} />
          <p>Đang ẩn</p>
          <h2>
            {loading ? '—' : banners.filter(
              (banner) => !banner.is_active
            ).length}
          </h2>
        </div>

      </div>

      {formOpen && (
        <section className="cp-admin-panel">

          <div className="cp-admin-panel-heading">

            <h2>
              {editingId
                ? 'Chỉnh sửa banner'
                : 'Thêm banner mới'}
            </h2>

            <button
              type="button"
              className="cp-admin-btn"
              onClick={closeForm}
              disabled={saving}
            >
              <X size={18} />
              Đóng
            </button>

          </div>

          <form
            className="cp-admin-form"
            onSubmit={handleSubmit}
          >

            <label>
              Tiêu đề banner *

              <input
                required
                value={form.title}
                onChange={(e) =>
                  updateField('title', e.target.value)
                }
                placeholder="Dịch vụ vệ sinh công nghiệp"
              />
            </label>

            <label>
              Mô tả

              <textarea
                value={form.description}
                onChange={(e) =>
                  updateField('description', e.target.value)
                }
                placeholder="Nhập nội dung mô tả..."
              />
            </label>

            <div className="cp-banner-form-grid">

              <ImageUploader
                label="Ảnh Desktop *"
                value={form.image_url}
                disabled={saving}
                onChange={(url) =>
                  updateField('image_url', url)
                }
              />

              <ImageUploader
                label="Ảnh Mobile (tùy chọn)"
                value={form.mobile_image_url}
                disabled={saving}
                onChange={(url) =>
                  updateField('mobile_image_url', url)
                }
              />

            </div>

            <label>
              Alt Text — Mô tả ảnh hỗ trợ SEO

              <input
                value={form.image_alt}
                onChange={(e) =>
                  updateField('image_alt', e.target.value)
                }
                placeholder="Mô tả nội dung thực tế của ảnh"
              />
            </label>

            <div className="cp-banner-form-grid">

              <label>
                Nội dung nút bấm

                <input
                  value={form.button_text}
                  onChange={(e) =>
                    updateField('button_text', e.target.value)
                  }
                />
              </label>

              <label>
                Đường dẫn nút bấm

                <input
                  value={form.button_link}
                  onChange={(e) =>
                    updateField('button_link', e.target.value)
                  }
                  placeholder="#services hoặc #contact"
                />
              </label>

            </div>

            <label>
              Thứ tự hiển thị

              <input
                type="number"
                min="0"
                step="1"
                required
                value={form.sort_order}
                onChange={(e) =>
                  updateField('sort_order', e.target.value)
                }
              />
            </label>

            <label className="cp-banner-checkbox">

              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  updateField('is_active', e.target.checked)
                }
              />

              Hiển thị banner trên trang chủ

            </label>

            <div className="cp-admin-actions">

              <button
                type="submit"
                className="cp-admin-btn primary"
                disabled={saving}
              >
                <Save size={18} />

                {saving ? 'Đang lưu...' : 'Lưu banner'}
              </button>

              <button
                type="button"
                className="cp-admin-btn"
                onClick={closeForm}
                disabled={saving}
              >
                Hủy
              </button>

            </div>

          </form>

        </section>
      )}

      <section className="cp-admin-panel">

        <h2>Danh sách banner</h2>

        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : banners.length === 0 ? (

          <div className="cp-banner-empty">

            <ImageIcon size={45} />

            <h3>Chưa có banner nào</h3>

            <p>
              Hãy thêm banner đầu tiên cho website.
            </p>

            <button
              className="cp-admin-btn primary"
              onClick={openCreateForm}
              disabled={formOpen || saving}
            >
              <Plus size={18} />
              Thêm banner
            </button>

          </div>

        ) : (

          <div className="cp-banner-list">

            {banners.map((banner) => (

              <article
                className="cp-banner-card"
                key={banner.id}
              >

                <img
                  className="cp-banner-thumbnail"
                  src={banner.image_url}
                  alt={banner.image_alt || banner.title}
                />

                <div className="cp-banner-info">

                  <h3>{banner.title}</h3>

                  <p>{banner.description}</p>

                  <small>
                    Thứ tự: {banner.sort_order}
                  </small>

                  <div>
                    <span
                      className={`cp-admin-status ${
                        banner.is_active
                          ? 'published'
                          : 'draft'
                      }`}
                    >
                      {banner.is_active
                        ? 'Đang hiển thị'
                        : 'Đang ẩn'}
                    </span>
                  </div>

                  <div className="cp-admin-actions">

                    <button
                      className="cp-admin-btn"
                      disabled={saving}
                      onClick={() => openEditForm(banner)}
                    >
                      <Pencil size={16} />
                      Chỉnh sửa
                    </button>

                    <button
                      className="cp-admin-btn"
                      disabled={saving || formOpen}
                      onClick={() => handleToggle(banner)}
                    >
                      {banner.is_active
                        ? <EyeOff size={16} />
                        : <Eye size={16} />}

                      {banner.is_active ? 'Ẩn' : 'Hiện'}
                    </button>

                    <button
                      className="cp-admin-btn danger"
                      disabled={saving || formOpen}
                      onClick={() => handleDelete(banner)}
                    >
                      <Trash2 size={16} />
                      Xóa
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}
