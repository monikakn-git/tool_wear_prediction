import React, { useState, useEffect } from 'react';
import { 
  Activity, RefreshCw, ArrowRight, Wrench, Calendar, 
  AlertTriangle, Layers, Box, FileText, CheckCircle2,
  Sparkles, Cpu, ShieldAlert, Disc
} from 'lucide-react';
import { api } from '../services/api';

export default function DashboardPage({ setActiveTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // High-precision CNC milling cutting tool in action with metallic precision aesthetic
  const heroToolImage = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85";

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const s = await api.getToolStats().catch(() => null);
      setStats(s);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn font-sans pb-10">
      
      {/* Header matching modern Command Center style */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <div>
          <div className="flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-[#0099ff] stroke-[2.5]" />
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Command Center Overview
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-normal mt-1">
            Cutting tool health status, ISO 3685 wear regression, active milling cuts, and inventory levels.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button 
            onClick={loadDashboard}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0c1424] hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#0099ff]' : ''}`} />
            <span>Refresh Data</span>
          </button>

          <button 
            onClick={() => setActiveTab('prediction')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0099ff] hover:bg-[#0088ee] text-white text-xs font-semibold shadow-lg shadow-sky-500/25 cursor-pointer transition-all"
          >
            <Activity className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>ANN Wear Risk</span>
          </button>
        </div>
      </div>

      {/* Hero Banner Card in matching dark sleek style */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#081226] via-[#0b1c3d] to-[#071124] border border-blue-900/30 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center justify-between min-h-[260px] shadow-2xl">
        
        {/* Left Side Copy */}
        <div className="relative z-10 max-w-lg space-y-3 text-left">
          <div className="text-[11px] font-extrabold tracking-widest text-[#f59e0b] uppercase flex items-center gap-1.5">
            <span>✨</span>
            <span>MILLING INTELLIGENCE, IN FOCUS</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Keep every cutting edge<br className="hidden sm:inline" /> running with precision.
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 font-normal leading-relaxed">
            Predict tool flank wear, prevent premature catastrophic tool breakdown, and optimize CNC feed rates with NASA milling datasets.
          </p>

          <div className="pt-2">
            <button 
              onClick={() => setActiveTab('catalogue')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b1528] hover:bg-slate-800 border border-white/15 text-white text-xs font-semibold shadow-md transition-all cursor-pointer"
            >
              <span>Explore tool fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Side Visual & Floating Icon */}
        <div className="relative w-full md:w-1/2 h-52 md:h-full flex items-center justify-end mt-4 md:mt-0">
          <img 
            src={heroToolImage} 
            alt="CNC Milling Cutting Tool Overview" 
            className="w-full max-w-md h-48 sm:h-56 object-cover object-center rounded-2xl md:rounded-none opacity-85 shadow-2xl"
          />
          {/* Subtle gradient overlay to blend into card */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#081226] via-transparent to-transparent hidden md:block" />

          {/* Floating Round Tool Badge */}
          <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 w-10 h-10 rounded-2xl bg-white shadow-xl flex items-center justify-center text-[#0099ff]">
            <Disc className="w-5 h-5 text-[#0099ff]" />
          </div>
        </div>
      </div>

      {/* 6 Metric Cards in 3x2 Grid matching modern styling */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Card 1: REGISTERED CUTTERS */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              REGISTERED TOOLING FLEET
            </span>
            <Wrench className="w-4 h-4 text-[#0099ff]" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {stats?.total_tools ?? 17}
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              {stats?.total_tools ? stats.total_tools - 3 : 14} Active
            </span>
            <span className="text-amber-400">
              3 In Regrind/Bay
            </span>
          </div>
        </div>

        {/* Card 2: DUE FOR SERVICE / REGRIND */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              DUE FOR REPLACEMENT
            </span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 tracking-tight">
              2
            </div>
          </div>
          <div className="text-xs font-semibold text-rose-500">
            2 Exceeded ISO 0.60mm Limit
          </div>
        </div>

        {/* Card 3: HIGH-RISK COMPONENTS */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              HIGH-RISK CUTTERS
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-rose-500 tracking-tight">
              1
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            Requires inspection (VB &gt; 0.50 mm)
          </div>
        </div>

        {/* Card 4: JOBS IN PROGRESS / MILLING CUTS */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              MILLING CUTS RECORDED
            </span>
            <Layers className="w-4 h-4 text-[#0099ff]" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              167
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            146 Valid NASA Milling Cut Records
          </div>
        </div>

        {/* Card 5: ANN WEAR REGRESSION */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              ANN FLANK WEAR REGRESSION
            </span>
            <Box className="w-4 h-4 text-[#0099ff]" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Online
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            57 Signal Descriptors · MAE 0.16 mm
          </div>
        </div>

        {/* Card 6: ISO 3685 FAILURE THRESHOLD */}
        <div className="p-6 rounded-2xl bg-[#0a1224]/80 border border-white/10 backdrop-blur-md flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              ISO 3685 WEAR CRITERION
            </span>
            <FileText className="w-4 h-4 text-[#0099ff]" />
          </div>
          <div className="my-3">
            <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              0.60 <span className="text-base font-normal text-slate-400">mm</span>
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium">
            End-of-Life Tool Replacement Limit
          </div>
        </div>

      </div>
    </div>
  );
}
