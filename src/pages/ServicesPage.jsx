    import { useEffect, useState } from 'react';

    import {
    Link,
    useSearchParams,
    } from 'react-router-dom';

    import {
    ChevronRight,
    Search,
    BriefcaseBusiness,
    RefreshCw,
    } from 'lucide-react';

    import {
    getPublishedServices,
    } from '../lib/services';

    import {
    getActiveServiceCategories,
    } from '../lib/serviceCategories';

    import ServiceCard from '../components/ServiceCard';

    import ServiceCategoryFilter
    from '../components/ServiceCategoryFilter';

    import '../styles/services.css';
    import PageSEO from '../components/PageSEO';

import {
  createServicesPageSEO,
} from '../lib/serviceSEO';

import {
  useSiteSettings,
} from '../contexts/SiteSettingsContext';

    // =====================================
    // CHUẨN HÓA TÌM KIẾM TIẾNG VIỆT
    // =====================================

    function normalizeSearch(value = '') {
    return String(value ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .trim();
    }

    // =====================================
    // TRANG DANH SÁCH DỊCH VỤ
    // =====================================

    export default function ServicesPage() {
    const { settings } = useSiteSettings();

    const seo = createServicesPageSEO(settings);

    const [services, setServices] = useState([]);

    const [categories, setCategories] = useState([]);

    const [search, setSearch] = useState('');

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');

    const [reload, setReload] = useState(0);

    // =====================================
    // ĐỒNG BỘ DANH MỤC VỚI URL
    // =====================================

    const [searchParams, setSearchParams] =
        useSearchParams();

    const categorySlug =
        searchParams.get('category');

    const activeCategory =
        categories.find(
        category => category.slug === categorySlug
        )?.id ?? null;

    function setActiveCategory(categoryId) {

        const nextParams =
        new URLSearchParams(searchParams);

        const category = categories.find(
        item => item.id === categoryId
        );

        if (category) {
        nextParams.set(
            'category',
            category.slug
        );
        } else {
        nextParams.delete('category');
        }

        setSearchParams(nextParams);
    }

    // =====================================
    // LẤY DỮ LIỆU TỪ SUPABASE
    // =====================================

    useEffect(() => {

        let cancelled = false;

        async function loadData() {

        setLoading(true);

        setError('');

        try {

            const [
            serviceData,
            categoryData,
            ] = await Promise.all([
            getPublishedServices(),
            getActiveServiceCategories(),
            ]);

            if (cancelled) return;

            setServices(serviceData ?? []);

            setCategories(categoryData ?? []);

        } catch (err) {

            console.error('Load services:', err);

            if (!cancelled) {
            setError(
                'Không thể tải danh sách dịch vụ.'
            );
            }

        } finally {

            if (!cancelled) {
            setLoading(false);
            }

        }
        }

        loadData();

        return () => {
        cancelled = true;
        };

    }, [reload]);

    // =====================================
    // CUỘN LÊN ĐẦU TRANG KHI TRUY CẬP
    // =====================================

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // =====================================
    // DANH MỤC ĐANG HOẠT ĐỘNG
    // =====================================

    const activeCategoryIds = new Set(
        categories.map(category => category.id)
    );

    // =====================================
    // CHUẨN HÓA TỪ KHÓA
    // =====================================

    const keyword = normalizeSearch(search);

    // =====================================
    // LỌC DANH SÁCH DỊCH VỤ
    // =====================================

    const filteredServices = services.filter(service => {

        // Chỉ hiển thị dịch vụ đã xuất bản

        const isPublished =
        service.status === 'published';

        // Chỉ hiển thị danh mục đang hoạt động

        const visibleCategory =
        !service.category_id ||
        activeCategoryIds.has(service.category_id);

        // Kiểm tra danh mục đang được chọn

        const matchCategory =
        activeCategory === null ||
        service.category_id === activeCategory;

        // Tìm kiếm có dấu và không dấu

        const matchSearch =
        !keyword ||
        normalizeSearch(service.title)
            .includes(keyword) ||
        normalizeSearch(service.excerpt)
            .includes(keyword) ||
        normalizeSearch(service.category?.name)
            .includes(keyword);

        return (
        isPublished &&
        visibleCategory &&
        matchCategory &&
        matchSearch
        );

    });

    // =====================================
    // XÓA BỘ LỌC
    // =====================================

    function resetFilters() {

        setSearch('');

        setActiveCategory(null);

    }

    // =====================================
    // GIAO DIỆN
    // =====================================

    return (
  <>
    <PageSEO {...seo} />

    <main
      className="cp-services-page"
      id="main-content"
    >

        {/* =====================================
            HERO SECTION
        ===================================== */}

        <section className="cp-services-hero">

            <div className="cp-services-container">

            <nav
                className="cp-services-breadcrumb"
                aria-label="Breadcrumb"
            >

                <Link to="/">
                Trang chủ
                </Link>

                <ChevronRight size={15} />

                <span aria-current="page">
                Dịch vụ
                </span>

            </nav>

            <p className="cp-services-eyebrow">
                GIẢI PHÁP LÀM SẠCH CHUYÊN NGHIỆP
            </p>

            <h1>
                Dịch vụ của chúng tôi
            </h1>

            <p className="cp-services-intro">

                Cường Phát cung cấp các giải pháp vệ sinh
                công nghiệp chuyên nghiệp, đáp ứng nhu cầu
                của doanh nghiệp, văn phòng, nhà xưởng
                và công trình.

            </p>

            </div>

        </section>

        {/* =====================================
            DANH SÁCH DỊCH VỤ
        ===================================== */}

        <section className="cp-services-section">

            <div className="cp-services-container">

            {/* TIÊU ĐỀ VÀ TÌM KIẾM */}

            <div className="cp-services-heading">

                <div>

                <h2>
                    Danh sách dịch vụ
                </h2>

                <p>
                    Khám phá các giải pháp vệ sinh
                    của Cường Phát.
                </p>

                </div>

                <div className="cp-services-search">

                <Search size={20} />

                <input
                    type="search"
                    aria-label="Tìm kiếm dịch vụ"
                    placeholder="Tìm kiếm dịch vụ..."
                    value={search}
                    onChange={event =>
                    setSearch(event.target.value)
                    }
                />

                </div>

            </div>

            {/* BỘ LỌC DANH MỤC */}

            <ServiceCategoryFilter
                categories={categories}
                activeCategory={activeCategory}
                onChange={setActiveCategory}
            />

            {/* =====================================
                TRẠNG THÁI LOADING
            ===================================== */}

            {loading ? (

                <div
                className="cp-services-state"
                role="status"
                >

                <RefreshCw
                    className="cp-services-spinner"
                    size={32}
                />

                <p>
                    Đang tải dịch vụ...
                </p>

                </div>

            ) : error ? (

                /* =====================================
                TRẠNG THÁI LỖI
                ===================================== */

                <div
                className="cp-services-state"
                role="alert"
                >

                <h3>
                    Không thể tải dịch vụ
                </h3>

                <p>{error}</p>

                <button
                    type="button"
                    onClick={() =>
                    setReload(value => value + 1)
                    }
                >
                    Thử lại
                </button>

                </div>

            ) : filteredServices.length === 0 ? (

                /* =====================================
                KHÔNG CÓ KẾT QUẢ
                ===================================== */

                <div className="cp-services-state">

                <BriefcaseBusiness size={48} />

                <h3>
                    Chưa có dịch vụ phù hợp
                </h3>

                <p>
                    Vui lòng chọn danh mục khác hoặc
                    thay đổi từ khóa tìm kiếm.
                </p>

                <button
                    type="button"
                    onClick={resetFilters}
                >
                    Xem tất cả dịch vụ
                </button>

                </div>

            ) : (

                /* =====================================
                HIỂN THỊ DANH SÁCH DỊCH VỤ
                ===================================== */

                <>

                <p
                    className="cp-services-count"
                    aria-live="polite"
                >
                    Hiển thị {filteredServices.length} dịch vụ
                </p>

                <div className="cp-services-grid">

                    {filteredServices.map(service => (

                    <ServiceCard
                        key={service.id}
                        service={service}
                    />

                    ))}

                </div>

                </>

            )}

            </div>

        </section>

    </main>
  </>
  );
}