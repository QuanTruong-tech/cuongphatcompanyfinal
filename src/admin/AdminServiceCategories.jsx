import { useEffect, useState } from 'react';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Layers,
  X,
  Save,
  Upload,
  LoaderCircle,
  Image as ImageIcon,
} from 'lucide-react';

import {
  getServiceCategories,
  createServiceCategory,
  updateServiceCategory,
  deleteServiceCategory,
  toggleServiceCategory,
  createServiceSlug,
} from '../lib/serviceCategories';

import {
  uploadServiceImage,
} from '../lib/services';

import './services.css';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  image_url: '',
  sort_order: 0,
  is_active: true,
};

export default function AdminServiceCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const busy = saving || uploading;

  async function loadCategories() {
    setLoading(true);
    setError('');

    try {
      const data = await getServiceCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Không thể tải danh mục.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  const filteredCategories = categories.filter(item =>
    `${item.name} ${item.slug}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const activeCount = categories.filter(
    item => item.is_active
  ).length;

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function openEditForm(category) {
    setEditingId(category.id);

    setForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      image_url: category.image_url || '',
      sort_order: category.sort_order ?? 0,
      is_active: category.is_active,
    });

    setError('');
    setSuccess('');
    setShowForm(true);
  }

  function closeForm() {
    if (busy) return;

    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setError('');
  }

  function handleChange(name, value) {
    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleNameChange(value) {
    setForm(previous => ({
      ...previous,
      name: value,
      slug: editingId
        ? previous.slug
        : createServiceSlug(value),
    }));
  }

  async function handleUpload(file) {
    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const url = await uploadServiceImage(file);
      handleChange('image_url', url);
    } catch (err) {
      setError(err.message || 'Tải ảnh thất bại.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (busy) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        await updateServiceCategory(editingId, form);
      } else {
        await createServiceCategory(form);
      }

      setSuccess(
        editingId
          ? 'Đã cập nhật danh mục.'
          : 'Đã thêm danh mục mới.'
      );

      setShowForm(false);
      setEditingId(null);
      setForm({ ...EMPTY_FORM });

      await loadCategories();
    } catch (err) {
      setError(err.message || 'Không thể lưu danh mục.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(category) {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await toggleServiceCategory(
        category.id,
        !category.is_active
      );

      await loadCategories();

      setSuccess('Đã cập nhật trạng thái danh mục.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa danh mục "${category.name}"?\n\n` +
      'Các dịch vụ thuộc danh mục này sẽ không bị xóa.'
    );

    if (!confirmed) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await deleteServiceCategory(category.id);

      await loadCategories();

      setSuccess('Đã xóa danh mục.');
    } catch (err) {
      setError(err.message || 'Không thể xóa danh mục.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cp-services-page">

      <div className="cp-services-heading">
        <div>
          <h1>Danh mục dịch vụ</h1>
          <p>
            Quản lý và phân loại dịch vụ của Cường Phát.
          </p>
        </div>

        <button
          type="button"
          className="cp-service-primary"
          onClick={openCreateForm}
          disabled={busy}
        >
          <Plus size={18} />
          Thêm danh mục
        </button>
      </div>

      <div className="cp-service-stats">

        <div className="cp-service-stat">
          <Layers size={24} />
          <span>Tổng danh mục</span>
          <strong>{categories.length}</strong>
        </div>

        <div className="cp-service-stat">
          <Eye size={24} />
          <span>Đang hoạt động</span>
          <strong>{activeCount}</strong>
        </div>

        <div className="cp-service-stat">
          <EyeOff size={24} />
          <span>Đang ẩn</span>
          <strong>
            {categories.length - activeCount}
          </strong>
        </div>

      </div>

      {error && (
        <div className="cp-service-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="cp-service-success" role="status">
          {success}
        </div>
      )}

      <div className="cp-service-panel">

        <div className="cp-service-filters">
          <div className="cp-service-search">
            <Search size={18} />

            <input
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              placeholder="Tìm kiếm danh mục..."
            />
          </div>
        </div>

        {loading ? (
          <div className="cp-service-loading">
            <LoaderCircle className="cp-service-spin" />
            Đang tải danh mục...
          </div>
        ) : (
          <div className="cp-service-table-wrap">
            <table className="cp-service-table">
              <thead>
                <tr>
                  <th>Danh mục</th>
                  <th>Slug</th>
                  <th>Thứ tự</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map(category => (
                  <tr key={category.id}>

                    <td>
                      <div className="cp-service-item">

                        {category.image_url ? (
                          <img
                            src={category.image_url}
                            alt={category.name}
                          />
                        ) : (
                          <div className="cp-service-no-image">
                            <ImageIcon size={22} />
                          </div>
                        )}

                        <div>
                          <strong>{category.name}</strong>
                          <small>
                            {category.description ||
                              'Chưa có mô tả'}
                          </small>
                        </div>

                      </div>
                    </td>

                    <td>{category.slug}</td>

                    <td>{category.sort_order}</td>

                    <td>
                      <span
                        className={
                          category.is_active
                            ? 'cp-service-status published'
                            : 'cp-service-status draft'
                        }
                      >
                        {category.is_active
                          ? 'Hoạt động'
                          : 'Đang ẩn'}
                      </span>
                    </td>

                    <td>
                      <div className="cp-service-actions">

                        <button
                          type="button"
                          title="Chỉnh sửa"
                          aria-label="Chỉnh sửa danh mục"
                          disabled={busy}
                          onClick={() =>
                            openEditForm(category)
                          }
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          title="Thay đổi trạng thái"
                          aria-label="Thay đổi trạng thái"
                          disabled={busy}
                          onClick={() =>
                            handleToggle(category)
                          }
                        >
                          {category.is_active
                            ? <EyeOff size={17} />
                            : <Eye size={17} />}
                        </button>

                        <button
                          type="button"
                          title="Xóa danh mục"
                          aria-label="Xóa danh mục"
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            handleDelete(category)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {!filteredCategories.length && (
                  <tr>
                    <td colSpan={5}>
                      <div className="cp-service-empty">
                        Không tìm thấy danh mục.
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        )}

      </div>

      {showForm && (
        <div className="cp-service-modal-overlay">

          <section
            className="cp-service-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
          >

            <div className="cp-service-modal-heading">
              <h2 id="category-modal-title">
                {editingId
                  ? 'Chỉnh sửa danh mục'
                  : 'Thêm danh mục mới'}
              </h2>

              <button
                type="button"
                aria-label="Đóng"
                disabled={busy}
                onClick={closeForm}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSave}>

              <fieldset
                className="cp-service-modal-body"
                disabled={busy}
              >

                {error && (
                  <div className="cp-service-error">
                    {error}
                  </div>
                )}

                <label>
                  Tên danh mục *
                  <input
                    required
                    value={form.name}
                    onChange={event =>
                      handleNameChange(event.target.value)
                    }
                  />
                </label>

                <label>
                  Slug *
                  <input
                    required
                    value={form.slug}
                    onChange={event =>
                      handleChange(
                        'slug',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Mô tả
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={event =>
                      handleChange(
                        'description',
                        event.target.value
                      )
                    }
                  />
                </label>

                <label>
                  Thứ tự hiển thị
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.sort_order}
                    onChange={event =>
                      handleChange(
                        'sort_order',
                        event.target.value
                      )
                    }
                  />
                </label>

                <div className="cp-service-image-box">

                  {form.image_url && (
                    <img
                      src={form.image_url}
                      alt="Ảnh danh mục"
                    />
                  )}

                  <label className="cp-service-upload">
                    <Upload size={17} />

                    {uploading
                      ? 'Đang tải...'
                      : 'Tải ảnh danh mục'}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      onChange={event => {
                        handleUpload(
                          event.target.files?.[0]
                        );

                        event.target.value = '';
                      }}
                    />
                  </label>

                  <input
                    type="url"
                    aria-label="URL ảnh danh mục"
                    placeholder="Hoặc nhập URL ảnh HTTPS"
                    value={form.image_url}
                    onChange={event =>
                      handleChange(
                        'image_url',
                        event.target.value
                      )
                    }
                  />

                </div>

                <label className="cp-service-checkbox">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={event =>
                      handleChange(
                        'is_active',
                        event.target.checked
                      )
                    }
                  />
                  Hiển thị danh mục
                </label>

              </fieldset>

              <div className="cp-service-modal-footer">

                <button
                  type="button"
                  className="cp-service-secondary"
                  onClick={closeForm}
                  disabled={busy}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="cp-service-primary"
                  disabled={busy}
                >
                  {saving
                    ? <LoaderCircle
                        size={17}
                        className="cp-service-spin"
                      />
                    : <Save size={17} />}

                  {saving ? 'Đang lưu...' : 'Lưu danh mục'}
                </button>

              </div>

            </form>

          </section>

        </div>
      )}

    </div>
  );
}