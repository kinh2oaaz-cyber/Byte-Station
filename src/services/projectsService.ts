import { tauriInvoke } from './tauri';
import type { ProjectInfo } from '@/types';

export const projectsService = {
  scan: (root: string, maxDepth = 4, limit = 200) =>
    tauriInvoke<ProjectInfo[]>('projects_scan', { root, maxDepth, limit }),
};
