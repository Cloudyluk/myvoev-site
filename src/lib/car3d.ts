import * as THREE from 'three';
// Reusable racing-game style 3D vehicle viewer (Three.js). Swap vehicle = swap build function / GLB.
export class Car3D {
  angle = 0.7; vel = 0; wheel = 0;
  private drag: number | null = null; private lastT = 0; private raf = 0;
  private car = new THREE.Group(); private wheels: THREE.Group[] = [];
  private bodyMats: THREE.MeshStandardMaterial[] = [];
  constructor(private canvas: HTMLCanvasElement) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100); camera.position.set(0, 2.2, 9); camera.lookAt(0, 0.9, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8e6dd, 1.15));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 6, 5); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xcfe8ff, 0.7); fill.position.set(-5, 3, -4); scene.add(fill);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = 0.01; scene.add(ground);
    this.buildCart(); scene.add(this.car);
    const resize = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); };
    resize(); addEventListener('resize', resize);
    canvas.style.cursor = 'grab'; canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => { this.drag = e.clientX; this.lastT = performance.now(); this.vel = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
    canvas.addEventListener('pointermove', e => {
      if (this.drag === null) return;
      const now = performance.now(), dx = e.clientX - this.drag; this.drag = e.clientX;
      const dt = Math.max(8, now - this.lastT); this.lastT = now;
      const speed = Math.abs(dx) / dt;
      const gain = 0.0035 + 0.010 * (1 - Math.exp(-speed / 1.1)); // stepless
      const step = dx * gain; this.angle += step; this.wheel += step * 2.6; this.vel = this.vel * 0.62 + step * 0.38;
    });
    const end = () => { this.drag = null; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    const tick = () => {
      if (this.drag === null && Math.abs(this.vel) > 0.00008) { this.angle += this.vel; this.wheel += this.vel * 2.6; this.vel *= 0.945; }
      this.car.rotation.y = this.angle;
      this.wheels.forEach(w => w.rotation.x = this.wheel);
      renderer.render(scene, camera); this.raf = requestAnimationFrame(tick);
    }; tick();
  }
  setPaint(hex: number) { this.bodyMats.forEach(m => m.color.setHex(hex)); }
  private mat(color: number, rough = 0.35, metal = 0.1) { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); return m; }
  private box(w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, rx = 0) {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; this.car.add(o); return o;
  }
  private buildCart() {
    const body = this.mat(0xf4f4f2, 0.25, 0.15); this.bodyMats.push(body);
    const dark = this.mat(0x22282a, 0.6), seat = this.mat(0xf1ead9, 0.8), chrome = this.mat(0xd9dee2, 0.2, 0.85);
    this.box(1.5, 0.42, 2.9, 0, 0.62, 0, body);                 // body
    this.box(1.44, 0.34, 0.9, 0, 0.86, 1.05, body, -0.18);      // nose
    this.box(1.62, 0.09, 2.5, 0, 2.02, -0.1, this.mat(0xffffff, 0.4)); // roof
    [[-0.72, 1.02], [0.72, 1.02], [-0.72, -1.18], [0.72, -1.18]].forEach(([x, z]) => this.box(0.07, 1.25, 0.07, x, 1.42, z, dark));
    const shield = this.box(1.4, 0.85, 0.04, 0, 1.48, 1.04, new THREE.MeshPhysicalMaterial({ color: 0xbfe0ea, transparent: true, opacity: 0.32, roughness: 0.08 }), -0.12);
    this.box(1.3, 0.16, 0.55, 0, 0.98, 0.25, seat); this.box(1.3, 0.62, 0.14, 0, 1.32, -0.05, seat); // front seat
    this.box(1.3, 0.16, 0.55, 0, 0.98, -0.85, seat); this.box(1.3, 0.62, 0.14, 0, 1.32, -1.15, seat); // rear seat
    const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 28);
    const hubGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.28, 18);
    [[-0.78, 1.02], [0.78, 1.02], [-0.78, -1.02], [0.78, -1.02]].forEach(([x, z]) => {
      const g = new THREE.Group(); g.position.set(x, 0.36, z);
      const tyre = new THREE.Mesh(wheelGeo, this.mat(0x17191a, 0.9)); tyre.rotation.z = Math.PI / 2;
      const hub = new THREE.Mesh(hubGeo, chrome); hub.rotation.z = Math.PI / 2;
      g.add(tyre, hub);
      for (let i = 0; i < 5; i++) { const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.05), dark); spoke.position.x = x > 0 ? 0.15 : -0.15; spoke.rotation.x = i * Math.PI * 2 / 5; const holder = new THREE.Group(); holder.add(spoke); holder.rotation.x = i * Math.PI * 2 / 5; g.add(holder); }
      this.car.add(g); this.wheels.push(g);
    });
    
    // Golf accessories: rear bag rack + two bags, cooler, sand bottle, front basket
    const bagCols=[0x2f4a3e,0x7a2e35];
    bagCols.forEach((c,i)=>{ const x=i?0.34:-0.34;
      const bag=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.20,0.95,18),this.mat(c,0.55)); bag.position.set(x,1.05,-1.62); bag.rotation.x=0.10; this.car.add(bag);
      const rim=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.025,10,24),dark); rim.position.set(x,1.52,-1.67); rim.rotation.x=Math.PI/2+0.10; this.car.add(rim);
      for(let k=0;k<4;k++){ const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.55,8),chrome); shaft.position.set(x-0.07+k*0.045,1.72,-1.68); shaft.rotation.z=(k-1.5)*0.09; this.car.add(shaft);
        const head=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10),dark); head.position.set(x-0.07+k*0.045+(k-1.5)*-0.05,2.0,-1.68); this.car.add(head); }
    });
    this.box(1.25,0.07,0.4,0,0.55,-1.62,dark); // bag rack
    this.box(0.42,0.34,0.3,-0.55,0.78,-1.45,this.mat(0xe8f0f2,0.4)); // cooler
    const sand=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.26,14),this.mat(0xf2d492,0.6)); sand.position.set(0.62,0.92,-1.35); this.car.add(sand);
    this.box(0.9,0.28,0.34,0,0.72,1.68,dark); // front basket

    const lamp = new THREE.SphereGeometry(0.11, 18, 14);
    [-0.48, 0.48].forEach(x => { const l = new THREE.Mesh(lamp, this.mat(0xfff6d8, 0.15, 0.2)); l.position.set(x, 0.82, 1.52); this.car.add(l); });
    this.box(1.2, 0.22, 0.06, 0, 0.58, 1.5, dark); // grille
  }
}
