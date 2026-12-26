export type ModuleId = 'home' | 'files' | 'search' | 'projects' | 'editor' | 'terminal' | 'git' | 'system' | 'settings';

export interface WorkspaceRoot {
  id: string;
  name: string;
  path: string;
  isDefault: boolean;
  exists: boolean;
}

export interface FileEntry {
  name: string;
  path: string;
  isDir: boolean;
  isHidden: boolean;
  isSymlink: boolean;
  size: number;
  modified: number | null;
  created: number | null;
  extension: string;
}

export interface DiskInfo {
  name: string;
  mountPoint: string;
  totalBytes: number;
  availableBytes: number;
  fileSystem: string;
  isRemovable: boolean;
}

export interface ProjectInfo {
  name: string;
  path: string;
  kind: string;
  markers: string[];
  lastOpened: number | null;
  gitBranch: string | null;
  pinned: boolean;
}

export interface SearchResult {
  name: string;
  path: string;
  isDir: boolean;
  extension: string;
  score?: number;
}

export interface GitStatus {
  repoPath: string;
  branch: string;
  upstream?: string | null;
  ahead: number;
  behind: number;
  staged: GitFileChange[];
  unstaged: GitFileChange[];
  untracked: string[];
  clean: boolean;
  mergeInProgress: boolean;
  rebaseInProgress: boolean;
}

export interface GitFileChange {
  path: string;
  status: string;
  staged: boolean;
}

export interface GitCommit {
  hash: string;
  shortHash: string;
  author: string;
  email: string;
  date: string;
  message: string;
  refs: string;
}

export interface GitBranchInfo {
  name: string;
  current: boolean;
  remote: boolean;
  upstream?: string | null;
  lastCommit?: string | null;
}

export interface GitRemoteInfo {
  name: string;
  fetchUrl: string;
  pushUrl: string;
}

export interface GitStashEntry {
  index: string;
  message: string;
}

export interface GitDiagnosticsInfo {
  gitVersion?: string | null;
  userName?: string | null;
  userEmail?: string | null;
  defaultBranch?: string | null;
  isRepo: boolean;
}

export interface SystemSnapshot {
  cpuUsage: number;
  cpuName: string;
  memoryTotal: number;
  memoryUsed: number;
  memoryAvailable: number;
  disks: DiskInfo[];
  processes: ProcessInfo[];
  uptimeSeconds: number;
  hostname: string;
  osVersion: string;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpuUsage: number;
  memoryBytes: number;
}

export interface TerminalSession {
  id: string;
  name: string;
  shell: string;
  cwd: string;
}

export interface ShellInfo {
  id: string;
  name: string;
  path: string;
  available: boolean;
}

export interface EditorTab {
  id: string;
  path: string;
  name: string;
  content: string;
  savedContent: string;
  language: string;
  dirty: boolean;
}

export type GraphicsQuality = 'performance' | 'balanced' | 'high';

export interface AppSettings {
  defaultRoot: string;
  animationQuality: 'full' | 'reduced' | 'static' | 'off';
  themeMode: 'cloud-glass' | 'cloud-glass-dark';
  editorFontSize: number;
  editorWordWrap: boolean;
  editorMinimap: boolean;
  terminalFontSize: number;
  terminalShell: string;
  showHiddenFiles: boolean;
  searchExclusions: string[];
  // Performance
  graphicsQuality: GraphicsQuality;
  cloudEnabled: boolean;
  reducedMotion: boolean;
  pauseBackgroundWhenHidden: boolean;
  optimizeForIntegratedGpu: boolean;
  renderResolution: number; // 0.75, 1, 1.25, 1.5
}

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: string;
  action: () => void;
  keywords?: string[];
}




