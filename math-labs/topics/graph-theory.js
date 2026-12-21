'use strict';
(() => {
  const L = window.Lab, T = L.T, fmt = L.fmt, D = window.LabDefs = window.LabDefs || {};
  const tx0 = String.raw;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  // Shorten a segment so it stops at the node circles.
  const trim = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [[a[0] + dx / l * r, a[1] + dy / l * r], [b[0] - dx / l * r, b[1] - dy / l * r]]; };
  const weightTag = (f, p, w, o = {}) => { f.rect(p[0] - 0.2, p[1] - 0.18, 0.4, 0.36, { c: o.c || 'muted', fill: 'plate', fo: 1, w: o.strong ? 1.6 : 0.8, rx: 3, layer: 'main' }); f.text(p[0], p[1], String(w), { dy: 4, small: true, c: o.c || 'ink' }); };
  const clickable = (el, label, fn) => { el.style.cursor = 'pointer'; el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', label); el.addEventListener('click', fn); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };

  /* ---------- 1. Dijkstra ---------- */
  const SN = ['S', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'T'];
  const SP = [[0.7, 3], [2.8, 5.2], [2.8, 0.8], [5, 3], [5.2, 5.5], [5.2, 0.5], [7.4, 4.8], [7.4, 1.2], [9.3, 3]];
  const SE = [[0, 1, 4, 0], [0, 2, 3, 0], [1, 3, 2, 1], [2, 3, 3, 1], [1, 4, 3, 0], [2, 5, 4, 0], [3, 4, 2, 1], [3, 5, 3, 1], [3, 6, 3, 1], [3, 7, 3, 1], [4, 6, 4, 0], [5, 7, 2, 0], [6, 8, 3, 0], [7, 8, 4, 0], [6, 7, 2, 0]];
  const LABDIR = [[-1, 0], [0, 1], [0, -1], [1, 0], [0, 1], [0, -1], [0, 1], [0, -1], [1, 0]];
  function dijkstra(n, edges, src) {
    const adj = L.seq(n, () => []);
    edges.forEach(([a, b, w], i) => { adj[a].push([b, w, i]); adj[b].push([a, w, i]); });
    const dist = new Array(n).fill(Infinity), pred = new Array(n).fill(-1), done = new Array(n).fill(false);
    dist[src] = 0;
    const frames = [{ dist: dist.slice(), pred: pred.slice(), done: done.slice(), cur: -1 }];
    let relax = 0;
    for (let k = 0; k < n; k++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0) break;
      done[u] = true;
      for (const [x, w, ei] of adj[u]) if (!done[x] && dist[u] + w < dist[x]) { dist[x] = dist[u] + w; pred[x] = ei; relax++; }
      frames.push({ dist: dist.slice(), pred: pred.slice(), done: done.slice(), cur: u });
    }
    return { frames, dist, pred, relax };
  }
  D.shortest = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, tgt = st.target ?? 8, traffic = v.traffic;
      const edges = SE.map(([a, b, w, city]) => [a, b, city ? w * traffic : w, city]);
      if (v.shortcut) edges.push([1, 6, 4, 0]);
      const { frames, dist, pred, relax } = dijkstra(9, edges, 0);
      const route = []; for (let x = tgt; x !== 0 && pred[x] >= 0; ) { const e = edges[pred[x]]; route.push(pred[x]); x = e[0] === x ? e[1] : e[0]; }
      const f = L.fig(ctx.host, { axes: false, x: [-0.3, 10.3], y: [-0.3, 6.4], equal: true, maxH: 440 });
      f.circle(5, 3, 1.35, { c: 'c2', fill: true, fo: 0.07, w: 1, dash: '3 4', layer: 'under' });
      f.text(5, 3, T('downtown', '中心街'), { dy: 42, small: true, c: 'c2' });
      const R = 0.42;
      const draw = (k) => {
        const fr0 = frames[Math.min(k, frames.length - 1)], fin = k >= frames.length - 1, fr = fin ? Object.assign({}, fr0, { cur: -1 }) : fr0;
        f.clear('main'); f.clear('over');
        edges.forEach(([a, b, w, city], i) => {
          const inTree = fr.pred.includes(i) && (fr.done[a] || fr.done[b]);
          const onRoute = fin && route.includes(i);
          const sty = { c: onRoute ? 'hl' : inTree ? 'c1' : 'muted', w: onRoute ? 6 : inTree ? 3.2 : 1.6, op: onRoute || inTree ? 1 : 0.7 };
          if (i === 15) {
            const A = SP[a], B = SP[b], C = [5, 3.9], bz = (t) => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]; };
            f.line(L.seq(41, (j) => bz(0.08 + 0.84 * j / 40)), Object.assign(sty, { dash: '7 4' }));
            weightTag(f, bz(0.62), w);
          } else {
            const [p, q] = trim(SP[a], SP[b], R);
            f.line([p, q], sty);
            const t = a === 3 && b === 4 ? 0.75 : 0.5, dx = SP[b][0] - SP[a][0], dy = SP[b][1] - SP[a][1], l = Math.hypot(dx, dy), nx = -dy / l * 0.3, ny = dx / l * 0.3;
            weightTag(f, [SP[a][0] + dx * t + nx, SP[a][1] + dy * t + ny], w, { c: city && traffic > 1 ? 'c2' : undefined });
          }
        });
        SP.forEach((P, i) => {
          const done = fr.done[i], front = !done && fr.dist[i] < Infinity, cur = fr.cur === i;
          const el = f.circle(P[0], P[1], R, { c: cur ? 'hl' : done ? 'c1' : front ? 'c2' : 'muted', fill: cur ? 'hl' : done ? 'c1' : 'plate', fo: done || cur ? 0.9 : 1, w: i === tgt ? 3.4 : 2 });
          const nt = f.text(P[0], P[1], SN[i], { dy: 5, c: done || cur ? 'plate' : 'ink' }); nt.style.stroke = 'none'; nt.style.fontSize = '14px';
          const dlab = fr.dist[i] < Infinity ? String(fr.dist[i]) : '∞';
          const dir = LABDIR[i], off = R + 0.12;
          f.text(P[0] + dir[0] * off, P[1] + dir[1] * off, dlab, { anchor: dir[0] > 0 ? 'start' : dir[0] < 0 ? 'end' : 'middle', dy: dir[1] > 0 ? -2 : dir[1] < 0 ? 14 : 5, dx: dir[0] * 2, c: front ? 'c2' : done ? 'c1' : 'muted' });
          if (i !== 0) clickable(el, T(`Route to ${SN[i]}`, `${SN[i]} までの経路`), () => { st.target = i; ctx.redraw(); });
        });
      };
      const STEP = 0.8;
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(frames.length - 1, Math.floor(t / STEP));
        draw(k);
        const fr = frames[k];
        L.setText(label, k < frames.length - 1 ? (fr.cur >= 0 ? T(`settled ${SN[fr.cur]} at distance ${fr.dist[fr.cur]}`, `${SN[fr.cur]} を距離 ${fr.dist[fr.cur]} で確定`) : T(tx0`start: \(d(S)=0\)`, tx0`開始：\(d(S)=0\)`)) : '');
        return k < frames.length - 1;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run Dijkstra step by step', 'ダイクストラ法を1段ずつ実行') });
      L.legend(ctx.host, [{ kind: 'dot', c: 'c1', label: T('settled: distance is final', '確定：距離は最終値') }, { kind: 'dot', c: 'c2', label: T('frontier: tentative distance', '前線：暫定距離') }, { c: 'c1', label: T('shortest-path tree', '最短経路木') }, { c: 'hl', label: T(`route S to ${SN[tgt]}`, `S から ${SN[tgt]} への経路`) }]);
      const names = []; for (let x = tgt; ; ) { names.unshift(SN[x]); if (x === 0 || pred[x] < 0) break; const e = edges[pred[x]]; x = e[0] === x ? e[1] : e[0]; }
      const order = frames.slice(1).map((fr) => SN[fr.cur]).join(' ');
      ctx.readout([{ k: tx0`\(d(${SN[tgt]})\)`, v: String(dist[tgt]), tone: 'key' }, { k: T('route', '経路'), v: names.join(' → ') }, { k: T('settling order', '確定の順'), v: order }, { k: T('label improvements', 'ラベルの更新回数'), v: String(relax) }],
        T('Click any node to route to it. Orange weights are downtown roads, multiplied by the traffic weight.', 'ノードをクリックするとそこへの経路を表示します。橙の重みは中心街の道路で、混雑重みが掛かっています。'));
    },
  };

  /* ---------- 2. Kruskal and the cut property ---------- */
  const KP = [[1, 1.2], [1, 4.4], [3, 0.6], [3, 3.6], [5, 1.6], [5, 4.8], [7, 0.8], [7, 3.8], [9, 1.6], [9, 4.6]];
  const KE = [[0, 1, 4], [0, 2, 3], [1, 3, 5], [0, 3, 6], [2, 3, 2], [2, 4, 7], [3, 4, 4], [3, 5, 6], [1, 5, 8], [4, 5, 3], [4, 6, 5], [5, 7, 7], [4, 7, null], [6, 7, 2], [6, 8, 4], [7, 9, 3], [8, 9, 5], [7, 8, 6]];
  const CAND = 12;
  D.spanning = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const cut = Math.round(v.cut), edges = KE.map(([a, b, w]) => [a, b, w ?? v.w]);
      const order = edges.map((e, i) => i).sort((i, j) => edges[i][2] - edges[j][2] || i - j);
      const parent = L.seq(10, (i) => i), find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const steps = order.map((i) => { const [a, b] = edges[i], ra = find(a), rb = find(b); if (ra !== rb) { parent[ra] = rb; return [i, true]; } return [i, false]; });
      const tree = new Set(steps.filter((s) => s[1]).map((s) => s[0]));
      const wT = [...tree].reduce((s, i) => s + edges[i][2], 0);
      const left = (i) => KP[i][0] < 2 * cut;
      const crossing = edges.map((e, i) => i).filter((i) => left(edges[i][0]) !== left(edges[i][1]));
      const minW = Math.min(...crossing.map((i) => edges[i][2]));
      const lightest = crossing.filter((i) => edges[i][2] === minW);
      const f = L.fig(ctx.host, { axes: false, x: [0, 10], y: [-0.4, 5.6], equal: true, maxH: 420 });
      f.rect(0, -0.4, 2 * cut, 6, { c: 'c4', fo: 0.06, nostroke: true, layer: 'under' });
      f.line([[2 * cut, -0.4], [2 * cut, 5.6]], { c: 'c4', w: 2, dash: '7 5', layer: 'under' });
      f.text(2 * cut, 5.6, T('cut', 'カット'), { dy: 14, dx: 6, anchor: 'start', small: true, c: 'c4' });
      const R = 0.4;
      // crossing edges carry their tag 35% of the way from the left endpoint, so the tag clears the cut line
      const tagAt = (i) => { const [a, b] = edges[i]; if (!crossing.includes(i)) return mid(KP[a], KP[b]); const [P, Q] = left(a) ? [KP[a], KP[b]] : [KP[b], KP[a]]; return [P[0] + (Q[0] - P[0]) * 0.35, P[1] + (Q[1] - P[1]) * 0.35]; };
      const draw = (k) => {
        f.clear('main'); f.clear('over');
        const status = new Map(steps.slice(0, k).map(([i, ok]) => [i, ok])), cur = k < steps.length ? steps[k][0] : -1, fin = k >= steps.length;
        edges.forEach(([a, b, w], i) => {
          const [p, q] = trim(KP[a], KP[b], R), s = status.get(i), cross = crossing.includes(i);
          const style = i === cur ? { c: 'hl', w: 4.5 } : s === true ? { c: 'c1', w: 4.2 } : s === false ? { c: cross ? 'c2' : 'muted', w: 1.2, dash: '3 4', op: 0.7 } : { c: cross ? 'c2' : 'muted', w: cross ? 2 : 1.4, op: 0.75 };
          f.line([p, q], style);
          weightTag(f, tagAt(i), w, { c: i === CAND ? 'c3' : cross ? 'c2' : undefined, strong: i === CAND || (fin && lightest.includes(i)) });
        });
        KP.forEach((P, i) => { f.circle(P[0], P[1], R, { c: 'ink', fill: left(i) ? 'c4' : 'plate', fo: left(i) ? 0.45 : 1, w: 2 }); f.text(P[0], P[1], String(i + 1), { dy: 5 }).style.stroke = 'none'; });
        if (fin) lightest.forEach((i) => { const m = tagAt(i); f.circle(m[0], m[1] - 0.09, 0.31, { c: 'hl', w: 2.6 }); });
      };
      ctx.state.anim = L.animator(ctx.host, (dt, t, label) => {
        const k = Math.min(steps.length, Math.floor(t / 0.55));
        draw(k);
        if (k < steps.length) { const [i, ok] = steps[k]; const [a, b, w] = edges[i]; L.setText(label, `${a + 1}–${b + 1} (${w}): ${ok ? T('added', '追加') : T('rejected, it would close a cycle', '閉路ができるので除外')}`); } else L.setText(label, '');
        return k < steps.length;
      }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Run Kruskal, lightest edge first', 'クラスカル法を軽い辺から実行') });
      L.legend(ctx.host, [{ c: 'c1', label: T('minimum spanning tree', '最小全域木') }, { c: 'c2', label: T('edges crossing the cut', 'カットを横切る辺') }, { kind: 'dot', c: 'hl', label: T('lightest crossing edge', '最軽量の横断辺') }, { kind: 'fill', c: 'c4', label: T('one side of the cut', 'カットの片側') }, { kind: 'dot', c: 'c3', label: T('candidate edge 5–8', '候補の辺 5–8') }]);
      const allIn = lightest.every((i) => tree.has(i));
      ctx.readout([{ k: tx0`\(w(T)\)`, v: String(wT), tone: 'key' }, { k: tx0`\(|T|\)`, v: tx0`\(${tree.size}=|V|-1\)` }, { k: T('lightest crossing weight', '最軽量の横断辺の重み'), v: String(minW) }, { k: T('in the tree?', '木に含まれる？'), v: allIn ? T('yes', 'はい') : T('one of the tied edges', '同点の辺の一つ'), tone: allIn ? 'good' : undefined }, { k: T('candidate 5–8 in the tree?', '候補 5–8 は木に？'), v: tree.has(CAND) ? T('yes', 'はい') : T('no', 'いいえ') }],
        lightest.length > 1 ? T('Several crossing edges tie for lightest, so more than one minimum tree exists.', '最軽量の横断辺が複数あるため、最小全域木は1つに限りません。') : '');
    },
  };

  /* ---------- 3. centrality ---------- */
  function buildNet(hub, extra) {
    const pos = [], names = [], E = [];
    const ring = (cx, dir, labs) => labs.forEach((s, k) => { const th = Math.PI * (dir > 0 ? 0 : 1) + dir * (k * 2 * Math.PI) / 5; pos.push([cx + 1.25 * Math.cos(th), 3 + 1.25 * Math.sin(th)]); names.push(s); });
    ring(2.9, 1, ['A', 'B', 'C', 'D', 'E']);
    ring(9.1, -1, ['F', 'G', 'H', 'J', 'K']);
    pos.push([6, 3]); names.push('X');
    const inner = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 3], [2, 4]];
    inner.forEach(([a, b]) => { E.push([a, b]); E.push([a + 5, b + 5]); });
    E.push([1, 10], [4, 10], [6, 10], [9, 10]);
    const hubI = 2;
    for (let k = 0; k < hub; k++) { const th = Math.PI * (0.8 + (k - 1.5) * 0.24); pos.push([pos[hubI][0] + 1.35 * Math.cos(th), pos[hubI][1] + 1.35 * Math.sin(th)]); names.push(['p', 'q', 'r', 's'][k]); E.push([hubI, pos.length - 1]); }
    [[1, 6], [4, 9], [0, 5]].slice(0, extra).forEach(([a, b]) => E.push([a, b, 'long']));
    return { pos, names, E };
  }
  function measures(n, E) {
    const adj = L.seq(n, () => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const deg = adj.map((a) => a.length / (n - 1));
    const clo = [], bet = new Array(n).fill(0);
    for (let s = 0; s < n; s++) {
      const d = new Array(n).fill(-1), sig = new Array(n).fill(0), P = L.seq(n, () => []), S = [], Q = [s];
      d[s] = 0; sig[s] = 1;
      while (Q.length) { const u = Q.shift(); S.push(u); for (const w of adj[u]) { if (d[w] < 0) { d[w] = d[u] + 1; Q.push(w); } if (d[w] === d[u] + 1) { sig[w] += sig[u]; P[w].push(u); } } }
      clo.push((n - 1) / d.reduce((a, b) => a + b, 0));
      const del = new Array(n).fill(0);
      while (S.length) { const w = S.pop(); for (const u of P[w]) del[u] += sig[u] / sig[w] * (1 + del[w]); if (w !== s) bet[w] += del[w]; }
    }
    const norm = (n - 1) * (n - 2); // ordered pairs count twice
    return { deg, clo, bet: bet.map((b) => b / norm) };
  }
  D.centrality = {
    render(ctx, v) {
      const hub = Math.round(v.hub), extra = Math.round(v.bridge), mode = Math.round(v.measure ?? 2);
      const { pos, names, E } = buildNet(hub, extra), n = pos.length, M = measures(n, E);
      const keys = ['deg', 'clo', 'bet'], cols = ['c1', 'c3', 'c2'];
      const lab = [T('degree', '次数'), T('closeness', '近接'), T('betweenness', '媒介')];
      const val = M[keys[mode]], mx = Math.max(...val) || 1;
      const f = L.fig(ctx.host, { axes: false, x: [0, 12], y: [0.9, 5.5], equal: true, maxH: 380 });
      E.forEach(([a, b, long]) => {
        if (long) { const c = [(pos[a][0] + pos[b][0]) / 2, (pos[a][1] + pos[b][1]) / 2 + (pos[a][1] > 3.1 ? 1.7 : pos[a][1] < 2.9 ? -1.7 : 1.9)]; f.line(L.seq(31, (i) => { const t = i / 30, u = 1 - t; return [u * u * pos[a][0] + 2 * u * t * c[0] + t * t * pos[b][0], u * u * pos[a][1] + 2 * u * t * c[1] + t * t * pos[b][1]]; }), { c: 'c4', w: 1.8, op: 0.8, layer: 'under' }); } else f.line([pos[a], pos[b]], { c: 'muted', w: 1.6, op: 0.8, layer: 'under' });
      });
      const top = val.indexOf(mx);
      pos.forEach((P, i) => {
        const r = 0.2 + 0.3 * val[i] / mx;
        f.circle(P[0], P[1], r, { c: 'plate', fill: 'plate', fo: 1, w: 0 });
        f.circle(P[0], P[1], r, { c: i === top ? 'hl' : cols[mode], fill: true, fo: 0.2 + 0.5 * val[i] / mx, w: i === top ? 2.6 : 1.6 });
        f.text(P[0], P[1], names[i], { dy: 5 });
      });
      L.h('p', 'lab-cap', ctx.host, T('All three measures for every node, each scaled so its largest value is 1', '全ノードの3つの指標（各指標の最大値を1に揃えています）'));
      const g = L.fig(ctx.host, { x: [0.4, n + 0.6], y: [0, 1.24], aspect: 0.26, minH: 170, maxH: 230, ticksX: names.map((s, i) => [i + 1, s]), ticksY: [[0, '0'], [0.5, '0.5'], [1, '1']] });
      g.rect(top + 1 - 0.46, 0, 0.92, 1.24, { c: 'hl', fill: true, fo: 0.16, w: 1.4, layer: 'under' });
      g.text(top + 1, 1.24, T(`top: ${names[top]}`, `最上位：${names[top]}`), { dy: 12, small: true, c: 'hl' });
      keys.forEach((k, j) => { const m = Math.max(...M[k]) || 1; M[k].forEach((x, i) => g.rect(i + 1 - 0.36 + j * 0.24, 0, 0.22, x / m, { c: i === top && j === mode ? 'hl' : cols[j], fo: j === mode ? 0.8 : 0.3, w: i === top && j === mode ? 2 : j === mode ? 1.4 : 0.6 })); });
      g.hover((x) => { const i = Math.round(x) - 1; if (i < 0 || i >= n) return null; return { x: i + 1, text: `${names[i]}: ${lab[0]} ${fmt(M.deg[i], 3)}, ${lab[1]} ${fmt(M.clo[i], 3)}, ${lab[2]} ${fmt(M.bet[i], 3)}` }; });
      L.legend(ctx.host, keys.map((k, j) => ({ kind: 'fill', c: cols[j], label: lab[j] + (j === mode ? T(' (node size above)', '（上図のノードの大きさ）') : '') })).concat(extra ? [{ c: 'c4', label: T('extra links between the groups', '群の間の追加リンク') }] : []));
      const iX = names.indexOf('X'), iC = names.indexOf('C');
      ctx.readout([{ k: T(`top by ${lab[mode]}`, `${lab[mode]}の最上位`), v: `${names[top]} (${fmt(mx, 3)})`, tone: 'key' }, { k: T('leaves on C, extra links', 'C の葉、追加リンク'), v: `${hub}, ${extra}` }, { k: T('bridge X: degree, betweenness', '橋 X：次数、媒介'), v: `${fmt(M.deg[iX], 3)}, ${fmt(M.bet[iX], 3)}` }, { k: T('hub C: degree, betweenness', 'ハブ C：次数、媒介'), v: `${fmt(M.deg[iC], 3)}, ${fmt(M.bet[iC], 3)}` }],
        T(tx0`Values are normalized: degree by \(n-1\), closeness as \((n-1)/\sum_u d(u,v)\), betweenness by the number of pairs not involving the node.`, tx0`値は規格化しています。次数は \(n-1\) で割り、近接は \((n-1)/\sum_u d(u,v)\)、媒介はそのノードを含まない組の数で割っています。`));
    },
  };

  /* ---------- models for the new experiments ---------- */
  const tx = String.raw;
  // Euler trails by Hierholzer's algorithm on a multigraph given as an edge list; returns the edge sequence or null
  function degrees(n, E) { const d = new Array(n).fill(0); E.forEach(([a, b]) => { d[a]++; d[b]++; }); return d; }
  function eulerTrail(n, E) {
    const d = degrees(n, E), odd = d.map((x, i) => (x % 2 ? i : -1)).filter((i) => i >= 0);
    if (odd.length !== 0 && odd.length !== 2) return null;
    const adj = L.seq(n, () => []); E.forEach(([a, b], i) => { adj[a].push([b, i]); adj[b].push([a, i]); });
    const used = new Array(E.length).fill(false), start = odd.length ? odd[0] : d.findIndex((x) => x > 0);
    const stack = [[start, -1]], out = [];
    while (stack.length) {
      const [v] = stack[stack.length - 1];
      while (adj[v].length && used[adj[v][adj[v].length - 1][1]]) adj[v].pop();
      if (adj[v].length) { const [w, i] = adj[v].pop(); used[i] = true; stack.push([w, i]); } else { const [, i] = stack.pop(); if (i >= 0) out.push(i); }
    }
    if (out.length !== E.length) return null; // disconnected
    out.reverse();
    // the vertex sequence
    const seq = [start]; out.forEach((i) => { const [a, b] = E[i], x = seq[seq.length - 1]; seq.push(a === x ? b : a); });
    return { edges: out, verts: seq, closed: odd.length === 0 };
  }
  // a Hamiltonian cycle by backtracking (small graphs); also counts the partial paths tried
  function hamiltonCycle(n, E) {
    const A = L.seq(n, () => new Set()); E.forEach(([a, b]) => { if (a !== b) { A[a].add(b); A[b].add(a); } });
    const path = [0], on = new Array(n).fill(false); on[0] = true; let tried = 0;
    const go = () => {
      tried++;
      if (path.length === n) return A[path[n - 1]].has(0);
      for (const w of [...A[path[path.length - 1]]].sort((x, y) => x - y)) if (!on[w]) { on[w] = true; path.push(w); if (go()) return true; path.pop(); on[w] = false; }
      return false;
    };
    const found = go();
    return { cycle: found ? path.slice() : null, tried };
  }
  // maximum bipartite matching by augmenting paths (Kuhn); left 0..nl-1, right 0..nr-1, E = [[l, r]]
  function maxMatching(nl, nr, E) {
    const adj = L.seq(nl, () => []); E.forEach(([l, r]) => adj[l].push(r));
    const mR = new Array(nr).fill(-1), mL = new Array(nl).fill(-1), steps = [];
    for (let u = 0; u < nl; u++) {
      const seen = new Array(nr).fill(false), par = [];
      const dfs = (x) => { for (const r of adj[x]) { if (seen[r]) continue; seen[r] = true; if (mR[r] < 0 || dfs(mR[r])) { par.push([x, r]); mR[r] = x; mL[x] = r; return true; } } return false; };
      if (dfs(u)) steps.push({ path: par.slice().reverse(), M: mL.slice() });
      else steps.push({ path: null, u, M: mL.slice() });
    }
    // Koenig: Z = vertices reachable from unmatched left vertices by alternating paths; cover = (L \ Z) + (R n Z)
    const ZL = new Array(nl).fill(false), ZR = new Array(nr).fill(false), q = [];
    for (let u = 0; u < nl; u++) if (mL[u] < 0) { ZL[u] = true; q.push(u); }
    while (q.length) { const u = q.shift(); for (const r of adj[u]) if (!ZR[r] && mL[u] !== r) { ZR[r] = true; const w = mR[r]; if (w >= 0 && !ZL[w]) { ZL[w] = true; q.push(w); } } }
    const size = mL.filter((x) => x >= 0).length;
    const cover = { L: L.seq(nl, (i) => i).filter((i) => !ZL[i]), R: L.seq(nr, (i) => i).filter((i) => ZR[i]) };
    return { mL, mR, size, steps, cover, ZL, ZR };
  }
  // Hall violator: the left vertices reachable by alternating paths from one unmatched left vertex, and their neighbors
  function hallViolator(nl, nr, E, mm) {
    const u0 = mm.mL.findIndex((x) => x < 0); if (u0 < 0) return null;
    const adj = L.seq(nl, () => []); E.forEach(([l, r]) => adj[l].push(r));
    const S = new Set([u0]), N = new Set(), q = [u0];
    while (q.length) { const u = q.shift(); for (const r of adj[u]) if (!N.has(r)) { N.add(r); const w = mm.mR[r]; if (w >= 0 && !S.has(w)) { S.add(w); q.push(w); } } }
    return { S: [...S].sort((a, b) => a - b), N: [...N].sort((a, b) => a - b) };
  }
  // convex polyhedra: vertices, faces (ordered counterclockwise from outside) and edges, from the vertex set alone
  const PHI = (1 + Math.sqrt(5)) / 2;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  function hull(V) {
    const n = V.length, faces = [], keys = new Set();
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
      let nv = crs(sub(V[j], V[i]), sub(V[k], V[i])); const l = Math.hypot(...nv); if (l < 1e-9) continue; nv = nv.map((x) => x / l);
      let d = dot(nv, V[i]), pos = 0, neg = 0;
      for (let m = 0; m < n; m++) { const s = dot(nv, V[m]) - d; if (s > 1e-7) pos++; else if (s < -1e-7) neg++; }
      if (pos && neg) continue;
      if (pos) { nv = nv.map((x) => -x); d = -d; }
      const key = nv.map((x) => Math.round(x * 1e5)).join(','); if (keys.has(key)) continue; keys.add(key);
      const on = L.seq(n, (m) => m).filter((m) => Math.abs(dot(nv, V[m]) - d) < 1e-7);
      const c = [0, 1, 2].map((a) => on.reduce((s, m) => s + V[m][a], 0) / on.length), e1 = nrm(sub(V[on[0]], c)), e2 = crs(nv, e1);
      on.sort((a, b) => Math.atan2(dot(sub(V[a], c), e2), dot(sub(V[a], c), e1)) - Math.atan2(dot(sub(V[b], c), e2), dot(sub(V[b], c), e1)));
      faces.push({ v: on, n: nv });
    }
    const es = new Map(); faces.forEach((f) => f.v.forEach((a, i) => { const b = f.v[(i + 1) % f.v.length], key = Math.min(a, b) + '-' + Math.max(a, b); es.set(key, [Math.min(a, b), Math.max(a, b)]); }));
    return { faces, edges: [...es.values()] };
  }
  const SOLIDS = (() => {
    const s = [1, -1], P = [];
    const cyc = (x, y, z) => [[x, y, z], [y, z, x], [z, x, y]];
    const tet = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    const cube = []; s.forEach((a) => s.forEach((b) => s.forEach((c) => cube.push([a, b, c]))));
    const oct = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const ico = []; s.forEach((a) => s.forEach((b) => ico.push(...cyc(0, a, b * PHI))));
    const dod = cube.slice(); s.forEach((a) => s.forEach((b) => dod.push(...cyc(0, a / PHI, b * PHI))));
    for (const V0 of [tet, cube, oct, dod, ico]) { const V = V0.map(nrm), H = hull(V); P.push({ V, faces: H.faces, edges: H.edges }); }
    return P;
  })();
  // rotate a solid so that face f0 faces +z, then a Tutte (barycentric) drawing with that face as the outer face
  function orient(sol, f0 = 0) {
    const n = sol.faces[f0].n, z = [0, 0, 1], ax = crs(n, z), s = Math.hypot(...ax), c = dot(n, z);
    if (s < 1e-9) return sol.V.map((p) => (c > 0 ? p.slice() : [p[0], -p[1], -p[2]]));
    const k = ax.map((x) => x / s), th = Math.atan2(s, c);
    return sol.V.map((p) => { const kp = crs(k, p), kd = dot(k, p); return [0, 1, 2].map((i) => p[i] * Math.cos(th) + kp[i] * Math.sin(th) + k[i] * kd * (1 - Math.cos(th))); });
  }
  function tutte(sol, P3, f0 = 0) {
    const n = sol.V.length, outer = sol.faces[f0].v, fixed = new Array(n).fill(false), Q = P3.map(() => [0, 0]);
    const ang = outer.map((i) => Math.atan2(P3[i][1], P3[i][0]));
    outer.forEach((i, k) => { fixed[i] = true; Q[i] = [Math.cos(ang[k]), Math.sin(ang[k])]; });
    const adj = L.seq(n, () => []); sol.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    for (let it = 0; it < 600; it++) for (let i = 0; i < n; i++) if (!fixed[i]) { let x = 0, y = 0; adj[i].forEach((j) => { x += Q[j][0]; y += Q[j][1]; }); Q[i] = [x / adj[i].length, y / adj[i].length]; }
    return Q;
  }
  function greedyColor(n, E, order) {
    const adj = L.seq(n, () => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const col = new Array(n).fill(-1);
    order.forEach((v) => { const used = new Set(adj[v].map((w) => col[w])); let c = 0; while (used.has(c)) c++; col[v] = c; });
    return col;
  }
  function chromatic(n, E) {
    const adj = L.seq(n, () => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    for (let k = 1; k <= n; k++) { const col = new Array(n).fill(-1); const go = (v) => { if (v === n) return true; for (let c = 0; c < k; c++) if (adj[v].every((w) => col[w] !== c)) { col[v] = c; if (go(v + 1)) return true; } col[v] = -1; return false; }; if (go(0)) return { k, col }; }
    return { k: n, col: L.seq(n, (i) => i) };
  }
  const shuffleOrder = (n, seed) => { const o = L.seq(n, (i) => i); let s = seed * 9301 + 49297; for (let i = n - 1; i > 0 && seed > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const segX = (p, q, r, s) => { // proper crossing of segments pq and rs
    const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0;
  };

  /* ---------- 4. Euler and Hamiltonian circuits ---------- */
  const EG = [
    { name: ['Königsberg', 'ケーニヒスベルク'], P: [[0, 2.1], [0, -2.1], [-0.9, 0], [2.3, 0]], lab: ['N', 'S', 'I', 'E'], E: [[0, 2], [0, 2], [1, 2], [1, 2], [2, 3], [0, 3], [1, 3]], extra: [0, 1] },
    { name: ['house', '家'], P: [[-1, -1.6], [1, -1.6], [1, 0.6], [-1, 0.6], [0, 2.1]], lab: ['1', '2', '3', '4', '5'], E: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [2, 4], [3, 4]], extra: [0, 1] },
    { name: ['octahedron', '正八面体'], P: [[0, 2.2], [-1.9, -1.1], [1.9, -1.1], [0, -0.75], [0.65, 0.38], [-0.65, 0.38]], lab: ['1', '2', '3', '4', '5', '6'], E: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 4], [0, 5], [1, 5], [1, 3], [2, 3], [2, 4]], extra: [0, 3] },
    { name: ['Petersen graph', 'ピーターセングラフ'], P: L.seq(10, (i) => { const r = i < 5 ? 2.1 : 1.0, a = Math.PI / 2 + L.TAU * (i % 5) / 5; return [r * Math.cos(a), r * Math.sin(a) - 0.1]; }), lab: L.seq(10, (i) => String(i + 1)), E: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]], extra: [0, 2] },
  ];
  // draw an edge, bending parallel edges apart; returns the polyline
  function edgePts(G, E, i) {
    const [a, b] = E[i], par = E.map((e, j) => j).filter((j) => (E[j][0] === a && E[j][1] === b) || (E[j][0] === b && E[j][1] === a));
    const k = par.indexOf(i), off = par.length > 1 ? (k - (par.length - 1) / 2) * 0.9 : 0;
    const A = G.P[a], B = G.P[b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), C = [(A[0] + B[0]) / 2 - dy / l * off, (A[1] + B[1]) / 2 + dx / l * off];
    return L.seq(25, (j) => { const t = j / 24, u = 1 - t; return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]; });
  }
  D['gt-euler-hamilton'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const G = EG[L.clamp(Math.round(v.graph), 0, 3)], extra = Math.round(v.extra) === 1;
      const E = G.E.concat(extra ? [G.extra] : []), n = G.P.length, d = degrees(n, E), odd = d.map((x, i) => (x % 2 ? i : -1)).filter((i) => i >= 0);
      const tr = eulerTrail(n, E), H = hamiltonCycle(n, E);
      const row = L.h('div', 'lab-row', ctx.host);
      const c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      L.h('p', 'lab-cap', c1, tr ? T(`An Euler ${tr.closed ? 'circuit' : 'trail'}: every edge once, numbered in order. Odd vertices are ringed.`, `オイラー${tr.closed ? '回路' : '路'}：どの辺もちょうど1回ずつ通り、順番を番号で示します。奇頂点を輪で囲んでいます。`) : T(`No Euler trail: ${odd.length} vertices have odd degree (ringed).`, `オイラー路はありません。奇数次の頂点（輪で囲んだもの）が ${odd.length} 個あります。`));
      const box = { axes: false, x: [-2.9, 3.1], y: [-2.6, 2.75], equal: true, maxH: 360 };
      const f = L.fig(c1, box);
      const paths = E.map((e, i) => edgePts(G, E, i));
      const drawBase = (fg, emph) => E.forEach((e, i) => fg.line(paths[i], { c: i >= G.E.length ? 'c4' : 'muted', w: i >= G.E.length ? 2 : 1.6, dash: i >= G.E.length ? '6 4' : false, op: emph ? 0.5 : 0.8, layer: 'under' }));
      const drawNodes = (fg, layer) => G.P.forEach((p, i) => {
        if (odd.includes(i)) fg.circle(p[0], p[1], 0.34, { c: 'c2', w: 2.2, layer });
        fg.circle(p[0], p[1], 0.22, { c: 'ink', fill: 'plate', fo: 1, w: 1.6, layer });
        const t = fg.text(p[0], p[1], G.lab[i], { dy: 4, small: true, layer }); if (t && t.style) t.style.stroke = 'none';
      });
      drawBase(f, !!tr);
      const draw = (k) => {
        f.clear('main'); f.clear('over');
        if (!tr) { drawNodes(f, 'over'); return; }
        tr.edges.slice(0, k).forEach((ei, j) => { const pts = paths[ei]; f.line(pts, { c: 'c1', w: 3, op: 0.35 + 0.65 * (j + 1) / tr.edges.length, layer: 'main' }); const m = pts[12]; f.circle(m[0], m[1], 0.17, { c: 'c1', fill: 'plate', fo: 1, w: 1.2, layer: 'main' }); f.text(m[0], m[1], String(j + 1), { dy: 3.5, small: true, c: 'c1', layer: 'main' }); });
        drawNodes(f, 'over');
        const at = G.P[tr.verts[Math.min(k, tr.verts.length - 1)]]; f.circle(at[0], at[1], 0.3, { c: 'hl', w: 3, layer: 'over' });
      };
      if (!tr) drawNodes(f, 'over');
      if (tr) ctx.state.anim = L.animator(c1, (dt, t, label) => { const k = Math.min(tr.edges.length, Math.floor(t / 0.5)); draw(k); L.setText(label, k < tr.edges.length ? T(`edge ${k + 1} of ${tr.edges.length}`, `${tr.edges.length} 本中 ${k + 1} 本目の辺`) : ''); return k < tr.edges.length; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Trace the trail', '道をたどる') });
      // right: a Hamiltonian cycle
      L.h('p', 'lab-cap', c2, H.cycle ? T('A Hamiltonian cycle: every vertex once, back to the start.', 'ハミルトン閉路：どの頂点もちょうど1回ずつ通って出発点に戻ります。') : T(`No Hamiltonian cycle: a search through ${H.tried} partial paths finds none.`, `ハミルトン閉路はありません。${H.tried} 通りの部分経路を調べても見つかりません。`));
      const g = L.fig(c2, box);
      drawBase(g, !!H.cycle);
      if (H.cycle) { const cyc = H.cycle.concat([H.cycle[0]]); cyc.slice(0, -1).forEach((a, k) => { const b = cyc[k + 1], ei = E.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)); g.line(paths[ei], { c: 'c3', w: 3.4, layer: 'main' }); }); }
      drawNodes(g, 'over');
      if (H.cycle) H.cycle.forEach((i, k) => { const p = G.P[i]; g.text(p[0], p[1], String(k + 1), { dx: 20, dy: -14, small: true, c: 'c3' }); });
      L.legend(ctx.host, [{ c: 'c1', label: T('Euler trail, edges in order', 'オイラー路（辺の順番）') }, { c: 'c3', label: T('Hamiltonian cycle', 'ハミルトン閉路') }, { kind: 'dot', c: 'c2', label: T('odd degree', '奇数次') }].concat(extra ? [{ c: 'c4', dash: true, label: T('added edge', '追加した辺') }] : []));
      ctx.readout([
        { k: T('degrees', '次数'), v: d.join(', ') },
        { k: T('odd vertices', '奇頂点'), v: String(odd.length), tone: odd.length > 2 ? 'warn' : 'good' },
        { k: T('Euler', 'オイラー'), v: tr ? (tr.closed ? T('circuit', '回路') : T(`trail ${G.lab[tr.verts[0]]} to ${G.lab[tr.verts[tr.verts.length - 1]]}`, `${G.lab[tr.verts[0]]} から ${G.lab[tr.verts[tr.verts.length - 1]]} への路`)) : T('none', 'なし'), tone: 'key' },
        { k: T('Hamilton', 'ハミルトン'), v: H.cycle ? H.cycle.map((i) => G.lab[i]).join('–') : T('none', 'なし') },
      ], T(tx`The sum of the degrees is \(2|E|=${2 * E.length}\), so the number of odd vertices is always even. Euler's test is a quick count; deciding whether a Hamiltonian cycle exists is NP-complete.`, tx`次数の和は \(2|E|=${2 * E.length}\) なので、奇頂点の数は必ず偶数です。オイラーの判定は数えるだけですが、ハミルトン閉路の有無の判定は NP 完全です。`));
    },
  };

  /* ---------- 5. Matchings and Hall's theorem ---------- */
  const MPRESET = [
    [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [4, 5], [5, 4], [5, 0]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [2, 0], [2, 3], [3, 3], [3, 4], [4, 4], [4, 5], [5, 5], [5, 2], [0, 4]],
    [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4], [5, 5], [3, 5]],
  ];
  const MP = (side, i) => [side ? 4 : 0, 5 - i];
  D['gt-matching-hall'] = {
    render(ctx, v) {
      ctx.state.anim?.stop();
      const st = ctx.state, pre = L.clamp(Math.round(v.preset), 0, 2);
      if (st.pre !== pre) { st.pre = pre; st.off = new Set(); }
      const all = MPRESET[pre], E = all.filter((e, i) => !st.off.has(i)), mm = maxMatching(6, 6, E), hv = hallViolator(6, 6, E, mm);
      L.h('p', 'lab-cap', ctx.host, T('Six workers (left) and six jobs (right); an edge means the worker can do the job. Click an edge to remove or restore it. Play runs the augmenting-path algorithm one path at a time.', '6人の作業者（左）と6つの仕事（右）。辺はその作業者がその仕事をできることを表します。辺をクリックすると削除・復元できます。再生すると増加道のアルゴリズムが1本ずつ進みます。'));
      const row = L.h('div', 'lab-row', ctx.host), c1 = L.h('div', 'lab-col', row), c2 = L.h('div', 'lab-col', row);
      const f = L.fig(c1, { axes: false, x: [-1.1, 5.1], y: [-0.7, 5.6], equal: true, maxH: 400 });
      const ids = all.map((e, i) => i);
      // right: Hall's condition for every set of workers
      L.h('p', 'lab-cap', c2, T(tx`For every set \(S\) of workers, the number of jobs \(|N(S)|\) they can do between them. Hall's condition asks that no point lie below the diagonal \(|N(S)|=|S|\).`, tx`作業者の各集合 \(S\) について、合わせてできる仕事の数 \(|N(S)|\)。ホールの条件は、対角線 \(|N(S)|=|S|\) より下に点がないことです。`));
      const g = L.fig(c2, { x: [0.4, 6.6], y: [-0.4, 6.6], aspect: 0.9, maxH: 360, xlabel: tx`\(|S|\)`, ylabel: tx`\(|N(S)|\)`, ticksX: [1, 2, 3, 4, 5, 6].map((k) => [k, String(k)]), ticksY: [0, 2, 4, 6].map((k) => [k, String(k)]) });
      g.area([[0.4, 0.4], [6.6, 6.6], [6.6, -0.4], [0.4, -0.4]], { c: 'c2', fo: 0.07, base: -0.4 });
      g.line([[0.4, 0.4], [6.6, 6.6]], { c: 'ink', w: 1.2, dash: '4 4' });
      const cnt = new Map(), worst = new Array(7).fill(99);
      for (let m = 1; m < 64; m++) { let k = 0; const N = new Set(); for (let i = 0; i < 6; i++) if (m >> i & 1) { k++; E.forEach(([l, rr]) => { if (l === i) N.add(rr); }); } const key = k + ',' + N.size; cnt.set(key, (cnt.get(key) || 0) + 1); worst[k] = Math.min(worst[k], N.size); }
      cnt.forEach((c, key) => { const [k, nn] = key.split(',').map(Number); g.dot(k, nn, { c: nn < k ? 'c2' : 'c1', r: 2.5 + 1.6 * Math.sqrt(c), op: 0.75 }); });
      g.line([1, 2, 3, 4, 5, 6].map((k) => [k, worst[k]]), { c: 'muted', w: 1.2 });
      const draw = (k) => {
        f.clear('under'); f.clear('main'); f.clear('over');
        const step = k < mm.steps.length ? mm.steps[k] : null, M = k === 0 ? new Array(6).fill(-1) : mm.steps[Math.min(k, mm.steps.length) - 1].M;
        const fin = k >= mm.steps.length;
        if (fin && hv) { hv.S.forEach((i) => { const p = MP(0, i); f.rect(p[0] - 0.42, p[1] - 0.42, 0.84, 0.84, { c: 'c2', fo: 0.18, w: 1.6, rx: 6, layer: 'under' }); }); hv.N.forEach((i) => { const p = MP(1, i); f.rect(p[0] - 0.42, p[1] - 0.42, 0.84, 0.84, { c: 'c4', fo: 0.18, w: 1.6, rx: 6, layer: 'under' }); }); }
        ids.forEach((i) => {
          const [l, r] = all[i], off = st.off.has(i), inM = !off && M[l] === r, A = MP(0, l), B = MP(1, r);
          const el = f.line([[A[0] + 0.28, A[1]], [B[0] - 0.28, B[1]]], { c: off ? 'muted' : inM ? 'c1' : 'muted', w: inM ? 4.5 : 1.6, dash: off ? '3 4' : false, op: off ? 0.45 : inM ? 1 : 0.8, layer: 'main' });
          const hit = f.line([[A[0] + 0.28, A[1]], [B[0] - 0.28, B[1]]], { c: 'ink', w: 14, op: 0.001, layer: 'main' });
          if (hit && hit.style) { hit.style.cursor = 'pointer'; hit.style.pointerEvents = 'stroke'; hit.setAttribute('role', 'button'); hit.setAttribute('tabindex', '0'); hit.setAttribute('aria-label', T(`edge W${l + 1} to J${r + 1}`, `辺 W${l + 1}–J${r + 1}`)); const go = () => { if (st.off.has(i)) st.off.delete(i); else st.off.add(i); ctx.redraw(); }; hit.addEventListener('click', go); hit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); }
          void el;
        });
        if (step && step.path) {
          // the alternating path: new edges (x_i, r_i) and the old matched edges (x_{i+1}, r_i) they replace
          step.path.forEach(([x, r], j) => { const A = MP(0, x), B = MP(1, r); f.line([[A[0] + 0.28, A[1]], [B[0] - 0.28, B[1]]], { c: 'hl', w: 4, layer: 'over' }); const nx = step.path[j + 1]; if (nx) { const C = MP(0, nx[0]); f.line([[C[0] + 0.28, C[1]], [B[0] - 0.28, B[1]]], { c: 'c2', w: 3, dash: '5 4', layer: 'over' }); } });
        }
        for (let s = 0; s < 2; s++) for (let i = 0; i < 6; i++) {
          const p = MP(s, i), matched = s ? M.includes(i) : M[i] >= 0;
          f.circle(p[0], p[1], 0.27, { c: matched ? 'c1' : 'ink', fill: matched ? 'c1' : 'plate', fo: matched ? 0.25 : 1, w: 1.8, layer: 'over' });
          f.text(p[0], p[1], (s ? 'J' : 'W') + (i + 1), { dy: 4, small: true, layer: 'over' });
        }
        if (fin && mm.size < 6) { mm.cover.L.forEach((i) => { const p = MP(0, i); f.text(p[0] - 0.4, p[1], '■', { anchor: 'end', dy: 4, small: true, c: 'c3', layer: 'over' }); }); mm.cover.R.forEach((i) => { const p = MP(1, i); f.text(p[0] + 0.4, p[1], '■', { anchor: 'start', dy: 4, small: true, c: 'c3', layer: 'over' }); }); }
      };
      const K = mm.steps.length;
      st.anim = L.animator(ctx.host, (dt, t, label) => { const k = Math.min(K, Math.floor(t / 0.9)); draw(k); const s = mm.steps[k]; L.setText(label, k < K ? (s.path ? T(`worker W${s.path[0][0] + 1}: augmenting path of length ${2 * s.path.length - 1}`, `作業者 W${s.path[0][0] + 1}：長さ ${2 * s.path.length - 1} の増加道`) : T(`worker W${s.u + 1}: no augmenting path`, `作業者 W${s.u + 1}：増加道なし`)) : ''); return k < K; }, { autoplay: false, once: true, initialT: 1e6, playLabel: T('Augment step by step', '1本ずつ増加させる') });
      L.legend(ctx.host, [{ c: 'c1', label: T('matching', 'マッチング') }, { kind: 'dot', c: 'c2', label: T('sets of workers violating Hall (larger dot: more sets)', 'ホールの条件を破る作業者の集合（大きい点ほど多い）') }, { c: 'hl', label: T('augmenting path: new edges', '増加道：新しい辺') }, { c: 'c2', dash: true, label: T('augmenting path: edges given up', '増加道：手放す辺') }].concat(hv ? [{ kind: 'fill', c: 'c2', label: tx`\(S\)` }, { kind: 'fill', c: 'c4', label: tx`\(N(S)\), \(|N(S)|<|S|\)` }, { kind: 'dot', c: 'c3', label: T('minimum vertex cover', '最小頂点被覆') }] : []));
      ctx.readout([
        { k: T('edges', '辺'), v: String(E.length) },
        { k: T('largest deficiency', '最大の不足数'), v: tx`\(\max_S(|S|-|N(S)|)=${Math.max(0, ...[1, 2, 3, 4, 5, 6].map((k) => k - worst[k]))}\)` },
        { k: T('maximum matching', '最大マッチング'), v: String(mm.size), tone: mm.size === 6 ? 'good' : 'warn' },
        { k: T('minimum vertex cover', '最小頂点被覆'), v: String(mm.cover.L.length + mm.cover.R.length) },
        { k: T('Hall violator', 'ホールの条件を破る集合'), v: hv ? tx`\(|S|=${hv.S.length},\ |N(S)|=${hv.N.length}\)` : T('none', 'なし'), tone: 'key' },
      ], hv ? T(tx`The workers \(S=\{${hv.S.map((i) => 'W' + (i + 1)).join(',')}\}\) can only do \(${hv.N.length}\) jobs between them, so no matching covers all of them. By Kőnig's theorem the largest matching and the smallest vertex cover have the same size, \(${mm.size}\).`, tx`作業者 \(S=\{${hv.S.map((i) => 'W' + (i + 1)).join(',')}\}\) は合わせて \(${hv.N.length}\) 個の仕事しかできないので、全員を覆うマッチングはありません。ケーニヒの定理により、最大マッチングと最小頂点被覆の大きさは等しく \(${mm.size}\) です。`)
        : T('Every set of workers can do at least as many jobs as it has members, so by Hall\'s theorem everyone is matched.', 'どの作業者の集合も、人数以上の数の仕事ができるので、ホールの定理により全員がマッチングされます。'));
    },
  };

  /* ---------- 6. Polyhedra as planar graphs: Euler's formula and colorings (3D) ---------- */
  const SNAME = [['tetrahedron', '正四面体'], ['cube', '立方体'], ['octahedron', '正八面体'], ['dodecahedron', '正十二面体'], ['icosahedron', '正二十面体']];
  const VCOL = ['c1', 'c2', 'c3', 'c4', 'pos', 'neg'];
  const PREP = SOLIDS.map((sol) => { const P3 = orient(sol, 0), Q = tutte(sol, P3, 0); return { P3, Q }; });
  function planarData(si, seed) {
    const sol = SOLIDS[si], n = sol.V.length, E = sol.edges, d = degrees(n, E), Dlt = Math.max(...d);
    const col = greedyColor(n, E, shuffleOrder(n, seed)), chi = chromatic(n, E).k;
    return { sol, n, E, F: sol.faces.length, d, Dlt, col, used: Math.max(...col) + 1, chi, ...PREP[si] };
  }
  function planarFlat(f, pd) {
    const { Q, E, col, sol } = pd;
    f.poly(sol.faces[0].v.map((i) => Q[i]), { c: 'c3', fill: true, fo: 0.06, w: 0, layer: 'under' });
    E.forEach(([a, b]) => f.seg(Q[a], Q[b], { c: 'ink', w: 1.6, op: 0.7, layer: 'under' }));
    Q.forEach((q, i) => f.dot(q[0], q[1], { c: VCOL[col[i]], r: pd.n > 12 ? 5.5 : 7 }));
  }
  D['gt-planar-polyhedra'] = {
    three: true,
    render(ctx, v) {
      const st = ctx.state, si = L.clamp(Math.round(v.solid), 0, 4), seed = Math.round(v.order), tf = L.clamp(v.flat, 0, 1);
      const pd = planarData(si, seed);
      if (!st.frame || !st.frame.isConnected) {
        ctx.host.replaceChildren();
        st.frame = L.h('div', '', ctx.host);
        const row = L.h('div', 'lab-row is-wide', st.frame);
        st.c1 = L.h('div', 'lab-col', row); st.c2 = L.h('div', 'lab-col', row);
        st.cap1 = L.h('p', 'lab-cap', st.c1, '');
        st.v3 = L.h('div', '', st.c1);
        st.cap2 = L.h('p', 'lab-cap', st.c2, '');
        st.g2 = L.h('div', '', st.c2);
        st.leg = L.h('div', '', st.frame);
      }
      const side = () => {
        L.setText(st.cap2, T(tx`The same graph drawn in the plane with no crossings (Tutte's barycentric drawing): the top face becomes the outside, and every other vertex sits at the average of its neighbors.`, tx`同じグラフを交差なしで平面に描いたもの（タットの重心描画）。上の面が外側になり、ほかの頂点は隣接頂点の平均の位置にあります。`));
        st.g2.replaceChildren();
        const f = L.fig(st.g2, { axes: false, x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, maxH: 360 });
        planarFlat(f, pd);
        st.leg.replaceChildren();
        L.legend(st.leg, L.seq(pd.used, (c) => ({ kind: 'dot', c: VCOL[c], label: T(`color ${c + 1}`, `色 ${c + 1}`) })).concat([{ kind: 'fill', c: 'c3', label: T('outer face', '外側の面') }]));
        ctx.readout([
          { k: tx`\(V,\ E,\ F\)`, v: `${pd.n}, ${pd.E.length}, ${pd.F}` },
          { k: tx`\(V-E+F\)`, v: String(pd.n - pd.E.length + pd.F), tone: 'good' },
          { k: tx`\(E\le 3V-6\)`, v: tx`\(${pd.E.length}\le ${3 * pd.n - 6}\)` },
          { k: T(tx`max degree \(\Delta\)`, tx`最大次数 \(\Delta\)`), v: String(pd.Dlt) },
          { k: T('greedy colors', '貪欲法の色数'), v: tx`\(${pd.used}\le\Delta+1=${pd.Dlt + 1}\)`, tone: pd.used > pd.chi ? 'warn' : undefined },
          { k: T(tx`chromatic number \(\chi\)`, tx`彩色数 \(\chi\)`), v: String(pd.chi), tone: 'key' },
        ], si === 0 ? T(tx`The tetrahedron is the complete graph \(K_4\), the exception in Brooks's theorem: it needs \(\Delta+1=4\) colors.`, tx`正四面体は完全グラフ \(K_4\) で、ブルックスの定理の例外です。\(\Delta+1=4\) 色が必要です。`)
          : T(tx`Brooks's theorem gives \(\chi\le\Delta=${pd.Dlt}\); the four color theorem gives \(\chi\le4\) for every planar graph. A different greedy order can waste colors.`, tx`ブルックスの定理から \(\chi\le\Delta=${pd.Dlt}\)、四色定理からすべての平面グラフで \(\chi\le4\) です。貪欲法は順序によって余分な色を使うことがあります。`));
      };
      const pos = (i) => { const p = pd.P3[i], q = pd.Q[i], zf = pd.P3[pd.sol.faces[0].v[0]][2]; return [p[0] * (1 - tf) + q[0] * 1.15 * tf, p[1] * (1 - tf) + q[1] * 1.15 * tf, p[2] * (1 - tf) - 0.7 * tf + 0 * zf]; };
      L.setText(st.cap1, T(tx`The ${SNAME[si][0]} with its vertices colored greedily. Slide "flatten" to press it into the plane: no edge ever crosses another. Drag to turn it.`, tx`${SNAME[si][1]}。頂点を貪欲法で色分けしています。「平らにする」を動かすと平面に押しつぶされますが、辺どうしは決して交差しません。ドラッグで回転できます。`));
      L.view3d(ctx, v, {
        host: st.v3, aspect: 0.86, maxH: 440, camera: [2.3, -2.9, 3.1], target: [0, 0, -0.25], fov: 34,
        init(S) {
          st.flat = false; st.S = S; st.built = -1;
        },
        update(S) {
          const THREE = S.THREE;
          if (st.built !== si) {
            (st.objs || []).forEach((o) => { if (o.parent) o.parent.remove(o); });
            st.objs = [];
            st.tubes = pd.E.map(() => S.tube([[0, 0, 0], [0, 0, 0.01]], { c: 'ink', r: 0.022 }));
            st.objs.push(...st.tubes);
            st.pts = S.points(L.seq(pd.n, () => [0, 0, 0]), { r: 0.075, colours: pd.col.map((c) => S.colour(VCOL[c])) });
            st.objs.push(st.pts);
            // faces: one translucent fan per face
            const tri = []; pd.sol.faces.forEach((fc) => { for (let k = 1; k + 1 < fc.v.length; k++) tri.push(fc.v[0], fc.v[k], fc.v[k + 1]); });
            st.tri = tri;
            const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tri.length * 3), 3));
            const mat = S.mat('c3', { rough: 0.4 }); mat.transparent = true; mat.opacity = 0.35; mat.side = THREE.DoubleSide; mat.depthWrite = false;
            st.mesh = new THREE.Mesh(geo, mat); S.add(st.mesh); st.objs.push(st.mesh);
            st.built = si;
          }
          const P = L.seq(pd.n, pos);
          pd.E.forEach(([a, b], k) => st.tubes[k].update([P[a], P[b]]));
          st.pts.update(P, pd.col.map((c) => S.colour(VCOL[c])));
          const arr = st.mesh.geometry.attributes.position.array; st.tri.forEach((i, k) => { arr[3 * k] = P[i][0]; arr[3 * k + 1] = P[i][1]; arr[3 * k + 2] = P[i][2]; });
          st.mesh.geometry.attributes.position.needsUpdate = true; st.mesh.geometry.computeVertexNormals();
          st.mesh.material.opacity = 0.35 * (1 - tf); st.mesh.visible = tf < 0.98;
          side(); S.invalidate();
        },
        fallback() {
          st.flat = true; st.v3.replaceChildren();
          L.setText(st.cap1, T(tx`The ${SNAME[si][0]} in an oblique view, its vertices colored greedily.`, tx`斜めから見た${SNAME[si][1]}。頂点を貪欲法で色分けしています。`));
          const f = L.fig(st.v3, { axes: false, x: [-1.3, 1.3], y: [-1.3, 1.3], equal: true, maxH: 380 });
          const pr = (p) => [p[0] * 0.86 - p[1] * 0.5, p[2] * 0.9 + (p[0] * 0.5 + p[1] * 0.86) * 0.32];
          const P = L.seq(pd.n, (i) => pr(pos(i)));
          pd.E.forEach(([a, b]) => f.seg(P[a], P[b], { c: 'ink', w: 1.6, op: 0.75 }));
          P.forEach((q, i) => f.dot(q[0], q[1], { c: VCOL[pd.col[i]], r: 6 }));
          side();
        },
      });
      if (!st.__v3 && !st.flat) side();
    },
  };

  window.LabModels = window.LabModels || {};
  window.LabModels['graph-theory'] = { dijkstra, measures, buildNet, SE, SN, degrees, eulerTrail, hamiltonCycle, EG, maxMatching, hallViolator, MPRESET, SOLIDS, hull, orient, tutte, greedyColor, chromatic, shuffleOrder, segX, PREP };
})();
