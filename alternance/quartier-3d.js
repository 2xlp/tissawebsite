/* TissAlternance 2027 : dioramas en 3D.
   quartier : 6 entreprises (une par domaine de la recherche rapide), Tissa au centre, chemin lumineux vers le bâtiment touché.
   ecole    : l'école de la page « écoles ».   seul : un bâtiment isolé (pour fabriquer les images des fiches).
   creer(hôte, { scene, choisi(clé, titre), fixe }) -> { va(clé), image() } */
import * as THREE from '../vendor/three/three.module.min.js';
import { tissa as faireTissa } from './tissa-3d.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, borne = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- briques de base ---------- */
const mat = (color, rough = .7, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...o });
function M(g, m, x, y, z, p) { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; }
function rbox(w, h, d, r = .05, s = 3) {
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const x = w / 2 - r, y = h / 2 - r, e = r * .01, p = new THREE.Shape();
  p.absarc(x, y, e, 0, PI / 2); p.absarc(-x, y, e, PI / 2, PI); p.absarc(-x, -y, e, PI, PI * 1.5); p.absarc(x, -y, e, PI * 1.5, PI * 2);
  const g = new THREE.ExtrudeGeometry(p, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: s, curveSegments: s });
  g.translate(0, 0, r - d / 2); return g;
}
function prisme(pts, d, r = .03) { const p = new THREE.Shape(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); const g = new THREE.ExtrudeGeometry(p, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2 }); g.translate(0, 0, r - d / 2); return g; }
function toile(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const lueurT = () => toile(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffffff66'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

function atelierDe(W) {
  /* palette partagée : peu de matériaux, donc peu de changements d'état */
  const P = {
    creme: mat('#fff3df', .8), nuit: mat('#1d2352', .5), pierre: mat('#dfe2ef', .9), fer: mat('#2a3066', .35, { metalness: .5 }), menthe: mat('#37c696', .5), mentheF: mat('#1c8f6b', .6),
    brique: mat('#c4573a', .85), ocre: mat('#f0b43c', .7), corail: mat('#e8694a', .6), bleu: mat('#3f6fd8', .45), tuile: mat('#b8482f', .8), bois: mat('#9a6238', .85), blanc: mat('#ffffff', .55), acier: mat('#c5cde2', .3, { metalness: .7 }),
    sol: mat('#939dd0', .92), route: mat('#39407a', .95), bande: mat('#eef1ff', .8), herbe: mat('#3f9d74', .95),
    allume: new THREE.MeshStandardMaterial({ color: '#ffc56b', emissive: '#ff9a2e', emissiveIntensity: .95, roughness: .4 }), eteint: mat('#44568f', .12, { metalness: .25 }),
    ampoule: new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd08a', emissiveIntensity: 3.2 })
  };
  const vitres = { allume: [], eteint: [], cadre: [] }, tmp = new THREE.Object3D(); let n = 0;
  /* fenêtres instanciées : une grille sur une face d'un bâtiment (cote = 0 devant, 1 droite, -1 gauche) */
  function fen(g, cote, z, y0, cols, rows, dx, dy, w, h, allume = .6, cadre = true) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const u = (c - (cols - 1) / 2) * dx, y = y0 + r * dy;
      tmp.position.set(cote ? cote * z : u, y, cote ? u : z); tmp.rotation.set(0, cote * PI / 2, 0); tmp.scale.set(w, h, .05); tmp.updateMatrix();
      const k = Math.sin((n++) * 12.9898 + 4.1) * 43758.5453, a = (k - Math.floor(k)) < allume;
      vitres[a ? 'allume' : 'eteint'].push([g, tmp.matrix.clone()]);
      if (cadre) { tmp.scale.set(w + .09, h + .09, .03); tmp.updateMatrix(); vitres.cadre.push([g, tmp.matrix.clone()]); }
    }
  }
  function poseVitres(seul) {
    const b = new THREE.BoxGeometry(1, 1, 1); W.updateMatrixWorld(true);
    for (const k in vitres) { const l = vitres[k].filter(e => !seul || e[0] === seul); if (!l.length) continue; const i = new THREE.InstancedMesh(b, k === 'cadre' ? P.creme : P[k], l.length); l.forEach((e, j) => i.setMatrixAt(j, e[1].clone().premultiply(e[0].matrixWorld))); i.receiveShadow = true; W.add(i); }
  }
  function store(g, larg, n, y, z, m1, m2, prof = .5) {
    const l = larg / n, H = .34, pas = 7;
    for (let k = 0; k < n; k++) {
      const p = [], id = [], x0 = -larg / 2 + k * l;
      for (let i = 0; i <= pas; i++) { const a = i / pas * PI / 2, q = [-H * (1 - Math.cos(a)), prof * Math.sin(a)]; p.push(x0, q[0], q[1], x0 + l, q[0], q[1]); if (i) { const b = i * 2; id.push(b - 2, b, b - 1, b - 1, b, b + 1); } }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(id); b.computeVertexNormals();
      const m = k % 2 ? m2 : m1; M(b, m, 0, y, z, g);
      const s = new THREE.Shape(); s.moveTo(-l / 2, 0); s.lineTo(-l / 2, -.05); s.absarc(0, -.05, l / 2, PI, 0, false); s.lineTo(l / 2, 0);
      M(new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false, curveSegments: 8 }), m, x0 + l / 2, y - H, z + prof - .02, g);
    }
  }
  function arbre(x, z, e = 1, g = W) {
    const a = new THREE.Group(); M(new THREE.CylinderGeometry(.045, .07, .5, 10), P.bois, 0, .25, 0, a);
    [[0, .82, 0, .34], [.2, .66, .08, .24], [-.19, .68, .05, .25], [.02, .68, .2, .22], [.02, 1.08, -.02, .22]].forEach((b, i) => M(new THREE.IcosahedronGeometry(b[3], 3), i % 2 ? P.herbe : P.mentheF, b[0], b[1], b[2], a));
    a.position.set(x, 0, z); a.scale.setScalar(e); g.add(a);
  }
  function porte(g, x, z, m, w = .42, h = .8) { M(rbox(w + .12, h + .08, .08, .02), P.creme, x, h / 2 + .02, z, g); M(rbox(w, h, .08, .02), m, x, h / 2, z + .03, g); M(rbox(w * .62, h * .42, .03, .01), P.allume, x, h * .64, z + .075, g); M(new THREE.SphereGeometry(.028, 10, 8), P.ocre, x + w * .34, h * .42, z + .09, g); }
  function lampe(x, z, glow, h = 1.35) { M(new THREE.CylinderGeometry(.028, .04, h, 10), P.fer, x, h / 2, z, W); const b = M(new THREE.SphereGeometry(.105, 18, 14), P.ampoule, x, h + .07, z, W); b.castShadow = false; M(new THREE.ConeGeometry(.15, .1, 16), P.fer, x, h + .2, z, W); glow(x, h + .07, z, .95, '#ffc978', .5); }
  return { P, fen, poseVitres, store, arbre, porte, lampe };
}

