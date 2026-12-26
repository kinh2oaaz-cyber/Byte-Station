import { useEffect, useState } from 'react';
import { Search, Folder, FileText } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { searchService } from '@/services/searchService';
import { isTauri } from '@/services/tauri';
import type { SearchResult } from '@/types';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';

export function SearchModule() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const setModule = useAppStore((s) => s.setActiveModule);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isTauri() || !activeRoot) return;
    const q = query.trim();
    if (!q) { setResults([]); setError(null); return; }
    const handle = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await searchService.searchNames(activeRoot, q, 250);
        setResults(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => window.clearTimeout(handle);
  }, [query, activeRoot]);

  if (!activeRoot) return <NoWorkspaceState message="Open a folder to search your workspace." />;

  const openResult = (r: SearchResult) => {
    // Open parent folder in Files
    const sep = r.path.lastIndexOf('\\');
    const parent = sep > 2 ? r.path.slice(0, sep) : activeRoot;
    setActiveRoot(parent);
    setModule('files');
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-5xl space-y-5">
        <div>
          <h2 className="text-2xl font-semibold text-ink">Search</h2>
          <p className="mt-2 text-sm text-ink-secondary">Search filenames across <span className="font-medium text-ink">{activeRoot}</span>. Heavy folders are excluded.</p>
        </div>

        <div className="glass-panel rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <Search size={18} className="text-sky-electric shrink-0" />
            <input
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              placeholder="Type a filename or extension (e.g. .tsx, Cargo.toml, realm)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {!isTauri() && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">Search requires the Byte Station desktop backend.</div>}
        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}
        {loading && <div className="text-sm text-ink-muted">Searching...</div>}

        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-4 py-2 border-b border-sky/10 text-[11px] font-semibold uppercase tracking-wider text-ink-muted bg-white/30">
            {query.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Results'}
          </div>
          <div className="max-h-[60vh] overflow-auto">
            {results.map((r) => (
              <button key={r.path} onClick={() => openResult(r)} className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-sky-mist/40 border-b border-sky/5">
                {r.isDir ? <Folder size={15} className="text-sky-electric shrink-0" /> : <FileText size={15} className="text-ink-muted shrink-0" />}
                <div className="min-w-0">
                  <div className="text-sm text-ink truncate">{r.name}</div>
                  <div className="text-[11px] text-ink-muted truncate">{r.path}</div>
                </div>
              </button>
            ))}
            {!loading && query.trim() && results.length === 0 && !error && (
              <div className="px-4 py-8 text-sm text-ink-muted">No matches.</div>
            )}
            {!query.trim() && <div className="px-4 py-8 text-sm text-ink-muted">Start typing to search.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
