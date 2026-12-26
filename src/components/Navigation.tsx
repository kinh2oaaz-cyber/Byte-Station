import { motion } from 'motion/react';
import {
  Home, FolderTree, Search, Boxes, Code2, TerminalSquare, GitBranch, Activity, Settings,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useAppStore } from '@/stores/appStore';
import type { ModuleId } from '@/types';
import { durations, easeOut } from '@/app/motion';

const items: { id: ModuleId; label: string; icon: typeof Home; shortcut: string }[] = [
  { id: 'home', label: 'Home', icon: Home, shortcut: 'Ctrl+1' },
  { id: 'files', label: 'Files', icon: FolderTree, shortcut: 'Ctrl+2' },
  { id: 'search', label: 'Search', icon: Search, shortcut: 'Ctrl+3' },
  { id: 'projects', label: 'Projects', icon: Boxes, shortcut: 'Ctrl+4' },
  { id: 'editor', label: 'Editor', icon: Code2, shortcut: 'Ctrl+5' },
  { id: 'terminal', label: 'Terminal', icon: TerminalSquare, shortcut: 'Ctrl+6' },
  { id: 'git', label: 'Git', icon: GitBranch, shortcut: 'Ctrl+7' },
  { id: 'system', label: 'System', icon: Activity, shortcut: 'Ctrl+8' },
  { id: 'settings', label: 'Settings', icon: Settings, shortcut: 'Ctrl+,' },
];

export function Navigation({ collapsed }: { collapsed: boolean }) {
  const active = useAppStore((s) => s.activeModule);
  const setActive = useAppStore((s) => s.setActiveModule);
  const toggleSidebar = useAppStore((s) => s.toggleSidebar);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 220 }}
      transition={{ duration: durations.base, ease: easeOut }}
      className="glass-panel flex h-full flex-col rounded-glass overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/50">
        {!collapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-w-0">
            <div className="text-[11px] font-semibold tracking-[0.22em] text-sky-electric uppercase">Byte Station</div>
            <div className="text-xs text-ink-muted mt-0.5">Cloud Glass</div>
          </motion.div>
        )}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={toggleSidebar}
          className="ml-auto rounded-lg p-2 text-ink-secondary hover:bg-white/60 hover:text-ink transition-colors"
          title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </motion.button>
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {items.map(({ id, label, icon: Icon, shortcut }) => {
          const isActive = active === id;
          return (
            <motion.button
              key={id}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActive(id)}
              title={`${label} (${shortcut})`}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 ${
                isActive
                  ? 'bg-white/80 text-sky-deep shadow-sm border border-sky/30'
                  : 'text-ink-secondary hover:bg-white/55 hover:text-ink border border-transparent'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-sky-electric' : 'text-ink-muted group-hover:text-sky-electric'} />
              {!collapsed && <span className="font-medium">{label}</span>}
              {!collapsed && isActive && <motion.span layoutId="nav-active-dot" className="ml-auto h-1.5 w-1.5 rounded-full bg-lavender-primary" />}
            </motion.button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/50">
        <div className={`rounded-xl bg-gradient-to-br from-sky-mist to-lavender-mist border border-white/70 ${collapsed ? 'p-2' : 'px-3 py-3'}`}>
          {!collapsed ? (
            <>
              <div className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider">Workspace</div>
              <div className="mt-1 text-xs text-ink-muted truncate" title="C:\work station">C:\work station</div>
            </>
          ) : (
            <div className="text-center text-[10px] font-semibold text-sky-deep">WS</div>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
