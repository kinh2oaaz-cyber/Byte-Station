import { useAppStore } from '@/stores/appStore';
import LampCordThemeToggle from '@/components/ui/lamp-cord-theme-toggle';
import { HardDrive, Palette, Code2, TerminalSquare, Shield, RotateCcw, FolderOpen, X, ArrowRightLeft } from 'lucide-react';
import { workspaceService } from '@/services/workspaceService';
import { isTauri } from '@/services/tauri';

export function SettingsModule() {
  const settings = useAppStore((s) => s.settings);
  const update = useAppStore((s) => s.updateSettings);
  const roots = useAppStore((s) => s.workspaceRoots);
  const activeRoot = useAppStore((s) => s.activeRoot);
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const setWorkspaceRoots = useAppStore((s) => s.setWorkspaceRoots);
  const removeWorkspaceRootLocal = useAppStore((s) => s.removeWorkspaceRootLocal);
  const setStatus = useAppStore((s) => s.setStatus);
  const dark = settings.themeMode === 'cloud-glass-dark';

  const refreshRoots = async () => {
    if (!isTauri()) return;
    const state = await workspaceService.getState();
    setWorkspaceRoots(state.roots);
    if (state.activeRoot) setActiveRoot(state.activeRoot);
  };
  const openFolder = async () => {
    try {
      if (!isTauri()) { const manual = window.prompt('Enter folder path:'); if (!manual) return; const r = await workspaceService.setActive(manual); await refreshRoots(); setActiveRoot(r.path); return; }
      const picked = await workspaceService.pickFolder();
      if (!picked) return;
      const root = await workspaceService.setActive(picked);
      await refreshRoots();
      setActiveRoot(root.path);
      setStatus(`Workspace: ${root.path}`);
    } catch (e) { setStatus(String(e)); }
  };
  const switchRoot = async (path: string) => { try { const root = await workspaceService.setActive(path); await refreshRoots(); setActiveRoot(root.path); } catch(e){ setStatus(String(e)); } };
  const removeRoot = async (path: string) => { try { await workspaceService.removeRoot(path); removeWorkspaceRootLocal(path); await refreshRoots(); } catch(e){ setStatus(String(e)); } };

  const reset = () => {
    if (!window.confirm('Reset settings to defaults? Workspace roots and app data will not be deleted.')) return;
    update({
      defaultRoot: '',
      animationQuality: 'full',
      themeMode: 'cloud-glass',
      editorFontSize: 14,
      editorWordWrap: true,
      editorMinimap: false,
      terminalFontSize: 14,
      terminalShell: 'powershell',
      showHiddenFiles: false,
      searchExclusions: ['node_modules', 'target', 'dist', 'build', '.git', '.next', '__pycache__'],
    });
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="glass-panel-strong rounded-3xl p-6 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-14 w-14 rounded-2xl bg-white/35 border border-white/50 backdrop-blur-xl flex items-center justify-center shadow-glass overflow-hidden shrink-0">
              <img src="/byte-station-logo.png" alt="Byte Station" className="h-11 w-11 object-contain" />
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold text-ink tracking-tight">Settings</h2>
              <p className="mt-1 text-sm text-ink-secondary">Tune Byte Station’s workspace, appearance, editor, and terminal behavior.</p>
            </div>
          </div>
          <button className="btn-ghost text-xs shrink-0" onClick={reset}><RotateCcw size={14} />Reset defaults</button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-5">
          <section className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-ink"><Palette size={16} className="text-sky-deep" /><h3 className="text-sm font-semibold">Appearance</h3></div>
            <div className="rounded-2xl border border-white/30 bg-white/10 backdrop-blur-md p-4 flex items-center justify-between gap-6">
              <div>
                <div className="text-sm font-medium text-ink">Cloud Glass theme</div>
                <div className="text-xs text-ink-muted mt-1">Light, airy glass by default. Pull the cord for Dark Glass.</div>
                <div className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] border border-white/35 bg-white/20 text-sky-deep">
                  <span className={`h-1.5 w-1.5 rounded-full ${dark ? 'bg-lavender-primary' : 'bg-sky-electric'}`} />
                  {dark ? 'Dark Glass' : 'Light Glass'}
                </div>
              </div>
              <div className="shrink-0 -my-2">
                <LampCordThemeToggle
                  size={132}
                  lit={!dark}
                  onChange={(lit) => update({ themeMode: lit ? 'cloud-glass' : 'cloud-glass-dark' })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-ink-secondary mb-1.5">Graphics quality</span>
                <select className="glass-input w-full" value={settings.graphicsQuality} onChange={(e) => update({ graphicsQuality: e.target.value as typeof settings.graphicsQuality })}>
                  <option value="performance">Performance (recommended for integrated GPU)</option>
                  <option value="balanced">Balanced</option>
                  <option value="high">High</option>
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-ink-secondary mb-1.5">Background animation</span>
                <select className="glass-input w-full" value={settings.animationQuality} onChange={(e) => update({ animationQuality: e.target.value as typeof settings.animationQuality })}>
                  <option value="full">Full (animated, interactive)</option>
                  <option value="reduced">Reduced (lighter motion)</option>
                  <option value="static">Static (minimal animation)</option>
                  <option value="off">Off (gradient only)</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl border border-white/25 bg-white/10 p-4">
              <label className="flex items-center gap-3 text-sm text-ink"><input type="checkbox" checked={settings.cloudEnabled} onChange={(e) => update({ cloudEnabled: e.target.checked })} />Cloud environment enabled</label>
              <label className="flex items-center gap-3 text-sm text-ink"><input type="checkbox" checked={settings.reducedMotion} onChange={(e) => update({ reducedMotion: e.target.checked })} />Reduced motion</label>
              <label className="flex items-center gap-3 text-sm text-ink"><input type="checkbox" checked={settings.pauseBackgroundWhenHidden} onChange={(e) => update({ pauseBackgroundWhenHidden: e.target.checked })} />Pause background when hidden</label>
              <label className="flex items-center gap-3 text-sm text-ink"><input type="checkbox" checked={settings.optimizeForIntegratedGpu} onChange={(e) => update({ optimizeForIntegratedGpu: e.target.checked })} />Optimize for integrated graphics</label>
            </div>
            <label className="block">
              <span className="block text-xs font-medium text-ink-secondary mb-1.5">Render resolution scale</span>
              <select className="glass-input w-full md:w-64" value={String(settings.renderResolution)} onChange={(e) => update({ renderResolution: Number(e.target.value) })}>
                <option value="0.75">75% (fastest)</option>
                <option value="1">100% (default)</option>
                <option value="1.25">125%</option>
                <option value="1.5">150% (high GPU cost)</option>
              </select>
            </label>
            <p className="text-xs text-ink-muted">Performance defaults are tuned for ordinary Windows laptops (integrated graphics). Cloud Glass visuals remain active; quality controls reduce GPU load.</p>
          </section>

          <section className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-ink"><HardDrive size={16} className="text-sky-deep" /><h3 className="text-sm font-semibold">Workspace</h3></div>
              <button className="btn-ghost text-xs" onClick={() => void openFolder()}><FolderOpen size={14} />Open Folder</button>
            </div>
            <div className="rounded-2xl border border-white/25 bg-white/10 p-4">
              <div className="text-xs font-medium text-ink-secondary mb-1">Active workspace</div>
              <div className="text-sm text-ink break-all">{activeRoot || 'No workspace selected'}</div>
            </div>
            <div className="space-y-2 max-h-52 overflow-auto pr-1">
              {roots.map((r) => (
                <div key={r.path} className={`rounded-xl border px-3 py-2 flex items-center gap-3 ${activeRoot.toLowerCase()===r.path.toLowerCase() ? 'bg-sky-mist/40 border-sky/20' : 'bg-white/10 border-white/20'}`}>
                  <button className="flex-1 min-w-0 text-left" onClick={() => void switchRoot(r.path)} disabled={!r.exists}>
                    <div className="text-sm text-ink truncate">{r.name} {!r.exists && <span className="text-[10px] text-amber-700">(unavailable)</span>}</div>
                    <div className="text-[11px] text-ink-muted truncate">{r.path}</div>
                  </button>
                  {activeRoot.toLowerCase()!==r.path.toLowerCase() && <button className="btn-ghost !px-2 !py-1.5" title="Switch" onClick={() => void switchRoot(r.path)} disabled={!r.exists}><ArrowRightLeft size={13}/></button>}
                  <button className="btn-ghost !px-2 !py-1.5" title="Remove from recent" onClick={() => void removeRoot(r.path)}><X size={13}/></button>
                </div>
              ))}
              {roots.length===0 && <div className="text-xs text-ink-muted">No workspaces yet.</div>}
            </div>
            <label className="flex items-center gap-3 text-sm text-ink">
              <input type="checkbox" checked={settings.showHiddenFiles} onChange={(e) => update({ showHiddenFiles: e.target.checked })} />
              Show hidden files
            </label>
            <div className="text-[11px] text-ink-muted flex items-start gap-2"><FolderOpen size={12} className="mt-0.5 shrink-0" /><span>File/Git/terminal operations are limited to workspaces you explicitly authorize.</span></div>
          </section>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <section className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-ink"><Code2 size={16} className="text-sky-deep" /><h3 className="text-sm font-semibold">Editor</h3></div>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-ink-secondary mb-1.5">Font size</span>
                <input type="number" min={10} max={24} className="glass-input w-full" value={settings.editorFontSize} onChange={(e) => update({ editorFontSize: Number(e.target.value || 14) })} />
              </label>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-3 text-sm text-ink">
                  <input type="checkbox" checked={settings.editorWordWrap} onChange={(e) => update({ editorWordWrap: e.target.checked })} />
                  Word wrap
                </label>
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm text-ink">
              <input type="checkbox" checked={settings.editorMinimap} onChange={(e) => update({ editorMinimap: e.target.checked })} />
              Show minimap
            </label>
          </section>

          <section className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-ink"><TerminalSquare size={16} className="text-sky-deep" /><h3 className="text-sm font-semibold">Terminal</h3></div>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-ink-secondary mb-1.5">Default shell</span>
                <select className="glass-input w-full" value={settings.terminalShell} onChange={(e) => update({ terminalShell: e.target.value })}>
                  <option value="powershell">Windows PowerShell</option>
                  <option value="pwsh">PowerShell 7</option>
                  <option value="cmd">Command Prompt</option>
                  <option value="gitbash">Git Bash</option>
                  <option value="wsl">WSL</option>
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-ink-secondary mb-1.5">Font size</span>
                <input type="number" min={10} max={24} className="glass-input w-full" value={settings.terminalFontSize} onChange={(e) => update({ terminalFontSize: Number(e.target.value || 14) })} />
              </label>
            </div>
            <div className="text-[11px] text-ink-muted">Terminal sessions run locally via ConPTY. Output is real shell output.</div>
          </section>
        </div>

        <section className="glass-panel rounded-3xl p-5">
          <div className="flex items-center gap-2 text-ink mb-4"><Shield size={16} className="text-sky-deep" /><h3 className="text-sm font-semibold">Security & about</h3></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl border border-white/25 bg-white/10 p-4">
              <div className="text-xs font-medium text-ink-secondary mb-1">Security</div>
              <div className="text-ink">Workspace-scoped access</div>
              <div className="text-[11px] text-ink-muted mt-1">File/Git operations are restricted to allowed roots. Destructive actions require confirmation.</div>
            </div>
            <div className="rounded-2xl border border-white/25 bg-white/10 p-4">
              <div className="text-xs font-medium text-ink-secondary mb-1">App</div>
              <div className="text-ink">Byte Station</div>
              <div className="text-[11px] text-ink-muted mt-1">Version 0.1.0 · Tauri 2 · Cloud Glass</div>
            </div>
            <div className="rounded-2xl border border-white/25 bg-white/10 p-4">
              <div className="text-xs font-medium text-ink-secondary mb-1">Platform</div>
              <div className="text-ink">Windows desktop</div>
              <div className="text-[11px] text-ink-muted mt-1">Real local tools: filesystem, Git CLI, ConPTY terminal, system metrics.</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
