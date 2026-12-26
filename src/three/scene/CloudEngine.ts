import * as THREE from 'three';

type Quality = 'full' | 'reduced' | 'static' | 'off';

function makeCloudTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.1, size * 0.5, size * 0.5, size * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.35, 'rgba(240,247,255,0.75)');
  g.addColorStop(0.7, 'rgba(220,235,255,0.25)');
  g.addColorStop(1, 'rgba(220,235,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface Puff {
  sprite: THREE.Sprite;
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  drift: number;
  phase: number;
}

export class CloudEngine {
  private canvas: HTMLCanvasElement;
  private quality: Quality;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private texture: THREE.CanvasTexture | null = null;
  private puffs: Puff[] = [];
  private particles: THREE.Points | null = null;
  private raf = 0;
  private running = false;
  private startTime = 0;
  private pointerX = 0;
  private pointerY = 0;
  private targetPX = 0;
  private targetPY = 0;
  private width = 0;
  private height = 0;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement, quality: Quality) {
    this.canvas = canvas;
    this.quality = quality;
    this.onPointerMoveBound = (e) => this.onPointerMove(e);
    this.onResizeBound = () => this.onResize();
  }

  start() {
    try {
      this.init();
      if (this.quality !== 'static') {
        this.running = true;
        this.startTime = performance.now();
        this.raf = requestAnimationFrame((t) => this.loop(t));
      } else {
        this.renderOnce();
      }
      window.addEventListener('pointermove', this.onPointerMoveBound, { passive: true });
      window.addEventListener('resize', this.onResizeBound);
    } catch (err) {
      console.warn('[ByteStation] WebGL cloud scene unavailable, using static fallback.', err);
      this.dispose();
    }
  }

  private init() {
    const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    const dpr = Math.min(window.devicePixelRatio || 1, this.quality === 'full' ? 1.5 : 1);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xeaf3ff, 0.012);
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
    camera.position.set(0, 0, 28);
    this.camera = camera;

    this.texture = makeCloudTexture();
    this.buildClouds();
    this.buildParticles();
    this.onResize();
  }

  private buildClouds() {
    if (!this.scene || !this.texture) return;
    const count = this.quality === 'full' ? 42 : this.quality === 'reduced' ? 24 : 18;
    const colors = [0xffffff, 0xf3f8ff, 0xe8f1ff, 0xefe9ff, 0xdcebff];

    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];
      const mat = new THREE.SpriteMaterial({
        map: this.texture,
        color,
        transparent: true,
        opacity: 0.18 + Math.random() * 0.22,
        depthWrite: false,
        depthTest: false,
      });
      const sprite = new THREE.Sprite(mat);
      const x = (Math.random() - 0.5) * 70;
      const y = (Math.random() - 0.5) * 28;
      const z = -10 - Math.random() * 50;
      const scale = 8 + Math.random() * 18;
      sprite.position.set(x, y, z);
      sprite.scale.set(scale * (1.2 + Math.random() * 0.6), scale * (0.55 + Math.random() * 0.25), 1);
      this.scene.add(sprite);
      this.puffs.push({
        sprite,
        baseX: x,
        baseY: y,
        baseZ: z,
        speed: 0.08 + Math.random() * 0.12,
        drift: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildParticles() {
    if (!this.scene) return;
    const count = this.quality === 'full' ? 180 : this.quality === 'reduced' ? 80 : 0;
    if (count === 0) return;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 90;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = -5 - Math.random() * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xb9a4f5, size: 0.12, transparent: true, opacity: 0.35, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);
    this.particles = points;
  }

  private onPointerMove(e: PointerEvent) {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.targetPX = nx;
    this.targetPY = ny;
  }

  private onResize() {
    if (!this.renderer || !this.camera) return;
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth || window.innerWidth;
    const h = parent?.clientHeight || window.innerHeight;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  private loop(t: number) {
    if (!this.running) return;
    this.raf = requestAnimationFrame((nt) => this.loop(nt));
    this.animate((t - this.startTime) / 1000);
    this.renderOnce();
  }

  private animate(time: number) {
    this.pointerX += (this.targetPX - this.pointerX) * 0.02;
    this.pointerY += (this.targetPY - this.pointerY) * 0.02;

    if (this.camera) {
      this.camera.position.x = this.pointerX * 1.2;
      this.camera.position.y = -this.pointerY * 0.6;
      this.camera.lookAt(0, 0, -20);
    }

    for (const p of this.puffs) {
      p.sprite.position.x = p.baseX + Math.sin(time * p.speed + p.phase) * p.drift;
      p.sprite.position.y = p.baseY + Math.cos(time * p.speed * 0.7 + p.phase) * (p.drift * 0.25);
    }

    if (this.particles) {
      this.particles.rotation.y = time * 0.003;
      this.particles.position.y = Math.sin(time * 0.05) * 0.4;
    }
  }

  private renderOnce() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  pause() {
    if (!this.running) return;
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  resume() {
    if (this.running || this.quality === 'static' || this.quality === 'off' || !this.renderer) return;
    this.running = true;
    this.startTime = performance.now();
    this.raf = requestAnimationFrame((t) => this.loop(t));
  }

  dispose() {
    this.pause();
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('resize', this.onResizeBound);
    for (const p of this.puffs) {
      p.sprite.material.dispose();
      this.scene?.remove(p.sprite);
    }
    this.puffs = [];
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
      this.scene?.remove(this.particles);
      this.particles = null;
    }
    this.texture?.dispose();
    this.texture = null;
    this.renderer?.dispose();
    this.renderer = null;
    this.scene = null;
    this.camera = null;
  }
}
