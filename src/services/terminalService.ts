import { tauriInvoke } from './tauri';
import { listen } from '@tauri-apps/api/event';

export interface ShellInfo { id: string; name: string; path: string; available: boolean; }

export const terminalService = {
  create: (shell: string, cwd: string) => tauriInvoke<string>('terminal_create', { shell, cwd }),
  write: (id: string, data: string) => tauriInvoke<void>('terminal_write', { id, data }),
  resize: (id: string, cols: number, rows: number) => tauriInvoke<void>('terminal_resize', { id, cols, rows }),
  kill: (id: string) => tauriInvoke<void>('terminal_kill', { id }),
  shells: () => tauriInvoke<ShellInfo[]>('terminal_shells'),
  onOutput: (id: string, cb: (data: string) => void) => listen<string>(`terminal-output-${id}`, (e) => cb(e.payload)),
  onExit: (id: string, cb: () => void) => listen<string>(`terminal-exit-${id}`, () => cb()),
};
