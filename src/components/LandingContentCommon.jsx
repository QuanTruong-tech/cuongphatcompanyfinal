
import { Image as ImageIcon } from 'lucide-react';

import '../styles/landing-content.css';

export function ContentState({
  state,
  emptyText,
  children,
}) {
  if (state.loading) {
    return (
      <div className="cp-lp-state" role="status">
        Đang tải nội dung...
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="cp-lp-state" role="alert">
        <p>Không thể tải nội dung.</p>

        <button
          type="button"
          className="cp-lp-link-button"
          onClick={state.retry}
        >
          Thử lại
        </button>
      </div>
    );
  }

  if (
    Array.isArray(state.data) &&
    state.data.length === 0
  ) {
    return (
      <div className="cp-lp-state">
        {emptyText}
      </div>
    );
  }

  return children;
}

export function ContentImage({
  src,
  alt = '',
  loading = 'lazy',
}) {
  let validUrl = '';

  try {
    const parsed = new URL(src);

    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:'
    ) {
      validUrl = parsed.href;
    }
  } catch {
    // Không có URL hợp lệ.
  }

  if (!validUrl) {
    return (
      <div
        className="cp-lp-image-placeholder"
        role="img"
        aria-label="Chưa có hình ảnh"
      >
        <ImageIcon size={32} />
      </div>
    );
  }

  return (
    <img
      src={validUrl}
      alt={alt}
      loading={loading}
      decoding="async"
    />
  );
}

export function ReferenceNote({ item }) {
  if (!item.is_reference) {
    return null;
  }

  return (
    <span className="cp-lp-reference">
      Nội dung tham khảo
    </span>
  );
}