/* ---------- repère de carte ---------- */
function repere(couleur, e = 1) {
  const g = new THREE.Group(), pts = [];
  for (let i = 0; i <= 26; i++) { const t = i / 26; if (t < .42) { const k = t / .42; pts.push(new THREE.Vector2(.3 * Math.pow(k, .82) + .001, .62 * k)); } else { const a = (t - .42) / .58 * (PI * .5 + .42) - .42; pts.push(new THREE.Vector2(Math.max(.001, .335 * Math.cos(a)), .757 + .335 * Math.sin(a))); } }
  const c = M(new THREE.LatheGeometry(pts, 36), mat(couleur, .22, { emissive: couleur, emissiveIntensity: .28 }), 0, 0, 0, g); c.castShadow = false;
  const o = M(new THREE.SphereGeometry(.17, 24, 16), mat('#ffffff', .3, { emissive: '#ffffff', emissiveIntensity: .25 }), 0, .78, .27, g); o.scale.z = .6; o.castShadow = false;
  g.scale.setScalar(e); return g;
}

/* ---------- le quartier ---------- */
function quartier(W, A, glow) {
  const { P, fen, store, arbre, porte, lampe } = A, L = [];
  M(new THREE.CylinderGeometry(4.75, 4.6, .42, 96), mat('#5560a8', .85), 0, -.27, 0, W); M(new THREE.CylinderGeometry(4.86, 4.86, .12, 96), P.sol, 0, -.06, 0, W);
  const anneau = (a, b, m, y) => { const s = new THREE.Shape(); s.absarc(0, 0, b, 0, PI * 2); const h = new THREE.Path(); h.absarc(0, 0, a, 0, PI * 2, true); s.holes.push(h); const o = M(new THREE.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false, curveSegments: 72 }), m, 0, y, 0, W); o.rotation.x = -PI / 2; o.castShadow = false; };
  anneau(1.28, 1.98, P.route, -.006);
  for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, b = M(new THREE.BoxGeometry(.18, .012, .045), P.bande, Math.cos(a) * 1.63, .018, Math.sin(a) * 1.63, W); b.rotation.y = -a + PI / 2; b.castShadow = false; }
  [PI * .5, PI * 1.16, PI * 1.84].forEach(a => { for (let k = -2; k <= 2; k++) { const b = M(new THREE.BoxGeometry(.6, .014, .085), P.bande, Math.cos(a + k * .1) * 1.63, .02, Math.sin(a + k * .1) * 1.63, W); b.rotation.y = -a - k * .1; b.castShadow = false; } });
  /* la place de Tissa */
  M(new THREE.CylinderGeometry(1.24, 1.28, .1, 64), P.pierre, 0, .03, 0, W); M(new THREE.CylinderGeometry(1, 1.08, .16, 56), P.pierre, 0, .15, 0, W); M(new THREE.CylinderGeometry(.84, .9, .62, 56), P.nuit, 0, .5, 0, W); M(new THREE.CylinderGeometry(.98, .92, .12, 56), P.menthe, 0, .86, 0, W); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; M(new THREE.SphereGeometry(.035, 8, 6), P.ampoule, Math.cos(a) * .89, .5, Math.sin(a) * .89, W).castShadow = false; }
  function bat(k, titre, x, z, r, h, couleur, chemin, f) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; W.add(g); g.updateMatrixWorld(true); f(g); const p = repere(couleur, .82); p.position.set(x, h + .16, z); W.add(p); g.traverse(o => { o.userData.k = k; }); p.traverse(o => { o.userData.k = k; }); L.push({ k, titre, g, p, y: h + .16, chemin: chemin.map(q => V(q[0], .07, q[1])) }); }

  bat('informatique', 'Informatique', -2.75, -2.05, .5, 3.95, '#4f8dff', [[-.95, -.5], [-1.45, -1.05], [-1.95, -1.05]], g => {
    M(rbox(1.75, 3.5, 1.6, .09, 5), P.bleu, 0, 1.77, 0, g); M(rbox(1.92, .34, 1.78, .06), P.nuit, 0, .17, 0, g); M(rbox(1.86, .12, 1.7, .05), P.creme, 0, 3.55, 0, g);
    fen(g, 0, .8, .92, 4, 5, .39, .54, .29, .4, .62, false); fen(g, 1, .875, .92, 3, 5, .44, .54, .3, .4, .5, false); fen(g, -1, .875, .92, 3, 5, .44, .54, .3, .4, .5, false);
    porte(g, 0, .87, P.nuit, .5, .5); M(rbox(.5, .22, .42, .04), P.acier, -.45, 3.72, -.2, g); M(new THREE.CylinderGeometry(.015, .015, .6, 8), P.acier, .5, 3.88, -.3, g);
    const d = M(new THREE.SphereGeometry(.2, 20, 10, 0, PI * 2, 0, PI / 2.4), P.acier, .1, 3.72, .1, g); d.rotation.set(-2.2, 0, .4);
  });
  bat('compta', 'Compta / gestion', .1, -3.05, 0, 2.62, '#f0b43c', [[.05, -1], [.1, -1.6], [.1, -2.15]], g => {
    M(rbox(2.15, 2.2, 1.35, .06, 4), P.creme, 0, 1.1, 0, g); M(rbox(2.3, .13, 1.5, .05), P.ocre, 0, 2.24, 0, g); M(rbox(2.25, .1, 1.42, .04), P.ocre, 0, .84, 0, g);
    fen(g, 0, .68, 1.24, 4, 2, .47, .58, .28, .4, .7); fen(g, 1, 1.08, 1.24, 2, 2, .5, .58, .28, .4, .4); fen(g, -1, 1.08, 1.24, 2, 2, .5, .58, .28, .4, .4); fen(g, 0, .68, .42, 2, 1, 1.35, 1, .5, .44, 1);
    porte(g, 0, .68, P.mentheF, .44, .66); [-.36, .36].forEach(x => M(new THREE.CylinderGeometry(.05, .06, .74, 14), P.blanc, x, .39, .86, g)); M(rbox(.98, .09, .4, .03), P.blanc, 0, .78, .84, g); M(rbox(.5, .3, .4, .04), P.pierre, .6, 2.44, -.2, g);
  });
  bat('maintenance', 'Maintenance / industrie', 2.85, -1.95, -.5, 2.05, '#e8694a', [[.95, -.5], [1.45, -1], [2, -1]], g => {
    M(rbox(2.2, 1.3, 1.65, .05), P.brique, 0, .65, 0, g); M(rbox(2.3, .16, 1.75, .04), P.pierre, 0, .08, 0, g);
    for (let i = 0; i < 3; i++) { const x = -.735 + i * .735; M(prisme([[-.34, 0], [.34, 0], [.34, .46]], 1.6), P.nuit, x, 1.3, 0, g); }
   
    M(rbox(1.02, .92, .06, .02), P.creme, -.38, .5, .83, g); for (let i = 0; i < 5; i++) M(rbox(.9, .13, .05, .02), P.acier, -.38, .16 + i * .165, .87, g);
    porte(g, .7, .83, P.corail, .36, .7); M(new THREE.CylinderGeometry(.13, .17, 1.5, 20), P.brique, .78, 1.7, -.5, g); M(new THREE.TorusGeometry(.14, .035, 8, 22), P.creme, .78, 2.44, -.5, g).rotation.x = PI / 2;
    const e = new THREE.Group(); e.position.set(.38, 1.14, .87); g.add(e); M(new THREE.TorusGeometry(.14, .05, 10, 24), P.ocre, 0, 0, 0, e); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; M(rbox(.07, .09, .07, .01), P.ocre, Math.cos(a) * .2, Math.sin(a) * .2, 0, e).rotation.z = a - PI / 2; } fen(g, 1, 1.11, .75, 2, 1, .62, 1, .36, .4, .8);
    [['#f0b43c', 0], ['#37c696', .24]].forEach(c => M(new THREE.CylinderGeometry(.1, .1, .28, 18), mat(c[0], .5), 1.28, .14, .45 + c[1], g));
  });
  bat('rh', 'Ressources humaines', -3.3, .95, .62, 1.88, '#b98be0', [[-1, .3], [-1.65, .62], [-2.35, 1.2]], g => {
    M(rbox(1.7, 1.05, 1.3, .05), P.creme, 0, .52, 0, g); M(prisme([[-.98, 0], [.98, 0], [0, .72]], 1.5), P.tuile, 0, 1.05, 0, g); M(prisme([[-.72, 0], [.72, 0], [0, .53]], 1.56, .02), P.creme, 0, 1.08, 0, g);
    fen(g, 0, .66, .6, 2, 1, .98, 1, .34, .42, 1); fen(g, 1, .86, .6, 2, 1, .56, 1, .3, .42, .5); fen(g, -1, .86, .6, 2, 1, .56, 1, .3, .42, .5); porte(g, 0, .66, P.bleu, .36, .68);
    const r = M(new THREE.CylinderGeometry(.14, .14, .04, 28), P.allume, 0, 1.3, .79, g); r.rotation.x = PI / 2; M(rbox(.24, .5, .24, .03), P.brique, -.5, 1.56, -.3, g);
  });
  bat('marketing', 'Marketing / com', 3.3, .95, -.62, 1.72, '#ff7fa8', [[1, .3], [1.65, .62], [2.35, 1.2]], g => {
    M(rbox(1.75, .95, 1.3, .07), P.corail, 0, .47, 0, g); M(rbox(1.35, .5, 1.05, .07), P.creme, -.12, 1.17, -.05, g); M(rbox(1.88, .09, 1.42, .03), P.creme, 0, .95, 0, g);
    M(rbox(.98, .58, .05, .02), P.creme, -.27, .5, .65, g); M(rbox(.88, .48, .05, .02), P.allume, -.27, .5, .68, g); porte(g, .56, .66, P.nuit, .34, .68); fen(g, 0, .49, 1.18, 3, 1, .42, 1, .28, .24, .9); fen(g, 1, .88, .52, 2, 1, .56, 1, .32, .38, .5);
    const m = new THREE.Group(); m.position.set(.68, 1.22, .28); m.rotation.set(0, .5, .22); g.add(m); const c = M(new THREE.CylinderGeometry(.2, .07, .36, 24, 1, true), mat('#fff3df', .5, { side: 2 }), 0, 0, 0, m); c.rotation.z = -PI / 2; const q = M(new THREE.CylinderGeometry(.075, .075, .14, 18), P.ocre, -.24, 0, 0, m); q.rotation.z = PI / 2;
  });
  bat('commerce', 'Commerce / vente', 0, 3.05, 0, 1.5, '#37c696', [[.55, .95], [1.15, 1.3], [1.5, 2.3], [1.42, 3.55], [.62, 3.98]], g => {
    M(rbox(2.25, 1.22, 1.2, .05), P.mentheF, 0, .61, 0, g); M(rbox(2.4, .12, 1.34, .04), P.creme, 0, 1.25, 0, g); M(rbox(2.05, .26, .08, .03), P.nuit, 0, 1.07, .62, g);
    for (let i = 0; i < 3; i++) M(new THREE.SphereGeometry(.05, 12, 10), P.ampoule, -.3 + i * .3, 1.07, .68, g);
    M(rbox(1.3, .66, .06, .02), P.creme, -.34, .5, .6, g); M(rbox(1.2, .56, .06, .02), P.allume, -.34, .5, .63, g); porte(g, .72, .6, P.menthe, .38, .74); store(g, 2.15, 9, .97, .62, P.menthe, P.creme, .42);
    [['#f0b43c', -.72, .2], ['#e8694a', -.4, .28], ['#3f6fd8', -.05, .18]].forEach(c => M(rbox(.2, c[2], .12, .02), mat(c[0], .6), c[1], .24 + c[2] / 2, .72, g));
    M(rbox(.34, .16, .34, .03), P.pierre, .55, 1.39, -.15, g);
  });
  [[-1.55, -3.75, 1.05], [1.75, -3.55, 1], [-4.1, -.65, .95], [4.12, -.6, 1], [-2.35, 2.95, 1.05], [2.45, 2.95, .95], [-1.75, 3.7, .72], [-4.15, 2.1, .6]].forEach(a => arbre(...a));
  [[-1.02, 2.12], [2.25, 1.98], [-2.12, -.4], [2.15, -.35]].forEach(a => lampe(a[0], a[1], glow));
  [[2.1, 3.45, .4], [-2.75, 2.2, -.7]].forEach(b => { const g = new THREE.Group(); g.position.set(b[0], 0, b[1]); g.rotation.y = b[2]; W.add(g); M(rbox(.62, .05, .2, .02), P.bois, 0, .2, 0, g); M(rbox(.62, .16, .04, .02), P.bois, 0, .36, -.1, g); [-.22, .22].forEach(x => M(rbox(.05, .2, .18, .02), P.fer, x, .1, 0, g)); });
  { const v = new THREE.Group(); v.position.set(-1.38, .05, .98); v.rotation.y = -.62; W.add(v); M(rbox(.62, .17, .32, .06), P.ocre, 0, .15, 0, v); M(rbox(.34, .16, .28, .06), P.eteint, -.02, .29, 0, v); [[-.19, .16], [.19, .16], [-.19, -.16], [.19, -.16]].forEach(r => { const o = M(new THREE.CylinderGeometry(.075, .075, .05, 18), P.nuit, r[0], .075, r[1], v); o.rotation.x = PI / 2; }); [-.09, .09].forEach(z => { M(new THREE.SphereGeometry(.03, 10, 8), P.ampoule, .31, .16, z, v); }); }
  return { L, debut: 'commerce', tissa: [0, .95, -.08, 1.12], h: 4.1, larg: 5, cible: 1.28, yaw: -.16, max: 1.15, el: .54 };
}

