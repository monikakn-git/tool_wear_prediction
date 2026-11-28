import React, { useState } from 'react';
import { Lock, ArrowUpRight, Sparkles, ChevronDown, Wrench } from 'lucide-react';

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
    const profile = {
      name: isSignUp ? fullName : (username === 'admin' ? 'SMARTTOOL Lead Engineer' : username),
      email: `${username}@smarttool.ai`,
      role: role,
      loginTime: new Date().toLocaleTimeString(),
    };
    localStorage.setItem('tool_app_user', JSON.stringify(profile));
    onLogin(profile);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-between font-sans bg-[#050811] overflow-hidden select-none">
      {/* Background Precision CNC Milling Tool Photo with dark vignette */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      {/* High-tech dark gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050811]/80 via-[#070c18]/70 to-[#050811]/92" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-transparent to-[#050811]/70" />

      {/* Left side brand pill on photo */}
      <div className="hidden lg:flex flex-col justify-between h-full p-12 z-10 w-1/2 min-h-screen">
        <div className="pt-20 pl-6">
          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#0b1324]/85 backdrop-blur-xl border border-white/10 shadow-2xl">
            <div className="w-8 h-8 rounded-lg bg-[#0099ff] flex items-center justify-center shadow-lg shadow-sky-500/40 text-white font-black text-base">
              T
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-white font-extrabold text-sm tracking-wider uppercase">
                SMARTTOOL
              </span>
              <span className="text-[10px] text-sky-400 font-semibold tracking-widest uppercase">
                WEAR INTELLIGENCE
              </span>
            </div>
          </div>
        </div>

        {/* Bottom indicator badge */}
        <div className="pb-8 pl-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0b1324]/80 backdrop-blur-md border border-white/10 text-xs text-slate-300 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-[#0099ff]" />
            <span>NASA Milling Dataset · ISO 3685 Flank Wear Standard</span>
          </div>
        </div>
      </div>

      {/* Right side floating glass card */}
      <div className="w-full lg:w-1/2 p-4 sm:p-8 lg:p-12 z-10 flex justify-center lg:justify-end">
        <div className="w-full max-w-[440px] rounded-3xl p-8 sm:p-10 backdrop-blur-2xl bg-[#111928]/85 border border-white/10 shadow-2xl shadow-black/80">
          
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

            {/* Username or Email Input (Clean light pill matching reference theme) */}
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

            {/* Password Input (Clean light pill matching reference theme) */}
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
