import React, { useState } from 'react';
import { 
  Cpu, Database, Sliders, GitBranch, PlayCircle, 
  BarChart3, Gauge, FileText, Activity, Eye, ShieldAlert,
  Clock, Sparkles, Layers, LayoutDashboard, LogOut, User,
  ChevronDown, ShieldCheck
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
    <header className="sticky top-0 z-50 bg-[#0d1117]/85 backdrop-blur-xl border-b border-white/10 px-4 lg:px-6 py-2.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-center justify-between gap-3">
        {/* Brand / Logo */}
        <div 
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#e87524] to-[#315a73] flex items-center justify-center shadow-lg shadow-[#e87524]/20 border border-[#e87524]/40">
            <Cpu className="w-5 h-5 text-white group-hover:rotate-12 transition-transform duration-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-wider text-[#f4f5f3]">
                SMART<span className="text-[#e87524]">TOOL</span><span className="text-cyan-400">.AI</span>
              </span>
              <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-white/5 text-[#adb5bd] border border-white/10">
                v2.0 INDUSTRY 4.0
              </span>
            </div>
            <p className="text-[11px] text-[#73808b] font-mono tracking-tight flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              NASA Milling Wear · CV · OCR · RUL · Expert Systems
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
                    ? 'bg-gradient-to-r from-[#e87524] to-[#d6671a] text-white shadow-lg shadow-[#e87524]/25 font-semibold'
                    : 'text-[#73808b] hover:text-[#f4f5f3] hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#73808b]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Model Status & User Profile */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Status Pill */}
          <div className="hidden xl:flex items-center gap-2 font-mono text-xs text-[#73808b] bg-[#151b22]/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
            <span className="text-gray-400">Target:</span>
            <span className="text-[#e87524] font-semibold">VB (mm)</span>
            <span className="text-white/10">|</span>
            <span className="text-gray-400">Model:</span>
            <span className={modelTrained ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
              {modelTrained ? 'ONLINE' : 'READY'}
            </span>
          </div>

          {/* User Profile & Sign Out Button */}
          {currentUser && (
            <div className="relative">
              <div 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#151b22]/90 hover:bg-[#1f2937] border border-white/10 cursor-pointer transition-all select-none"
              >
                <div className="w-6 h-6 rounded-md bg-[#e87524]/20 border border-[#e87524]/40 flex items-center justify-center text-[#e87524] text-xs font-bold font-mono">
                  {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-white truncate max-w-[120px] leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-[#73808b] font-mono leading-none">
                    {currentUser.role}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#73808b]" />
              </div>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#151b22]/95 backdrop-blur-2xl border border-white/10 shadow-2xl p-2 z-50 font-mono text-xs animate-fadeIn">
                  <div className="px-3 py-2 border-b border-white/10">
                    <span className="text-[#73808b] text-[10px] block uppercase">Active Operator</span>
                    <span className="text-white font-bold block truncate">{currentUser.name}</span>
                    <span className="text-[#e87524] text-[11px] block">{currentUser.role}</span>
                  </div>

                  <div className="p-2 space-y-1 text-[#adb5bd] text-[11px]">
                    <div className="flex items-center gap-2 py-1 px-2 rounded hover:bg-white/5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Clearance: Level 4 CNC</span>
                    </div>
                  </div>

                  <div className="pt-1 border-t border-white/10">
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-xs font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Switch Operator / Sign Out</span>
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
