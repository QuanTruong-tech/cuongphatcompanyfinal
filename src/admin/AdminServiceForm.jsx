import { useEffect, useState } from 'react';

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';

import {
  ArrowLeft,
  Save,
  Upload,
  Image as ImageIcon,
  LoaderCircle,
  X,
} from 'lucide-react';

import {
  SERVICE_FIELDS,
  getServiceById,
  createService,
  updateService,
  uploadServiceImage,
} from '../lib/services';

import {
  getServiceCategories,
  createServiceSlug,
} from '../lib/serviceCategories';

import PostEditor from './PostEditor';

import './services.css';

const EMPTY_FORM = {
  category_id: '',
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  thumbnail_url: '',
  banner_url: '',
  status: 'draft',
  is_featured: false,
  sort_order: 0,
  seo_title: '',
  seo_description: '',
  og_image_url: '',
};

function normalizeForm(data) {
  const result = { ...EMPTY_FORM };

  SERVICE_FIELDS.forEach(field => {
    result[field] =
      data?.[field] ?? EMPTY_FORM[field];
  });

  return result;
}

function ServiceImageField({
  label,
  name,
  value,
  onChange,
  onUpload,
  uploading,
  busy,
}) {
  return (
    <div className="cp-service-image-field">

      <h3>{label}</h3>

      <div className="cp-service-image-box">

        {value ? (
          <img src={value} alt={label} />
        ) : (
          <div className="cp-service-image-placeholder">
            <ImageIcon size={32} />
            <span>Chưa có hình ảnh</span>
          </div>
        )}

        <label className="cp-service-upload">

          {uploading === name
            ? <LoaderCircle
                size={17}
                className="cp-service-spin"
              />
            : <Upload size={17} />}

          {uploading === name
            ? 'Đang tải...'
            : 'Tải ảnh lên'}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={event => {
              const file = event.target.files?.[0];

              if (file) onUpload(name, file);

              event.target.value = '';
            }}
          />

        </label>

        <input
          type="url"
          aria-label={`URL ${label}`}
          value={value || ''}
          placeholder="URL ảnh HTTPS"
          onChange={event =>
            onChange(name, event.target.value)
          }
        />

        {value && (
          <button
            type="button"
            className="cp-service-secondary"
            disabled={busy}
            onClick={() => onChange(name, '')}
          >
            <X size={16} />
            Bỏ ảnh
          </button>
        )}

        <small>JPG, PNG, WebP — tối đa 5MB</small>

      </div>

    </div>
  );
}

