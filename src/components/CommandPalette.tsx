import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, CornerDownLeft } from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import type { ModuleId } from '@/types';
import { durations, easeOut } from '@/app/motion';

interface PaletteAction {
  id: string;
  label: string;
  category: string;
  keywords: string;
  run: () => void;
}

export function CommandPalette() {
  const open = useAppStore((s) => s.commandPaletteOpen);
  const toggle = useAppStore((s) => s.toggleCommandPalette);
  const setModule = useAppStore((s) => s.setActiveModule);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const go = (m: ModuleId) => () => { setModule(m); toggle(false); };
    return [
      { id: 'home', label: 'Go to Home', category: 'Navigate', keywords: 'home dashboard workspace', run: go('home') },
      { id: 'files', label: 'Open Files', category: 'Navigate', keywords: 'files explorer browse folders', run: go('files') },
      { id: 'search', label: 'Open Search', category: 'Navigate', keywords: 'search find', run: go('search') },
      { id: 'projects', label: 'Open Projects', category: 'Navigate', keywords: 'projects repos', run: go('projects') },
      { id: 'editor', label: 'Open Editor', category: 'Navigate', keywords: 'editor code monaco', run: go('editor') },
      { id: 'terminal', label: 'Open Terminal', category: 'Navigate', keywords: 'terminal shell powershell cmd', run: go('terminal') },
      { id: 'git', label: 'Open Git', category: 'Navigate', keywords: 'git source control', run: go('git') },
      { id: 'system', label: 'Open System Monitor', category: 'Navigate', keywords: 'system cpu memory disk', run: go('system') },
      { id: 'settings', label: 'Open Settings', category: 'Navigate', keywords: 'settings preferences config', run: go('settings') },
    ];
  }, [setModule, toggle]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => (a.label + ' ' + a.category + ' ' + a.keywords).toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => { if (open) { setQuery(''); setIndex(0); setTimeout(() => inputRef.current?.focus(), 10); } }, [open]);
  useEffect(() => { setIndex(0); }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); toggle(false); }
      if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0))); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
      if (e.key === 'Enter') {
        e.preventDefault();
        const item = filtered[index];
        if (item) item.run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, index, toggle]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh]" onMouseDown={() => toggle(false)}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: durations.fast }}
            className="absolute inset-0 bg-[#202B40]/10 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: durations.base, ease: easeOut }}
            className="glass-panel relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/80 shadow-float"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-sky/20 px-4 py-3">
              <Search size={18} className="text-sky-electric" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search commands, modules, actions..."
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
              />
              <kbd className="rounded-md bg-white/70 px-2 py-1 text-[10px] text-ink-muted border border-sky/20">Esc</kbd>
            </div>
            <div className="max-h-[360px] overflow-auto p-2">
              {filtered.length === 0 && <div className="px-3 py-6 text-sm text-ink-muted text-center">No matching commands.</div>}
              {filtered.map((action, i) => (
                <button
                  key={action.id}
                  onMouseEnter={() => setIndex(i)}
                  onClick={action.run}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    i === index ? 'bg-sky-mist text-ink' : 'text-ink-secondary hover:bg-white/60'
                  }`}
                >
                  <div>
                    <div className="font-medium text-ink">{action.label}</div>
                    <div className="text-[11px] text-ink-muted">{action.category}</div>
                  </div>
                  {i === index && <CornerDownLeft size={14} className="text-sky-electric" />}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
