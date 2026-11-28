import React, { useState } from 'react';
import { 
  Lock, Mail, User, ArrowRight, Eye, EyeOff, Shield, Wrench
} from 'lucide-react';

export default function AuthPage({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('engineer@machining.com');
  const [password, setPassword] = useState('password123');
  const [fullName, setFullName] = useState('Monika K N');
  const [role, setRole] = useState('Tooling Engineer');
  const [rememberMe, setRememberMe] = useState(true);

  // Authentic CNC end mills / precision machining photograph
  const bgImage = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2400&q=85";

  const handleSubmit = (e) => {
    e.preventDefault();
    const profile = {
      name: isSignUp ? fullName : (email.split('@')[0] || 'Tooling Engineer'),
      email: email,
      role: role,
      loginTime: new Date().toLocaleTimeString(),
    };
    localStorage.setItem('tool_app_user', JSON.stringify(profile));
    onLogin(profile);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center font-sans bg-[#06090e] px-4">
      {/* Background Tool Photo */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      {/* Deep Industrial Tint & Dark Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06090e]/85 via-[#0b1120]/90 to-[#06090e]/95 backdrop-blur-[3px]" />

      {/* Standalone Translucent Authentication Card */}
      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-2xl p-8 backdrop-blur-2xl bg-[#0b1329]/75 border border-cyan-500/20 shadow-2xl shadow-black/90">
          
          {/* Header & Logo */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 mx-auto flex items-center justify-center shadow-lg shadow-cyan-500/20 mb-3 border border-cyan-400/30">
              <Wrench className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white uppercase font-mono">
              Precision Tool Intelligence
            </h1>
            <p className="text-xs text-slate-400 font-mono mt-1">
              Milling Tool Health & Operational Control
            </p>
          </div>

          {/* Clean Sign In / Sign Up Switcher */}
          <div className="flex p-1 rounded-xl bg-slate-900/80 border border-slate-700/60 mb-6">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all cursor-pointer ${
                !isSignUp 
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg transition-all cursor-pointer ${
                isSignUp 
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1 text-xs font-mono">
                <label className="text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Monika K N"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                />
              </div>
            )}

            <div className="space-y-1 text-xs font-mono">
              <label className="text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                Workstation Email / ID
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="engineer@machining.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
              />
            </div>

            <div className="space-y-1 text-xs font-mono">
              <label className="text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  Password
                </span>
                {!isSignUp && (
                  <button 
                    type="button" 
                    onClick={() => alert('Demo password: password123')}
                    className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    Forgot?
                  </button>
                )}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-white pr-10 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1 text-xs font-mono">
              <label className="text-slate-300 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                Clearance Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
              >
                <option value="Tooling Engineer">Tooling Engineer</option>
                <option value="CNC Operator">CNC Operator</option>
                <option value="Quality Metrologist">Quality Metrologist</option>
                <option value="Academic Examiner">Academic Examiner</option>
                <option value="Production Supervisor">Production Supervisor</option>
              </select>
            </div>

            <div className="flex items-center justify-between font-mono text-xs text-slate-400 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span>Keep session active</span>
              </label>
              <span className="text-[11px] text-cyan-400">ISO 3685 Standard</span>
            </div>

            <button
              type="submit"
              className="w-full mt-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-semibold tracking-wide uppercase shadow-lg shadow-cyan-600/30 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isSignUp ? 'Create Profile' : 'Access Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Bypass link */}
          <div className="mt-5 pt-4 border-t border-slate-800 text-center">
            <button
              type="button"
              onClick={() => {
                const profile = {
                  name: 'Monika K N',
                  email: 'engineer@machining.com',
                  role: 'Tooling Engineer',
                  loginTime: new Date().toLocaleTimeString(),
                };
                localStorage.setItem('tool_app_user', JSON.stringify(profile));
                onLogin(profile);
              }}
              className="text-xs font-mono text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Continue directly as <span className="text-cyan-400 underline underline-offset-2">Guest Engineer</span> →
            </button>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="mt-4 text-center text-[11px] font-mono text-slate-500">
          Precision Tool Intelligence System · NASA Ames Benchmark
        </div>
      </div>
    </div>
  );
}
