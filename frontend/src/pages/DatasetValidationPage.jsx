import React, { useState } from 'react';
import { BarChart3, Database } from 'lucide-react';
import EvaluationPage from './EvaluationPage';
import MatwiEvaluationPage from './MatwiEvaluationPage';

export default function DatasetValidationPage({ setActiveTab }) {
  const [selectedDataset, setSelectedDataset] = useState('nasa');

  const tabClass = (dataset) => `rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
    selectedDataset === dataset
      ? 'bg-[#e87524] text-white'
      : 'text-[#aeb9c2] hover:bg-[#202a33] hover:text-white'
  }`;

  return (
    <div className="space-y-6 animate-fadeIn">
      <header className="flex flex-col gap-4 border-b border-[#202a33] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#f4f5f3]">
            <Database className="h-6 w-6 text-[#e87524]" />
            Dataset Validation
          </h1>
          <p className="mt-1 text-sm text-[#73808b]">
            Review NASA and MATWI held-out dataset validation separately.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('explorer')}
          className="flex items-center gap-2 self-start rounded-lg border border-[#315a73]/50 bg-[#202a33] px-4 py-2 text-xs font-semibold text-[#f4f5f3] transition-colors hover:bg-[#315a73]/60 sm:self-auto"
        >
          <BarChart3 className="h-4 w-4 text-[#e87524]" />
          Explore NASA Dataset
        </button>
      </header>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#202a33] bg-[#0d1117] p-1" role="tablist" aria-label="Dataset validation">
        <button
          type="button"
          id="nasa-validation-tab"
          role="tab"
          aria-selected={selectedDataset === 'nasa'}
          aria-controls="nasa-validation-panel"
          className={tabClass('nasa')}
          onClick={() => setSelectedDataset('nasa')}
        >
          NASA Validation
        </button>
        <button
          type="button"
          id="matwi-validation-tab"
          role="tab"
          aria-selected={selectedDataset === 'matwi'}
          aria-controls="matwi-validation-panel"
          className={tabClass('matwi')}
          onClick={() => setSelectedDataset('matwi')}
        >
          MATWI Validation
        </button>
      </div>

      {selectedDataset === 'nasa' ? (
        <div id="nasa-validation-panel" role="tabpanel" aria-labelledby="nasa-validation-tab">
          <EvaluationPage />
        </div>
      ) : (
        <div id="matwi-validation-panel" role="tabpanel" aria-labelledby="matwi-validation-tab">
          <MatwiEvaluationPage />
        </div>
      )}
    </div>
  );
}
