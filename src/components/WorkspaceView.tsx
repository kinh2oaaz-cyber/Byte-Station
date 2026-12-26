import { AnimatePresence, motion } from 'motion/react';
import { Suspense, lazy } from 'react';
import { useAppStore } from '@/stores/appStore';
import { durations, easeOut } from '@/app/motion';

const HomeModule = lazy(() => import('@/modules/home/HomeModule').then(m => ({ default: m.HomeModule })));
const FilesModule = lazy(() => import('@/modules/files/FilesModule').then(m => ({ default: m.FilesModule })));
const SearchModule = lazy(() => import('@/modules/search/SearchModule').then(m => ({ default: m.SearchModule })));
const ProjectsModule = lazy(() => import('@/modules/projects/ProjectsModule').then(m => ({ default: m.ProjectsModule })));
const EditorModule = lazy(() => import('@/modules/editor/EditorModule').then(m => ({ default: m.EditorModule })));
const TerminalModule = lazy(() => import('@/modules/terminal/TerminalModule').then(m => ({ default: m.TerminalModule })));
const GitModule = lazy(() => import('@/modules/git/GitModule').then(m => ({ default: m.GitModule })));
const SystemModule = lazy(() => import('@/modules/system/SystemModule').then(m => ({ default: m.SystemModule })));
const SettingsModule = lazy(() => import('@/modules/settings/SettingsModule').then(m => ({ default: m.SettingsModule })));

function ModuleFallback() {
  return <div className="h-full w-full flex items-center justify-center text-sm text-ink-muted">Loading...</div>;
}

export function WorkspaceView() {
  const active = useAppStore((s) => s.activeModule);

  return (
    <div className="glass-panel h-full w-full overflow-hidden rounded-glass">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: durations.fast, ease: easeOut }}
          className="h-full w-full"
        >
          <Suspense fallback={<ModuleFallback />}>
            {active === 'home' && <HomeModule />}
            {active === 'files' && <FilesModule />}
            {active === 'search' && <SearchModule />}
            {active === 'projects' && <ProjectsModule />}
            {active === 'editor' && <EditorModule />}
            {active === 'terminal' && <TerminalModule />}
            {active === 'git' && <GitModule />}
            {active === 'system' && <SystemModule />}
            {active === 'settings' && <SettingsModule />}
          </Suspense>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
