
import { useEffect, useState } from 'react';

import {
  Building2,
  Image,
  Phone,
  Search,
  FileText,
  PanelBottom,
  Save,
  Upload,
  LoaderCircle,
  RotateCcw,
} from 'lucide-react';

import {
  SETTINGS_FIELDS,
  getSiteSettings,
  updateSiteSettings,
  uploadSettingsImage,
} from '../lib/siteSettings';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

import './settings.css';

const tabs = [
  {
    id: 'brand',
    label: 'Thương hiệu',
    icon: Image,
  },
  {
    id: 'company',
    label: 'Doanh nghiệp',
    icon: Building2,
  },
  {
    id: 'contact',
    label: 'Liên hệ',
    icon: Phone,
  },
  {
    id: 'about',
    label: 'Giới thiệu',
    icon: FileText,
  },
  {
    id: 'seo',
    label: 'SEO',
    icon: Search,
  },
  {
    id: 'footer',
    label: 'Footer',
    icon: PanelBottom,
  },
];

function normalizeSettings(data) {
  return Object.fromEntries(
    SETTINGS_FIELDS.map(field => [
      field,
      data?.[field] ?? '',
    ])
  );
}

function TextField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  multiline = false,
  placeholder = '',
  maxLength,
}) {
  const props = {
    id: `setting-${name}`,
    name,
    value: value || '',
    placeholder,
    maxLength,
    onChange: event =>
      onChange(name, event.target.value),
  };

  return (
    <div className="settings-field">
      <label htmlFor={props.id}>{label}</label>

      {multiline ? (
        <textarea {...props} rows={5} />
      ) : (
        <input {...props} type={type} />
      )}

      {maxLength && (
        <small className="settings-counter">
          {(value || '').length}/{maxLength}
        </small>
      )}
    </div>
  );
}

function ImageField({
  label,
  name,
  value,
  onChange,
  onUpload,
  uploading,
  busy,
}) {
  return (
    <div className="settings-field">
      <label htmlFor={`image-${name}`}>
        {label}
      </label>

      <div className="settings-image-box">
        {value ? (
          <img
            src={value}
            alt={label}
            className="settings-image-preview"
          />
        ) : (
          <div className="settings-image-empty">
            <Image size={36} />
            <span>Chưa có hình ảnh</span>
          </div>
        )}

        <div className="settings-image-actions">
          <label className="settings-upload-button">
            {uploading === name ? (
              <LoaderCircle
                size={17}
                className="settings-spin"
              />
            ) : (
              <Upload size={17} />
            )}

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

          {value && (
            <button
              type="button"
              className="settings-remove-button"
              disabled={busy}
              onClick={() => onChange(name, '')}
            >
              Bỏ ảnh
            </button>
          )}
        </div>

        <small>JPG, PNG, WebP — tối đa 5MB</small>
      </div>

      <input
        id={`image-${name}`}
        type="url"
        value={value || ''}
        placeholder="Hoặc dán URL hình ảnh HTTPS"
        onChange={event =>
          onChange(name, event.target.value)
        }
      />
    </div>
  );
}

