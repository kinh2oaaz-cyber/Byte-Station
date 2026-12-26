'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface DockApp {
  id: string;
  name: string;
  icon: React.ReactNode;
}

interface MacOSDockProps {
  apps: DockApp[];
  onAppClick: (appId: string) => void;
  activeApp?: string;
  openApps?: string[];
  className?: string;
}

const MacOSDock: React.FC<MacOSDockProps> = ({
  apps,
  onAppClick,
  activeApp,
  openApps = [],
  className = '',
}) => {
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [currentScales, setCurrentScales] = useState<number[]>(apps.map(() => 1));
  const [currentPositions, setCurrentPositions] = useState<number[]>([]);
  const dockRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastMouseMoveTime = useRef<number>(0);

  const getResponsiveConfig = useCallback(() => {
    if (typeof window === 'undefined') return { baseIconSize: 52, maxScale: 1.45, effectWidth: 220 };
    const smallerDimension = Math.min(window.innerWidth, window.innerHeight);
    if (smallerDimension < 480) return { baseIconSize: 40, maxScale: 1.3, effectWidth: smallerDimension * 0.4 };
    if (smallerDimension < 768) return { baseIconSize: 44, maxScale: 1.35, effectWidth: smallerDimension * 0.35 };
    if (smallerDimension < 1024) return { baseIconSize: 48, maxScale: 1.45, effectWidth: smallerDimension * 0.3 };
    return { baseIconSize: 52, maxScale: 1.55, effectWidth: 260 };
  }, []);

  const [config, setConfig] = useState(getResponsiveConfig);
  const { baseIconSize, maxScale, effectWidth } = config;
  const minScale = 1.0;
  const baseSpacing = Math.max(6, baseIconSize * 0.1);

  useEffect(() => {
    const handleResize = () => setConfig(getResponsiveConfig());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [getResponsiveConfig]);

  const calculateTargetMagnification = useCallback((mousePosition: number | null) => {
    if (mousePosition === null) return apps.map(() => minScale);
    return apps.map((_, index) => {
      const normalIconCenter = (index * (baseIconSize + baseSpacing)) + (baseIconSize / 2);
      const minX = mousePosition - (effectWidth / 2);
      const maxX = mousePosition + (effectWidth / 2);
      if (normalIconCenter < minX || normalIconCenter > maxX) return minScale;
      const theta = ((normalIconCenter - minX) / effectWidth) * 2 * Math.PI;
      const cappedTheta = Math.min(Math.max(theta, 0), 2 * Math.PI);
      const scaleFactor = (1 - Math.cos(cappedTheta)) / 2;
      return minScale + (scaleFactor * (maxScale - minScale));
    });
  }, [apps, baseIconSize, baseSpacing, effectWidth, maxScale]);

  const calculatePositions = useCallback((scales: number[]) => {
    let currentX = 0;
    return scales.map((scale) => {
      const scaledWidth = baseIconSize * scale;
      const centerX = currentX + (scaledWidth / 2);
      currentX += scaledWidth + baseSpacing;
      return centerX;
    });
  }, [baseIconSize, baseSpacing]);

  useEffect(() => {
    const initialScales = apps.map(() => minScale);
    setCurrentScales(initialScales);
    setCurrentPositions(calculatePositions(initialScales));
  }, [apps, calculatePositions, minScale, config]);

  const animateToTarget = useCallback(() => {
    const targetScales = calculateTargetMagnification(mouseX);
    const targetPositions = calculatePositions(targetScales);
    const lerpFactor = mouseX !== null ? 0.2 : 0.12;

    setCurrentScales((prev) => prev.map((s, i) => s + ((targetScales[i] - s) * lerpFactor)));
    setCurrentPositions((prev) => prev.map((p, i) => p + ((targetPositions[i] - p) * lerpFactor)));

    const scalesNeedUpdate = currentScales.some((scale, i) => Math.abs(scale - targetScales[i]) > 0.002);
    const positionsNeedUpdate = currentPositions.some((pos, i) => Math.abs(pos - targetPositions[i]) > 0.1);
    if (scalesNeedUpdate || positionsNeedUpdate || mouseX !== null) {
      animationFrameRef.current = requestAnimationFrame(animateToTarget);
    }
  }, [mouseX, calculateTargetMagnification, calculatePositions, currentScales, currentPositions]);

  useEffect(() => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    animationFrameRef.current = requestAnimationFrame(animateToTarget);
    return () => { if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current); };
  }, [animateToTarget]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = performance.now();
    if (now - lastMouseMoveTime.current < 16) return;
    lastMouseMoveTime.current = now;
    if (dockRef.current) {
      const rect = dockRef.current.getBoundingClientRect();
      const padding = Math.max(8, baseIconSize * 0.12);
      setMouseX(e.clientX - rect.left - padding);
    }
  }, [baseIconSize]);

  const handleMouseLeave = useCallback(() => setMouseX(null), []);

  const handleAppClick = (appId: string, index: number) => {
    const el = iconRefs.current[index];
    if (el) {
      const bounceHeight = Math.max(-6, -baseIconSize * 0.12);
      el.style.transition = 'transform 0.18s ease-out';
      el.style.transform = `translateY(${bounceHeight}px)`;
      window.setTimeout(() => { el.style.transform = 'translateY(0px)'; }, 180);
    }
    onAppClick(appId);
  };

  const contentWidth = currentPositions.length > 0
    ? Math.max(...currentPositions.map((pos, index) => pos + (baseIconSize * currentScales[index]) / 2))
    : (apps.length * (baseIconSize + baseSpacing)) - baseSpacing;
  const padding = Math.max(10, baseIconSize * 0.14);

  return (
    <div
      ref={dockRef}
      className={cn('backdrop-blur-2xl backdrop-saturate-150 border border-white/65 shadow-glass-lg', className)}
      style={{
        width: `${contentWidth + padding * 2}px`,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.22), rgba(232,242,255,0.12))', boxShadow: '0 14px 44px rgba(56,105,200,0.12), inset 0 1px 0 rgba(255,255,255,0.65)',
        borderRadius: `${Math.max(18, baseIconSize * 0.45)}px`,
        padding: `${padding}px`,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative" style={{ height: `${baseIconSize}px`, width: '100%' }}>
        {apps.map((app, index) => {
          const scale = currentScales[index];
          const position = currentPositions[index] || 0;
          const scaledSize = baseIconSize * scale;
          const isActive = activeApp === app.id || openApps.includes(app.id);
          return (
            <button
              key={app.id}
              ref={(el) => { iconRefs.current[index] = el; }}
              className="absolute cursor-pointer flex flex-col items-center justify-end outline-none"
              title={app.name}
              onClick={() => handleAppClick(app.id, index)}
              style={{
                left: `${position - scaledSize / 2}px`,
                bottom: '0px',
                width: `${scaledSize}px`,
                height: `${scaledSize}px`,
                transformOrigin: 'bottom center',
                zIndex: Math.round(scale * 10),
              }}
            >
              <div
                className={cn(
                  'flex items-center justify-center rounded-2xl border transition-colors duration-150',
                  isActive
                    ? 'bg-white/42 border-sky/30 text-sky-electric shadow-sm backdrop-blur-md'
                    : 'bg-white/18 border-white/45 text-ink-muted hover:text-sky-electric hover:bg-white/38 backdrop-blur-md'
                )}
                style={{ width: `${scaledSize}px`, height: `${scaledSize}px` }}
              >
                <div style={{ transform: `scale(${0.9 + (scale - 1) * 0.35})` }}>
                  {app.icon}
                </div>
              </div>
              {isActive && (
                <div
                  className="absolute"
                  style={{
                    bottom: `${Math.max(-6, -baseIconSize * 0.1)}px`,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: `${Math.max(4, baseIconSize * 0.08)}px`,
                    height: `${Math.max(4, baseIconSize * 0.08)}px`,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(63,167,255,0.9)',
                    boxShadow: '0 0 8px rgba(63,167,255,0.45)',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MacOSDock;

