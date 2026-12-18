import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart3,
  UserCircle2,
  FolderGit2,
  Mail,
  LogOut,
  ExternalLink,
  RefreshCw,
  Save,
  Plus,
  Trash2,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
  { to: '/admin/profile', label: 'Profile', icon: UserCircle2 },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/inquiries', label: 'Inquiries', icon: Mail },
];

const PAGE_HEADERS = {
  '/admin': {
    prefix: 'Visitor Analytics &',
    accent: 'Telemetry',
    subtitle: 'Track visitor IPs, geolocation, browsers, devices, and traffic sources.',
  },
  '/admin/profile': {
    prefix: 'Profile &',
    accent: 'Resume',
    subtitle: 'Manage public developer details, social links, and Backblaze B2 resume PDF.',
  },
  '/admin/projects': {
    prefix: 'Manage',
    accent: 'Projects',
    subtitle: 'Create, edit, reorder, or feature portfolio projects.',
  },
  '/admin/inquiries': {
    prefix: 'Visitor',
    accent: 'Inquiries',
    subtitle: 'Review messages submitted through your portfolio contact form.',
  },
};

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [saveTick, setSaveTick] = useState(0);
  const [saving, setSaving] = useState(false);
  const [addProjectTick, setAddProjectTick] = useState(0);
  const [projectEditor, setProjectEditor] = useState(null);

  const currentHeader = PAGE_HEADERS[location.pathname] || PAGE_HEADERS['/admin'];
  const showRefresh =
    location.pathname === '/admin' || location.pathname === '/admin/inquiries';
  const showSave = location.pathname === '/admin/profile';
  const showAddProject =
    location.pathname === '/admin/projects' && !projectEditor?.active;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F5F1E8] text-[#102033] flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Midnight Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#102033] text-[#FAF8F3] border-r border-[#1E334D] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1E334D]">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C65D3B] flex items-center justify-center font-black text-white text-sm">
              A
            </div>
            <span className="font-bold text-white tracking-tight">Admin CMS</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-[#B8C4D4] hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#C65D3B] text-white'
                      : 'text-[#B8C4D4] hover:text-white hover:bg-[#19304B]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#1E334D] space-y-1.5">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#B8C4D4] hover:text-white hover:bg-[#19304B] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            View Live Portfolio
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#E89B7E] hover:bg-[#C65D3B]/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Area (offset by fixed sidebar on lg+) */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Sticky spacious top bar showing active tab heading & Refresh */}
        <header className="min-h-[80px] py-3 px-4 sm:px-6 lg:px-8 border-b border-[#E3DCCD] bg-[#FAF8F3]/95 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#102033] hover:bg-[#EFE9DC] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 border-l-[3px] border-[#C65D3B] pl-3.5">
              <h1
                className="text-xl sm:text-2xl font-black tracking-tight text-[#0D1B2A] leading-none truncate"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {currentHeader.prefix}{' '}
                <span className="italic pr-1.5 text-transparent bg-clip-text bg-gradient-to-r from-[#C65D3B] via-[#A14529] to-[#0D1B2A]">
                  {currentHeader.accent}
                </span>
              </h1>
              <p className="text-xs text-[#556476] mt-1 truncate hidden sm:block">
                {currentHeader.subtitle}
              </p>
            </div>
          </div>

          {/* Center: Active Project Name when editing/creating */}
          {projectEditor?.active && (
            <div className="hidden md:flex flex-col items-center justify-center flex-1 min-w-0 px-4">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#C65D3B]">
                {projectEditor.isEditing ? 'Editing Project' : 'New Project'}
              </span>
              <span
                className="text-base sm:text-lg font-black text-[#0D1B2A] tracking-tight truncate max-w-md leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {projectEditor.title || 'Untitled Project'}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {showRefresh && (
              <button
                type="button"
                onClick={() => setRefreshTick((t) => t + 1)}
                disabled={refreshing}
                className="btn-sand text-xs"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>Refresh</span>
              </button>
            )}
            {showSave && (
              <button
                type="button"
                onClick={() => setSaveTick((t) => t + 1)}
                disabled={saving}
                className="btn-navy text-xs py-2 px-4"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            )}
            {showAddProject && (
              <button
                type="button"
                onClick={() => setAddProjectTick((t) => t + 1)}
                className="btn-navy text-xs py-2 px-4"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            )}
            {projectEditor?.active && (
              <>
                <button
                  type="button"
                  onClick={projectEditor.onBack}
                  className="btn-sand text-xs py-2 px-3.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                {projectEditor.isEditing && (
                  <button
                    type="button"
                    onClick={projectEditor.onDelete}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F0] hover:bg-red-600 border border-red-300 hover:border-red-600 text-xs font-bold text-red-600 hover:text-white transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={projectEditor.onSave}
                  disabled={projectEditor.saving}
                  className="btn-navy text-xs py-2 px-4"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{projectEditor.saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </>
            )}
            <Link
              to="/"
              className="text-xs font-bold text-[#C65D3B] hover:underline lg:hidden"
            >
              Live Site →
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet
            context={{
              refreshTick,
              setRefreshing,
              saveTick,
              setSaving,
              addProjectTick,
              setProjectEditor,
            }}
          />
        </main>
      </div>
    </div>
  );
}