export default function AdminServiceForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [original, setOriginal] = useState(null);

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const [error, setError] = useState('');

  const busy = saving || Boolean(uploading);

  const dirty =
    original !== null &&
    JSON.stringify(form) !== JSON.stringify(original);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setLoading(true);
      setError('');
      setOriginal(null);

      try {
        const [categoryData, serviceData] =
          await Promise.all([
            getServiceCategories(),
            id
              ? getServiceById(id)
              : Promise.resolve(null),
          ]);

        if (ignore) return;

        const normalized = normalizeForm(serviceData);

        setCategories(categoryData);
        setForm(normalized);
        setOriginal(normalized);
      } catch (err) {
        if (!ignore) {
          setError(
            err.message || 'Không thể tải dữ liệu.'
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (dirty) {
        event.preventDefault();
        event.returnValue = '';
      }
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    );

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      );
    };
  }, [dirty]);

  function handleChange(name, value) {
    setForm(previous => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleTitleChange(value) {
    setForm(previous => ({
      ...previous,
      title: value,
      slug: isEditing
        ? previous.slug
        : createServiceSlug(value),
    }));
  }

  async function handleUpload(name, file) {
    setUploading(name);
    setError('');

    try {
      const url = await uploadServiceImage(file);
      handleChange(name, url);
    } catch (err) {
      setError(err.message || 'Không thể tải ảnh.');
    } finally {
      setUploading('');
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (busy || !original) return;

    setSaving(true);
    setError('');

    try {
      if (isEditing) {
        await updateService(id, form);
      } else {
        await createService(form);
      }

      navigate('/admin/services', {
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Không thể lưu dịch vụ.');
    } finally {
      setSaving(false);
    }
  }

  function handleBack() {
    if (
      dirty &&
      !window.confirm(
        'Bạn có thay đổi chưa lưu. Bạn có muốn thoát?'
      )
    ) {
      return;
    }

    navigate('/admin/services');
  }

  function imageField(name, label) {
    return (
      <ServiceImageField
        name={name}
        label={label}
        value={form[name]}
        onChange={handleChange}
        onUpload={handleUpload}
        uploading={uploading}
        busy={busy}
      />
    );
  }

  if (loading) {
    return (
      <div className="cp-service-loading">
        <LoaderCircle className="cp-service-spin" />
        Đang tải dữ liệu...
      </div>
    );
  }

  if (!original) {
    return (
      <div className="cp-services-page">
        <div className="cp-service-error">
          {error || 'Không tìm thấy dịch vụ.'}
        </div>

        <Link
          to="/admin/services"
          className="cp-service-secondary"
        >
          <ArrowLeft size={17} />
          Quay lại
        </Link>
      </div>
    );
  }

  return (
    <div className="cp-services-page">

      <form onSubmit={handleSave}>

        <div className="cp-services-heading">

          <div>
            <h1>
              {isEditing
                ? 'Chỉnh sửa dịch vụ'
                : 'Thêm dịch vụ mới'}
            </h1>

            <p>
              Quản lý nội dung, hình ảnh và SEO dịch vụ.
            </p>
          </div>

          <div className="cp-service-heading-actions">

            <button
              type="button"
              className="cp-service-secondary"
              onClick={handleBack}
              disabled={busy}
            >
              <ArrowLeft size={17} />
              Quay lại
            </button>

            <button
              type="submit"
              className="cp-service-primary"
              disabled={busy}
            >
              {saving
                ? <LoaderCircle
                    size={18}
                    className="cp-service-spin"
                  />
                : <Save size={18} />}

              {saving
                ? 'Đang lưu...'
                : 'Lưu dịch vụ'}
            </button>

          </div>

        </div>

        {error && (
          <div className="cp-service-error" role="alert">
            {error}
          </div>
        )}

        {dirty && (
          <div className="cp-service-unsaved">
            Bạn có thay đổi chưa được lưu.
          </div>
        )}

        <fieldset
          className="cp-service-form-grid"
          disabled={busy}
        >

          <div className="cp-service-main">

            <section className="cp-service-panel">

              <h2>Thông tin dịch vụ</h2>

              <label>
                Tên dịch vụ *
                <input
                  required
                  value={form.title}
                  placeholder="Nhập tên dịch vụ"
                  onChange={event =>
                    handleTitleChange(event.target.value)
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

              <small className="cp-service-hint">
                /dich-vu/{form.slug || 'ten-dich-vu'}
              </small>

              <label>
                Mô tả ngắn
                <textarea
                  rows={4}
                  value={form.excerpt}
                  placeholder="Mô tả ngắn về dịch vụ..."
                  onChange={event =>
                    handleChange(
                      'excerpt',
                      event.target.value
                    )
                  }
                />
              </label>

            </section>

            <section className="cp-service-panel">

              <h2>Nội dung chi tiết</h2>

              <PostEditor
                key={id || 'new-service'}
                value={form.content}
                onChange={html =>
                  handleChange('content', html)
                }
              />

            </section>

            <section className="cp-service-panel">

              <h2>Tối ưu SEO</h2>

              <label>
                Meta title
                <input
                  maxLength={70}
                  value={form.seo_title}
                  onChange={event =>
                    handleChange(
                      'seo_title',
                      event.target.value
                    )
                  }
                />
              </label>

              <small className="cp-service-hint">
                {form.seo_title.length}/70 ký tự
              </small>

              <label>
                Meta description
                <textarea
                  rows={4}
                  maxLength={180}
                  value={form.seo_description}
                  onChange={event =>
                    handleChange(
                      'seo_description',
                      event.target.value
                    )
                  }
                />
              </label>

              <small className="cp-service-hint">
                {form.seo_description.length}/180 ký tự
              </small>

              <div className="cp-service-seo-preview">

                <small>Xem trước kết quả tìm kiếm</small>

                <span>
                  vesinhcuongphat.com/dich-vu/
                  {form.slug}
                </span>

                <h3>
                  {form.seo_title ||
                    form.title ||
                    'Tiêu đề dịch vụ'}
                </h3>

                <p>
                  {form.seo_description ||
                    form.excerpt ||
                    'Mô tả dịch vụ sẽ hiển thị tại đây.'}
                </p>

              </div>

            </section>

          </div>

          <aside className="cp-service-sidebar">

            <section className="cp-service-panel">

              <h2>Xuất bản</h2>

              <label>
                Trạng thái
                <select
                  value={form.status}
                  onChange={event =>
                    handleChange(
                      'status',
                      event.target.value
                    )
                  }
                >
                  <option value="draft">
                    Bản nháp
                  </option>

                  <option value="published">
                    Đã xuất bản
                  </option>
                </select>
              </label>

              <label>
                Danh mục dịch vụ
                <select
                  value={form.category_id}
                  onChange={event =>
                    handleChange(
                      'category_id',
                      event.target.value
                    )
                  }
                >
                  <option value="">
                    Chưa phân loại
                  </option>

                  {categories.map(category => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                      {!category.is_active
                        ? ' (Đang ẩn)'
                        : ''}
                    </option>
                  ))}
                </select>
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

              <label className="cp-service-checkbox">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={event =>
                    handleChange(
                      'is_featured',
                      event.target.checked
                    )
                  }
                />
                Dịch vụ nổi bật
              </label>

            </section>

            <section className="cp-service-panel">
              {imageField(
                'thumbnail_url',
                'Ảnh đại diện'
              )}
            </section>

            <section className="cp-service-panel">
              {imageField(
                'banner_url',
                'Ảnh banner'
              )}
            </section>

            <section className="cp-service-panel">
              {imageField(
                'og_image_url',
                'Ảnh chia sẻ mạng xã hội'
              )}
            </section>

          </aside>

        </fieldset>

      </form>

    </div>
  );
}