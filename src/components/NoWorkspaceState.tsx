import { FolderOpen } from 'lucide-react';
import { workspaceService } from '@/services/workspaceService';
import { useAppStore } from '@/stores/appStore';
import { isTauri } from '@/services/tauri';

export function NoWorkspaceState({ message }: { message?: string }) {
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const setWorkspaceRoots = useAppStore((s) => s.setWorkspaceRoots);
  const setStatus = useAppStore((s) => s.setStatus);
  const open = async () => {
    try {
      if (!isTauri()) return;
      const picked = await workspaceService.pickFolder();
      if (!picked) return;
      const root = await workspaceService.setActive(picked);
      const state = await workspaceService.getState();
      setWorkspaceRoots(state.roots);
      setActiveRoot(root.path);
    } catch (e) { setStatus(String(e)); }
  };
  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="glass-panel rounded-3xl p-8 text-center max-w-md">
        <div className="mx-auto mb-4 h-12 w-12 rounded-2xl bg-white/35 border border-white/50 flex items-center justify-center"><FolderOpen className="text-sky-deep" size={20} /></div>
        <h3 className="text-lg font-semibold text-ink">No workspace selected</h3>
        <p className="text-sm text-ink-muted mt-2">{message || 'Open a folder to use this module.'}</p>
        <button className="btn-primary mt-5 mx-auto" onClick={() => void open()}><FolderOpen size={15}/>Open Folder</button>
      </div>
    </div>
  );
}
