import React, { useState } from 'react';
import { 
  Cpu, Database, Sliders, GitBranch, PlayCircle, 
  BarChart3, Gauge, FileText, Activity, Eye, ShieldAlert,
  Clock, Sparkles, Layers, LayoutDashboard, LogOut, User,
  ChevronDown, ShieldCheck, Wrench
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, modelTrained, currentUser, onLogout }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const primaryNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'identification', label: 'Tool CV & OCR', icon: Eye },
    { id: 'catalogue', label: 'Tool Catalogue', icon: Layers },
    { id: 'inspection', label: 'Visual Defect', icon: ShieldAlert },
    { id: 'prediction', label: 'ANN Wear (VB)', icon: Gauge },
    { id: 'tool-life', label: 'Tool Life (RUL)', icon: Clock },
    { id: 'recommendation', label: 'Recommendations', icon: Sparkles },
    { id: 'explorer', label: 'NASA Dataset', icon: Database },
    { id: 'training', label: 'ANN Training', icon: PlayCircle },
    { id: 'evaluation', label: 'Evaluation', icon: BarChart3 },
    { id: 'report', label: 'Report', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#080d1a]/90 backdrop-blur-xl border-b border-slate-800 px-4 lg:px-6 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div 
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-600/20 border border-cyan-400/30">
            <Wrench className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-wider text-white">
                PRECISION<span className="text-cyan-400">TOOL</span><span className="text-blue-400">.AI</span>
              </span>
              <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                INDUSTRY 4.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-tight flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              NASA Milling Wear · Neural Regression · Computer Vision · ISO 3685
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto w-full xl:w-auto pb-1 xl:pb-0 scrollbar-none">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30 font-semibold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Model Status & User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Status Pill */}
          <div className="hidden xl:flex items-center gap-2 font-mono text-xs text-slate-400 bg-slate-900/80 px-3 py-1 rounded-full border border-slate-800">
            <span className="text-slate-500">Target:</span>
            <span className="text-cyan-400 font-semibold">VB (mm)</span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-500">Model:</span>
            <span className={modelTrained ? 'text-emerald-400 font-semibold' : 'text-cyan-400 font-semibold'}>
              {modelTrained ? 'ONLINE' : 'READY'}
            </span>
          </div>

          {/* User Profile & Sign Out Button */}
          {currentUser && (
            <div className="relative">
              <div 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 cursor-pointer transition-all select-none"
              >
                <div className="w-6 h-6 rounded-md bg-cyan-600/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 text-xs font-bold font-mono">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-white truncate max-w-[120px] leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono leading-none">
                    {currentUser.role}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-slate-900/95 backdrop-blur-2xl border border-slate-700 shadow-2xl p-2 z-50 font-mono text-xs">
                  <div className="px-3 py-2 border-b border-slate-800">
                    <span className="text-slate-500 text-[10px] block uppercase">Active Profile</span>
                    <span className="text-white font-bold block truncate">{currentUser.name}</span>
                    <span className="text-cyan-400 text-[11px] block">{currentUser.role}</span>
                  </div>

                  <div className="p-2 space-y-1 text-slate-300 text-[11px]">
                    <div className="flex items-center gap-2 py-1 px-2 rounded hover:bg-slate-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Clearance: ISO 3685 Metrology</span>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-slate-800">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors text-xs font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out / Switch</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
