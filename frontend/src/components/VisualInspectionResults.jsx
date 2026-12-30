import React from 'react';
import { Activity, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function VisualInspectionResults({ inspection, onRunWearPrediction }) {
  if (!inspection) {
    return (
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
          <ShieldAlert className="h-5 w-5 text-emerald-300" />
          Physical Defect Inspection
        </h3>
        <p className="mt-2 text-sm text-slate-400">
          Run physical defect analysis to see the inspection summary here.
        </p>
      </section>
    );
  }

  const sharpnessScore = inspection.edge_analysis?.sharpness_score;
  const roughnessIndicator = inspection.surface_analysis?.roughness_indicator;
  const heatDamageDetected = inspection.surface_analysis?.heat_damage_detected;
  const crackCount = inspection.crack_detection?.cracks_detected;
  const hasCrackCount = crackCount !== null
    && crackCount !== undefined
    && Number.isFinite(Number(crackCount));
  const detectedIssues = inspection.detected_issues;
  const conditionClass = !inspection.overall_condition || inspection.overall_condition === 'Fair'
    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
    : inspection.overall_condition === 'Good'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      : 'border-red-500/30 bg-red-500/10 text-red-300';
  const metrics = [
    {
      label: 'Edge sharpness',
      value: sharpnessScore === null || sharpnessScore === undefined || !Number.isFinite(Number(sharpnessScore))
        ? 'Not assessed'
        : `${sharpnessScore}/100`,
      tone: 'text-cyan-200',
      cardTone: 'border-cyan-400/25 bg-gradient-to-br from-cyan-400/10 to-slate-950/80',
      accentTone: 'bg-cyan-400',
    },
    {
      label: 'Surface texture',
      value: roughnessIndicator || 'Not assessed',
      tone: 'text-amber-200',
      cardTone: 'border-amber-400/25 bg-gradient-to-br from-amber-400/10 to-slate-950/80',
      accentTone: 'bg-amber-400',
    },
    {
      label: 'Thermal damage',
      value: heatDamageDetected === true ? 'Detected' : heatDamageDetected === false ? 'Not detected' : 'Not assessed',
      tone: heatDamageDetected === true ? 'text-red-300'
        : heatDamageDetected === false ? 'text-emerald-300' : 'text-slate-300',
      cardTone: heatDamageDetected === true
        ? 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-slate-950/80'
        : heatDamageDetected === false
          ? 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-slate-950/80'
          : 'border-slate-700 bg-slate-950/80',
      accentTone: heatDamageDetected === true ? 'bg-red-400'
        : heatDamageDetected === false ? 'bg-emerald-400' : 'bg-slate-600',
    },
    {
      label: 'Crack lines',
      value: inspection.crack_detection?.available !== true
        ? 'Not assessed'
        : hasCrackCount ? `${crackCount} found` : 'Not reported',
      tone: inspection.crack_detection?.available !== true || !hasCrackCount
        ? 'text-amber-200' : Number(crackCount) > 0 ? 'text-red-300' : 'text-emerald-300',
      cardTone: inspection.crack_detection?.available !== true || !hasCrackCount
        ? 'border-amber-400/25 bg-gradient-to-br from-amber-400/10 to-slate-950/80'
        : Number(crackCount) > 0
          ? 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-slate-950/80'
          : 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-slate-950/80',
      accentTone: inspection.crack_detection?.available !== true || !hasCrackCount
        ? 'bg-amber-400' : Number(crackCount) > 0 ? 'bg-red-400' : 'bg-emerald-400',
    },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
          <Activity className="h-5 w-5 text-emerald-300" />
          Physical Defect Inspection
        </h3>
        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${conditionClass}`}>
          {inspection.overall_condition?.toUpperCase() || 'CONDITION NOT REPORTED'}
          {' '}({inspection.condition_score ?? '—'}/100)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className={`relative flex min-h-24 flex-col justify-between overflow-hidden rounded-xl border p-4 ${metric.cardTone}`}>
            <span className={`absolute inset-x-0 top-0 h-0.5 ${metric.accentTone}`} />
            <span className="text-xs text-slate-400">{metric.label}</span>
            <span className={`mt-3 text-base font-semibold ${metric.tone}`}>{metric.value}</span>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-white">Inspection findings</h4>
          {Array.isArray(detectedIssues) && (
            <span className="text-xs text-slate-400">{detectedIssues.length} found</span>
          )}
        </div>
        {Array.isArray(detectedIssues) && detectedIssues.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {detectedIssues.map((issue, index) => {
              const severity = String(issue.severity || 'Unrated');
              const severityKey = severity.toLowerCase();
              const severityTone = severityKey === 'critical'
                ? {
                  card: 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-slate-950/80',
                  badge: 'border-red-500/30 bg-red-500/10 text-red-300',
                  accent: 'bg-red-400',
                }
                : severityKey === 'high'
                  ? {
                    card: 'border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-slate-950/80',
                    badge: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
                    accent: 'bg-orange-400',
                  }
                  : severityKey === 'low'
                    ? {
                      card: 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-slate-950/80',
                      badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
                      accent: 'bg-emerald-400',
                    }
                    : {
                      card: 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 to-slate-950/80',
                      badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
                      accent: 'bg-amber-400',
                    };

              return (
                <article key={`${issue.type || 'issue'}-${index}`} className={`relative overflow-hidden rounded-xl border p-4 ${severityTone.card}`}>
                  <span className={`absolute inset-y-0 left-0 w-1 ${severityTone.accent}`} />
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h5 className="text-sm font-semibold text-white">{issue.type || 'Unspecified finding'}</h5>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${severityTone.badge}`}>
                      {severity}
                    </span>
                  </div>
                  {issue.description && (
                    <p className="mt-2 text-sm leading-5 text-slate-400">{issue.description}</p>
                  )}
                  {issue.confidence && (
                    <p className="mt-2 text-xs text-slate-500">{issue.confidence} confidence</p>
                  )}
                </article>
              );
            })}
          </div>
        ) : Array.isArray(detectedIssues) ? (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            No visible anomalies detected.
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm text-slate-400">
            No findings were returned.
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onRunWearPrediction}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
        >
          Open wear prediction
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
