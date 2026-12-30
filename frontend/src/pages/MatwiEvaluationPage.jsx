import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, BarChart3, RefreshCw } from 'lucide-react';
import { api } from '../services/api';

export default function MatwiEvaluationPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadEvaluation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStatus(await api.getWearModelStatus());
    } catch (err) {
      setError(err.message || 'Could not load MATWI evaluation.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api.getWearModelStatus()
      .then((result) => {
        if (!cancelled) setStatus(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load MATWI evaluation.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const wearType = status?.test_metrics?.wear_type;
  const wearRegression = status?.test_metrics?.wear_regression;
  const classes = wearType?.classes || [];
  const confusionMatrix = wearType?.confusion_matrix || [];
  const classReport = wearType?.class_report || {};

  return (
    <section className="space-y-5 rounded-xl border border-[#202a33] bg-[#151b22] p-6">
      <div className="flex flex-col gap-3 border-b border-[#202a33] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#f4f5f3]">
            <BarChart3 className="h-5 w-5 text-[#e87524]" />
            MATWI Dataset Validation
          </h2>
          <p className="mt-1 text-xs text-[#73808b]">
            Held-out MATWI tool sets. Wear measurements are in micrometres (µm), not NASA VB millimetres.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadEvaluation()}
          disabled={loading}
          className="flex items-center gap-2 self-start rounded-lg border border-[#315a73]/50 bg-[#202a33] px-4 py-2 text-xs font-semibold text-[#f4f5f3] transition-all hover:bg-[#315a73]/60 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-[#e87524]' : ''}`} />
          Refresh MATWI Results
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {loading && !status ? (
        <div className="space-y-3 p-12 text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#e87524]" />
          <p className="text-sm text-[#73808b]">Loading held-out MATWI evaluation...</p>
        </div>
      ) : status?.available && wearType && wearRegression ? (
        <>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-[#aeb9c2]">
            <span className="rounded bg-[#0d1117] px-3 py-1.5">Test images: {wearType.sample_count}</span>
            <span className="rounded bg-[#0d1117] px-3 py-1.5">
              Held-out sets: {status.test_groups?.join(', ') || 'Not reported'}
            </span>
            <span className="rounded bg-[#0d1117] px-3 py-1.5">
              Dataset images: {status.dataset?.image_count?.toLocaleString() || 'Not reported'}
            </span>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-[#f4f5f3]">Wear-Type Classification</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="ACCURACY"
                value={`${(wearType.accuracy * 100).toFixed(1)}%`}
                detail={`${wearType.sample_count} held-out images`}
              />
              <MetricCard
                label="BALANCED ACCURACY"
                value={`${(wearType.balanced_accuracy * 100).toFixed(1)}%`}
                detail="Average recall across wear types"
                valueClass="text-blue-400"
              />
              <MetricCard
                label="MACRO F1"
                value={wearType.macro_f1.toFixed(3)}
                detail={wearType.beats_majority_baseline_on_macro_f1
                  ? 'Beats majority-class baseline'
                  : 'Does not beat majority-class baseline'}
                valueClass="text-emerald-400"
              />
              <MetricCard
                label="MAJORITY BASELINE"
                value={`${(wearType.majority_baseline.accuracy * 100).toFixed(1)}%`}
                detail={`Macro F1: ${wearType.majority_baseline.macro_f1.toFixed(3)}`}
                valueClass="text-[#e87524]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <div className="overflow-x-auto">
              <h3 className="mb-3 text-sm font-semibold text-[#f4f5f3]">Confusion Matrix</h3>
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0d1117] text-[#73808b]">
                  <tr>
                    <th className="px-3 py-2">Actual / Predicted</th>
                    {classes.map((className) => <th key={className} className="px-3 py-2">{className}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202a33]">
                  {classes.map((className, rowIndex) => (
                    <tr key={className}>
                      <th className="px-3 py-2 font-medium text-[#aeb9c2]">{className}</th>
                      {(confusionMatrix[rowIndex] || []).map((count, columnIndex) => (
                        <td key={`${className}-${columnIndex}`} className="px-3 py-2 text-[#f4f5f3]">{count}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto">
              <h3 className="mb-3 text-sm font-semibold text-[#f4f5f3]">Per-Class Performance</h3>
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#0d1117] text-[#73808b]">
                  <tr>
                    <th className="px-3 py-2">Wear Type</th>
                    <th className="px-3 py-2">Precision</th>
                    <th className="px-3 py-2">Recall</th>
                    <th className="px-3 py-2">F1</th>
                    <th className="px-3 py-2">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#202a33]">
                  {classes.map((className) => {
                    const metrics = classReport[className];
                    if (!metrics) return null;
                    return (
                      <tr key={className}>
                        <th className="px-3 py-2 font-medium text-[#aeb9c2]">{className}</th>
                        <td className="px-3 py-2 text-[#f4f5f3]">{metrics.precision.toFixed(3)}</td>
                        <td className="px-3 py-2 text-[#f4f5f3]">{metrics.recall.toFixed(3)}</td>
                        <td className="px-3 py-2 text-emerald-400">{metrics['f1-score'].toFixed(3)}</td>
                        <td className="px-3 py-2 text-[#73808b]">{metrics.support}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-[#f4f5f3]">Wear Measurement Regression (µm)</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                label="TEST MAE"
                value={`${wearRegression.mae_um.toFixed(2)} µm`}
                detail="Mean absolute error on held-out images"
              />
              <MetricCard
                label="TEST RMSE"
                value={`${wearRegression.rmse_um.toFixed(2)} µm`}
                detail="Root mean squared error"
                valueClass="text-blue-400"
              />
              <MetricCard
                label="R²"
                value={wearRegression.r2.toFixed(3)}
                detail="Variance explained on test split"
                valueClass="text-[#e87524]"
              />
              <MetricCard
                label="MEAN BASELINE MAE"
                value={`${wearRegression.mean_baseline.mae_um.toFixed(2)} µm`}
                detail={wearRegression.beats_mean_baseline_on_mae
                  ? 'Model improves on baseline MAE'
                  : 'Model does not improve on baseline MAE'}
                valueClass="text-[#aeb9c2]"
              />
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-[#73808b]">
          {status?.reason || 'MATWI image model evaluation is unavailable.'}
        </p>
      )}
    </section>
  );
}

function MetricCard({ label, value, detail, valueClass = 'text-[#f4f5f3]' }) {
  return (
    <div className="space-y-2 rounded-lg border border-[#202a33] bg-[#0d1117] p-4">
      <p className="text-[10px] font-mono text-[#73808b]">{label}</p>
      <p className={`text-xl font-bold ${valueClass}`}>{value}</p>
      <p className="text-xs text-[#73808b]">{detail}</p>
    </div>
  );
}
