"use client";

import { useState, useEffect } from "react";
import { Info, X, Search, ChevronRight, CreditCard, Download, FileDown } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8001";

export default function Home() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [binInput, setBinInput] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  useEffect(() => {
    fetch(`${API}/api/bin/stats`)
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleItemClick = (item: any) => {
    setSelectedItem(item);
    setPanelOpen(true);
  };

  const lookupBIN = async () => {
    if (!binInput || binInput.length < 6) {
      setError("Please enter at least 6 digits");
      return;
    }
    setError("");
    try {
      const res = await fetch(`${API}/api/bin/lookup?bin=${binInput.substring(0, 6)}`);
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        setResult(null);
      } else {
        setResult(data);
        setSearchHistory(prev => [binInput, ...prev.filter(b => b !== binInput)].slice(0, 5));
        setError("");
      }
    } catch {
      setError("Failed to fetch");
    }
  };

  // ========== CSV EXPORT FUNCTIONS ==========

  // 1. Export current BIN result as CSV
  const exportBINResult = () => {
    if (!result) return;
    const headers = Object.keys(result).join(',');
    const values = Object.values(result).join(',');
    const csv = `${headers}\n${values}`;
    downloadCSV(csv, `bin_${result.bin}.csv`);
  };

  // 2. Export sample data (mock data)
  const exportSampleData = () => {
    const sampleData = [
      ['bin', 'issuer', 'card_type', 'country', 'decline_rate', 'top_decline_reason'],
      ['414700', 'Chase', 'Visa', 'US', '0.05', 'Insufficient funds'],
      ['410000', 'Bank of America', 'Mastercard', 'CA', '0.03', 'Card expired'],
      ['411800', 'Wells Fargo', 'Visa', 'US', '0.07', 'Transaction limit exceeded'],
      ['412800', 'Citibank', 'Mastercard', 'UK', '0.02', 'Invalid CVV'],
      ['340000', 'American Express', 'Amex', 'US', '0.04', 'Suspected fraud'],
      ['414720', 'Chase', 'Visa', 'US', '0.06', 'Insufficient funds'],
      ['410020', 'Bank of America', 'Mastercard', 'MX', '0.03', 'Card expired'],
      ['411880', 'Wells Fargo', 'Visa', 'US', '0.08', 'Transaction limit exceeded'],
      ['412880', 'Citibank', 'Mastercard', 'UK', '0.02', 'Invalid CVV'],
      ['341000', 'American Express', 'Amex', 'US', '0.05', 'Suspected fraud'],
    ];
    const csv = sampleData.map(row => row.join(',')).join('\n');
    downloadCSV(csv, 'sample_bin_data.csv');
  };

  // 3. Export all stats as CSV
  const exportStats = () => {
    if (!stats) return;
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total BINs', stats.total],
      ['Issuers', stats.issuers],
      ['Countries', stats.countries],
      ['Avg Decline Rate', (stats.avg_decline_rate * 100).toFixed(1) + '%']
    ];
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadCSV(csv, 'bin_stats.csv');
  };

  // Helper: Download CSV
  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getDescription = (label: string, value: any) => {
    const descriptions: Record<string, string> = {
      "Total BINs": `There are currently ${value} unique Bank Identification Numbers (BINs) tracked in the system. This represents the total number of card issuer prefixes available for lookup.`,
      "Issuers": `The system tracks ${value} active card issuers. This includes major banks and financial institutions that issue payment cards.`,
      "Countries": `Cards are issued across ${value} different countries. This shows the global reach of the card ecosystem.`,
      "Avg Decline Rate": `The average transaction decline rate is ${value}. This indicates the percentage of transactions that are declined across all issuers.`,
    };
    return descriptions[label] || `Detailed information about ${label}.`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <div className="text-[#38BDF8] text-xl animate-pulse">Loading Card BIN Intelligence...</div>
      </div>
    );
  }

  const kpiData = [
    { label: "Total BINs", value: stats.total, icon: "💳" },
    { label: "Issuers", value: stats.issuers, icon: "🏦" },
    { label: "Countries", value: stats.countries, icon: "🌍" },
    { label: "Avg Decline Rate", value: (stats.avg_decline_rate * 100).toFixed(1) + "%", icon: "📉" },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#030712]/90 backdrop-blur-xl border-b border-[#38BDF8]/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/20 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">
                <span className="text-[#38BDF8]">Infocreon Internship</span>
                <span className="text-gray-400 mx-2">|</span>
                <span className="text-white">Card BIN Intelligence</span>
              </h1>
              <p className="text-[10px] text-gray-500">Real-time card issuer insights</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* CSV Export Dropdown */}
            <div className="relative group">
              <button
                className="text-gray-400 hover:text-white hover:bg-[#38BDF8]/10 rounded-lg px-3 py-2 flex items-center gap-2 transition-all duration-300 text-sm"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Export</span>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-[#0B1117] border border-[#1F2937] rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="p-2 space-y-1">
                  <button
                    onClick={exportStats}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-[#38BDF8]/10 rounded-lg transition-all"
                  >
                    📊 Export Stats
                  </button>
                  <button
                    onClick={exportSampleData}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-[#38BDF8]/10 rounded-lg transition-all"
                  >
                    📋 Export Sample Data
                  </button>
                  {result && (
                    <button
                      onClick={exportBINResult}
                      className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-[#38BDF8]/10 rounded-lg transition-all"
                    >
                      💳 Export Current BIN
                    </button>
                  )}
                </div>
              </div>
            </div>
            <button
              className="text-gray-400 hover:text-white hover:bg-[#38BDF8]/10 rounded-full h-10 w-10 flex items-center justify-center transition-all duration-300"
              onClick={() => setIsModalOpen(true)}
            >
              <Info className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* MODAL */}
      {isModalOpen && (
        <>
          <div className="fixed inset-0 bg-black/70 z-50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-[#0B1117] border border-[#38BDF8]/30 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#38BDF8]">👤 Developer Signature</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
                <span className="text-gray-400 text-sm">Architect</span>
                <span className="text-white font-medium">Sneha</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
                <span className="text-gray-400 text-sm">Batch</span>
                <span className="text-white font-medium">Batch 5 Interns</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
                <span className="text-gray-400 text-sm">PoC ID</span>
                <span className="text-white font-medium">8</span>
              </div>
              <div className="flex justify-between items-center border-b border-gray-700/50 pb-3">
                <span className="text-gray-400 text-sm">GitHub</span>
                <span className="text-white font-medium">Sneha-2104</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Stack</span>
                <span className="text-white font-medium text-right">Next.js, FastAPI,<br />Tailwind CSS</span>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-gray-700/50 text-center">
              <p className="text-xs text-gray-500">© 2026 Infocreon Internship</p>
            </div>
          </div>
        </>
      )}

      {/* MAIN CONTENT */}
      <div className="pt-28 p-6 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#38BDF8] to-[#818CF8] bg-clip-text text-transparent">
            🔍 BIN INTELLIGENCE
          </h1>
          <p className="text-slate-400 mt-1">Card BIN Lookup & Analytics Platform</p>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {kpiData.map((kpi) => (
            <div 
              key={kpi.label}
              className="group bg-[#0B1117] border border-[#1F2937] rounded-xl p-5 cursor-pointer hover:border-[#38BDF8]/50 hover:shadow-lg hover:shadow-[#38BDF8]/10 transition-all duration-300"
              onClick={() => handleItemClick({ 
                label: kpi.label, 
                value: kpi.value,
                description: getDescription(kpi.label, kpi.value),
                icon: kpi.icon
              })}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{kpi.icon}</span>
                <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-[#38BDF8] transition-colors" />
              </div>
              <p className="text-2xl font-bold text-white">{kpi.value}</p>
              <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
            </div>
          ))}
        </div>

        {/* SEARCH SECTION */}
        <div className="bg-[#0B1117] border border-[#1F2937] rounded-xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Search className="w-4 h-4 text-[#38BDF8]" />
            <p className="text-sm text-slate-400">BIN Lookup</p>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Enter 6-digit BIN (e.g., 414700)"
              className="flex-1 bg-[#030712] border border-[#1F2937] rounded-lg px-4 py-3 text-white focus:border-[#38BDF8]/50 outline-none transition-all font-mono"
              value={binInput}
              onChange={(e) => setBinInput(e.target.value.replace(/\D/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && lookupBIN()}
            />
            <button
              className="bg-[#38BDF8] text-[#030712] px-8 py-3 rounded-lg font-semibold hover:bg-[#38BDF8]/80 transition-all"
              onClick={lookupBIN}
            >
              Lookup
            </button>
          </div>
          {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
        </div>

        {/* RESULT CARD */}
        {result && (
          <div className="bg-[#0B1117] border border-[#38BDF8]/30 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-[#38BDF8] font-mono">// BIN RESULT</p>
              <div className="flex items-center gap-3">
                <span className="text-xs text-green-400">✓ Found</span>
                <button
                  onClick={exportBINResult}
                  className="text-xs text-slate-400 hover:text-[#38BDF8] flex items-center gap-1 transition-all"
                >
                  <FileDown className="w-3 h-3" /> Export CSV
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-[10px] text-slate-500">BIN</p>
                <p className="font-mono text-xl font-bold text-[#38BDF8]">{result.bin}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Issuer</p>
                <p className="font-bold text-white text-lg">{result.issuer}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Card Type</p>
                <p className="text-white text-lg">{result.card_type}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-500">Country</p>
                <p className="text-white text-lg">{result.country || "N/A"}</p>
              </div>
            </div>
            {result.decline_rate !== undefined && (
              <div className="mt-4 pt-4 border-t border-[#1F2937]">
                <p className="text-xs text-slate-500">Decline Rate</p>
                <p className="text-white">{(result.decline_rate * 100).toFixed(1)}%</p>
              </div>
            )}
          </div>
        )}

        {/* SEARCH HISTORY */}
        {searchHistory.length > 0 && (
          <div className="bg-[#0B1117] border border-[#1F2937] rounded-xl p-4 mb-6">
            <p className="text-xs text-slate-500 mb-2">Recent Searches</p>
            <div className="flex flex-wrap gap-2">
              {searchHistory.map((bin, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setBinInput(bin);
                    setTimeout(lookupBIN, 100);
                  }}
                  className="px-3 py-1 bg-[#030712] border border-[#1F2937] rounded-lg text-sm text-slate-400 hover:text-[#38BDF8] hover:border-[#38BDF8]/30 transition-all"
                >
                  {bin}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SAMPLE DATA DOWNLOAD BUTTON */}
        <div className="bg-[#0B1117] border border-[#1F2937] rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">📋 Sample Data</p>
              <p className="text-xs text-slate-500">Download sample BIN data as CSV</p>
            </div>
            <button
              onClick={exportSampleData}
              className="bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-[#38BDF8] px-4 py-2 rounded-lg hover:bg-[#38BDF8]/20 transition-all flex items-center gap-2 text-sm"
            >
              <Download className="w-4 h-4" /> Download CSV
            </button>
          </div>
        </div>

        {/* FOOTER */}
        <div className="text-center text-xs text-slate-600 border-t border-[#1F2937] pt-4">
          PoC 8 · Card BIN Intelligence · Infocreon Internship
        </div>
      </div>

      {/* SLIDE-OVER PANEL */}
      {panelOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            onClick={() => setPanelOpen(false)}
          />
          <div className="fixed top-0 right-0 h-full w-96 bg-[#0B1117] border-l border-[#38BDF8]/20 z-50 p-6 transform transition-transform duration-300 ease-out shadow-2xl overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedItem?.icon || "📊"}</span>
                <h2 className="text-xl font-bold text-white">{selectedItem?.label}</h2>
              </div>
              <button 
                className="text-gray-400 hover:text-white hover:bg-[#38BDF8]/10 rounded-full p-2 transition-all"
                onClick={() => setPanelOpen(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Value Display */}
              <div className="bg-[#030712] rounded-xl p-5 border border-[#1F2937]">
                <p className="text-xs text-slate-500 mb-2">Value</p>
                <p className="text-3xl font-bold text-[#38BDF8]">
                  {typeof selectedItem?.value === "object" 
                    ? JSON.stringify(selectedItem.value, null, 2)
                    : selectedItem?.value}
                </p>
              </div>

              {/* Description */}
              <div className="bg-[#030712] rounded-xl p-5 border border-[#1F2937]">
                <p className="text-xs text-slate-500 mb-2">Insight</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {selectedItem?.description || getDescription(selectedItem?.label, selectedItem?.value)}
                </p>
              </div>
            </div>

            {/* Close Button */}
            <div className="mt-6">
              <button
                className="w-full bg-[#38BDF8]/10 border border-[#38BDF8]/30 text-[#38BDF8] py-3 rounded-xl hover:bg-[#38BDF8]/20 transition-all font-medium"
                onClick={() => setPanelOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}