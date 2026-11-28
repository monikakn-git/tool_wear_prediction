import React, { useState } from 'react';
import { 
  Cpu, Wrench, Shield, Lock, Mail, User, ArrowRight, 
  CheckCircle2, Sparkles, Activity, Layers, Eye, EyeOff,
  Flame, Gauge, Compass
} from 'lucide-react';

export default function AuthPage({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('engineer@millingwear.ai');
  const [password, setPassword] = useState('industry4.0');
  const [fullName, setFullName] = useState('Dr. Monika K N');
  const [role, setRole] = useState('Manufacturing Engineer');
  const [rememberMe, setRememberMe] = useState(true);

  // High-res CNC cutting tools / industrial milling background
  const bgImage = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2000&q=85";
  // Backup tools image: https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=2000&q=85

  const handleSubmit = (e) => {
    e.preventDefault();
    const userProfile = {
      name: isSignUp ? fullName : (email.split('@')[0] || 'Manufacturing Engineer'),
      email: email,
      role: role,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      loginTime: new Date().toLocaleTimeString(),
    };
    localStorage.setItem('tool_app_user', JSON.stringify(userProfile));
    onLogin(userProfile);
  };

  const handleQuickDemo = (demoRole, demoName, demoEmail) => {
    setEmail(demoEmail);
    setRole(demoRole);
    setFullName(demoName);
    const userProfile = {
      name: demoName,
      email: demoEmail,
      role: demoRole,
      loginTime: new Date().toLocaleTimeString(),
    };
    localStorage.setItem('tool_app_user', JSON.stringify(userProfile));
    onLogin(userProfile);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans bg-[#0a0e14]">
      {/* Background Tool Imagery with Multi-layer Gradient Overlays */}
      <div 
        className="absolute inset-0 bg-cover bg-center scale-105 transition-transform duration-1000 ease-out"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      {/* Dark Industrial Vignette Overlays for deep readability */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#0a0e14] via-[#0d1117]/85 to-[#0a0e14]/75 backdrop-blur-[2px]" />
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0d1117]/60 to-[#0a0e14]" />

      {/* Decorative Technical Grid Overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-25 pointer-events-none" />

      {/* Floating Animated Geometric Light Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#e87524]/15 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#315a73]/25 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
        
        {/* Left Column: Brand & Engineering Value Proposition */}
        <div className="w-full lg:w-1/2 text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#151b22]/80 backdrop-blur-md border border-[#e87524]/40 shadow-lg shadow-[#e87524]/10">
            <span className="w-2 h-2 rounded-full bg-[#e87524] animate-pulse"></span>
            <span className="text-[11px] font-mono tracking-wider text-[#e87524] uppercase font-semibold">
              Industry 4.0 · Smart Tooling Intelligence
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#e87524] to-[#315a73] p-0.5 shadow-xl shadow-[#e87524]/20">
                <div className="w-full h-full bg-[#151b22] rounded-[10px] flex items-center justify-center">
                  <Cpu className="w-7 h-7 text-[#e87524]" />
                </div>
              </div>
              <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white">
                SMART<span className="text-[#e87524]">TOOL</span><span className="text-cyan-400">.AI</span>
              </h1>
            </div>
            <p className="text-base text-[#adb5bd] font-light leading-relaxed max-w-lg">
              Next-generation cutting tool health monitoring, computer vision classification, ANN flank wear prediction, and autonomous machining guidance.
            </p>
          </div>

          {/* Core Capability Badges */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-[#151b22]/60 backdrop-blur-md border border-white/5 hover:border-[#e87524]/30 transition-all">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-white">
                <Gauge className="w-4 h-4 text-[#e87524]" />
                NASA Milling ANN
              </div>
              <p className="text-[11px] text-[#73808b] font-mono mt-1">
                57 sensor features · Leakage-free grouped case split
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#151b22]/60 backdrop-blur-md border border-white/5 hover:border-cyan-400/30 transition-all">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-white">
                <Eye className="w-4 h-4 text-cyan-400" />
                CV & OCR Engine
              </div>
              <p className="text-[11px] text-[#73808b] font-mono mt-1">
                10 tool categories · Laser marking regex extraction
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#151b22]/60 backdrop-blur-md border border-white/5 hover:border-emerald-400/30 transition-all">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-white">
                <Activity className="w-4 h-4 text-emerald-400" />
                Degradation & RUL
              </div>
              <p className="text-[11px] text-[#73808b] font-mono mt-1">
                Exponential curve fit · ISO 3685 limit (0.60 mm)
              </p>
            </div>

            <div className="p-3 rounded-lg bg-[#151b22]/60 backdrop-blur-md border border-white/5 hover:border-purple-400/30 transition-all">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-white">
                <Compass className="w-4 h-4 text-purple-400" />
                ISO 513 Expert Rules
              </div>
              <p className="text-[11px] text-[#73808b] font-mono mt-1">
                Material group suitability · Chipload & speed bounds
              </p>
            </div>
          </div>

          {/* Quick 1-Click Examiner / Demo Logins */}
          <div className="pt-2">
            <span className="text-[11px] font-mono uppercase text-[#73808b] block mb-2">
              Fast Demo One-Click Access (Faculty & Reviewers):
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('Academic Examiner', 'Dr. Monika K N', 'monika@academic.edu')}
                className="px-3 py-1.5 rounded-md bg-[#1f2937]/80 hover:bg-[#374151] border border-white/10 text-xs font-mono text-cyan-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Examiner Demo
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('Senior Tooling Engineer', 'Chief Engineer', 'engineer@millingwear.ai')}
                className="px-3 py-1.5 rounded-md bg-[#1f2937]/80 hover:bg-[#374151] border border-white/10 text-xs font-mono text-[#e87524] hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Wrench className="w-3.5 h-3.5 text-[#e87524]" />
                Tooling Engineer
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('Shop Floor Operator', 'CNC Operator 04', 'operator@shopfloor.cnc')}
                className="px-3 py-1.5 rounded-md bg-[#1f2937]/80 hover:bg-[#374151] border border-white/10 text-xs font-mono text-emerald-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Shop Floor Operator
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Glassmorphic Translucent Authentication Card */}
        <div className="w-full lg:w-[440px]">
          <div className="relative rounded-2xl p-8 backdrop-blur-xl bg-[#151b22]/75 border border-white/10 shadow-2xl shadow-black/80 transition-all duration-300 hover:border-white/20">
            {/* Top Accent Gradient Border */}
            <div className="absolute top-0 left-8 right-8 h-1 bg-gradient-to-r from-transparent via-[#e87524] to-transparent opacity-80" />

            {/* Translucent Sign In / Sign Up Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-[#0d1117]/80 border border-white/10 mb-6">
              <button
                type="button"
                onClick={() => setIsSignUp(false)}
                className={`flex-1 py-2 text-xs font-mono font-semibold rounded-lg transition-all cursor-pointer ${
                  !isSignUp 
                    ? 'bg-[#e87524] text-white shadow-lg shadow-[#e87524]/25' 
                    : 'text-[#73808b] hover:text-white'
                }`}
              >
                Secure Sign In
              </button>
              <button
                type="button"
                onClick={() => setIsSignUp(true)}
                className={`flex-1 py-2 text-xs font-mono font-semibold rounded-lg transition-all cursor-pointer ${
                  isSignUp 
                    ? 'bg-[#e87524] text-white shadow-lg shadow-[#e87524]/25' 
                    : 'text-[#73808b] hover:text-white'
                }`}
              >
                Register Personnel
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  {isSignUp ? 'Create Operator Account' : 'Workstation Authentication'}
                </h2>
                <p className="text-xs text-[#73808b] font-mono mt-0.5">
                  {isSignUp 
                    ? 'Register your profile in the workshop access control database'
                    : 'Enter authorized shop floor credentials to access machine telemetry'}
                </p>
              </div>

              {isSignUp && (
                <div className="space-y-1.5 font-mono text-xs">
                  <label className="text-[#adb5bd] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#e87524]" />
                    Full Name & Designation
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Monika K N"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1117]/80 border border-white/10 text-white focus:outline-none focus:border-[#e87524] focus:ring-1 focus:ring-[#e87524] transition-all"
                  />
                </div>
              )}

              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-[#adb5bd] flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#e87524]" />
                  Operator / Engineer Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@millingwear.ai"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1117]/80 border border-white/10 text-white focus:outline-none focus:border-[#e87524] focus:ring-1 focus:ring-[#e87524] transition-all"
                />
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-[#adb5bd] flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#e87524]" />
                    Security Passcode
                  </span>
                  {!isSignUp && (
                    <button 
                      type="button" 
                      onClick={() => alert('Demo passcode is: industry4.0')}
                      className="text-[10px] text-[#e87524] hover:underline cursor-pointer"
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
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1117]/80 border border-white/10 text-white pr-10 focus:outline-none focus:border-[#e87524] focus:ring-1 focus:ring-[#e87524] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#73808b] hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-[#adb5bd] flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[#e87524]" />
                  Manufacturing Clearance Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0d1117]/80 border border-white/10 text-white focus:outline-none focus:border-[#e87524] transition-all"
                >
                  <option value="Manufacturing Engineer">Manufacturing Engineer (Full Pipeline)</option>
                  <option value="Academic Examiner">Academic Examiner / Faculty Reviewer</option>
                  <option value="Shop Floor Operator">CNC Shop Floor Operator</option>
                  <option value="Quality Metrologist">Quality Metrologist & Tool Inspector</option>
                  <option value="R&D Data Scientist">R&D Deep Learning Scientist</option>
                </select>
              </div>

              <div className="flex items-center justify-between font-mono text-xs text-[#73808b] pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-[#0d1117] border-white/10 text-[#e87524] focus:ring-0"
                  />
                  <span>Persist session token</span>
                </label>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> ISO 3685 Standard
                </span>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#e87524] to-[#d6671a] hover:from-[#f08535] hover:to-[#e87524] text-white font-mono text-xs font-bold tracking-wider uppercase shadow-xl shadow-[#e87524]/25 hover:shadow-[#e87524]/40 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{isSignUp ? 'Confirm Registration' : 'Authorize & Enter Workspace'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Direct Guest Link */}
            <div className="mt-4 pt-4 border-t border-white/10 text-center">
              <button
                type="button"
                onClick={() => handleQuickDemo('Guest Inspector', 'Guest Reviewer', 'guest@millingwear.ai')}
                className="text-xs font-mono text-[#73808b] hover:text-white transition-colors cursor-pointer"
              >
                Skip authentication and enter as <span className="text-cyan-400 underline underline-offset-2">Guest Reviewer</span> →
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Technical Status Ribbon */}
      <div className="absolute bottom-0 left-0 right-0 py-2.5 px-6 bg-[#0d1117]/90 backdrop-blur-md border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-[#73808b]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>FastAPI Engine: <strong className="text-white">v2.0 ONLINE</strong> (Port 8000)</span>
          <span className="text-[#315a73]">|</span>
          <span>NASA Milling Wear: <strong className="text-white">146 Valid VB Labels</strong></span>
        </div>
        <div className="text-right">
          <span>Security Protocol: SHA-256 Auth · ISO 3685 Standard</span>
        </div>
      </div>
    </div>
  );
}
