import { AnimatePresence, motion } from 'motion/react';
import { useAppStore } from '@/stores/appStore';
import { HomeModule } from '@/modules/home/HomeModule';
import { FilesModule } from '@/modules/files/FilesModule';
import { SearchModule } from '@/modules/search/SearchModule';
import { ProjectsModule } from '@/modules/projects/ProjectsModule';
import { EditorModule } from '@/modules/editor/EditorModule';
import { TerminalModule } from '@/modules/terminal/TerminalModule';
import { GitModule } from '@/modules/git/GitModule';
import { SystemModule } from '@/modules/system/SystemModule';
import { SettingsModule } from '@/modules/settings/SettingsModule';
import { durations, easeOut } from '@/app/motion';

export function WorkspaceView() {
  const active = useAppStore((s) => s.activeModule);

  return (
    <div className="glass-panel h-full w-full overflow-hidden rounded-glass">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: durations.base, ease: easeOut }}
          className="h-full w-full"
        >
          {active === 'home' && <HomeModule />}
          {active === 'files' && <FilesModule />}
          {active === 'search' && <SearchModule />}
          {active === 'projects' && <ProjectsModule />}
          {active === 'editor' && <EditorModule />}
          {active === 'terminal' && <TerminalModule />}
          {active === 'git' && <GitModule />}
          {active === 'system' && <SystemModule />}
          {active === 'settings' && <SettingsModule />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
