import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Eye,
  Gauge,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';

const navigationGroups = [
  {
    label: 'WORKSPACE',
    items: [
      { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
      { id: 'identification', label: 'Tool CV & OCR', icon: Eye },
      { id: 'catalogue', label: 'Tool Catalogue', icon: Layers },
    ],
  },
  {
    label: 'ENGINEERING',
    items: [
      { id: 'prediction', label: 'Tool Wear Prediction', icon: Gauge },
      { id: 'tool-life', label: 'Tool Life Estimation', icon: Clock },
      { id: 'recommendation', label: 'Recommendations', icon: Sparkles },
    ],
  },
  {
    label: 'DATA & MODELS',
    items: [
      { id: 'dataset-validation', label: 'Dataset', icon: Database },
      { id: 'evaluation', label: 'Evaluation', icon: BarChart3 },
    ],
  },
];

const allNavigationItems = navigationGroups.flatMap((group) => group.items);

export default function IndustrialNavigation({
  activeTab,
  setActiveTab,
  modelTrained,
  currentUser,
  onLogout,
  collapsed,
  onToggleCollapse,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setNotificationsOpen(false);
        setSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredItems = searchQuery.trim()
    ? allNavigationItems.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : [];
  const displayName = currentUser?.name || 'Operator';
  const initials = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const sidebarWidth = collapsed ? 'md:left-[76px]' : 'md:left-64';

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setMobileOpen(false);
    setSearchQuery('');
  };

  const toggleNavigation = () => {
    if (window.matchMedia('(min-width: 768px)').matches) {
      onToggleCollapse();
    } else {
      setMobileOpen((open) => !open);
    }
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/75 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`st-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800/90 bg-[#0b111c] transition-transform duration-200 ease-out md:translate-x-0 ${
          collapsed ? 'is-collapsed' : 'is-expanded'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-800/80 px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-400/10">
            <Wrench className="h-4 w-4 text-sky-300" />
          </div>
          <div className={`min-w-0 flex-1 leading-tight ${collapsed ? 'hidden md:block' : ''}`}>
              <div className="truncate text-sm font-bold tracking-[0.08em] text-slate-100">
                SMARTTOOL
              </div>
              <div className="mt-1 text-[10px] font-medium tracking-[0.14em] text-slate-500">
                OPERATIONS
              </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navigationGroups.map((group) => (
            <section key={group.label}>
              <h2 className={`mb-2 px-3 text-[10px] font-semibold tracking-[0.14em] text-slate-500 ${collapsed ? 'hidden md:block' : ''}`}>
                  {group.label}
              </h2>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id
                    || (item.id === 'dataset-validation' && activeTab === 'explorer');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      title={collapsed ? item.label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-sky-400/10 text-sky-200'
                          : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                      } ${collapsed ? 'md:justify-center md:px-0' : ''}`}
                    >
                      {isActive && (
                        <span className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-sky-300" />
                      )}
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 ${
                          isActive ? 'text-sky-300' : 'text-slate-500 group-hover:text-slate-300'
                        }`}
                      />
                      <span className={`truncate ${collapsed ? 'md:hidden' : ''}`}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>

        <div className="shrink-0 border-t border-slate-800/80 p-3">
          <div className={`flex items-center gap-3 rounded-xl bg-slate-900/70 p-2.5 ${collapsed ? 'md:justify-center' : ''}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700/70 text-xs font-semibold text-slate-100">
              {initials}
            </div>
            <div className={`min-w-0 ${collapsed ? 'hidden md:block' : ''}`}>
                <p className="truncate text-sm font-medium text-slate-200">{displayName}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">{currentUser?.role || 'Operator'}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mt-2 hidden h-9 w-full items-center justify-center gap-2 rounded-lg text-xs text-slate-500 transition-colors hover:bg-slate-800 hover:text-slate-200 md:flex"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /> Collapse navigation</>}
          </button>
        </div>
      </aside>

      <header className={`fixed right-0 top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-800/80 bg-[#0b111c]/95 px-4 backdrop-blur-xl sm:px-6 ${sidebarWidth}`}>
        <button
          type="button"
          onClick={toggleNavigation}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="relative hidden w-full max-w-xl sm:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            ref={searchInputRef}
            type="search"
            placeholder="Search modules..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full rounded-lg border border-slate-800 bg-slate-900/60 py-2.5 pl-10 pr-16 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500/60 focus:outline-none"
            aria-label="Search navigation"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-700 bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-400">
            Ctrl K
          </span>
          {searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-xl border border-slate-700 bg-[#101827] p-1.5 shadow-2xl">
              {filteredItems.length ? filteredItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                  >
                    <Icon className="h-4 w-4 text-sky-300" />
                    {item.label}
                  </button>
                );
              }) : (
                <p className="px-3 py-2.5 text-sm text-slate-500">No matching modules</p>
              )}
            </div>
          )}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen((open) => !open)}
              aria-label="System status"
              aria-expanded={notificationsOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <Bell className="h-4 w-4" />
            </button>
            {notificationsOpen && (
              <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-slate-700 bg-[#101827] p-4 shadow-2xl">
                <p className="text-sm font-semibold text-slate-100">System status</p>
                <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${modelTrained ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <div>
                    <p className="text-sm text-slate-200">ANN wear model</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {modelTrained ? 'A trained model is available for inference.' : 'Train or load a model before requesting an ANN estimate.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  className="mt-3 flex w-full items-center justify-center gap-1 text-xs text-slate-400 transition-colors hover:text-white"
                >
                  Close <ChevronDown className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>
    </>
  );
}
