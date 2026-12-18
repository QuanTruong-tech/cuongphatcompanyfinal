
import { useState } from 'react';
import {
  NavLink,
  Outlet,
  useNavigate
} from 'react-router-dom';
import {
  LayoutDashboard,
  Image,
  Newspaper,
  Star,
  Images,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  BriefcaseBusiness,
  Layers,
  X,
  UserCircle,
  Wrench,
  ListOrdered,
  ShieldCheck,
  CircleHelp,
  FileText,
} from 'lucide-react';




import { supabase } from '../lib/supabase';
import './admin.css';

const menuItems = [
  {
    title: 'Tổng quan',
    path: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Banner trang chủ',
    path: '/admin/banners',
    icon: Image,
  },
  {
    title: 'Quản lý bài viết',
    path: '/admin/posts',
    icon: Newspaper,
  },
  {
    title: 'Tin nổi bật',
    path: '/admin/featured',
    icon: Star,
  },
  {
    title: 'Dịch vụ',
    path: '/admin/services',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Danh mục dịch vụ',
    path: '/admin/service-categories',
    icon: Layers,
  },
  {
    title: 'Thiết bị',
    path: '/admin/equipment',
    icon: Wrench,
  },
  {
    title: 'Quy trình',
    path: '/admin/process',
    icon: ListOrdered,
  },
  {
    title: 'Hình ảnh dịch vụ',
    path: '/admin/gallery',
    icon: Images,
  },
  {
    title: 'Thư viện ảnh',
    path: '/admin/media',
    icon: Images,
  },
  {
  title: 'Giá trị dịch vụ',
  path: '/admin/benefits',
  icon: ShieldCheck,
},
{
  title: 'Câu hỏi thường gặp',
  path: '/admin/faq',
  icon: CircleHelp,
},
  {
    title: 'Cài đặt website',
    path: '/admin/settings',
    icon: Settings,
  },
  {
  title: 'Quản lý chính sách',
  path: '/admin/policies',
  icon: FileText,
},
];
export default function AdminLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Đăng xuất thất bại: ' + error.message);
      return;
    }

    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="cp-admin">

      {sidebarOpen && (
        <div
          className="cp-admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`cp-admin-sidebar ${
          sidebarOpen ? 'is-open' : ''
        }`}
      >
        <div className="cp-admin-brand">
          <div className="cp-admin-logo">CP</div>

          <div>
            <strong>CƯỜNG PHÁT</strong>
            <small>Website Management</small>
          </div>

          <button
            className="cp-admin-close"
            aria-label="Đóng menu"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="cp-admin-menu-label">
          QUẢN TRỊ NỘI DUNG
        </div>

        <nav className="cp-admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/admin'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `cp-admin-nav-item ${
                    isActive ? 'active' : ''
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="cp-admin-sidebar-bottom">

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="cp-admin-nav-item"
          >
            <ExternalLink size={19} />
            <span>Xem website</span>
          </a>

          <button
            className="cp-admin-nav-item cp-admin-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Đăng xuất</span>
          </button>

        </div>
      </aside>

      <div className="cp-admin-main">

        <header className="cp-admin-header">
          <div className="cp-admin-header-left">
            <button
              className="cp-admin-menu-toggle"
              aria-label="Mở menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={24} />
            </button>

            <span>Hệ thống quản trị website</span>
          </div>

          <div className="cp-admin-account">
            <UserCircle size={30} />

            <div>
              <strong>Administrator</strong>
              <small>Quản trị viên</small>
            </div>
          </div>
        </header>

        <main className="cp-admin-content">
          <Outlet />
        </main>

        <footer className="cp-admin-footer">
          © {new Date().getFullYear()} Cường Phát CMS
        </footer>

      </div>
    </div>
  );
}
