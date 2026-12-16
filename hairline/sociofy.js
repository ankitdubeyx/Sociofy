/**
 * Sociofy Crest: Sociofy's stepped S-plinth cradling a spherical globe and
 * six staggered bridge bars inside an orbital track.
 */
const {
  Cam, circ, facing, fillet, fit, poly, proj, ringAt, rings, spring, stepS,
  tdone, tset, tval, tween, unproj, disposer, mk, place, pointer, prism, put,
  reflect, register, solid,
} = HL;

const N = 6, BAR_W = 10, BAR_D = 18, BAR_GAP = 14, BAR_X0 = -40;
const BAR_REST = [6, 9, 13, 16, 11, 8], BAR_LIFT = 26;
const GLOBE_U = 18, GLOBE_V = -46, GLOBE_Z0 = 15, GLOBE_R = 19, GLOBE_H = 30;

const makeLoop = (pts, radii, inset = 0) => {
  const f = fillet(pts, radii, 5);
  const cx = f.reduce((s, p) => s + p[0], 0) / f.length;
  const cy = f.reduce((s, p) => s + p[1], 0) / f.length;
  return f.map(([u, v]) => {
    const dx = u - cx, dy = v - cy, d = Math.hypot(dx, dy) || 1;
    return { u: u - (dx / d) * inset, v: v - (dy / d) * inset, nu: dx / d, nv: dy / d };
  });
};

const S_UP_PTS = [[-48, -68], [8, -76], [28, -56], [12, -26], [-22, -16], [-44, -36]];
const S_UP_RAD = [8, 10, 10, 8, 8, 10];
const S_LO_PTS = [[44, 18], [52, 52], [16, 74], [-34, 66], [-46, 36], [-18, 28], [16, 44], [24, 24]];
const S_LO_RAD = [9, 10, 12, 12, 10, 7, 7, 6];

