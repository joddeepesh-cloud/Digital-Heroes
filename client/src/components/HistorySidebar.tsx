import { Trash2, History, X, Clock, AlertCircle } from 'lucide-react';
import type { AuditReportData } from './ResultsDisplay';

export interface HistoryItem {
  id: string;
  url: string;
  timestamp: string;
  report: AuditReportData;
}

interface HistorySidebarProps {
  history: HistoryItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function HistorySidebar({
  history,
  isOpen,
  onClose,
  onSelect,
  onDelete,
  onClearAll,
}: HistorySidebarProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay for mobile screen sizes */}
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden no-print"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar Drawer */}
      <aside
        className="fixed lg:static top-0 left-0 bottom-0 w-[300px] max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-850 z-50 lg:z-0 flex flex-col h-full animate-slide-in no-print shadow-xl lg:shadow-none"
        aria-label="Audit History Sidebar"
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-indigo-500" />
            <h3 className="font-semibold text-sm font-display text-slate-800 dark:text-slate-100">
              Audit History
            </h3>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
              {history.length}
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                onClick={onClearAll}
                className="text-[10px] text-slate-400 dark:text-slate-500 hover:text-rose-500 font-medium py-1 px-1.5 rounded hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer transition-colors"
                title="Clear all history"
              >
                Clear All
              </button>
            )}
            
            <button
              onClick={onClose}
              className="lg:hidden p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sidebar List Scrollbox */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 select-none">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400 dark:text-slate-500 space-y-2">
              <History className="h-8 w-8 stroke-1 text-slate-350" />
              <p className="text-xs">No audits recorded yet</p>
              <p className="text-[10px] max-w-[180px]">
                Auditing web URLs will cache records here for quick comparison.
              </p>
            </div>
          ) : (
            history.map((item) => {
              const formattedTime = new Date(item.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div
                  key={item.id}
                  className="group relative flex items-center justify-between border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/10 hover:border-indigo-100 dark:hover:border-indigo-900/40 rounded-xl p-2.5 transition-all duration-200 cursor-pointer"
                  onClick={() => onSelect(item)}
                >
                  <div className="flex-1 min-w-0 pr-6">
                    {/* URL */}
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate" title={item.url}>
                      {item.url.replace(/^https?:\/\/(www\.)?/, '')}
                    </div>
                    {/* Meta info */}
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {formattedTime}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-800"></span>
                      <span className={item.report.status === 200 ? 'text-emerald-500 font-semibold' : 'text-rose-500'}>
                        HTTP {item.report.status}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-800"></span>
                      <span>{item.report.responseTimeMs}ms</span>
                    </div>
                  </div>

                  {/* Delete Item Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // prevent select action
                      onDelete(item.id);
                    }}
                    className="absolute right-2 opacity-0 group-hover:opacity-100 lg:opacity-0 focus-visible:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/25 rounded-lg cursor-pointer transition-all duration-150"
                    aria-label={`Delete audit record for ${item.url}`}
                    title="Delete record"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar Footer info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/40 text-[10px] text-slate-400 flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5 text-slate-450" />
          <span>Local storage preserves up to 20 audits.</span>
        </div>
      </aside>
    </>
  );
}
