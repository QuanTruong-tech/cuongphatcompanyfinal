
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Newspaper,
  Image,
  Star,
  FileText,
  Plus,
  Upload,
  Settings,
  ArrowRight
} from 'lucide-react';

import { supabase } from '../lib/supabase';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    posts: 0,
    banners: 0,
    featured: 0,
    drafts: 0
  });

  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const results = await Promise.all([
          supabase
            .from('posts')
            .select('*', { count: 'exact', head: true }),

          supabase
            .from('banners')
            .select('*', { count: 'exact', head: true }),

          supabase
            .from('posts')
            .select('*', { count: 'exact', head: true })
            .eq('is_featured', true)
            .eq('status', 'published'),

          supabase
            .from('posts')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'draft'),

          supabase
            .from('posts')
            .select('id, title, status, created_at')
            .order('created_at', { ascending: false })
            .limit(5)
        ]);

        const failed = results.find(
          (result) => result.error
        );

        if (failed) throw failed.error;

        if (!active) return;

        setStats({
          posts: results[0].count ?? 0,
          banners: results[1].count ?? 0,
          featured: results[2].count ?? 0,
          drafts: results[3].count ?? 0
        });

        setRecentPosts(results[4].data ?? []);

      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      title: 'Tổng bài viết',
      value: stats.posts,
      icon: Newspaper
    },
    {
      title: 'Banner trang chủ',
      value: stats.banners,
      icon: Image
    },
    {
      title: 'Tin nổi bật',
      value: stats.featured,
      icon: Star
    },
    {
      title: 'Bài viết nháp',
      value: stats.drafts,
      icon: FileText
    }
  ];

  return (
    <div>

      <div className="cp-admin-page-heading">
        <h1>Tổng quan</h1>
        <p>Chào mừng đến với Cường Phát CMS.</p>
      </div>

      {error && (
        <div className="cp-admin-error">
          Không thể tải dữ liệu: {error}
        </div>
      )}

      <div className="cp-admin-stats">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              className="cp-admin-stat-card"
              key={card.title}
            >
              <div className="cp-admin-stat-icon">
                <Icon size={24} />
              </div>

              <p>{card.title}</p>

              <h2>
                {loading || error ? '—' : card.value}
              </h2>
            </div>
          );
        })}
      </div>

      <section className="cp-admin-panel">
        <h2>Thao tác nhanh</h2>

        <div className="cp-admin-actions">

          <Link
            to="/admin/posts"
            className="cp-admin-btn primary"
          >
            <Plus size={18} />
            Quản lý bài viết
          </Link>

          <Link
            to="/admin/media"
            className="cp-admin-btn"
          >
            <Upload size={18} />
            Tải hình ảnh
          </Link>

          <Link
            to="/admin/banners"
            className="cp-admin-btn"
          >
            <Image size={18} />
            Chỉnh sửa banner
          </Link>

          <Link
            to="/admin/settings"
            className="cp-admin-btn"
          >
            <Settings size={18} />
            Cài đặt website
          </Link>

        </div>
      </section>

      <section className="cp-admin-panel">

        <div className="cp-admin-panel-heading">
          <h2>Bài viết gần đây</h2>

          <Link to="/admin/posts">
            Xem tất cả <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <p>Đang tải dữ liệu...</p>
        ) : error ? (
          <p>Không thể hiển thị bài viết.</p>
        ) : recentPosts.length === 0 ? (
          <p>Chưa có bài viết nào.</p>
        ) : (
          <div className="cp-admin-table-wrap">
            <table className="cp-admin-table">

              <thead>
                <tr>
                  <th>Tiêu đề</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                </tr>
              </thead>

              <tbody>
                {recentPosts.map((post) => (
                  <tr key={post.id}>
                    <td>{post.title}</td>

                    <td>
                      <span
                        className={`cp-admin-status ${
                          post.status === 'published'
                            ? 'published'
                            : 'draft'
                        }`}
                      >
                        {post.status === 'published'
                          ? 'Đã xuất bản'
                          : 'Bản nháp'}
                      </span>
                    </td>

                    <td>
                      {new Date(
                        post.created_at
                      ).toLocaleDateString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>

    </div>
  );
}
