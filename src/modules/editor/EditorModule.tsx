import { useEffect, useMemo, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { Save, X, FileCode2, FolderTree, Search, GitBranch, Bug, Play, Files, ChevronRight, ChevronDown, RefreshCw, SplitSquareHorizontal, XCircle, AlertCircle, Info } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { useAppStore } from '@/stores/appStore';
import { fsService } from '@/services/fsService';
import { searchService } from '@/services/searchService';
import { gitService } from '@/services/gitService';
import { isTauri } from '@/services/tauri';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';
import type { FileEntry } from '@/types';

type SidePanel = 'explorer' | 'search' | 'git' | 'run';
type BottomPanel = 'problems' | 'output' | 'terminal';

function langFromName(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = { ts:'typescript',tsx:'typescript',js:'javascript',jsx:'javascript',mjs:'javascript',cjs:'javascript',json:'json',md:'markdown',css:'css',scss:'scss',html:'html',py:'python',rs:'rust',toml:'ini',yaml:'yaml',yml:'yaml',xml:'xml',sql:'sql',sh:'shell',ps1:'powershell',bat:'bat',c:'c',cpp:'cpp',h:'cpp',hpp:'cpp',go:'go',java:'java',cs:'csharp',php:'php',rb:'ruby',svg:'xml' };
  return map[ext] ?? 'plaintext';
}

function TreeNode({ entry, depth, onOpen, expanded, onToggle }: { entry: FileEntry; depth: number; onOpen: (e: FileEntry)=>void; expanded: Set<string>; onToggle:(p:string)=>void }) {
  const [children, setChildren] = useState<FileEntry[] | null>(null);
  const isOpen = expanded.has(entry.path);
  useEffect(() => { if (entry.isDir && isOpen && !children) { fsService.listDir(entry.path, false).then((items)=>setChildren(items.sort((a,b)=> (a.isDir===b.isDir? a.name.localeCompare(b.name): a.isDir?-1:1)))).catch(()=>setChildren([])); } }, [entry, isOpen, children]);
  return (
    <div>
      <button className="w-full flex items-center gap-1.5 px-2 py-1 text-xs hover:bg-white/18 backdrop-blur-xl rounded-md text-left" style={{ paddingLeft: 8 + depth * 12 }} onClick={() => entry.isDir ? onToggle(entry.path) : onOpen(entry)}>
        {entry.isDir ? (isOpen ? <ChevronDown size={12} className="text-ink-muted"/> : <ChevronRight size={12} className="text-ink-muted"/>) : <FileCode2 size={12} className="text-sky-electric shrink-0" />}
        <span className="truncate text-ink-secondary">{entry.name}</span>
      </button>
      {entry.isDir && isOpen && children?.map((c) => <TreeNode key={c.path} entry={c} depth={depth+1} onOpen={onOpen} expanded={expanded} onToggle={onToggle} />)}
    </div>
  );
}

export function EditorModule() {
  const tabs = useEditorStore((s) => s.tabs);
  const activeTabId = useEditorStore((s) => s.activeTabId);
  const setActive = useEditorStore((s) => s.setActive);
  const closeTab = useEditorStore((s) => s.closeTab);
  const updateContent = useEditorStore((s) => s.updateContent);
  const markSaved = useEditorStore((s) => s.markSaved);
  const openTab = useEditorStore((s) => s.openTab);
  const settings = useAppStore((s) => s.settings);
  const activeRoot = useAppStore((s) => s.activeRoot);
  const setStatus = useAppStore((s) => s.setStatus);
  const active = tabs.find((t) => t.id === activeTabId) ?? null;
  const [side, setSide] = useState<SidePanel>('explorer');
  const [bottom, setBottom] = useState<BottomPanel>('problems');
  const [showBottom, setShowBottom] = useState(true);
  const [rootEntries, setRootEntries] = useState<FileEntry[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [markers, setMarkers] = useState<any[]>([]);
  const [output, setOutput] = useState<string[]>(['Byte Station Editor ready.']);
  const [wsQuery, setWsQuery] = useState('');
  const [wsResults, setWsResults] = useState<any[]>([]);
  const [splitTabId, setSplitTabId] = useState<string | null>(null);
  const [gitBranch, setGitBranch] = useState<string>('');
  const editorRef = useRef<any>(null);

  const refreshRoot = async () => { if (!isTauri()) return; try { const items = await fsService.listDir(activeRoot, false); setRootEntries(items.sort((a,b)=> (a.isDir===b.isDir? a.name.localeCompare(b.name): a.isDir?-1:1))); } catch {} };
  useEffect(() => { void refreshRoot(); }, [activeRoot]);
  useEffect(() => { if (!isTauri()) return; gitService.status(activeRoot).then(s=>setGitBranch(s.branch)).catch(()=>setGitBranch('')); }, [activeRoot, tabs.length]);

  const openFile = async (entry: FileEntry) => {
    if (entry.isDir || !isTauri()) return;
    try {
      const content = await fsService.readTextFile(entry.path, 2 * 1024 * 1024);
      openTab({ path: entry.path, name: entry.name, content, language: langFromName(entry.name), savedContent: content });
    } catch (e) { setOutput(o=>[`Open failed: ${String(e)}`,...o].slice(0,100)); }
  };

  const save = async (tab = active) => {
    if (!tab) return;
    if (!isTauri()) { window.alert('Save requires the Byte Station desktop backend.'); return; }
    await fsService.writeTextFile(tab.path, tab.content);
    markSaved(tab.id, tab.content);
    setOutput(o=>[`Saved ${tab.path}`,...o].slice(0,100));
    setStatus(`Saved ${tab.name}`);
  };
  const saveAll = async () => { for (const t of tabs.filter(t=>t.dirty)) await save(t); };

  const onMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.onDidChangeCursorPosition((e:any) => setCursor({ line: e.position.lineNumber, col: e.position.column }));
    monaco.editor.onDidChangeMarkers(() => {
      const model = editor.getModel(); if (!model) return;
      setMarkers(monaco.editor.getModelMarkers({ resource: model.uri }));
    });
  };

  const runWorkspaceSearch = async () => {
    if (!wsQuery.trim() || !isTauri()) { setWsResults([]); return; }
    try { const r = await searchService.searchNames(activeRoot, wsQuery, 80); setWsResults(r.map((x:any)=>({ name: x.name, path: x.path, isDir: x.isDir, size: x.size ?? 0, modified: null, extension: x.name?.split('.').pop() ?? null }))); } catch (e) { setOutput(o=>[`Search failed: ${String(e)}`,...o]); }
  };

  const problems = markers.filter(m=>m.severity <= 8);
  const splitTab = tabs.find(t=>t.id===splitTabId) ?? null;
  const activeLang = active ? langFromName(active.name) : 'plaintext';

  if (!activeRoot) return <NoWorkspaceState message="Open a folder to browse and edit workspace files." />;

  return (
    <div className="h-full flex flex-col bg-white/10 backdrop-blur-md">
      <div className="px-3 py-2 border-b border-white/45 bg-white/18 backdrop-blur-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="text-sm font-semibold text-ink">Editor</div>
          <div className="text-[11px] text-ink-muted truncate">{active?.path ?? 'No file open'}</div>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={()=>void refreshRoot()}><RefreshCw size={13}/>Refresh</button>
          <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={()=>setSplitTabId(splitTabId ? null : (tabs.find(t=>t.id!==activeTabId)?.id ?? null))}><SplitSquareHorizontal size={13}/>Split</button>
          <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={()=>void saveAll()}>Save All</button>
          <button className="btn-primary text-xs inline-flex items-center gap-1.5" onClick={() => void save()} disabled={!active}><Save size={13}/>Save</button>
        </div>
      </div>

      <div className="min-h-0 flex-1 flex">
        <div className="w-12 border-r border-white/45 bg-white/14 backdrop-blur-2xl flex flex-col items-center py-2 gap-1">
          {([['explorer',FolderTree],['search',Search],['git',GitBranch],['run',Play]] as const).map(([id,Icon]) => (
            <button key={id} title={id} onClick={()=>setSide(id)} className={`h-9 w-9 rounded-lg flex items-center justify-center ${side===id?'bg-white text-sky-electric shadow-sm border border-sky/20':'text-ink-muted hover:bg-white/18 backdrop-blur-xl'}`}><Icon size={16}/></button>
          ))}
        </div>

        <div className="w-72 min-w-[220px] border-r border-white/45 bg-white/12 backdrop-blur-xl flex flex-col">
          <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted border-b border-white/45">{side}</div>
          <div className="min-h-0 flex-1 overflow-auto p-2">
            {side === 'explorer' && (
              <div>
                <div className="px-2 py-1 text-[11px] text-ink-muted truncate mb-1">{activeRoot}</div>
                {rootEntries.map((e) => <TreeNode key={e.path} entry={e} depth={0} onOpen={(x)=>void openFile(x)} expanded={expanded} onToggle={(p)=>setExpanded(prev=>{ const n=new Set(prev); n.has(p)?n.delete(p):n.add(p); return n; })} />)}
                {rootEntries.length===0 && <div className="text-xs text-ink-muted px-2 py-2">No files (desktop mode required).</div>}
              </div>
            )}
            {side === 'search' && (
              <div className="space-y-2">
                <div className="flex gap-2"><input className="glass-input text-xs py-1.5" placeholder="Search workspace..." value={wsQuery} onChange={(e)=>setWsQuery(e.target.value)} onKeyDown={(e)=>{ if(e.key==='Enter') void runWorkspaceSearch(); }} /><button className="btn-ghost text-xs" onClick={()=>void runWorkspaceSearch()}>Go</button></div>
                <div className="space-y-1">
                  {wsResults.map((r)=> <button key={r.path} className="w-full text-left text-xs px-2 py-1.5 rounded hover:bg-white/80" onClick={()=>void openFile(r)}><div className="text-ink truncate">{r.name}</div><div className="text-[10px] text-ink-muted truncate">{r.path}</div></button>)}
                </div>
              </div>
            )}
            {side === 'git' && (
              <div className="space-y-2 text-xs text-ink-secondary">
                <div className="rounded-xl bg-white/18 backdrop-blur-xl border border-sky/10 p-3">Branch: <span className="text-ink font-medium">{gitBranch || 'unknown'}</span></div>
                <div className="rounded-xl bg-white/18 backdrop-blur-xl border border-sky/10 p-3">Open the Git module for full commit/stage/branch controls. Editor is integrated with workspace files and save state.</div>
                <button className="btn-ghost text-xs" onClick={()=>useAppStore.getState().setActiveModule('git')}>Open Git Control Center</button>
              </div>
            )}
            {side === 'run' && (
              <div className="space-y-2 text-xs text-ink-secondary">
                <div className="rounded-xl bg-white/18 backdrop-blur-xl border border-sky/10 p-3">Run/Debug uses real project tools. No fake debugger.</div>
                <button className="btn-ghost text-xs" onClick={()=>useAppStore.getState().setActiveModule('terminal')}>Open Terminal</button>
                <div className="text-[11px] text-ink-muted px-1">Use Terminal for real commands: <code>npm run dev</code>, <code>cargo test</code>, <code>python file.py</code>, etc.</div>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="flex items-center gap-1 px-2 py-1.5 border-b border-white/45 bg-white/16 backdrop-blur-xl overflow-x-auto">
            {tabs.length === 0 && <div className="text-xs text-ink-muted px-2 py-1">No open files.</div>}
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setActive(t.id)} className={`group inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs border ${t.id === activeTabId ? 'bg-white border-sky/30 text-ink shadow-sm' : 'bg-transparent border-transparent text-ink-secondary hover:bg-white/18 backdrop-blur-xl'}`}>
                <FileCode2 size={13} className="text-sky-electric" />
                <span className="max-w-[180px] truncate">{t.name}{t.dirty ? ' •' : ''}</span>
                <span onClick={(e) => { e.stopPropagation(); closeTab(t.id); }} className="text-ink-muted hover:text-ink"><X size={12} /></span>
              </button>
            ))}
          </div>

          <div className={`min-h-0 flex-1 grid ${splitTab ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <div className="min-w-0 min-h-0 border-r border-white/45">
              {!active ? <div className="h-full flex items-center justify-center text-sm text-ink-muted">Open a file from the explorer.</div> : (
                <Editor height="100%" path={active.path} language={activeLang} value={active.content} onChange={(v) => updateContent(active.id, v ?? '')} onMount={onMount} theme={settings.themeMode === 'cloud-glass-dark' ? 'vs-dark' : 'vs'} options={{ fontSize: settings.editorFontSize, wordWrap: settings.editorWordWrap ? 'on' : 'off', minimap: { enabled: settings.editorMinimap }, automaticLayout: true, smoothScrolling: true, padding: { top: 14 }, fontFamily: '"Cascadia Code", "JetBrains Mono", Consolas, monospace', tabSize: 2, renderWhitespace: 'selection', bracketPairColorization: { enabled: true }, guides: { bracketPairs: true, indentation: true }, stickyScroll: { enabled: true }, formatOnPaste: true }} />
              )}
            </div>
            {splitTab && (
              <div className="min-w-0 min-h-0">
                <div className="px-2 py-1 text-[11px] text-ink-muted border-b border-white/45 bg-white/50 flex justify-between"><span className="truncate">{splitTab.name}</span><button onClick={()=>setSplitTabId(null)} className="hover:text-ink">close</button></div>
                <Editor height="calc(100% - 28px)" path={splitTab.path} language={langFromName(splitTab.name)} value={splitTab.content} onChange={(v)=>updateContent(splitTab.id, v ?? '')} theme={settings.themeMode === 'cloud-glass-dark' ? 'vs-dark' : 'vs'} options={{ fontSize: settings.editorFontSize, wordWrap: settings.editorWordWrap ? 'on' : 'off', minimap: { enabled: false }, automaticLayout: true, smoothScrolling: true, padding: { top: 14 }, fontFamily: '"Cascadia Code", "JetBrains Mono", Consolas, monospace', tabSize: 2 }} />
              </div>
            )}
          </div>

          {showBottom && (
            <div className="h-44 border-t border-white/45 bg-white/18 backdrop-blur-xl flex flex-col">
              <div className="flex items-center gap-2 px-3 py-1.5 border-b border-white/45 text-xs">
                {(['problems','output','terminal'] as const).map((t) => <button key={t} onClick={()=>setBottom(t)} className={`px-2 py-1 rounded ${bottom===t?'bg-sky-mist text-sky-deep':'text-ink-muted hover:bg-white'}`}>{t}{t==='problems'?` (${problems.length})`:''}</button>)}
                <div className="ml-auto"><button className="text-ink-muted hover:text-ink" onClick={()=>setShowBottom(false)}><XCircle size={14}/></button></div>
              </div>
              <div className="min-h-0 flex-1 overflow-auto p-2 text-xs">
                {bottom==='problems' && (problems.length ? problems.map((m,i)=>(<div key={i} className="flex items-start gap-2 px-2 py-1.5 rounded hover:bg-white/80"><span className="mt-0.5">{m.severity===8? <AlertCircle size={12} className="text-red-500"/> : <Info size={12} className="text-amber-500"/>}</span><span className="text-ink-secondary">{m.message}</span><span className="text-ink-muted ml-auto">Ln {m.startLineNumber}</span></div>)) : <div className="text-ink-muted px-2 py-2">No problems detected by the editor model.</div>)}
                {bottom==='output' && <div className="space-y-1 font-mono">{output.map((l,i)=><div key={i} className="text-ink-muted">{l}</div>)}</div>}
                {bottom==='terminal' && <div className="text-ink-secondary px-2 py-2">Use the Terminal module for real shell sessions. <button className="text-sky-deep hover:underline ml-1" onClick={()=>useAppStore.getState().setActiveModule('terminal')}>Open Terminal</button></div>}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-7 border-t border-white/45 bg-white/28 backdrop-blur-xl px-3 flex items-center justify-between text-[11px] text-ink-muted">
        <div className="flex items-center gap-3"><span className="inline-flex items-center gap-1"><GitBranch size={11}/>{gitBranch || 'no repo'}</span><span>{problems.length} problems</span></div>
        <div className="flex items-center gap-3"><span>Ln {cursor.line}, Col {cursor.col}</span><span>Spaces: 2</span><span>UTF-8</span><span>{activeLang}</span><button onClick={()=>setShowBottom(s=>!s)} className="hover:text-ink">Panel</button></div>
      </div>
    </div>
  );
}


