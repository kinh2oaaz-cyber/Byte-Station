// SPDX-License-Identifier: Apache-2.0
import { useEffect, useState } from 'react';
import { LazyMotion, domAnimation, MotionConfig } from 'motion/react';
import { WorkstationLayout } from '@/layouts/WorkstationLayout';
import { CommandPalette } from '@/components/CommandPalette';
import GradientASCII from '@/components/GradientASCII';
import { useAppStore } from '@/stores/appStore';
import { BootScreen } from '@/components/BootScreen';
import { WorkspacePickerScreen } from '@/components/WorkspacePickerScreen';
import { workspaceService } from '@/services/workspaceService';
import { settingsService } from '@/services/settingsService';
import { isTauri } from '@/services/tauri';

export function App() {
  const toggleCommandPalette = useAppStore((s) => s.toggleCommandPalette);
  const setActiveModule = useAppStore((s) => s.setActiveModule);
  const settings = useAppStore((s) => s.settings);
  const activeRoot = useAppStore((s) => s.activeRoot);
  const workspaceReady = useAppStore((s) => s.workspaceReady);
  const setActiveRoot = useAppStore((s) => s.setActiveRoot);
  const setWorkspaceRoots = useAppStore((s) => s.setWorkspaceRoots);
  const setWorkspaceReady = useAppStore((s) => s.setWorkspaceReady);
  const setStatus = useAppStore((s) => s.setStatus);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setBooting(false), 1800);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!isTauri()) { setWorkspaceReady(true); return; }
      try {
        const [state, saved] = await Promise.all([workspaceService.getState(), settingsService.getAppSettings()]);
        if (cancelled) return;
        setWorkspaceRoots(state.roots);
        if (state.activeRoot) setActiveRoot(state.activeRoot);
        if (saved) useAppStore.getState().updateSettings(saved);
      } catch (e) {
        if (!cancelled) setStatus(`Workspace load failed: ${String(e)}`);
      } finally {
        if (!cancelled) setWorkspaceReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, [setActiveRoot, setWorkspaceRoots, setWorkspaceReady, setStatus]);

  useEffect(() => {
    if (!isTauri()) return;
    let t: number | undefined;
    const unsub = useAppStore.subscribe((state, prev) => {
      if (state.settings === prev.settings) return;
      window.clearTimeout(t);
      t = window.setTimeout(() => { void settingsService.setAppSettings(state.settings).catch(() => {}); }, 400);
    });
    return () => { window.clearTimeout(t); unsub(); };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleCommandPalette();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '1') { e.preventDefault(); setActiveModule('home'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '2') { e.preventDefault(); setActiveModule('files'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '3') { e.preventDefault(); setActiveModule('search'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '4') { e.preventDefault(); setActiveModule('projects'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '5') { e.preventDefault(); setActiveModule('editor'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '6') { e.preventDefault(); setActiveModule('terminal'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '7') { e.preventDefault(); setActiveModule('git'); }
      if ((e.ctrlKey || e.metaKey) && e.key === '8') { e.preventDefault(); setActiveModule('system'); }
      if ((e.ctrlKey || e.metaKey) && e.key === ',') { e.preventDefault(); setActiveModule('settings'); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCommandPalette, setActiveModule]);

  const dark = settings.themeMode === 'cloud-glass-dark';
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.body.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);
  const showBackground = settings.animationQuality !== 'off';

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div className={`relative h-full w-full overflow-hidden ${dark ? 'bg-[#141d2f]' : 'bg-[#eef4ff]'}`}>
          <div className="absolute inset-0 z-0">
            {showBackground ? (
              <GradientASCII
                colors={dark ? ['#1e2b45', '#3a5f8f', '#6b7fd6', '#9bbcff'] : ['#dbeafe', '#f8fbff', '#c7d2fe', '#93c5fd']}
                shape="horizon"
                characters=" =+xX0S8#@"
                cellSize={18}
                density={0.8}
                glyphOpacity={dark ? 0.55 : 0.75}
                glow={dark ? 0.12 : 0.18}
                depthOfField={0.15}
                flicker={0.12}
                softness={0.6}
                scale={1.05}
                flow={0.35}
                speed={settings.animationQuality === 'reduced' || settings.animationQuality === 'static' ? 0.2 : 0.7}
                gradientOpacity={dark ? 0.55 : 0.85}
                grain={0.06}
                variation={2}
                mouseInteraction={settings.animationQuality === 'full'}
                scrambleRadius={0.1}
                clickEffect={settings.animationQuality === 'full' ? 'wave' : 'none'}
                intro={settings.animationQuality !== 'static'}
                lightMode={!dark}
              />
            ) : (
              <div className={`h-full w-full bg-gradient-to-b ${dark ? 'from-[#121b2b] via-[#18243a] to-[#1a1a2d]' : 'from-[#f4f8ff] via-[#eef4ff] to-[#e8efff]'}`} />
            )}
          </div>
          <div className="relative z-10 h-full w-full">
            {workspaceReady && !activeRoot ? <WorkspacePickerScreen /> : <WorkstationLayout />}
          </div>
          <CommandPalette />
          <BootScreen show={booting} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
