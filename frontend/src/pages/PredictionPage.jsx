import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Gauge,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { api } from '../services/api';

export default function PredictionPage() {
  const [inputs, setInputs] = useState({
    rpm: '',
    feed: '',
    material: '',
    DOC: '',
  });
  const [operationInputs, setOperationInputs] = useState({
    toolCategory: '',
    toolMaterial: '',
    workpieceMaterial: '',
    operation: '',
    toolDiameterMm: '',
    currentVb: '',
  });
  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState(null);
  const [operationAssessment, setOperationAssessment] = useState(null);
  const [operationLoading, setOperationLoading] = useState(false);
  const [operationError, setOperationError] = useState(null);
  const [referenceData, setReferenceData] = useState({
    categories: [],
    toolMaterials: [],
    workpieceMaterials: [],
    operations: [],
  });
  const [referenceError, setReferenceError] = useState(null);

  const predictionInputsComplete = Number.isFinite(inputs.DOC) && inputs.DOC > 0
    && Number.isFinite(inputs.feed) && inputs.feed > 0
    && (inputs.material === 1 || inputs.material === 2);
  const operationInputsComplete = Boolean(operationInputs.toolCategory)
    && Boolean(operationInputs.toolMaterial)
    && Boolean(operationInputs.workpieceMaterial)
    && Boolean(operationInputs.operation)
    && (operationInputs.currentVb === '' || Number(operationInputs.currentVb) >= 0);

  useEffect(() => {
    Promise.all([
      api.getCategories(),
      api.getMaterials(),
      api.getWorkpieceMaterials(),
      api.getOperations(),
    ]).then(([categories, materials, workpieceMaterials, operations]) => {
      setReferenceData({
        categories: Object.keys(categories),
        toolMaterials: Object.keys(materials),
        workpieceMaterials: Object.keys(workpieceMaterials),
        operations: Object.keys(operations),
      });
    }).catch((error) => {
      setReferenceError(error.message || 'Could not load operation assessment options.');
    });
  }, []);

  const handleInputChange = (field, value) => {
    setInputs((previous) => ({
      ...previous,
      [field]: value === '' ? '' : Number(value),
    }));
    setPrediction(null);
    setOperationAssessment(null);
  };

  const handleOperationInputChange = (field, value) => {
    setOperationInputs((previous) => ({ ...previous, [field]: value }));
    setOperationAssessment(null);
    setOperationError(null);
  };

  const handlePredict = async () => {
    if (!predictionInputsComplete || predictionLoading) return;
    setPredictionLoading(true);
    setPredictionError(null);
    try {
      const result = await api.predictToolWear({
        DOC: inputs.DOC,
        feed: inputs.feed,
        material: inputs.material,
      });
      setPrediction(result);
    } catch (error) {
      setPredictionError(error.message || 'Wear prediction failed.');
    } finally {
      setPredictionLoading(false);
    }
  };

  const handleCheckOperation = async () => {
    if (operationLoading) return;
    if (!operationInputsComplete) {
      setOperationError(
        'Select a tool type, tool material, workpiece material, and operation before checking suitability. Measured VB must be zero or greater.'
      );
      return;
    }
    setOperationLoading(true);
    setOperationError(null);

    const hasCuttingSpeedInputs = Number.isFinite(inputs.rpm) && inputs.rpm > 0
      && Number(operationInputs.toolDiameterMm) > 0;
    const cuttingSpeedSfm = hasCuttingSpeedInputs
      ? (inputs.rpm * Number(operationInputs.toolDiameterMm) * Math.PI) / 304.8
      : undefined;
    const currentVb = operationInputs.currentVb === ''
      ? undefined
      : Number(operationInputs.currentVb);

    try {
      const result = await api.checkFeasibility({
        tool_category: operationInputs.toolCategory,
        operation_type: operationInputs.operation,
        workpiece_material: operationInputs.workpieceMaterial,
        tool_material: operationInputs.toolMaterial,
        ...(cuttingSpeedSfm === undefined ? {} : { cutting_speed: cuttingSpeedSfm }),
        ...(inputs.feed === '' ? {} : { feed_rate: inputs.feed }),
        ...(inputs.DOC === '' ? {} : { depth_of_cut: inputs.DOC }),
        current_vb: currentVb,
      });
      setOperationAssessment({ ...result, cuttingSpeedSfm });
    } catch (error) {
      setOperationError(error.message || 'Could not check operation suitability.');
    } finally {
      setOperationLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-[#f4f5f3] sm:text-3xl">Tool Wear & Operation Check</h1>
        <p className="max-w-3xl text-base leading-relaxed text-slate-300">
          Choose a task below: estimate tool wear from machining settings, or check whether a tool is suitable for an operation.
        </p>
      </header>

      {predictionError && (
        <div role="alert" className="flex items-center gap-3 rounded-lg border border-red-500/40 bg-red-950/40 p-4 text-base text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          {predictionError}
        </div>
      )}

      <div className={`grid grid-cols-1 gap-6 ${prediction ? 'lg:grid-cols-12' : ''}`}>
        <div className={`${prediction ? 'lg:col-span-7' : ''} space-y-5 rounded-xl border border-[#202a33] bg-[#151b22] p-6`}>
          <div className="space-y-2">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#f4f5f3]">
              <Sliders className="h-5 w-5 text-[#e87524]" />
              1. Predict flank wear
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              Enter feed rate, material, and depth of cut to enable a wear estimate. Spindle RPM is optional.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#202a33] bg-[#0d1117] p-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="text-base font-medium text-slate-100">
              Spindle speed (RPM) — optional
              <input
                type="number"
                min="1"
                step="any"
                value={inputs.rpm}
                onChange={(event) => handleInputChange('rpm', event.target.value)}
                placeholder="Enter RPM"
                className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] placeholder:text-slate-400 focus:border-[#e87524] focus:outline-none"
              />
            </label>

            <label className="text-base font-medium text-slate-100">
              Feed rate (mm/rev) — required
              <input
                type="number"
                min="0.001"
                step="any"
                value={inputs.feed}
                onChange={(event) => handleInputChange('feed', event.target.value)}
                placeholder="Enter feed rate"
                className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] placeholder:text-slate-400 focus:border-[#e87524] focus:outline-none"
              />
            </label>

            <label className="text-base font-medium text-slate-100">
              Workpiece material — required
              <select
                value={inputs.material}
                onChange={(event) => handleInputChange('material', event.target.value)}
                className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] focus:border-[#e87524] focus:outline-none"
              >
                <option value="">Select material</option>
                <option value="1">Cast Iron</option>
                <option value="2">J45 Steel</option>
              </select>
            </label>

            <label className="text-base font-medium text-slate-100">
              Depth of cut (mm) — required
              <input
                type="number"
                min="0.001"
                step="any"
                value={inputs.DOC}
                onChange={(event) => handleInputChange('DOC', event.target.value)}
                placeholder="Enter depth"
                className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] placeholder:text-slate-400 focus:border-[#e87524] focus:outline-none"
              />
            </label>
          </div>

          <div>
            <button
              type="button"
              onClick={handlePredict}
              disabled={predictionLoading || !predictionInputsComplete}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-lg bg-[#e87524] px-5 py-3 text-base font-bold text-white shadow-lg shadow-[#e87524]/20 transition hover:bg-[#d0641b] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {predictionLoading ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  Computing ANN estimate...
                </>
              ) : (
                <>
                  <Gauge className="h-5 w-5" />
                  Predict Flank Wear (VB)
                </>
              )}
            </button>
          </div>

          <section className="space-y-5 rounded-lg border border-[#202a33] bg-[#0d1117] p-5">
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#f4f5f3]">2. Check operation suitability</h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Choose the tool, workpiece, and operation you plan to use. The measured wear value is optional.
              </p>
            </div>

            {referenceError && <p role="alert" className="text-sm text-red-300">{referenceError}</p>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="text-base font-medium text-slate-100">
                Tool type — required
                <select
                  value={operationInputs.toolCategory}
                  onChange={(event) => handleOperationInputChange('toolCategory', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] focus:border-[#e87524] focus:outline-none"
                >
                  <option value="">Select tool type</option>
                  {referenceData.categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="text-base font-medium text-slate-100">
                Tool material — required
                <select
                  value={operationInputs.toolMaterial}
                  onChange={(event) => handleOperationInputChange('toolMaterial', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] focus:border-[#e87524] focus:outline-none"
                >
                  <option value="">Select tool material</option>
                  {referenceData.toolMaterials.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="text-base font-medium text-slate-100">
                Workpiece material — required
                <select
                  value={operationInputs.workpieceMaterial}
                  onChange={(event) => handleOperationInputChange('workpieceMaterial', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] focus:border-[#e87524] focus:outline-none"
                >
                  <option value="">Select workpiece material</option>
                  {referenceData.workpieceMaterials.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="text-base font-medium text-slate-100">
                Operation — required
                <select
                  value={operationInputs.operation}
                  onChange={(event) => handleOperationInputChange('operation', event.target.value)}
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] focus:border-[#e87524] focus:outline-none"
                >
                  <option value="">Select operation</option>
                  {referenceData.operations.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </label>

              <label className="text-base font-medium text-slate-100">
                Tool diameter (mm) — optional
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  value={operationInputs.toolDiameterMm}
                  onChange={(event) => handleOperationInputChange('toolDiameterMm', event.target.value)}
                  placeholder="Enter diameter"
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] placeholder:text-slate-400 focus:border-[#e87524] focus:outline-none"
                />
              </label>

              <label className="text-base font-medium text-slate-100">
                Measured flank wear (VB, mm) — optional
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={operationInputs.currentVb}
                  onChange={(event) => handleOperationInputChange('currentVb', event.target.value)}
                  placeholder="Enter measured VB"
                  className="mt-2 min-h-12 w-full rounded-lg border border-[#202a33] bg-[#151b22] px-3 py-3 text-base text-[#f4f5f3] placeholder:text-slate-400 focus:border-[#e87524] focus:outline-none"
                />
              </label>
            </div>

            {operationError && <p role="alert" className="text-sm text-red-300">{operationError}</p>}

            <button
              type="button"
              onClick={handleCheckOperation}
              disabled={operationLoading}
              className="min-h-14 w-full rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-5 py-3 text-base font-bold text-cyan-100 transition hover:bg-cyan-400/20 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {operationLoading ? 'Checking compatibility...' : 'Check Operation Suitability'}
            </button>

            {operationAssessment && (
              <div className="space-y-3 rounded-lg border border-[#202a33] bg-[#151b22] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-semibold text-[#f4f5f3]">{operationAssessment.operation}</span>
                  <span className={`rounded px-2.5 py-1 text-xs font-bold uppercase ${
                    operationAssessment.suitability === 'suitable'
                      ? 'bg-emerald-500/10 text-emerald-300'
                      : operationAssessment.suitability === 'conditional'
                        ? 'bg-amber-500/10 text-amber-300'
                        : 'bg-red-500/10 text-red-300'
                  }`}>
                    {operationAssessment.suitability || 'Unknown'}
                  </span>
                </div>
                {operationAssessment.cuttingSpeedSfm !== undefined && (
                  <p className="text-sm text-[#c2cbd4]">
                    Calculated cutting speed: {operationAssessment.cuttingSpeedSfm.toFixed(1)} SFM
                  </p>
                )}
                {operationAssessment.reasons?.length > 0 && (
                  <ul className="list-inside list-disc space-y-2 text-sm leading-relaxed text-[#c2cbd4]">
                    {operationAssessment.reasons.map((reason, index) => <li key={`${reason}-${index}`}>{reason}</li>)}
                  </ul>
                )}
                {operationAssessment.warnings?.length > 0 && (
                  <ul className="list-inside list-disc space-y-2 rounded border border-amber-500/20 bg-amber-500/5 p-3 text-sm leading-relaxed text-amber-100">
                    {operationAssessment.warnings.map((warning, index) => <li key={`${warning}-${index}`}>{warning}</li>)}
                  </ul>
                )}
                <p className="text-sm leading-relaxed text-slate-300">
                  Advisory only; feed rate and depth of cut are not assessed. Verify the setup before use.
                </p>
              </div>
            )}
          </section>
        </div>

        {prediction && (
          <div className="space-y-6 lg:col-span-5">
            <section className="space-y-5 rounded-xl border border-[#202a33] bg-[#151b22] p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#202a33] pb-3">
                <span className="text-sm font-bold uppercase text-slate-300">Wear estimate result</span>
                <span
                  className="rounded px-2.5 py-1 text-sm font-bold"
                  style={{ backgroundColor: `${prediction.color_code}20`, color: prediction.color_code }}
                >
                  {prediction.wear_state}
                </span>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-[#202a33] bg-[#0d1117] p-6 text-center">
                <p className="text-sm font-semibold uppercase text-slate-300">Predicted flank wear (VB)</p>
                <p className="mt-2 text-5xl font-black font-mono tracking-tight" style={{ color: prediction.color_code }}>
                  {prediction.predicted_vb_mm} <span className="text-xl font-normal text-[#73808b]">mm</span>
                </p>
              </div>

              {prediction.missing_imputed_features?.length > 0 && (
                <p className="rounded-lg border border-amber-500/20 bg-amber-500/[0.05] px-3 py-3 text-sm leading-relaxed text-amber-100">
                  No live sensor readings were supplied for this estimate; reference values were used for those inputs.
                </p>
              )}
              <p className="text-sm leading-relaxed text-slate-300">
                RPM is used for the operation speed check; it is not an input to this wear estimate.
              </p>

              <div className="space-y-2">
                <div className="flex flex-wrap justify-between gap-2 text-sm text-slate-300">
                  <span>0.00 mm (Fresh)</span><span>0.20 mm</span><span>0.40 mm (Limit)</span><span>1.00+ mm</span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full border border-[#202a33] bg-[#0d1117] p-0.5">
                  <div className="h-full w-1/5 rounded-l bg-emerald-500" title="Initial Wear" />
                  <div className="h-full w-1/5 bg-amber-500" title="Steady Wear" />
                  <div className="h-full w-3/5 rounded-r bg-red-500" title="Severe Wear" />
                </div>
                <p className="text-center text-sm text-slate-300">Criterion: ISO 3685 milling tool-life reference</p>
              </div>

              <div className="space-y-2 rounded-lg border border-[#202a33] bg-[#0d1117] p-4">
                <div className="flex items-center gap-2">
                  {prediction.severity_level === 'critical'
                    ? <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
                    : <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />}
                  <p className="text-base font-bold text-[#f4f5f3]">Recommended next step</p>
                </div>
                <p className="text-base leading-relaxed text-slate-200">{prediction.action_recommendation}</p>
                <p className="text-sm leading-relaxed text-slate-300">
                  This is a model estimate, not a measured VB reading or a machine safety decision.
                </p>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
