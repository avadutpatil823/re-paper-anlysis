import {
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
} from '@mui/material';
import {
  BookOpen,
  Bot,
  ChevronRight,
  Cpu,
  FileArchive,
  FileSearch,
  LayoutDashboard,
  Library,
  LogOut,
  Menu as MenuIcon,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Search,
  Settings,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useColorModeTheme } from '../app/theme.js';
import { tokenStore } from '../services/tokenStore.js';

const navGroups = [
  {
    title: 'Core Workspace',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/upload', label: 'Upload Papers', icon: Upload },
      { to: '/papers', label: 'Paper Library', icon: BookOpen },
    ],
  },
  {
    title: 'Paper Intelligence & Q&A',
    items: [
      { to: '/analysis', label: 'Paper Analysis', icon: Sparkles },
      { to: '/chat', label: 'Paper Chat (AI Q&A)', icon: Bot },
      { to: '/compare', label: 'Compare Papers', icon: Scale },
      { to: '/literature-review', label: 'Literature Review', icon: Library },
      { to: '/citations', label: 'Citation Generator', icon: FileSearch },
      { to: '/search', label: 'Semantic Search', icon: Search },
    ],
  },
  {
    title: 'Output & Exports',
    items: [{ to: '/export', label: 'Export Center', icon: FileArchive }],
  },
  {
    title: 'Management',
    adminOnly: true,
    items: [{ to: '/admin', label: 'Admin Dashboard', icon: Settings }],
  },
];

