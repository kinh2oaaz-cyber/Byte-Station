import { motion } from 'motion/react';
import { FolderTree, TerminalSquare, Search, Boxes, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { TiltedGridHero } from '@/components/ui/tilted-grid-hero';
import { useAppStore } from '@/stores/appStore';
import type { ModuleId } from '@/types';
import { fadeUp, stagger } from '@/app/motion';

const heroImages = [
  { src: '/hero/macbook_coding.jpg', alt: 'MacBook with code on screen' },
  { src: '/hero/hands_typing_code.jpg', alt: 'Hands typing code on a keyboard' },
  { src: '/hero/developer_coding.jpg', alt: 'Developer coding at a workstation' },
  { src: '/hero/code_screen_1.jpg', alt: 'Code displayed on a screen' },
  { src: '/hero/laptop_coffee_code.jpg', alt: 'Laptop with coffee and code' },
  { src: '/hero/pointing_laptop_code.jpg', alt: 'Pointing at code on a laptop' },
  { src: '/hero/outdoor_coding_laptop.jpg', alt: 'Coding on a laptop outdoors' },
  { src: '/hero/code_on_screen.jpg', alt: 'Code on a monitor' },
  { src: '/hero/woman_programming.jpg', alt: 'Woman programming at a computer' },
  { src: '/hero/pointing_code.jpg', alt: 'Pointing at code on screen' },
];

export function HomeModule() {
  const setModule = useAppStore((s) => s.setActiveModule);
  const activeRoot = useAppStore((s) => s.activeRoot);
  const recent: { name: string; path: string; projectType: string }[] = [];
  const roots = useAppStore((s) => s.workspaceRoots);

  const quickActions: { id: ModuleId; label: string; desc: string; icon: typeof FolderTree; tint: string }[] = [
    { id: 'files', label: 'Files', desc: 'Browse and manage workspace files', icon: FolderTree, tint: 'from-sky-mist to-white' },
    { id: 'projects', label: 'Projects', desc: 'Scan and open project folders', icon: Boxes, tint: 'from-lavender-mist to-white' },
    { id: 'terminal', label: 'Terminal', desc: 'Open a real shell in your workspace', icon: TerminalSquare, tint: 'from-[#EDF7FF] to-white' },
    { id: 'search', label: 'Search', desc: 'Find files by name instantly', icon: Search, tint: 'from-[#F3F1FF] to-white' },
  ];

  return (
    <div className="h-full overflow-auto p-6">
      <motion.div variants={stagger(0.05)} initial="hidden" animate="show" className="max-w-6xl mx-auto space-y-6">
        <motion.div variants={fadeUp}>
          <TiltedGridHero
            images={heroImages}
            speed={5}
            tileHeight={24}
            aspectRatio={16 / 10}
            gap={8}
            axis={60}
            curve={78}
            fade={14}
            className="h-[340px] w-full rounded-3xl border border-white/80 bg-white/35 shadow-glass"
          >
            <div className="relative z-10 flex h-full flex-col justify-between p-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/70 border border-sky/20 px-3 py-1 text-[11px] font-medium text-sky-deep mb-4 backdrop-blur-sm">
                  <Sparkles size={13} className="text-lavender-primary" />
                  Personal workstation
                </div>
                <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-ink leading-tight">
                  Byte Station
                </h1>
                <p className="mt-3 text-sm md:text-base text-ink-secondary max-w-xl leading-relaxed">
                  Your Cloud Glass workspace for files, code, terminals, projects, and system control. Calm on the surface, real underneath.
                </p>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  <button className="btn-primary text-xs" onClick={() => setModule('files')}>Open files</button>
                  <button className="btn-ghost text-xs bg-white/50" onClick={() => setModule('terminal')}>Open terminal</button>
                </div>
                <div className="rounded-2xl bg-white/65 border border-white/80 px-4 py-3 backdrop-blur-md shadow-sm">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-ink-muted">Active root</div>
                  <div className="mt-1 text-xs font-medium text-ink break-all max-w-[420px]">{activeRoot}</div>
                  <div className="mt-1 text-[11px] text-ink-muted">{roots.length} workspace root{roots.length === 1 ? '' : 's'} configured</div>
                </div>
              </div>
            </div>
          </TiltedGridHero>
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.id}
                whileHover={{ y: -3, transition: { duration: 0.18 } }}
                whileTap={{ scale: 0.985 }}
                onClick={() => setModule(action.id)}
                className={`group text-left rounded-2xl border border-white/80 bg-gradient-to-br ${action.tint} p-4 shadow-glass hover:shadow-glass-lg transition-shadow duration-200`}
              >
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-white/80 border border-sky/20 flex items-center justify-center text-sky-electric shadow-sm">
                    <Icon size={18} />
                  </div>
                  <ArrowRight size={16} className="text-ink-muted group-hover:text-sky-electric transition-colors" />
                </div>
                <div className="mt-4 font-semibold text-ink">{action.label}</div>
                <div className="mt-1 text-xs text-ink-secondary leading-relaxed">{action.desc}</div>
              </motion.button>
            );
          })}
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-4">
          <section className="glass-panel rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={16} className="text-sky-electric" />
              <h2 className="text-sm font-semibold text-ink">Recent projects</h2>
            </div>
            {recent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-sky/30 bg-sky-mist/40 p-5 text-sm text-ink-secondary">
                No recent projects yet. Open the Projects module to scan your workspace roots.
                <div className="mt-3">
                  <button className="btn-ghost text-xs" onClick={() => setModule('projects')}>Go to Projects</button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {recent.slice(0, 6).map((p) => (
                  <button
                    key={p.path}
                    onClick={() => setModule('projects')}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-2.5 bg-white/50 hover:bg-white/80 border border-transparent hover:border-sky/20 transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink truncate">{p.name}</div>
                      <div className="text-[11px] text-ink-muted truncate">{p.path}</div>
                    </div>
                    <div className="ml-3 text-[10px] text-ink-muted uppercase tracking-wide">{p.projectType}</div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="glass-panel rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-4">Workspace status</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between"><span className="text-ink-secondary">Roots</span><span className="font-medium text-ink">{roots.length}</span></div>
              <div className="flex items-center justify-between"><span className="text-ink-secondary">Default root</span><span className="font-medium text-ink truncate ml-4 max-w-[220px]">{activeRoot}</span></div>
              <div className="flex items-center justify-between"><span className="text-ink-secondary">Theme</span><span className="font-medium text-sky-deep">{useAppStore.getState().settings.themeMode === 'cloud-glass-dark' ? 'Cloud Glass Dark' : 'Cloud Glass'}</span></div>
              <div className="flex items-center justify-between"><span className="text-ink-secondary">Mode</span><span className="font-medium text-ink">Desktop workstation</span></div>
            </div>
            <div className="mt-5 rounded-xl bg-gradient-to-br from-sky-mist to-lavender-mist border border-sky/15 p-4">
              <div className="text-xs font-medium text-ink">Tip</div>
              <p className="mt-1 text-xs text-ink-secondary leading-relaxed">Use <kbd className="px-1.5 py-0.5 rounded bg-white/80 border border-sky/20 text-[10px]">Ctrl+K</kbd> to jump anywhere.</p>
            </div>
          </section>
        </motion.div>
      </motion.div>
    </div>
  );
}




