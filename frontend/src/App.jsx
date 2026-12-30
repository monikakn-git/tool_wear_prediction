import React, { useState, useEffect, useCallback } from 'react';
import IndustrialNavigation from './components/IndustrialNavigation';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ToolIdentificationPage from './pages/ToolIdentificationPage';
import ToolCataloguePage from './pages/ToolCataloguePage';
import ToolLifePage from './pages/ToolLifePage';
import RecommendationPage from './pages/RecommendationPage';
import DatasetExplorerPage from './pages/DatasetExplorerPage';
import DatasetValidationPage from './pages/DatasetValidationPage';
import PreprocessingPage from './pages/PreprocessingPage';
import MethodologyPage from './pages/MethodologyPage';
import TrainingPage from './pages/TrainingPage';
import EvaluationPage from './pages/EvaluationPage';
import PredictionPage from './pages/PredictionPage';
import ReportPage from './pages/ReportPage';
import { api } from './services/api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tool_app_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed.name && (parsed.name.toLowerCase().includes('smarttool') || parsed.name.toLowerCase().includes('vehix'))) {
        parsed.name = 'Admin';
        parsed.role = 'Admin';
        localStorage.setItem('tool_app_user', JSON.stringify(parsed));
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [auditData, setAuditData] = useState(null);
  const [modelTrained, setModelTrained] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const fetchInitialData = useCallback(async () => {
    const [auditResult, modelResult] = await Promise.allSettled([
      api.inspectDataset(),
      api.getModelStatus(),
    ]);

    if (auditResult.status === 'fulfilled') {
      setAuditData(auditResult.value);
    } else {
      console.warn('Dataset audit unavailable:', auditResult.reason?.message || 'Request failed.');
    }

    if (modelResult.status === 'fulfilled') {
      setModelTrained(modelResult.value.model_available === true);
    } else {
      setModelTrained(false);
      console.warn('Model status unavailable:', modelResult.reason?.message || 'Request failed.');
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      fetchInitialData();
    }
  }, [currentUser, fetchInitialData]);

  const handleLogin = (userProfile) => {
    setCurrentUser(userProfile);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('tool_app_user');
    setCurrentUser(null);
  };

  const handleTrainingSuccess = () => {
    setModelTrained(true);
  };

  // If not logged in, render the translucent, tool-themed Login / Sign Up Page
  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#0a0f18] text-slate-100 font-sans selection:bg-sky-400/25 selection:text-white">
      {/* Subtle Background Glow Elements */}
      <div className="fixed top-0 right-0 w-[500px] max-w-full h-[500px] bg-sky-500/[0.035] rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[500px] max-w-full h-[500px] bg-indigo-500/[0.035] rounded-full blur-[140px] pointer-events-none" />

      <IndustrialNavigation
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        modelTrained={modelTrained}
        currentUser={currentUser}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((collapsed) => !collapsed)}
      />

      <div className={`relative z-10 flex min-h-screen min-w-0 flex-col transition-[margin-left] duration-200 ${
        sidebarCollapsed ? 'md:ml-[76px]' : 'md:ml-64'
      }`}>
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pb-8 pt-24 sm:px-6 lg:px-8">
          {activeTab === 'dashboard' && (
            <DashboardPage
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'identification' && (
            <ToolIdentificationPage
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'catalogue' && (
            <ToolCataloguePage />
          )}

          {activeTab === 'prediction' && (
            <PredictionPage />
          )}

          {activeTab === 'tool-life' && (
            <ToolLifePage />
          )}

          {activeTab === 'recommendation' && (
            <RecommendationPage />
          )}

          {activeTab === 'dataset-validation' && (
            <DatasetValidationPage setActiveTab={setActiveTab} />
          )}

          {activeTab === 'explorer' && (
            <DatasetExplorerPage
              auditData={auditData}
              refreshAudit={fetchInitialData}
            />
          )}

          {activeTab === 'preprocessing' && (
            <PreprocessingPage
              onPreprocessComplete={fetchInitialData}
            />
          )}

          {activeTab === 'methodology' && (
            <MethodologyPage />
          )}

          {activeTab === 'training' && (
            <TrainingPage
              onTrainingSuccess={handleTrainingSuccess}
            />
          )}

          {activeTab === 'evaluation' && (
            <EvaluationPage />
          )}

          {activeTab === 'report' && (
            <ReportPage />
          )}
        </main>

        {activeTab !== 'dashboard' && activeTab !== 'prediction' && activeTab !== 'identification' && (
          <footer className="border-t border-slate-800/80 bg-[#0b111c]/90 px-4 py-4 text-sm text-slate-500 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-3 sm:flex-row">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-medium text-slate-300">SMARTTOOL OPERATIONS</span>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span>NASA Milling Wear Dataset</span>
                <span className="text-slate-700">·</span>
                <span>Operator: <span className="text-slate-300">{currentUser.name}</span></span>
              </div>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}
