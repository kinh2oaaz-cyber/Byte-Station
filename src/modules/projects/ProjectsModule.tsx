import { useEffect, useState } from 'react';
import { Boxes, RefreshCw, FolderOpen, TerminalSquare, GitBranch } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { projectsService } from '@/services/projectsService';
import { isTauri } from '@/services/tauri';
import type { ProjectInfo } from '@/types';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';

export function ProjectsModule() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const setModule = useAppStore((s) => s.setActiveModule);
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const [projects, setProjects] = useState<ProjectInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');

  const scan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await projectsService.scan(activeRoot, 4, 300);
      setProjects(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isTauri()) { setError('Project scanning requires the Byte Station desktop backend.'); return; }
    void scan();
  }, [activeRoot]);

  const filtered = projects.filter((p) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    if (!activeRoot) return <NoWorkspaceState message="Open a folder to scan projects." />;

  return (p.name + ' ' + p.path + ' ' + p.kind + ' ' + p.markers.join(' ')).toLowerCase().includes(q);
  });

  const openInFiles = (p: ProjectInfo) => {
    setActiveRoot(p.path);
    setModule('files');
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-6xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-ink">Projects</h2>
            <p className="mt-2 text-sm text-ink-secondary">Projects detected under <span className="font-medium text-ink">{activeRoot}</span></p>
          </div>
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void scan()} disabled={loading}>
            <RefreshCw size={14} /> Scan
          </button>
        </div>

        <div className="flex items-center gap-3">
          <input className="glass-input w-full max-w-md" placeholder="Filter projects..." value={filter} onChange={(e) => setFilter(e.target.value)} />
          <div className="text-xs text-ink-muted">{filtered.length} project{filtered.length === 1 ? '' : 's'}</div>
        </div>

        {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{error}</div>}
        {loading && <div className="text-sm text-ink-muted">Scanning workspace...</div>}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p.path} className="glass-panel rounded-2xl p-4 hover:shadow-glass-lg transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Boxes size={16} className="text-sky-electric shrink-0" />
                    <h3 className="font-semibold text-ink truncate">{p.name}</h3>
                  </div>
                  <div className="mt-1 text-[11px] inline-flex px-2 py-0.5 rounded-full bg-lavender-mist text-lavender-deep border border-lavender/20">{p.kind}</div>
                </div>
              </div>
              <div className="mt-3 text-xs text-ink-muted break-all line-clamp-2" title={p.path}>{p.path}</div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.markers.slice(0, 4).map((m) => (
                  <span key={m} className="text-[10px] px-2 py-0.5 rounded-md bg-white/70 border border-sky/15 text-ink-secondary">{m}</span>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => openInFiles(p)}><FolderOpen size={13} />Files</button>
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => { setActiveRoot(p.path); setModule('terminal'); }}><TerminalSquare size={13} />Terminal</button>
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => { setActiveRoot(p.path); setModule('git'); }}><GitBranch size={13} />Git</button>
              </div>
            </div>
          ))}
        </div>

        {!loading && !error && filtered.length === 0 && isTauri() && (
          <div className="glass-panel rounded-2xl p-6 text-sm text-ink-muted">No projects detected in this root yet.</div>
        )}
      </div>
    </div>
  );
}
