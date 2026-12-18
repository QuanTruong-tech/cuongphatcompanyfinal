import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Briefcase,
  FileText,
  Layers,
  LoaderCircle,
  Image as ImageIcon,
} from 'lucide-react';

import {
  getServices,
  deleteService,
  toggleFeaturedService,
  updateServiceStatus,
} from '../lib/services';

import {
  getServiceCategories,
} from '../lib/serviceCategories';

import './services.css';

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [serviceData, categoryData] =
        await Promise.all([
          getServices(),
          getServiceCategories(),
        ]);

      setServices(serviceData);
      setCategories(categoryData);
    } catch (err) {
      setError(err.message || 'Không thể tải dịch vụ.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredServices = services.filter(service => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      `${service.title} ${service.slug}`
        .toLowerCase()
        .includes(keyword);

    const matchesStatus =
      !statusFilter ||
      service.status === statusFilter;

    const matchesCategory =
      !categoryFilter ||
      service.category_id === categoryFilter;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesCategory
    );
  });

  const publishedCount = services.filter(
    service => service.status === 'published'
  ).length;

  const draftCount = services.filter(
    service => service.status === 'draft'
  ).length;

  const featuredCount = services.filter(
    service => service.is_featured
  ).length;

  async function handleAction(id, action, message) {
    if (busyId) return;

    setBusyId(id);
    setError('');
    setSuccess('');

    try {
      await action();
      await loadData();
      setSuccess(message);
    } catch (err) {
      setError(err.message || 'Thao tác thất bại.');
    } finally {
      setBusyId(null);
    }
  }

  function handleFeatured(service) {
    return handleAction(
      service.id,
      () => toggleFeaturedService(
        service.id,
        !service.is_featured
      ),
      'Đã cập nhật dịch vụ nổi bật.'
    );
  }

  function handleStatus(service) {
    const nextStatus =
      service.status === 'published'
        ? 'draft'
        : 'published';

    return handleAction(
      service.id,
      () => updateServiceStatus(
        service.id,
        nextStatus
      ),
      nextStatus === 'published'
        ? 'Đã xuất bản dịch vụ.'
        : 'Đã chuyển về bản nháp.'
    );
  }

  function handleDelete(service) {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa dịch vụ "${service.title}"?`
    );

    if (!confirmed) return;

    return handleAction(
      service.id,
      () => deleteService(service.id),
      'Đã xóa dịch vụ.'
    );
  }

  return (
    <div className="cp-services-page">

      <div className="cp-services-heading">

        <div>
          <h1>Quản lý dịch vụ</h1>
          <p>
            Quản lý các dịch vụ vệ sinh công nghiệp.
          </p>
        </div>

        <div className="cp-service-heading-actions">

          <Link
            to="/admin/service-categories"
            className="cp-service-secondary"
          >
            <Layers size={18} />
            Danh mục
          </Link>

          <Link
            to="/admin/services/new"
            className="cp-service-primary"
          >
            <Plus size={18} />
            Thêm dịch vụ
          </Link>

        </div>

      </div>

      <div className="cp-service-stats">

        <div className="cp-service-stat">
          <Briefcase size={24} />
          <span>Tổng dịch vụ</span>
          <strong>{services.length}</strong>
        </div>

        <div className="cp-service-stat">
          <Eye size={24} />
          <span>Đã xuất bản</span>
          <strong>{publishedCount}</strong>
        </div>

        <div className="cp-service-stat">
          <FileText size={24} />
          <span>Bản nháp</span>
          <strong>{draftCount}</strong>
        </div>

        <div className="cp-service-stat">
          <Star size={24} />
          <span>Nổi bật</span>
          <strong>{featuredCount}</strong>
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
              placeholder="Tìm kiếm dịch vụ..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />
          </div>

          <select
            aria-label="Lọc trạng thái"
            value={statusFilter}
            onChange={event =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="">Tất cả trạng thái</option>
            <option value="published">Đã xuất bản</option>
            <option value="draft">Bản nháp</option>
          </select>

          <select
            aria-label="Lọc danh mục"
            value={categoryFilter}
            onChange={event =>
              setCategoryFilter(event.target.value)
            }
          >
            <option value="">Tất cả danh mục</option>

            {categories.map(category => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>

        </div>

        {loading ? (
          <div className="cp-service-loading">
            <LoaderCircle className="cp-service-spin" />
            Đang tải dịch vụ...
          </div>
        ) : (
          <div className="cp-service-table-wrap">

            <table className="cp-service-table">

              <thead>
                <tr>
                  <th>Dịch vụ</th>
                  <th>Danh mục</th>
                  <th>Trạng thái</th>
                  <th>Nổi bật</th>
                  <th>Thứ tự</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>

                {filteredServices.map(service => (
                  <tr key={service.id}>

                    <td>
                      <div className="cp-service-item">

                        {service.thumbnail_url ? (
                          <img
                            src={service.thumbnail_url}
                            alt={service.title}
                          />
                        ) : (
                          <div className="cp-service-no-image">
                            <ImageIcon size={24} />
                          </div>
                        )}

                        <div>
                          <strong>{service.title}</strong>
                          <small>{service.slug}</small>
                        </div>

                      </div>
                    </td>

                    <td>
                      {service.category?.name ||
                        'Chưa phân loại'}
                    </td>

                    <td>
                      <span
                        className={
                          `cp-service-status ${service.status}`
                        }
                      >
                        {service.status === 'published'
                          ? 'Đã xuất bản'
                          : 'Bản nháp'}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        title="Dịch vụ nổi bật"
                        aria-label="Thay đổi dịch vụ nổi bật"
                        aria-pressed={service.is_featured}
                        className={
                          service.is_featured
                            ? 'cp-service-star active'
                            : 'cp-service-star'
                        }
                        disabled={Boolean(busyId)}
                        onClick={() =>
                          handleFeatured(service)
                        }
                      >
                        <Star
                          size={21}
                          fill={
                            service.is_featured
                              ? 'currentColor'
                              : 'none'
                          }
                        />
                      </button>
                    </td>

                    <td>{service.sort_order}</td>

                    <td>
                      <div className="cp-service-actions">

                        <Link
                          title="Chỉnh sửa"
                          aria-label="Chỉnh sửa dịch vụ"
                          to={
                            `/admin/services/${service.id}/edit`
                          }
                        >
                          <Pencil size={17} />
                        </Link>

                        <button
                          type="button"
                          title="Thay đổi trạng thái"
                          aria-label="Thay đổi trạng thái"
                          disabled={Boolean(busyId)}
                          onClick={() =>
                            handleStatus(service)
                          }
                        >
                          {service.status === 'published'
                            ? <EyeOff size={17} />
                            : <Eye size={17} />}
                        </button>

                        <button
                          type="button"
                          className="danger"
                          title="Xóa dịch vụ"
                          aria-label="Xóa dịch vụ"
                          disabled={Boolean(busyId)}
                          onClick={() =>
                            handleDelete(service)
                          }
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {!filteredServices.length && (
                  <tr>
                    <td colSpan={6}>
                      <div className="cp-service-empty">

                        <Briefcase size={38} />

                        <strong>
                          Không tìm thấy dịch vụ
                        </strong>

                        <span>
                          Hãy thêm dịch vụ mới hoặc
                          thay đổi bộ lọc.
                        </span>

                        <Link
                          to="/admin/services/new"
                          className="cp-service-primary"
                        >
                          <Plus size={17} />
                          Thêm dịch vụ
                        </Link>

                      </div>
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}