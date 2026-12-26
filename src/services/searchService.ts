import { tauriInvoke } from './tauri';
import type { SearchResult } from '@/types';

export const searchService = {
  searchNames: (root: string, query: string, limit = 200) =>
    tauriInvoke<SearchResult[]>('search_names', { root, query, limit }),
};
