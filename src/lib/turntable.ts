// Reusable 360 turntable viewer. Any vehicle = one frames array (8/12/24 angles).
// Usage: new Turntable(stageEl, imgEl, overlayImgEl); viewer.setFrames([...]); viewer.setStill(src)
export class Turntable {
  angle = 45; vel = 0; frames: string[] = []; still = '';
  private drag: number | null = null; private lastT = 0; private raf: number | null = null;
  constructor(private stage: HTMLElement, private img: HTMLImageElement, private over: HTMLImageElement) {
    stage.style.cursor = 'grab'; stage.style.touchAction = 'none'; stage.style.userSelect = 'none';
    img.draggable = false; over.draggable = false;
    img.style.pointerEvents = 'none'; over.style.pointerEvents = 'none';
    stage.addEventListener('pointerdown', e => { this.drag = e.clientX; this.lastT = performance.now(); this.vel = 0; if (this.raf) cancelAnimationFrame(this.raf); this.raf = null; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
    stage.addEventListener('pointermove', e => {
      if (this.drag === null) return;
      const now = performance.now(), dx = e.clientX - this.drag; this.drag = e.clientX;
      const dt = Math.max(8, now - this.lastT); this.lastT = now;
      const speed = Math.abs(dx) / dt; // px/ms
      const gain = 0.22 + 0.85 * (1 - Math.exp(-speed / 1.1)); // stepless, Apple-like
      const step = dx * gain;
      this.angle += step; this.vel = this.vel * 0.62 + step * 0.38; this.render();
    });
    const end = () => { this.drag = null; stage.style.cursor = 'grab'; if (!this.raf) this.raf = requestAnimationFrame(this.inertia); };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  }
  private inertia = () => { if (Math.abs(this.vel) < 0.015) { this.raf = null; return; } this.angle += this.vel; this.vel *= 0.945; this.render(); this.raf = requestAnimationFrame(this.inertia); };
  setFrames(frames: string[]) { this.frames = frames; frames.forEach(f => { const i = new Image(); i.src = f; }); this.render(); }
  setStill(src: string) { this.frames = []; this.still = src; this.render(); }
  render() {
    this.angle = (this.angle + 360) % 360;
    if (!this.frames.length) { this.img.src = this.still; this.over.style.opacity = '0'; this.img.style.transform = `perspective(1100px) rotateY(${Math.max(-32, Math.min(32, (this.angle - 45) / 3))}deg)`; return; }
    const n = this.frames.length, pos = this.angle / 360 * n, i = Math.floor(pos) % n, j = (i + 1) % n, frac = pos - Math.floor(pos);
    this.img.src = this.frames[i]; this.over.src = this.frames[j]; this.over.style.opacity = String(frac);
    const tilt = (frac - 0.5) * (360 / n) / 2.2;
    const t = `perspective(1100px) rotateY(${tilt}deg)`;
    this.img.style.transform = t; this.over.style.transform = t;
  }
}
