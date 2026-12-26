import { tauriInvoke } from './tauri';
import type { FileEntry, DiskInfo } from '@/types';

export const fsService = {
  listDir: (path: string, showHidden: boolean) =>
    tauriInvoke<FileEntry[]>('fs_list_dir', { path, showHidden }),
  readTextFile: (path: string, maxBytes?: number) =>
    tauriInvoke<string>('fs_read_text_file', { path, maxBytes: maxBytes ?? 1024 * 512 }),
  writeTextFile: (path: string, content: string) =>
    tauriInvoke<void>('fs_write_text_file', { path, content }),
  createFile: (path: string) => tauriInvoke<void>('fs_create_file', { path }),
  createDir: (path: string) => tauriInvoke<void>('fs_create_dir', { path }),
  rename: (path: string, newName: string) => tauriInvoke<void>('fs_rename', { path, newName }),
  delete: (path: string) => tauriInvoke<void>('fs_delete', { path }),
  copy: (path: string, destDir: string) => tauriInvoke<void>('fs_copy', { path, destDir }),
  move: (path: string, destDir: string) => tauriInvoke<void>('fs_move', { path, destDir }),
  openInOs: (path: string) => tauriInvoke<void>('fs_open_in_os', { path }),
  getDisks: () => tauriInvoke<DiskInfo[]>('fs_get_disks'),
};