/* ---------- l'école ---------- */
function ecole(W, A, glow) {
  const { P, fen, arbre, porte, lampe } = A, L = [];
  M(rbox(9.2, .4, 6.6, .18, 5), mat('#5560a8', .85), 0, -.28, .5, W); M(rbox(9.35, .12, 6.75, .05), P.sol, 0, -.06, .5, W);
  M(rbox(2.1, .03, 2.7, .01), mat('#c8cce0', .95), 0, .012, 2.45, W); [[-3, 2.5], [3, 2.5]].forEach(a => M(rbox(2.9, .05, 2.1, .02), P.herbe, a[0], .02, a[1], W));
  const g = new THREE.Group(); g.position.set(0, 0, -.6); W.add(g);
  [-2.75, 2.75].forEach(x => { M(rbox(2.9, 2.05, 1.9, .06), P.creme, x, 1.02, 0, g); M(rbox(3.06, .15, 2.06, .05), P.ocre, x, 2.08, 0, g); M(rbox(3, .1, 2, .04), P.pierre, x, .05, 0, g); M(rbox(2.98, .08, 1.98, .03), P.ocre, x, 1.05, 0, g); });
  for (const s of [-1, 1]) for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const u = new THREE.Group(); u.position.set(s * 2.78 + (c - 1.5) * .68, 0, 0); g.add(u); u.updateMatrixWorld(true); fen(u, 0, .96, .56 + r * 1.0, 1, 1, 1, 1, .42, .52, .72); }
  fen(g, 1, 4.2, .56, 2, 2, .8, 1, .42, .52, .5); fen(g, -1, 4.2, .56, 2, 2, .8, 1, .42, .52, .5);
  M(rbox(2.75, 2.75, 2.3, .06), P.brique, 0, 1.37, .15, g); M(prisme([[-1.62, 0], [1.62, 0], [0, .95]], 2.5), P.nuit, 0, 2.74, .15, g); M(prisme([[-1.22, 0], [1.22, 0], [0, .71]], 2.56, .02), P.creme, 0, 2.78, .15, g);
  { const h = toile(256, 256, x => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.strokeStyle = '#1d2352'; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { x.lineWidth = i % 3 ? 7 : 13; x.beginPath(); x.moveTo(0, -104); x.lineTo(0, -88); x.stroke(); x.rotate(PI / 6); } x.lineWidth = 15; x.beginPath(); x.moveTo(0, 0); x.lineTo(-44, -26); x.stroke(); x.lineWidth = 11; x.beginPath(); x.moveTo(0, 0); x.lineTo(30, -72); x.stroke(); });
    const c = M(new THREE.CylinderGeometry(.33, .33, .07, 40), P.ocre, 0, 3.05, 1.46, g); c.rotation.x = PI / 2; const d = M(new THREE.CircleGeometry(.28, 36), new THREE.MeshStandardMaterial({ map: h, emissiveMap: h, emissive: '#ffffff', emissiveIntensity: .55 }), 0, 3.05, 1.505, g); d.castShadow = false; }
  M(rbox(2.15, .4, .1, .04), P.nuit, 0, 2.35, 1.33, g);
  { const e = toile(1024, 190, (x, w, h) => { x.font = '800 128px "Schibsted Grotesk",Arial,sans-serif'; x.fillStyle = '#fff4dc'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Votre école', w / 2, h / 2 + 8); }); const m = M(new THREE.PlaneGeometry(2.05, .38), new THREE.MeshStandardMaterial({ map: e, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: .9, transparent: true }), 0, 2.35, 1.39, g); m.castShadow = false; }
  fen(g, 0, 1.31, 1.72, 3, 1, .72, 1, .42, .46, 1); [-.36, .36].forEach(x => porte(g, x, 1.32, P.mentheF, .58, 1.08));
  M(rbox(2, .1, .85, .03), P.blanc, 0, 1.33, 1.72, g); [-.86, .86].forEach(x => M(new THREE.CylinderGeometry(.075, .09, 1.3, 18), P.blanc, x, .67, 2, g)); for (let i = 0; i < 3; i++) M(rbox(2.2 - i * .1, .08, .95 - i * .24, .02), P.pierre, 0, .04 + i * .07, 1.85 - i * .05, g);
  /* cloche, mât, panneau d'affichage, vélos, bancs */
  M(new THREE.CylinderGeometry(.03, .04, 2.6, 12), P.acier, 2.2, 1.3, 2.6, W); { const d = new THREE.PlaneGeometry(.85, .5, 14, 1), a = d.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getX(i) * 6) * .06); d.computeVertexNormals(); M(d, mat('#37c696', .7, { side: 2 }), 2.66, 2.3, 2.6, W); }
  { const t = toile(512, 340, (x, w, h) => { x.fillStyle = '#fdfdff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d2352'; x.font = '800 44px "Schibsted Grotesk",Arial'; x.fillText('Suivi de la classe', 34, 66); ['#37c696', '#f0b43c', '#37c696', '#4f8dff'].forEach((c, i) => { x.fillStyle = '#e3e7f3'; x.beginPath(); x.roundRect(34, 100 + i * 56, 440, 34, 17); x.fill(); x.fillStyle = c; x.beginPath(); x.roundRect(34, 100 + i * 56, [440, 190, 440, 300][i], 34, 17); x.fill(); }); });
    const b = new THREE.Group(); b.position.set(-2.6, 0, 2.55); b.rotation.y = .3; W.add(b); [-.62, .62].forEach(x => M(rbox(.08, 1.3, .08, .02), P.bois, x, .65, 0, b)); M(rbox(1.5, 1, .1, .04), P.bois, 0, 1.05, 0, b); const e = M(new THREE.PlaneGeometry(1.34, .86), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .5 }), 0, 1.05, .06, b); e.castShadow = false; }
  [[-4.1, 3.2, 1.1], [4.1, 3.1, 1.15], [-4.15, 1.45, .9], [4.15, 1.4, .95], [3.35, 3.35, .65], [-1.75, 3.4, .6]].forEach(a => arbre(...a));
  [[-1.35, 1.75], [1.35, 1.75]].forEach(a => lampe(a[0], a[1], glow, 1.4));
  const p = repere('#37c696', 1.05); p.position.set(0, 3.95, -.45); W.add(p); L.push({ k: 'ecole', titre: 'Votre école', g, p, y: 3.95, chemin: [V(0, .07, 3.6), V(0, .07, 3), V(0, .07, 2.45)] }); g.traverse(o => { o.userData.k = 'ecole'; });
  return { L, debut: 'ecole', tissa: [1.3, .1, 2.9, .95], h: 4.9, larg: 5.75, cible: 1.7, yaw: -.26, max: .95, el: .4 };
}

