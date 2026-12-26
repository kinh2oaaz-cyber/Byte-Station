import { AnimatePresence, motion } from 'motion/react';
import GeneratingOrb from '@/components/ui/generating-orb';
import ScrambleText from '@/components/ui/scramble-text';

export function BootScreen({ show, onDismiss }: { show: boolean; onDismiss?: () => void }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="absolute inset-0 z-50 flex items-center justify-center" onClick={onDismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.01, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_900px_500px_at_20%_10%,rgba(186,220,255,0.75),transparent_70%),radial-gradient(ellipse_700px_420px_at_80%_20%,rgba(221,206,255,0.65),transparent_72%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_45%,#efeaff_100%)]" />
          <div className="absolute inset-0 backdrop-blur-sm" />
          <motion.div
            className="relative flex flex-col items-center gap-8 px-8 text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.img
              src="/byte-station-logo.png"
              alt="Byte Station"
              className="h-24 w-24 object-contain drop-shadow-[0_10px_24px_rgba(101,153,245,0.28)]"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
            <div className="relative">
              <div className="absolute -inset-10 rounded-full bg-white/30 blur-2xl" />
              <GeneratingOrb
                renderer="css"
                size={220}
                depth={1.05}
                speed={1.4}
                duration={2200}
                stagger={90}
                pop={1.12}
                restOpacity={0.45}
                textSize={1.05}
                tracking={0.02}
                text="BYTE STATION"
                showText={true}
                highlightColor="#ffffff"
                haloColor="#93c5fd"
                coreColor="#6599f5"
                haloColorAlt="#c4b5fd"
                coreColorAlt="#8968db"
                textColor="#f8fbff"
                playback="play"
              />
            </div>
            <div className="space-y-3">
              <ScrambleText
                text="INITIALIZING WORKSPACE"
                className="text-[13px] sm:text-sm tracking-[0.35em] text-sky-deep/80"
                speed={28}
                scrambleOnHover={false}
              />
              <p className="text-xs text-ink-muted tracking-wide">Cloud Glass desktop environment</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
