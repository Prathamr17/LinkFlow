import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Link2,
  Activity,
  Radio,
  LogOut,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/links', label: 'My Links', icon: Link2 },
  { to: '/dashboard/tasks', label: 'Background Tasks', icon: Activity },
  { to: '/dashboard/realtime', label: 'Realtime Stream', icon: Radio },
];

export default function DashboardLayout({ title, subtitle, onQuickCreate, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1D1D21] text-white w-64 px-4 py-6">
      <div className="flex items-center justify-between px-2 mb-6">
        <NavLink to="/" onClick={() => setMobileOpen(false)}>
          <Logo dark />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#C2C2C2] hover:text-white hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {onQuickCreate && (
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onQuickCreate();
          }}
          className="w-full mb-6 flex items-center justify-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] text-white font-semibold text-sm py-2.5 px-4 rounded-xl transition-colors shadow-md shadow-[#1463FF]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create New Link
        </button>
      )}

      <nav className="flex-1 space-y-1.5">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1463FF] text-white shadow-sm'
                  : 'text-[#C2C2C2] hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 mt-4 border-t border-white/10">
        <div className="px-3 py-2 mb-2">
          <p className="text-xs text-[#C2C2C2] uppercase tracking-wider font-semibold">
            Signed in as
          </p>
          <p className="text-sm font-medium text-white truncate mt-0.5">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#C2C2C2] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7FE] text-[#101010]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#D6D6D6]/60 px-4 sm:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D6D6D6] text-[#383838] hover:bg-[#F4F7FE]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#101010] truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-[#383838] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#F4F7FE] text-[#1463FF] border border-[#B1CBFF]">
              <span className="w-2 h-2 rounded-full bg-[#1463FF]" />
              API Connected
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
