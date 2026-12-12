// The Hall of Echoes: Quillmoor's great hall, used for the graphics showcase.
import * as THREE from 'three';
import * as TX from './tex.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W2 = 12, L2 = 30, WALL = 14, R = 12;            // half-width, half-length, wall height, vault radius
export const TABLES = [{ x: -8, ink: 'ember' }, { x: -3.2, ink: 'tide' }, { x: 3.2, ink: 'star' }, { x: 8, ink: 'moss' }];
const TZ0 = -14, TZ1 = 22;                            // table ends

function std(c, o = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7, metalness: 0 }, o)); }
function shadowy(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }

export function buildHall(E) {
  const { scene } = E, root = new THREE.Group(); scene.add(root);
  const upd = [];
  scene.fog = new THREE.FogExp2(0x1a1630, 0.012);
  scene.background = new THREE.Color(0x07060c);

  // ------------------------------------------------------------ materials
  const wallT = TX.stone({ color: '#8c8276', rows: 6, soot: true, repeat: [10, 2.6], seed: 3 });
  const wallM = std(0xffffff, { map: wallT.map, normalMap: wallT.normalMap, roughnessMap: wallT.roughnessMap, normalScale: new THREE.Vector2(1.4, 1.4) });
  const trimT = TX.stone({ color: '#a79c8c', rows: 4, repeat: [1, 4], seed: 9, strength: 4 });
  const trimM = std(0xffffff, { map: trimT.map, normalMap: trimT.normalMap, roughnessMap: trimT.roughnessMap });
  const floorT = TX.stone({ color: '#4f4a52', color2: '#8a8278', floor: true, rows: 4, mortar: 3, bevel: 3, polish: true, repeat: [6, 15], seed: 21, strength: 3 });
  const floorM = std(0xffffff, { map: floorT.map, normalMap: floorT.normalMap, roughnessMap: floorT.roughnessMap, envMapIntensity: 1.4 });
  const woodT = TX.wood({ color: '#6a4424', repeat: [1, 8] }), woodM = std(0xffffff, { map: woodT.map, normalMap: woodT.normalMap, roughnessMap: woodT.roughnessMap });
  const darkWoodT = TX.wood({ color: '#3e2616', planks: 3, seed: 4, repeat: [1, 1] }), darkWoodM = std(0xffffff, { map: darkWoodT.map, normalMap: darkWoodT.normalMap, roughnessMap: darkWoodT.roughnessMap });
  const gold = std(0xd4a548, { metalness: 1, roughness: 0.28 }), iron = std(0x2a2a2e, { metalness: 0.9, roughness: 0.5 });

  // ------------------------------------------------------------ floor, carpet, walls
  const floor = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(W2 * 2, L2 * 2), floorM), false, true); floor.rotation.x = -Math.PI / 2; root.add(floor);
  const carpet = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 46), std(0xffffff, { map: TX.carpet(), roughness: 0.95 })), false, true);
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.012, 5); carpet.material.map.repeat.set(1, 3); root.add(carpet);
  for (const s of [-1, 1]) { const w = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(L2 * 2, WALL + 0.5), wallM), false, true); w.position.set(s * W2, WALL / 2, 0); w.rotation.y = -s * Math.PI / 2; root.add(w); }
  const endT = TX.stone({ color: '#857b70', rows: 6, soot: true, repeat: [4, 4.4], seed: 5 }), endM = std(0xffffff, { map: endT.map, normalMap: endT.normalMap, roughnessMap: endT.roughnessMap });
  for (const s of [-1, 1]) { const w = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(W2 * 2, WALL + R + 1), endM), false, true); w.position.set(0, (WALL + R + 1) / 2, s * L2); w.rotation.y = s > 0 ? Math.PI : 0; root.add(w); }

  // ------------------------------------------------------------ enchanted night-sky vault
  const skyU = { uT: { value: 0 }, uAurora: { value: 0 }, uFlood: { value: new THREE.Color(0, 0, 0) } };
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L2 * 2, 64, 1, true, -Math.PI / 2, Math.PI), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.DoubleSide, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vW; uniform float uT, uAurora; uniform vec3 uFlood;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
      void main(){
        float ang = atan(vW.x, vW.y-${WALL.toFixed(1)}); vec2 uv = vec2(ang*${R.toFixed(1)}, vW.z);
        float up = clamp((vW.y-${WALL.toFixed(1)})/${R.toFixed(1)}, 0., 1.);
        vec3 col = mix(vec3(.13,.07,.22), vec3(.02,.03,.10), up);
        // milky band and clouds
        float band = exp(-pow(uv.x*0.22 + sin(uv.y*0.05)*1.2, 2.)) * fbm(uv*0.25 + 3.);
        col += vec3(.18,.14,.32) * band;
        float cl = fbm(uv*0.07 + vec2(uT*0.012, uT*0.004)); col = mix(col, vec3(.16,.15,.24), smoothstep(.5,.85,cl)*.55);
        // stars (twinkling)
        vec2 g = uv*2.2; vec2 id = floor(g); vec2 f = fract(g)-.5; float r = h(id);
        vec2 o = vec2(h(id+3.1), h(id+7.7))-.5; float d = length(f - o*.7);
        float star = smoothstep(.06, 0., d) * step(.82, r) * (0.6 + 0.4*sin(uT*2. + r*40.));
        float big = smoothstep(.12, 0., d) * step(.985, r); col += vec3(1.,.95,.85)*(star*1.6 + big*2.5) * (1.-smoothstep(.55,.9,cl));
        // aurora ribbons for big spells
        float ar = sin(uv.x*0.35 + fbm(vec2(uv.y*0.05, uT*0.15))*5.) ; float rib = smoothstep(.75, 1., ar) * (0.5+0.5*fbm(vec2(uv.y*0.2, uT*0.3)));
        col += uAurora * rib * mix(vec3(.2,1.,.6), vec3(.7,.3,1.), fract(uv.y*0.02+uT*0.05)) * 1.6;
        col += uFlood;
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.rotation.x = -Math.PI / 2; sky.position.y = WALL; root.add(sky);
  upd.push((dt, t) => { skyU.uT.value = t; });

  // ------------------------------------------------------------ pilasters, ribs, sconces
  const flames = [];   // [x,y,z,scale] gathered for one instanced flame mesh
  const pilG = new THREE.BoxGeometry(1.1, WALL, 0.9), capG = new THREE.BoxGeometry(1.5, 0.5, 1.2), baseG = new THREE.BoxGeometry(1.5, 0.8, 1.3);
  const ribG = new THREE.TorusGeometry(R - 0.2, 0.32, 10, 48, Math.PI);
  for (let z = -24; z <= 24; z += 6) {
    for (const s of [-1, 1]) {
      const x = s * (W2 - 0.45);
      root.add(shadowy(new THREE.Mesh(pilG, trimM)).translateX(x).translateY(WALL / 2).translateZ(z));
      root.add(shadowy(new THREE.Mesh(capG, trimM)).translateX(x).translateY(WALL - 0.2).translateZ(z));
      root.add(shadowy(new THREE.Mesh(baseG, trimM)).translateX(x).translateY(0.4).translateZ(z));
      // iron torch sconce
      const sc = new THREE.Group(); sc.position.set(s * (W2 - 1.05), 5.2, z);
      sc.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.5, 8), iron));
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.25, 10), iron); cup.position.y = 0.35; sc.add(cup);
      root.add(sc); flames.push([s * (W2 - 1.05), 5.75, z, 2.6]);
    }
    const rib = shadowy(new THREE.Mesh(ribG, trimM), true, false); rib.position.set(0, WALL, z); root.add(rib);
  }
  // long ridge beam along the vault crown
  root.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, L2 * 2), trimM).translateY(WALL + R - 0.3));

  // ------------------------------------------------------------ stained-glass windows + moonbeams
  const winShape = new THREE.Shape(); const ww = 1.5, wh = 6.5; winShape.moveTo(-ww, 0); winShape.lineTo(-ww, wh); winShape.absarc(0, wh, ww, Math.PI, 0, true); winShape.lineTo(ww, 0); winShape.lineTo(-ww, 0);
  const winG = new THREE.ShapeGeometry(winShape, 24); { const p = winG.attributes.position, uv = winG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + ww) / (2 * ww), p.getY(i) / (wh + ww)); }
  const frameShape = new THREE.Shape(); frameShape.moveTo(-ww - 0.45, -0.4); frameShape.lineTo(-ww - 0.45, wh); frameShape.absarc(0, wh, ww + 0.45, Math.PI, 0, true); frameShape.lineTo(ww + 0.45, -0.4); frameShape.lineTo(-ww - 0.45, -0.4); frameShape.holes.push(winShape);
  const frameG = new THREE.ExtrudeGeometry(frameShape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 24 });
  const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uI: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float uT, uI; void main(){ float e = sin(vUv.x*3.14159); float a = pow(e,2.)*smoothstep(0.,.25,vUv.y)*(1.-vUv.y)*(0.8+0.2*sin(vUv.y*30.-uT*0.7+vUv.x*9.)); gl_FragColor = vec4(vec3(.55,.68,1.)*a*0.22*uI, 1.); }' });
  upd.push((dt, t) => { shaftMat.uniforms.uT.value = t; });
  const palettes = [['#2a4fb8', '#7a2fb0', '#1f8fa8', '#c8a23a'], ['#b8324a', '#c8a23a', '#2a4fb8', '#3a9a5a'], ['#1f8fa8', '#3a9a5a', '#c8a23a', '#7a2fb0']];
  const glassMats = [0, 1, 2].map(k => { const t = TX.stainedGlass({ seed: 5 + k, palette: palettes[k], center: ['#e8b84a', '#7ad0ff', '#c890ff'][k] }); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.3, side: THREE.DoubleSide }); });
  let wi = 0;
  for (let z = -21; z <= 21; z += 6) for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * (W2 - 0.05), 5.2, z); g.rotation.y = -s * Math.PI / 2;
    g.add(new THREE.Mesh(winG, glassMats[wi++ % 3]));
    const fr = shadowy(new THREE.Mesh(frameG, trimM), true, false); fr.position.z = -0.25; g.add(fr);
    // mullion + transom
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, wh + ww - 0.2, 0.2), trimM).translateY((wh + ww) / 2));
    root.add(g);
    if (s > 0) { // moonbeams slant in from the right-hand windows
      const A = V(W2 - 0.3, 9.5, z), B = V(W2 - 9.5, 0, z + 2.5), L = A.distanceTo(B), sg = new THREE.Group(); sg.position.copy(A); sg.lookAt(B);
      for (let k = 0; k < 2; k++) { const p = new THREE.PlaneGeometry(3.2, L); p.rotateX(Math.PI / 2); p.translate(0, 0, L / 2); const m = new THREE.Mesh(p, shaftMat); m.rotation.z = k * Math.PI / 2; m.renderOrder = 5; sg.add(m); }
      root.add(sg);
    }
  }
  // rose window over the dais
  const rose = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.MeshStandardMaterial({ map: TX.roseWindow(), emissiveMap: TX.roseWindow(), emissive: 0xffffff, emissiveIntensity: 1.35, roughness: 0.3 }));
  rose.position.set(0, 18.5, -L2 + 0.06); root.add(rose);
  const roseRim = shadowy(new THREE.Mesh(new THREE.TorusGeometry(5.35, 0.4, 12, 64), trimM), false, false); roseRim.position.copy(rose.position); root.add(roseRim);
  const roseSpot = new THREE.SpotLight(0xb090ff, 60, 34, 0.45, 0.6, 1.6); roseSpot.position.set(0, 18, -L2 + 1); roseSpot.target.position.set(0, 0, -18); root.add(roseSpot, roseSpot.target);

  // ------------------------------------------------------------ dais, head table, banners, braziers
  const daisM = std(0xffffff, { map: trimT.map, normalMap: trimT.normalMap, roughness: 0.6 });
  root.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(W2 * 2 - 2, 0.9, 8), daisM)).translateY(0.45).translateZ(-L2 + 4));
  for (let k = 0; k < 3; k++) root.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(8 - k * 0.6, 0.3 * (k + 1), 0.5), daisM)).translateY(0.15 * (k + 1)).translateZ(-L2 + 8.75 - k * 0.5 + 0.5));
  const head = new THREE.Group(); head.position.set(0, 0.9, -L2 + 5); root.add(head);
  head.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(16, 0.14, 1.5), woodM)).translateY(0.85));
  const cloth = shadowy(new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.7, 1.55), std(0x3a1a40, { roughness: 0.9 })), false, true); cloth.position.y = 0.5; head.add(cloth);
  const runner = new THREE.Mesh(new THREE.BoxGeometry(16.12, 0.08, 0.5), gold); runner.position.set(0, 0.88, 0); head.add(runner);
  // grand chairs
  for (let k = -3; k <= 3; k++) {
    const big = k === 0, ch = new THREE.Group(); ch.position.set(k * 2.2, 0, -1.4);
    ch.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(big ? 1.4 : 1, 0.15, 0.9), darkWoodM)).translateY(0.75));   // high seats: the teachers are filmed from the floor of the Hall
    const back = shadowy(new THREE.Mesh(new THREE.BoxGeometry(big ? 1.4 : 1, big ? 3.6 : 2.2, 0.18), darkWoodM)); back.position.set(0, big ? 2.3 : 1.6, -0.4); ch.add(back);
    if (big) { const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), std(0xb48cff, { emissive: 0xb48cff, emissiveIntensity: 2.2 })); orb.position.set(0, 4.3, -0.4); ch.add(orb); flames.push([0, 4.3 + 0.9, -L2 + 3.6, 0.01]); }
    head.add(ch);
  }
  // house banners on the front wall
  const banners = [];
  ['ember', 'tide', 'star', 'moss'].forEach((ink, k) => {
    const g = new THREE.PlaneGeometry(2.6, 6.5, 8, 18), m = new THREE.Mesh(g, std(0xffffff, { map: TX.banner(ink), side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, roughness: 0.85 }));
    m.position.set(-8.4 + k * 5.6 + (k > 1 ? 0 : 0), 8.6, -L2 + 0.4); shadowy(m, true, true); root.add(m);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), gold); rod.rotation.z = Math.PI / 2; rod.position.set(m.position.x, 11.9, -L2 + 0.45); root.add(rod);
    banners.push({ m, base: g.attributes.position.array.slice(), amp: 0.05, amp0: 0.05 });
  });
  // long banners hanging over each table
  TABLES.forEach((T, k) => {
    const g = new THREE.PlaneGeometry(1.6, 5, 6, 16), m = new THREE.Mesh(g, std(0xffffff, { map: TX.banner(T.ink), side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, roughness: 0.85 }));
    m.position.set(T.x, 14.3, -6); m.rotation.y = Math.PI / 2 * 0; root.add(m); banners.push({ m, base: g.attributes.position.array.slice(), amp: 0.12, amp0: 0.12 });
  });
  E.banners = banners;
  upd.push((dt, t) => banners.forEach((b, k) => { const p = b.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = b.base[i * 3 + 1], hang = (3.25 - y) / 6.5; p.setZ(i, b.base[i * 3 + 2] + Math.sin(t * 1.3 + y * 1.1 + k + b.base[i * 3] * 0.8) * b.amp * (0.3 + hang * 1.4)); } p.needsUpdate = true; b.m.geometry.computeVertexNormals(); }));

  // braziers with living fire
  const fireTex = TX.glowSprite('rgba(255,250,220,1)', 'rgba(255,140,40,0.6)');
  const fires = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(s * 6.2, 0.9, -L2 + 8.2); root.add(b);
    const bowl = new THREE.Mesh(new THREE.LatheGeometry([0, 0.9, 1.05, 0.95, 0.75, 0.2].map((r, i) => new THREE.Vector2(r || 0.01, i * 0.12)), 24), std(0x8a5a2a, { metalness: 0.9, roughness: 0.35 })); bowl.position.y = 1.3; b.add(shadowy(bowl));
    for (let k = 0; k < 3; k++) { const leg = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.4, 6), iron)); const a = k / 3 * Math.PI * 2; leg.position.set(Math.cos(a) * 0.45, 0.65, Math.sin(a) * 0.45); leg.rotation.z = Math.cos(a) * 0.25; leg.rotation.x = -Math.sin(a) * 0.25; b.add(leg); }
    const light = new THREE.PointLight(0xff8a3c, 14, 16, 1.6); light.position.y = 2.6; b.add(light);
    const sprites = []; for (let k = 0; k < 18; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: 0xff9a40, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); b.add(sp); sprites.push({ sp, ph: Math.random() }); }
    fires.push({ b, light, sprites });
  }
  upd.push((dt, t) => fires.forEach((f, fi) => { f.light.intensity = 12 + Math.sin(t * 13 + fi) * 1.5 + Math.sin(t * 7.3) * 1.5; f.sprites.forEach((s, k) => { const ph = (t * 0.9 + s.ph) % 1; s.sp.position.set(Math.sin(k * 2.1 + t) * 0.25 * (1 - ph), 1.9 + ph * 1.8, Math.cos(k * 1.7 + t) * 0.25 * (1 - ph)); const sc = (1 - ph) * 1.3 + 0.2; s.sp.scale.set(sc, sc * 1.4, 1); s.sp.material.opacity = (1 - ph) * 0.9; s.sp.material.color.setHSL(0.06 + (1 - ph) * 0.05, 1, 0.5 + (1 - ph) * 0.2); }); }));

  // ------------------------------------------------------------ the Founders' Quill over the Inking well
  const ped = new THREE.Group(); ped.position.set(0, 0, -17.5); root.add(ped);
  ped.add(shadowy(new THREE.Mesh(new THREE.LatheGeometry([[0.9, 0], [0.9, 0.2], [0.6, 0.35], [0.42, 0.5], [0.36, 1.1], [0.5, 1.25], [0.7, 1.35], [0.7, 1.45], [0, 1.45]].map(p => new THREE.Vector2(p[0], p[1])), 32), trimM)));
  const well = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.MeshPhysicalMaterial({ color: 0xbfd8ff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.35, clearcoat: 1, envMapIntensity: 2 }));
  well.position.y = 1.85; well.rotation.x = Math.PI; ped.add(well);
  const inkU = { uT: { value: 0 } };
  const ink = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; uniform float uT; void main(){ vec2 p=vUv-.5; float a=atan(p.y,p.x)+uT*.8, r=length(p); float s = sin(a*4. + r*18. - uT*2.); vec3 c = mix(vec3(.55,.1,.15), vec3(.1,.7,.7), .5+.5*sin(a*2.+uT)); c = mix(c, vec3(.6,.4,1.), .5+.5*sin(a*3.-uT*.7)); gl_FragColor = vec4(c*(0.25+0.6*smoothstep(.2,1.,s))*1.4, 1.); }' }));
  ink.rotation.x = -Math.PI / 2; ink.position.y = 1.72; ped.add(ink);
  const quill = makeQuill(); quill.position.set(0, 3.2, 0); ped.add(quill);
  const quillLight = new THREE.PointLight(0xffe3a0, 6, 8, 1.5); quillLight.position.set(0, 3, 0); ped.add(quillLight);
  upd.push((dt, t) => { inkU.uT.value = t; quill.position.y = 3.2 + Math.sin(t * 1.2) * 0.18; quill.rotation.y = t * 0.4; quill.rotation.z = 0.35 + Math.sin(t * 0.8) * 0.08; });

  // ------------------------------------------------------------ long tables, benches, place settings, food
  const tableTop = new THREE.BoxGeometry(1.3, 0.12, TZ1 - TZ0), benchTop = new THREE.BoxGeometry(0.42, 0.09, TZ1 - TZ0);
  const runnerM = {}; Object.entries(TX.INKS).forEach(([k, I]) => { runnerM[k] = std(I.a, { roughness: 0.85 }); });
  TABLES.forEach(T => {
    const zc = (TZ0 + TZ1) / 2;
    root.add(shadowy(new THREE.Mesh(tableTop, woodM)).translateX(T.x).translateY(0.8).translateZ(zc));
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, TZ1 - TZ0 - 0.4), runnerM[T.ink]); r.position.set(T.x, 0.87, zc); r.receiveShadow = true; root.add(r);
    for (const s of [-1, 1]) root.add(shadowy(new THREE.Mesh(benchTop, woodM)).translateX(T.x + s * 1.05).translateY(0.46).translateZ(zc));
    for (let z = TZ0 + 1; z < TZ1; z += 5) { for (const s of [-1, 1]) root.add(shadowy(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.75, 0.12), darkWoodM)).translateX(T.x + s * 0.5).translateY(0.38).translateZ(z)); }
  });
  // instanced tableware
  const plateG = new THREE.CylinderGeometry(0.19, 0.15, 0.03, 24), gobG = new THREE.LatheGeometry([[0.0, 0], [0.09, 0], [0.09, 0.015], [0.015, 0.04], [0.012, 0.14], [0.06, 0.18], [0.075, 0.27], [0.07, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 16);
  const seats = []; TABLES.forEach(T => { for (let z = TZ0 + 0.8; z < TZ1 - 0.5; z += 1.05) for (const s of [-1, 1]) seats.push({ x: T.x, s, z, ink: T.ink }); });
  const plates = new THREE.InstancedMesh(plateG, std(0xf2ece0, { roughness: 0.25 }), seats.length), gobs = new THREE.InstancedMesh(gobG, gold, seats.length);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
  seats.forEach((p, i) => { plates.setMatrixAt(i, M.compose(V(p.x + p.s * 0.38, 0.875, p.z), Q, S1)); gobs.setMatrixAt(i, M.compose(V(p.x + p.s * 0.2, 0.86, p.z + 0.3), Q, S1)); });
  plates.castShadow = gobs.castShadow = true; plates.receiveShadow = true; root.add(plates, gobs);
  // platters of fruit, loaves and pies down the middle
  const fruitG = new THREE.SphereGeometry(0.075, 12, 10), fruits = [];
  const platG = new THREE.CylinderGeometry(0.3, 0.24, 0.04, 24), plats = [];
  const loafG = new THREE.CapsuleGeometry(0.09, 0.22, 4, 10), loaves = [];
  const pieG = new THREE.CylinderGeometry(0.22, 0.2, 0.08, 20), pies = [];
  const candleSpots = [];
  TABLES.forEach(T => { for (let z = TZ0 + 1.6; z < TZ1 - 1; z += 2.4) {
    const kind = Math.round((z - TZ0) / 2.4) % 4;
    if (kind === 3) { candleSpots.push([T.x, z]); continue; }
    plats.push([T.x, 0.885, z]);
    if (kind === 0) for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; fruits.push([T.x + Math.cos(a) * 0.15, 0.96 + (k % 3) * 0.04, z + Math.sin(a) * 0.15, k]); } else if (kind === 1) loaves.push([T.x, 0.97, z]); else pies.push([T.x, 0.95, z]);
  } });
  const inst = (g, m, arr, f) => { const im = new THREE.InstancedMesh(g, m, arr.length); arr.forEach((p, i) => im.setMatrixAt(i, f ? f(p) : M.compose(V(p[0], p[1], p[2]), Q, S1))); im.castShadow = true; im.receiveShadow = true; root.add(im); return im; };
  inst(platG, gold, plats);
  const fruitIM = inst(fruitG, std(0xffffff, { roughness: 0.35 }), fruits); const fc = [0xc0262a, 0xf08a1a, 0x7cb82a, 0x6a2a8a, 0xe8c83a]; fruits.forEach((f, i) => fruitIM.setColorAt(i, new THREE.Color(fc[f[3] % fc.length])));
  inst(loafG, std(0xc8823a, { roughness: 0.75 }), loaves, p => M.compose(V(p[0], p[1], p[2]), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), S1));
  inst(pieG, std(0xd89a4a, { roughness: 0.7 }), pies);
  // candelabra on the tables
  candleSpots.forEach(([x, z]) => {
    const c = new THREE.Group(); c.position.set(x, 0.87, z); root.add(c);
    c.add(shadowy(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.12, 0.55, 10), gold)).translateY(0.27));
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 6, 16, Math.PI), gold); arm.rotation.z = Math.PI; arm.position.y = 0.55; c.add(arm);
    for (const dx of [-0.2, 0, 0.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), std(0xf4ead2, { roughness: 0.6 })); w.position.set(dx, dx ? 0.66 : 0.78, 0); c.add(w); flames.push([x + dx, 0.87 + (dx ? 0.8 : 0.92), z, 1]); }
  });

  // ------------------------------------------------------------ floating candles
  const NC = 170, fc2 = [];
  for (let i = 0; i < NC; i++) fc2.push({ x: (Math.random() * 2 - 1) * 10.5, y: 7 + Math.random() * 5, z: -26 + Math.random() * 50, ph: Math.random() * 6.28, h: 0.35 + Math.random() * 0.25 });
  const waxG = new THREE.CylinderGeometry(0.06, 0.065, 1, 10); waxG.translate(0, -0.5, 0);
  const wax = new THREE.InstancedMesh(waxG, std(0xf6ecd6, { roughness: 0.5, emissive: 0x3a2a10, emissiveIntensity: 0.4 }), NC); root.add(wax);
  const base = flames.length; fc2.forEach(c => flames.push([c.x, c.y + 0.07, c.z, 1]));
  // one instanced mesh for every flame in the hall
  const flameG = new THREE.SphereGeometry(0.045, 10, 8); flameG.scale(1, 2.3, 1);
  const flameIM = new THREE.InstancedMesh(flameG, new THREE.MeshBasicMaterial({ color: 0xffffff }), flames.length); root.add(flameIM);
  const fColor = new THREE.Color(), base0 = new THREE.Color(3.2, 1.7, 0.55);
  const flare = { amt: 0, col: new THREE.Color(1, 1, 1), rise: 0 };
  // halos that make the floating candles glow softly through the fog
  const haloTex = TX.glowSprite('rgba(255,230,170,0.9)', 'rgba(255,170,80,0.25)');
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x885522 }), NC); halos.renderOrder = 6; root.add(halos);
  const candleLights = [0, 1, 2, 3].map(k => { const l = new THREE.PointLight(0xffb060, 18, 22, 1.4); root.add(l); return l; });
  upd.push((dt, t) => {
    flare.amt = Math.max(0, flare.amt - dt * 0.35);
    const camQ = E.camera.quaternion, rise = flare.rise;
    fc2.forEach((c, i) => {
      const y = c.y + Math.sin(t * 0.7 + c.ph) * 0.18 + rise * (1.5 + Math.sin(c.ph) * 1.2);
      wax.setMatrixAt(i, M.compose(V(c.x, y, c.z), Q, V(1, c.h, 1)));
      halos.setMatrixAt(i, M.compose(V(c.x, y + 0.08, c.z), camQ, S1.clone().multiplyScalar(1 + flare.amt * 0.5)));
      flames[base + i][1] = y + 0.07;
    });
    wax.instanceMatrix.needsUpdate = true; halos.instanceMatrix.needsUpdate = true;
    flames.forEach((f, i) => {
      const fl = 0.85 + Math.sin(t * 17 + i * 1.7) * 0.08 + Math.sin(t * 9.1 + i) * 0.07, sc = f[3] * fl * (1 + flare.amt * 0.45);
      flameIM.setMatrixAt(i, M.compose(V(f[0], f[1] + Math.sin(t * 11 + i) * 0.006, f[2]), Q, V(sc, sc * (1 + Math.sin(t * 13 + i * 2) * 0.12), sc)));
      fColor.copy(base0).lerp(flare.col, Math.min(1, flare.amt)); flameIM.setColorAt(i, fColor);
    });
    flameIM.instanceMatrix.needsUpdate = true; flameIM.instanceColor.needsUpdate = true;
    candleLights.forEach((l, k) => { l.position.set(-7.5 + k * 5, 9.2, -16 + ((k * 13) % 4) * 9 + Math.sin(t * 0.3 + k) * 2); l.intensity = 16 + Math.sin(t * 8 + k * 3) * 1.6 + flare.amt * 10; l.color.copy(new THREE.Color(0xffb060)).lerp(flare.col.clone().multiplyScalar(0.4), Math.min(1, flare.amt)); });
  });

  // ------------------------------------------------------------ seated students (instanced, gently fidgeting)
  const kids = seats.filter((s, i) => (i * 7919) % 10 < 7 && !(s.x === 3.2 && s.s < 0 && s.z > 6 && s.z < 13));
  const robeG = new THREE.CylinderGeometry(0.17, 0.27, 0.75, 14); robeG.translate(0, 0.37, 0);
  const headG = new THREE.SphereGeometry(0.17, 18, 14), hairG = new THREE.SphereGeometry(0.185, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), scarfG = new THREE.TorusGeometry(0.13, 0.06, 8, 18); scarfG.rotateX(Math.PI / 2);
  const robes = new THREE.InstancedMesh(robeG, std(0x18161e, { roughness: 0.85 }), kids.length), heads = new THREE.InstancedMesh(headG, std(0xffffff, { roughness: 0.6 }), kids.length);
  const hairs = new THREE.InstancedMesh(hairG, std(0xffffff, { roughness: 0.75 }), kids.length), scarves = new THREE.InstancedMesh(scarfG, std(0xffffff, { roughness: 0.8 }), kids.length);
  const skins = [0xf3d2b5, 0xe8b894, 0xc98e66, 0x8d5a3b, 0x5e3a26, 0xf6dcc6], hairC = [0x2a1a12, 0x5a3418, 0x8a5a2a, 0xd8b060, 0x1a1210, 0xb04a20, 0x3a2a22];
  const kidState = kids.map((k, i) => ({ ...k, ph: Math.random() * 6.28, turn: 0, skin: skins[i % skins.length] }));
  kidState.forEach((k, i) => { heads.setColorAt(i, new THREE.Color(k.skin)); hairs.setColorAt(i, new THREE.Color(hairC[(i * 3) % hairC.length])); scarves.setColorAt(i, new THREE.Color(TX.INKS[k.ink].a).lerp(new THREE.Color(TX.INKS[k.ink].b), (i % 2) * 0.3)); });
  const eyeIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 10, 8), std(0x1a1410, { roughness: 0.2 }), kids.length * 2); root.add(eyeIM);
  [robes, heads, hairs, scarves].forEach(m => { m.castShadow = true; root.add(m); });
  E.kidMeshes = [robes, heads, hairs, scarves, eyeIM];
  E.kids = kidState;
  upd.push((dt, t) => {
    kidState.forEach((k, i) => {
      const x = k.x + k.s * 1.05, ry = k.s > 0 ? -Math.PI / 2 : Math.PI / 2, lean = Math.sin(t * 0.8 + k.ph) * 0.03;
      const look = k.look != null ? k.look : Math.sin(t * 0.25 + k.ph * 3) * 0.5;
      robes.setMatrixAt(i, M.compose(V(x, 0.5, k.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, lean)), S1));
      const hq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry + look, 0)), hy = 1.42 + Math.sin(t * 2 + k.ph) * 0.01 + (k.hop || 0);
      heads.setMatrixAt(i, M.compose(V(x, hy, k.z), hq, S1)); hairs.setMatrixAt(i, M.compose(V(x - Math.sin(ry + look) * 0.02, hy + 0.03, k.z - Math.cos(ry + look) * 0.02), hq, S1));
      scarves.setMatrixAt(i, M.compose(V(x, 1.2, k.z), Q, S1));
      for (const e of [-1, 1]) { const off = V(e * 0.065, 0.02, 0.15).applyQuaternion(hq); eyeIM.setMatrixAt(i * 2 + (e > 0 ? 1 : 0), M.compose(V(x + off.x, hy + off.y, k.z + off.z), hq, V(1, 1.3, 0.6))); }
      if (k.hop) k.hop = Math.max(0, k.hop - dt * 0.6);
    });
    [robes, heads, hairs, scarves, eyeIM].forEach(m => m.instanceMatrix.needsUpdate = true);
  });

  // ------------------------------------------------------------ great doors at the far end
  const doors = new THREE.Group(); doors.position.set(0, 0, L2 - 0.15); root.add(doors);
  const dShape = new THREE.Shape(); dShape.moveTo(-2.6, 0); dShape.lineTo(-2.6, 5); dShape.absarc(0, 5, 2.6, Math.PI, 0, true); dShape.lineTo(2.6, 0);
  const dG = new THREE.ExtrudeGeometry(dShape, { depth: 0.25, bevelEnabled: false, curveSegments: 24 }); const dm = shadowy(new THREE.Mesh(dG, darkWoodM)); dm.rotation.y = Math.PI; doors.add(dm);
  for (const y of [1.2, 3.4, 5.6]) doors.add(new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.18, 0.1), iron).translateY(y).translateZ(-0.32));
  doors.add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 7.4, 0.3), iron).translateY(3.7).translateZ(-0.3));
  for (const s of [-0.5, 0.5]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 20), gold); ring.position.set(s, 2.6, -0.4); doors.add(ring); }

  // ------------------------------------------------------------ dust motes drifting in the moonbeams
  const ND = 700, dp = new Float32Array(ND * 3); for (let i = 0; i < ND; i++) { dp[i * 3] = (Math.random() * 2 - 1) * 11; dp[i * 3 + 1] = Math.random() * 13; dp[i * 3 + 2] = (Math.random() * 2 - 1) * 28; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.07, map: TX.glowSprite(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xb8c8ff, opacity: 0.7 })); root.add(dust);
  upd.push((dt, t) => { for (let i = 0; i < ND; i++) { dp[i * 3 + 1] += Math.sin(t * 0.3 + i) * 0.002 - 0.0015; dp[i * 3] += Math.cos(t * 0.2 + i * 0.7) * 0.002; if (dp[i * 3 + 1] < 0) dp[i * 3 + 1] = 13; } dg.attributes.position.needsUpdate = true; });

  // ------------------------------------------------------------ lights
  scene.add(new THREE.HemisphereLight(0x6a6aa8, 0x2a1a14, 0.55));
  const moon = new THREE.DirectionalLight(0x9fb4ff, 1.1); moon.position.set(30, 26, 6); moon.target.position.set(0, 0, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(E.isTouch ? 1024 : 2048, E.isTouch ? 1024 : 2048); const sc = moon.shadow.camera; sc.left = -32; sc.right = 32; sc.top = 20; sc.bottom = -20; sc.near = 5; sc.far = 80; moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.04;
  scene.add(moon, moon.target);
  const front = new THREE.PointLight(0xffc880, 22, 30, 1.3); front.position.set(0, 7, -20); scene.add(front);

  // walkable area for the player
  function walkable(x, z) {
    if (x < -10.6 || x > 10.6 || z < -20.6 || z > 28.5) return false;
    for (const T of TABLES) if (Math.abs(x - T.x) < 1.55 && z > TZ0 - 0.4 && z < TZ1 + 0.4) return false;
    if (Math.hypot(x, z + 17.5) < 1.3) return false;
    return true;
  }
  return { root, update: (dt, t) => upd.forEach(f => f(dt, t)), sky: skyU, flare, walkable, kids: kidState, shaft: shaftMat, quill, front };
}

// a glowing feather quill
export function makeQuill(scale = 1) {
  const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.35, 0.4, 0.42, 1.4, 0.05, 2.4); sh.bezierCurveTo(-0.25, 1.6, -0.3, 0.6, 0, 0);
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, '#fff6dc'); gr.addColorStop(0.5, '#f1d8ff'); gr.addColorStop(1, '#8a6ae8'); x.fillStyle = gr; x.fillRect(0, 0, 128, 512);
  x.strokeStyle = 'rgba(120,90,180,0.55)'; x.lineWidth = 2; for (let y = 0; y < 512; y += 9) { x.beginPath(); x.moveTo(64, y); x.lineTo(0, y - 30); x.moveTo(64, y); x.lineTo(128, y - 30); x.stroke(); }
  x.fillStyle = '#fff'; x.fillRect(61, 0, 6, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.ShapeGeometry(sh, 24); { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.3) / 0.72, p.getY(i) / 2.4); }
  const vane = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.5 }));
  vane.position.y = -0.9; g.add(vane);
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xd4a548, metalness: 1, roughness: 0.2, emissive: 0x553300 })); nib.position.y = -1.1; nib.rotation.z = Math.PI; g.add(nib);
  g.scale.setScalar(scale); return g;
}