const gCirc = (r, n = 22) => circ(r, n).map((q) => ({ ...q, u: q.u + GLOBE_U, v: q.v + GLOBE_V }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.84);
  fit(C, [
    [-58, -80, 0], [58, 78, 0], [-58, 78, 0], [58, -80, 0],
    [GLOBE_U, GLOBE_V, GLOBE_Z0 + GLOBE_H + 22],
    [0, 0, 8 + BAR_REST[3] + BAR_LIFT + 6],
  ], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // Dashed orbital track behind solids
  const orbitPts = circ(74, 36).map((q) => ({ u: q.u * 1.05, v: q.v * 0.92 }));
  mk("path", { d: poly(ringAt(P, orbitPts, 2)), class: "dash" }, g);

  const [brRing, brIn] = rings(-48, -14, 48, 14, 7, 1.4);
  reflect(svg, g, P, front, brRing, 0, 12);

  const beacons = [0.65, 2.35, 3.85, 5.45].map((ang, i) => {
    const d = mk("circle", { r: 1.8, class: "dot " + (i === 0 ? "m" : "off") }, g);
    place(d, P(Math.cos(ang) * 77.5, Math.sin(ang) * 68, 2));
    return d;
  });

  put(solid(g), prism(P, front, makeLoop(S_UP_PTS, S_UP_RAD), makeLoop(S_UP_PTS, S_UP_RAD, 2.2), 0, 14));

  // Four-tier stepped spherical globe
  const gSolids = [solid(g), solid(g), solid(g), solid(g)];
  const gSpecs = [
    [0.64, 0, 8], [0.94, 7, 16], [1.0, 15, 24], [0.68, 23, GLOBE_H],
  ].map(([k, zA, zB]) => [gCirc(GLOBE_R * k), gCirc(GLOBE_R * k - 1.4), zA, zB]);

  put(solid(g), prism(P, front, brRing, brIn, 0, 8));

  const bars = [];
  for (let i = 0; i < N; i++) {
    const x0 = BAR_X0 + i * BAR_GAP;
    const [bRing, bIn] = rings(x0, -BAR_D / 2, x0 + BAR_W, BAR_D / 2, 2.4, 1.1);
    const s = solid(g), dot = mk("circle", { r: 1.15, class: "dot off" }, g);
    bars.push({ i, cx: x0 + BAR_W / 2, bRing, bIn, s, dot, z: tween(BAR_REST[i]) });
  }

  put(solid(g), prism(P, front, makeLoop(S_LO_PTS, S_LO_RAD), makeLoop(S_LO_PTS, S_LO_RAD, 2.2), 0, 10));

  const globeZ = spring(0, { k: 100, c: 18, m: 1 });
  let lastGZ = -999;
  const drawGlobe = (dz) => {
    if (Math.abs(dz - lastGZ) < 0.01) return;
    lastGZ = dz;
    gSpecs.forEach(([rOut, rIn, zA, zB], idx) => {
      put(gSolids[idx], prism(P, front, rOut, rIn, GLOBE_Z0 + dz + zA, GLOBE_Z0 + dz + zB));
    });
  };

  const drawBar = (b, h) => {
    put(b.s, prism(P, front, b.bRing, b.bIn, 8, 8 + h));
    place(b.dot, P(b.cx, 0, 8 + h + 0.2));
  };

  drawGlobe(0);
  gSolids[3].sil.classList.add("hi");
  bars.forEach((b, i) => drawBar(b, BAR_REST[i]));

  const globeCenter = P(GLOBE_U, GLOBE_V, GLOBE_Z0 + GLOBE_H * 0.55);
  const hit = ([sx, sy]) => {
    if (Math.hypot(sx - globeCenter[0], sy - globeCenter[1]) < 36) return { kind: "globe", idx: -1 };
    const [wx, wy] = unproj(C, sx, sy, 16);
    if (Math.abs(wy) < 26 && wx > BAR_X0 - 12 && wx < BAR_X0 + (N - 1) * BAR_GAP + BAR_W + 12) {
      let best = -1, bestD = 999;
      bars.forEach((b, i) => { const d = Math.abs(wx - b.cx); if (d < bestD) { bestD = d; best = i; } });
      if (best >= 0 && bestD < 13) return { kind: "bar", idx: best };
    }
    return { kind: "rest", idx: -1 };
  };

  const B = register(stage, (dt, now) => {
    const gm = stepS(globeZ, dt);
    drawGlobe(globeZ.x);
    let bm = false;
    bars.forEach((b) => { drawBar(b, tval(b.z, now)); if (!tdone(b.z, now)) bm = true; });
    return gm || bm;
  });
  bag.add(B.unregister);

  let mode = "rest", activeIdx = -1;
  const applyTarget = (next) => {
    if (next.kind === mode && next.idx === activeIdx) return;
    const now = performance.now(), prev = activeIdx;
    mode = next.kind; activeIdx = next.idx;

    const isG = mode === "globe";
    globeZ.t = isG ? 16 : 0;
    gSolids[3].sil.classList.toggle("hi", mode === "rest" || isG);
    gSolids[2].sil.classList.toggle("hi", isG);

    const origin = activeIdx >= 0 ? activeIdx : (prev >= 0 ? prev : 2);
    bars.forEach((b, i) => {
      const dist = Math.abs(i - activeIdx);
      const lift = mode === "bar" ? (dist === 0 ? BAR_LIFT : dist === 1 ? 13 : dist === 2 ? 5 : 0) : 0;
      tset(b.z, BAR_REST[i] + lift, now, Math.abs(i - origin) * (stag * 0.65));
      const lit = mode === "bar" && i === activeIdx;
      b.s.sil.classList.toggle("hi", lit);
      b.dot.className.baseVal = "dot " + (lit ? "" : "off").trim();
    });

    beacons.forEach((d, i) => {
      const on = (isG && i === 0) || (mode === "bar" && i === activeIdx % beacons.length);
      d.className.baseVal = "dot " + (on ? "" : i === 0 && mode === "rest" ? "m" : "off").trim();
    });
    read.textContent = isG ? "crest" : mode === "bar" ? `bar 0${activeIdx + 1}` : "rest";
    B.wake();
  };

  bag.add(pointer(stage, { move: (p) => applyTarget(hit(p)), leave: () => applyTarget({ kind: "rest", idx: -1 }) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

hairline({
  name: "sociofy",
  means: "Sociofy's stepped S-plinth and globe crest: hovering lifts the bridge bars in wave or raises the crest.",
  rules: [1, 2, 4, 5, 8, 9],
  range: [0, 45, 90],
  tour: [[155, 178], [218, 162], [206, 86], null],
  mount,
});
