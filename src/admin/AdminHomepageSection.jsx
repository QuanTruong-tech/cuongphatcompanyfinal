import {
  useEffect,
  useState,
} from 'react';

import {
  getSectionHeader,
  updateSectionHeader,
} from '../lib/homepageContent';

import LandingContentAdmin
  from './LandingContentAdmin';

import './landing-content-admin.css';

// ======================================
// CHỈNH SỬA TIÊU ĐỀ KHU VỰC
// ======================================

function SectionHeaderEditor({ kind }) {
  const [values, setValues] = useState(null);

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const [message, setMessage] = useState('');

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadHeader() {
      try {
        setLoading(true);
        setError('');

        const data = await getSectionHeader(kind);

        if (!ignore) {
          setValues(data);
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

    loadHeader();

    return () => {
      ignore = true;
    };
  }, [kind, revision]);

  function handleChange(key, value) {
    setValues(previous => ({
      ...previous,
      [key]: value,
    }));

    setMessage('');
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!values || saving) return;

    setError('');
    setMessage('');

    if (!values.title.trim()) {
      setError('Vui lòng nhập tiêu đề.');
      return;
    }

    try {
      setSaving(true);

      const data = await updateSectionHeader(
        kind,
        values
      );

      setValues(data);

      setMessage('Đã cập nhật tiêu đề khu vực.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cp-lc" style={{ marginBottom: 24 }}>

      <section className="cp-lc-panel">

        <h2>
          Nội dung giới thiệu khu vực
        </h2>

        <p>
          Chỉnh sửa tiêu đề và mô tả
          hiển thị trên trang chủ.
        </p>

        {error && (
          <div className="cp-lc-error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div
            className="cp-admin-success"
            role="status"
          >
            {message}
          </div>
        )}

        {loading ? (
          <p role="status">
            Đang tải nội dung...
          </p>
        ) : !values ? (
          <button
            type="button"
            className="cp-lc-secondary"
            onClick={() => setRevision(v => v + 1)}
          >
            Thử lại
          </button>
        ) : (
          <form onSubmit={handleSave}>

            <div className="cp-lc-fields">

              <div className="cp-lc-field">

                <label htmlFor="section-eyebrow">
                  Tiêu đề phụ
                </label>

                <input
                  id="section-eyebrow"
                  value={values.eyebrow}
                  disabled={saving}
                  onChange={event =>
                    handleChange(
                      'eyebrow',
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="cp-lc-field">

                <label htmlFor="section-title">
                  Tiêu đề chính
                </label>

                <input
                  id="section-title"
                  value={values.title}
                  disabled={saving}
                  required
                  onChange={event =>
                    handleChange(
                      'title',
                      event.target.value
                    )
                  }
                />

              </div>

              <div className="cp-lc-field cp-lc-wide">

                <label htmlFor="section-description">
                  Mô tả khu vực
                </label>

                <textarea
                  id="section-description"
                  rows={3}
                  value={values.description}
                  disabled={saving}
                  onChange={event =>
                    handleChange(
                      'description',
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

            <button
              type="submit"
              className="cp-lc-primary"
              disabled={saving}
              style={{ marginTop: 18 }}
            >
              {saving
                ? 'Đang lưu...'
                : 'Lưu tiêu đề khu vực'}
            </button>

          </form>
        )}

      </section>

    </div>
  );
}

// ======================================
// TRANG QUẢN LÝ DÙNG CHUNG
// ======================================

export default function AdminHomepageSection({
  kind,
  mode = 'list',
}) {
  return (
    <div key={kind}>

      {mode === 'list' && (
        <SectionHeaderEditor kind={kind} />
      )}

      <LandingContentAdmin
        kind={kind}
        mode={mode}
      />

    </div>
  );
}