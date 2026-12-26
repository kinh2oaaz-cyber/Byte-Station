import { Home, FolderTree, Search, Boxes, Code2, TerminalSquare, GitBranch, Activity, Settings } from 'lucide-react';
import MacOSDock, { type DockApp } from '@/components/ui/mac-os-dock';
import { useAppStore } from '@/stores/appStore';
import type { ModuleId } from '@/types';

const items: { id: ModuleId; name: string; icon: JSX.Element }[] = [
  { id: 'home', name: 'Home', icon: <Home size={22} /> },
  { id: 'files', name: 'Files', icon: <FolderTree size={22} /> },
  { id: 'search', name: 'Search', icon: <Search size={22} /> },
  { id: 'projects', name: 'Projects', icon: <Boxes size={22} /> },
  { id: 'editor', name: 'Editor', icon: <Code2 size={22} /> },
  { id: 'terminal', name: 'Terminal', icon: <TerminalSquare size={22} /> },
  { id: 'git', name: 'Git', icon: <GitBranch size={22} /> },
  { id: 'system', name: 'System', icon: <Activity size={22} /> },
  { id: 'settings', name: 'Settings', icon: <Settings size={22} /> },
];

export function DockNavigation() {
  const active = useAppStore((s) => s.activeModule);
  const setActive = useAppStore((s) => s.setActiveModule);
  const apps: DockApp[] = items.map((i) => ({ id: i.id, name: i.name, icon: i.icon }));

  return (
    <div className="flex w-full justify-center">
      <MacOSDock apps={apps} activeApp={active} onAppClick={(id) => setActive(id as ModuleId)} />
    </div>
  );
}

