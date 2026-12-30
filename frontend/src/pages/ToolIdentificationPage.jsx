import React, { useState } from 'react';
import { 
  Upload, Eye, CheckCircle2, AlertTriangle, Cpu, FileText, 
  RefreshCw, Activity, Clock3,
  ShieldAlert, XCircle, Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { useToolImage } from '../hooks/useToolImage';
import VisualInspectionResults from '../components/VisualInspectionResults';
import cncMillingBanner from '../assets/cnc-milling-banner.jpg';

export default function ToolIdentificationPage({ setActiveTab }) {
  const {
    file: selectedFile,
    previewUrl,
    identificationResult: result,
    inspectionResult: inspection,
    storageReady,
    storageError,
    saveImage,
    saveIdentificationResult,
    saveInspectionResult,
    removeImage,
  } = useToolImage();
  const [loading, setLoading] = useState(false);
  const [inspectionLoading, setInspectionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [inspectionError, setInspectionError] = useState(null);
  const [referenceData, setReferenceData] = useState({
    categories: [],
    toolMaterials: [],
    coatings: [],
    workpieceMaterials: [],
    operations: [],
  });
  const [referenceError, setReferenceError] = useState(null);
  const [toolCategory, setToolCategory] = useState('');
  const [toolMaterial, setToolMaterial] = useState('');
  const [toolCoating, setToolCoating] = useState('');
  const [workpieceMaterial, setWorkpieceMaterial] = useState('');
  const [operation, setOperation] = useState('');
  const [currentVb, setCurrentVb] = useState('');
  const [assessment, setAssessment] = useState(null);
  const [lifeEstimate, setLifeEstimate] = useState(null);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentError, setAssessmentError] = useState(null);
  const confidence = result?.classification?.confidence;
  const classification = result?.classification;
  const categoryCandidates = classification?.top_3_predictions ?? [];
  const confidenceLabelValue = result?.classification?.confidence_label
    ?? (typeof confidence === 'string' ? confidence : null);
  const confidenceLabel = typeof confidenceLabelValue === 'string' ? confidenceLabelValue : null;
  const confidencePercent = typeof confidence === 'number' && Number.isFinite(confidence)
    ? ` (${(confidence * 100).toFixed(1)}%)`
    : '';
  const confidenceText = confidenceLabel
    ? `${confidenceLabel.toUpperCase()}${confidencePercent} CONFIDENCE`
    : confidencePercent
      ? `MODEL SCORE${confidencePercent}`
      : 'CONFIDENCE NOT PROVIDED';
  React.useEffect(() => {
    Promise.all([
      api.getCategories(),
      api.getMaterials(),
      api.getCoatings(),
      api.getWorkpieceMaterials(),
      api.getOperations(),
    ]).then(([categories, materials, coatings, workpieceMaterials, operations]) => {
      setReferenceData({
        categories: Object.keys(categories),
        toolMaterials: Object.keys(materials),
        coatings: Object.keys(coatings),
        workpieceMaterials: Object.keys(workpieceMaterials),
        operations: Object.keys(operations),
      });
    }).catch((err) => {
      setReferenceError(err.message || 'Could not load assessment options.');
    });
  }, []);

  const handleFileChange = async (e) => {
    const input = e.currentTarget;
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (!file.type.startsWith('image/')) {
        throw new Error('Choose an image file to inspect.');
      }
      if (file.size > 20 * 1024 * 1024) {
        throw new Error('Image must be under 20 MB.');
      }
      await saveImage(file);
      setError(null);
      setInspectionError(null);
      setAssessment(null);
      setLifeEstimate(null);
      setAssessmentError(null);
    } catch (err) {
      setError(err.message || 'Could not save the selected image.');
    } finally {
      input.value = '';
    }
  };

  const handleRemoveImage = async () => {
    try {
      await removeImage();
      setError(null);
      setInspectionError(null);
      setAssessment(null);
      setLifeEstimate(null);
      setAssessmentError(null);
    } catch (err) {
      setError(err.message || 'Could not remove the saved image.');
    }
  };

  const handleIdentify = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.identifyAndInspect(selectedFile);
      if (data.condition?.error) {
        throw new Error(data.condition.error);
      }
      await saveIdentificationResult({
        classification: data.identification,
        ocr_results: data.ocr,
        condition: data.condition,
      }, selectedFile);
    } catch (err) {
      setError(err.message || 'Tool condition analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePhysicalInspection = async () => {
    if (!selectedFile || inspectionLoading) return;
    setInspectionLoading(true);
    setInspectionError(null);
    try {
      const data = await api.inspectImage(selectedFile);
      await saveInspectionResult(data, selectedFile);
    } catch (err) {
      setInspectionError(err.message || 'Physical defect analysis failed.');
    } finally {
      setInspectionLoading(false);
    }
  };

  const handleAssessReadiness = async (e) => {
    e.preventDefault();
    setAssessmentError(null);
    setAssessment(null);
    setLifeEstimate(null);

    const measuredVb = currentVb === '' ? null : Number(currentVb);
    if (measuredVb !== null && (!Number.isFinite(measuredVb) || measuredVb < 0)) {
      setAssessmentError('Enter a valid measured flank wear (VB) value in millimetres.');
      return;
    }

    setAssessmentLoading(true);
    try {
      const data = await api.getFullAssessment({
        tool_info: {
          category: toolCategory,
          tool_material: toolMaterial,
          coating: toolCoating || 'Uncoated',
        },
        operation,
        workpiece_material: workpieceMaterial,
        current_condition: measuredVb === null ? null : { predicted_vb: measuredVb },
      });
      setAssessment(data);

      if (measuredVb !== null && measuredVb < 0.45 && !unsafeVisualCondition) {
        const life = await api.estimateRemainingLife({
          current_vb: measuredVb,
          failure_threshold: 0.6,
        });
        setLifeEstimate(life);
      }
    } catch (err) {
      setAssessmentError(err.message || 'Could not assess operation readiness.');
    } finally {
      setAssessmentLoading(false);
    }
  };

  const measuredVb = currentVb === '' ? null : Number(currentVb);
  const condition = result?.condition;
  const criticalVisualIssue = condition?.detected_issues?.some((issue) => issue.severity === 'critical');
  const unsafeVisualCondition = criticalVisualIssue
    || condition?.overall_condition === 'Poor'
    || condition?.overall_condition === 'Critical';
  const replacementWear = measuredVb !== null && measuredVb >= 0.45;
  const readiness = measuredVb !== null && measuredVb >= 0.6
    ? { label: 'REPLACE TOOL — ISO WEAR LIMIT REACHED', style: 'border-red-500/40 bg-red-500/10 text-red-300' }
    : measuredVb !== null && measuredVb >= 0.45
      ? { label: 'SEVERE WEAR — REPLACE BEFORE FURTHER ROUTINE USE', style: 'border-red-500/40 bg-red-500/10 text-red-300' }
    : criticalVisualIssue || condition?.overall_condition === 'Critical'
      ? { label: 'STOP AND PHYSICALLY INSPECT BEFORE USE', style: 'border-red-500/40 bg-red-500/10 text-red-300' }
      : condition?.overall_condition === 'Poor'
        ? { label: 'INSPECT BEFORE USE; PREPARE A REPLACEMENT', style: 'border-amber-500/40 bg-amber-500/10 text-amber-300' }
        : assessment?.summary?.suitability === 'unsuitable'
          ? { label: 'NOT SUITABLE FOR THE SELECTED OPERATION', style: 'border-red-500/40 bg-red-500/10 text-red-300' }
          : assessment?.summary?.suitability === 'conditional'
            ? { label: 'CONDITIONAL — FOLLOW WARNINGS', style: 'border-amber-500/40 bg-amber-500/10 text-amber-300' }
            : assessment?.summary?.suitability === 'suitable'
              ? { label: 'SUITABLE FOR THE SELECTED OPERATION', style: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' }
              : null;

  return (
    <div className="space-y-8 animate-fadeIn">
      <header
        className="relative overflow-hidden rounded-2xl border border-slate-800 bg-cover bg-no-repeat px-6 py-7 shadow-xl shadow-black/10 sm:px-8 lg:px-10 lg:py-9"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(10, 15, 24, 0.97) 0%, rgba(10, 15, 24, 0.88) 45%, rgba(10, 15, 24, 0.52) 100%), url(${cncMillingBanner})`,
          backgroundPosition: 'center 52%',
        }}
      >
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative">
          <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
            Know your tool before the next cut.
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-300 sm:text-lg">
            Identify the tool, read its markings, inspect visible condition, and check the selected operation.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2 xl:gap-8">
        {/* Upload & Preview Column */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10 sm:p-7">
            <h2 className="mb-5 flex items-center gap-3 text-lg font-semibold text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <Upload className="h-5 w-5" />
              </span>
              Tool Image
            </h2>

            {/* Dropzone */}
            <label className="flex min-h-[250px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/70 p-7 transition-colors hover:border-cyan-400/70 hover:bg-cyan-950/20">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                disabled={!storageReady}
                className="hidden" 
              />
              {previewUrl ? (
                <div className="relative w-full h-48 flex items-center justify-center overflow-hidden rounded-lg">
                  <img 
                    src={previewUrl} 
                    alt="Cutting tool preview" 
                    className="max-h-full max-w-full object-contain" 
                  />
                </div>
              ) : (
                <div className="text-center space-y-2">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-cyan-300">
                    <Upload className="h-7 w-7" />
                  </div>
                  <div className="text-base font-semibold text-white">
                    Add a clear tool photograph
                  </div>
                  <div className="text-sm text-slate-400">
                    Choose an image or drag it here · JPG, PNG, WEBP · Up to 20 MB
                  </div>
                </div>
              )}
            </label>

            {selectedFile && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-200">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500">
                    {storageError ? 'Image selected' : 'Saved in this browser'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={!storageReady}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-red-400/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove image
                </button>
              </div>
            )}

            <button
              onClick={handleIdentify}
              disabled={!selectedFile || loading || !storageReady}
              className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all ${
                selectedFile && !loading && storageReady
                  ? 'cursor-pointer bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/20 hover:from-cyan-500 hover:to-blue-500'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Screening Condition & Reading Markings...
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Analyze Tool Condition & Markings
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePhysicalInspection}
              disabled={!selectedFile || inspectionLoading || !storageReady}
              className={`mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-all ${
                selectedFile && !inspectionLoading && storageReady
                  ? 'cursor-pointer border-emerald-400/30 bg-emerald-400/10 text-emerald-200 hover:bg-emerald-400/20'
                  : 'cursor-not-allowed border-slate-800 bg-slate-900 text-slate-500'
              }`}
            >
              {inspectionLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Analyzing physical defects...
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Analyze Physical Defects
                </>
              )}
            </button>

            {error && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {inspectionError && (
              <div role="alert" className="mt-3 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{inspectionError}</span>
              </div>
            )}
            {!storageReady && (
              <p className="mt-3 text-xs text-slate-400">Restoring saved image…</p>
            )}
            {storageError && (
              <div role="alert" className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                {storageError}
              </div>
            )}
          </div>

          <form onSubmit={handleAssessReadiness} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10 sm:p-7">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
                <Activity className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Confirm the machining setup
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Check each selection before assessing. The image-based tool label is only a suggestion.
                </p>
              </div>
            </div>

            {referenceError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {referenceError}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">Tool type <span className="text-cyan-300">(confirm)</span></label>
                <select required value={toolCategory} onChange={(e) => setToolCategory(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
                  <option value="">Select tool type</option>
                  {referenceData.categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Tool material</label>
                  <select required value={toolMaterial} onChange={(e) => setToolMaterial(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
                    <option value="">Select material</option>
                    {referenceData.toolMaterials.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-200">Coating <span className="text-slate-500">(optional)</span></label>
                  <select value={toolCoating} onChange={(e) => setToolCoating(e.target.value)}
                    className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
                    <option value="">Uncoated / unknown</option>
                    {referenceData.coatings.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">Workpiece material</label>
                <select required value={workpieceMaterial} onChange={(e) => setWorkpieceMaterial(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
                  <option value="">Select workpiece material</option>
                  {referenceData.workpieceMaterials.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">Operation to check</label>
                <select required value={operation} onChange={(e) => setOperation(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20">
                  <option value="">Select machining operation</option>
                  {referenceData.operations.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-200">
                  Measured flank wear <span className="text-cyan-300">VB (mm)</span> <span className="text-slate-500">(optional · microscope)</span>
                </label>
                <input type="number" min="0" max="2" step="any" value={currentVb}
                  onChange={(e) => setCurrentVb(e.target.value)} placeholder="e.g. 0.24"
                  className="min-h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-base text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20" />
                <p className="mt-2 text-sm leading-5 text-slate-400">
                  Enter a calibrated measurement to estimate remaining cuts. A photograph cannot measure VB.
                </p>
              </div>
            </div>

            <button type="submit" disabled={assessmentLoading}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none">
              {assessmentLoading ? 'Checking compatibility & estimating life...' : 'Assess Operation & Remaining Life'}
            </button>
            {assessmentError && (
              <p role="alert" className="text-sm leading-6 text-red-300">{assessmentError}</p>
            )}
          </form>

        </div>

        {/* Results Column */}
        <div className="space-y-6">
          {!result && assessment && (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Activity className="h-5 w-5 text-cyan-300" />
                Operation & Remaining-Life Assessment
              </h3>
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-400">Selected operation</span>
                  <span className="text-base font-semibold text-white">{assessment.requested_operation}</span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-400">Rule-based compatibility</span>
                  <span className={`text-sm font-bold uppercase ${
                    assessment.feasibility?.suitability === 'suitable' ? 'text-emerald-300'
                      : assessment.feasibility?.suitability === 'conditional' ? 'text-amber-300'
                        : 'text-red-300'
                  }`}>
                    {assessment.feasibility?.suitability ?? 'Unknown'}
                  </span>
                </div>
              </div>
              {assessment.feasibility?.reasons?.length > 0 && (
                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-300">
                  {assessment.feasibility.reasons.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              )}
              {assessment.feasibility?.warnings?.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  {assessment.feasibility.warnings.map((item, index) => (
                    <p key={index} className="text-sm leading-6 text-amber-100">{item}</p>
                  ))}
                </div>
              )}
              {measuredVb !== null && measuredVb >= 0.6 ? (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm leading-6 text-red-200">
                  Replace the tool before the next cut. Measured VB has reached the 0.60 mm failure criterion.
                </p>
              ) : measuredVb !== null && measuredVb >= 0.45 ? (
                <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm leading-6 text-red-200">
                  No further routine cuts recommended; replace the tool.
                </p>
              ) : lifeEstimate?.success ? (
                <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-5">
                  <p className="text-sm text-slate-300">Approximate remaining cuts</p>
                  <p className="mt-2 text-3xl font-bold text-white">~{lifeEstimate.estimated_remaining_ops_avg} cuts average</p>
                  <p className="mt-2 text-sm text-slate-300">
                    Median estimate: ~{lifeEstimate.estimated_remaining_ops_median} cuts · Confidence: {lifeEstimate.confidence}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-amber-200/80">
                    Reference estimate only; actual tool life varies with the tool, material, and cutting conditions.
                  </p>
                </div>
              ) : (
                <p className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm leading-6 text-slate-300">
                  Enter a calibrated microscope VB measurement to estimate remaining cuts.
                </p>
              )}
            </div>
          )}

          {result ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <ShieldAlert className="h-5 w-5 text-cyan-300" />
                    Visible Tool Condition
                  </h3>
                  {condition && (
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold tracking-wide ${
                      condition.overall_condition === 'Good' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                        : condition.overall_condition === 'Fair' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                          : 'bg-red-500/10 text-red-300 border border-red-500/30'
                    }`}>
                      {condition.overall_condition?.toUpperCase() ?? 'UNAVAILABLE'}
                    </span>
                  )}
                </div>
                {condition && (
                  <>
                    {condition.detected_issues?.length > 0 ? (
                      <div className="mt-4 space-y-2">
                        {condition.detected_issues.map((issue, index) => {
                          const severity = String(issue.severity || 'Unrated');
                          const severityKey = severity.toLowerCase();
                          const style = severityKey === 'critical'
                            ? 'border-red-500/30 bg-gradient-to-br from-red-500/10 to-slate-950/80'
                            : severityKey === 'high'
                              ? 'border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-slate-950/80'
                              : severityKey === 'low'
                                ? 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 to-slate-950/80'
                                : 'border-amber-500/25 bg-gradient-to-br from-amber-500/10 to-slate-950/80';
                          const badgeStyle = severityKey === 'critical'
                            ? 'border-red-500/30 bg-red-500/10 text-red-300'
                            : severityKey === 'high'
                              ? 'border-orange-500/30 bg-orange-500/10 text-orange-300'
                              : severityKey === 'low'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-amber-500/30 bg-amber-500/10 text-amber-300';
                          const accentStyle = severityKey === 'critical'
                            ? 'bg-red-400'
                            : severityKey === 'high'
                              ? 'bg-orange-400'
                              : severityKey === 'low'
                                ? 'bg-emerald-400'
                                : 'bg-amber-400';

                          return (
                            <article key={`${issue.type || 'issue'}-${index}`} className={`relative overflow-hidden rounded-xl border p-4 ${style}`}>
                              <span className={`absolute inset-y-0 left-0 w-1 ${accentStyle}`} />
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-base font-semibold text-white">{issue.type || 'Unspecified finding'}</span>
                                <span className={`rounded-full border px-2.5 py-1 text-xs font-bold uppercase ${badgeStyle}`}>
                                  {severity}{issue.confidence ? ` · ${issue.confidence} confidence` : ''}
                                </span>
                              </div>
                              {issue.description && <p className="mt-2 text-sm leading-6 text-slate-300">{issue.description}</p>}
                            </article>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-4 flex items-center gap-2 text-sm text-emerald-300">
                        <CheckCircle2 className="h-5 w-5" />
                        No obvious damage flags detected in this image.
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Classification Card */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                    <Cpu className="h-5 w-5 text-cyan-300" />
                    Tool Identification
                  </h3>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide ${
                    confidenceLabel === 'high'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : confidenceLabel
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-slate-500/10 text-slate-300 border border-slate-500/30'
                  }`}>
                    {confidenceText}
                  </span>
                </div>

                <div className="mt-4">
                  <div>
                    <span className="text-sm text-slate-400">
                      {classification?.requires_confirmation ? 'Suggested tool — confirm before use' : 'Identified tool'}
                    </span>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {classification?.category || 'Unknown Tool'}
                    </div>
                  </div>
                  {classification?.note && (
                    <p className="mt-3 text-sm leading-6 text-amber-200/90">{classification.note}</p>
                  )}
                  {categoryCandidates.length > 0 && (
                    <div className="mt-4 border-t border-slate-800 pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {classification?.method === 'heuristic' ? 'Visual candidates — relative ranking only' : 'Other model candidates'}
                      </p>
                      <ol className="mt-2 space-y-2">
                        {categoryCandidates.map((candidate, index) => (
                          <li key={candidate.category} className="flex items-center gap-3 text-sm text-slate-200">
                            <span className="w-5 text-slate-500">{index + 1}.</span>
                            <span>{candidate.category}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>

              </div>

              {/* OCR Reader Card */}
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
                <h3 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
                  <FileText className="h-5 w-5 text-cyan-300" />
                  Tool Markings
                </h3>

                <div className="space-y-3">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                    <span className="mb-1 block text-sm text-slate-400">Manufacturer Markings Detected</span>
                    <span className="text-base font-semibold text-white">
                      {result.ocr_results?.manufacturer?.best_match || 'No explicit manufacturer logo detected'}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                    <span className="mb-1 block text-sm text-slate-400">Product / Insert Designation Code</span>
                    <span className="text-base font-semibold text-cyan-300">
                      {result.ocr_results?.product_codes?.best_match || 'No alphanumeric product code detected'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg shadow-black/10">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-white">
                  <Activity className="h-5 w-5 text-cyan-300" />
                  Operation Suitability & Replacement Decision
                </h3>

                {readiness ? (
                  <div className={`rounded-xl border p-4 text-sm font-bold leading-6 ${readiness.style}`}>
                    {readiness.label}
                  </div>
                ) : (
                  <p className="text-sm leading-6 text-slate-400">
                    Confirm the tool and operation details on the left, then assess readiness.
                  </p>
                )}

                {assessment && (
                  <>
                    <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-slate-400">Selected operation</span>
                        <span className="text-base font-semibold text-white">{assessment.requested_operation}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 mt-2">
                        <span className="text-sm text-slate-400">Rule-based compatibility</span>
                        <span className={`text-sm font-bold uppercase ${
                          assessment.feasibility?.suitability === 'suitable' ? 'text-emerald-300'
                            : assessment.feasibility?.suitability === 'conditional' ? 'text-amber-300'
                              : 'text-red-300'
                        }`}>
                          {assessment.feasibility?.suitability ?? 'Unknown'}
                        </span>
                      </div>
                    </div>

                    {assessment.feasibility?.reasons?.length > 0 && (
                      <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-300">
                        {assessment.feasibility.reasons.map((item, index) => <li key={index}>{item}</li>)}
                      </ul>
                    )}
                    {assessment.feasibility?.warnings?.length > 0 && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                        {assessment.feasibility.warnings.map((item, index) => (
                          <p key={index} className="text-sm leading-6 text-amber-100">{item}</p>
                        ))}
                      </div>
                    )}
                    {assessment.wear_assessment && (
                      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                        <p className="text-sm font-medium text-slate-200">{assessment.wear_assessment.category}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-400">{assessment.wear_assessment.iso_status}</p>
                      </div>
                    )}

                    {measuredVb !== null && measuredVb >= 0.6 ? (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="flex items-center gap-2 text-base font-semibold text-red-200">
                          <XCircle className="h-5 w-5" /> 0 operations recommended — replace the tool before the next cut.
                        </p>
                        <p className="mt-2 text-sm leading-6 text-red-200/80">Measured VB is at or above the 0.60 mm ISO 3685 failure criterion.</p>
                      </div>
                    ) : measuredVb !== null && measuredVb >= 0.45 ? (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="flex items-center gap-2 text-base font-semibold text-red-200">
                          <XCircle className="h-5 w-5" /> No further routine cuts recommended — replace the tool.
                        </p>
                        <p className="mt-2 text-sm leading-6 text-red-200/80">The project wear rules classify VB ≥ 0.45 mm as severe; the ISO failure criterion is 0.60 mm.</p>
                      </div>
                    ) : replacementWear ? (
                      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="flex items-center gap-2 text-base font-semibold text-red-200">
                          <XCircle className="h-5 w-5" /> No further routine cuts recommended — replace the tool.
                        </p>
                        <p className="mt-2 text-sm leading-6 text-red-200/80">The project wear rules classify VB ≥ 0.45 mm as severe; the ISO failure criterion is 0.60 mm.</p>
                      </div>
                    ) : unsafeVisualCondition ? (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-100">
                        Remaining-cut estimate withheld until the visible condition warning is physically inspected and cleared.
                      </div>
                    ) : measuredVb !== null && lifeEstimate?.success ? (
                      <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-5">
                        <p className="flex items-center gap-2 text-sm text-slate-300">
                          <Clock3 className="h-5 w-5 text-cyan-300" />
                          Approximate remaining cuts
                        </p>
                        <p className="mt-2 text-3xl font-bold text-white">
                          ~{lifeEstimate.estimated_remaining_ops_avg} cuts average
                        </p>
                        <p className="mt-2 text-sm text-slate-300">
                          Median estimate: ~{lifeEstimate.estimated_remaining_ops_median} cuts · Confidence: {lifeEstimate.confidence}
                        </p>
                        {assessment.feasibility?.suitability === 'unsuitable' && (
                          <p className="mt-3 text-sm leading-6 text-red-200">
                            This is a general tool-life estimate only; the selected operation is unsuitable. Do not run that operation.
                          </p>
                        )}
                        <p className="mt-3 text-sm leading-6 text-amber-200/80">
                          Reference estimate only; actual tool life varies with the tool, material, and cutting conditions.
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-sm leading-6 text-slate-300">
                        Enter a calibrated microscope VB measurement to estimate remaining cuts. The uploaded photo cannot provide that measurement.
                      </div>
                    )}

                    {!unsafeVisualCondition && !replacementWear && assessment.operation_recommendations?.suitable_operations?.length > 0 && (
                      <div>
                        <h4 className="mb-3 text-sm font-semibold text-slate-200">Other compatible operations for the confirmed tool setup</h4>
                        <div className="flex flex-wrap gap-2">
                          {assessment.operation_recommendations.suitable_operations.map((item) => (
                            <span key={item.operation} className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-200">
                              {item.operation}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

            </div>
          ) : !assessment ? (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center shadow-lg shadow-black/10">
              <Eye className="h-8 w-8 text-cyan-300" />
              <h2 className="mt-4 text-lg font-semibold text-white">Assessment results appear here</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                Analyze a photo or confirm the machining setup to see tool condition and operation results.
              </p>
            </div>
          ) : null}
        </div>
        <div className="lg:col-span-2">
          <VisualInspectionResults
            inspection={inspection}
            onRunWearPrediction={() => setActiveTab('prediction')}
          />
        </div>
      </div>
    </div>
  );
}
