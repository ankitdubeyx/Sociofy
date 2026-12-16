"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Card } from "@astryxdesign/core/Card";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { AspectRatio } from "@astryxdesign/core/AspectRatio";

/**
 * Interactive Hairline isometric figure adopted from the Sociofy S-globe mark.
 * Styled purely through Astryx theme tokens (--color-accent, --color-background-body,
 * --color-text-secondary, --color-border-emphasized).
 */
export function HairlineSociofy() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [readout, setReadout] = useState("rest");
  const [tourActive, setTourActive] = useState(true);
  const tourRef = useRef(true);

  useEffect(() => {
    tourRef.current = tourActive;
  }, [tourActive]);

  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const SVG_NS = "http://www.w3.org/2000/svg";
    const rad = (d: number) => (d * Math.PI) / 180;
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const r2 = (n: number) => Math.round(n * 100) / 100;

    type Pt2 = [number, number];
    type Pt3 = [number, number, number];
    interface RingPt {
      u: number;
      v: number;
      nu: number;
      nv: number;
    }

    function makeCam(azDeg: number, k: number, S: number) {
      const a = rad(azDeg);
      const ca = Math.cos(a),
        sa = Math.sin(a);
      const sk = Math.sqrt(Math.max(0, 1 - k * k));
      return { ca, sa, k, sk, S, ox: 0, oy: 0 };
    }

    function fitCam(C: ReturnType<typeof makeCam>, pts: Pt3[], cx: number, cy: number) {
      let x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity;
      for (const [x, y, z] of pts) {
        const sx = (x * C.ca - y * C.sa) * C.S;
        const sy = ((x * C.sa + y * C.ca) * C.k - z * C.sk) * C.S;
        if (sx < x0) x0 = sx;
        if (sx > x1) x1 = sx;
        if (sy < y0) y0 = sy;
        if (sy > y1) y1 = sy;
      }
      C.ox = cx - (x0 + x1) / 2;
      C.oy = cy - (y0 + y1) / 2;
    }

    function projCam(C: ReturnType<typeof makeCam>) {
      return (x: number, y: number, z: number): Pt2 => [
        r2(C.ox + (x * C.ca - y * C.sa) * C.S),
        r2(C.oy + ((x * C.sa + y * C.ca) * C.k - z * C.sk) * C.S),
      ];
    }

    function unprojCam(C: ReturnType<typeof makeCam>, sx: number, sy: number, z: number): Pt2 {
      const px = (sx - C.ox) / C.S;
      const py = ((sy - C.oy) / C.S + z * C.sk) / C.k;
      return [px * C.ca + py * C.sa, -px * C.sa + py * C.ca];
    }

    function facingCam(C: ReturnType<typeof makeCam>) {
      return (q: RingPt) => (q.nu * C.sa + q.nv * C.ca) * C.k > 0;
    }

    function circ(R: number, n = 22): RingPt[] {
      const out: RingPt[] = [];
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const ct = Math.cos(t),
          st = Math.sin(t);
        out.push({ u: R * ct, v: R * st, nu: ct, nv: st });
      }
      return out;
    }

    function rrect(u0: number, v0: number, u1: number, v1: number, r: number, n = 4): RingPt[] {
      const rr = Math.min(r, (u1 - u0) / 2, (v1 - v0) / 2);
      const pts: RingPt[] = [];
      const corners: [number, number, number][] = [
        [u1 - rr, v0 + rr, -Math.PI / 2],
        [u1 - rr, v1 - rr, 0],
        [u0 + rr, v1 - rr, Math.PI / 2],
        [u0 + rr, v0 + rr, Math.PI],
      ];
      for (const [cu, cv, a0] of corners) {
        for (let i = 0; i <= n; i++) {
          const a = a0 + (i / n) * (Math.PI / 2);
          const ca = Math.cos(a),
            sa = Math.sin(a);
          pts.push({ u: cu + rr * ca, v: cv + rr * sa, nu: ca, nv: sa });
        }
      }
      return pts;
    }

    function rings(x0: number, y0: number, x1: number, y1: number, r: number, b: number) {
      return [
        rrect(x0, y0, x1, y1, r, 4),
        rrect(x0 + b, y0 + b, x1 - b, y1 - b, Math.max(0.5, r - b), 4),
      ] as const;
    }

    function fillet(pts: Pt2[], radii: number[], n = 5): Pt2[] {
      const out: Pt2[] = [];
      const len = pts.length;
      for (let i = 0; i < len; i++) {
        const p0 = pts[(i - 1 + len) % len];
        const p1 = pts[i];
        const p2 = pts[(i + 1) % len];
        const d1x = p0[0] - p1[0],
          d1y = p0[1] - p1[1],
          l1 = Math.hypot(d1x, d1y) || 1;
        const d2x = p2[0] - p1[0],
          d2y = p2[1] - p1[1],
          l2 = Math.hypot(d2x, d2y) || 1;
        const r = Math.min(radii[i], l1 * 0.45, l2 * 0.45);
        const a: Pt2 = [p1[0] + (d1x / l1) * r, p1[1] + (d1y / l1) * r];
        const b: Pt2 = [p1[0] + (d2x / l2) * r, p1[1] + (d2y / l2) * r];
        for (let k = 0; k <= n; k++) {
          const t = k / n,
            mt = 1 - t;
          out.push([
            mt * mt * a[0] + 2 * mt * t * p1[0] + t * t * b[0],
            mt * mt * a[1] + 2 * mt * t * p1[1] + t * t * b[1],
          ]);
        }
      }
      return out;
    }

    function hull(points: Pt2[]): Pt2[] {
      const pts = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const cross = (o: Pt2, a: Pt2, b: Pt2) =>
        (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower: Pt2[] = [];
      for (const p of pts) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0)
          lower.pop();
        lower.push(p);
      }
      const upper: Pt2[] = [];
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0)
          upper.pop();
        upper.push(p);
      }
      lower.pop();
      upper.pop();
      return lower.concat(upper);
    }

    function run<T>(ring: T[], keep: (q: T) => boolean): T[] {
      const m = ring.length;
      let start = -1;
      for (let i = 0; i < m; i++) {
        if (keep(ring[i]) && !keep(ring[(i - 1 + m) % m])) {
          start = i;
          break;
        }
      }
      if (start < 0) return ring.filter(keep);
      const out: T[] = [];
      for (let k = 0; k < m; k++) {
        const q = ring[(start + k) % m];
        if (!keep(q)) break;
        out.push(q);
      }
      return out;
    }

    const poly = (pts: Pt2[]) =>
      pts.length ? `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join("L")}Z` : "";
    const open = (pts: Pt2[]) =>
      pts.length ? `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join("L")}` : "";

    const ringAt = (P: (x: number, y: number, z: number) => Pt2, ring: RingPt[], z: number) =>
      ring.map((q) => P(q.u, q.v, z));

    function prism(
      P: (x: number, y: number, z: number) => Pt2,
      front: (q: RingPt) => boolean,
      ring: RingPt[],
      inner: RingPt[],
      z0: number,
      z1: number
    ) {
      const sil = poly(hull(ringAt(P, ring, z0).concat(ringAt(P, ring, z1))));
      const rIn = run(inner, front);
      const crease = rIn.length > 1 ? open(ringAt(P, rIn, z1)) : poly(ringAt(P, inner, z1));
      return { sil, crease };
    }

    function easeLift(t: number) {
      const inv = 1 - t;
      return 1 - inv * inv * inv * (1 - 0.15 * t);
    }

    const mkTween = (v: number, dur = 680) => ({ v0: v, v1: v, t0: 0, dur });
    const tset = (tw: ReturnType<typeof mkTween>, to: number, now: number, delay = 0) => {
      if (tw.v1 === to) return;
      const cur = tval(tw, now);
      tw.v0 = cur;
      tw.v1 = to;
      tw.t0 = now + delay;
    };
    const tval = (tw: ReturnType<typeof mkTween>, now: number) => {
      if (prefersReduced || now >= tw.t0 + tw.dur) return tw.v1;
      if (now <= tw.t0) return tw.v0;
      return lerp(tw.v0, tw.v1, easeLift((now - tw.t0) / tw.dur));
    };
    const tdone = (tw: ReturnType<typeof mkTween>, now: number) =>
      prefersReduced || now >= tw.t0 + tw.dur;

    const mkSpring = (x: number) => ({ x, v: 0, t: x, k: 100, c: 18, m: 1 });
    const stepS = (sp: ReturnType<typeof mkSpring>, dt: number) => {
      if (prefersReduced) {
        sp.x = sp.t;
        sp.v = 0;
        return false;
      }
      const f = -sp.k * (sp.x - sp.t) - sp.c * sp.v;
      sp.v += (f / sp.m) * dt;
      sp.x += sp.v * dt;
      if (Math.abs(sp.x - sp.t) < 0.02 && Math.abs(sp.v) < 0.05) {
        sp.x = sp.t;
        sp.v = 0;
        return false;
      }
      return true;
    };

    const mkNode = (tag: string, attrs: Record<string, string | number>, parent: Element) => {
      const el = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      parent.appendChild(el);
      return el;
    };

    const makeSolid = (parent: Element) => {
      const grp = mkNode("g", {}, parent);
      const sil = mkNode("path", { class: "hl-sil" }, grp);
      const cr = mkNode("path", { class: "hl-lo hl-nf" }, grp);
      return { grp, sil, cr };
    };

    const putSolid = (s: ReturnType<typeof makeSolid>, paths: { sil: string; crease: string }) => {
      s.sil.setAttribute("d", paths.sil);
      s.cr.setAttribute("d", paths.crease);
    };

    const makeLoop = (pts: Pt2[], radii: number[], inset = 0): RingPt[] => {
      const f = fillet(pts, radii, 5);
      const cx = f.reduce((sum, p) => sum + p[0], 0) / f.length;
      const cy = f.reduce((sum, p) => sum + p[1], 0) / f.length;
      return f.map(([u, v]) => {
        const dx = u - cx,
          dy = v - cy,
          d = Math.hypot(dx, dy) || 1;
        return { u: u - (dx / d) * inset, v: v - (dy / d) * inset, nu: dx / d, nv: dy / d };
      });
    };

    const N = 6,
      BAR_W = 10,
      BAR_D = 18,
      BAR_GAP = 14,
      BAR_X0 = -40;
    const BAR_REST = [6, 9, 13, 16, 11, 8],
      BAR_LIFT = 26;
    const GLOBE_U = 18,
      GLOBE_V = -46,
      GLOBE_Z0 = 15,
      GLOBE_R = 19,
      GLOBE_H = 30;
    const STAG = 40;

    const S_UP_PTS: Pt2[] = [[-48, -68], [8, -76], [28, -56], [12, -26], [-22, -16], [-44, -36]];
    const S_UP_RAD = [8, 10, 10, 8, 8, 10];
    const S_LO_PTS: Pt2[] = [
      [44, 18], [52, 52], [16, 74], [-34, 66], [-46, 36], [-18, 28], [16, 44], [24, 24],
    ];
    const S_LO_RAD = [9, 10, 12, 12, 10, 7, 7, 6];

    const gCirc = (r: number, n = 22) =>
      circ(r, n).map((q) => ({ ...q, u: q.u + GLOBE_U, v: q.v + GLOBE_V }));

    const C = makeCam(45, 0.5, 1.84);
    fitCam(
      C,
      [
        [-58, -80, 0],
        [58, 78, 0],
        [-58, 78, 0],
        [58, -80, 0],
        [GLOBE_U, GLOBE_V, GLOBE_Z0 + GLOBE_H + 22],
        [0, 0, 8 + BAR_REST[3] + BAR_LIFT + 6],
      ],
      200,
      168
    );
    const P = projCam(C);
    const front = facingCam(C);

    svg.replaceChildren();
    const g = mkNode("g", {}, svg);

    const orbitPts = circ(74, 36).map((q) => ({ u: q.u * 1.05, v: q.v * 0.92, nu: q.nu, nv: q.nv }));
    mkNode("path", { d: poly(ringAt(P, orbitPts, 2)), class: "hl-dash hl-nf" }, g);

    const [brRing, brIn] = rings(-48, -14, 48, 14, 7, 1.4);

    const beacons = [0.65, 2.35, 3.85, 5.45].map((ang, i) => {
      const [bx, by] = P(Math.cos(ang) * 77.5, Math.sin(ang) * 68, 2);
      return mkNode("circle", { cx: bx, cy: by, r: 2, class: `hl-dot ${i === 0 ? "hl-dot-m" : "hl-dot-off"}` }, g);
    });

    putSolid(
      makeSolid(g),
      prism(P, front, makeLoop(S_UP_PTS, S_UP_RAD), makeLoop(S_UP_PTS, S_UP_RAD, 2.2), 0, 14)
    );

    const gSolids = [makeSolid(g), makeSolid(g), makeSolid(g), makeSolid(g)];
    const gSpecs: [RingPt[], RingPt[], number, number][] = (
      [
        [0.64, 0, 8],
        [0.94, 7, 16],
        [1.0, 15, 24],
        [0.68, 23, GLOBE_H],
      ] as [number, number, number][]
    ).map(([k, zA, zB]) => [gCirc(GLOBE_R * k), gCirc(GLOBE_R * k - 1.4), zA, zB]);

    putSolid(makeSolid(g), prism(P, front, brRing, brIn, 0, 8));

    const bars = Array.from({ length: N }, (_, i) => {
      const x0 = BAR_X0 + i * BAR_GAP;
      const [bRing, bIn] = rings(x0, -BAR_D / 2, x0 + BAR_W, BAR_D / 2, 2.4, 1.1);
      const s = makeSolid(g);
      const dot = mkNode("circle", { r: 1.4, class: "hl-dot hl-dot-off" }, g);
      return { i, cx: x0 + BAR_W / 2, bRing, bIn, s, dot, z: mkTween(BAR_REST[i]) };
    });

    putSolid(
      makeSolid(g),
      prism(P, front, makeLoop(S_LO_PTS, S_LO_RAD), makeLoop(S_LO_PTS, S_LO_RAD, 2.2), 0, 10)
    );

    const globeZ = mkSpring(0);
    let lastGZ = -999;

    const drawGlobe = (dz: number) => {
      if (Math.abs(dz - lastGZ) < 0.01) return;
      lastGZ = dz;
      gSpecs.forEach(([rOut, rIn, zA, zB], idx) => {
        putSolid(gSolids[idx], prism(P, front, rOut, rIn, GLOBE_Z0 + dz + zA, GLOBE_Z0 + dz + zB));
      });
    };

    const drawBar = (b: (typeof bars)[number], h: number) => {
      putSolid(b.s, prism(P, front, b.bRing, b.bIn, 8, 8 + h));
      const [dx, dy] = P(b.cx, 0, 8 + h + 0.2);
      b.dot.setAttribute("cx", String(dx));
      b.dot.setAttribute("cy", String(dy));
    };

    drawGlobe(0);
    gSolids[3].sil.classList.add("hl-hi");
    bars.forEach((b, i) => drawBar(b, BAR_REST[i]));

    const globeCenter = P(GLOBE_U, GLOBE_V, GLOBE_Z0 + GLOBE_H * 0.55);
    const hit = ([sx, sy]: Pt2) => {
      if (Math.hypot(sx - globeCenter[0], sy - globeCenter[1]) < 38)
        return { kind: "globe" as const, idx: -1 };
      const [wx, wy] = unprojCam(C, sx, sy, 16);
      if (Math.abs(wy) < 28 && wx > BAR_X0 - 14 && wx < BAR_X0 + (N - 1) * BAR_GAP + BAR_W + 14) {
        let best = -1,
          bestD = 999;
        bars.forEach((b, i) => {
          const d = Math.abs(wx - b.cx);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        if (best >= 0 && bestD < 14) return { kind: "bar" as const, idx: best };
      }
      return { kind: "rest" as const, idx: -1 };
    };

    let rafId = 0,
      lastTime = performance.now(),
      isRunning = false,
      isVisible = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const gm = stepS(globeZ, dt);
      drawGlobe(globeZ.x);
      let bm = false;
      bars.forEach((b) => {
        drawBar(b, tval(b.z, now));
        if (!tdone(b.z, now)) bm = true;
      });
      if ((gm || bm) && isVisible) {
        rafId = requestAnimationFrame(tick);
      } else {
        isRunning = false;
      }
    };

    const wake = () => {
      if (!isRunning && isVisible) {
        isRunning = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    let mode: "rest" | "bar" | "globe" = "rest",
      activeIdx = -1;

    const applyTarget = (next: { kind: "rest" | "bar" | "globe"; idx: number }) => {
      if (next.kind === mode && next.idx === activeIdx) return;
      const now = performance.now(),
        prev = activeIdx;
      mode = next.kind;
      activeIdx = next.idx;

      const isG = mode === "globe";
      globeZ.t = isG ? 16 : 0;
      gSolids[3].sil.classList.toggle("hl-hi", mode === "rest" || isG);
      gSolids[2].sil.classList.toggle("hl-hi", isG);

      const origin = activeIdx >= 0 ? activeIdx : prev >= 0 ? prev : 2;
      bars.forEach((b, i) => {
        const dist = Math.abs(i - activeIdx);
        const lift =
          mode === "bar" ? (dist === 0 ? BAR_LIFT : dist === 1 ? 13 : dist === 2 ? 5 : 0) : 0;
        tset(b.z, BAR_REST[i] + lift, now, Math.abs(i - origin) * (STAG * 0.65));
        const lit = mode === "bar" && i === activeIdx;
        b.s.sil.classList.toggle("hl-hi", lit);
        b.dot.setAttribute("class", `hl-dot ${lit ? "" : "hl-dot-off"}`.trim());
      });

      beacons.forEach((d, i) => {
        const on = (isG && i === 0) || (mode === "bar" && i === activeIdx % beacons.length);
        d.setAttribute(
          "class",
          `hl-dot ${on ? "" : i === 0 && mode === "rest" ? "hl-dot-m" : "hl-dot-off"}`.trim()
        );
      });

      setReadout(isG ? "crest" : mode === "bar" ? `bar 0${activeIdx + 1}` : "rest");
      wake();
    };

    const toSvgPt = (clientX: number, clientY: number): Pt2 => {
      const rect = svg.getBoundingClientRect();
      return [((clientX - rect.left) / rect.width) * 400, ((clientY - rect.top) / rect.height) * 320];
    };

    let userHovering = false;
    const onMove = (e: PointerEvent) => {
      userHovering = true;
      applyTarget(hit(toSvgPt(e.clientX, e.clientY)));
    };
    const onLeave = () => {
      userHovering = false;
      applyTarget({ kind: "rest", idx: -1 });
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    const tourStops: Pt2[] = [
      [155, 178],
      [218, 162],
      [206, 86],
    ];
    let step = 0;
    const tourTimer = !prefersReduced
      ? window.setInterval(() => {
          if (!tourRef.current || userHovering || !isVisible) return;
          if (step < tourStops.length) {
            applyTarget(hit(tourStops[step]));
            step++;
          } else {
            applyTarget({ kind: "rest", idx: -1 });
            step = 0;
          }
        }, 1900)
      : 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) wake();
      },
      { threshold: 0.1 }
    );
    io.observe(stage);

    return () => {
      cancelAnimationFrame(rafId);
      if (tourTimer) clearInterval(tourTimer);
      io.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      svg.replaceChildren();
    };
  }, []);

  return (
    <Card padding={4} elevation="low">
      <VStack gap={3}>
        <HStack justify="between" vAlign="center">
          <Text type="supporting" weight="medium" color="secondary">
            Sociofy Isometric Crest
          </Text>
          <HStack gap={2} vAlign="center">
            <Text type="code" color="accent" hasTabularNumbers aria-live="polite">
              {readout}
            </Text>
            <Button
              label={tourActive ? "Pause crest animation" : "Play crest animation"}
              isIconOnly
              size="sm"
              variant="secondary"
              icon={<Icon icon={tourActive ? Pause : Play} size="xsm" />}
              onClick={() => setTourActive((prev) => !prev)}
            />
          </HStack>
        </HStack>

        <AspectRatio ratio={5 / 4}>
          <VStack
            ref={stageRef}
            width="100%"
            height="100%"
            className="cursor-crosshair select-none overflow-hidden rounded-lg bg-[var(--color-background-body)]"
          >
            <svg
              ref={svgRef}
              viewBox="0 0 400 320"
              className="h-full w-full"
              role="img"
              aria-label="Interactive isometric Sociofy S-crest sculpture with six rising channel bars and geodesic globe"
            />
            <style>{`
              .hl-sil { fill: var(--color-background-body); stroke: var(--color-text-secondary); stroke-width: 1.15; stroke-linejoin: round; stroke-linecap: round; transition: stroke 220ms ease; }
              .hl-hi { stroke: var(--color-accent) !important; stroke-width: 1.55 !important; }
              .hl-lo { stroke: var(--color-border-emphasized); stroke-width: 0.9; stroke-linejoin: round; stroke-linecap: round; }
              .hl-nf { fill: none; }
              .hl-dash { stroke: var(--color-border-emphasized); stroke-width: 0.95; stroke-dasharray: 4 4; }
              .hl-dot { fill: var(--color-accent); transition: fill 220ms ease, opacity 220ms ease; }
              .hl-dot-m { fill: var(--color-text-secondary); }
              .hl-dot-off { fill: var(--color-border-emphasized); opacity: 0.65; }
            `}</style>
          </VStack>
        </AspectRatio>

        <Text type="supporting" color="secondary">
          Hover or tap across the bridge pillars and crest to inspect each layer.
        </Text>
      </VStack>
    </Card>
  );
}
