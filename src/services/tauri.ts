import { invoke } from '@tauri-apps/api/core';

export const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function tauriInvoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (!isTauri()) {
    throw new Error(`Tauri backend unavailable (command: ${cmd}). Run inside Byte Station desktop app.`);
  }
  return invoke<T>(cmd, args);
}
