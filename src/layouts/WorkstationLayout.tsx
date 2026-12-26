import { Navigation } from '@/components/Navigation';
import { DockNavigation } from '@/components/DockNavigation';
import { StatusBar } from '@/components/StatusBar';
import { WorkspaceView } from '@/components/WorkspaceView';

export function WorkstationLayout() {
  return (
    <div className="flex h-full w-full flex-col p-3 gap-3">
      <main className="min-h-0 min-w-0 flex-1">
        <WorkspaceView />
      </main>
      <DockNavigation />
      <StatusBar />
    </div>
  );
}

