import React, { useState } from 'react';
import { 
  Menu, Search, Bell, Sun, LogOut, ChevronDown, 
  LayoutDashboard, Eye, Layers, ShieldAlert, Gauge, 
  Clock, Sparkles, Database, PlayCircle, BarChart3, FileText
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, modelTrained, currentUser, onLogout }) {
  const [searchQuery, setSearchQuery] = useState('');

  const primaryNavItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { id: 'identification', label: 'Tool CV & OCR', icon: Eye },
    { id: 'catalogue', label: 'Tool Catalogue', icon: Layers },
    { id: 'inspection', label: 'Visual Inspection', icon: ShieldAlert },
    { id: 'prediction', label: 'ANN Wear (VB)', icon: Gauge },
    { id: 'tool-life', label: 'Tool Life (RUL)', icon: Clock },
    { id: 'recommendation', label: 'Recommendations', icon: Sparkles },
    { id: 'explorer', label: 'NASA Dataset', icon: Database },
    { id: 'training', label: 'ANN Training', icon: PlayCircle },
    { id: 'evaluation', label: 'Evaluation', icon: BarChart3 },
    { id: 'report', label: 'Report', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#080d19] border-b border-slate-800/80 shadow-md">
      {/* Top Header Row matching Image 1 */}
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
        
        {/* Left: Menu Hamburger + Quick Search with Ctrl+K */}
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button 
            type="button"
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Quick navigation or search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0c1424] border border-slate-800 rounded-xl pl-10 pr-16 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#0099ff] transition-all"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
              Ctrl+K
            </span>
          </div>
        </div>

        {/* Right: Notifications, Theme, User Pill, and Exit Button matching Image 1 */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Notification Bell */}
          <button 
            type="button" 
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            <span className="w-1.5 h-1.5 bg-[#0099ff] rounded-full absolute top-2 right-2"></span>
          </button>

          {/* Theme Switcher Sun */}
          <button 
            type="button" 
            className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
          >
            <Sun className="w-4 h-4" />
          </button>

          {/* User Badge Pill matching Image 1 */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#0e172a] border border-slate-800 select-none">
            <div className="w-7 h-7 rounded-lg bg-[#0099ff] flex items-center justify-center text-white font-extrabold text-xs shadow-md shadow-sky-500/20">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'V'}
            </div>
            <div className="text-left hidden sm:block leading-tight">
              <div className="text-xs font-bold text-white tracking-tight">
                {currentUser?.name || 'VEHIX Administrator'}
              </div>
              <div className="text-[10px] font-extrabold tracking-wider text-[#00a3ff] uppercase">
                {currentUser?.role ? currentUser.role.toUpperCase() : 'ADMIN'}
              </div>
            </div>
          </div>

          {/* Exit / Sign Out Button matching Image 1 */}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-red-500/10 hover:border-red-500/30 text-slate-300 hover:text-red-400 text-xs font-semibold cursor-pointer transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="border-t border-slate-800/80 bg-[#060a14]/60">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <nav className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {primaryNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#0099ff] text-white shadow-md shadow-sky-500/25 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
