// สร้างภาพปก 3 มิติของแต่ละบท (เรนเดอร์ครั้งเดียวแล้วบันทึกเป็น JPG)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const RED = 0xC1132F, DARK = 0x2a2a2e, GRAY = 0x8a8a90, WHITE = 0xeeeeee;
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, metalness: 0.35, roughness: 0.32 }, o));
const redM = () => mat(RED, { emissive: 0x3a0008, emissiveIntensity: 0.6 });
const glowM = () => mat(RED, { emissive: RED, emissiveIntensity: 1.2 });
const edges = (geo, c = 0xffffff, op = 0.25) => new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: op }));
const tube = (pts, r, m, closed = false, seg = 300) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 20, closed), m);
const sphere = (r, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m);

const B = {
  // 00 แนะนำรายวิชา: torus knot + วงโคจร
  intro(g) {
    const k = new THREE.Mesh(new THREE.TorusKnotGeometry(1.0, 0.3, 260, 32, 2, 3), redM());
    g.add(k);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.025, 16, 200), mat(WHITE, { emissive: 0x777777 }));
    ring.rotation.set(1.2, 0.3, 0); g.add(ring);
    const ring2 = ring.clone(); ring2.rotation.set(1.7, -0.6, 0.4); ring2.scale.setScalar(1.12); ring2.material = mat(GRAY); g.add(ring2);
    [[1.6, 0.8, 0.6, 0.12, WHITE], [-1.4, -1.1, 0.8, 0.09, RED], [0.3, -1.8, 0.5, 0.07, WHITE]].forEach(([x, y, z, r, c]) => { const s = sphere(r, c === RED ? glowM() : mat(c, { emissive: 0x555555 })); s.position.set(x, y, z); g.add(s); });
    g.rotation.set(0.2, -0.3, 0);
  },
  // 01 คอมพิวเตอร์: ชิปประมวลผล
  chip(g) {
    const base = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.28, 2.6, 4, 0.08), mat(0x1c1c1f, { metalness: 0.5 }));
    g.add(base);
    const core = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.22, 1.3, 4, 0.06), redM()); core.position.y = 0.22; g.add(core);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.8), glowM()); top.position.y = 0.36; g.add(top);
    for (let i = -4; i <= 4; i++) for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(sx ? 0.42 : 0.1, 0.06, sz ? 0.42 : 0.1), mat(0xc8c8cc, { metalness: 0.9, roughness: 0.25 }));
      pin.position.set(sx ? sx * 1.45 : i * 0.26, -0.02, sz ? sz * 1.45 : i * 0.26); g.add(pin);
    }
    for (let i = -2; i <= 2; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 2.2), mat(GRAY, { emissive: 0x333333 })); l.position.set(i * 0.42, 0.15, 0); if (Math.abs(i) > 1) g.add(l); }
    g.rotation.set(0.62, -0.62, 0.05); g.scale.setScalar(1.05);
  },
  // 02 ตัวแปร/ชนิดข้อมูล: กล่องเก็บค่า 3 ชนิด
  vars(g) {
    const box = new THREE.Mesh(new RoundedBoxGeometry(1.1, 1.1, 1.1, 5, 0.14), redM()); box.position.set(-0.9, 0.55, 0); g.add(box);
    const sph = sphere(0.62, mat(WHITE, { roughness: 0.25 })); sph.position.set(0.75, 0.95, -0.3); g.add(sph);
    const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.9, 12, 32), mat(DARK, { metalness: 0.6 })); cap.rotation.z = Math.PI / 2.6; cap.position.set(0.3, -0.75, 0.4); g.add(cap);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.08, 96), mat(0x18181a)); plat.position.y = -1.45; g.add(plat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.02, 12, 160), glowM()); rim.rotation.x = Math.PI / 2; rim.position.y = -1.4; g.add(rim);
    g.rotation.set(0.12, -0.35, 0);
  },
  // 03 ไลบรารี math/random: ลูกเต๋า
  dice(g) {
    const pipM = mat(0x111113, { metalness: 0.1 }), pipR = mat(RED, { emissive: 0x550010 });
    const die = (c, pipMat, pos, rot) => {
      const d = new THREE.Group();
      d.add(new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.4, 1.4, 6, 0.22), mat(c, { roughness: 0.3, metalness: 0.15 })));
      const faces = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      const put = (n, axis, sign) => faces[n].forEach(([a, b]) => {
        const p = sphere(0.12, pipMat); const o = 0.36;
        if (axis === "y") p.position.set(a * o, sign * 0.69, b * o);
        if (axis === "x") p.position.set(sign * 0.69, a * o, b * o);
        if (axis === "z") p.position.set(a * o, b * o, sign * 0.69);
        p.scale.set(1, 1, 1); d.add(p);
      });
      put(5, "y", 1); put(3, "z", 1); put(4, "x", 1); put(2, "x", -1); put(1, "y", -1); put(6, "z", -1);
      d.position.set(...pos); d.rotation.set(...rot); g.add(d);
    };
    die(0xf2f2f2, pipR, [-0.75, -0.2, 0.2], [0.5, 0.6, 0.15]);
    die(RED, mat(0xffffff, { emissive: 0x666666 }), [0.95, 0.75, -0.4], [-0.35, -0.5, 0.4]);
    const t = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.02, 12, 200), mat(GRAY)); t.rotation.set(1.3, 0.2, 0); g.add(t);
  },
  // 04 เงื่อนไข: จุดตัดสินใจ แยกเป็นสองทาง
  branch(g) {
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), redM()); node.scale.set(1, 1.15, 1); g.add(node); g.add(edges(node.geometry, 0xffffff, 0.5));
    const tm = mat(GRAY, { metalness: 0.7 });
    g.add(tube([new THREE.Vector3(-3, 0, 0), new THREE.Vector3(-1.6, 0, 0), new THREE.Vector3(-0.7, 0, 0)], 0.09, tm, false, 60));
    g.add(tube([new THREE.Vector3(0.6, 0.2, 0), new THREE.Vector3(1.4, 0.8, 0), new THREE.Vector3(2.3, 1.35, 0)], 0.09, mat(WHITE, { emissive: 0x444444 }), false, 60));
    g.add(tube([new THREE.Vector3(0.6, -0.2, 0), new THREE.Vector3(1.4, -0.8, 0), new THREE.Vector3(2.3, -1.35, 0)], 0.09, tm, false, 60));
    const yes = sphere(0.32, glowM()); yes.position.set(2.45, 1.45, 0); g.add(yes);
    const no = sphere(0.32, mat(DARK, { metalness: 0.7 })); no.position.set(2.45, -1.45, 0); g.add(no);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.02, 12, 160), mat(WHITE, { emissive: 0x555555 })); g.add(ring);
    g.rotation.set(0.25, -0.55, 0); g.position.x -= 0.45; g.scale.setScalar(0.82);
  },
  // 05 for loop: เกลียววนซ้ำ
  helix(g) {
    const pts = []; for (let i = 0; i <= 400; i++) { const t = i / 400 * Math.PI * 2 * 4; pts.push(new THREE.Vector3(Math.cos(t) * 1.15, i / 400 * 3.6 - 1.8, Math.sin(t) * 1.15)); }
    g.add(tube(pts, 0.11, redM(), false, 500));
    for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4 * Math.PI * 2 * 4; const s = sphere(0.2, i % 2 ? mat(WHITE, { emissive: 0x555555 }) : mat(DARK, { metalness: 0.7 })); s.position.set(Math.cos(t * 1) * 1.15, ((i + 0.5) / 4) * 3.6 - 1.8, Math.sin(t) * 1.15); g.add(s); }
    const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.4, 24), mat(GRAY, { metalness: 0.8 })); g.add(axis);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 32), glowM()); cone.position.y = 2.3; g.add(cone);
    g.rotation.set(0.15, 0, -0.18);
  },
  // 06 ลิสต์: ช่องข้อมูลเรียงกัน
  list(g) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const h = 0.55 + i * 0.32;
      const c = new THREE.Mesh(new RoundedBoxGeometry(0.72, h, 0.72, 4, 0.08), i === 3 ? redM() : mat(i % 2 ? 0x3a3a3e : 0xd9d9dc, { metalness: 0.3 }));
      c.position.set((i - 2) * 0.92, h / 2 - 1, 0); g.add(c);
      const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 32), i === 3 ? glowM() : mat(GRAY)); tag.position.set((i - 2) * 0.92, -1.25, 0.55); tag.rotation.x = Math.PI / 2; g.add(tag);
    }
    const plat = new THREE.Mesh(new RoundedBoxGeometry(5.1, 0.12, 1.4, 3, 0.05), mat(0x18181a)); plat.position.y = -1.07; g.add(plat);
    const br = mat(WHITE, { emissive: 0x666666 });
    [[-1, -2.55], [1, 2.55]].forEach(([s, x]) => {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), br); v.position.set(x, 0, 0); g.add(v);
      [1.2, -1.2].forEach((y) => { const hbar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), br); hbar.position.set(x - s * 0.15, y, 0); g.add(hbar); });
    });
    g.rotation.set(0.28, -0.42, 0); g.scale.setScalar(0.78); g.position.x -= 0.35;
  },
  // 07 while: วงวนไม่รู้จบ (เลขแปด)
  loop(g) {
    const pts = []; for (let i = 0; i < 300; i++) { const t = i / 300 * Math.PI * 2; const d = 1 + Math.sin(t) ** 2; pts.push(new THREE.Vector3(2.1 * Math.cos(t) / d, 2.1 * Math.sin(t) * Math.cos(t) / d, 0.35 * Math.sin(t))); }
    g.add(tube(pts, 0.2, redM(), true, 400));
    const inner = tube(pts.map((p) => p.clone().multiplyScalar(1.0)), 0.215, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.06 }), true, 200); g.add(inner);
    const s = sphere(0.24, mat(WHITE, { emissive: 0x666666 })); s.position.copy(pts[40]); s.position.z += 0.05; g.add(s);
    const s2 = sphere(0.17, mat(DARK, { metalness: 0.7 })); s2.position.copy(pts[190]); g.add(s2);
    g.rotation.set(0.55, -0.35, 0.1);
  },
  // 08 ดิกชันนารี/เซต: Venn diagram + กุญแจ
  venn(g) {
    const a = sphere(1.05, mat(RED, { transparent: true, opacity: 0.78, emissive: 0x330008 })); a.position.x = -0.62; g.add(a);
    const b = sphere(1.05, mat(0x9a9aa0, { transparent: true, opacity: 0.55, metalness: 0.2 })); b.position.x = 0.62; g.add(b);
    [-0.62, 0.62].forEach((x, i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.02, 12, 180), mat(i ? WHITE : RED, { emissive: i ? 0x555555 : 0x660010 })); r.position.x = x; r.rotation.x = 1.25; g.add(r); });
    const key = new THREE.Group();
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 16, 48), mat(WHITE, { metalness: 0.9, roughness: 0.2 })); key.add(bow);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 16), bow.material); shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.68; key.add(shaft);
    [0.85, 1.02].forEach((x) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.06), bow.material); t.position.set(x, -0.11, 0); key.add(t); });
    key.position.set(1.15, -1.45, 0.6); key.rotation.set(0.3, -0.4, 0.35); g.add(key);
    g.rotation.set(0.2, -0.3, 0);
  },
  // 09 ฟังก์ชัน: เฟือง
  gears(g) {
    const gear = (r, teeth, m) => {
      const s = new THREE.Shape(); const ri = r * 0.82;
      for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * Math.PI * 2; const rr = i % 4 < 2 ? r : ri; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
      const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.28, 0, Math.PI * 2, true); s.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8 }); geo.center();
      const mesh = new THREE.Mesh(geo, m); return mesh;
    };
    const g1 = gear(1.25, 14, redM()); g1.position.set(-0.55, 0.35, 0); g.add(g1);
    const g2 = gear(0.78, 9, mat(0x9a9aa0, { metalness: 0.75 })); g2.position.set(1.32, -0.62, 0.05); g2.rotation.z = 0.2; g.add(g2);
    const g3 = gear(0.5, 7, mat(DARK, { metalness: 0.8 })); g3.position.set(0.95, 1.35, -0.1); g.add(g3);
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 32), glowM()); ax.rotation.x = Math.PI / 2; ax.position.set(-0.55, 0.35, 0); g.add(ax);
    g.rotation.set(-0.18, 0.32, 0.05); g.position.x -= 0.2;
  },
  // 10 NumPy: เมทริกซ์ลูกบาศก์ 3×3×3
  matrix(g) {
    const geo = new RoundedBoxGeometry(0.62, 0.62, 0.62, 3, 0.07);
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const hot = (x === 1 && z === 1) || (y === 1 && x === -1 && z === 1) || (x === 0 && y === 0 && z === 1);
      const m = new THREE.Mesh(geo, hot ? redM() : mat((x + y + z) % 2 ? 0x3a3a3e : 0xcfcfd3, { metalness: 0.35 }));
      m.position.set(x * 0.78, y * 0.78, z * 0.78); g.add(m); const e = edges(geo, 0xffffff, 0.15); e.position.copy(m.position); g.add(e);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.7, 2.7), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.08 })); g.add(frame);
    g.rotation.set(0.5, -0.7, 0); g.scale.setScalar(0.88); g.position.x -= 0.25;
  }
};

window.renderCover = function (kind) {
  const W = 1280, H = 720;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(W, H);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  document.getElementById("stage").appendChild(r.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
  cam.position.set(0, 0.4, 13.5); cam.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(4, 6, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff3355, 2.4); rim.position.set(-6, 2, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xC1132F, 30, 20); fill.position.set(3.5, -3, 3); scene.add(fill);
  const env = new THREE.HemisphereLight(0xffffff, 0x220006, 0.6); scene.add(env);
  const g = new THREE.Group(); B[kind](g);
  const wrap = new THREE.Group(); wrap.add(g); wrap.position.set(3.55, 0.05, 0); scene.add(wrap);
  // ฝุ่นแสง
  const n = 140, pos = new Float32Array(n * 3);
  let seed = kind.length * 977; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd() * 16 - 4; pos[i * 3 + 1] = rnd() * 8 - 4; pos[i * 3 + 2] = rnd() * 4 - 3; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xbbbbbb, size: 0.035, transparent: true, opacity: 0.6 })));
  r.render(scene, cam);
  window.READY = true;
};
