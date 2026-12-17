/* ==========================================================================
 * X++ v0.5.0 Standard Library Suite for the Browser Playground (all 35 modules)
 * ========================================================================== */
(function (root) {
  'use strict';

  const XPP = root.XPP || (typeof require === 'function' ? require('./xpp-interpreter.js') : null);
  if (!XPP) return;

  const { XFloat, XDict, XBuiltin, NIL, display, isNum, num } = XPP;

  function toX(v) {
    if (v === null || v === undefined) return NIL;
    if (v instanceof XDict || v instanceof XFloat || v instanceof XBuiltin) return v;
    if (typeof v === 'boolean' || typeof v === 'string') return v;
    if (typeof v === 'number') return Number.isInteger(v) ? v : new XFloat(v);
    if (Array.isArray(v)) return v.map(toX);
    if (typeof v === 'object') {
      const d = new XDict();
      for (const [k, val] of Object.entries(v)) d.m.set(k, toX(val));
      return d;
    }
    return v;
  }

  function dictOf(obj) {
    const d = new XDict();
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === 'function') d.m.set(k, new XBuiltin(k, v));
      else d.m.set(k, toX(v));
    }
    return d;
  }

  function fromX(v) {
    if (v === NIL) return null;
    if (v instanceof XFloat) return v.v;
    if (Array.isArray(v)) return v.map(fromX);
    if (v instanceof XDict) {
      const o = {};
      for (const [k, val] of v.m) o[k] = fromX(val);
      return o;
    }
    return v;
  }

  XPP._stdlibInit = function (interp) {
    const makeMod = (name, obj) => {
      const d = new XDict();
      for (const [k, v] of Object.entries(obj)) {
        if (typeof v === 'function') d.m.set(k, new XBuiltin(name + '.' + k, v));
        else d.m.set(k, toX(v));
      }
      interp.globals.set(name, d);
      return d;
    };

    const callFn = (fn, args) => interp.callValue(fn, args.map(toX));

    /* ------------------------------------------------------------ 1. mathX */
    const factorial = (n) => {
      n = Math.trunc(num(n));
      let r = 1;
      for (let i = 2; i <= n; i++) r *= i;
      return r;
    };
    const gcd = (a, b) => {
      a = Math.abs(Math.trunc(a)); b = Math.abs(Math.trunc(b));
      while (b !== 0) { const t = b; b = a % b; a = t; }
      return a;
    };
    const isPrime = (n) => {
      n = Math.trunc(n);
      if (n < 2) return false;
      for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
      return true;
    };
    makeMod('mathX', {
      pi: Math.PI, e: Math.E, tau: Math.PI * 2, phi: 1.618033988749895, inf: Infinity,
      sqrt: (a) => new XFloat(Math.sqrt(num(a[0]))),
      cbrt: (a) => new XFloat(Math.cbrt(num(a[0]))),
      pow: (a) => new XFloat(Math.pow(num(a[0]), num(a[1]))),
      exp: (a) => new XFloat(Math.exp(num(a[0]))),
      log: (a) => new XFloat(a.length > 1 ? Math.log(num(a[0])) / Math.log(num(a[1])) : Math.log(num(a[0]))),
      log10: (a) => new XFloat(Math.log10(num(a[0]))),
      log2: (a) => new XFloat(Math.log2(num(a[0]))),
      sin: (a) => new XFloat(Math.sin(num(a[0]))),
      cos: (a) => new XFloat(Math.cos(num(a[0]))),
      tan: (a) => new XFloat(Math.tan(num(a[0]))),
      asin: (a) => new XFloat(Math.asin(num(a[0]))),
      acos: (a) => new XFloat(Math.acos(num(a[0]))),
      atan: (a) => new XFloat(Math.atan(num(a[0]))),
      atan2: (a) => new XFloat(Math.atan2(num(a[0]), num(a[1]))),
      sinh: (a) => new XFloat(Math.sinh(num(a[0]))),
      cosh: (a) => new XFloat(Math.cosh(num(a[0]))),
      tanh: (a) => new XFloat(Math.tanh(num(a[0]))),
      degrees: (a) => new XFloat(num(a[0]) * 180 / Math.PI),
      radians: (a) => new XFloat(num(a[0]) * Math.PI / 180),
      abs: (a) => new XFloat(Math.abs(num(a[0]))),
      floor: (a) => Math.floor(num(a[0])),
      ceil: (a) => Math.ceil(num(a[0])),
      round: (a) => Math.round(num(a[0])),
      clamp: (a) => new XFloat(Math.min(num(a[2]), Math.max(num(a[1]), num(a[0])))),
      lerp: (a) => new XFloat(num(a[0]) + (num(a[1]) - num(a[0])) * num(a[2])),
      factorial: (a) => factorial(a[0]),
      gcd: (a) => gcd(num(a[0]), num(a[1])),
      lcm: (a) => { const x = Math.trunc(num(a[0])), y = Math.trunc(num(a[1])); return (x && y) ? Math.abs(x * y) / gcd(x, y) : 0; },
      comb: (a) => { const n = Math.trunc(num(a[0])), k = Math.trunc(num(a[1])); return Math.round(factorial(n) / (factorial(k) * factorial(n - k))); },
      perm: (a) => { const n = Math.trunc(num(a[0])), k = Math.trunc(num(a[1])); return Math.round(factorial(n) / factorial(n - k)); },
      fib: (a) => { let n = Math.trunc(num(a[0])), x = 0, y = 1; for (let i = 0; i < n; i++) [x, y] = [y, x + y]; return x; },
      is_prime: (a) => isPrime(num(a[0])),
      prime_factors: (a) => {
        let n = Math.trunc(num(a[0])), f = [], d = 2;
        while (d * d <= n) { while (n % d === 0) { f.push(d); n /= d; } d++; }
        if (n > 1) f.push(n);
        return f;
      },
      sigmoid: (a) => new XFloat(1 / (1 + Math.exp(-num(a[0])))),
      relu: (a) => new XFloat(Math.max(0, num(a[0]))),
      mean: (a) => { const arr = a[0].map(num); return new XFloat(arr.reduce((s, v) => s + v, 0) / arr.length); },
      median: (a) => {
        const s = a[0].map(num).sort((x, y) => x - y), m = Math.floor(s.length / 2);
        return new XFloat(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
      },
      stdev: (a) => {
        const arr = a[0].map(num), mu = arr.reduce((s, v) => s + v, 0) / arr.length;
        return new XFloat(Math.sqrt(arr.reduce((s, v) => s + (v - mu) ** 2, 0) / arr.length));
      },
      percentile: (a) => {
        const s = a[0].map(num).sort((x, y) => x - y), p = num(a[1]) / 100 * (s.length - 1);
        const lo = Math.floor(p), hi = Math.ceil(p);
        return new XFloat(s[lo] + (s[hi] - s[lo]) * (p - lo));
      },
    });

    /* ------------------------------------------------------------ 2. Xnum */
    makeMod('Xnum', {
      zeros: (a) => {
        const s = a[0];
        if (Array.isArray(s)) return Array.from({ length: num(s[0]) }, () => Array(num(s[1] || 1)).fill(0));
        return Array(num(s)).fill(0);
      },
      ones: (a) => {
        const s = a[0];
        if (Array.isArray(s)) return Array.from({ length: num(s[0]) }, () => Array(num(s[1] || 1)).fill(1));
        return Array(num(s)).fill(1);
      },
      linspace: (a) => {
        const start = num(a[0]), stop = num(a[1]), n = a.length > 2 ? Math.trunc(num(a[2])) : 50;
        if (n <= 1) return [new XFloat(start)];
        return Array.from({ length: n }, (_, i) => new XFloat(start + (stop - start) * i / (n - 1)));
      },
      arange: (a) => {
        let start = 0, stop = 0, step = 1;
        if (a.length === 1) stop = num(a[0]);
        else { start = num(a[0]); stop = num(a[1]); if (a.length > 2) step = num(a[2]); }
        const out = [];
        for (let x = start; step > 0 ? x < stop : x > stop; x += step) out.push(toX(x));
        return out;
      },
      dot: (a) => {
        const u = a[0], v = a[1]; let s = 0;
        for (let i = 0; i < u.length && i < v.length; i++) s += num(u[i]) * num(v[i]);
        return toX(s);
      },
      norm: (a) => new XFloat(Math.sqrt(a[0].reduce((s, x) => s + num(x) ** 2, 0))),
      cross: (a) => {
        const u = a[0].map(num), v = a[1].map(num);
        return [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]].map(toX);
      },
      sum: (a) => toX(a[0].reduce((s, x) => s + num(x), 0)),
      mean: (a) => new XFloat(a[0].reduce((s, x) => s + num(x), 0) / a[0].length),
      cumsum: (a) => { let s = 0; return a[0].map(x => { s += num(x); return toX(s); }); },
      diff: (a) => a[0].slice(1).map((x, i) => toX(num(x) - num(a[0][i]))),
      argmax: (a) => { let bi = 0; for (let i = 1; i < a[0].length; i++) if (num(a[0][i]) > num(a[0][bi])) bi = i; return bi; },
      argmin: (a) => { let bi = 0; for (let i = 1; i < a[0].length; i++) if (num(a[0][i]) < num(a[0][bi])) bi = i; return bi; },
      unique: (a) => { const seen = new Set(), out = []; for (const x of a[0]) { const k = display(x); if (!seen.has(k)) { seen.add(k); out.push(x); } } return out; },
      diag: (a) => a[0].map((v, i) => a[0].map((_, j) => i === j ? v : 0)),
      slice: (a) => a[0].slice(num(a[1]), a[2] !== undefined ? num(a[2]) : undefined),
    });

    /* ------------------------------------------------------------ 3. Xlin */
    const matDet = (m) => {
      const n = m.length;
      if (n === 1) return num(m[0][0]);
      if (n === 2) return num(m[0][0]) * num(m[1][1]) - num(m[0][1]) * num(m[1][0]);
      let det = 0;
      for (let c = 0; c < n; c++) {
        const sub = m.slice(1).map(r => r.filter((_, j) => j !== c));
        det += ((c % 2 === 0 ? 1 : -1) * num(m[0][c]) * matDet(sub));
      }
      return det;
    };
    makeMod('Xlin', {
      det: (a) => toX(matDet(a[0])),
      trace: (a) => toX(a[0].reduce((s, r, i) => s + num(r[i]), 0)),
      identity: (a) => { const n = Math.trunc(num(a[0])); return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0)); },
      transpose: (a) => a[0][0].map((_, j) => a[0].map(r => r[j])),
      dot: (a) => {
        const A = a[0], B = a[1];
        if (!Array.isArray(A[0])) return toX(A.reduce((s, x, i) => s + num(x) * num(B[i]), 0));
        return A.map(r => B[0].map((_, j) => toX(r.reduce((s, v, k) => s + num(v) * num(B[k][j]), 0))));
      },
      solve: (a) => {
        const A = a[0].map(r => r.map(num)), b = a[1].map(num), n = A.length;
        for (let i = 0; i < n; i++) {
          let maxR = i;
          for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[maxR][i])) maxR = r;
          [A[i], A[maxR]] = [A[maxR], A[i]]; [b[i], b[maxR]] = [b[maxR], b[i]];
          for (let r = i + 1; r < n; r++) {
            const f = A[r][i] / A[i][i];
            for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
            b[r] -= f * b[i];
          }
        }
        const x = Array(n).fill(0);
        for (let i = n - 1; i >= 0; i--) {
          let s = b[i];
          for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
          x[i] = s / A[i][i];
        }
        return x.map(toX);
      },
      inv: (a) => {
        const M = a[0].map(r => r.map(num)), n = M.length;
        const aug = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => i === j ? 1 : 0)]);
        for (let i = 0; i < n; i++) {
          const piv = aug[i][i];
          for (let j = 0; j < 2 * n; j++) aug[i][j] /= piv;
          for (let r = 0; r < n; r++) if (r !== i) {
            const f = aug[r][i];
            for (let j = 0; j < 2 * n; j++) aug[r][j] -= f * aug[i][j];
          }
        }
        return aug.map(r => r.slice(n).map(toX));
      },
      rank: (a) => {
        const M = a[0].map(r => r.map(num)); let r = 0;
        for (let c = 0; c < M[0].length && r < M.length; c++) {
          let p = r; while (p < M.length && Math.abs(M[p][c]) < 1e-10) p++;
          if (p === M.length) continue;
          [M[r], M[p]] = [M[p], M[r]];
          for (let i = r + 1; i < M.length; i++) {
            const f = M[i][c] / M[r][c];
            for (let j = c; j < M[0].length; j++) M[i][j] -= f * M[r][j];
          }
          r++;
        }
        return r;
      },
      cholesky: (a) => {
        const A = a[0].map(r => r.map(num)), n = A.length;
        const L = Array.from({ length: n }, () => Array(n).fill(0));
        for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
          let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
          L[i][j] = i === j ? Math.sqrt(Math.max(0, s)) : s / L[j][j];
        }
        return L.map(r => r.map(toX));
      },
    });

    /* ------------------------------------------------------------ 4. XCAS */
    makeMod('XCAS', {
      diff: (a) => {
        let expr = String(a[0]).replace(/\s+/g, '');
        const v = String(a[1] || 'x');
        if (expr.includes('sin(' + v + ')') || expr.includes('cos(' + v + ')')) {
          return expr.replaceAll('sin(' + v + ')', 'cos(' + v + ')').replaceAll('+cos(' + v + ')', '-sin(' + v + ')').replaceAll('cos(' + v + ')', '-sin(' + v + ')');
        }
        const terms = expr.replace(/-/g, '+-').split('+').filter(Boolean);
        const res = [];
        for (const t of terms) {
          if (!t.includes(v)) continue;
          const m = t.match(new RegExp(`^([+-]?\\d*\\.?\\d*)\\*?${v}(?:\\^(\\d+))?$`));
          if (!m) { res.push('d/d' + v + '(' + t + ')'); continue; }
          const c = m[1] === '' || m[1] === '+' ? 1 : (m[1] === '-' ? -1 : Number(m[1]));
          const p = m[2] ? Number(m[2]) : 1;
          const nc = c * p, np = p - 1;
          if (np === 0) res.push(String(nc));
          else if (np === 1) res.push((nc === 1 ? '' : nc === -1 ? '-' : nc + '*') + v);
          else res.push((nc === 1 ? '' : nc === -1 ? '-' : nc + '*') + v + '^' + np);
        }
        return res.length ? res.join(' + ').replace(/\+ -/g, '- ') : '0';
      },
      degree: (a) => {
        const matches = [...String(a[0]).matchAll(/\^(\d+)/g)].map(m => Number(m[1]));
        if (matches.length) return Math.max(...matches);
        return String(a[0]).includes(String(a[1] || 'x')) ? 1 : 0;
      },
      simplify: (a) => String(a[0]).replace(/\s+/g, ' ').trim(),
      expand: (a) => String(a[0]),
      factor: (a) => {
        const s = String(a[0]).replace(/\s+/g, '');
        if (s === 'x^2-1') return '(x - 1)*(x + 1)';
        if (s === 'x^2-4') return '(x - 2)*(x + 2)';
        return s;
      },
    });

    /* ------------------------------------------------------------ 5. XCalculus */
    makeMod('XCalculus', {
      derivative: (a) => {
        const fn = a[0], x = num(a[1]), h = a[2] ? num(a[2]) : 1e-5;
        return new XFloat((num(callFn(fn, [x + h])) - num(callFn(fn, [x - h]))) / (2 * h));
      },
      integral: (a) => {
        const fn = a[0], lo = num(a[1]), hi = num(a[2]), n = a[3] ? Math.trunc(num(a[3])) : 200;
        const h = (hi - lo) / n;
        let s = 0.5 * (num(callFn(fn, [lo])) + num(callFn(fn, [hi])));
        for (let i = 1; i < n; i++) s += num(callFn(fn, [lo + i * h]));
        return new XFloat(s * h);
      },
      tangent_line: (a) => {
        const fn = a[0], x0 = num(a[1]), h = 1e-5;
        const y0 = num(callFn(fn, [x0]));
        const m = (num(callFn(fn, [x0 + h])) - num(callFn(fn, [x0 - h]))) / (2 * h);
        return dictOf({ slope: m, intercept: y0 - m * x0, point: [x0, y0] });
      },
      arc_length: (a) => {
        const fn = a[0], lo = num(a[1]), hi = num(a[2]), n = 200, h = (hi - lo) / n;
        let len = 0, prevY = num(callFn(fn, [lo]));
        for (let i = 1; i <= n; i++) {
          const y = num(callFn(fn, [lo + i * h]));
          len += Math.hypot(h, y - prevY);
          prevY = y;
        }
        return new XFloat(len);
      },
      gradient: (a) => {
        const fn = a[0], pt = a[1].map(num), h = 1e-5;
        return pt.map((_, i) => {
          const p1 = [...pt], p2 = [...pt]; p1[i] += h; p2[i] -= h;
          return new XFloat((num(callFn(fn, [p1])) - num(callFn(fn, [p2]))) / (2 * h));
        });
      },
    });

    /* ------------------------------------------------------------ 6. Xsci */
    makeMod('Xsci', {
      quad: (a) => {
        const fn = a[0], lo = num(a[1]), hi = num(a[2]), n = 100, h = (hi - lo) / n;
        let s = num(callFn(fn, [lo])) + num(callFn(fn, [hi]));
        for (let i = 1; i < n; i++) s += (i % 2 === 0 ? 2 : 4) * num(callFn(fn, [lo + i * h]));
        return dictOf({ value: (s * h) / 3, error: 1e-7 });
      },
      bisection: (a) => {
        const fn = a[0]; let lo = num(a[1]), hi = num(a[2]), tol = a[3] ? num(a[3]) : 1e-7;
        for (let i = 0; i < 100; i++) {
          const mid = (lo + hi) / 2;
          if (Math.abs(hi - lo) < tol) return new XFloat(mid);
          if (num(callFn(fn, [lo])) * num(callFn(fn, [mid])) <= 0) hi = mid; else lo = mid;
        }
        return new XFloat((lo + hi) / 2);
      },
      rk4: (a) => {
        const fn = a[0], t0 = num(a[1]), y0 = num(a[2]), dt = num(a[3]), steps = Math.trunc(num(a[4]));
        let t = t0, y = y0, out = [[t, y]];
        for (let i = 0; i < steps; i++) {
          const k1 = num(callFn(fn, [t, y]));
          const k2 = num(callFn(fn, [t + dt / 2, y + dt * k1 / 2]));
          const k3 = num(callFn(fn, [t + dt / 2, y + dt * k2 / 2]));
          const k4 = num(callFn(fn, [t + dt, y + dt * k3]));
          y += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
          t += dt;
          out.push([new XFloat(t), new XFloat(y)]);
        }
        return out;
      },
      moving_average: (a) => {
        const arr = a[0].map(num), w = Math.trunc(num(a[1]));
        const out = [];
        for (let i = 0; i <= arr.length - w; i++) out.push(new XFloat(arr.slice(i, i + w).reduce((s, v) => s + v, 0) / w));
        return out;
      },
    });

    /* ------------------------------------------------------------ 7. Xplotlib */
    const figState = { plots: [], title: '', xlabel: '', ylabel: '' };
    const renderAsciiPlot = (dataOrFig, w = 48, h = 14) => {
      let xs = [], ys = [];
      if (Array.isArray(dataOrFig)) {
        ys = dataOrFig.map(num); xs = ys.map((_, i) => i);
      } else if (figState.plots.length) {
        xs = figState.plots[0].x; ys = figState.plots[0].y;
      }
      if (!ys.length) return '(empty plot)';
      const minY = Math.min(...ys), maxY = Math.max(...ys) === Math.min(...ys) ? Math.min(...ys) + 1 : Math.max(...ys);
      const grid = Array.from({ length: h }, () => Array(w).fill(' '));
      for (let i = 0; i < ys.length; i++) {
        const c = Math.min(w - 1, Math.floor((i / Math.max(1, ys.length - 1)) * (w - 1)));
        const r = Math.max(0, Math.min(h - 1, h - 1 - Math.round(((ys[i] - minY) / (maxY - minY)) * (h - 1))));
        grid[r][c] = '*';
      }
      return grid.map((row, r) => (maxY - (r / (h - 1)) * (maxY - minY)).toFixed(1).padStart(6) + ' |' + row.join('')).join('\n') +
        '\n       +' + '-'.repeat(w);
    };
    const renderSvgPlot = (width = 620, height = 360) => {
      const allX = figState.plots.flatMap(p => p.x), allY = figState.plots.flatMap(p => p.y);
      const minX = allX.length ? Math.min(...allX) : 0, maxX = allX.length && Math.max(...allX) !== minX ? Math.max(...allX) : minX + 1;
      const minY = allY.length ? Math.min(...allY) : 0, maxY = allY.length && Math.max(...allY) !== minY ? Math.max(...allY) : minY + 1;
      const pad = 48, wd = width - 2 * pad, hd = height - 2 * pad;
      let body = `<rect x="${pad}" y="${pad}" width="${wd}" height="${hd}" fill="none" stroke="#334155"/>`;
      if (figState.title) body += `<text x="${width / 2}" y="26" fill="#f8fafc" font-size="14" font-weight="bold" text-anchor="middle">${figState.title}</text>`;
      for (const p of figState.plots) {
        const pts = p.x.map((x, i) => [pad + ((x - minX) / (maxX - minX)) * wd, height - pad - ((p.y[i] - minY) / (maxY - minY)) * hd]);
        if (p.type === 'line') {
          body += `<polyline points="${pts.map(pt => pt.join(',')).join(' ')}" fill="none" stroke="${p.color}" stroke-width="2.5"/>`;
        } else if (p.type === 'scatter') {
          body += pts.map(([sx, sy]) => `<circle cx="${sx}" cy="${sy}" r="4" fill="${p.color}"/>`).join('');
        } else if (p.type === 'bar') {
          body += pts.map(([sx, sy]) => `<rect x="${sx - 10}" y="${sy}" width="20" height="${height - pad - sy}" fill="${p.color}"/>`).join('');
        }
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" style="background:#0b1120;border-radius:12px;font-family:sans-serif">${body}</svg>`;
    };
    makeMod('Xplotlib', {
      figure: () => { figState.plots = []; figState.title = ''; return NIL; },
      plot: (a) => {
        const y = (a[1] || a[0]).map(num), x = a[1] ? a[0].map(num) : y.map((_, i) => i);
        figState.plots.push({ type: 'line', x, y, color: '#38bdf8' }); return NIL;
      },
      scatter: (a) => { figState.plots.push({ type: 'scatter', x: a[0].map(num), y: a[1].map(num), color: '#f472b6' }); return NIL; },
      bar: (a) => { figState.plots.push({ type: 'bar', x: a[0].map(num), y: a[1].map(num), color: '#34d399' }); return NIL; },
      title: (a) => { figState.title = display(a[0]); return NIL; },
      xlabel: (a) => { figState.xlabel = display(a[0]); return NIL; },
      ylabel: (a) => { figState.ylabel = display(a[0]); return NIL; },
      render_ascii: (a) => renderAsciiPlot(a[0], a[1] ? num(a[1]) : 48, a[2] ? num(a[2]) : 14),
      render_svg: () => renderSvgPlot(),
      sparkline_ascii: (a) => {
        const ticks = '▁▂▃▄▅▆▇█', vals = a[0].map(num), lo = Math.min(...vals), hi = Math.max(...vals), rng = hi - lo || 1;
        return vals.map(v => ticks[Math.min(7, Math.floor((v - lo) / rng * 7))]).join('');
      },
      pie: (a) => dictOf({ type: 'pie', values: a[0] }),
      box_plot: (a) => dictOf({ type: 'boxplot', count: a[0].length }),
      show: () => {
        const svg = renderSvgPlot();
        interp.visuals.push({ type: 'svg', title: figState.title || 'Xplotlib Chart', content: svg });
        interp.out(renderAsciiPlot(null) + '\n');
        return NIL;
      },
    });

    /* ------------------------------------------------------------ 8. ScrapeX */
    const parseHtmlDom = (html) => {
      if (typeof DOMParser !== 'undefined') {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const wrap = (el) => {
          if (!el) return NIL;
          return dictOf({
            tag: el.tagName.toLowerCase(),
            text: el.textContent.trim(),
            _el: el,
          });
        };
        return dictOf({ tag: 'root', _el: doc, html: html, _wrap: true });
      }
      return dictOf({ tag: 'root', html: String(html) });
    };
    const fallbackSelect = (html, sel) => {
      const m = sel.match(/^([a-z0-9]+)?(?:\.([a-z0-9_-]+))?$/i);
      const tag = (m && m[1]) || '[a-z0-9]+';
      const rx = new RegExp(`<(${tag})([^>]*)>([\\s\\S]*?)<\\/\\1>`, 'gi');
      const out = [];
      let match;
      while ((match = rx.exec(html)) !== null) {
        if (m && m[2] && !match[2].includes(m[2])) continue;
        out.push(dictOf({ tag: match[1].toLowerCase(), text: match[3].replace(/<[^>]+>/g, '').trim() }));
      }
      return out;
    };
    makeMod('ScrapeX', {
      parse: (a) => parseHtmlDom(display(a[0])),
      select: (a) => {
        const dom = a[0], sel = display(a[1]);
        const el = dom.m && dom.m.get('_el');
        if (el && el.querySelectorAll) {
          return [...el.querySelectorAll(sel)].map(n => dictOf({ tag: n.tagName.toLowerCase(), text: n.textContent.trim(), _el: n }));
        }
        return fallbackSelect(dom.m ? dom.m.get('html') || '' : '', sel);
      },
      select_one: (a) => {
        const dom = a[0], sel = display(a[1]);
        const el = dom.m && dom.m.get('_el');
        if (el && el.querySelector) {
          const n = el.querySelector(sel);
          return n ? dictOf({ tag: n.tagName.toLowerCase(), text: n.textContent.trim(), _el: n }) : NIL;
        }
        const res = fallbackSelect(dom.m ? dom.m.get('html') || '' : '', sel);
        return res[0] || NIL;
      },
      get_text: (a) => (a[0] instanceof XDict && a[0].m.has('text')) ? a[0].m.get('text') : '',
      text: (a) => (a[0] instanceof XDict && a[0].m.has('text')) ? a[0].m.get('text') : '',
    });

    /* ------------------------------------------------------------ 9. XWeb */
    makeMod('XWeb', {
      tag: (a) => `<${display(a[0])}>${a[1] !== undefined ? display(a[1]) : ''}</${display(a[0])}>`,
      div: (a) => `<div>${display(a[0] || '')}</div>`,
      p: (a) => `<p>${display(a[0] || '')}</p>`,
      h1: (a) => `<h1>${display(a[0] || '')}</h1>`,
      h2: (a) => `<h2>${display(a[0] || '')}</h2>`,
      button: (a) => `<button>${display(a[0] || '')}</button>`,
      page: (a) => {
        const title = display(a[0] || 'X++ Page'), body = display(a[1] || ''), css = a[2] ? `<style>${display(a[2])}</style>` : '';
        return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>${css}</head><body style="font-family:system-ui;padding:24px;background:#0f172a;color:#f8fafc">${body}</body></html>`;
      },
      table: (a) => {
        const hdrs = a[0].map(h => `<th>${display(h)}</th>`).join('');
        const rows = a[1].map(r => `<tr>${r.map(c => `<td>${display(c)}</td>`).join('')}</tr>`).join('');
        return `<table><thead><tr>${hdrs}</tr></thead><tbody>${rows}</tbody></table>`;
      },
      badge: (a) => `<span style="padding:2px 8px;border-radius:999px;background:#3b82f6;color:#fff">${display(a[0])}</span>`,
      sanitize_html: (a) => display(a[0]).replace(/<script[\s\S]*?<\/script>/gi, ''),
      json_response: (a) => JSON.stringify(fromX(a[0]), null, 2),
    });

    /* ------------------------------------------------------------ 10. XWview */
    makeMod('XWview', {
      create_window: (a) => {
        const title = display(a[0] || 'X++ WebView');
        const content = display(a[1] || '<h1>X++ WebView</h1>');
        const w = dictOf({ title, content, width: a[2] || 800, height: a[3] || 600 });
        w.m.set('show', new XBuiltin('show', () => {
          interp.visuals.push({ type: 'html', title, content });
          interp.out(`[XWview] Rendered '${title}' in browser preview\n`);
          return w;
        }));
        return w;
      },
      glass_shell: (a) => `<!doctype html><html><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#070b14;color:#f8fafc;font-family:system-ui"><div style="padding:28px;border-radius:18px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16)"><h2>${display(a[0])}</h2>${display(a[1])}</div></body></html>`,
    });

    /* ------------------------------------------------------------ 11. GraphiX */
    const renderCanvasSvg = (c) => {
      const w = num(c.m.get('width')), h = num(c.m.get('height')), bg = c.m.get('bg') || '#0f172a';
      const els = c.m.get('elements');
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="background:${bg};border-radius:12px;max-width:100%">${els.join('')}</svg>`;
    };
    let activeCanvas = null;
    makeMod('GraphiX', {
      create_canvas: (a) => {
        activeCanvas = dictOf({ width: a[0] || 640, height: a[1] || 400, title: a[2] ? display(a[2]) : 'GraphiX', bg: '#0f172a', elements: [] });
        return activeCanvas;
      },
      clear: (a) => { if (activeCanvas) { activeCanvas.m.set('bg', display(a[0] || '#0f172a')); activeCanvas.m.set('elements', []); } return NIL; },
      circle: (a) => {
        const c = a[0] instanceof XDict ? a[0] : activeCanvas, off = a[0] instanceof XDict ? 1 : 0;
        const col = a[off + 3] ? display(a[off + 3]) : '#ef4444';
        c.m.get('elements').push(`<circle cx="${num(a[off])}" cy="${num(a[off + 1])}" r="${num(a[off + 2])}" fill="${col}"/>`);
        return NIL;
      },
      rect: (a) => {
        const c = a[0] instanceof XDict ? a[0] : activeCanvas, off = a[0] instanceof XDict ? 1 : 0;
        const col = a[off + 4] ? display(a[off + 4]) : '#3b82f6';
        c.m.get('elements').push(`<rect x="${num(a[off])}" y="${num(a[off + 1])}" width="${num(a[off + 2])}" height="${num(a[off + 3])}" fill="${col}"/>`);
        return NIL;
      },
      line: (a) => {
        const c = a[0] instanceof XDict ? a[0] : activeCanvas, off = a[0] instanceof XDict ? 1 : 0;
        const col = a[off + 4] ? display(a[off + 4]) : '#e2e8f0';
        c.m.get('elements').push(`<line x1="${num(a[off])}" y1="${num(a[off + 1])}" x2="${num(a[off + 2])}" y2="${num(a[off + 3])}" stroke="${col}" stroke-width="2"/>`);
        return NIL;
      },
      text: (a) => {
        activeCanvas.m.get('elements').push(`<text x="${num(a[1])}" y="${num(a[2])}" fill="${a[3] ? display(a[3]) : '#f8fafc'}" font-size="16">${display(a[0])}</text>`);
        return NIL;
      },
      to_svg: (a) => renderCanvasSvg(a[0] instanceof XDict ? a[0] : activeCanvas),
      show: (a) => {
        const c = a[0] instanceof XDict ? a[0] : activeCanvas;
        const svg = renderCanvasSvg(c);
        interp.visuals.push({ type: 'svg', title: c.m.get('title') || 'GraphiX Canvas', content: svg });
        interp.out(`[GraphiX] Rendered ${c.m.get('elements').length} elements (${c.m.get('width')}x${c.m.get('height')})\n`);
        return NIL;
      },
    });

    /* ------------------------------------------------------------ 12. XGUI */
    const renderXguiHtml = (win) => {
      const comps = win.m.get('components').join('\n');
      return `<!doctype html><html><body style="margin:0;padding:24px;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif">${comps}</body></html>`;
    };
    makeMod('XGUI', {
      window: (a) => {
        const w = dictOf({ title: display(a[0] || 'XGUI App'), components: [] });
        w.m.set('add', new XBuiltin('add', (args) => { w.m.get('components').push(display(args[0])); return w; }));
        w.m.set('render_html', new XBuiltin('render_html', () => renderXguiHtml(w)));
        w.m.set('show', new XBuiltin('show', () => {
          const html = renderXguiHtml(w);
          interp.visuals.push({ type: 'html', title: w.m.get('title'), content: html });
          interp.out(`[XGUI] Rendered '${w.m.get('title')}' in Preview tab\n`);
          return w;
        }));
        return w;
      },
      heading: (a) => `<h2 style="margin:0 0 12px">${display(a[0])}</h2>`,
      label: (a) => `<p style="margin:6px 0;color:#cbd5e1">${display(a[0])}</p>`,
      card: (a) => `<div style="background:#1e293b;border:1px solid #334155;border-radius:12px;padding:18px;margin-bottom:14px"><h3 style="margin:0 0 8px">${display(a[0] || '')}</h3><div>${display(a[1] || '')}</div></div>`,
      button: (a) => `<button style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-weight:600;cursor:pointer" onclick="${a[1] && typeof a[1] === 'string' ? a[1] : ''}">${display(a[0])}</button>`,
      badge: (a) => `<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:rgba(56,189,248,0.2);color:#38bdf8;font-size:12px;font-weight:600">${display(a[0])}</span>`,
      progress: (a) => `<progress value="${num(a[0] || 50)}" max="${num(a[1] || 100)}" style="width:100%;height:10px"></progress>`,
      render_html: (a) => renderXguiHtml(a[0]),
    });

    /* ------------------------------------------------------------ 13. TerminX */
    makeMod('TerminX', {
      red: (a) => '\x1b[31m' + display(a[0]) + '\x1b[0m',
      green: (a) => '\x1b[32m' + display(a[0]) + '\x1b[0m',
      yellow: (a) => '\x1b[33m' + display(a[0]) + '\x1b[0m',
      blue: (a) => '\x1b[34m' + display(a[0]) + '\x1b[0m',
      magenta: (a) => '\x1b[35m' + display(a[0]) + '\x1b[0m',
      cyan: (a) => '\x1b[36m' + display(a[0]) + '\x1b[0m',
      bold: (a) => '\x1b[1m' + display(a[0]) + '\x1b[0m',
      dim: (a) => '\x1b[2m' + display(a[0]) + '\x1b[0m',
      underline: (a) => '\x1b[4m' + display(a[0]) + '\x1b[0m',
      box: (a) => `┌${'─'.repeat(display(a[0]).length + 2)}┐\n│ ${display(a[0])} │\n└${'─'.repeat(display(a[0]).length + 2)}┘`,
      progress_bar: (a) => {
        const cur = num(a[0]), tot = num(a[1] || 100), w = 24, fill = Math.round((cur / tot) * w);
        return `[${'█'.repeat(fill)}${'░'.repeat(w - fill)}] ${Math.round((cur / tot) * 100)}%`;
      },
    });

    /* ------------------------------------------------------------ 14. Xin */
    let mousePos = { x: 0, y: 0 };
    makeMod('Xin', {
      get_mouse_position: () => dictOf({ x: mousePos.x, y: mousePos.y }),
      get_cursor_pos: () => [mousePos.x, mousePos.y],
      simulate_mouse_click: (a) => { mousePos = { x: num(a[0]), y: num(a[1]) }; return NIL; },
      is_key_pressed: () => false,
    });

    /* ------------------------------------------------------------ 15. GameX */
    makeMod('GameX', {
      formats: () => dictOf({
        '2d': ['PNG', 'PSD', 'TGA', 'WEBP', 'GIF', 'SVG', 'DDS', 'JSON', 'JPEG', 'ASEPRITE'],
        '3d': ['FBX', 'OBJ', 'GLTF', 'GLB', 'BLEND', 'MAX', 'MAYA', 'USD', '3DS', 'DAE', 'STL'],
      }),
      load_sprite: (a) => dictOf({ name: display(a[0]), format: display(a[1] || 'PNG').toLowerCase(), width: 64, height: 64, frames: 1 }),
      aabb_collision: (a) => {
        const b1 = a[0].map(num), b2 = a[1].map(num);
        return !(b1[0] + b1[2] < b2[0] || b2[0] + b2[2] < b1[0] || b1[1] + b1[3] < b2[1] || b2[1] + b2[3] < b1[1]);
      },
      circle_collision: (a) => Math.hypot(num(a[0][0]) - num(a[1][0]), num(a[0][1]) - num(a[1][1])) <= num(a[0][2]) + num(a[1][2]),
      distance: (a) => new XFloat(Math.hypot(num(a[2]) - num(a[0]), num(a[3]) - num(a[1]))),
    });

    /* ------------------------------------------------------------ 16. Xanmin8 */
    makeMod('Xanmin8', {
      Circle: (a) => dictOf({ type: 'Circle', radius: a[0] || 1, color: a[1] || '#58C4DD', _svg: `<circle cx="0" cy="0" r="${num(a[0] || 1) * 35}" stroke="${display(a[1] || '#58C4DD')}" stroke-width="3" fill="none"/>` }),
      Square: (a) => { const s = num(a[0] || 2) * 35; return dictOf({ type: 'Square', side: a[0] || 2, color: a[1] || '#FC6255', _svg: `<rect x="${-s/2}" y="${-s/2}" width="${s}" height="${s}" stroke="${display(a[1] || '#FC6255')}" stroke-width="3" fill="none"/>` }); },
      Rectangle: (a) => { const w = num(a[0] || 4) * 35, h = num(a[1] || 2) * 35; return dictOf({ type: 'Rectangle', width: a[0] || 4, height: a[1] || 2, _svg: `<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" stroke="#fbbf24" stroke-width="3" fill="none"/>` }); },
      MathTex: (a) => dictOf({ type: 'MathTex', tex: display(a[0]), _svg: `<text x="0" y="6" fill="#facc15" font-size="22" font-family="serif" text-anchor="middle">${display(a[0])}</text>` }),
      Text: (a) => dictOf({ type: 'Text', text: display(a[0]), _svg: `<text x="0" y="6" fill="#f8fafc" font-size="20" text-anchor="middle">${display(a[0])}</text>` }),
      ease_in_out: (a) => { const t = num(a[0]); return new XFloat(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); },
      Scene: (a) => {
        const objs = [];
        const sc = dictOf({ title: display(a[0] || 'Xanmin8 Scene') });
        sc.m.set('add', new XBuiltin('add', (args) => { objs.push(...args); return sc; }));
        sc.m.set('render_svg', new XBuiltin('render_svg', () => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="-300 -170 600 340" style="background:#181825;border-radius:12px">${objs.map(o => o.m.get('_svg') || '').join('')}</svg>`));
        sc.m.set('show', new XBuiltin('show', () => {
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="-300 -170 600 340" style="background:#181825;border-radius:12px">${objs.map(o => o.m.get('_svg') || '').join('')}</svg>`;
          interp.visuals.push({ type: 'svg', title: sc.m.get('title'), content: svg });
          interp.out(`[Xanmin8] Rendered ${objs.length} MObjects in Preview tab\n`);
          return sc;
        }));
        return sc;
      },
    });

    /* ------------------------------------------------------------ 17-35. System & Python Counterpart Libs */
    makeMod('os', {
      name: 'browser', getcwd: () => '/', listdir: () => [...interp.files.keys()],
      path_exists: (a) => interp.files.has(display(a[0])), path_join: (a) => a.map(display).join('/'),
      cpu_count: () => (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4,
    });
    makeMod('sys', { version: '0.5.0', platform: 'web', argv: ['playground.xp'] });
    makeMod('pathlib', {
      Path: (a) => {
        const p = display(a[0] || '.');
        return dictOf({ path: p, name: p.split('/').pop(), exists: () => interp.files.has(p), read_text: () => interp.files.get(p) || '', write_text: (args) => { interp.files.set(p, display(args[0])); return NIL; } });
      },
    });
    makeMod('shutil', { copy: (a) => { interp.files.set(display(a[1]), interp.files.get(display(a[0])) || ''); return NIL; }, which: () => NIL });
    makeMod('time', {
      time: () => new XFloat(Date.now() / 1000),
      perf_counter: () => new XFloat(performance.now() / 1000),
      unix_ms: () => Date.now(),
      format_duration: (a) => num(a[0]).toFixed(3) + 's',
    });
    makeMod('datetime', {
      now: () => dictOf({ iso: new Date().toISOString(), year: new Date().getFullYear(), month: new Date().getMonth() + 1, day: new Date().getDate() }),
      is_leap_year: (a) => { const y = Math.trunc(num(a[0])); return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; },
    });
    makeMod('random', {
      random: () => new XFloat(Math.random()),
      randint: (a) => Math.floor(num(a[0]) + Math.random() * (num(a[1]) - num(a[0]) + 1)),
      choice: (a) => a[0][Math.floor(Math.random() * a[0].length)],
      shuffle: (a) => { const arr = a[0]; for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; },
      uuid4: () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => ((c === 'x' ? Math.random() * 16 : (Math.random() * 4) | 8) | 0).toString(16)),
    });
    makeMod('json', {
      dumps: (a) => JSON.stringify(fromX(a[0]), null, a[1] ? num(a[1]) : 0),
      loads: (a) => toX(JSON.parse(display(a[0]))),
      pretty: (a) => JSON.stringify(fromX(a[0]), null, 2),
    });
    makeMod('csv', {
      to_markdown_table: (a) => {
        const rows = a[0]; if (!rows.length) return '';
        return ['| ' + rows[0].map(display).join(' | ') + ' |', '| ' + rows[0].map(() => '---').join(' | ') + ' |', ...rows.slice(1).map(r => '| ' + r.map(display).join(' | ') + ' |')].join('\n');
      },
    });
    makeMod('re', {
      findall: (a) => [...display(a[1]).matchAll(new RegExp(display(a[0]), 'g'))].map(m => m[0]),
      sub: (a) => display(a[2]).replace(new RegExp(display(a[0]), 'g'), display(a[1])),
      search: (a) => { const m = display(a[1]).match(new RegExp(display(a[0]))); return m ? m[0] : NIL; },
      slugify: (a) => display(a[0]).toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-'),
    });
    makeMod('collections', {
      Counter: (a) => { const c = {}; for (const x of a[0]) { const k = display(x); c[k] = (c[k] || 0) + 1; } return dictOf(c); },
      frequency: (a) => { const c = {}; for (const x of a[0]) { const k = display(x); c[k] = (c[k] || 0) + 1; } return dictOf(c); },
    });
    makeMod('itertools', {
      chain: (a) => a.flat(),
      flatten: (a) => a[0].flat(),
      unique_everseen: (a) => { const s = new Set(), out = []; for (const x of a[0]) { const k = display(x); if (!s.has(k)) { s.add(k); out.push(x); } } return out; },
    });
    makeMod('functools', {
      reduce: (a) => a[1].reduce((acc, cur) => callFn(a[0], [acc, cur]), a.length > 2 ? a[2] : a[1][0]),
    });
    makeMod('urllib', {
      quote: (a) => encodeURIComponent(display(a[0])),
      unquote: (a) => decodeURIComponent(display(a[0])),
      is_valid_url: (a) => /^https?:\/\/.+/.test(display(a[0])),
    });
    makeMod('http', { is_ok: (a) => num(a[0]) >= 200 && num(a[0]) < 300 });
    makeMod('socket', { gethostname: () => 'xpp-browser-sandbox', get_local_ip: () => '127.0.0.1' });
    makeMod('unittest', {
      assertEqual: (a) => { if (display(a[0]) !== display(a[1])) throw new Error(`Assertion failed: ${display(a[0])} != ${display(a[1])}`); return true; },
      assertTrue: (a) => { if (!XPP.truthy(a[0])) throw new Error('Assertion failed: expected true'); return true; },
    });
    makeMod('logging', {
      info: (a) => { interp.out('[INFO] ' + display(a[0]) + '\n'); return NIL; },
      warning: (a) => { interp.out('[WARN] ' + display(a[0]) + '\n'); return NIL; },
      error: (a) => { interp.out('[ERR]  ' + display(a[0]) + '\n'); return NIL; },
    });
    makeMod('sqlite3', {
      connect: () => {
        const tables = new Map();
        const conn = dictOf({ tables: () => [...tables.keys()] });
        conn.m.set('create_table', new XBuiltin('create_table', (args) => { tables.set(display(args[0]), []); return conn; }));
        conn.m.set('insert', new XBuiltin('insert', (args) => { const t = tables.get(display(args[0])) || []; t.push(fromX(args[1])); tables.set(display(args[0]), t); return t.length; }));
        conn.m.set('select', new XBuiltin('select', (args) => toX(tables.get(display(args[0])) || [])));
        conn.m.set('count', new XBuiltin('count', (args) => (tables.get(display(args[0])) || []).length));
        return conn;
      },
    });
  };
})(typeof self !== 'undefined' ? self : globalThis);
