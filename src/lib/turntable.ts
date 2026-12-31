// Reusable 360 turntable viewer. Any vehicle = one frames array (8/12/24 angles).
// Usage: new Turntable(stageEl, imgEl, overlayImgEl); viewer.setFrames([...]); viewer.setStill(src)
export class Turntable {
  angle = 45; vel = 0; frames: string[] = []; still = ''; wheelAngle = 0; wheels: HTMLElement[] = [];
  private drag: number | null = null; private lastT = 0; private raf: number | null = null;
  constructor(private stage: HTMLElement, private img: HTMLImageElement, private over: HTMLImageElement) {
    stage.style.cursor = 'grab'; stage.style.touchAction = 'none'; stage.style.userSelect = 'none';
    img.draggable = false; over.draggable = false;
    img.style.pointerEvents = 'none'; over.style.pointerEvents = 'none';
    window.addEventListener('pointerdown', e => { const r=stage.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) return; this.drag = e.clientX; this.lastT = performance.now(); this.vel = 0; if (this.raf) cancelAnimationFrame(this.raf); this.raf = null;  stage.style.cursor = 'grabbing'; });
    window.addEventListener('pointermove', e => {
      if (this.drag === null) return;
      const now = performance.now(), dx = e.clientX - this.drag; this.drag = e.clientX;
      const dt = Math.max(8, now - this.lastT); this.lastT = now;
      const speed = Math.abs(dx) / dt; // px/ms
      const gain = 0.22 + 0.85 * (1 - Math.exp(-speed / 1.1)); // stepless, Apple-like
      const step = dx * gain;
      this.angle += step; this.wheelAngle += step * 2.4; this.vel = this.vel * 0.55 + (step * 16 / dt) * 0.45; this.render();
    });
    const end = () => { this.drag = null; this.vel = Math.max(-7, Math.min(7, this.vel)); stage.style.cursor = 'grab'; if (!this.raf) this.raf = requestAnimationFrame(this.inertia); };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }
  private inertia = () => { if (Math.abs(this.vel) < 0.015) { this.raf = null; return; } this.angle += this.vel; this.wheelAngle += this.vel * 2.4; this.vel *= 0.95; this.render(); this.raf = requestAnimationFrame(this.inertia); };
  setFrames(frames: string[]) { this.frames = frames; frames.forEach(f => { const i = new Image(); i.src = f; }); this.render(); }
  setWheels(spots: {x:number;y:number;d:number}[]) { this.wheels.forEach(w=>w.remove()); this.wheels = spots.map(s=>{ const d=document.createElement('div'); d.style.cssText=`position:absolute;left:${s.x}%;top:${s.y}%;width:${s.d}%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;opacity:.55;background:repeating-conic-gradient(from 0deg,rgba(20,24,22,.0) 0 18deg,rgba(20,24,22,.55) 18deg 24deg,rgba(20,24,22,0) 24deg 60deg);mix-blend-mode:multiply`; this.stage.appendChild(d); return d; }); }
  setStill(src: string) { this.frames = []; this.still = src; this.render(); }
  render() { this.wheels.forEach(w=>{ const base=w.style.transform.split(' rotate')[0]; w.style.transform=`translate(-50%,-50%) rotate(${this.wheelAngle}deg)`; });
    this.angle = (this.angle + 360) % 360;
    if (!this.frames.length) { this.img.src = this.still; this.over.style.opacity = '0'; this.img.style.transform = `perspective(1100px) rotateY(${Math.max(-32, Math.min(32, (this.angle - 45) / 3))}deg)`; return; }
    const n = this.frames.length, pos = this.angle / 360 * n, i = Math.floor(pos) % n, j = (i + 1) % n, frac = pos - Math.floor(pos);
    this.img.src = this.frames[i]; this.over.src = this.frames[j]; this.over.style.opacity = String(frac);
    const tilt = (frac - 0.5) * (360 / n) / 2.2;
    const t = `perspective(1100px) rotateY(${tilt}deg)`;
    this.img.style.transform = t; this.over.style.transform = t;
  }
}
