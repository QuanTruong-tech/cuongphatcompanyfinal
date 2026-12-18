import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  FileText,
  Save,
  ExternalLink,
} from 'lucide-react';

import {
  getPolicies,
  updatePolicy,
} from '../lib/policies';

import { policyLinks }
  from '../lib/companyContact';

import './settings.css';
import '../styles/policies.css';

// ======================================
// ADMIN POLICIES
// ======================================

export default function AdminPolicies() {

  const [policies, setPolicies] = useState([]);

  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const [message, setMessage] = useState('');

  const [revision, setRevision] = useState(0);

  const original = policies.find(
    item => item.path === form?.path
  );

  const dirty = Boolean(
    form &&
    original &&
    JSON.stringify(form) !== JSON.stringify(original)
  );

  // ======================================
  // TẢI DỮ LIỆU
  // ======================================

  useEffect(() => {
    let ignore = false;

    async function loadPolicies() {
      try {
        setLoading(true);
        setError('');

        const data = await getPolicies();

        if (!ignore) {
          setPolicies(data);

          const firstPolicy = data.find(
            item =>
              item.path === '/chinh-sach-bao-mat'
          );

          setForm(
            firstPolicy || data[0] || null
          );
        }

      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadPolicies();

    return () => {
      ignore = true;
    };

  }, [revision]);

  // ======================================
  // CHỌN CHÍNH SÁCH
  // ======================================

  function selectPolicy(path) {
    if (
      saving ||
      path === form?.path
    ) return;

    if (
      dirty &&
      !window.confirm(
        'Bạn có thay đổi chưa lưu. Bạn có muốn chuyển sang chính sách khác không?'
      )
    ) {
      return;
    }

    const item = policies.find(
      policy => policy.path === path
    );

    if (item) {
      setForm({ ...item });
      setError('');
      setMessage('');
    }
  }

  // ======================================
  // CẬP NHẬT FORM
  // ======================================

  function handleChange(name, value) {
    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
  }

  // ======================================
  // LƯU CHÍNH SÁCH
  // ======================================

  async function handleSave(event) {
    event.preventDefault();

    if (!form || saving) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const updated = await updatePolicy(
        form.path,
        form
      );

      setPolicies(previous =>
        previous.map(item =>
          item.path === updated.path
            ? updated
            : item
        )
      );

      setForm(updated);

      setMessage('Đã lưu chính sách thành công.');

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);
    }
  }

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <p role="status">
        Đang tải chính sách...
      </p>
    );
  }

  if (!form) {
    return (
      <div className="settings-page">

        <p>
          {error || 'Chưa có dữ liệu chính sách.'}
        </p>

        <button
          type="button"
          className="settings-secondary"
          onClick={() => setRevision(v => v + 1)}
        >
          Tải lại
        </button>

      </div>
    );
  }

  // ======================================
  // GIAO DIỆN
  // ======================================

  return (
    <div className="settings-page">

      <div className="settings-heading">

        <div>

          <h1>
            Quản lý chính sách
          </h1>

          <p>
            Chỉnh sửa nội dung các chính sách
            trên website.
          </p>

        </div>

        {dirty && (
          <span className="settings-unsaved">
            Chưa lưu thay đổi
          </span>
        )}

      </div>

      <div className="cp-policy-admin">

        {/* DANH SÁCH CHÍNH SÁCH */}

        <nav
          className="cp-policy-admin-nav"
          aria-label="Chọn chính sách"
        >

          {policyLinks.map(link => {

            const item = policies.find(
              row => row.path === link.href
            );

            if (!item) return null;

            return (
              <button
                type="button"
                key={link.href}
                disabled={saving}
                aria-pressed={
                  form.path === link.href
                }
                className={
                  form.path === link.href
                    ? 'is-active'
                    : ''
                }
                onClick={() =>
                  selectPolicy(link.href)
                }
              >

                <FileText size={18} />

                <span>

                  {item.title}

                  <small>
                    {item.is_active
                      ? 'Công khai'
                      : 'Bản nháp'}
                  </small>

                </span>

              </button>
            );
          })}

        </nav>

        {/* FORM CHỈNH SỬA */}

        <form
          className="cp-policy-admin-editor"
          onSubmit={handleSave}
        >

          <div className="settings-field">

            <label htmlFor="policy-title">
              Tiêu đề chính sách
            </label>

            <input
              id="policy-title"
              value={form.title}
              required
              disabled={saving}
              onChange={event =>
                handleChange(
                  'title',
                  event.target.value
                )
              }
            />

          </div>

          <div className="settings-field">

            <label htmlFor="policy-content">
              Nội dung chính sách
            </label>

            <textarea
              id="policy-content"
              rows={22}
              value={form.content}
              required
              disabled={saving}
              onChange={event =>
                handleChange(
                  'content',
                  event.target.value
                )
              }
            />

            <small>
              Bắt đầu một dòng bằng ## để tạo
              tiêu đề mục trên website.
            </small>

          </div>

          <label className="cp-policy-publish">

            <input
              type="checkbox"
              checked={form.is_active}
              disabled={saving}
              onChange={event =>
                handleChange(
                  'is_active',
                  event.target.checked
                )
              }
            />

            Công khai trên website

          </label>

          <div className="cp-policy-admin-actions">

            <button
              className="settings-primary"
              type="submit"
              disabled={saving || !dirty}
            >
              <Save size={17} />

              {saving
                ? 'Đang lưu...'
                : 'Lưu chính sách'}
            </button>

            <Link
              to={form.path}
              target="_blank"
              rel="noopener noreferrer"
              className="settings-secondary"
            >
              <ExternalLink size={17} />
              Xem trang
            </Link>

          </div>

          {error && (
            <div
              className="settings-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {message && (
            <div
              className="settings-success"
              role="status"
            >
              {message}
            </div>
          )}

        </form>

      </div>

    </div>
  );
}