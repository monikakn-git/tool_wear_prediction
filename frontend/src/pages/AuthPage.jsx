import React, { useState } from 'react';
import { Lock, ArrowUpRight, ChevronDown } from 'lucide-react';

export default function AuthPage({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState('Tooling Engineer');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('••••••••••••••••••••••••••');
  const [fullName, setFullName] = useState('Monika K N');

  // Precision CNC milling machine / high-speed carbide cutting tool photograph
  const bgImage = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2400&q=85";

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = isSignUp ? (fullName || 'Engineer') : (username === 'admin' ? 'Admin' : username);
    const profile = {
      name: cleanName,
      email: `${username}@smarttool.ai`,
      role: 'Admin',
      loginTime: new Date().toLocaleTimeString(),
    };
    localStorage.setItem('tool_app_user', JSON.stringify(profile));
    onLogin(profile);
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center font-sans bg-[#050811] overflow-hidden select-none p-4 sm:p-6">
      {/* Background Precision CNC Milling Tool Photo with dark vignette */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      {/* High-tech dark gradient overlays with subtle blur */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050811]/85 via-[#070c18]/80 to-[#050811]/95 backdrop-blur-[2px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-sky-950/20 via-transparent to-[#050811]/90" />

      {/* Centered Logo Badge placed at the top of the card */}
      <div className="relative z-10 mb-6 flex flex-col items-center">
        <div className="inline-flex items-center gap-3.5 px-5 py-2.5 rounded-2xl bg-[#0e172a]/90 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/80 hover:border-sky-500/30 transition-all">
          {/* Custom Precision Milling Cutter Logo */}
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#0066cc] via-[#0099ff] to-[#38bdf8] p-0.5 shadow-lg shadow-sky-500/35 flex items-center justify-center">
            <div className="w-full h-full bg-[#080f1d] rounded-[10px] flex items-center justify-center">
              <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5 text-[#38bdf8]">
                {/* 4-Flute End Mill / Carbide Cutter Geometry */}
                <circle cx="14" cy="14" r="3.2" fill="#00a3ff" />
                <path d="M14 3v5.5M14 19.5V25M3 14h5.5M19.5 14H25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M6.2 6.2l3.8 3.8M18 18l3.8 3.8M6.2 21.8l3.8-3.8M18 10l3.8-3.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
              </svg>
            </div>
          </div>

          <div className="flex flex-col text-left leading-tight">
            <span className="text-white font-extrabold text-sm tracking-wider uppercase">
              SMARTTOOL
            </span>
            <span className="text-[10px] text-sky-400 font-bold tracking-widest uppercase">
              WEAR INTELLIGENCE
            </span>
          </div>
        </div>
      </div>

      {/* Centered Floating Glass Card */}
      <div className="relative z-10 w-full max-w-[440px]">
        <div className="w-full rounded-3xl p-8 sm:p-10 backdrop-blur-2xl bg-[#111928]/85 border border-white/10 shadow-2xl shadow-black/90">
          
          {/* Top Pill Tag: Cyan lock icon inside square + ACCOUNT ACCESS */}
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-lg bg-[#0099ff]/15 border border-[#0099ff]/30 flex items-center justify-center text-[#0099ff]">
              <Lock className="w-3.5 h-3.5 text-[#0099ff]" />
            </div>
            <span className="text-xs font-bold tracking-wider uppercase text-[#00a3ff]">
              ACCOUNT ACCESS
            </span>
          </div>

          {/* Title & Subtitle */}
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {isSignUp ? 'Create account' : 'Sign in to SMARTTOOL'}
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-1.5 mb-6">
            Enter your engineering credentials to continue.
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Monika K N"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#ebf2f8] text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0099ff] transition-all"
                />
              </div>
            )}

            {/* Role Dropdown */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Role
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full appearance-none px-4 py-2.5 rounded-xl bg-[#131b2a] border border-white/10 text-white text-sm focus:outline-none focus:border-[#0099ff] transition-all cursor-pointer pr-10"
                >
                  <option value="Tooling Engineer">Tooling Engineer</option>
                  <option value="CNC Operator / Machinist">CNC Operator / Machinist</option>
                  <option value="Quality Metrologist">Quality Metrologist</option>
                  <option value="Production Manager">Production Manager</option>
                  <option value="Maintenance Specialist">Maintenance Specialist</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Username or Email Input */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Username or email
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-4 py-2.5 rounded-xl bg-[#ebf2f8] text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0099ff] transition-all shadow-inner"
              />
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="•••••••••••••••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-[#ebf2f8] text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#0099ff] transition-all shadow-inner"
              />
            </div>

            {/* Submit Button with Top-Right Diagonal Arrow */}
            <button
              type="submit"
              className="w-full mt-2 py-3 px-5 rounded-xl bg-[#0099ff] hover:bg-[#0088ee] active:scale-[0.99] text-white font-semibold text-sm shadow-lg shadow-sky-500/30 flex items-center justify-between transition-all cursor-pointer"
            >
              <span>{isSignUp ? 'Sign up' : 'Sign in'}</span>
              <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </form>

          {/* Bottom Switcher Link */}
          <div className="mt-6 text-center text-xs text-slate-400">
            {isSignUp ? (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className="text-[#00a3ff] font-semibold hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </span>
            ) : (
              <span>
                New to SMARTTOOL?{' '}
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className="text-[#00a3ff] font-semibold hover:underline cursor-pointer"
                >
                  Create account
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