export default function AdminSettings() {
  const { setSettings } = useSiteSettings();

  const [activeTab, setActiveTab] = useState('brand');
  const [form, setForm] = useState(
    normalizeSettings(null)
  );
  const [original, setOriginal] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const dirty =
    original !== null &&
    JSON.stringify(form) !== JSON.stringify(original);

  const busy = saving || Boolean(uploading);

  async function loadSettings() {
    setLoading(true);
    setError('');

    try {
      const data = await getSiteSettings();
      const normalized = normalizeSettings(data);

      setForm(normalized);
      setOriginal(normalized);
      setSettings(data);
    } catch (err) {
      setError(err.message || 'Không thể tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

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

    setSuccess('');
  }

  async function handleUpload(name, file) {
    setUploading(name);
    setError('');
    setSuccess('');

    try {
      const url = await uploadSettingsImage(file);

      handleChange(name, url);
    } catch (err) {
      setError(err.message || 'Tải ảnh thất bại.');
    } finally {
      setUploading('');
    }
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!original || busy) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const data = await updateSiteSettings(form);
      const normalized = normalizeSettings(data);

      setForm(normalized);
      setOriginal(normalized);
      setSettings(data);

      setSuccess('Đã lưu cài đặt website thành công.');
    } catch (err) {
      setError(err.message || 'Không thể lưu cài đặt.');
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    if (!original) return;

    setForm({ ...original });
    setError('');
    setSuccess('');
  }

  function field(name, label, options = {}) {
    return (
      <TextField
        name={name}
        label={label}
        value={form[name]}
        onChange={handleChange}
        {...options}
      />
    );
  }

  function imageField(name, label) {
    return (
      <ImageField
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
      <div className="settings-loading">
        <LoaderCircle
          size={28}
          className="settings-spin"
        />
        Đang tải cài đặt website...
      </div>
    );
  }

  if (!original) {
    return (
      <div className="settings-page">
        <div className="settings-error" role="alert">
          {error || 'Không thể tải dữ liệu.'}
        </div>

        <button
          className="settings-secondary"
          onClick={loadSettings}
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="settings-page">

      <div className="settings-heading">
        <div>
          <h1>Cài đặt website</h1>

          <p>
            Quản lý thông tin doanh nghiệp,
            nhận diện thương hiệu và SEO.
          </p>
        </div>

        {dirty && (
          <span className="settings-unsaved">
            Chưa lưu thay đổi
          </span>
        )}
      </div>

      <form onSubmit={handleSave}>

        <div className="settings-card">

          <div className="settings-tabs">
            {tabs.map(tab => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={activeTab === tab.id}
                  className={
                    activeTab === tab.id
                      ? 'settings-tab active'
                      : 'settings-tab'
                  }
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <fieldset
            className="settings-body"
            disabled={saving}
          >

            {activeTab === 'brand' && (
              <>
                <h2>Nhận diện thương hiệu</h2>

                <p className="settings-description">
                  Quản lý logo và tên thương hiệu.
                </p>

                <div className="settings-grid">
                  {imageField('logo_url', 'Logo website')}
                  {imageField('favicon_url', 'Favicon')}
                  {field('brand_name', 'Tên thương hiệu')}
                  {field('slogan', 'Slogan')}
                </div>
              </>
            )}

            {activeTab === 'company' && (
  <>
    <h2>Thông tin doanh nghiệp</h2>

    <p className="settings-description">
      Quản lý thông tin pháp lý và thông tin
      hoạt động chính thức của công ty.
    </p>

    <div className="settings-grid">

      {field('company_name', 'Tên công ty')}

      {field('legal_name', 'Tên pháp lý đầy đủ', {
        multiline: true,
      })}

      {field('english_name', 'Tên tiếng Anh')}

      {field('tax_code', 'Mã số thuế')}

      {field('working_hours', 'Giờ làm việc', {
        placeholder: '08:00 - 20:00',
      })}

      {field('service_area', 'Khu vực phục vụ', {
        placeholder: 'Hà Nội, Việt Nam',
      })}

      {field('website_url', 'Website chính thức', {
        type: 'url',
        placeholder: 'https://vesinhcuongphat.com',
      })}

      {field('address', 'Địa chỉ', {
        multiline: true,
      })}

    </div>
  </>
)}
            {activeTab === 'contact' && (
              <>
                <h2>Thông tin liên hệ</h2>

                <div className="settings-grid">
                  {field('phone', 'Hotline', {
                    type: 'tel',
                  })}

                  {field('email', 'Email', {
                    type: 'email',
                  })}

                  {field('facebook_url', 'Facebook', {
                    type: 'url',
                  })}

                  {field('zalo_url', 'Zalo', {
                    type: 'url',
                  })}
                </div>
              </>
            )}

            {activeTab === 'about' && (
              <>
                <h2>Giới thiệu công ty</h2>

                {field('about_title', 'Tiêu đề giới thiệu')}

                {field('about_content', 'Nội dung giới thiệu', {
                  multiline: true,
                })}

                {imageField(
                  'about_image_url',
                  'Hình ảnh giới thiệu'
                )}
              </>
            )}

            {activeTab === 'seo' && (
              <>
                <h2>Cài đặt SEO mặc định</h2>

                {field('seo_title', 'Meta title', {
                  maxLength: 70,
                })}

                {field(
                  'seo_description',
                  'Meta description',
                  {
                    multiline: true,
                    maxLength: 180,
                  }
                )}

                {imageField(
                  'og_image_url',
                  'Ảnh chia sẻ mạng xã hội'
                )}

                <div className="settings-seo-preview">
                  <small>Xem trước kết quả tìm kiếm</small>

                <span>
  {form.website_url || 'vesinhcuongphat.com'}
</span>

                  <h3>
                    {form.seo_title || 'Tiêu đề website'}
                  </h3>

                  <p>
                    {form.seo_description ||
                      'Mô tả website sẽ hiển thị tại đây.'}
                  </p>
                </div>
              </>
            )}

            {activeTab === 'footer' && (
              <>
                <h2>Cài đặt chân trang</h2>

                {field(
                  'footer_description',
                  'Mô tả công ty',
                  { multiline: true }
                )}

                {field(
                  'copyright_text',
                  'Thông tin bản quyền'
                )}
              </>
            )}

          </fieldset>

          <div className="settings-actions">

            <button
              type="button"
              className="settings-secondary"
              onClick={handleReset}
              disabled={busy || !dirty}
            >
              <RotateCcw size={17} />
              Hủy thay đổi
            </button>

            <button
              type="submit"
              className="settings-primary"
              disabled={busy || !dirty}
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="settings-spin"
                />
              ) : (
                <Save size={18} />
              )}

              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>

          </div>

        </div>

        {error && (
          <div className="settings-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="settings-success" role="status">
            {success}
          </div>
        )}

      </form>
    </div>
  );
}
