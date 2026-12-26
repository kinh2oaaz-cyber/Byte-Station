import { useEffect, useState } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { useAppStore } from '@/stores/appStore';
import { Cloud, HardDrive, Clock, Maximize2, Minimize2 } from 'lucide-react';
import { isTauri } from '@/services/tauri';

export function StatusBar() {
  const activeRoot = useAppStore((s) => s.activeRoot);
  const statusMessage = useAppStore((s) => s.statusMessage);
  const [time, setTime] = useState(() => new Date());
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isTauri()) return;
    const win = getCurrentWindow();
    win.isFullscreen().then(setFullscreen).catch(() => {});
    const onKey = async (e: KeyboardEvent) => {
      if (e.key === 'F11') {
        e.preventDefault();
        const next = !(await win.isFullscreen());
        await win.setFullscreen(next);
        setFullscreen(next);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleFullscreen = async () => {
    if (!isTauri()) return;
    const win = getCurrentWindow();
    const next = !(await win.isFullscreen());
    await win.setFullscreen(next);
    setFullscreen(next);
  };

  return (
    <footer className="glass-panel flex h-10 items-center justify-between rounded-2xl px-4 text-xs text-ink-secondary">
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-2 text-sky-deep font-medium">
          <img src="/byte-station-logo.png" alt="Byte Station logo" className="h-6 w-6 rounded-md object-contain" />
          <span>Byte Station</span>
        </div>
        <div className="h-4 w-px bg-sky/30" />
        <div className="flex items-center gap-1.5 min-w-0">
          <HardDrive size={13} className="text-ink-muted shrink-0" />
          <span className="truncate" title={activeRoot || 'No workspace selected'}>{activeRoot || 'No workspace selected'}</span>
        </div>
        {statusMessage && (
          <>
            <div className="h-4 w-px bg-sky/30" />
            <span className="text-ink-muted truncate">{statusMessage}</span>
          </>
        )}
      </div>
      <div className="flex items-center gap-3 text-ink-muted">
        <button onClick={() => void toggleFullscreen()} className="hover:text-sky-electric transition-colors" title={fullscreen ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)'}>
          {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
        </button>
        <div className="flex items-center gap-2">
          <Clock size={13} />
          <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
    </footer>
  );
}
