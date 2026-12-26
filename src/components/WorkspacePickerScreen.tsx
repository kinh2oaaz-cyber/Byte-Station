import { useState } from 'react';
import { FolderOpen, Clock, ArrowRight, Shield, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useAppStore } from '@/stores/appStore';
import { workspaceService } from '@/services/workspaceService';
import { isTauri } from '@/services/tauri';

export function WorkspacePickerScreen() {
  const roots = useAppStore((s) => s.workspaceRoots);
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const setWorkspaceRoots = useAppStore((s) => s.setWorkspaceRoots);
  const removeWorkspaceRootLocal = useAppStore((s) => s.removeWorkspaceRootLocal);
  const setStatus = useAppStore((s) => s.setStatus);
  const [error, setError] = useState<string | null>(null);
  const [manualPath, setManualPath] = useState('');

  const refresh = async () => {
    const state = await workspaceService.getState();
    setWorkspaceRoots(state.roots);
    return state;
  };

  const openFolder = async () => {
    setError(null);
    try {
      if (!isTauri()) {
        const manual = window.prompt('Desktop folder picker is unavailable in browser mode. Enter a folder path:');
        if (!manual) return;
        const root = await workspaceService.setActive(manual);
        await refresh();
        setActiveRoot(root.path);
        return;
      }
      const picked = await workspaceService.pickFolder();
      if (!picked) return;
      const root = await workspaceService.setActive(picked);
      await refresh();
      setActiveRoot(root.path);
      setStatus(`Workspace: ${root.path}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      setStatus(msg);
    }
  };

  const openManual = async () => {
    const p = manualPath.trim();
    if (!p) return;
    setError(null);
    try {
      const root = await workspaceService.setActive(p);
      await refresh();
      setActiveRoot(root.path);
      setStatus(`Workspace: ${root.path}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      setStatus(msg);
    }
  };

  const openRecent = async (path: string) => {
    setError(null);
    try {
      const root = await workspaceService.setActive(path);
      await refresh();
      setActiveRoot(root.path);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      setStatus(msg);
    }
  };

  const removeRecent = async (path: string) => {
    setError(null);
    try {
      await workspaceService.removeRoot(path);
      removeWorkspaceRootLocal(path);
      await refresh();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      setStatus(msg);
    }
  };

  return (
    <div className="h-full w-full flex items-center justify-center p-8">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6">
        <div className="glass-panel-strong rounded-[28px] p-8 lg:p-10">
          <div className="flex items-center gap-4 mb-8">
            <img src="/byte-station-logo.png" alt="Byte Station" className="h-16 w-16 object-contain drop-shadow-[0_10px_24px_rgba(101,153,245,0.22)]" />
            <div>
              <div className="text-xs uppercase tracking-[0.24em] text-ink-muted">Byte Station</div>
              <h1 className="text-3xl font-semibold text-ink mt-1">Choose a workspace</h1>
            </div>
          </div>
          <p className="text-sm text-ink-secondary leading-7 max-w-xl">
            A workspace is the folder Byte Station will use as your active root. Files, search, Git, terminal, and editor actions will stay scoped to the workspace you authorize.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn-primary" onClick={() => void openFolder()}>
              <FolderOpen size={16} /> Open Folder
            </button>
          </div>
          <div className="mt-5">
            <div className="text-xs text-ink-muted mb-2">Or enter a folder path</div>
            <div className="flex gap-2">
              <input className="glass-input flex-1" placeholder="C:\path\to\folder" value={manualPath} onChange={(e) => setManualPath(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void openManual(); }} />
              <button className="btn-ghost" onClick={() => void openManual()}>Use path</button>
            </div>
          </div>
          {error && <div className="mt-4 rounded-xl border border-red-200/60 bg-red-50/70 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ink-muted">
            <div className="rounded-2xl border border-white/30 bg-white/12 p-4">
              <div className="font-medium text-ink mb-1">Any accessible folder</div>
              Pick a folder from any drive or location on this Windows PC.
            </div>
            <div className="rounded-2xl border border-white/30 bg-white/12 p-4">
              <div className="font-medium text-ink mb-1 flex items-center gap-2"><Shield size={13} className="text-sky-deep" />Scoped access</div>
              Backend operations are limited to workspaces you explicitly authorize.
            </div>
          </div>
        </div>

        <div className="glass-panel rounded-[28px] p-6">
          <div className="flex items-center gap-2 text-ink mb-4">
            <Clock size={16} className="text-sky-deep" />
            <h2 className="text-sm font-semibold">Recent workspaces</h2>
          </div>
          <div className="space-y-2 max-h-[420px] overflow-auto pr-1">
            {roots.length === 0 && (
              <div className="rounded-2xl border border-white/25 bg-white/10 p-5 text-sm text-ink-muted">
                No recent workspaces yet. Open a folder to get started.
              </div>
            )}
            {roots.map((r) => (
              <div key={r.path} className="group rounded-2xl border border-white/25 bg-white/10 hover:bg-white/20 transition p-3 flex items-center gap-3">
                <button className="flex-1 min-w-0 text-left" onClick={() => void openRecent(r.path)} disabled={!r.exists}>
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-medium text-ink truncate">{r.name}</div>
                    {!r.exists && <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100/70 text-amber-700 border border-amber-200/60">Unavailable</span>}
                  </div>
                  <div className="text-[11px] text-ink-muted truncate mt-1">{r.path}</div>
                </button>
                <button className="btn-ghost !px-2 !py-2" title="Remove from recent" onClick={() => void removeRecent(r.path)}><X size={14} /></button>
                <button className="btn-ghost !px-2 !py-2" title="Open" onClick={() => void openRecent(r.path)} disabled={!r.exists}><ArrowRight size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