export function AppLayout() {
  const { mode, toggleMode } = useColorModeTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const user = tokenStore.getUser();
  const isAdmin = user?.roles?.includes?.('ROLE_ADMIN') || user?.roles?.has?.('ROLE_ADMIN');

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });
  const [profileAnchor, setProfileAnchor] = useState(null);

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar-collapsed', String(next));
      return next;
    });
  }

  function logout() {
    tokenStore.clear();
    navigate('/login');
  }

  // Find current active item title
  const currentNav = navGroups
    .flatMap((g) => g.items)
    .find((item) => item.to === location.pathname);
  const pageTitle = currentNav ? currentNav.label : 'Research Workspace';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-100 dark:bg-slate-950">
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center border-b border-slate-800 ${
          collapsed ? 'justify-center px-2' : 'justify-between px-5'
        }`}
      >
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20">
              <Sparkles size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-white">
                Research Analyzer
              </p>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-400">
                <Cpu size={12} />
                <span>Neural Intelligence</span>
              </div>
            </div>
          </div>
        ) : (
          <Tooltip title="Intelligent Research Paper Analyzer" placement="right">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20">
              <Sparkles size={20} />
            </div>
          </Tooltip>
        )}

        <IconButton
          onClick={toggleSidebar}
          size="small"
          className="hidden lg:inline-flex"
          sx={{ color: '#94a3b8', '&:hover': { color: '#ffffff' } }}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </IconButton>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto p-3 text-xs font-semibold">
        {navGroups.map((group) => {
          if (group.adminOnly && !isAdmin) return null;

          return (
            <div key={group.title} className="space-y-1">
              {!collapsed ? (
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {group.title}
                </p>
              ) : (
                <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.08)', my: 1.5 }} />
              )}

              {group.items.map(({ to, label, icon: Icon }) => {
                const navLink = (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-xl py-2.5 transition-all duration-200 ${
                        collapsed ? 'justify-center px-2' : 'px-3'
                      } ${
                        isActive
                          ? 'bg-indigo-600/90 text-white shadow-md shadow-indigo-600/30 dark:bg-indigo-600'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && !collapsed && (
                          <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-white" />
                        )}
                        <Icon
                          size={20}
                          className={
                            isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-indigo-400'
                          }
                        />
                        {!collapsed && <span className="truncate">{label}</span>}
                      </>
                    )}
                  </NavLink>
                );

                return collapsed ? (
                  <Tooltip key={to} title={label} placement="right" arrow>
                    {navLink}
                  </Tooltip>
                ) : (
                  navLink
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer User Card */}
      <div className="border-t border-slate-800 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 p-2.5">
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'indigo.main',
                fontSize: '0.875rem',
                fontWeight: 700,
              }}
            >
              {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {user?.fullName || 'Research User'}
              </p>
              <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
            </div>
            <IconButton
              size="small"
              onClick={logout}
              sx={{ color: '#94a3b8', '&:hover': { color: '#ef4444' } }}
            >
              <LogOut size={16} />
            </IconButton>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Tooltip title={`${user?.fullName || 'User'} (${user?.email})`} placement="right">
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: 'indigo.main',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                }}
              >
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
              </Avatar>
            </Tooltip>
            <Tooltip title="Sign Out" placement="right">
              <IconButton
                size="small"
                onClick={logout}
                sx={{ color: '#94a3b8', '&:hover': { color: '#ef4444' } }}
              >
                <LogOut size={16} />
              </IconButton>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Dynamic Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-slate-800 transition-all duration-300 ease-in-out lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 260, border: 'none' } }}
      >
        {sidebarContent}
      </Drawer>

      {/* Main Container Wrapper */}
      <div
        className={`transition-all duration-300 ease-in-out ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Single Unified Sidebar & Drawer Toggle Button */}
            <Tooltip title={collapsed ? 'Expand Side Panel' : 'Collapse Side Panel'}>
              <IconButton
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setMobileOpen((prev) => !prev);
                  } else {
                    toggleSidebar();
                  }
                }}
                sx={{ color: 'inherit', borderRadius: '8px' }}
              >
                {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
              </IconButton>
            </Tooltip>

            {/* Breadcrumb Path */}
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">Workspace</span>
              <ChevronRight size={14} className="hidden sm:inline text-slate-400" />
              <Chip
                label={pageTitle}
                size="small"
                color="primary"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  borderRadius: '6px',
                  height: '24px',
                }}
              />
            </div>
          </div>

          {/* Right Action Icons & User Dropdown */}
          <div className="flex items-center gap-2">
            <Chip
              icon={<Cpu size={13} className="text-emerald-500" />}
              label="Paper AI Active"
              size="small"
              variant="outlined"
              sx={{
                fontSize: '0.7rem',
                fontWeight: 600,
                borderColor: 'rgba(16, 185, 129, 0.3)',
                bgcolor: 'rgba(16, 185, 129, 0.05)',
                display: { xs: 'none', sm: 'inline-flex' },
              }}
            />

            <Tooltip title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              <IconButton onClick={toggleMode} color="inherit" size="small">
                {mode === 'dark' ? (
                  <Sun size={18} className="text-amber-400" />
                ) : (
                  <Moon size={18} className="text-slate-600" />
                )}
              </IconButton>
            </Tooltip>

            {/* User Profile Menu */}
            <Box>
              <button
                onClick={(e) => setProfileAnchor(e.currentTarget)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100/80 py-1 pl-1 pr-3 transition hover:bg-slate-200/80 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                <Avatar
                  sx={{
                    width: 26,
                    height: 26,
                    bgcolor: 'indigo.main',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </Avatar>
                <span className="max-w-[100px] truncate text-xs font-bold text-slate-900 dark:text-white">
                  {user?.fullName || 'Account'}
                </span>
              </button>

              <Menu
                anchorEl={profileAnchor}
                open={Boolean(profileAnchor)}
                onClose={() => setProfileAnchor(null)}
                PaperProps={{
                  elevation: 4,
                  sx: { borderRadius: '12px', minWidth: 200, mt: 1 },
                }}
              >
                <div className="px-4 py-2.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {user?.fullName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {user?.email}
                  </p>
                </div>
                <Divider />
                <MenuItem
                  onClick={() => {
                    setProfileAnchor(null);
                    logout();
                  }}
                  className="gap-2 text-xs font-semibold text-rose-600"
                >
                  <LogOut size={16} /> Sign out
                </MenuItem>
              </Menu>
            </Box>
          </div>
        </header>

        {/* Content Body */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        {navGroups
          .flatMap((g) => g.items)
          .slice(0, 5)
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-1 py-2 text-[10px] font-bold ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`
              }
            >
              <Icon size={18} />
              <span className="max-w-full truncate">{label}</span>
            </NavLink>
          ))}
      </nav>
    </div>
  );
}
