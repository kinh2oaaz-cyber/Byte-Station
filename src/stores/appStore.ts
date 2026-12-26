import { create } from 'zustand';
import type { AppSettings, ModuleId, WorkspaceRoot } from '@/types';

interface AppState {
  activeModule: ModuleId;
  commandPaletteOpen: boolean;
  sidebarCollapsed: boolean;
  workspaceRoots: WorkspaceRoot[];
  activeRoot: string;
  workspaceReady: boolean;
  settings: AppSettings;
  statusMessage: string | null;
  setActiveModule: (m: ModuleId) => void;
  toggleCommandPalette: (open?: boolean) => void;
  toggleSidebar: () => void;
  setActiveRoot: (path: string) => void;
  setWorkspaceRoots: (roots: WorkspaceRoot[]) => void;
  removeWorkspaceRootLocal: (path: string) => void;
  setWorkspaceReady: (ready: boolean) => void;
  addWorkspaceRoot: (root: WorkspaceRoot) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setStatus: (msg: string | null) => void;
}

const defaultSettings: AppSettings = {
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
  graphicsQuality: 'balanced',
  cloudEnabled: true,
  reducedMotion: false,
  pauseBackgroundWhenHidden: true,
  optimizeForIntegratedGpu: true,
  renderResolution: 1,
};

export const useAppStore = create<AppState>((set) => ({
  activeModule: 'home',
  commandPaletteOpen: false,
  sidebarCollapsed: false,
  workspaceRoots: [],
  activeRoot: '',
  workspaceReady: false,
  settings: defaultSettings,
  statusMessage: null,
  setActiveModule: (activeModule) => set({ activeModule }),
  toggleCommandPalette: (open) => set((s) => ({ commandPaletteOpen: open ?? !s.commandPaletteOpen })),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setActiveRoot: (activeRoot) => set({ activeRoot }),
  setWorkspaceRoots: (workspaceRoots) => set({ workspaceRoots }),
  removeWorkspaceRootLocal: (path) => set((s) => ({
    workspaceRoots: s.workspaceRoots.filter((r) => r.path.toLowerCase() !== path.toLowerCase()),
    activeRoot: s.activeRoot.toLowerCase() === path.toLowerCase() ? '' : s.activeRoot,
  })),
  setWorkspaceReady: (workspaceReady) => set({ workspaceReady }),
  addWorkspaceRoot: (root) => set((s) => ({ workspaceRoots: s.workspaceRoots.some(r => r.path.toLowerCase() === root.path.toLowerCase()) ? s.workspaceRoots : [...s.workspaceRoots, root] })),
  updateSettings: (patch) => set((s) => ({ settings: { ...defaultSettings, ...s.settings, ...patch } })),
  setStatus: (statusMessage) => set({ statusMessage }),
}));
