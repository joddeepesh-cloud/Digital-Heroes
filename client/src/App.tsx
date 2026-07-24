import { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Menu, 
  Zap, 
  ExternalLink, 
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';
import ThemeToggle from './components/ThemeToggle';
import ResultsDisplay from './components/ResultsDisplay';
import type { AuditReportData } from './components/ResultsDisplay';
import HistorySidebar from './components/HistorySidebar';
import type { HistoryItem } from './components/HistorySidebar';
import SkeletonLoading from './components/SkeletonLoading';

export default function App() {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReportData | null>(null);
  const [originalUrl, setOriginalUrl] = useState('');
  
  // History list state synced to LocalStorage
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initialize and sync LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('page_pulse_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load history from LocalStorage', e);
    }
  }, []);

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem('page_pulse_history', JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save history to LocalStorage', e);
    }
  };

  const handleAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    let targetUrl = urlInput.trim();
    
    // Auto-prepend protocol for better user experience if they omit it
    if (!/^https?:\/\//i.test(targetUrl)) {
      targetUrl = `https://${targetUrl}`;
    }

    // Verify it is a valid URL schema
    try {
      new URL(targetUrl);
    } catch (err) {
      setError('Please provide a valid web address (e.g. example.com).');
      setErrorCode('INVALID_URL');
      setReport(null);
      return;
    }

    setLoading(true);
    setError(null);
    setErrorCode(null);
    setReport(null);
    setOriginalUrl(targetUrl);

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: targetUrl }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to complete page audit.');
        setErrorCode(data.code || 'AUDIT_ERROR');
        return;
      }

      // Success
      const reportData: AuditReportData = data.data;
      setReport(reportData);

      // Trigger standard confetti animation on success status 200
      if (reportData.status === 200) {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#6366f1', '#3b82f6', '#10b981', '#a855f7'],
        });
      }

      // Add to audit history list
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        url: targetUrl,
        timestamp: new Date().toISOString(),
        report: reportData,
      };

      // Keep maximum history size to 20 audits
      const updatedHistory = [newItem, ...history.filter(h => h.url !== targetUrl)].slice(0, 20);
      saveHistory(updatedHistory);
    } catch (err: any) {
      setError('Connection to backend service lost. Please try again.');
      setErrorCode('NETWORK_ERROR');
    } finally {
      setLoading(false);
    }
  };

  // Sidebar Actions
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setReport(item.report);
    setUrlInput(item.url);
    setOriginalUrl(item.url);
    setError(null);
    setErrorCode(null);
    // Close sidebar drawer on mobile
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    saveHistory(updatedHistory);
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to clear your audit history?')) {
      saveHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] flex flex-col transition-colors duration-300">
      
      {/* Header Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200 dark:border-slate-850 bg-white/80 dark:bg-[#090d16]/80 backdrop-blur-md no-print select-none">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-250 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer lg:hidden"
              aria-label="Toggle history sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl">⚡</span>
              <h1 className="text-lg font-bold tracking-tight font-display bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent m-0 select-none">
                Page Pulse
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle Sidebar Desktop */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden lg:flex items-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer transition-colors shadow-2xs"
            >
              <HistorySidebarIcon className="h-4 w-4" />
              History
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 flex w-full max-w-7xl mx-auto items-stretch relative">
        
        {/* Persistent History Sidebar */}
        <HistorySidebar
          history={history}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSelect={handleSelectHistoryItem}
          onDelete={handleDeleteHistoryItem}
          onClearAll={handleClearAllHistory}
        />

        {/* Dashboard Auditing Section */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 space-y-8 overflow-hidden print:p-0">
          
          {/* Hero Banner Component (No-Print) */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-6 sm:p-10 shadow-lg no-print">
            {/* Background elements */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_50%)]" />
            <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />
            
            <div className="relative max-w-2xl space-y-3">
              <span className="text-[10px] font-bold tracking-widest text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-1 rounded-full uppercase">
                Digital Heroes Qualification
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-display leading-tight tracking-tight">
                Instant Page Audits for High Performance SEO
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                Audit response speeds, HTML headers structure, content counts, and accessibility problems instantly to raise Search Engine rank and user scores.
              </p>
            </div>
          </div>

          {/* Audit Engine Input Box (No-Print) */}
          <div className="glass-card rounded-2xl p-5 shadow-xs no-print space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Search className="h-4.5 w-4.5 text-indigo-500" />
              Auditor Engine
            </h3>
            
            <form onSubmit={handleAudit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste site URL here (e.g. example.com)..."
                  className="w-full h-11 pl-4 pr-10 text-sm border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 rounded-xl focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 text-slate-800 dark:text-slate-200 transition-all outline-hidden"
                  disabled={loading}
                  aria-label="Target webpage URL to audit"
                  required
                />
                {urlInput && (
                  <button
                    type="button"
                    onClick={() => setUrlInput('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={loading || !urlInput.trim()}
                className="h-11 px-6 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer disabled:bg-slate-200 dark:disabled:bg-slate-850 disabled:text-slate-400 transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md hover:shadow-lg disabled:shadow-none"
              >
                {loading ? 'Analyzing...' : 'Audit Page'}
              </button>
            </form>

            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 select-none">
              <Info className="h-3.5 w-3.5 text-indigo-400" />
              <span>Supports internal servers and redirect resolution. URL validator checks HTTP/HTTPS protocols.</span>
            </div>
          </div>

          {/* Audit Results View Area */}
          <div className="relative">
            {/* Loading Skeleton */}
            {loading && <SkeletonLoading />}

            {/* Error Message Layout */}
            {error && (
              <div className="glass-card rounded-2xl p-6 border-2 border-rose-200 dark:border-rose-950/45 bg-rose-50/20 dark:bg-rose-950/5 text-slate-800 dark:text-slate-250 animate-fade-in space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="h-6 w-6 text-rose-500 shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-rose-400">
                      Audit Request Failed
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-450 mt-1">
                      {error}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 text-xs">
                  <div className="font-semibold text-slate-700 dark:text-slate-350">
                    Troubleshooting Guide:
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-500 dark:text-slate-400 text-[11px]">
                    <li>{errorCode === 'DNS_FAILURE' ? 'The hostname could not be resolved. Double check the address spelling.' : 'Make sure the target site is currently online.'}</li>
                    <li>{errorCode === 'TIMEOUT' ? 'The target server took too long to reply (exceeded 10s limit).' : 'Make sure the target URL is accessible without authentication.'}</li>
                    <li>{errorCode === 'INVALID_CONTENT_TYPE' ? 'The target URL did not return HTML data (audit does not run on images, PDFs, etc.).' : 'Some hosting targets actively block scraping. Test other common URLs.'}</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Audit Results Detail Display */}
            {report && !loading && !error && (
              <ResultsDisplay report={report} originalUrl={originalUrl} />
            )}

            {/* Welcome Default Blank Screen */}
            {!report && !loading && !error && (
              <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4 border-dashed border-slate-300 dark:border-slate-800 min-h-[300px]">
                <div className="h-14 w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-500 dark:text-indigo-400">
                  <Zap className="h-6 w-6" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-display">
                    Ready for Page Audit
                  </h3>
                  <p className="text-xs text-slate-400">
                    Input any public or local website URL above to inspect indexability metrics, response latency, and check title accessibility compliance.
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Qualification Project Footer (Print-Safe) */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-850 bg-white dark:bg-[#090d16] py-6 px-4 text-center text-xs text-slate-400 select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-400">
              Built for Digital Heroes Training Task
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-800"></span>
            <a
              href="https://digitalheroesco.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-500 hover:text-indigo-650 hover:underline flex items-center gap-0.5"
            >
              digitalheroesco.com
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
          <div className="text-[10px] text-slate-500">
            Page Pulse Web Auditor v1.0.0 &copy; {new Date().getFullYear()}
          </div>
        </div>
      </footer>
    </div>
  );
}

// Inline Sidebar Icon Component for button
function HistorySidebarIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
      />
    </svg>
  );
}
