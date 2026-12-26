import { useEffect, useMemo, useState } from 'react';
import { Cpu, MemoryStick, Clock, Monitor, RefreshCw, HardDrive, Network, Activity, Thermometer, Battery, Wrench, Pause, Play, Search } from 'lucide-react';
import { systemService, type SystemSnapshot, type ProcessInfo, type SystemDetails } from '@/services/systemService';
import { isTauri } from '@/services/tauri';

function fmtBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const gb = bytes / (1024 ** 3);
  if (gb >= 1) return `${gb.toFixed(1)} GB`;
  const mb = bytes / (1024 ** 2);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${kb.toFixed(0)} KB`;
}
function fmtRate(bytesPerSec: number): string {
  if (bytesPerSec >= 1024 ** 2) return `${(bytesPerSec / 1024 ** 2).toFixed(2)} MB/s`;
  if (bytesPerSec >= 1024) return `${(bytesPerSec / 1024).toFixed(1)} KB/s`;
  return `${bytesPerSec.toFixed(0)} B/s`;
}
function fmtUptime(sec: number): string {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d > 0 ? `${d}d ${h}h ${m}m` : `${h}h ${m}m`;
}
function pct(used: number, total: number) { return total > 0 ? (used / total) * 100 : 0; }
function statusFor(v: number) {
  if (v >= 90) return { label: 'Critical', cls: 'text-red-700 bg-red-50 border-red-200' };
  if (v >= 75) return { label: 'High', cls: 'text-amber-700 bg-amber-50 border-amber-200' };
  if (v >= 50) return { label: 'Elevated', cls: 'text-sky-700 bg-sky-50 border-sky-200' };
  return { label: 'Normal', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
}

function MiniBars({ values, max = 100, color = 'from-sky-electric to-lavender-primary' }: { values: number[]; max?: number; color?: string }) {
  return (
    <div className="flex items-end gap-1 h-24">
      {values.map((v, i) => (
        <div key={i} className="flex-1 bg-sky-mist rounded-sm overflow-hidden flex items-end" title={`${v.toFixed(1)}%`}>
          <div className={`w-full bg-gradient-to-t ${color} rounded-sm`} style={{ height: `${Math.max(2, Math.min(100, (v / max) * 100))}%` }} />
        </div>
      ))}
    </div>
  );
}

function Sparkline({ points, color = '#6599F5' }: { points: number[]; color?: string }) {
  const w = 320; const h = 72; const max = 100;
  const pts = points.length ? points : [0];
  const step = w / Math.max(pts.length - 1, 1);
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${(h - (Math.min(max, Math.max(0, p)) / max) * h).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20">
      <defs>
        <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${w} ${h} L 0 ${h} Z`} fill="url(#g1)" />
      <path d={d} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function SystemModule() {
  const [snap, setSnap] = useState<SystemSnapshot | null>(null);
  const [details, setDetails] = useState<SystemDetails | null>(null);
  const [procs, setProcs] = useState<ProcessInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tab, setTab] = useState<'overview' | 'cpu' | 'memory' | 'storage' | 'network' | 'processes' | 'details'>('overview');
  const [cpuHistory, setCpuHistory] = useState<number[]>([]);
  const [memHistory, setMemHistory] = useState<number[]>([]);
  const [netHistory, setNetHistory] = useState<number[]>([]);
  const [procQuery, setProcQuery] = useState('');
  const [procSort, setProcSort] = useState<'cpu' | 'memory' | 'name'>('cpu');

  const load = async () => {
    setLoading(true);
    try {
      const [s, p] = await Promise.all([systemService.snapshot(), systemService.processes(30)]);
      setSnap(s); setProcs(p); setError(null);
      setCpuHistory((h) => [...h.slice(-59), s.cpu.usage]);
      setMemHistory((h) => [...h.slice(-59), pct(s.memory.used, s.memory.total)]);
      const netTotal = s.networks.reduce((a, n) => a + n.receivedPerSec + n.transmittedPerSec, 0);
      setNetHistory((h) => [...h.slice(-59), netTotal / 1024]); // KB/s
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (!isTauri()) { setError('System metrics require the Byte Station desktop backend.'); return; }
    void load();
    systemService.details().then(setDetails).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isTauri() || paused) return;
    const id = window.setInterval(() => { void load(); }, 2000);
    return () => window.clearInterval(id);
  }, [paused]);

  const memPct = snap ? pct(snap.memory.used, snap.memory.total) : 0;
  const swapPct = snap ? pct(snap.memory.swapUsed, snap.memory.swapTotal) : 0;
  const topCpu = [...procs].sort((a,b)=>b.cpuUsage-a.cpuUsage).slice(0,5);
  const topMem = [...procs].sort((a,b)=>b.memory-a.memory).slice(0,5);
  const filteredProcs = useMemo(() => {
    const q = procQuery.toLowerCase();
    return [...procs]
      .filter((p) => !q || p.name.toLowerCase().includes(q) || String(p.pid).includes(q))
      .sort((a,b) => procSort === 'name' ? a.name.localeCompare(b.name) : procSort === 'memory' ? b.memory - a.memory : b.cpuUsage - a.cpuUsage);
  }, [procs, procQuery, procSort]);

  const insights = useMemo(() => {
    if (!snap) return [] as string[];
    const out: string[] = [];
    if (snap.cpu.usage >= 80) out.push(`CPU usage is high (${snap.cpu.usage.toFixed(0)}%). Top process: ${topCpu[0]?.name ?? 'n/a'}.`);
    if (memPct >= 85) out.push(`Memory usage is elevated (${memPct.toFixed(0)}%). Top memory process: ${topMem[0]?.name ?? 'n/a'}.`);
    snap.disks.forEach((d) => { const p = pct(d.total - d.available, d.total); if (p >= 90) out.push(`${d.mountPoint || d.name} is low on space (${p.toFixed(0)}% used).`); });
    if (out.length === 0) out.push('No critical resource pressure detected from current samples.');
    return out;
  }, [snap, memPct, topCpu, topMem]);

  const tabs = [
    ['overview','Overview'],['cpu','CPU'],['memory','Memory'],['storage','Storage'],['network','Network'],['processes','Processes'],['details','System Info']
  ] as const;

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-7xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-ink">System</h2>
            <p className="mt-2 text-sm text-ink-secondary">Live PC monitoring from the Rust backend. Real metrics only; unavailable sensors are marked clearly.</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => setPaused((p)=>!p)}>{paused ? <Play size={14}/> : <Pause size={14}/>}{paused ? 'Resume' : 'Pause'}</button>
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => { const report = { snapshot: snap, details, processes: procs, exportedAt: new Date().toISOString() }; navigator.clipboard?.writeText(JSON.stringify(report, null, 2)); setNotice('System report copied to clipboard (JSON).'); }} disabled={!snap}>Copy report</button>
            <button className="btn-ghost text-xs inline-flex items-center gap-2" onClick={() => void load()} disabled={loading}><RefreshCw size={14} /> Refresh</button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)} className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${tab===id ? 'bg-white/85 border-sky/30 text-sky-deep shadow-sm' : 'bg-white/40 border-white/70 text-ink-secondary hover:bg-white/70'}`}>{label}</button>
          ))}
        </div>

        {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">{notice}</div>}

        {snap && (tab === 'overview' || tab === 'cpu') && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-ink-muted text-xs font-medium uppercase tracking-wider"><Cpu size={14} className="text-sky-electric" />CPU</div><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusFor(snap.cpu.usage).cls}`}>{statusFor(snap.cpu.usage).label}</span></div>
              <div className="mt-3 text-2xl font-semibold text-ink">{snap.cpu.usage.toFixed(0)}%</div>
              <div className="mt-1 text-xs text-ink-muted truncate" title={snap.cpu.name}>{snap.cpu.name}</div>
              <div className="mt-3 h-2 rounded-full bg-sky-mist overflow-hidden"><div className="h-full bg-gradient-to-r from-sky-electric to-lavender-primary" style={{ width: `${Math.min(snap.cpu.usage,100)}%` }} /></div>
              <div className="mt-2 text-[11px] text-ink-muted">{snap.cpu.coresPhysical} physical / {snap.cpu.coresLogical} logical {snap.cpu.frequencyMhz ? `· ${snap.cpu.frequencyMhz} MHz` : ''}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between"><div className="flex items-center gap-2 text-ink-muted text-xs font-medium uppercase tracking-wider"><MemoryStick size={14} className="text-lavender-primary" />Memory</div><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusFor(memPct).cls}`}>{statusFor(memPct).label}</span></div>
              <div className="mt-3 text-2xl font-semibold text-ink">{memPct.toFixed(0)}%</div>
              <div className="mt-1 text-xs text-ink-muted">{fmtBytes(snap.memory.used)} / {fmtBytes(snap.memory.total)}</div>
              <div className="mt-3 h-2 rounded-full bg-sky-mist overflow-hidden"><div className="h-full bg-gradient-to-r from-lavender-primary to-sky-electric" style={{ width: `${Math.min(memPct,100)}%` }} /></div>
              <div className="mt-2 text-[11px] text-ink-muted">Swap {fmtBytes(snap.memory.swapUsed)} / {fmtBytes(snap.memory.swapTotal || 0)}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-2 text-ink-muted text-xs font-medium uppercase tracking-wider"><Clock size={14} className="text-sky-deep" />Uptime</div>
              <div className="mt-3 text-2xl font-semibold text-ink">{fmtUptime(snap.uptimeSeconds)}</div>
              <div className="mt-1 text-xs text-ink-muted">Boot: {new Date(snap.bootTime * 1000).toLocaleString()}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="flex items-center gap-2 text-ink-muted text-xs font-medium uppercase tracking-wider"><Monitor size={14} className="text-sky-deep" />Host</div>
              <div className="mt-3 text-lg font-semibold text-ink truncate" title={snap.hostname}>{snap.hostname}</div>
              <div className="mt-1 text-xs text-ink-muted truncate" title={snap.osVersion}>{snap.osName} · {snap.osVersion}</div>
              <div className="mt-2 text-[11px] text-ink-muted">Arch: {snap.arch}</div>
            </div>
          </div>
        )}

        {snap && tab === 'overview' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-4">
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold text-ink">CPU history (live samples)</h3><span className="text-[11px] text-ink-muted">{cpuHistory.length} samples</span></div>
              <Sparkline points={cpuHistory} />
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-ink-muted mb-2">Memory history</div>
                  <Sparkline points={memHistory} color="#8B7CFF" />
                </div>
                <div>
                  <div className="text-xs text-ink-muted mb-2">Network activity (KB/s)</div>
                  <Sparkline points={netHistory} color="#3FA7FF" />
                </div>
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-ink mb-3">Insights (rule-based)</h3>
              <div className="space-y-2">
                {insights.map((ins, i) => <div key={i} className="rounded-xl bg-white/55 border border-sky/10 px-3 py-2 text-xs text-ink-secondary">{ins}</div>)}
              </div>
              <div className="mt-4 text-[11px] text-ink-muted">Insights are based on current sampled metrics. No automatic actions are taken.</div>
            </div>
          </div>
        )}

        {snap && tab === 'cpu' && (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">CPU details</h3><span className="text-xs text-ink-muted">{snap.cpu.name}</span></div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Usage</div><div className="mt-1 font-medium text-ink">{snap.cpu.usage.toFixed(1)}%</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Physical cores</div><div className="mt-1 font-medium text-ink">{snap.cpu.coresPhysical}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Logical cores</div><div className="mt-1 font-medium text-ink">{snap.cpu.coresLogical}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Max frequency</div><div className="mt-1 font-medium text-ink">{snap.cpu.frequencyMhz ? `${snap.cpu.frequencyMhz} MHz` : 'Unavailable'}</div></div>
            </div>
            <div>
              <div className="text-xs text-ink-muted mb-2">Per-core utilization</div>
              {snap.cpu.perCore.length ? <MiniBars values={snap.cpu.perCore} /> : <div className="text-xs text-ink-muted">Per-core data unavailable.</div>}
            </div>
            <div>
              <div className="text-xs text-ink-muted mb-2">Usage history</div>
              <Sparkline points={cpuHistory} />
            </div>
          </div>
        )}

        {snap && (tab === 'overview' || tab === 'memory') && (
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-ink">Memory</h3>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Total</div><div className="mt-1 font-medium text-ink">{fmtBytes(snap.memory.total)}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Used</div><div className="mt-1 font-medium text-ink">{fmtBytes(snap.memory.used)}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Available</div><div className="mt-1 font-medium text-ink">{fmtBytes(snap.memory.available)}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Swap used</div><div className="mt-1 font-medium text-ink">{fmtBytes(snap.memory.swapUsed)}</div></div>
              <div className="rounded-xl bg-white/55 border border-sky/10 p-3"><div className="text-xs text-ink-muted">Swap total</div><div className="mt-1 font-medium text-ink">{fmtBytes(snap.memory.swapTotal)}</div></div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="text-xs text-ink-muted">Physical memory ({memPct.toFixed(1)}%)</div>
              <div className="h-2 rounded-full bg-sky-mist overflow-hidden"><div className="h-full bg-gradient-to-r from-lavender-primary to-sky-electric" style={{ width: `${Math.min(memPct,100)}%` }} /></div>
              <div className="text-xs text-ink-muted mt-2">Swap / page file ({swapPct.toFixed(1)}%)</div>
              <div className="h-2 rounded-full bg-sky-mist overflow-hidden"><div className="h-full bg-gradient-to-r from-sky-electric to-lavender-primary" style={{ width: `${Math.min(swapPct,100)}%` }} /></div>
            </div>
          </div>
        )}

        {snap && (tab === 'overview' || tab === 'storage') && (
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3"><HardDrive size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">Storage</h3></div>
            <div className="space-y-3">
              {snap.disks.map((d) => {
                const used = d.total - d.available;
                const p = pct(used, d.total);
                return (
                  <div key={d.mountPoint + d.name} className="rounded-xl bg-white/55 border border-sky/10 p-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-ink truncate">{d.mountPoint || d.name} <span className="text-ink-muted font-normal">{d.name && d.mountPoint ? `(${d.name})` : ''}</span></div>
                        <div className="text-[11px] text-ink-muted">{d.fileSystem || 'Unknown FS'} · {d.kind} {d.isRemovable ? '· Removable' : ''}</div>
                      </div>
                      <div className="text-xs text-ink-secondary shrink-0">{fmtBytes(used)} / {fmtBytes(d.total)} ({p.toFixed(0)}%)</div>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-sky-mist overflow-hidden"><div className={`h-full ${p>=90?'bg-red-400':p>=75?'bg-amber-400':'bg-gradient-to-r from-sky-electric to-lavender-primary'}`} style={{ width: `${Math.min(p,100)}%` }} /></div>
                  </div>
                );
              })}
              {snap.disks.length === 0 && <div className="text-xs text-ink-muted">No disks detected.</div>}
            </div>
          </div>
        )}

        {snap && (tab === 'overview' || tab === 'network') && (
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3"><Network size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">Network interfaces</h3></div>
            <div className="space-y-2">
              {snap.networks.map((n) => (
                <div key={n.name} className="flex items-center justify-between gap-4 rounded-xl bg-white/55 border border-sky/10 px-3 py-2 text-xs">
                  <div className="min-w-0"><div className="font-medium text-ink truncate">{n.name}</div><div className="text-ink-muted">Total RX {fmtBytes(n.receivedTotal)} · TX {fmtBytes(n.transmittedTotal)}</div></div>
                  <div className="text-right shrink-0"><div className="text-sky-deep">↓ {fmtRate(n.receivedPerSec)}</div><div className="text-lavender-dark">↑ {fmtRate(n.transmittedPerSec)}</div></div>
                </div>
              ))}
              {snap.networks.length === 0 && <div className="text-xs text-ink-muted">No network interfaces detected.</div>}
            </div>
          </div>
        )}

        {tab === 'processes' && (
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2"><Activity size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">Processes (top sample)</h3></div>
              <div className="flex items-center gap-2">
                <div className="relative"><Search size={13} className="absolute left-2 top-1/2 -translate-y-1/2 text-ink-muted" /><input className="glass-input pl-7 py-1.5 text-xs w-52" placeholder="Filter..." value={procQuery} onChange={(e)=>setProcQuery(e.target.value)} /></div>
                <select className="glass-input py-1.5 text-xs w-32" value={procSort} onChange={(e)=>setProcSort(e.target.value as any)}><option value="cpu">Sort: CPU</option><option value="memory">Sort: Memory</option><option value="name">Sort: Name</option></select>
              </div>
            </div>
            <div className="overflow-auto max-h-[50vh]">
              <table className="w-full text-xs">
                <thead className="text-ink-muted sticky top-0 bg-white/70"><tr><th className="text-left py-2 pr-3">Name</th><th className="text-right py-2 pr-3">PID</th><th className="text-right py-2 pr-3">CPU</th><th className="text-right py-2 pr-3">Memory</th><th className="text-left py-2 pr-3">Status</th><th className="text-right py-2">Action</th></tr></thead>
                <tbody>
                  {filteredProcs.map((p) => (
                    <tr key={p.pid} className="border-t border-sky/10">
                      <td className="py-2 pr-3 text-ink truncate max-w-[280px]" title={p.exe || p.name}>{p.name}</td>
                      <td className="py-2 pr-3 text-right font-mono text-ink-muted">{p.pid}</td>
                      <td className="py-2 pr-3 text-right text-ink">{p.cpuUsage.toFixed(1)}%</td>
                      <td className="py-2 pr-3 text-right text-ink">{fmtBytes(p.memory)}</td>
                      <td className="py-2 pr-3 text-ink-muted">{p.status}</td>
                      <td className="py-2 text-right"><button className="text-[11px] text-red-700 hover:underline" onClick={() => { if (window.confirm(`End process "${p.name}" (PID ${p.pid})? This may cause data loss in that app.`)) void systemService.killProcess(p.pid).then(load).catch((e)=>setError(String(e))); }}>End</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredProcs.length === 0 && <div className="text-xs text-ink-muted py-4">No processes.</div>}
            </div>
            <div className="mt-3 text-[11px] text-ink-muted">Showing top sampled processes. Termination controls are intentionally not automated; use Task Manager for critical actions.</div>
          </div>
        )}

        {tab === 'details' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <div className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2"><Monitor size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">System information</h3></div>
              {snap && (
                <div className="text-sm space-y-2">
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">OS</span><span className="text-ink text-right">{snap.osName} ({snap.osVersion})</span></div>
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">Architecture</span><span className="text-ink">{snap.arch}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">Hostname</span><span className="text-ink">{snap.hostname}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">Boot time</span><span className="text-ink">{new Date(snap.bootTime * 1000).toLocaleString()}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">CPU</span><span className="text-ink text-right">{snap.cpu.name}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-ink-muted">Total memory</span><span className="text-ink">{fmtBytes(snap.memory.total)}</span></div>
                </div>
              )}
              <div className="pt-2 border-t border-sky/10">
                <div className="flex items-center gap-2 mb-2"><Wrench size={14} className="text-sky-deep" /><span className="text-xs font-medium text-ink">Detected dev tools</span></div>
                <div className="space-y-1.5">
                  {(details?.devTools ?? []).map((t) => (
                    <div key={t.name} className="flex items-center justify-between text-xs rounded-lg bg-white/55 border border-sky/10 px-3 py-2">
                      <span className="text-ink">{t.name}</span>
                      <span className={t.available ? 'text-emerald-700' : 'text-ink-muted'}>{t.available ? (t.version || 'Available') : 'Not found'}</span>
                    </div>
                  ))}
                  {!details && <div className="text-xs text-ink-muted">Loading details...</div>}
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2"><Battery size={16} className="text-sky-electric" /><h3 className="text-sm font-semibold text-ink">GPU / Battery / Sensors</h3></div>
              <div>
                <div className="text-xs font-medium text-ink mb-2">GPUs</div>
                <div className="space-y-2">
                  {(details?.gpus ?? []).map((g, i) => (
                    <div key={i} className="rounded-xl bg-white/55 border border-sky/10 px-3 py-2 text-xs">
                      <div className="text-ink font-medium">{g.name}</div>
                      <div className="text-ink-muted mt-1">Driver: {g.driverVersion || 'Unavailable'} {g.adapterRam ? `· Adapter RAM: ${fmtBytes(g.adapterRam)}` : ''}</div>
                    </div>
                  ))}
                  {details && details.gpus.length === 0 && <div className="text-xs text-ink-muted">No GPU info available.</div>}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-ink mb-2">Battery</div>
                <div className="rounded-xl bg-white/55 border border-sky/10 px-3 py-2 text-xs text-ink-secondary">
                  {details?.battery.present ? (
                    <div>{details.battery.estimatedChargePercent ?? 'Unknown'}% · {details.battery.status || 'Unknown status'}</div>
                  ) : <div>No battery detected / not applicable.</div>}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2"><Thermometer size={14} className="text-sky-deep" /><span className="text-xs font-medium text-ink">Temperature sensors</span></div>
                <div className="space-y-1.5 max-h-40 overflow-auto">
                  {(snap?.temps ?? []).map((t, i) => (
                    <div key={i} className="flex items-center justify-between text-xs rounded-lg bg-white/55 border border-sky/10 px-3 py-2">
                      <span className="text-ink-muted truncate mr-3">{t.label}</span>
                      <span className="text-ink">{t.temperatureC != null ? `${t.temperatureC.toFixed(1)} °C` : 'Unavailable'}</span>
                    </div>
                  ))}
                  {snap && snap.temps.length === 0 && <div className="text-xs text-ink-muted">No temperature sensors exposed by the current hardware/API.</div>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



