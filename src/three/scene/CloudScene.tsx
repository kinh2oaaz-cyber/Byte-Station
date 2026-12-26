import { useEffect, useRef } from 'react';
import { useAppStore } from '@/stores/appStore';
import { CloudEngine } from '@/three/scene/CloudEngine';

export function CloudScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quality = useAppStore((s) => s.settings.animationQuality);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (quality === 'off') return;

    const engine = new CloudEngine(canvas, quality);
    engine.start();

    const onVisibility = () => {
      if (document.hidden) engine.pause();
      else engine.resume();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      engine.dispose();
    };
  }, [quality]);

  if (quality === 'off') {
    return <div className="absolute inset-0 bg-gradient-to-b from-[#F8FBFF] via-[#EDF4FF] to-[#EDE7FF]" />;
  }

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-[#F8FBFF] via-[#EDF4FF] to-[#EDE7FF]" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.55),_transparent_60%)]" />
    </div>
  );
}
