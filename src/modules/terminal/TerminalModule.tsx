import { useEffect, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { SearchAddon } from '@xterm/addon-search';
import '@xterm/xterm/css/xterm.css';
import { Plus, X, RotateCcw, Trash2, Columns2, Search } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { isTauri } from '@/services/tauri';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';
import { terminalService, type ShellInfo } from '@/services/terminalService';

interface TermTab { id: string; title: string; shell: string; cwd: string; sessionId: string | null; status: 'starting'|'running'|'exited'|'error'; pane: 'left'|'right'; }
interface Runtime { term: Terminal; fit: FitAddon; search: SearchAddon; container: HTMLDivElement; disposers: (() => void)[]; }

// module-level persistence so switching modules doesn't kill running terminals
const RUNTIMES = new Map<string, Runtime>();
let TABS: TermTab[] = [];
let ACTIVE_LEFT: string | null = null;
let ACTIVE_RIGHT: string | null = null;
const listeners = new Set<() => void>();
function emit() { for (const l of [...listeners]) l(); }
function setTabsState(next: TermTab[] | ((t: TermTab[]) => TermTab[])) { TABS = typeof next === 'function' ? (next as any)(TABS) : next; emit(); }
function getSnapshot() { return { tabs: TABS, active: ACTIVE_LEFT, activeRight: ACTIVE_RIGHT }; }

export function TerminalModule() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const settings = useAppStore((s) => s.settings);
  const [snap, setSnap] = useState(getSnapshot());
  const [shells, setShells] = useState<ShellInfo[]>([]);
  const [shell, setShell] = useState(settings.terminalShell || 'powershell');
  const [cwd, setCwd] = useState(activeRoot);
  const [split, setSplit] = useState(false);
  const [search, setSearch] = useState('');
  const hostLeft = useRef<HTMLDivElement>(null);
  const hostRight = useRef<HTMLDivElement>(null);

  useEffect(() => { const l = () => setSnap(getSnapshot()); listeners.add(l); return () => { listeners.delete(l); }; }, []);
  const { tabs, active, activeRight } = snap;
  const setTabs = (next: TermTab[] | ((t: TermTab[]) => TermTab[])) => setTabsState(next);
  const setActive = (id: string | null) => { ACTIVE_LEFT = id; emit(); };
  const setActiveRight = (id: string | null) => { ACTIVE_RIGHT = id; emit(); };

  useEffect(() => { setCwd(activeRoot); }, [activeRoot]);
  useEffect(() => { if (isTauri()) terminalService.shells().then(setShells).catch(() => {}); }, []);

  const disposeRuntime = (id: string) => {
    const rt = RUNTIMES.get(id);
    if (!rt) return;
    rt.disposers.forEach((d) => d());
    try { rt.term.dispose(); } catch {}
    rt.container.remove();
    RUNTIMES.delete(id);
  };

  const fitActive = () => {
    for (const [id, rt] of RUNTIMES.entries()) {
      const tab = TABS.find(t => t.id === id);
      if (!tab) continue;
      const isActivePane = (tab.pane === 'left' ? ACTIVE_LEFT : ACTIVE_RIGHT) === id;
      if (isActivePane) { try { rt.fit.fit(); if (tab.sessionId && isTauri()) void terminalService.resize(tab.sessionId, rt.term.cols, rt.term.rows); } catch {} }
    }
  };
  const activeForPane = (pane:'left'|'right') => pane === 'left' ? ACTIVE_LEFT : ACTIVE_RIGHT;
  const setActiveForPane = (pane:'left'|'right', id:string|null) => { if (pane==='left') ACTIVE_LEFT = id; else ACTIVE_RIGHT = id; emit(); };

  // reattach existing runtime containers on mount / pane changes
  useEffect(() => {
    for (const [id, rt] of RUNTIMES.entries()) {
      const tab = tabs.find(t=>t.id===id);
      if (!tab) continue;
      const host = tab.pane === 'left' ? hostLeft.current : hostRight.current;
      if (host && rt.container.parentElement !== host) host.appendChild(rt.container);
      rt.container.style.display = (tab.pane === 'left' ? active : activeRight) === id ? 'block' : 'none';
    }
    setTimeout(fitActive, 0);
  }, [active, activeRight, tabs, split]);

  useEffect(() => {
    let t: number | undefined;
    const onResize = () => { window.clearTimeout(t); t = window.setTimeout(() => fitActive(), 80); };
    window.addEventListener('resize', onResize);
    return () => { window.clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, [active, activeRight, tabs]);

  const createTab = async (chosenShell = shell, chosenCwd = cwd, pane: 'left'|'right' = 'left') => {
    const id = Math.random().toString(36).slice(2, 10);
    const tab: TermTab = { id, title: chosenShell, shell: chosenShell, cwd: chosenCwd, sessionId: null, status: 'starting', pane };
    setTabsState((t) => [...t, tab]);
    setActiveForPane(pane, id);
    const host = pane === 'left' ? hostLeft.current : hostRight.current;
    const container = document.createElement('div');
    container.style.width = '100%'; container.style.height = '100%';
    host?.appendChild(container);
    const term = new Terminal({ fontSize: settings.terminalFontSize || 14, fontFamily: '"Cascadia Code", Consolas, monospace', cursorBlink: true, scrollback: 5000, theme: { background: '#1f2940', foreground: '#eef4ff', cursor: '#a9ccff', selectionBackground: '#3b5a8a' } });
    const fit = new FitAddon(); const searchAddon = new SearchAddon();
    term.loadAddon(fit); term.loadAddon(new WebLinksAddon()); term.loadAddon(searchAddon);
    term.open(container); fit.fit();
    const runtime: Runtime = { term, fit, search: searchAddon, container, disposers: [] };
    RUNTIMES.set(id, runtime);
    if (!isTauri()) { term.writeln('Byte Station terminal requires the desktop backend (Tauri + ConPTY).'); setTabsState((t)=>t.map(x=>x.id===id?{...x,status:'error'}:x)); return; }
    try {
      const sessionId = await terminalService.create(chosenShell, chosenCwd);
      setTabsState((t) => t.map(x => x.id === id ? { ...x, sessionId, status: 'running' } : x));
      const unlistenOut = await terminalService.onOutput(sessionId, (data) => term.write(data));
      const unlistenExit = await terminalService.onExit(sessionId, () => { term.writeln('\r\n\x1b[90m[process exited]\x1b[0m'); setTabsState((t)=>t.map(x=>x.id===id?{...x,status:'exited'}:x)); });
      runtime.disposers.push(() => { unlistenOut(); unlistenExit(); });
      term.onData((data) => { void terminalService.write(sessionId, data); });
      term.onResize(({ cols, rows }) => { void terminalService.resize(sessionId, cols, rows); });
      await terminalService.resize(sessionId, term.cols, term.rows);
    } catch (e) { term.writeln(`\x1b[31mFailed to start shell: ${e instanceof Error ? e.message : String(e)}\x1b[0m`); setTabsState((t)=>t.map(x=>x.id===id?{...x,status:'error'}:x)); }
  };

  const closeTab = async (id: string) => {
    const tab = TABS.find((t) => t.id === id);
    if (!tab) return;
    if (tab.status === 'running' && !window.confirm('Close this terminal tab? The running shell session will be terminated.')) return;
    if (tab.sessionId && isTauri()) { try { await terminalService.kill(tab.sessionId); } catch {} }
    disposeRuntime(id);
    const next = TABS.filter((t) => t.id !== id);
    setTabsState(next);
    const pane = tab.pane;
    if (activeForPane(pane) === id) setActiveForPane(pane, next.filter(t=>t.pane===pane).at(-1)?.id ?? null);
  };

  const restartTab = async (pane:'left'|'right') => {
    const id = activeForPane(pane); const tab = TABS.find(t=>t.id===id); if(!tab) return;
    if (tab.sessionId && isTauri()) { try { await terminalService.kill(tab.sessionId); } catch {} }
    disposeRuntime(tab.id); setTabsState((t)=>t.filter(x=>x.id!==tab.id)); setTimeout(()=>{ void createTab(tab.shell, tab.cwd, pane); },0);
  };
  const clearActive = (pane:'left'|'right') => { const id = activeForPane(pane); if(id) RUNTIMES.get(id)?.term.clear(); };
  const doSearch = (next=false) => { const id = ACTIVE_LEFT; if(!id || !search) return; const rt = RUNTIMES.get(id); if(!rt) return; if(next) rt.search.findNext(search); else rt.search.findPrevious(search); };

  useEffect(() => { if (activeRoot && TABS.length === 0) void createTab(shell, activeRoot, 'left'); /* eslint-disable-next-line */ }, [activeRoot]);

  const leftTabs = tabs.filter(t=>t.pane==='left');
  const rightTabs = tabs.filter(t=>t.pane==='right');
  const activeTab = tabs.find(t=>t.id===active);

  if (!activeRoot) return <NoWorkspaceState message="Open a folder to start a terminal in your workspace." />;

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-sky/15 bg-white/30 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Terminal</h2>
          <p className="text-xs text-ink-muted mt-0.5">Real interactive shells via ConPTY. Ctrl+C is sent to the shell process.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select className="glass-input text-xs py-1.5 w-44" value={shell} onChange={(e) => setShell(e.target.value)}>
            {shells.length > 0 ? shells.map((s) => <option key={s.id} value={s.id} disabled={!s.available}>{s.name}{s.available ? '' : ' (not found)'}</option>) : <><option value="powershell">Windows PowerShell</option><option value="pwsh">PowerShell 7</option><option value="cmd">Command Prompt</option><option value="gitbash">Git Bash</option><option value="wsl">WSL</option></>}
          </select>
          <input className="glass-input text-xs py-1.5 w-64" value={cwd} onChange={(e) => setCwd(e.target.value)} placeholder="Working directory" />
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void createTab(shell,cwd,'left')}><Plus size={14} />New</button>
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => { setSplit(s=>!s); if(!split && rightTabs.length===0) setTimeout(()=>void createTab(shell,cwd,'right'),0); }}><Columns2 size={14} />{split?'Single':'Split'}</button>
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void restartTab('left')}><RotateCcw size={14} />Restart</button>
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => clearActive('left')}><Trash2 size={14} />Clear</button>
          <div className="flex items-center gap-1"><input className="glass-input text-xs py-1.5 w-36" placeholder="Search output" value={search} onChange={(e)=>setSearch(e.target.value)} onKeyDown={(e)=>{ if(e.key==='Enter') doSearch(!e.shiftKey); }} /><button className="btn-ghost text-xs" onClick={()=>doSearch(true)}><Search size={13}/></button></div>
        </div>
      </div>
      <div className="flex items-center gap-1 px-3 py-2 border-b border-sky/10 bg-white/20 overflow-x-auto">
        {leftTabs.map((t) => (
          <button key={t.id} onClick={() => setActive(t.id)} className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs border ${t.id === active ? 'bg-white/80 border-sky/30 text-ink' : 'bg-transparent border-transparent text-ink-secondary hover:bg-white/50'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${t.status === 'running' ? 'bg-emerald-500' : t.status === 'exited' ? 'bg-ink-muted' : t.status === 'error' ? 'bg-red-400' : 'bg-amber-400'}`} />
            <span>{t.title}</span>
            <span onClick={(e) => { e.stopPropagation(); void closeTab(t.id); }} className="text-ink-muted hover:text-ink"><X size={12} /></span>
          </button>
        ))}
      </div>
      <div className={`min-h-0 flex-1 p-3 bg-[#1f2940] grid gap-3 ${split ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <div ref={hostLeft} className="h-full w-full min-h-0 rounded-lg overflow-hidden" />
        {split && (
          <div className="h-full w-full min-h-0 rounded-lg overflow-hidden border-l border-white/10 pl-3">
            <div className="flex items-center gap-1 pb-2 overflow-x-auto">
              {rightTabs.map((t) => (
                <button key={t.id} onClick={() => setActiveRight(t.id)} className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1 text-[11px] border ${t.id === activeRight ? 'bg-white/20 border-white/20 text-white' : 'border-transparent text-white/60 hover:bg-white/10'}`}>
                  <span>{t.title}</span>
                  <span onClick={(e)=>{e.stopPropagation(); void closeTab(t.id);}} className="text-white/60 hover:text-white"><X size={11}/></span>
                </button>
              ))}
              <button className="text-[11px] text-white/70 hover:text-white px-2" onClick={()=>void createTab(shell,cwd,'right')}>+ New</button>
            </div>
            <div ref={hostRight} className="h-[calc(100%-34px)] w-full" />
          </div>
        )}
      </div>
      <div className="px-4 py-2 border-t border-sky/10 bg-white/25 text-[11px] text-ink-muted flex items-center justify-between gap-3">
        <span className="truncate">{activeTab ? `${activeTab.shell} • ${activeTab.cwd}` : 'No active session'}</span>
        <span>{activeTab?.status ?? ''}</span>
      </div>
    </div>
  );
}
