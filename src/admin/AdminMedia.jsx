
import { useEffect, useState } from 'react';
import { Upload, Copy } from 'lucide-react';

import {
  uploadImage,
  listImages
} from '../lib/media';

export default function AdminMedia() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadImages() {
    try {
      setLoading(true);
      setImages(await listImages());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadImages();
  }, []);

  async function handleUpload(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);
    setError('');
    setMessage('');

    try {
      await uploadImage(file);
      setMessage('Tải hình ảnh thành công!');
      await loadImages();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function copyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage('Đã sao chép đường dẫn hình ảnh.');
    } catch {
      setError('Không thể sao chép đường dẫn.');
    }
  }

  return (
    <div>

      <div className="cp-admin-page-heading">
        <h1>Thư viện hình ảnh</h1>
        <p>Quản lý hình ảnh sử dụng trên website.</p>
      </div>

      {error && (
        <div className="cp-admin-error">{error}</div>
      )}

      {message && (
        <div className="cp-admin-success">{message}</div>
      )}

      <section className="cp-admin-panel">

        <label className="cp-media-upload">
          <Upload size={32} />

          <strong>
            {uploading
              ? 'Đang tải hình ảnh...'
              : 'Bấm để tải hình ảnh lên'}
          </strong>

          <span>JPG, PNG, WebP — tối đa 5MB</span>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>

      </section>

      <section className="cp-admin-panel">
        <h2>Hình ảnh đã tải lên</h2>

        {loading ? (
          <p>Đang tải...</p>
        ) : images.length === 0 ? (
          <p>Chưa có hình ảnh.</p>
        ) : (
          <div className="cp-media-grid">
            {images.map((image) => (
              <div
                key={image.id}
                className="cp-media-card"
              >
                <img
                  src={image.url}
                  alt="Hình ảnh website"
                  loading="lazy"
                />

                <div className="cp-media-info">
                  <small>{image.name}</small>

                  <button
                    className="cp-admin-btn"
                    onClick={() => copyUrl(image.url)}
                  >
                    <Copy size={16} />
                    Sao chép URL
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
