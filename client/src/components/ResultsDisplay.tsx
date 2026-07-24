import { useState } from 'react';
import { 
  Check, 
  Copy, 
  Download, 
  Clock, 
  Activity, 
  FileText, 
  AlertTriangle, 
  Image, 
  FileCode, 
  Globe, 
  ArrowRight,
  Info
} from 'lucide-react';

export interface AuditReportData {
  status: number;
  responseTimeMs: number;
  finalUrl: string;
  title: string;
  description: string;
  h1Count: number;
  missingAltCount: number;
  wordCount: number;
}

interface ResultsDisplayProps {
  report: AuditReportData;
  originalUrl: string;
}

export default function ResultsDisplay({ report, originalUrl }: ResultsDisplayProps) {
  const [copied, setCopied] = useState(false);

  // Calculate an intuitive SEO & Performance Health Score out of 100
  const calculateScore = () => {
    let score = 0;

    // 1. HTTP Status (30 pts)
    if (report.status === 200) score += 30;
    else if (report.status >= 300 && report.status < 400) score += 20;
    else if (report.status >= 400 && report.status < 500) score += 10;

    // 2. Response Time (25 pts)
    if (report.responseTimeMs < 400) score += 25;
    else if (report.responseTimeMs < 1000) score += 18;
    else if (report.responseTimeMs < 2500) score += 10;
    else score += 5;

    // 3. Title Check (15 pts)
    const titleLen = report.title ? report.title.length : 0;
    if (titleLen >= 30 && titleLen <= 60) score += 15;
    else if (titleLen > 0) score += 10;

    // 4. Meta Description Check (15 pts)
    const descLen = report.description ? report.description.length : 0;
    if (descLen >= 120 && descLen <= 160) score += 15;
    else if (descLen > 0) score += 10;

    // 5. H1 Tag Count Check (10 pts)
    if (report.h1Count === 1) score += 10;
    else if (report.h1Count > 1) score += 6; // multiple h1 is okay but sub-optimal
    
    // 6. Accessibility Images Alt Check (5 pts)
    if (report.missingAltCount === 0) score += 5;
    else if (report.missingAltCount < 3) score += 2;

    return Math.min(100, score);
  };

  const score = calculateScore();

  const getScoreColor = (val: number) => {
    if (val >= 90) return 'text-emerald-500 border-emerald-500 bg-emerald-50/10 dark:bg-emerald-500/5';
    if (val >= 60) return 'text-amber-500 border-amber-500 bg-amber-50/10 dark:bg-amber-500/5';
    return 'text-rose-500 border-rose-500 bg-rose-50/10 dark:bg-rose-500/5';
  };

  const getScoreDescription = (val: number) => {
    if (val >= 90) return { label: 'Excellent', text: 'Great structure, speed and search compliance.' };
    if (val >= 60) return { label: 'Needs Optimization', text: 'Minor updates could improve SEO and indexability.' };
    return { label: 'Critical Issues', text: 'Important metrics require immediate attention.' };
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  const isRedirected = originalUrl.replace(/\/$/, '') !== report.finalUrl.replace(/\/$/, '');

  const scoreInfo = getScoreDescription(score);

  return (
    <div className="w-full space-y-8 animate-fade-in print:p-0">
      {/* Action Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 no-print">
        <div>
          <h2 className="text-xl font-semibold font-display text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" />
            Audit Report Details
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Analyzed at {new Date().toLocaleTimeString()}
          </p>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleCopyJson}
            className="flex-1 sm:flex-initial py-2 px-4 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer transition-all duration-200 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                Copied JSON
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy JSON
              </>
            )}
          </button>
          
          <button
            onClick={handleExportPDF}
            className="flex-1 sm:flex-initial py-2 px-4 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer transition-all duration-200 flex items-center justify-center gap-1.5 shadow-2xs"
          >
            <Download className="h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Main Score and URL Overview Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Ring Gauge */}
        <div className={`glass-card rounded-2xl p-6 flex flex-col items-center justify-center text-center ${getScoreColor(score).split(' ')[2]} border-2 ${getScoreColor(score).split(' ')[1]}`}>
          <div className="relative flex items-center justify-center">
            {/* SVG circle track */}
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="52"
                className="stroke-slate-200 dark:stroke-slate-850"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="64"
                cy="64"
                r="52"
                className={`stroke-current ${getScoreColor(score).split(' ')[0]}`}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 52}
                strokeDashoffset={2 * Math.PI * 52 * (1 - score / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-bold font-display tracking-tight text-slate-800 dark:text-slate-100">
                {score}
              </span>
              <span className="text-xs text-slate-400 block -mt-1">/ 100</span>
            </div>
          </div>
          
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200 mt-4">
            {scoreInfo.label}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[200px]">
            {scoreInfo.text}
          </p>
        </div>

        {/* URL Path Details Card */}
        <div className="md:col-span-2 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
                Audit URL Target
              </span>
              <div className="flex items-center gap-2 mt-1 max-w-full">
                <Globe className="h-4 w-4 text-slate-400 shrink-0" />
                <span className="text-sm font-semibold truncate text-slate-700 dark:text-slate-300 select-all" title={originalUrl}>
                  {originalUrl}
                </span>
              </div>
            </div>

            {isRedirected && (
              <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-450 bg-indigo-100/80 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded">
                    Redirected
                  </span>
                  <ArrowRight className="h-3 w-3 text-indigo-500" />
                  <span className="text-xs truncate text-slate-500 dark:text-slate-400 select-all" title={report.finalUrl}>
                    {report.finalUrl}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2 mt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Page Meta Assessment
              </span>
              <div className="text-xs space-y-1.5">
                <div className="flex items-start gap-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-350 shrink-0">Title:</span>
                  <span className={report.title ? "text-slate-600 dark:text-slate-400" : "text-rose-500 italic"}>
                    {report.title || 'No Title Tag Found (SEO Hazard)'}
                  </span>
                </div>
                <div className="flex items-start gap-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-350 shrink-0">Description:</span>
                  <span className={report.description ? "text-slate-600 dark:text-slate-400" : "text-amber-500 italic"}>
                    {report.description || 'No Meta Description Found (SEO Hazard)'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 flex items-center gap-1.5 text-[11px] text-slate-455">
            <Info className="h-3.5 w-3.5 text-indigo-500" />
            Scores calculate page metrics layout and structure.
          </div>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Card 1: HTTP Status */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">HTTP Status</span>
              <Globe className="h-4.5 w-4.5 text-indigo-500" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
                {report.status}
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${report.status === 200 ? 'bg-emerald-500 animate-ping' : 'bg-rose-500'}`}></span>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            {report.status === 200 
              ? 'Status 200 OK. Destination host returned standard page data.' 
              : `Status ${report.status}. Target returned standard error or redirect response.`}
          </div>
        </div>

        {/* Card 2: Response Time */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Response Speed</span>
              <Clock className="h-4.5 w-4.5 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
                {report.responseTimeMs}
              </span>
              <span className="text-xs text-slate-500 font-medium">ms</span>
            </div>
          </div>
          <div className="mt-4 text-xs">
            {report.responseTimeMs < 400 ? (
              <span className="text-emerald-600 dark:text-emerald-450 font-medium">⚡ Extremely Fast</span>
            ) : report.responseTimeMs < 1200 ? (
              <span className="text-amber-600 dark:text-amber-450 font-medium">🐢 Moderate Speed</span>
            ) : (
              <span className="text-rose-600 dark:text-rose-450 font-medium">⚠️ High Latency</span>
            )}
            <span className="text-slate-400 block text-[11px] mt-0.5">Time to fetch headers & document body.</span>
          </div>
        </div>

        {/* Card 3: Word Count */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Content Words</span>
              <FileText className="h-4.5 w-4.5 text-blue-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
                {report.wordCount.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 font-medium">words</span>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            {report.wordCount < 300 
              ? 'Thin content. SEO rank might be affected (< 300 words).' 
              : 'Sufficient content. Good volume of body indexable text.'}
          </div>
        </div>

        {/* Card 4: Page Title length evaluation */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Title Tag</span>
              <FileCode className="h-4.5 w-4.5 text-purple-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
                {report.title ? report.title.length : 0}
              </span>
              <span className="text-xs text-slate-500 font-medium">chars</span>
            </div>
          </div>
          <div className="mt-4 text-xs">
            {!report.title ? (
              <span className="text-rose-500 font-medium flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Missing tag
              </span>
            ) : report.title.length < 30 ? (
              <span className="text-amber-500 font-medium">Short ({report.title.length} chars) - Ideal: 30-60</span>
            ) : report.title.length > 60 ? (
              <span className="text-amber-500 font-medium">Long ({report.title.length} chars) - Ideal: 30-60</span>
            ) : (
              <span className="text-emerald-500 font-medium">Optimal title length</span>
            )}
          </div>
        </div>

        {/* Card 5: H1 Tag count evaluation */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Heading (H1) Count</span>
              <FileText className="h-4.5 w-4.5 text-cyan-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100">
                {report.h1Count}
              </span>
              <span className="text-xs text-slate-500 font-medium">tags</span>
            </div>
          </div>
          <div className="mt-4 text-xs">
            {report.h1Count === 0 ? (
              <span className="text-rose-500 font-medium flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Critical: No H1 tags
              </span>
            ) : report.h1Count > 1 ? (
              <span className="text-amber-550 font-medium">Warning: Multiple H1 tags</span>
            ) : (
              <span className="text-emerald-500 font-medium">Perfect: Exactly one H1 tag</span>
            )}
          </div>
        </div>

        {/* Card 6: Missing Alt Images */}
        <div className="glass-card rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Accessibility Alt Check</span>
              <Image className="h-4.5 w-4.5 text-teal-500" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-2xl font-bold font-display ${report.missingAltCount > 0 ? 'text-amber-500' : 'text-slate-800 dark:text-slate-100'}`}>
                {report.missingAltCount}
              </span>
              <span className="text-xs text-slate-500 font-medium">images missing alt</span>
            </div>
          </div>
          <div className="mt-4 text-xs">
            {report.missingAltCount === 0 ? (
              <span className="text-emerald-500 font-medium">Excellent: All images have alt text</span>
            ) : (
              <span className="text-amber-600 dark:text-amber-450 font-medium">
                {report.missingAltCount} images lack fallback descriptions.
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
