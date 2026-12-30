import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Clock,
  Database,
  Eye,
  Gauge,
  Layers,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { api } from '../services/api';
import cncMillingBanner from '../assets/cnc-milling-banner.jpg';
import datasetImage from '../assets/quick-access/dataset.jpg';
import evaluationImage from '../assets/quick-access/evaluation.jpg';
import recommendationImage from '../assets/quick-access/recommendations.jpg';
import registeredToolsImage from '../assets/quick-access/registered-tools.jpg';
import toolCatalogueImage from '../assets/quick-access/tool-catalogue.jpg';
import toolInspectionImage from '../assets/quick-access/tool-inspection.jpg';
import toolLifeImage from '../assets/quick-access/tool-life.jpg';

const shortcuts = [
  { id: 'identification', label: 'Tool CV & OCR', description: 'Identify and inspect tool images.', icon: Eye, backgroundImage: toolInspectionImage },
  { id: 'catalogue', label: 'Tool Catalogue', description: 'Browse registered tools and materials.', icon: Layers, backgroundImage: toolCatalogueImage },
  { id: 'prediction', label: 'Tool Wear Prediction', description: 'Estimate wear from machining data.', icon: Gauge, backgroundImage: cncMillingBanner },
  { id: 'tool-life', label: 'Tool Life Estimation', description: 'Estimate remaining tool life.', icon: Clock, backgroundImage: toolLifeImage },
  { id: 'recommendation', label: 'Recommendations', description: 'Review operation recommendations.', icon: Sparkles, backgroundImage: recommendationImage },
  { id: 'dataset-validation', label: 'Dataset', description: 'Open NASA and MATWI validation.', icon: Database, backgroundImage: datasetImage },
  { id: 'evaluation', label: 'Evaluation', description: 'Review NASA model performance.', icon: BarChart3, backgroundImage: evaluationImage },
];

export default function DashboardPage({ setActiveTab }) {
  const [toolStats, setToolStats] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let active = true;
    api.getToolStats()
      .then((stats) => {
        if (active) setToolStats(stats);
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Failed to load tool inventory.');
      });

    return () => {
      active = false;
    };
  }, []);

  const categoryCount = toolStats?.categories
    ? Object.keys(toolStats.categories).length
    : null;
  const dashboardCards = [
    ...shortcuts.map(({ id, label, description, icon, backgroundImage }) => ({
      id,
      label: 'Module',
      value: label,
      detail: description,
      icon,
      backgroundImage,
      onClick: () => setActiveTab(id),
    })),
    {
      id: 'registered-tools',
      label: 'Registered tools',
      value: toolStats?.total_tools,
      detail: categoryCount == null ? 'Tool catalogue records' : `Across ${categoryCount} tool categories`,
      icon: Wrench,
      backgroundImage: registeredToolsImage,
      onClick: () => setActiveTab('catalogue'),
    },
  ];

  return (
    <div className="space-y-7 pb-8">
      <section>
        <h1>Command Center</h1>
      </section>

      <section className="relative isolate overflow-hidden rounded-2xl border border-slate-800 bg-[#101a28] shadow-xl shadow-black/20">
        <img
          src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85"
          alt="CNC machining equipment on a manufacturing floor"
          loading="lazy"
          decoding="async"
          className="absolute inset-y-0 right-0 z-0 h-full w-full object-cover object-center opacity-25 lg:w-[58%] lg:opacity-45"
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#101a28] via-[#101a28]/95 to-[#101a28]/50" />
        <div className="relative z-10 max-w-3xl px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <h2 className="max-w-2xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
            Make every tool decision traceable to real data.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Inspect cutting tools, review measured wear history, and evaluate model outputs with their test-set context.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('identification')}
              className="st-button-primary min-h-10 px-4"
            >
              Analyze a tool image
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('prediction')}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-600 bg-slate-950/30 px-4 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800/80"
            >
              Open wear prediction
              <Activity className="h-4 w-4 text-sky-300" />
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Quick access">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-100">Quick access</h2>
          <p className="mt-1 text-sm text-slate-500">Open any workspace module or view registered tools.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {dashboardCards.map((card) => (
            <DashboardCard
              key={card.id}
              {...card}
            />
          ))}
        </div>
      </section>

      {loadError && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-200">
          Tool inventory could not be loaded: {loadError}
        </div>
      )}

    </div>
  );
}

function DashboardCard({ label, value, detail, icon: Icon, backgroundImage, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative isolate flex min-h-40 w-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#101722] p-5 text-left shadow-xl shadow-black/10 transition-colors hover:border-sky-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      <img
        src={backgroundImage}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full w-full object-cover opacity-45 transition-transform duration-300 group-hover:scale-105"
      />
      <span className="absolute inset-0 z-0 bg-[#0b111c]/55 transition-colors group-hover:bg-[#0b111c]/45" />
      <span className="relative z-10 flex w-full items-start justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-300/15 bg-sky-400/10 text-sky-300">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </span>
      <span className="relative z-10 mt-5 text-xl font-semibold tracking-tight text-slate-100">
        {value ?? '—'}
      </span>
      <span className="relative z-10 mt-2 text-xs leading-relaxed text-slate-300/75">{detail}</span>
    </button>
  );
}
