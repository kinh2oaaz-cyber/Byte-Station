import { useEffect, useMemo, useState } from 'react';
import { GitBranch, RefreshCw, Plus, Minus, Check, Upload, Download, Archive, Tag, Info, FileDiff, Trash2, Search } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import { gitService } from '@/services/gitService';
import { isTauri } from '@/services/tauri';
import type { GitStatus, GitCommit, GitBranchInfo, GitRemoteInfo, GitStashEntry, GitDiagnosticsInfo } from '@/types';
import { NoWorkspaceState } from '@/components/NoWorkspaceState';

type Tab = 'changes' | 'history' | 'branches' | 'remotes' | 'stash' | 'diagnostics';

export function GitModule() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const [repoPath, setRepoPath] = useState(activeRoot);
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [log, setLog] = useState<GitCommit[]>([]);
  const [branches, setBranches] = useState<GitBranchInfo[]>([]);
  const [remotes, setRemotes] = useState<GitRemoteInfo[]>([]);
  const [stashes, setStashes] = useState<GitStashEntry[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [diag, setDiag] = useState<GitDiagnosticsInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [tab, setTab] = useState<Tab>('changes');
  const [selectedDiff, setSelectedDiff] = useState<{ path: string; staged: boolean; text: string } | null>(null);
  const [newBranch, setNewBranch] = useState('');
  const [stashMsg, setStashMsg] = useState('');
  const [historyQuery, setHistoryQuery] = useState('');
  const [newRemoteName, setNewRemoteName] = useState('');
  const [newRemoteUrl, setNewRemoteUrl] = useState('');
  const [newTag, setNewTag] = useState('');
  const [commitDetail, setCommitDetail] = useState<string>('');

  const [recent, setRecent] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem('byte-station.recent-repos') || '[]'); } catch { return []; } });
  useEffect(() => { setRepoPath(activeRoot); }, [activeRoot]);
  const rememberRepo = (p: string) => { const next = [p, ...recent.filter(r => r !== p)].slice(0, 8); setRecent(next); localStorage.setItem('byte-station.recent-repos', JSON.stringify(next)); };

  const load = async () => {
    if (!isTauri()) { setError('Git integration requires the Byte Station desktop backend.'); return; }
    setLoading(true); setError(null);
    try {
      const [s, l, b, r, st, tg, d] = await Promise.all([
        gitService.status(repoPath),
        gitService.log(repoPath, 60),
        gitService.branches(repoPath),
        gitService.remotes(repoPath),
        gitService.stashList(repoPath),
        gitService.tags(repoPath),
        gitService.diagnostics(repoPath),
      ]);
      setStatus(s); setLog(l); setBranches(b); setRemotes(r); setStashes(st); setTags(tg); setDiag(d); rememberRepo(repoPath);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus(null); setLog([]); setBranches([]); setRemotes([]); setStashes([]); setTags([]);
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, [repoPath]);

  const run = async (fn: () => Promise<any>, ok?: string) => {
    try { const res = await fn(); if (ok) setNotice(ok); else if (typeof res === 'string' && res.trim()) setNotice(res.trim().slice(0, 200)); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const openDiff = async (path: string, staged: boolean) => {
    try { const text = await gitService.diff(repoPath, path, staged); setSelectedDiff({ path, staged, text: text || '(No textual diff. File may be binary, untracked, or unchanged.)' }); }
    catch (e) { setError(e instanceof Error ? e.message : String(e)); }
  };

  const filteredLog = useMemo(() => {
    const q = historyQuery.toLowerCase();
    return log.filter((c) => !q || c.message.toLowerCase().includes(q) || c.author.toLowerCase().includes(q) || c.hash.toLowerCase().includes(q));
  }, [log, historyQuery]);

  const confirmAction = (msg: string) => window.confirm(msg);

  if (!activeRoot) return <NoWorkspaceState message="Open a folder to use Git." />;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-[1500px] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-ink">Git Control Center</h2>
            <p className="mt-2 text-sm text-ink-secondary">Real Git operations on local repositories. No fake data, no destructive actions without confirmation.</p>
          </div>
          <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void load()} disabled={loading}><RefreshCw size={14} />Refresh</button>
        </div>

        <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center gap-3">
          <GitBranch size={16} className="text-sky-electric" />
          <input className="glass-input flex-1 min-w-[280px]" value={repoPath} onChange={(e) => setRepoPath(e.target.value)} placeholder="Repository path (inside authorized workspace root)" />
          {recent.length > 0 && <select className="glass-input text-xs w-64" value="" onChange={(e)=>{ if(e.target.value) setRepoPath(e.target.value); }}><option value="">Recent repos...</option>{recent.map(r => <option key={r} value={r}>{r}</option>)}</select>}
          {status && <span className="text-xs px-2 py-1 rounded-full bg-sky-mist text-sky-deep border border-sky/20">{status.branch}</span>}
          {status && <span className="text-xs text-ink-muted">↑{status.ahead} ↓{status.behind}</span>}
          {status?.mergeInProgress && <span className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">Merge in progress</span>}
          {status?.rebaseInProgress && <span className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">Rebase in progress</span>}
        </div>

        {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 whitespace-pre-wrap">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 whitespace-pre-wrap">{notice}</div>}

        <div className="flex flex-wrap gap-2">
          {(['changes','history','branches','remotes','stash','diagnostics'] as Tab[]).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-lg text-xs border capitalize transition-colors ${tab===t ? 'bg-white/85 border-sky/30 text-sky-deep shadow-sm' : 'bg-white/40 border-white/70 text-ink-secondary hover:bg-white/70'}`}>{t}</button>
          ))}
        </div>

        {status && tab === 'changes' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.1fr] gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Working tree</h3>
                  <div className="text-xs text-ink-muted mt-1">{status.clean ? 'Working tree clean.' : `${status.staged.length} staged, ${status.unstaged.length} unstaged, ${status.untracked.length} untracked`}</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost text-xs" onClick={() => run(() => gitService.stageAll(repoPath), 'Staged all changes.')}>Stage all</button>
                  <button className="btn-ghost text-xs" onClick={() => run(() => gitService.unstageAll(repoPath), 'Unstaged all changes.')}>Unstage all</button>
                </div>
              </div>

              <div className="flex gap-2">
                <input className="glass-input flex-1 text-xs" placeholder="Commit message..." value={message} onChange={(e) => setMessage(e.target.value)} />
                <button className="btn-primary text-xs inline-flex items-center gap-1.5" disabled={!message.trim()} onClick={() => run(async () => { const r = await gitService.commit(repoPath, message); setMessage(''); return r; })}><Check size={13} />Commit</button>
              </div>

              <div className="space-y-2 max-h-[50vh] overflow-auto">
                {status.staged.map((f) => (
                  <div key={'s'+f.path} className="flex items-center justify-between gap-2 text-xs rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-2 text-emerald-800">
                    <button className="min-w-0 truncate text-left" onClick={() => void openDiff(f.path, true)} title="View diff"><span className="font-mono mr-2">{f.status}</span>{f.path}</button>
                    <div className="flex gap-2 shrink-0">
                      <button className="hover:underline inline-flex items-center gap-1" onClick={() => void openDiff(f.path, true)}><FileDiff size={12}/>Diff</button>
                      <button className="hover:underline inline-flex items-center gap-1" onClick={() => run(() => gitService.unstage(repoPath, f.path))}><Minus size={12}/>Unstage</button>
                    </div>
                  </div>
                ))}
                {status.unstaged.map((f) => (
                  <div key={'u'+f.path} className="flex items-center justify-between gap-2 text-xs rounded-lg bg-amber-50 border border-amber-100 px-3 py-2 text-amber-800">
                    <button className="min-w-0 truncate text-left" onClick={() => void openDiff(f.path, false)} title="View diff"><span className="font-mono mr-2">{f.status}</span>{f.path}</button>
                    <div className="flex gap-2 shrink-0">
                      <button className="hover:underline inline-flex items-center gap-1" onClick={() => void openDiff(f.path, false)}><FileDiff size={12}/>Diff</button>
                      <button className="hover:underline inline-flex items-center gap-1" onClick={() => run(() => gitService.stage(repoPath, f.path))}><Plus size={12}/>Stage</button>
                      <button className="hover:underline inline-flex items-center gap-1 text-red-700" onClick={() => { if (confirmAction(`Discard working changes for "${f.path}"? This cannot be undone.`)) void run(() => gitService.discard(repoPath, f.path), 'Change discarded.'); }}><Trash2 size={12}/>Discard</button>
                    </div>
                  </div>
                ))}
                {status.untracked.map((f) => (
                  <div key={'?'+f} className="flex items-center justify-between gap-2 text-xs rounded-lg bg-white/70 border border-sky/10 px-3 py-2 text-ink-secondary">
                    <div className="min-w-0 truncate"><span className="font-mono mr-2">?</span>{f}</div>
                    <button className="shrink-0 text-sky-deep hover:underline inline-flex items-center gap-1" onClick={() => run(() => gitService.stage(repoPath, f))}><Plus size={12}/>Stage</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-ink">Diff</h3>
                {selectedDiff && <span className="text-[11px] text-ink-muted truncate ml-3">{selectedDiff.staged ? 'staged' : 'unstaged'} · {selectedDiff.path}</span>}
              </div>
              <pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap overflow-auto max-h-[55vh] rounded-xl bg-[#fbfdff] border border-sky/10 p-4 text-ink-secondary">{selectedDiff?.text || 'Select a changed file to view its diff.'}</pre>
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-ink">Commit history</h3>
              <div className="relative"><Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted" /><input className="glass-input pl-7 py-1.5 text-xs w-64" placeholder="Filter commits..." value={historyQuery} onChange={(e)=>setHistoryQuery(e.target.value)} /></div>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-auto">
              {filteredLog.map((c) => (
                <div key={c.hash} className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 px-3 py-2">
                  <div className="flex items-start justify-between gap-3">
                    <button className="min-w-0 text-left" onClick={async()=>{ try{ setCommitDetail(await gitService.showCommit(repoPath,c.hash)); } catch(e){ setError(String(e)); } }}>
                      <div className="text-sm text-ink">{c.message}</div>
                      <div className="mt-1 text-[11px] text-ink-muted font-mono">{c.shortHash} · {c.author} · {c.date}{c.refs ? ` · ${c.refs}` : ''}</div>
                    </button>
                    <button className="text-[11px] text-sky-deep hover:underline shrink-0" onClick={() => navigator.clipboard?.writeText(c.hash)}>Copy hash</button>
                  </div>
                </div>
              ))}
              {filteredLog.length === 0 && <div className="text-xs text-ink-muted">No commits found.</div>}
            </div>
            {commitDetail && <div className="mt-4"><div className="flex items-center justify-between mb-2"><h4 className="text-xs font-semibold text-ink">Commit details</h4><button className="text-[11px] text-ink-muted hover:underline" onClick={()=>setCommitDetail('')}>Close</button></div><pre className="text-[11px] leading-relaxed font-mono whitespace-pre-wrap overflow-auto max-h-[40vh] rounded-xl bg-[#fbfdff] border border-sky/10 p-4 text-ink-secondary">{commitDetail}</pre></div>}
          </div>
        )}

        {tab === 'branches' && (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">Branches</h3>
              <div className="flex gap-2">
                <input className="glass-input text-xs w-56" placeholder="New branch name..." value={newBranch} onChange={(e)=>setNewBranch(e.target.value)} />
                <button className="btn-primary text-xs" disabled={!newBranch.trim()} onClick={() => run(async () => { await gitService.createBranch(repoPath, newBranch.trim()); setNewBranch(''); }, 'Branch created.')}>Create</button>
              </div>
            </div>
            <div className="space-y-2 max-h-[55vh] overflow-auto">
              {branches.map((b) => (
                <div key={b.name} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="text-ink font-medium truncate">{b.current ? '● ' : ''}{b.name}</div>
                    <div className="text-ink-muted truncate">{b.upstream ? `upstream: ${b.upstream}` : b.remote ? 'remote' : 'local'}{b.lastCommit ? ` · ${b.lastCommit}` : ''}</div>
                  </div>
                  {!b.current && !b.remote && <div className="flex gap-2"><button className="btn-ghost text-xs" onClick={() => run(() => gitService.switchBranch(repoPath, b.name), `Switched to ${b.name}.`)}>Switch</button><button className="btn-ghost text-xs text-red-700" onClick={() => { if(confirmAction(`Delete local branch "${b.name}"? (safe delete only)`)) void run(() => gitService.deleteBranch(repoPath,b.name), 'Branch deleted.'); }}>Delete</button></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'remotes' && (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">Remotes</h3>
              <div className="flex gap-2">
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => run(() => gitService.fetch(repoPath))}><Download size={13}/>Fetch</button>
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => { if(confirmAction('Pull from the configured upstream? This may merge remote changes.')) void run(() => gitService.pull(repoPath)); }}><Download size={13}/>Pull</button>
                <button className="btn-ghost text-xs inline-flex items-center gap-1.5" onClick={() => { if(confirmAction('Push to the configured upstream?')) void run(() => gitService.push(repoPath)); }}><Upload size={13}/>Push</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <input className="glass-input text-xs w-40" placeholder="Remote name" value={newRemoteName} onChange={(e)=>setNewRemoteName(e.target.value)} />
              <input className="glass-input text-xs flex-1 min-w-[220px]" placeholder="Remote URL (https://...)" value={newRemoteUrl} onChange={(e)=>setNewRemoteUrl(e.target.value)} />
              <button className="btn-primary text-xs" disabled={!newRemoteName.trim()||!newRemoteUrl.trim()} onClick={() => run(async ()=>{ await gitService.remoteAdd(repoPath,newRemoteName.trim(),newRemoteUrl.trim()); setNewRemoteName(''); setNewRemoteUrl(''); }, 'Remote added.')}>Add remote</button>
            </div>
            <div className="space-y-2">
              {remotes.map((r) => (
                <div key={r.name} className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 px-3 py-3 text-xs">
                  <div className="flex items-center justify-between gap-3"><div className="font-medium text-ink">{r.name}</div><button className="text-red-700 hover:underline" onClick={() => { if(confirmAction(`Remove remote "${r.name}"?`)) void run(() => gitService.remoteRemove(repoPath,r.name),'Remote removed.'); }}>Remove</button></div>
                  <div className="text-ink-muted mt-1 break-all">fetch: {r.fetchUrl || '—'}</div>
                  <div className="text-ink-muted break-all">push: {r.pushUrl || '—'}</div>
                </div>
              ))}
              {remotes.length === 0 && <div className="text-xs text-ink-muted">No remotes configured.</div>}
            </div>
            <div className="pt-2 border-t border-sky/10 space-y-2">
              <div className="flex items-center gap-2"><Tag size={14} className="text-sky-deep" /><span className="text-xs font-medium text-ink">Tags</span></div>
              <div className="flex flex-wrap gap-2">
                <input className="glass-input text-xs w-48" placeholder="New tag name" value={newTag} onChange={(e)=>setNewTag(e.target.value)} />
                <button className="btn-primary text-xs" disabled={!newTag.trim()} onClick={() => run(async ()=>{ await gitService.tagCreate(repoPath,newTag.trim()); setNewTag(''); }, 'Tag created.')}>Create tag</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => <span key={t} className="inline-flex items-center gap-2 text-[11px] px-2 py-1 rounded-full bg-white/70 border border-sky/15 text-ink-secondary">{t}<button className="text-red-700 hover:underline" onClick={() => { if(confirmAction(`Delete local tag "${t}"?`)) void run(() => gitService.tagDelete(repoPath,t),'Tag deleted.'); }}>x</button></span>)}
                {tags.length === 0 && <span className="text-xs text-ink-muted">No tags.</span>}
              </div>
            </div>
          </div>
        )}

        {tab === 'stash' && (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-ink">Stash</h3>
              <div className="flex gap-2">
                <input className="glass-input text-xs w-56" placeholder="Stash message (optional)..." value={stashMsg} onChange={(e)=>setStashMsg(e.target.value)} />
                <button className="btn-primary text-xs inline-flex items-center gap-1.5" onClick={() => run(async () => { const r = await gitService.stashSave(repoPath, stashMsg || undefined); setStashMsg(''); return r; })}><Archive size={13}/>Save stash</button>
              </div>
            </div>
            <div className="space-y-2">
              {stashes.map((s) => (
                <div key={s.index} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 px-3 py-2 text-xs">
                  <div className="min-w-0"><div className="text-ink font-medium">{s.index}</div><div className="text-ink-muted truncate">{s.message}</div></div>
                  <div className="flex gap-2 shrink-0">
                    <button className="btn-ghost text-xs" onClick={() => run(() => gitService.stashApply(repoPath, s.index), `Applied ${s.index}.`)}>Apply</button>
                    <button className="btn-ghost text-xs" onClick={() => { if(confirmAction(`Pop ${s.index}? This applies and removes it from stash.`)) void run(() => gitService.stashPop(repoPath, s.index)); }}>Pop</button>
                  </div>
                </div>
              ))}
              {stashes.length === 0 && <div className="text-xs text-ink-muted">No stashes.</div>}
            </div>
          </div>
        )}

        {tab === 'diagnostics' && (
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2"><Info size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">Diagnostics</h3></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">Git version</div><div className="mt-1 text-ink">{diag?.gitVersion || 'Not detected'}</div></div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">Repository</div><div className="mt-1 text-ink">{diag?.isRepo ? 'Valid Git repository' : 'Not a Git repository'}</div></div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">user.name</div><div className="mt-1 text-ink">{diag?.userName || 'Not set'}</div></div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">user.email</div><div className="mt-1 text-ink">{diag?.userEmail || 'Not set'}</div></div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">init.defaultBranch</div><div className="mt-1 text-ink">{diag?.defaultBranch || 'Not set'}</div></div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-sky/10 p-3"><div className="text-ink-muted">Upstream</div><div className="mt-1 text-ink">{status?.upstream || 'No upstream configured'}</div></div>
            </div>
            <div className="text-[11px] text-ink-muted">Credentials are managed by your configured Git credential helper. Byte Station does not store tokens/passwords.</div>
          </div>
        )}
      </div>
    </div>
  );
}


