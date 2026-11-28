import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import ToolIdentificationPage from './pages/ToolIdentificationPage';
import ToolCataloguePage from './pages/ToolCataloguePage';
import VisualInspectionPage from './pages/VisualInspectionPage';
import ToolLifePage from './pages/ToolLifePage';
import RecommendationPage from './pages/RecommendationPage';
import DatasetExplorerPage from './pages/DatasetExplorerPage';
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
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [auditData, setAuditData] = useState(null);
  const [modelTrained, setModelTrained] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);

  useEffect(() => {
    if (currentUser) {
      fetchInitialData();
    }
  }, [currentUser]);

  const fetchInitialData = async () => {
    try {
      const audit = await api.inspectDataset();
      setAuditData(audit);

      const modelStatus = await api.getModelStatus();
      if (modelStatus.model_available) {
        setModelTrained(true);
      }
    } catch (err) {
      console.warn('Initial load notice:', err.message);
    }
  };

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
    <div className="min-h-screen bg-[#0a0e14] text-[#f4f5f3] flex flex-col font-sans relative selection:bg-[#e87524]/30 selection:text-white">
      {/* Subtle Background Glow Elements */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-[#e87524]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-[#315a73]/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        modelTrained={modelTrained}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6 relative z-10">
        {activeTab === 'dashboard' && (
          <DashboardPage 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'identification' && (
          <ToolIdentificationPage 
            setActiveTab={setActiveTab}
            setSelectedTool={setSelectedTool}
          />
        )}

        {activeTab === 'catalogue' && (
          <ToolCataloguePage />
        )}

        {activeTab === 'inspection' && (
          <VisualInspectionPage 
            setActiveTab={setActiveTab} 
          />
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

      {/* Industrial Footer */}
      <footer className="border-t border-white/10 bg-[#0d1117]/90 backdrop-blur-md px-4 lg:px-6 py-4 text-xs text-[#73808b] font-mono relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#e87524]"></span>
            <span>AI-POWERED SMART TOOL INTELLIGENCE & MACHINING RECOMMENDATION SYSTEM</span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            <span>NASA Milling Wear Benchmark</span>
            <span>·</span>
            <span>ISO 3685 Standard</span>
            <span>·</span>
            <span>Operator: <span className="text-[#f4f5f3]">{currentUser.name}</span></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
