
import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  ArrowLeft,
  Search,
} from 'lucide-react';

import {
  getActiveEquipment,
} from '../lib/equipment';

import usePublicContent
  from '../hooks/usePublicContent';

import EquipmentCard
  from '../components/EquipmentCard';

import {
  ContentState,
} from '../components/LandingContentCommon';

export default function EquipmentPage() {
  const state = usePublicContent(
    getActiveEquipment,
    []
  );

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  // =====================================
  // SEO
  // =====================================

  useEffect(() => {
    const previousTitle = document.title;

    document.title =
      'Thiết bị vệ sinh công nghiệp | Cường Phát';

    window.scrollTo({
      top: 0,
      behavior: 'auto',
    });

    return () => {
      document.title = previousTitle;
    };
  }, []);

  // =====================================
  // DANH MỤC
  // =====================================

  const categories = [
    ...new Set(
      state.data
        .map(item => item.category)
        .filter(Boolean)
    ),
  ];

  // =====================================
  // TÌM KIẾM VÀ LỌC
  // =====================================

  const filteredItems = state.data.filter(
    item => {
      const matchesCategory =
        !category ||
        item.category === category;

      const keyword =
        search.trim().toLocaleLowerCase('vi');

      const matchesSearch = [
        item.name,
        item.brand,
        item.summary,
        item.category,
      ].some(value =>
        String(value ?? '')
          .toLocaleLowerCase('vi')
          .includes(keyword)
      );

      return matchesCategory && matchesSearch;
    }
  );

  return (
    <section
      className="cp-lp-section cp-lp-equipment-page"
      aria-labelledby="cp-equip-list-title"
    >
      <div className="container">

        <Link
          to="/#equipment"
          className="cp-lp-back"
        >
          <ArrowLeft size={17} />
          Quay về trang chủ
        </Link>

        <div className="cp-lp-heading">
          <div>

            <span className="cp-lp-eyebrow">
              THIẾT BỊ
            </span>

            <h1 id="cp-equip-list-title">
              Thiết bị vệ sinh công nghiệp
            </h1>

          </div>
        </div>

        <ContentState
          state={state}
          emptyText="Danh sách thiết bị đang được cập nhật."
        >

          <div className="cp-lp-filter">

            <label className="cp-lp-search">
              <Search size={20} />

              <input
                type="search"
                aria-label="Tìm thiết bị"
                placeholder="Tìm kiếm thiết bị..."
                value={search}
                onChange={event =>
                  setSearch(event.target.value)
                }
              />
            </label>

            <select
              aria-label="Danh mục thiết bị"
              value={category}
              onChange={event =>
                setCategory(event.target.value)
              }
            >
              <option value="">
                Tất cả danh mục
              </option>

              {categories.map(value => (
                <option
                  key={value}
                  value={value}
                >
                  {value}
                </option>
              ))}
            </select>

            <span>
              {filteredItems.length} thiết bị
            </span>

          </div>

          {filteredItems.length > 0 ? (

            <div className="cp-lp-equipment-grid">
              {filteredItems.map(item => (
                <EquipmentCard
                  key={item.id}
                  item={item}
                />
              ))}
            </div>

          ) : (

            <div className="cp-lp-state">
              Không tìm thấy thiết bị phù hợp.
            </div>

          )}

        </ContentState>

      </div>
    </section>
  );
}
