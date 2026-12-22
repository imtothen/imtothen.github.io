/* The Long Exponent: particle compositions for nine scenes.
   buildMainScenes(M, rand, textSampler) -> 9 scenes {pos, col, anim}.
   Groups (fractions of M), kept stable across scenes so morphs read as transformations:
     G1 16%  figures -> figures -> pyramid of people -> open book -> third gear -> city nodes -> inward spirals -> letters
     G2 14%  flame -> flame + sound rings -> cuneiform -> text lines on pages -> hot tooth edges -> arcs -> core -> bright letters
     G3 30%  fire glow -> speech arcs -> clay tablet -> page outlines -> gear bodies -> globe surface -> filaments -> letters
     G4 40%  stars + ground -> same -> dust -> stars + far pages -> worker grid -> atmosphere + stars -> freed drifters -> small worlds
*/
function buildMainScenes(M, rand, textSampler) {
  var OFFX = 0.35, PI = Math.PI, TAU = 2 * PI;
  var n1 = Math.floor(M * 0.16), n2 = Math.floor(M * 0.14), n3 = Math.floor(M * 0.30), n4 = M - n1 - n2 - n3;
  var R1 = [0, n1], R2 = [n1, n1 + n2], R3 = [n1 + n2, n1 + n2 + n3], R4 = [n1 + n2 + n3, M];

  var PAPER = [0.93, 0.90, 0.85], ORANGE = [1, 0.35, 0.12], EMBER = [1, 0.45, 0.15], RED = [0.7, 0.1, 0.04],
      CLAY = [0.85, 0.6, 0.35], STEEL = [0.55, 0.65, 0.78], ELEC = [0.35, 0.62, 1.0], VIOLET = [0.85, 0.82, 1.0],
      GOLD = [1, 0.82, 0.5];

  function gauss() { var u = rand() || 1e-9, v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function unit() { var z = 2 * rand() - 1, a = TAU * rand(), r = Math.sqrt(1 - z * z); return [r * Math.cos(a), z, r * Math.sin(a)]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rotM(ax, ay, az) {
    var ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay), cc = Math.cos(az), sc = Math.sin(az);
    return [cb * cc, sa * sb * cc - ca * sc, ca * sb * cc + sa * sc,
            cb * sc, sa * sb * sc + ca * cc, ca * sb * sc - sa * cc,
            -sb, sa * cb, ca * cb];
  }
  function app(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  function mk() { return { pos: new Float32Array(M * 3), col: new Float32Array(M * 4), anim: new Float32Array(M * 4) }; }
  // p = [x,y,z, r,g,b,a, type,p1,p2,p3]
  function put(sc, i, p) {
    var j = i * 3, k = i * 4;
    sc.pos[j] = p[0]; sc.pos[j + 1] = p[1]; sc.pos[j + 2] = p[2];
    sc.col[k] = p[3]; sc.col[k + 1] = p[4]; sc.col[k + 2] = p[5]; sc.col[k + 3] = p[6];
    sc.anim[k] = p[7] || 0; sc.anim[k + 1] = p[8] || 0; sc.anim[k + 2] = p[9] || 0; sc.anim[k + 3] = p[10] === undefined ? 1 : p[10];
  }
  // fill a group range with generator f(k, count) -> p
  function fill(sc, R, f) { var c = R[1] - R[0]; for (var k = 0; k < c; k++) put(sc, R[0] + k, f(k, c)); }
  function P(v, c, a, t, p1, p2, p3) { return [v[0], v[1], v[2], c[0], c[1], c[2], a, t || 0, p1 || 0, p2 || 0, p3 === undefined ? 1 : p3]; }

  // ---------- shared: stars (first 60% of G4) and ground (rest) ----------
  var nStar = Math.floor(n4 * 0.6), stars = [];
  for (var s = 0; s < nStar; s++) {
    var br = rand(), bright = br > 0.985;
    stars.push([-3.6 + 8 * rand(), -0.3 + 2.6 * Math.pow(rand(), 0.8), -2.6 - 2.2 * rand(),
      bright ? 0.35 : 0.03 + 0.09 * rand() * rand(), rand() < 0.3 ? VIOLET : PAPER, bright ? 1.6 : 0.55 + 0.5 * rand()]);
  }
  function star(k) { var t = stars[k]; return P([t[0], t[1], t[2]], t[4], t[3], 5, 0.01, 0, t[5]); }
  var GY = -0.35, C = [OFFX, GY, 0];
  function ground(k, c) {
    var r = 2.4 * Math.sqrt(rand()), a = TAU * rand();
    var w = Math.exp(-r / 0.9);
    return P([C[0] + r * Math.cos(a), GY - 0.004, C[2] + r * Math.sin(a) * 0.9], mix([0.35, 0.22, 0.16], EMBER, w * 0.4), 0.008 + 0.03 * w, 0, 0, 0, 0.8);
  }
  function g4Night(k, c) { return k < nStar ? star(k) : ground(k - nStar, c - nStar); }

  // ---------- shared: seated figures around the fire ----------
  var NF = 7, RING = 0.66, heads = [], figPts = [];
  var flameC = [C[0], GY + 0.12, C[2]];
  (function () {
    for (var f = 0; f < NF; f++) {
      var ang = (40 + f * (280 / (NF - 1))) * PI / 180 + (rand() - 0.5) * 0.12;
      var base = [C[0] + RING * Math.sin(ang), GY, C[2] + RING * Math.cos(ang)];
      var d = norm([C[0] - base[0], 0, C[2] - base[2]]), l = [-d[2], 0, d[0]];
      var sc = 0.92 + 0.16 * rand();
      heads.push([base[0] + d[0] * 0.07 * sc, GY + 0.37 * sc, base[2] + d[2] * 0.07 * sc]);
      figPts.push({ base: base, d: d, l: l, sc: sc });
    }
  })();
  var figCount = n1, figCache = [];
  for (var fk = 0; fk < figCount; fk++) {
    var fi = fk % NF, F = figPts[fi], u = unit(), part = rand(), ctr, rad, p;
    if (part < 0.58) { // torso, hunched toward fire
      ctr = [0, 0.17, 0.03]; rad = [0.085, 0.15, 0.07];
    } else if (part < 0.76) { // knees
      ctr = [0, 0.05, 0.11]; rad = [0.08, 0.04, 0.09];
    } else { // head
      ctr = [0, 0.37, 0.07]; rad = [0.05, 0.055, 0.05];
    }
    var th = 0.93 + 0.07 * rand();
    var ly = ctr[1] + u[1] * rad[1] * th, ll = ctr[0] + u[0] * rad[0] * th, ld = ctr[2] + u[2] * rad[2] * th;
    if (part < 0.58) ld += 0.05 * clamp((ly - 0.02) / 0.3, 0, 1);
    if (ly < 0.005) ly = 0.005;
    ly *= F.sc; ll *= F.sc; ld *= F.sc;
    p = [F.base[0] + F.l[0] * ll + F.d[0] * ld, GY + ly, F.base[2] + F.l[2] * ll + F.d[2] * ld];
    var nW = norm([F.l[0] * u[0] + F.d[0] * u[2], u[1], F.l[2] * u[0] + F.d[2] * u[2]]);
    var tf = norm([flameC[0] - p[0], flameC[1] - p[1], flameC[2] - p[2]]);
    var w = Math.max(0, nW[0] * tf[0] + nW[1] * tf[1] + nW[2] * tf[2]);
    var col = mix(mix(PAPER, [0.4, 0.38, 0.42], 0.6), EMBER, Math.min(1, w * 1.1));
    figCache.push(P(p, col, 0.035 + 0.24 * Math.pow(w, 1.6), 0, 0, 0, 0.85 + 0.3 * rand()));
  }
  function figure(k) { return figCache[k]; }

  function flame(k, c, scale) {
    scale = scale || 1;
    if (k < c * 0.8) {
      var h = Math.pow(rand(), 0.75) * 0.32 * scale, mr = 0.085 * scale * Math.pow(1 - h / (0.34 * scale), 0.8);
      var r = mr * Math.sqrt(rand()), a = TAU * rand();
      var t = clamp(h / (0.32 * scale) + r / (0.085 * scale) * 0.35, 0, 1);
      var col = t < 0.5 ? mix(GOLD, EMBER, t * 2) : mix(EMBER, RED, (t - 0.5) * 2);
      return P([C[0] + r * Math.cos(a), GY + h, C[2] + r * Math.sin(a)], col, (0.16 + 0.12 * (1 - t)) * scale, 1, (0.07 + 0.16 * rand()) * scale, 0.015, 0.8 + 0.7 * rand());
    }
    var e = [C[0] + gauss() * 0.04, GY + 0.05 + 0.2 * rand(), C[2] + gauss() * 0.04];
    return P(e, rand() < 0.5 ? EMBER : GOLD, 0.5 * scale, 1, 0.5 + 0.8 * rand(), 0.07, 0.6 + 0.4 * rand());
  }

  var scenes = [];

  // ================= 0 VOID =================
  (function () {
    var sc = mk(), WARM = [0.95, 0.55, 0.32], COOL = [0.55, 0.6, 0.95];
    function neb(x, y, z) { // filamentary density 0..1
      var f = Math.sin(x * 1.9 + y * 3.1 + 0.4) * Math.sin(y * 2.6 - z * 1.7 + 1.2) + 0.55 * Math.sin(x * 4.7 - z * 3.9 + y * 1.3) + 0.3 * Math.sin(x * 9.1 + y * 7.3);
      return sstep(0.15, 0.95, f);
    }
    for (var i = 0; i < M; i++) {
      var r = rand(), p;
      if (r < 0.8) {
        var d = 0;
        for (var tries = 0; tries < 14; tries++) {
          p = [OFFX * 0.3 + gauss() * 1.15, 0.1 + gauss() * 0.5, -0.8 + gauss() * 0.6];
          d = neb(p[0], p[1], p[2]);
          if (rand() < 0.08 + 0.92 * d) break;
        }
        var t = sstep(-1.4, 1.8, p[0] + 0.4 * p[1]);
        var col = mix(WARM, COOL, t);
        col = mix(col, PAPER, 0.25 * d);
        put(sc, i, P(p, col, 0.045 + 0.09 * d * (0.6 + 0.4 * rand()), 5, 0.035, 0, 0.75 + 0.6 * rand()));
      } else if (r < 0.985) {
        p = [-3.4 + 7.6 * rand(), -1.9 + 3.9 * rand(), -2.4 - 2.4 * rand()];
        put(sc, i, P(p, rand() < 0.3 ? VIOLET : PAPER, 0.05 + 0.1 * rand() * rand(), 5, 0.008, 0, 0.6 + 0.3 * rand()));
      } else {
        p = [-2.6 + 6 * rand(), -1.3 + 2.7 * rand(), -1.5 - 2 * rand()];
        put(sc, i, P(p, rand() < 0.5 ? PAPER : GOLD, 0.45 + 0.3 * rand(), 5, 0.006, 0, 1.6 + rand()));
      }
    }
    scenes.push(sc);
  })();

  // ================= 1 FIRE =================
  (function () {
    var sc = mk();
    fill(sc, R1, figure);
    fill(sc, R2, function (k, c) { return flame(k, c, 1); });
    fill(sc, R3, function (k, c) {
      if (k < c * 0.75) { // warm light pooled on the ground
        var r = Math.min(1.3, -0.28 * Math.log(rand() || 1e-6)), a = TAU * rand(), w = Math.exp(-r / 0.28);
        return P([C[0] + r * Math.cos(a), GY + 0.002, C[2] + r * Math.sin(a)], mix(RED, EMBER, w), 0.015 + 0.11 * w, 0, 0, 0, 0.9);
      }
      var v = [flameC[0] + gauss() * 0.16, flameC[1] + Math.abs(gauss()) * 0.14, flameC[2] + gauss() * 0.16];
      return P(v, EMBER, 0.02, 5, 0.02, 0, 2.2);
    });
    fill(sc, R4, g4Night);
    scenes.push(sc);
  })();

  // ================= 2 LANGUAGE =================
  var speaker = 3;
  (function () {
    var sc = mk();
    fill(sc, R1, figure);
    var H = heads[speaker];
    fill(sc, R2, function (k, c) {
      if (k < c * 0.35) { var q = flame(k, c * 0.35, 0.62); q[6] *= 0.8; return q; }
      var rings = [0.09, 0.16, 0.25, 0.37], al = [0.32, 0.2, 0.12, 0.06];
      var ri = Math.floor(Math.pow(rand(), 1.3) * 4), a = TAU * rand(), rr = rings[ri] + gauss() * 0.004;
      var tilt = 0.35;
      var v = [H[0] + rr * Math.cos(a), H[1] + rr * Math.sin(a) * Math.cos(tilt), H[2] + rr * Math.sin(a) * Math.sin(tilt)];
      return P(v, mix(PAPER, EMBER, ri / 4), al[ri], 5, 0.004, 0, 0.8);
    });
    // speech arcs between heads
    var pairs = [];
    for (var a = 0; a < NF; a++) for (var b = a + 1; b < NF; b++) pairs.push([a, b]);
    pairs.sort(function (x, y) { var sx = (x[0] === speaker || x[1] === speaker) ? -1 : 0, sy = (y[0] === speaker || y[1] === speaker) ? -1 : 0; return sx - sy; });
    pairs = pairs.slice(0, 16);
    fill(sc, R3, function (k, c) {
      var ai = Math.floor(k * pairs.length / c), pr = pairs[ai], A = heads[pr[0]], B = heads[pr[1]];
      var strong = pr[0] === speaker || pr[1] === speaker;
      var t = rand(), dist = Math.hypot(A[0] - B[0], A[2] - B[2]);
      var M1 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 0.25 + 0.3 * dist, (A[2] + B[2]) / 2];
      var o = 1 - t, v = [o * o * A[0] + 2 * o * t * M1[0] + t * t * B[0], o * o * A[1] + 2 * o * t * M1[1] + t * t * B[1] + 0.03, o * o * A[2] + 2 * o * t * M1[2] + t * t * B[2]];
      var j = 0.005; v = [v[0] + gauss() * j, v[1] + gauss() * j, v[2] + gauss() * j];
      var mid = Math.sin(PI * t);
      return P(v, mix(EMBER, PAPER, mid), (strong ? 0.2 : 0.1) * (0.55 + 0.45 * mid), 5, 0.004, 0, 0.75);
    });
    fill(sc, R4, g4Night);
    scenes.push(sc);
  })();

  // enlarge the campfire scenes about the fire so figures read clearly
  function enlarge(sc, ranges, k, dy) {
    ranges.forEach(function (R) {
      for (var i = R[0]; i < R[1]; i++) {
        var j = i * 3, a = i * 4;
        sc.pos[j] = C[0] + (sc.pos[j] - C[0]) * k; sc.pos[j + 1] = GY + dy + (sc.pos[j + 1] - GY) * k; sc.pos[j + 2] = C[2] + (sc.pos[j + 2] - C[2]) * k;
        if (sc.anim[a] === 1) { sc.anim[a + 1] *= k; sc.anim[a + 2] *= k; }
      }
    });
  }
  enlarge(scenes[1], [R1, R2, R3], 1.5, -0.12);
  enlarge(scenes[2], [R1, R2, R3], 1.5, -0.12);
  for (var gi = nStar; gi < n4; gi++) { /* ground of night scenes follows the enlarged fire */
    [1, 2].forEach(function (si) { var sc = scenes[si], i = R4[0] + gi; sc.pos[i * 3 + 1] = GY - 0.12 - 0.004; });
  }

  // ================= 3 WRITING =================
  var TILT = 25 * PI / 180, TC = [OFFX, 0.08, 0.05];
  function tab(u, v, w) { return [TC[0] + u, TC[1] + v * Math.cos(TILT) - w * Math.sin(TILT) * 0, TC[2] - v * Math.sin(TILT) + w * Math.cos(TILT)]; }
  (function () {
    var sc = mk();
    // pyramid of people behind (hierarchy)
    var L = 7, tiers = [], tot = 0;
    for (var t = 0; t < L; t++) { var w = 3.4 * (1 - t / L) + 0.14; tiers.push(w); tot += w; }
    var per = 8, persons = Math.floor(n1 / per), plist = [];
    for (var t2 = 0; t2 < L; t2++) {
      var cnt = Math.max(1, Math.round(persons * tiers[t2] / tot)), y = -0.95 + t2 * 0.3;
      for (var q = 0; q < cnt; q++) plist.push([OFFX - tiers[t2] / 2 + tiers[t2] * (q + 0.5) / cnt, y, -1.6 - 0.15 * rand(), t2]);
    }
    fill(sc, R1, function (k, c) {
      var pi = Math.min(plist.length - 1, Math.floor(k / per)), pp = plist[pi], top = pp[3] === L - 1;
      var v = [pp[0] + gauss() * 0.008, pp[1] + Math.abs(gauss()) * 0.03 + (rand() < 0.3 ? 0.055 : 0), pp[2] + gauss() * 0.006];
      return P(v, top ? ORANGE : mix(CLAY, PAPER, 0.2), top ? 0.3 : 0.075 + 0.02 * (pp[3] / L), 0, 0, 0, top ? 1.2 : 0.7);
    });
    // cuneiform marks
    var marks = [];
    for (var r = 0; r < 7; r++) {
      var vv = 0.33 - r * 0.11, uu = -0.57;
      while (uu < 0.57) { marks.push([uu, vv + (rand() - 0.5) * 0.01, Math.floor(rand() * 3), 0.028 + 0.012 * rand()]); uu += 0.045 + 0.05 * rand(); if (rand() < 0.08) uu += 0.08; }
    }
    fill(sc, R2, function (k, c) {
      var m = marks[Math.floor(k * marks.length / c)], s = m[3], du, dv;
      if (rand() < 0.55) { // wedge head: filled triangle
        var a = rand(), b = rand(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
        var hx = (a - b) * 0.5 * s, hy = -(a + b) * 0.55 * s;
        du = hx; dv = hy;
      } else { du = (rand() - 0.5) * 0.004; dv = -0.5 * s - rand() * 1.1 * s; }
      var uv;
      if (m[2] === 0) uv = [du, dv];               // vertical wedge
      else if (m[2] === 1) uv = [-dv - s * 0.6, du]; // horizontal wedge
      else { var c45 = 0.707; uv = [(du - dv) * c45 * 0.8, (du + dv) * c45 * 0.8 + s * 0.3]; } // angled
      var v = tab(m[0] + uv[0], m[1] + s * 0.4 + uv[1], 0.034);
      return P(v, mix(CLAY, PAPER, 0.45), 0.22 + 0.08 * rand(), 0, 0, 0, 0.75);
    });
    // tablet slab
    fill(sc, R3, function (k, c) {
      var W = 0.65, H = 0.45, cr = 0.09, u, v, w, edge = k > c * 0.72;
      for (var tries = 0; tries < 20; tries++) {
        u = (rand() * 2 - 1) * W; v = (rand() * 2 - 1) * H;
        var ex = Math.max(0, Math.abs(u) - (W - cr)), ey = Math.max(0, Math.abs(v) - (H - cr));
        if (ex * ex + ey * ey <= cr * cr) break;
      }
      if (edge) { // perimeter band
        var per2 = rand() * 4, sx, sy;
        if (per2 < 1) { sx = -W + 2 * W * per2; sy = H; } else if (per2 < 2) { sx = W; sy = H - 2 * H * (per2 - 1); }
        else if (per2 < 3) { sx = W - 2 * W * (per2 - 2); sy = -H; } else { sx = -W; sy = -H + 2 * H * (per2 - 3); }
        var ex2 = clamp(sx, -(W - cr), W - cr), ey2 = clamp(sy, -(H - cr), H - cr), dx = sx - ex2, dy = sy - ey2, dl = Math.hypot(dx, dy);
        if (dl > cr) { sx = ex2 + dx / dl * cr; sy = ey2 + dy / dl * cr; }
        u = sx; v = sy; w = (rand() * 2 - 1) * 0.03;
        var lit = clamp(0.5 + 0.5 * (-u / W * 0.6 + v / H * 0.8), 0, 1);
        return P(tab(u, v, w), mix(CLAY, GOLD, lit * 0.4), 0.05 + 0.1 * lit, 0, 0, 0, 0.8);
      }
      w = 0.03;
      var shade = 0.75 + 0.25 * (v / H) - 0.15 * (u / W);
      return P(tab(u, v, w), CLAY, 0.03 * shade, 0, 0, 0, 0.9);
    });
    fill(sc, R4, function (k, c) {
      if (k < nStar) { var q = star(k); q[6] *= 0.7; return q; }
      var v = [OFFX + gauss() * 1.1, 0.1 + gauss() * 0.6, -0.4 + gauss() * 0.7];
      return P(v, mix(CLAY, PAPER, rand()), 0.012 + 0.02 * rand(), 5, 0.03, 0, 0.6);
    });
    scenes.push(sc);
  })();

  // ================= 4 PRINT =================
  (function () {
    var sc = mk(), B = [OFFX, -0.62, 0.2], PW = 0.62, PD = 0.23, NPG = 9;
    // open book: two fans of gently curved pages rising from a spine along z
    function bookPt(side, j, u, zz) {
      var phi = 0.16 + j * 0.06, bend = 0.05 * Math.sin(PI * u) * (1 - j / (NPG + 2));
      var x = B[0] + side * (PW * u * Math.cos(phi) - bend * Math.sin(phi));
      var y = B[1] + PW * u * Math.sin(phi) + bend * Math.cos(phi);
      return [x, y, B[2] + zz];
    }
    fill(sc, R1, function (k, c) {
      var side = rand() < 0.5 ? -1 : 1, j = Math.floor(Math.pow(rand(), 0.8) * NPG), e = rand();
      if (e < 0.45) { // page surface
        var v = bookPt(side, j, rand(), (rand() * 2 - 1) * PD);
        return P(v, PAPER, 0.03 + 0.01 * (NPG - j) / NPG, 0, 0, 0, 0.7);
      }
      var u, zz;
      if (e < 0.8) { u = 1; zz = (rand() * 2 - 1) * PD; }           // fore edge
      else { u = rand(); zz = rand() < 0.5 ? -PD : PD; }             // head and tail edges
      return P(bookPt(side, j, u, zz), mix(PAPER, GOLD, 0.15), 0.11, 0, 0, 0, 0.8);
    });
    // a spiral stream of pages rising from the book
    var NP = Math.max(18, Math.min(32, Math.floor(n3 / 480))), pages = [];
    for (var p = 0; p < NP; p++) {
      var s = (p + 0.5 + (rand() - 0.5) * 0.6) / NP;
      var ang = 1.0 + s * 2.6 * PI, rad = 0.3 + 0.78 * Math.pow(s, 0.8);
      var ctr = [B[0] + 0.1 * s + rad * Math.cos(ang), B[1] + 0.32 + 1.25 * s, B[2] + rad * Math.sin(ang) * 0.75 - 0.4 * s];
      var ks = 0.85 + 0.3 * rand();
      pages.push({ c: ctr, m: rotM(-0.25 + 0.35 * Math.sin(s * 7 + p), 0.55 * Math.sin(ang * 0.5 + p * 0.7), (rand() - 0.5) * 0.8),
        w: 0.17 * ks, h: 0.22 * ks, fade: 1 - 0.45 * s, lines: 3 + Math.floor(rand() * 3) });
    }
    function onPage(pg, u, v) { var q = app(pg.m, [u, v, 0]); return [pg.c[0] + q[0], pg.c[1] + q[1], pg.c[2] + q[2]]; }
    fill(sc, R3, function (k, c) { // rectangle outlines, plus a faint fill
      var pg = pages[Math.floor(k * NP / c)], W = pg.w / 2, H = pg.h / 2, u, v;
      if (rand() < 0.22) { u = (rand() * 2 - 1) * W; v = (rand() * 2 - 1) * H; return P(onPage(pg, u, v), PAPER, 0.025 * pg.fade, 0, 0, 0, 0.7); }
      var t = rand() * 2 * (W + H);
      if (t < 2 * W) { u = -W + t; v = rand() < 0.5 ? H : -H; } else { u = rand() < 0.5 ? W : -W; v = -H + (t - 2 * W); }
      return P(onPage(pg, u, v), PAPER, 0.17 * pg.fade, 0, 0, 0, 0.72);
    });
    fill(sc, R2, function (k, c) { // lines of type
      var pg = pages[Math.floor(k * NP / c)], W = pg.w / 2, H = pg.h / 2, line = Math.floor(rand() * pg.lines);
      var last = line === pg.lines - 1, u = -W * 0.72 + 1.44 * W * (last ? 0.55 : 1) * rand(), v = H * 0.62 - line * (1.24 * H / Math.max(1, pg.lines - 1)) * 0.85;
      return P(onPage(pg, u, v + gauss() * 0.002), mix(PAPER, GOLD, 0.2), 0.14 * pg.fade, 0, 0, 0, 0.6);
    });
    fill(sc, R4, function (k, c) {
      if (k < nStar) return star(k);
      // paper dust trailing along the stream
      var s2 = Math.pow(rand(), 0.8), ang2 = 1.0 + s2 * 2.6 * PI, rad2 = 0.3 + 0.78 * Math.pow(s2, 0.8) + Math.abs(gauss()) * 0.12;
      var v = [B[0] + 0.1 * s2 + rad2 * Math.cos(ang2) + gauss() * 0.06, B[1] + 0.32 + 1.25 * s2 + gauss() * 0.06, B[2] + rad2 * Math.sin(ang2) * 0.75 - 0.4 * s2];
      return P(v, mix(PAPER, GOLD, rand() * 0.4), 0.03 + 0.04 * rand() * (1 - 0.5 * s2), 5, 0.02, 0, 0.6);
    });
    scenes.push(sc);
  })();

  // ================= 5 MACHINE =================
  var grid = [];
  (function () {
    var sc = mk(), TH = 0.06;
    var g1 = { c: [OFFX - 0.12, 0.22], r: 0.52, t: 26, w: 0.2 };
    var th2 = -0.78, th3 = 0.95;
    var g2 = { r: 0.52 * 14 / 26, t: 14 }, g3 = { r: 0.52 * 10 / 26, t: 10 };
    g2.c = [g1.c[0] + (g1.r + g2.r + TH) * Math.cos(th2), g1.c[1] + (g1.r + g2.r + TH) * Math.sin(th2)];
    g3.c = [g1.c[0] + (g1.r + g3.r + TH) * Math.cos(th3), g1.c[1] + (g1.r + g3.r + TH) * Math.sin(th3)];
    g1.ph = th2; g2.w = -g1.w * g1.t / g2.t; g3.w = -g1.w * g1.t / g3.t;
    g2.ph = th2 + PI + PI / g2.t;
    var step1 = TAU / g1.t, d3 = ((th3 - g1.ph) % step1 + step1) % step1;
    g3.ph = th3 + PI + PI / g3.t + d3 * g1.t / g3.t;
    function lightA(x, y, g) { var a = Math.atan2(y - g.c[1], x - g.c[0]); return 0.65 + 0.55 * Math.max(0, Math.cos(a - 2.3)); }
    function gearBody(g) {
      var part = rand(), rr, a = TAU * rand(), r = g.r;
      if (part < 0.35) rr = r - 0.07 * Math.sqrt(rand()) * (r / 0.52 + 0.3);
      else if (part < 0.65) { // teeth
        var k = Math.floor(rand() * g.t), ac = g.ph + k * TAU / g.t, f = rand(), half = (PI / g.t) * (0.5 - 0.22 * f);
        rr = r + TH * f; a = ac + (rand() * 2 - 1) * half;
      } else if (part < 0.8) rr = r * (0.12 + 0.11 * rand());
      else { var sp = Math.floor(rand() * 5); a = g.ph * 0.3 + sp * TAU / 5 + (rand() - 0.5) * 0.05 * (0.52 / r); rr = r * (0.22 + 0.68 * rand()); }
      var x = g.c[0] + rr * Math.cos(a), y = g.c[1] + rr * Math.sin(a), z = rand() < 0.8 ? (rand() < 0.5 ? -0.035 : 0.035) : (rand() * 2 - 1) * 0.035;
      // type 2 anim: [2, cx, cy, angular speed]; no size slot, engine uses default size
      return [x, y, z, STEEL[0], STEEL[1], STEEL[2], 0.075 * lightA(x, y, g), 2, g.c[0], g.c[1], g.w];
    }
    var gB = gearBody;
    function hot(g) {
      var k = Math.floor(rand() * g.t), ac = g.ph + k * TAU / g.t, s = rand(), rr, a;
      var hRoot = PI / g.t * 0.5, hTip = PI / g.t * 0.28;
      if (s < 0.5) { rr = g.r + TH; a = ac + (rand() * 2 - 1) * hTip; }
      else { var f = rand(), sd = rand() < 0.5 ? -1 : 1; rr = g.r + TH * f; a = ac + sd * (hRoot + (hTip - hRoot) * f); }
      var x = g.c[0] + rr * Math.cos(a), y = g.c[1] + rr * Math.sin(a);
      return [x, y, 0.036, EMBER[0], EMBER[1], EMBER[2], 0.16 + 0.22 * rand() * rand(), 2, g.c[0], g.c[1], g.w];
    }
    fill(sc, R3, function (k, c) { return gB(k < c * 0.7 ? g1 : g2); });
    fill(sc, R1, function () { return gB(g3); });
    fill(sc, R2, function (k, c) { var r = k / c; return hot(r < 0.55 ? g1 : r < 0.85 ? g2 : g3); });
    // the grid of workers, perfectly regular, receding
    var X0 = -3.2, X1 = 3.9, Z0 = 1.3, Z1 = -4.5, cols = Math.round(Math.sqrt(n4 * (X1 - X0) / (Z0 - Z1))), rows = Math.floor(n4 / cols);
    fill(sc, R4, function (k, c) {
      var row = Math.floor(k / cols), col = k % cols;
      var x, z, a;
      if (row < rows) {
        x = X0 + (X1 - X0) * (col + 0.5) / cols; z = Z0 + (Z1 - Z0) * (row + 0.5) / rows;
        var depth = (Z0 - z) / (Z0 - Z1), fade = 1 - 0.7 * depth;
        a = 0.11 * fade; var line = row % 6 === 0;
        grid.push([x, -0.95, z]);
        return P([x, -0.95, z], line ? mix(STEEL, EMBER, 0.35) : mix(STEEL, PAPER, 0.3), line ? a * 1.7 : a, 0, 0, 0, 0.65);
      }
      x = X0 + (X1 - X0) * rand(); z = Z1;
      grid.push([x, -0.95, z]);
      return P([x, -0.95, z], STEEL, 0, 0, 0, 0, 0.6);
    });
    scenes.push(sc);
  })();

  // ================= 6 NETWORK =================
  var G = [OFFX, 0.02, 0], GR = 0.78, SPIN = 0.08;
  function landF(v) { return Math.sin(3 * v[0] + 1.3) * Math.sin(2.7 * v[1] + 0.4) * Math.sin(3.3 * v[2] + 2) + 0.5 * Math.sin(5.1 * v[0] - 2 * v[1] + 1.7 * v[2]) + 0.25 * Math.sin(9 * v[1] + 3 * v[2]); }
  var landPts = [];
  for (var lp = 0; landPts.length < 260 && lp < 20000; lp++) { var uv = unit(); if (landF(uv) > 0.2 && Math.abs(uv[1]) < 0.85) landPts.push(uv); }
  var arcs = [];
  for (var ac = 0; ac < 64; ac++) {
    var a0 = landPts[Math.floor(rand() * landPts.length)], a1 = landPts[Math.floor(rand() * landPts.length)];
    var om = Math.acos(clamp(a0[0] * a1[0] + a0[1] * a1[1] + a0[2] * a1[2], -1, 1));
    if (om < 0.4) { ac--; continue; }
    arcs.push([a0, a1, om]);
  }
  function slerp(a, b, om, t) { var so = Math.sin(om) || 1, wa = Math.sin((1 - t) * om) / so, wb = Math.sin(t * om) / so; return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]; }
  (function () {
    var sc = mk(), golden = PI * (3 - Math.sqrt(5));
    fill(sc, R3, function (k, c) {
      var y = 1 - 2 * (k + 0.5) / c, r = Math.sqrt(1 - y * y), a = k * golden, v = [r * Math.cos(a), y, r * Math.sin(a)];
      var f = landF(v), land = f > 0.2;
      var p = [G[0] + v[0] * GR, G[1] + v[1] * GR, G[2] + v[2] * GR];
      return land ? P(p, mix(ELEC, PAPER, 0.45), 0.15 + 0.06 * sstep(0.2, 0.8, f), 3, SPIN, 0, 0.75)
                  : P(p, ELEC, 0.028, 3, SPIN, 0, 0.6);
    });
    fill(sc, R2, function (k, c) {
      var ar = arcs[Math.floor(k * arcs.length / c)], t = rand(), v = slerp(ar[0], ar[1], ar[2], t);
      var lift = 1.012 + 0.22 * Math.sin(PI * t) * ar[2] / PI;
      return P([G[0] + v[0] * GR * lift, G[1] + v[1] * GR * lift, G[2] + v[2] * GR * lift], mix(ELEC, PAPER, Math.sin(PI * t) * 0.7), 0.2 + 0.1 * Math.sin(PI * t), 3, SPIN, 0, 0.7);
    });
    fill(sc, R1, function (k, c) {
      var ar = arcs[Math.floor(rand() * arcs.length)], e = rand() < 0.5 ? ar[0] : ar[1], big = rand() < 0.015;
      var v = norm([e[0] + gauss() * 0.02, e[1] + gauss() * 0.02, e[2] + gauss() * 0.02]);
      return P([G[0] + v[0] * GR * 1.005, G[1] + v[1] * GR * 1.005, G[2] + v[2] * GR * 1.005], mix(PAPER, ELEC, 0.25), big ? 0.12 : 0.3, 3, SPIN, 0, big ? 2.6 : 1.1);
    });
    fill(sc, R4, function (k, c) {
      if (k < nStar) return star(k);
      var v = unit(), rr = GR * (1.03 + 0.04 * rand()), limb = Math.pow(1 - Math.abs(v[2]), 3);
      return P([G[0] + v[0] * rr, G[1] + v[1] * rr, G[2] + v[2] * rr], ELEC, 0.008 + 0.06 * limb, 3, SPIN, 0, 0.9);
    });
    scenes.push(sc);
  })();

  // ================= 7 INTELLIGENCE =================
  var K = [OFFX, 0.02, 0];
  (function () {
    var sc = mk();
    fill(sc, R2, function (k, c) {
      if (k < c * 0.02) return P([K[0] + gauss() * 0.05, K[1] + gauss() * 0.05, K[2] + gauss() * 0.05], VIOLET, 0.07, 5, 0.01, 0, 3.2);
      var v, col;
      if (rand() < 0.7) { v = [gauss() * 0.07, gauss() * 0.07, gauss() * 0.07]; var l = Math.hypot(v[0], v[1], v[2]); if (l > 0.2) { v = [v[0] * 0.2 / l, v[1] * 0.2 / l, v[2] * 0.2 / l]; } col = mix([1, 0.97, 0.95], VIOLET, Math.min(1, l / 0.15)); }
      else { var u = unit(); v = [u[0] * 0.18, u[1] * 0.18, u[2] * 0.18]; col = VIOLET; }
      return P([K[0] + v[0], K[1] + v[1], K[2] + v[2]], col, 0.11 + 0.06 * rand(), 5, 0.006, 0, 0.9 + 0.6 * rand());
    });
    var ND = 52, dirs = [], WV = [1, 0.78, 0.7];
    for (var d = 0; d < ND; d++) { var y = 1 - 2 * (d + 0.5) / ND, r = Math.sqrt(1 - y * y), a = d * PI * (3 - Math.sqrt(5)); dirs.push(norm([r * Math.cos(a) + gauss() * 0.1, y + gauss() * 0.1, r * Math.sin(a) + gauss() * 0.1])); }
    fill(sc, R3, function (k, c) {
      var di = Math.floor(k * ND / c), dv = dirs[di], rr = 0.17 + 1.3 * Math.pow(rand(), 1.35);
      var tw = (rr - 0.17) * 0.3, ax = norm(cross(dv, [0, 1, 0.3]));
      var cs = Math.cos(tw), sn = Math.sin(tw), cr = cross(ax, dv);
      var v = [dv[0] * cs + cr[0] * sn, dv[1] * cs + cr[1] * sn, dv[2] * cs + cr[2] * sn];
      var f = (rr - 0.17) / 1.3, j = 0.004 + 0.01 * f;
      var col = mix(mix(VIOLET, WV, (di % 3) / 2 * 0.8), ELEC, f * 0.5);
      return P([K[0] + v[0] * rr + gauss() * j, K[1] + v[1] * rr * 0.85 + gauss() * j, K[2] + v[2] * rr + gauss() * j], col, 0.04 + 0.26 * Math.pow(1 - f, 1.2), 4, 0.12, 0, 0.8);
    });
    var NS = 44, sp = [];
    for (var s = 0; s < NS; s++) sp.push([unit(), norm(unit()), 1.7 + 1.2 * rand()]);
    fill(sc, R1, function (k, c) {
      var q = sp[Math.floor(k * NS / c)], t = rand(), rr = 1.35 * (1 - t) + 0.2 * t, ang = t * q[2];
      var dv = q[0], ax = q[1], cs = Math.cos(ang), sn = Math.sin(ang), cr = cross(ax, dv), dt = ax[0] * dv[0] + ax[1] * dv[1] + ax[2] * dv[2];
      var v = [dv[0] * cs + cr[0] * sn + ax[0] * dt * (1 - cs), dv[1] * cs + cr[1] * sn + ax[1] * dt * (1 - cs), dv[2] * cs + cr[2] * sn + ax[2] * dt * (1 - cs)];
      return P([K[0] + v[0] * rr, K[1] + v[1] * rr * 0.85, K[2] + v[2] * rr], mix(ELEC, VIOLET, t), 0.1 + 0.18 * t, 0, 0, 0, 0.85);
    });
    fill(sc, R4, function (k, c) {
      var g = grid[k] || [0, -0.95, 0];
      var v = [OFFX + (g[0] - OFFX) * 0.55 + gauss() * 0.35, -0.95 + Math.pow(rand(), 0.6) * 1.9 + gauss() * 0.05, clamp(g[2] * 0.5 + gauss() * 0.3, -2.6, 1.1)];
      return P(v, mix(PAPER, STEEL, rand() * 0.6), 0.04 + 0.05 * rand(), 5, 0.06, 0, 0.7);
    });
    scenes.push(sc);
  })();

  // ================= 8 n =================
  (function () {
    var sc = mk(), need = n1 + n2 + n3, pts = [];
    try { pts = textSampler ? (textSampler("Im\u207F", { count: need, italicSup: true }) || []) : []; } catch (e) { pts = []; }
    if (!pts.length) { // fallback: crude block letters
      for (var q = 0; q < 2000; q++) {
        var x = rand() * 2 - 1, y = rand() - 0.5, sup = x > 0.72 && y > 0.1;
        var inI = x < -0.62 && x > -0.8, inM = x > -0.5 && x < 0.62 && (Math.abs(x + 0.45) < 0.05 || Math.abs(x - 0.06) < 0.05 || Math.abs(x - 0.57) < 0.05 || y > 0.35);
        if ((inI || inM) && y < 0.45 || sup) pts.push({ x: x, y: y, sup: sup });
      }
    }
    var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, nmnx = 1e9, nmxx = -1e9;
    pts.forEach(function (p) { mnx = Math.min(mnx, p.x); mxx = Math.max(mxx, p.x); mny = Math.min(mny, p.y); mxy = Math.max(mxy, p.y); if (!p.sup) { nmnx = Math.min(nmnx, p.x); nmxx = Math.max(nmxx, p.x); } });
    var sW = 1.8 / Math.max(1e-6, mxx - mnx), cx = (mnx + mxx) / 2, cy = (mny + mxy) / 2, Iedge = nmnx + 0.27 * (nmxx - nmnx);
    var iy0 = 1e9, iy1 = -1e9;
    pts.forEach(function (p) { if (!p.sup && p.x < Iedge) { iy0 = Math.min(iy0, p.y); iy1 = Math.max(iy1, p.y); } });
    var TY = 0.06;
    function letter(k, bright) {
      var p = pts[k % pts.length], jit = k >= pts.length ? 0.004 : 0;
      var X = OFFX + (p.x - cx) * sW + gauss() * jit, Y = TY + (p.y - cy) * sW + gauss() * jit, col;
      if (p.sup) col = ORANGE;
      else if (p.x < Iedge) col = mix(PAPER, ORANGE, sstep(0.08, 0.92, (p.y - iy0) / Math.max(1e-6, iy1 - iy0)));
      else col = PAPER;
      return P([X, Y, gauss() * 0.022], col, bright ? 0.26 : 0.11, 5, 0.004, 0, bright ? 1.05 : 0.85);
    }
    // interleave so each group samples the whole word
    var off1 = 0, off2 = n1, off3 = n1 + n2;
    fill(sc, R1, function (k) { return letter(off1 + k, false); });
    fill(sc, R2, function (k) { return letter(off2 + k, true); });
    fill(sc, R3, function (k) { return letter(off3 + k, false); });
    // small worlds
    var NW = 56, worlds = [], pal = [EMBER, PAPER, CLAY, ORANGE, GOLD, VIOLET, PAPER, EMBER];
    for (var w = 0; w < NW; w++) {
      var c3;
      for (var tr = 0; tr < 40; tr++) {
        var u = unit(), sc2 = 0.75 + 0.3 * rand();
        c3 = [OFFX + u[0] * 1.22 * sc2, TY + u[1] * 1.0 * sc2, -0.25 + u[2] * 0.9 * sc2];
        var kz = 3.2 / (3.2 - c3[2]), inText = Math.abs((c3[0] - OFFX) * kz) < 1.02 && Math.abs((c3[1] - TY) * kz) < 0.5;
        if (!inText && Math.abs(c3[0] - OFFX) <= 1.3 - 0.1 && c3[1] > -1.0 && c3[1] < 1.05) break;
      }
      worlds.push({ c: c3, kind: Math.floor(rand() * 5), s: 0.035 + 0.055 * rand(), m: rotM(rand() * TAU, rand() * TAU, rand() * TAU), col: pal[Math.floor(rand() * pal.length)], tw: 2 + Math.floor(rand() * 3) });
    }
    fill(sc, R4, function (k, c) {
      var W = worlds[Math.floor(k * NW / c)], t = rand(), v, s = W.s, a = TAU * t;
      if (k % Math.floor(c / NW) === 0) return P(W.c, mix(W.col, PAPER, 0.5), 0.35, 5, 0.005, 0, 1.6);
      switch (W.kind) {
        case 0: var arm = rand() < 0.5 ? 0 : PI, r = s * Math.sqrt(t); a = t * 7 + arm; v = [r * Math.cos(a), r * Math.sin(a), gauss() * s * 0.05]; break; // spiral
        case 1: v = [s * Math.cos(a), s * Math.sin(a), gauss() * s * 0.03]; break; // ring
        case 2: var p2 = 2, q2 = W.tw === 2 ? 3 : W.tw * 2 + 1, rr2 = s * (0.65 + 0.35 * Math.cos(q2 * a)); v = [rr2 * Math.cos(p2 * a), rr2 * Math.sin(p2 * a), s * 0.35 * Math.sin(q2 * a)]; break; // knot
        case 3: var uu = unit(), rr3 = s * 0.6 * Math.cbrt(rand()); v = [uu[0] * rr3, uu[1] * rr3, uu[2] * rr3]; break; // little sphere
        default: v = rand() < 0.5 ? [s * Math.cos(a), s * Math.sin(a), 0] : [s * 0.55 * Math.cos(a), 0, s * 0.55 * Math.sin(a)]; // orbits
      }
      v = app(W.m, v);
      return P([W.c[0] + v[0], W.c[1] + v[1], W.c[2] + v[2]], W.col, 0.1 + 0.08 * rand(), 5, 0.005, 0, 0.8);
    });
    scenes.push(sc);
  })();

  return scenes;
}
if (typeof module !== "undefined") module.exports = { buildMainScenes: buildMainScenes };
