/* One 3D picture of a design whose parts can be picked. VIEW.make({id, text, onpick}) -> {el, show(ids, label)}.
   show([...]) paints those parts orange and fades the rest; a click on a part calls onpick(part id). Drag turns, buttons zoom.
   One shared WebGL renderer draws into the 2D canvas of each picture. Data: geo_b/map.json + geo_b/gNN.json (parts3d.py). */
"use strict";
const VIEW = (() => {
  const cache = {}, files = {}, HOT = 0xe0561b, REST = 0xd9d4c7;
  let gl = null, dead = false;
  const get = f => files[f] || (files[f] = fetch("g"+window.GP+"/geo_b/" + f + ".json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(e => { delete files[f]; throw e; }));
  function renderer() {
    if (gl || dead) return gl;
    try { gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setClearColor(0xfbfaf7); } catch (e) { dead = true; }
    return gl;
  }
  const u16 = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Uint16Array(a.buffer); };
  function load(id) {
    if (!cache[id]) cache[id] = get("map").then(m => get(m[id])).then(b => {
      const box = new THREE.Box3(), parts = b[id].parts.map(p => {
        const q = u16(p.v), v = new Float32Array(q.length);
        for (let i = 0; i < q.length; i++) v[i] = q[i] * p.s + p.o[i % 3];
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(v, 3)); g.setIndex(new THREE.BufferAttribute(u16(p.f), 1));
        const n = g.toNonIndexed(); n.computeVertexNormals(); n.computeBoundingBox(); box.union(n.boundingBox);
        return { id: p.id, g: n, e: new THREE.EdgesGeometry(g, 35) };
      });
      const k = [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z));
      return { parts, k, c: box.getCenter(new THREE.Vector3()), r: Math.max(box.getSize(new THREE.Vector3()).length() / 2, 1) };
    }).catch(e => { delete cache[id]; throw e; });
    return cache[id];
  }
  function make(o) {
    const wrap = document.createElement("div"), cv = document.createElement("canvas"), bar = document.createElement("div");
    wrap.className = "v3"; cv.className = "v3c"; bar.className = "v3b"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", o.text.alt); wrap.append(cv, bar);
    const st = { az: -.62, el: .42, z: 1 }; let D = null, sc = null, M = [], hot = new Set(), label = "", busy = false, cam = null;
    const btn = (txt, lab, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.title = lab; b.setAttribute("aria-label", lab); b.addEventListener("click", () => { f(); draw(); }); bar.append(b); };
    btn("+", o.text.zin, () => st.z = Math.min(st.z * 1.3, 8)); btn("−", o.text.zout, () => st.z = Math.max(st.z / 1.3, .5)); btn("⟲", o.text.reset, () => { st.az = -.62; st.el = .42; st.z = 1; });
    const fail = () => { const p = document.createElement("p"); p.className = "cmt"; p.textContent = o.text.off; wrap.replaceChildren(p); };
    function paint() {
      for (const m of M) { const on = hot.has(m.id), fade = hot.size > 0 && !on;
        m.mesh.material.color.setHex(on ? HOT : REST); m.mesh.material.opacity = fade ? .3 : 1; m.mesh.material.transparent = fade; m.mesh.material.depthWrite = !fade; m.mesh.material.needsUpdate = true;
        m.line.material.opacity = fade ? .22 : .6; }
      draw();
    }
    function draw() {
      if (!D || busy) return; busy = true;
      requestAnimationFrame(() => { busy = false; const w = cv.clientWidth, H = cv.clientHeight, g = renderer(); if (!w || !H || !g) return; const px = Math.min(devicePixelRatio || 1, 2);
        if (cv.width !== Math.round(w * px) || cv.height !== Math.round(H * px)) { cv.width = Math.round(w * px); cv.height = Math.round(H * px); }
        g.setPixelRatio(px); g.setSize(w, H, false);
        cam = new THREE.PerspectiveCamera(28, w / H, D.r / 50, D.r * 60); let dist = D.r * 1.12 / Math.sin(14 * Math.PI / 180) / Math.min(1, w / H);
        const aim = () => { cam.up.set(0, 0, 1); cam.position.set(D.c.x + dist * Math.cos(st.el) * Math.sin(-st.az), D.c.y - dist * Math.cos(st.el) * Math.cos(st.az), D.c.z + dist * Math.sin(st.el)); cam.lookAt(D.c); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); };
        aim(); for (let k = 0; k < 2; k++) { let m = 0; for (const q of D.k) { const n = q.clone().project(cam); m = Math.max(m, Math.abs(n.x) / .92, Math.abs(n.y) / .86); } dist *= m; aim(); } dist /= st.z; aim();
        g.render(sc, cam); const x = cv.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(g.domElement, 0, 0, cv.width, cv.height); x.setTransform(px, 0, 0, px, 0, 0);
        if (label) { x.font = "600 13px ui-monospace, Menlo, Consolas, monospace"; const tw = Math.min(x.measureText(label).width + 16, w - 20); x.fillStyle = "#b8410f"; x.fillRect(10, 10, tw, 24); x.fillStyle = "#fff"; x.textBaseline = "middle"; x.fillText(label, 18, 22.5, tw - 16); } });
    }
    let drag = null, moved = 0;
    cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved < 5) return; st.az += dx * .009; st.el = Math.max(-1.4, Math.min(1.5, st.el + dy * .009)); drag = [e.clientX, e.clientY]; draw(); });
    cv.addEventListener("pointercancel", () => drag = null);
    cv.addEventListener("pointerup", e => { const was = drag; drag = null; if (!was || moved >= 5 || !cam || !o.onpick) return; const b = cv.getBoundingClientRect(), r = new THREE.Raycaster();
      r.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const h = r.intersectObjects(M.map(m => m.mesh))[0]; o.onpick(h ? h.object.userData.id : null); });
    if (typeof THREE === "undefined" || !renderer()) fail();
    else load(o.id).then(d => { D = d; sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0x9a958a, .75)); const sun = new THREE.DirectionalLight(0xffffff, .55); sun.position.set(-.5, -1, 1.4); sc.add(sun);
      M = d.parts.map(p => { const mesh = new THREE.Mesh(p.g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide })), line = new THREE.LineSegments(p.e, new THREE.LineBasicMaterial({ color: 0x4b4a45, transparent: true })); mesh.userData.id = p.id; sc.add(mesh, line); return { id: p.id, mesh, line }; });
      new ResizeObserver(draw).observe(cv); paint(); }).catch(fail);
    return { el: wrap, show(ids, lab) { hot = new Set(ids); label = lab || ""; paint(); } };
  }
  return { make };
})();
