import { create } from 'zustand';
import type { EditorTab } from '@/types';

interface EditorState {
  tabs: EditorTab[];
  activeTabId: string | null;
  openTab: (tab: Omit<EditorTab, 'id' | 'dirty' | 'savedContent'> & { savedContent?: string }) => void;
  closeTab: (id: string) => void;
  setActive: (id: string) => void;
  updateContent: (id: string, content: string) => void;
  markSaved: (id: string, content: string) => void;
}

function makeId() { return Math.random().toString(36).slice(2, 10); }

export const useEditorStore = create<EditorState>((set, get) => ({
  tabs: [],
  activeTabId: null,
  openTab: (tab) => {
    const existing = get().tabs.find((t) => t.path === tab.path);
    if (existing) { set({ activeTabId: existing.id }); return; }
    const id = makeId();
    const newTab: EditorTab = { id, dirty: false, savedContent: tab.savedContent ?? tab.content, ...tab };
    set((s) => ({ tabs: [...s.tabs, newTab], activeTabId: id }));
  },
  closeTab: (id) => set((s) => {
    const tabs = s.tabs.filter((t) => t.id !== id);
    const activeTabId = s.activeTabId === id ? (tabs[tabs.length - 1]?.id ?? null) : s.activeTabId;
    return { tabs, activeTabId };
  }),
  setActive: (id) => set({ activeTabId: id }),
  updateContent: (id, content) => set((s) => ({
    tabs: s.tabs.map((t) => t.id === id ? { ...t, content, dirty: content !== t.savedContent } : t),
  })),
  markSaved: (id, content) => set((s) => ({
    tabs: s.tabs.map((t) => t.id === id ? { ...t, content, savedContent: content, dirty: false } : t),
  })),
}));
