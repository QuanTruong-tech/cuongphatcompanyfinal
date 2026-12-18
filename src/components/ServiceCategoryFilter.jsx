import { LayoutGrid } from 'lucide-react';

export default function ServiceCategoryFilter({
  categories = [],
  activeCategory = null,
  onChange,
}) {
  return (
    <div
      className="cp-service-filters"
      aria-label="Lọc danh mục dịch vụ"
    >

      <button
        type="button"
        className={`cp-service-filter ${
          activeCategory === null ? 'active' : ''
        }`}
        aria-pressed={activeCategory === null}
        onClick={() => onChange(null)}
      >
        <LayoutGrid size={17} />
        Tất cả dịch vụ
      </button>

      {categories.map(category => (
        <button
          key={category.id}
          type="button"
          className={`cp-service-filter ${
            activeCategory === category.id
              ? 'active'
              : ''
          }`}
          aria-pressed={
            activeCategory === category.id
          }
          onClick={() => onChange(category.id)}
        >
          {category.name}
        </button>
      ))}

    </div>
  );
}