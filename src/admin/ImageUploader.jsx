
import { useState } from 'react';

import {
  Upload,
  Images,
  X,
  Image as ImageIcon
} from 'lucide-react';

import {
  uploadImage,
  listImages
} from '../lib/media';

export default function ImageUploader({
  value,
  onChange,
  label = 'Hình ảnh',
  disabled = false
}) {
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError('');

    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function openLibrary() {
    setLibraryOpen(true);
    setLoading(true);
    setError('');

    try {
      const data = await listImages();
      setImages(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function selectImage(url) {
    onChange(url);
    setLibraryOpen(false);
  }

  return (
    <div className="cp-image-uploader">

      <strong>{label}</strong>

      {error && (
        <div className="cp-admin-error">
          {error}
        </div>
      )}

      <div className="cp-image-preview">

        {value ? (
          <>
            <img src={value} alt="Xem trước hình ảnh" />

            <button
              type="button"
              className="cp-image-remove"
              disabled={disabled || uploading}
              onClick={() => onChange('')}
              aria-label="Bỏ chọn hình ảnh"
            >
              <X size={18} />
            </button>
          </>
        ) : (
          <div className="cp-image-empty">
            <ImageIcon size={42} />
            <span>Chưa chọn hình ảnh</span>
          </div>
        )}

      </div>

      <div className="cp-admin-actions">

        <label className="cp-admin-btn">
          <Upload size={17} />

          {uploading ? 'Đang tải...' : 'Tải ảnh lên'}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={disabled || uploading}
            className="cp-image-file-input"
          />
        </label>

        <button
          type="button"
          className="cp-admin-btn"
          onClick={openLibrary}
          disabled={disabled || uploading}
        >
          <Images size={17} />
          Chọn từ thư viện
        </button>

      </div>

      <input
        type="text"
        value={value || ''}
        placeholder="Hoặc nhập URL hình ảnh..."
        disabled={disabled || uploading}
        onChange={(e) => onChange(e.target.value)}
      />

      {libraryOpen && (
        <div className="cp-library-modal">

          <div
            className="cp-library-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Chọn hình ảnh"
          >

            <div className="cp-admin-panel-heading">

              <h2>Chọn hình ảnh</h2>

              <button
                type="button"
                className="cp-admin-btn"
                onClick={() => setLibraryOpen(false)}
              >
                <X size={18} />
                Đóng
              </button>

            </div>

            {error && (
              <p className="cp-admin-error">{error}</p>
            )}

            {loading ? (
              <p>Đang tải thư viện...</p>
            ) : images.length === 0 ? (
              <p>Thư viện chưa có hình ảnh.</p>
            ) : (
              <div className="cp-library-grid">

                {images.map((image) => (
                  <button
                    type="button"
                    key={image.id}
                    className="cp-library-image"
                    onClick={() => selectImage(image.url)}
                  >
                    <img
                      src={image.url}
                      alt={image.name}
                      loading="lazy"
                    />

                    <small>{image.name}</small>
                  </button>
                ))}

              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