export async function creer(hote, o = {}) {
  try { await document.fonts.load('800 60px "Schibsted Grotesk"'); } catch (e) {}
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!o.fixe });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.16; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .5, 80), W = new THREE.Group(); S.add(W);
  { const e = new THREE.Scene(), b = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new THREE.Color('#2a3270'); b('#ffffff', 4, 0, 8, 3, 9, 6); b('#ffd9a0', 3, 7, 3, 5, 4, 6); b('#9fc4ff', 3, -7, 3, 4, 4, 6); const p = new THREE.PMREMGenerator(R); S.environment = p.fromScene(e, .03).texture; S.environmentIntensity = .42; p.dispose(); }
  const LT = lueurT(), glow = (x, y, z, t, c, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: LT, color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, y, z); s.scale.setScalar(t); s.raycast = () => {}; W.add(s); return s; };
  const A = atelierDe(W), D = (o.scene === 'ecole' ? ecole : quartier)(W, A, glow);
  if (o.seul) { const b = D.L.find(q => q.k === o.seul), p = b.g.position; W.children.slice().forEach(c => { if (c !== b.g) W.remove(c); }); A.poseVitres(b.g); W.position.set(-p.x, 0, -p.z); const h = b.y; Object.assign(D, { h: h * 1.3, larg: 1.75, cible: h * .47, yaw: -b.g.rotation.y - .38, el: .3, seul: true }); } else A.poseVitres();
  S.add(new THREE.HemisphereLight('#aab8ff', '#3a3f80', .95));
  const lune = new THREE.DirectionalLight('#cdd6ff', 1.75); lune.position.set(-5, 9, 6.5); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); Object.assign(lune.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6, near: 1, far: 24 }); lune.shadow.bias = -.0004; lune.shadow.normalBias = .03; lune.shadow.radius = 4; S.add(lune);
  const chaud = new THREE.DirectionalLight('#ffbf7a', .9); chaud.position.set(7, 4, 5); S.add(chaud);
  (o.scene === 'ecole' ? [[0, 1.9, 3.1, 3], [-2.7, 1.6, 2.2, 3], [2.9, 1.6, 2.2, 3]] : [[-.4, 1.5, 4.9, 3], [-2, 1.6, .9, 3], [2.1, 1.6, .9, 3]]).forEach(l => { const p = new THREE.PointLight('#ffc27a', l[3], 5.5, 1.7); p.position.set(l[0], l[1], l[2]); W.add(p); });

  /* Tissa, modélisée en 3D, avec sa petite lumière */
  const T = faireTissa(THREE), pose = D.tissa; T.g.position.set(pose[0], pose[1], pose[2]); T.g.scale.setScalar(pose[3]); T.g.traverse(m => { m.raycast = () => {}; }); if (!D.seul) W.add(T.g);
  const lt = new THREE.PointLight('#e6ecff', 7, 4.5, 1.5); lt.position.set(pose[0] + .5, pose[1] + 1.5, pose[2] + 2); W.add(lt);

  /* chemin lumineux : des dalles qui s'allument l'une après l'autre */
  const NB = 18, dalles = [], gd = new THREE.CapsuleGeometry(.075, .07, 6, 14); gd.rotateX(PI / 2);
  for (let i = 0; i < NB; i++) { const m = new THREE.Mesh(gd, new THREE.MeshStandardMaterial({ color: '#19c78a', emissive: '#10d68e', emissiveIntensity: 1 })); m.raycast = () => {}; if (!D.seul) W.add(m); dalles.push(m); }
  const halo = glow(0, .12, 0, 1.3, '#1fd796', .4); let courbe = null, nd = NB, sel = null, choc = 0, rx = 0, ry = 0, temps = 0, bond = 0, vit = 0;
  function va(k, muet) {
    const b = D.L.find(q => q.k === k); if (!b) return; const nouveau = sel !== b; sel = b; vit = 5.2; if (nouveau) choc = 0; if (!muet && !calme) { T.saute(temps); const c = b.g.position; rx = borne(c.x / 3, -1, 1); ry = borne(c.z / 3, -1, 1); }
    courbe = new THREE.CatmullRomCurve3(b.chemin); nd = Math.min(NB, Math.max(4, Math.round(courbe.getLength() / .23))); dalles.forEach((d, i) => { const t = Math.min(1, (i + .5) / nd); d.position.copy(courbe.getPointAt(t)); d.rotation.y = Math.atan2(courbe.getTangentAt(t).x, courbe.getTangentAt(t).z); }); halo.position.copy(b.chemin[b.chemin.length - 1]).setY(.16);
    sale = true; if (!muet && o.choisi) o.choisi(k, b.titre);
  }

  let yaw = D.yaw, but = yaw, vis = true, sale = true, dist = 20, leger = false;
  function taille() { const w = hote.clientWidth, h = hote.clientHeight; if (!w || !h) return; R.setPixelRatio(leger ? 1 : Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; const t = Math.tan(12 * PI / 180); dist = Math.max((D.h * .86 + D.larg * .5) / 2 / t, D.larg / t / cam.aspect) + 1.2; cam.updateProjectionMatrix(); sale = true; }
  function image(t, dt) {
    const cible = but + (calme || g || o.fixe ? 0 : Math.sin(t / 3400) * .09); yaw += (cible - yaw) * (o.fixe ? 1 : 1 - Math.pow(.0015, dt));
    const el = D.el, y = D.cible; cam.position.set(Math.sin(-yaw) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(yaw) * Math.cos(el) * dist); cam.lookAt(0, y, 0);
    T.g.rotation.set(-.3, -yaw * .9, 0, 'YXZ'); T.vit(o.fixe ? 1 : calme ? 3 : t / 1000, rx, ry);
    choc = Math.min(1, choc + dt * 1.5); if (calme || o.fixe) choc = 1;
    if (vit || bond) { vit -= 19 * dt; bond += vit * dt; if (bond <= 0) { bond = 0; vit = vit < -1.4 ? -vit * .48 : 0; } }
    D.L.forEach((b, i) => { const s = b === sel, e = (s ? 1.18 : .74) * (o.scene === 'ecole' ? 1 : .92); b.p.scale.setScalar(lerp(b.p.scale.x, e, o.fixe ? 1 : .16)); b.p.position.y = b.y + (s ? (calme || o.fixe ? 0 : bond) : 0) + (calme || o.fixe ? 0 : Math.sin(t / 900 + i * 1.3) * .035); b.p.rotation.y = -yaw + (calme || o.fixe ? 0 : s ? bond * 3 : 0); });
    dalles.forEach((d, i) => { const q = (i + .5) / nd, on = i < nd && q <= choc, v = calme || o.fixe ? .6 : .5 + .5 * Math.sin(t / 210 - i * .75); d.visible = on; d.material.emissiveIntensity = .35 + v * 1.1; d.scale.setScalar(.85 + v * .3); });
    halo.material.opacity = choc >= 1 && !D.seul ? .38 : 0; R.render(S, cam); sale = false;
  }

  /* gestes : glisser pour tourner, toucher pour choisir */
  let g = null; const el = R.domElement, ray = new THREE.Raycaster();
  el.addEventListener('pointerdown', e => { g = { x: e.clientX, y: e.clientY, b: but, d: 0 }; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
  el.addEventListener('pointermove', e => { if (!g) return; g.d = Math.max(g.d, Math.hypot(e.clientX - g.x, e.clientY - g.y)); but = borne(g.b - (e.clientX - g.x) * -.0065, -D.max, D.max); sale = true; });
  el.addEventListener('pointerup', e => { if (g && g.d < 8) { const r = el.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObjects(W.children, true).find(q => q.object.userData.k); if (h) va(h.object.userData.k); } g = null; });
  el.addEventListener('pointercancel', () => { g = null; });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); R.setAnimationLoop(null); if (o.perdu) o.perdu(); });

  va(o.debut || D.debut, true); taille(); hote.append(el);
  if (o.fixe) { bond = vit = 0; image(0, 0); image(0, 0); }
  else {
    new ResizeObserver(taille).observe(hote); new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(hote);
    if (!calme) addEventListener('pointermove', e => { if (!vis || g) return; const b = hote.getBoundingClientRect(); if (!b.width) return; rx = borne((e.clientX - b.left - b.width / 2) / 420, -1, 1); ry = borne((e.clientY - b.top - b.height * .45) / 420, -1, 1); }, { passive: true });
    let der = 0, nb = 0, lent = 0;
    R.setAnimationLoop(t => {
      const e = t - der, dt = Math.min(.05, e / 1000 || 0); der = t; temps = t / 1000;
      if (!vis || document.hidden || !hote.clientWidth || (calme && !sale)) return;
      image(t, dt);
      /* téléphone lent : on baisse la définition et les ombres une fois pour toutes */
      if (nb < 90 && e < 200) { nb++; lent += e; if (nb === 90 && lent / 90 > 30) { leger = true; taille(); R.shadowMap.type = THREE.PCFShadowMap; lune.shadow.mapSize.set(1024, 1024); if (lune.shadow.map) { lune.shadow.map.dispose(); lune.shadow.map = null; } R.shadowMap.needsUpdate = true; } }
    });
  }
  return { va, tourne(d) { but = borne(but + d, -D.max, D.max); sale = true; }, image() { image(0, 0); return el.toDataURL('image/png'); } };
}
