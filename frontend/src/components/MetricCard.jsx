import React from 'react';

const toneStyles = {
  cyan: 'bg-sky-400/10 text-sky-300',
  amber: 'bg-amber-400/10 text-amber-300',
  emerald: 'bg-emerald-400/10 text-emerald-300',
  rose: 'bg-rose-400/10 text-rose-300',
  slate: 'bg-slate-400/10 text-slate-300',
};

export default function MetricCard({ label, value, detail, icon: Icon, tone = 'cyan', onClick }) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="st-kicker">{label}</p>
        {Icon && (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneStyles[tone] || toneStyles.cyan}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-slate-100 sm:text-[1.75rem]">
        {value ?? '—'}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">{detail}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="st-panel group w-full p-5 text-left transition-colors hover:border-slate-600 hover:bg-[#152131] focus-visible:outline"
      >
        {content}
      </button>
    );
  }

  return <article className="st-panel p-5">{content}</article>;
}
