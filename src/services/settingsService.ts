import { tauriInvoke } from './tauri';
import type { AppSettings } from '@/types';

const KEY = 'app_settings_v1';

export const settingsService = {
  get: (key: string) => tauriInvoke<string | null>('settings_get', { key }),
  set: (key: string, value: string) => tauriInvoke<void>('settings_set', { key, value }),
  async getAppSettings(): Promise<Partial<AppSettings> | null> {
    const raw = await tauriInvoke<string | null>('settings_get', { key: KEY });
    if (!raw) return null;
    try { return JSON.parse(raw) as Partial<AppSettings>; } catch { return null; }
  },
  async setAppSettings(settings: AppSettings): Promise<void> {
    await tauriInvoke<void>('settings_set', { key: KEY, value: JSON.stringify(settings) });
  },
};
