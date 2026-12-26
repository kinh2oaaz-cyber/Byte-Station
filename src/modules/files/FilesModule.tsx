import { useCallback, useEffect, useMemo, useState } from 'react';
import { Folder, FileText, ChevronRight, RefreshCw, ArrowUp, Eye, EyeOff, FolderPlus, FilePlus } from 'lucide-react';
import { fsService } from '@/services/fsService';
import { isTauri } from '@/services/tauri';
import { useAppStore } from '@/stores/appStore';
import { useEditorStore } from '@/stores/editorStore';
import type { FileEntry } from '@/types';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';

function formatSize(bytes: number): string {
  if (bytes === 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = bytes; let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v >= 10 || i === 0 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
}

function formatDate(ts: number | null): string {
  if (!ts) return '—';
  return new Date(ts * 1000).toLocaleString();
}

export function FilesModule() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const settings = useAppStore((s) => s.settings);
  const [path, setPath] = useState(activeRoot);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ path: string; content: string } | null>(null);
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(400);

  useEffect(() => { if(activeRoot) setPath(activeRoot); }, [activeRoot]);

  const load = useCallback(async (target: string) => { setLimit(400);
    setLoading(true);
    setError(null);
    setSelected(null);
    setPreview(null);
    try {
      const list = await fsService.listDir(target, settings.showHiddenFiles);
      setEntries(list);
      setPath(target);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [settings.showHiddenFiles]);

  useEffect(() => { if(path) void load(path); }, [path, load]);

  const parts = useMemo(() => {
    const normalized = path.replace(/\//g, '\\');
    const segs = normalized.split('\\').filter(Boolean);
    const crumbs: { label: string; full: string }[] = [];
    let acc = '';
    for (let i = 0; i < segs.length; i++) {
      if (i === 0 && segs[i].endsWith(':')) { acc = segs[i] + '\\'; crumbs.push({ label: segs[i] + '\\', full: acc }); }
      else { acc = acc.endsWith('\\') ? acc + segs[i] : acc + '\\' + segs[i]; crumbs.push({ label: segs[i], full: acc }); }
    }
    return crumbs;
  }, [path]);

  const filteredAll = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.name.toLowerCase().includes(q));
  }, [entries, filter]);
  const filtered = filteredAll.slice(0, limit);

  const openEntry = async (entry: FileEntry) => {
    if (entry.isDir) { await load(entry.path); return; }
    setSelected(entry.path);
    const ext = entry.extension.toLowerCase();
    const textExts = ['txt','md','json','yaml','yml','toml','html','css','js','ts','tsx','jsx','py','rs','sql','xml','csv','log','env','gitignore','ps1','sh','bat','c','cpp','h','hpp','java','go','mod','lock'];
    if (textExts.includes(ext) || entry.size < 512 * 1024) {
      try {
        const content = await fsService.readTextFile(entry.path);
        setPreview({ path: entry.path, content });
      } catch (e) {
        setPreview({ path: entry.path, content: `Could not preview file: ${e instanceof Error ? e.message : String(e)}` });
      }
    } else {
      setPreview({ path: entry.path, content: 'Preview not available for this file type/size. Use "Open in Editor" or an external app.' });
    }
  };

  const goUp = () => {
    const idx = path.replace(/\//g, '\\').lastIndexOf('\\');
    if (idx <= 2) return;
    const parent = path.slice(0, idx);
    void load(parent.length === 2 ? parent + '\\' : parent);
  };

  const createFolder = async () => {
    const name = window.prompt('New folder name:');
    if (!name) return;
    try {
      await fsService.createDir(path.replace(/[\\/]$/, '') + '\\' + name);
      await load(path);
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const createFile = async () => {
    const name = window.prompt('New file name:');
    if (!name) return;
    try {
      await fsService.createFile(path.replace(/[\\/]$/, '') + '\\' + name);
      await load(path);
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const renameSelected = async () => {
    if (!selected) return;
    const current = entries.find((e) => e.path === selected);
    const name = window.prompt('Rename to:', current?.name ?? '');
    if (!name || !current || name === current.name) return;
    try { await fsService.rename(selected, name); await load(path); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const deleteSelected = async () => {
    if (!selected) return;
    const ok = window.confirm(`Delete "${selected}"?\n\nThis will move it to Recycle Bin when possible.`);
    if (!ok) return;
    try { await fsService.delete(selected); await load(path); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const openInEditor = async () => {
    if (!selected) return;
    const entry = entries.find((e) => e.path === selected);
    if (!entry || entry.isDir) return;
    try {
      const content = await fsService.readTextFile(entry.path, 2 * 1024 * 1024);
      useEditorStore.getState().openTab({ path: entry.path, name: entry.name, content, language: entry.extension, savedContent: content });
      useAppStore.getState().setActiveModule('editor');
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const copySelected = async () => {
    if (!selected) return;
    const dest = window.prompt('Copy to folder path:', path);
    if (!dest) return;
    try { await fsService.copy(selected, dest); setError(null); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const moveSelected = async () => {
    if (!selected) return;
    const dest = window.prompt('Move to folder path:', path);
    if (!dest) return;
    try { await fsService.move(selected, dest); await load(path); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };
  if (!activeRoot) return <NoWorkspaceState message="Open a folder to browse files." />;

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 py-4 border-b border-sky/15 bg-white/30">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink">Files</h2>
            <p className="text-xs text-ink-muted mt-0.5">Browse your real filesystem. Default root: C:\work station</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={createFolder}><FolderPlus size={14} />New folder</button>
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={createFile}><FilePlus size={14} />New file</button>
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void load(path)}><RefreshCw size={14} />Refresh</button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button className="btn-ghost px-2 py-2" onClick={goUp} title="Up one level"><ArrowUp size={15} /></button>
          <div className="flex-1 min-w-0 flex items-center gap-1 rounded-xl bg-white/65 border border-sky/20 px-3 py-2 overflow-x-auto">
            {parts.map((p, i) => (
              <div key={p.full} className="flex items-center gap-1 shrink-0">
                {i > 0 && <ChevronRight size={13} className="text-ink-muted" />}
                <button onClick={() => void load(p.full)} className="text-xs text-ink-secondary hover:text-sky-deep">{p.label}</button>
              </div>
            ))}
          </div>
          <input className="glass-input w-56 text-xs" placeholder="Filter this folder..." value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
      </div>

      {!isTauri() && (
        <div className="mx-5 mt-4 rounded-xl border border-lavender/30 bg-lavender-mist/60 px-4 py-3 text-xs text-ink-secondary">
          Running in browser preview mode. File operations require the Byte Station desktop backend (Tauri). The UI is ready; backend wiring is next.
        </div>
      )}

      {error && <div className="mx-5 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</div>}

      <div className="min-h-0 flex-1 grid grid-cols-[1.6fr_1fr] gap-0">
        <div className="min-h-0 overflow-auto border-r border-sky/10">
          <div className="grid grid-cols-[minmax(0,1.8fr)_120px_180px] px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted border-b border-sky/10 bg-white/30 sticky top-0">
            <div>Name</div><div>Size</div><div>Modified</div>
          </div>
          {loading && <div className="px-5 py-8 text-sm text-ink-muted">Loading...</div>}
          {!loading && filtered.map((entry) => (
            <button
              key={entry.path}
              onDoubleClick={() => void openEntry(entry)}
              onClick={() => setSelected(entry.path)}
              className={`grid w-full grid-cols-[minmax(0,1.8fr)_120px_180px] items-center px-5 py-2.5 text-left text-sm border-b border-sky/5 hover:bg-sky-mist/40 ${selected === entry.path ? 'bg-sky-mist/70' : ''}`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {entry.isDir ? <Folder size={16} className="text-sky-electric shrink-0" /> : <FileText size={16} className="text-ink-muted shrink-0" />}
                <span className="truncate text-ink">{entry.name}</span>
                {entry.isSymlink && <span className="text-[10px] text-lavender-primary">link</span>}
              </div>
              <div className="text-xs text-ink-muted">{entry.isDir ? '—' : formatSize(entry.size)}</div>
              <div className="text-xs text-ink-muted truncate">{formatDate(entry.modified)}</div>
            </button>
          ))}
          {!loading && !error && filtered.length === 0 && (
            <div className="px-5 py-10 text-sm text-ink-muted">This folder is empty.</div>
          )}
        </div>

        <div className="min-h-0 overflow-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink">Preview / Actions</h3>
            {selected && (
              <div className="flex items-center gap-2">
                <button className="text-xs text-sky-deep hover:underline" onClick={() => void openInEditor()}>Open in Editor</button>
                <button className="text-xs text-sky-deep hover:underline" onClick={() => { if (selected) void fsService.openInOs(selected).catch((e) => setError(String(e))); }}>Open in OS</button>
                <button className="text-xs text-sky-deep hover:underline" onClick={() => void copySelected()}>Copy to</button>
                <button className="text-xs text-sky-deep hover:underline" onClick={() => void moveSelected()}>Move to</button>
              <button className="text-xs text-sky-deep hover:underline" onClick={renameSelected}>Rename</button>
                <button className="text-xs text-red-600 hover:underline" onClick={deleteSelected}>Delete</button>
              </div>
            )}
          </div>
          {!preview && <div className="text-xs text-ink-muted rounded-xl bg-white/50 border border-sky/10 p-4">Select a file to preview. Double-click a folder to open it.</div>}
          {preview && (
            <div className="space-y-2">
              <div className="text-[11px] text-ink-muted break-all">{preview.path}</div>
              <pre className="text-xs text-ink-secondary bg-white/60 border border-sky/10 rounded-xl p-3 overflow-auto max-h-[55vh] whitespace-pre-wrap font-mono">{preview.content}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


