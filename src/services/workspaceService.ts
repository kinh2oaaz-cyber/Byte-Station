import { tauriInvoke } from './tauri';
import { open } from '@tauri-apps/plugin-dialog';
import type { WorkspaceRoot } from '@/types';

export interface WorkspaceState {
  roots: WorkspaceRoot[];
  activeRoot: string | null;
  lastPickerPath: string | null;
}

export const workspaceService = {
  getState: () => tauriInvoke<WorkspaceState>('ws_get_state'),
  getRoots: () => tauriInvoke<WorkspaceRoot[]>('ws_get_roots'),
  pickFolder: async (): Promise<string | null> => {
    const selected = await open({ directory: true, multiple: false, title: 'Select Workspace Folder' });
    if (!selected) return null;
    return typeof selected === 'string' ? selected : null;
  },
  addRoot: (path: string) => tauriInvoke<WorkspaceRoot>('ws_add_root', { path }),
  setActive: (path: string) => tauriInvoke<WorkspaceRoot>('ws_set_active', { path }),
  removeRoot: (path: string) => tauriInvoke<void>('ws_remove_root', { path }),
};
