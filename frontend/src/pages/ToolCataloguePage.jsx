import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Plus, Wrench, Layers, ExternalLink, 
  Trash2, Info, CheckCircle2, AlertCircle, X, RefreshCw
} from 'lucide-react';
import { api } from '../services/api';

export default function ToolCataloguePage() {
  const [tools, setTools] = useState([]);
  const [categories, setCategories] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeToolDetail, setActiveToolDetail] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New tool form state
  const [newTool, setNewTool] = useState({
    category: 'End Mill',
    manufacturer: '',
    model_number: '',
    tool_material: 'Solid Carbide',
    coating: 'TiAlN',
    diameter_mm: 10.0,
    num_flutes: 4,
    speed_range_min: 80,
    speed_range_max: 200,
    feed_range_min: 0.04,
    feed_range_max: 0.12,
    doc_range_min: 0.5,
    doc_range_max: 10.0,
    restrictions: '',
  });

  useEffect(() => {
    loadCatalogue();
    loadCategories();
  }, [selectedCategory, selectedMaterial]);

  const loadCatalogue = async () => {
    setLoading(true);
    try {
      const data = await api.listTools(selectedCategory || null, selectedMaterial || null);
      setTools(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await api.getCategories();
      setCategories(cats);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) {
      loadCatalogue();
      return;
    }
    try {
      const results = await api.searchTools(q);
      setTools(results);
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewDetail = async (toolId) => {
    try {
      const detail = await api.getTool(toolId);
      setActiveToolDetail(detail);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTool = async (e) => {
    e.preventDefault();
    try {
      await api.addTool(newTool);
      setShowAddModal(false);
      loadCatalogue();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs mb-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            MODULE 1 & 4 · PHYSICAL INVENTORY
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white">
            Cutting Tool Catalogue & Engineering Specifications
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Browse verified cutting tool geometries, manufacturer tolerances, and operational speed/feed boundaries
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="self-start md:self-auto flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-semibold shadow-lg shadow-cyan-600/25 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          Register New Tool
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by model, manufacturer, category..."
            value={searchQuery}
            onChange={handleSearch}
            className="w-full bg-slate-900/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400 cursor-pointer"
        >
          <option value="">All Categories</option>
          {Object.keys(categories).map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>

        <select
          value={selectedMaterial}
          onChange={(e) => setSelectedMaterial(e.target.value)}
          className="bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400 cursor-pointer"
        >
          <option value="">All Substrates</option>
          <option value="Solid Carbide">Solid Carbide</option>
          <option value="HSS">HSS</option>
          <option value="Tungsten Carbide">Tungsten Carbide</option>
          <option value="Ceramic">Ceramic</option>
          <option value="CBN">CBN</option>
          <option value="PCD">PCD</option>
        </select>
      </div>

      {/* Tools Grid */}
      {loading ? (
        <div className="flex items-center justify-center p-16 text-slate-400 font-mono text-xs">
          <RefreshCw className="w-5 h-5 animate-spin mr-2 text-cyan-400" />
          Loading cutting tool specifications...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((t) => (
            <div 
              key={t.id} 
              className="bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-5 flex flex-col justify-between transition-all backdrop-blur-md"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
                  <span className="px-2 py-0.5 rounded bg-slate-950/80 border border-slate-700 text-cyan-400 font-semibold">
                    {t.category}
                  </span>
                  <span>#{t.id}</span>
                </div>

                <h3 className="font-bold text-base text-white tracking-tight">
                  {t.manufacturer} · <span className="font-mono text-sm text-slate-300">{t.model_number || 'Standard Series'}</span>
                </h3>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Diameter</span>
                    <span className="text-white font-semibold">{t.diameter_mm ? `${t.diameter_mm} mm` : 'N/A'}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Substrate</span>
                    <span className="text-white truncate font-semibold">{t.tool_material}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Coating</span>
                    <span className="text-cyan-400 font-semibold">{t.coating}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">Flute Count</span>
                    <span className="text-white font-semibold">{t.num_flutes ? `${t.num_flutes}Z` : '0 (Insert)'}</span>
                  </div>
                </div>

                <div className="mt-3 text-xs font-mono text-slate-400">
                  <span>Rec. Speed: </span>
                  <span className="text-white">{t.speed_range_min} - {t.speed_range_max} m/min</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => handleViewDetail(t.id)}
                  className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                  View Engineering Data
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tool Detail Modal */}
      {activeToolDetail && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono text-cyan-400">{activeToolDetail.tool.category}</span>
                <h2 className="text-xl font-bold text-white">
                  {activeToolDetail.tool.manufacturer} · {activeToolDetail.tool.model_number}
                </h2>
              </div>
              <button 
                onClick={() => setActiveToolDetail(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Geometry Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Diameter</span>
                <span className="text-white font-bold text-sm">{activeToolDetail.tool.diameter_mm} mm</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Shank Dia</span>
                <span className="text-white font-bold text-sm">{activeToolDetail.tool.shank_diameter_mm} mm</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Flute Count</span>
                <span className="text-white font-bold text-sm">{activeToolDetail.tool.num_flutes} Flutes</span>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Helix Angle</span>
                <span className="text-white font-bold text-sm">{activeToolDetail.tool.helix_angle}°</span>
              </div>
            </div>

            {/* Compatible Operations */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-2 font-mono">Machining Operation Suitability</h3>
              <div className="space-y-2">
                {activeToolDetail.compatible_operations?.map((op, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono flex items-start justify-between gap-3">
                    <div>
                      <span className="text-white font-semibold">{op.operation}</span>
                      <p className="text-slate-400 text-[11px] mt-0.5">{op.reason}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] shrink-0 font-semibold ${
                      op.suitability === 'suitable' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                      op.suitability === 'conditional' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                      'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}>
                      {op.suitability.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Material Compatibility */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-2 font-mono">Workpiece Material Compatibility</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {activeToolDetail.material_compatibility?.map((m, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono flex items-center justify-between">
                    <div>
                      <span className="text-white">{m.workpiece_material}</span>
                      <span className="text-slate-400 text-[11px] block">{m.notes}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      m.suitability === 'suitable' ? 'text-emerald-400' :
                      m.suitability === 'conditional' ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {m.suitability.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Tool Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 backdrop-blur-md">
          <form onSubmit={handleCreateTool} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-lg font-bold text-white">Register Cutting Tool</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Category</label>
                <select
                  value={newTool.category}
                  onChange={(e) => setNewTool({...newTool, category: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                >
                  {Object.keys(categories).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Manufacturer</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sandvik Coromant"
                  value={newTool.manufacturer}
                  onChange={(e) => setNewTool({...newTool, manufacturer: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Model / Product Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. R245-080Q27"
                  value={newTool.model_number}
                  onChange={(e) => setNewTool({...newTool, model_number: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Diameter (mm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={newTool.diameter_mm}
                  onChange={(e) => setNewTool({...newTool, diameter_mm: parseFloat(e.target.value) || 0})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Substrate Material</label>
                <select
                  value={newTool.tool_material}
                  onChange={(e) => setNewTool({...newTool, tool_material: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                >
                  <option value="Solid Carbide">Solid Carbide</option>
                  <option value="HSS">HSS</option>
                  <option value="Tungsten Carbide">Tungsten Carbide</option>
                  <option value="Ceramic">Ceramic</option>
                  <option value="CBN">CBN</option>
                  <option value="PCD">PCD</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Coating</label>
                <input
                  type="text"
                  placeholder="e.g. TiAlN, DLC"
                  value={newTool.coating}
                  onChange={(e) => setNewTool({...newTool, coating: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-mono text-xs font-semibold shadow-md shadow-cyan-600/30 cursor-pointer transition-all"
            >
              Save to Database
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
