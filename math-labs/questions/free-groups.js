'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  // letters: 0 a, 1 a^-1, 2 b, 3 b^-1
  const parse = (s) => [...s].map((ch) => 'aAbB'.indexOf(ch));
  const reduce = (w) => { const s = []; for (const x of w) { if (s.length && s[s.length - 1] === (x ^ 1)) s.pop(); else s.push(x); } return s; };
  const invWord = (w) => w.slice().reverse().map((x) => x ^ 1);
  const wordTeX = (w) => {
    if (!w.length) return '1';
    const out = []; let i = 0;
    while (i < w.length) { let j = i; while (j < w.length && w[j] === w[i]) j++; const g = w[i] < 2 ? 'a' : 'b', e = (j - i) * (w[i] & 1 ? -1 : 1); out.push(e === 1 ? g : `${g}^{${e}}`); i = j; }
    return out.join('');
  };
  // letter by letter, so that cancelling pairs stay visible
  const rawTeX = (w) => (w.length ? w.map((x) => ['a', 'a^{-1}', 'b', 'b^{-1}'][x]).join('') : '1');
  const randReduced = (r, n, first = -1) => { const w = []; for (let i = 0; i < n; i++) { let x; do { x = r.int(0, 3); } while ((w.length && x === (w[w.length - 1] ^ 1)) || (i === 0 && first >= 0 && x !== first)); w.push(x); } return w; };
  const cycReduced = (r, n) => { for (let it = 0; it < 200; it++) { const w = randReduced(r, n); if (w[0] !== (w[n - 1] ^ 1)) return w; } return [0, 2].slice(0, n); };
  // a word with some cancelling pairs planted inside a reduced word
  const plant = (r, base, pairs) => { const w = base.slice(); for (let k = 0; k < pairs; k++) { const x = r.int(0, 3), pos = r.int(0, w.length); w.splice(pos, 0, x, x ^ 1); } return w; };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  const hall = (n, k) => { const a = [0]; for (let m = 1; m <= n; m++) { let s = m * fact(m) ** (k - 1); for (let j = 1; j < m; j++) s -= fact(m - j) ** (k - 1) * a[j]; a[m] = s; } return a[n]; };
  const deg = (x) => (x * 180) / Math.PI;
  const REG = ['U_a', 'U_{a^{-1}}', 'U_b', 'U_{b^{-1}}'];
  const WORDS = ['abAB', 'abBab', 'abAaBa', 'aabAAB', 'bAaBBb', 'aBbAbab'];
  // Stallings folding (an independent implementation): returns vertices, edges, rank, covering
  const fold = (gens) => {
    let nv = 1; let E = [];
    gens.forEach((w) => { let cur = 0; w.forEach((x, j) => { const nxt = j === w.length - 1 ? 0 : nv++; E.push(x & 1 ? [nxt, x >> 1, cur] : [cur, x >> 1, nxt]); cur = nxt; }); });
    const par = Array.from({ length: nv }, (_, i) => i), find = (v) => (par[v] === v ? v : (par[v] = find(par[v])));
    for (let g = 0; g < 400; g++) {
      let hit = null;
      for (let i = 0; i < E.length && !hit; i++) for (let j = i + 1; j < E.length; j++) if (E[i][1] === E[j][1] && (E[i][0] === E[j][0] || E[i][2] === E[j][2])) { hit = [i, j, E[i][0] === E[j][0] ? 2 : 0]; break; }
      if (!hit) break;
      const [i, j, k] = hit, a = find(E[i][k]), b = find(E[j][k]); if (a !== b) par[Math.max(a, b)] = Math.min(a, b);
      E.splice(j, 1); E = E.map(([u, l, v]) => [find(u), l, find(v)]);
    }
    for (let g = 0; g < 400; g++) { const d = new Map(); for (const [u, , v] of E) { d.set(u, (d.get(u) || 0) + 1); d.set(v, (d.get(v) || 0) + 1); } const i = E.findIndex(([u, , v]) => (u && d.get(u) === 1) || (v && d.get(v) === 1)); if (i < 0) break; E.splice(i, 1); }
    const V = new Set([0, ...E.flatMap(([u, , v]) => [u, v])]);
    const cov = [...V].every((v) => [0, 1].every((l) => E.filter((e) => e[0] === v && e[1] === l).length === 1 && E.filter((e) => e[2] === v && e[1] === l).length === 1));
    return { V: V.size, E: E.length, rank: E.length - V.size + 1, covering: cov, edges: E };
  };
  const reads = (G, w) => { let v = 0; for (const x of reduce(w)) { const e = G.edges.find((q) => (x & 1 ? q[2] === v : q[0] === v) && q[1] === (x >> 1)); if (!e) return false; v = x & 1 ? e[0] : e[2]; } return v === 0; };
  const subTeX = (g) => `\\langle ${g.map(wordTeX).join(',\\ ')}\\rangle`;
  const SUBS = [['aa', 'ab', 'ba'], ['aaa', 'b', 'abA', 'Aba'], ['aa', 'bb', 'abab'], ['abAB'], ['b', 'abA', 'aabAA'], ['aab', 'aaab']];
  const TESTS = ['aa', 'ab', 'abAB', 'aaabAAA', 'baaB'];
  const YN = [['Yes', 'はい'], ['No', 'いいえ']];

  /* ---------------- fgp-pingpong ---------------- */
  Q['fgp-pingpong'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const base = randReduced(r, r.int(1, 4)), w = plant(r, base, r.int(1, 3)), red = reduce(w);
        return {
          q: [`Reduce the word $w=${rawTeX(w)}$ in the free group $F(a,b)$. How many letters does its reduced form have?`, `自由群 $F(a,b)$ の語 $w=${rawTeX(w)}$ を簡約してください。既約形の文字数はいくつですか。`],
          a: { type: 'int', v: red.length },
          hint: ['Cancel adjacent pairs $xx^{-1}$ and $x^{-1}x$ until none is left; new pairs can appear after a cancellation.', '隣り合う $xx^{-1}$ や $x^{-1}x$ の組を、なくなるまで打ち消します。打ち消したあとに新しい組が現れることがあります。'],
          sol: [[`$w$ has ${w.length} letters and ${(w.length - red.length) / 2} cancelling pairs.`, `$w$ は ${w.length} 文字で、打ち消し合う組が ${(w.length - red.length) / 2} 個あります。`], [`Cancelling them leaves the reduced word $${wordTeX(red)}$, with ${red.length} letters, the length of the geodesic from $1$ to $w$ in the tree.`, `それらを打ち消すと既約語 $${wordTeX(red)}$ が残り、${red.length} 文字です。これは木の中で $1$ から $w$ への測地線の長さです。`]],
        };
      }
      if (form === 1) {
        const w = randReduced(r, r.int(3, 5)), good = invWord(w), noRev = w.map((x) => x ^ 1), rev = w.slice().reverse();
        const cand = [good, noRev, rev, w].map(wordTeX), uniq = [...new Set(cand)], opts = uniq.map((s) => [`$${s}$`, `$${s}$`]);
        return {
          q: [`What is the inverse of $w=${wordTeX(w)}$ in $F(a,b)$?`, `$F(a,b)$ で $w=${wordTeX(w)}$ の逆元は何ですか。`],
          a: { type: 'choice', opts, v: 0 },
          hint: ['$(xy)^{-1}=y^{-1}x^{-1}$: invert every letter and reverse the order.', '$(xy)^{-1}=y^{-1}x^{-1}$ です。各文字を逆元にし、順序を逆にします。'],
          sol: [[`Undoing $w$ means undoing its last letter first, so $w^{-1}$ reads $w$ backwards with every letter inverted.`, `$w$ を元に戻すには最後の文字から戻すので、$w^{-1}$ は $w$ を逆から読み、各文字を逆元にしたものです。`], [`So $w^{-1}=${wordTeX(good)}$, and $ww^{-1}$ cancels completely, pair by pair from the middle.`, `したがって $w^{-1}=${wordTeX(good)}$ で、$ww^{-1}$ は真ん中から 1 組ずつ完全に打ち消し合います。`]],
        };
      }
      const n = r.int(2, 6), v = 4 * 3 ** (n - 1);
      return {
        q: [`How many reduced words of length exactly $${n}$ are there in $F(a,b)$, that is, how many vertices of the Cayley tree are at distance $${n}$ from $1$?`, `$F(a,b)$ で長さがちょうど $${n}$ の既約語はいくつありますか。つまり、ケイリー木で $1$ から距離 $${n}$ にある頂点はいくつですか。`],
        a: { type: 'int', v },
        hint: ['The first letter has 4 choices; each later letter must not undo the previous one.', '最初の文字は 4 通りで、そのあとの各文字は直前の文字を打ち消してはいけません。'],
        sol: [[`There are 4 choices for the first letter and 3 for each of the other $${n - 1}$.`, `最初の文字は 4 通り、残りの $${n - 1}$ 文字はそれぞれ 3 通りです。`], [`So there are $4\\cdot 3^{${n - 1}}=${v}$: the tree branches threefold at every step, which is why it fills the disc so quickly.`, `したがって $4\\cdot 3^{${n - 1}}=${v}$ 個です。木は各段で 3 つに枝分かれするので、円板をすばやく埋め尽くします。`]],
        set: { depth: Math.max(2, Math.min(6, n)) },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const n = r.int(2, 6), v = 2 * 3 ** n - 1;
        return {
          q: [`How many elements of $F(a,b)$ have reduced length at most $${n}$?`, `$F(a,b)$ の元で、既約な長さが $${n}$ 以下のものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Add $1$ for the identity to $4\\cdot3^{j-1}$ for each length $j$; the sum is geometric.', '単位元の $1$ に、長さ $j$ ごとの $4\\cdot3^{j-1}$ を足します。等比数列の和です。'],
          sol: [[`The ball is $1+\\sum_{j=1}^{${n}}4\\cdot 3^{j-1}=1+4\\cdot\\frac{3^{${n}}-1}{2}$.`, `球の大きさは $1+\\sum_{j=1}^{${n}}4\\cdot 3^{j-1}=1+4\\cdot\\frac{3^{${n}}-1}{2}$ です。`], [`That is $2\\cdot 3^{${n}}-1=${v}$: the ball grows exponentially, unlike the ball of radius $n$ in $\\mathbb Z^2$, which has $2n^2+2n+1$ elements.`, `つまり $2\\cdot 3^{${n}}-1=${v}$ です。$\\mathbb Z^2$ の半径 $n$ の球が $2n^2+2n+1$ 個なのと違い、指数関数的に増えます。`]],
          set: { depth: n },
        };
      }
      if (form === 1) {
        const ell = r.step(1.4, 3.4, 0.2), t = Math.tanh(ell / 2), al = deg(Math.acos(t)), okp = al < 45;
        return {
          q: [`With translation length $\\ell=${ell.toFixed(1)}$, $t=\\tanh(\\ell/2)$ and each ping-pong cap meets the unit circle in an arc of half-angle $\\alpha=\\arccos t$. Find $\\alpha$ in degrees, to one decimal place.`, `平行移動の距離を $\\ell=${ell.toFixed(1)}$ とすると $t=\\tanh(\\ell/2)$ で、各ピンポン領域は単位円と半角 $\\alpha=\\arccos t$ の弧で交わります。$\\alpha$ を度で、小数第 1 位まで求めてください。`],
          a: { type: 'num', v: al, tol: 0.06, unit: ['°', '°'] },
          hint: ['Compute $t=\\tanh(\\ell/2)$ first; the four caps are disjoint when $\\alpha<45^\\circ$.', 'まず $t=\\tanh(\\ell/2)$ を計算します。4 つの領域は $\\alpha<45^\\circ$ のとき互いに素です。'],
          sol: [[`$t=\\tanh(${(ell / 2).toFixed(2)})=${t.toFixed(4)}$, so $\\alpha=\\arccos ${t.toFixed(4)}=${al.toFixed(1)}^\\circ$.`, `$t=\\tanh(${(ell / 2).toFixed(2)})=${t.toFixed(4)}$ なので $\\alpha=\\arccos ${t.toFixed(4)}=${al.toFixed(1)}^\\circ$ です。`], [okp ? 'This is below $45^\\circ$, so the four caps, centered on the four axis directions, are disjoint and the ping-pong argument proves that $a$ and $b$ generate a free group.' : 'This is at least $45^\\circ$, so neighboring caps overlap and the ping-pong argument gives no conclusion.', okp ? 'これは $45^\\circ$ より小さいので、4 つの軸方向にある領域は互いに素で、ピンポン論法により $a$ と $b$ は自由群を生成します。' : 'これは $45^\\circ$ 以上なので、隣り合う領域が重なり、ピンポン論法からは何も結論できません。']],
          set: { ell },
        };
      }
      if (form === 2) {
        const w = randReduced(r, r.int(3, 5)), opts = REG.map((s) => [`$${s}$`, `$${s}$`]);
        return {
          q: [`With disjoint ping-pong caps, in which cap does the point $w\\cdot 0$ lie for $w=${wordTeX(w)}$?`, `ピンポン領域が互いに素のとき、$w=${wordTeX(w)}$ に対して点 $w\\cdot 0$ はどの領域にありますか。`],
          a: { type: 'choice', opts, v: w[0], fixed: true },
          hint: ['$w\\cdot 0$ means: apply the last letter first. Each letter $x$ pushes everything outside $U_{x^{-1}}$ into $U_x$.', '$w\\cdot 0$ は最後の文字から先に作用させます。各文字 $x$ は $U_{x^{-1}}$ の外側全体を $U_x$ へ押し込みます。'],
          sol: [[`The last letter sends $0$ into its own cap. Because $w$ is reduced, each next letter (reading leftwards) is not the inverse of the one after it, so the point is outside $U_{x^{-1}}$ and lands in $U_x$.`, `最後の文字は $0$ をその文字の領域へ送ります。$w$ は既約なので、左へ読んでいく各文字は直後の文字の逆元ではなく、点は $U_{x^{-1}}$ の外にあって $U_x$ に入ります。`], [`The point ends in the cap of the first letter, $${REG[w[0]]}$. In particular it is never $0$, so $w\\ne 1$.`, `点は最初の文字の領域 $${REG[w[0]]}$ に行き着きます。とくに $0$ にはならないので $w\\ne 1$ です。`]],
          set: { ell: 2.4 },
        };
      }
      const m = r.int(2, 5), ell = r.step(1.6, 3.2, 0.2), x = r.pick([0, 2]), g = x ? 'b' : 'a';
      return {
        q: [`$a$ and $b$ translate the hyperbolic disc by $\\ell=${ell.toFixed(1)}$ along two perpendicular diameters. What is the hyperbolic distance $d(0,\\,${g}^{${m}}\\cdot 0)$?`, `$a$ と $b$ は双曲円板を互いに垂直な 2 本の直径に沿って $\\ell=${ell.toFixed(1)}$ だけ平行移動します。双曲距離 $d(0,\\,${g}^{${m}}\\cdot 0)$ はいくらですか。`],
        a: { type: 'num', v: m * ell },
        hint: [`All powers of $${g}$ translate along the same geodesic.`, `$${g}$ のべきはすべて同じ測地線に沿って平行移動します。`],
        sol: [[`$${g}^{${m}}$ is the translation by $${m}\\ell$ along the axis of $${g}$, and $0$ lies on that axis.`, `$${g}^{${m}}$ は $${g}$ の軸に沿った $${m}\\ell$ の平行移動で、$0$ はその軸の上にあります。`], [`So $d=${m}\\cdot ${ell.toFixed(1)}=${(m * ell).toFixed(1)}$. For a word that turns, the distance is strictly less than $\\ell$ times its length, but it still grows linearly.`, `したがって $d=${m}\\cdot ${ell.toFixed(1)}=${(m * ell).toFixed(1)}$ です。向きを変える語では距離は長さの $\\ell$ 倍より真に小さくなりますが、それでも長さに比例して増えます。`]],
        set: { ell },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 4), v = 2 * Math.atanh(Math.cos(Math.PI / (4 * k) * 2));
        return {
          q: [`Put $k=${k}$ hyperbolic translations of the same length $\\ell$ on $k$ diameters at equal angles $\\pi/${k}$. The $2k$ caps have half-angle $\\arccos\\tanh(\\ell/2)$. What is the smallest $\\ell$ for which they are disjoint (to 3 decimals)?`, `同じ距離 $\\ell$ の双曲的平行移動 $k=${k}$ 個を、等しい角度 $\\pi/${k}$ で並ぶ $k$ 本の直径に沿って置きます。$2k$ 個の領域の半角は $\\arccos\\tanh(\\ell/2)$ です。それらが互いに素になる最小の $\\ell$ を小数第 3 位まで求めてください。`],
          a: { type: 'num', v, tol: 0.002, show: `2\\operatorname{artanh}\\cos\\frac{\\pi}{${2 * k}}` },
          hint: [`$2k$ caps around the circle each get an arc of $2\\pi/(2k)$, so the half-angle must stay below $\\pi/(2k)$.`, `円周上の $2k$ 個の領域はそれぞれ $2\\pi/(2k)$ の弧を使えるので、半角は $\\pi/(2k)$ 未満でなければなりません。`],
          sol: [[`The caps are disjoint when $\\arccos\\tanh(\\ell/2)<\\pi/${2 * k}$, that is $\\tanh(\\ell/2)>\\cos(\\pi/${2 * k})=${Math.cos(Math.PI / (2 * k)).toFixed(4)}$.`, `領域が互いに素になるのは $\\arccos\\tanh(\\ell/2)<\\pi/${2 * k}$、つまり $\\tanh(\\ell/2)>\\cos(\\pi/${2 * k})=${Math.cos(Math.PI / (2 * k)).toFixed(4)}$ のときです。`], [`So $\\ell>2\\operatorname{artanh}\\cos(\\pi/${2 * k})=${v.toFixed(3)}$${k === 2 ? ', which is $2\\ln(1+\\sqrt2)$' : ''}. More generators need longer translations before ping-pong proves that they are free.`, `したがって $\\ell>2\\operatorname{artanh}\\cos(\\pi/${2 * k})=${v.toFixed(3)}$ です${k === 2 ? '（$2\\ln(1+\\sqrt2)$ に等しい値）' : ''}。生成元が多いほど、ピンポン論法で自由性を示すにはより長い平行移動が必要です。`]],
          ...(k === 2 ? { set: { ell: 1.78 } } : {}),
        };
      }
      if (form === 1) {
        const k = r.int(2, 4);
        return {
          q: [`In the free group of rank $${k}$, how many reduced words have length exactly $n$ (for $n\\ge 1$)? Give a formula in $n$.`, `階数 $${k}$ の自由群で、長さがちょうど $n$（$n\\ge 1$）の既約語はいくつありますか。$n$ の式で答えてください。`],
          a: { type: 'expr', v: `${2 * k}*${2 * k - 1}^(n-1)`, vars: ['n'], dom: { n: [1, 5] } },
          hint: [`There are $${2 * k}$ letters, counting inverses.`, `逆元も数えると文字は $${2 * k}$ 個あります。`],
          sol: [[`The first letter is any of the $${2 * k}$ letters; each later letter is any letter except the inverse of the one before, $${2 * k - 1}$ choices.`, `最初の文字は $${2 * k}$ 個のどれでもよく、そのあとの各文字は直前の文字の逆元以外の $${2 * k - 1}$ 通りです。`], [`So the count is $${2 * k}\\cdot ${2 * k - 1}^{\\,n-1}$: the Cayley graph is the $${2 * k}$-valent tree, and its spheres grow by the factor $${2 * k - 1}$.`, `したがって $${2 * k}\\cdot ${2 * k - 1}^{\\,n-1}$ 個です。ケイリーグラフは $${2 * k}$ 価の木で、球面は $${2 * k - 1}$ 倍ずつ大きくなります。`]],
        };
      }
      const u = randReduced(r, r.int(1, 2)), vlen = r.int(2, 3); let v; do { v = cycReduced(r, vlen); } while (v[0] === (u[u.length - 1] ^ 1) || v[vlen - 1] === u[u.length - 1]);
      const m = r.int(2, 5), w = u.concat(v, invWord(u)), pw = reduce(Array.from({ length: m }, () => w).flat());
      return {
        q: [`Let $w=${wordTeX(w)}$. What is the reduced length of $w^{${m}}$?`, `$w=${wordTeX(w)}$ とします。$w^{${m}}$ の既約な長さはいくつですか。`],
        a: { type: 'int', v: pw.length },
        hint: [`Write $w=uvu^{-1}$ with $v$ cyclically reduced; then $w^{${m}}=uv^{${m}}u^{-1}$.`, `$v$ を巡回的に既約として $w=uvu^{-1}$ と書くと、$w^{${m}}=uv^{${m}}u^{-1}$ です。`],
        sol: [[`Here $u=${wordTeX(u)}$ and $v=${wordTeX(v)}$, whose first and last letters do not cancel, so $v^{${m}}$ is reduced.`, `ここで $u=${wordTeX(u)}$、$v=${wordTeX(v)}$ で、$v$ の最初と最後の文字は打ち消し合わないので、$v^{${m}}$ は既約です。`], [`Between consecutive copies of $w$ the factors $u^{-1}u$ cancel, leaving $uv^{${m}}u^{-1}$ of length $2\\cdot${u.length}+${m}\\cdot${v.length}=${pw.length}$. Conjugation adds a fixed cost; the translation length of $w$ on the tree is $|v|=${v.length}$.`, `隣り合う $w$ の間で $u^{-1}u$ が打ち消し合い、長さ $2\\cdot${u.length}+${m}\\cdot${v.length}=${pw.length}$ の $uv^{${m}}u^{-1}$ が残ります。共役は一定の長さを加えるだけで、木の上での $w$ の平行移動の長さは $|v|=${v.length}$ です。`]],
      };
    },
  ];

  /* ---------------- fgp-todd-coxeter ---------------- */
  const orderTri = (k) => (12 * k) / (6 - k);
  Q['fgp-todd-coxeter'] = [
    (r) => {
      const form = r.int(0, 2), n = r.int(3, 12);
      if (form === 0) return {
        q: [`What is the order of the group $\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$?`, `群 $\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$ の位数はいくつですか。`],
        a: { type: 'int', v: 2 * n },
        hint: ['The relation $(sr)^2=1$ says $sr=r^{-1}s$, so every element can be written $r^js^e$.', '関係 $(sr)^2=1$ は $sr=r^{-1}s$ を意味するので、すべての元は $r^js^e$ と書けます。'],
        sol: [[`Moving every $s$ to the right with $sr=r^{-1}s$ writes each element as $r^js^e$ with $0\\le j<${n}$ and $e\\in\\{0,1\\}$, at most $${2 * n}$ elements.`, `$sr=r^{-1}s$ を使ってすべての $s$ を右へ移すと、各元は $0\\le j<${n}$、$e\\in\\{0,1\\}$ として $r^js^e$ と書け、元は高々 $${2 * n}$ 個です。`], [`The symmetries of a regular $${n}$-gon satisfy the relations and are $${2 * n}$ distinct maps, so the order is exactly $${2 * n}$, the number of rows of the finished coset table.`, `正 $${n}$ 角形の対称性はこれらの関係を満たし、相異なる $${2 * n}$ 個の写像なので、位数はちょうど $${2 * n}$ です。これは完成した剰余類表の行数です。`]],
        set: { pres: 0, n, prog: 100 },
      };
      if (form === 1) { const j = r.int(1, n - 1); return {
        q: [`In $D_{${n}}=\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$, write $sr^{${j}}s$ as $r^m$ with $0\\le m<${n}$. What is $m$?`, `$D_{${n}}=\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$ で、$sr^{${j}}s$ を $0\\le m<${n}$ として $r^m$ と書きます。$m$ はいくつですか。`],
        a: { type: 'int', v: n - j },
        hint: ['From $(sr)^2=1$ and $s^2=1$: $srs=r^{-1}$.', '$(sr)^2=1$ と $s^2=1$ から $srs=r^{-1}$ です。'],
        sol: [[`$sr^{${j}}s=(srs)^{${j}}=r^{-${j}}$, since the inner factors $ss$ cancel.`, `内側の $ss$ が打ち消し合うので $sr^{${j}}s=(srs)^{${j}}=r^{-${j}}$ です。`], [`With $r^{${n}}=1$ this is $r^{${n - j}}$: conjugating a rotation by a reflection reverses it.`, `$r^{${n}}=1$ より、これは $r^{${n - j}}$ です。回転を鏡映で共役すると向きが逆になります。`]],
        set: { pres: 0, n, prog: 100 },
      }; }
      return {
        q: [`How many edges does the Cayley graph of $D_{${n}}$ with respect to $\\{s,r\\}$ have, counting each $s$-edge once (since $s=s^{-1}$)?`, `生成系 $\\{s,r\\}$ に関する $D_{${n}}$ のケイリーグラフには辺が何本ありますか。$s=s^{-1}$ なので $s$ の辺は 1 本と数えます。`],
        a: { type: 'int', v: 3 * n },
        hint: ['Each of the $2n$ vertices starts one $r$-arrow; the $s$-edges pair the vertices up.', '$2n$ 個の頂点それぞれから $r$ の矢印が 1 本出ています。$s$ の辺は頂点を 2 つずつ組にします。'],
        sol: [[`There are $${2 * n}$ arrows $g\\to gr$ and $${2 * n}/2=${n}$ edges $\\{g,gs\\}$.`, `矢印 $g\\to gr$ は $${2 * n}$ 本、辺 $\\{g,gs\\}$ は $${2 * n}/2=${n}$ 本です。`], [`In total $${3 * n}$ edges: the graph is the edge graph of a $${n}$-gonal prism, two $${n}$-gons of $r$-arrows joined by $${n}$ rungs.`, `合計 $${3 * n}$ 本です。このグラフは $${n}$ 角柱の辺のグラフで、$r$ の矢印からなる 2 つの $${n}$ 角形が $${n}$ 本の横木でつながっています。`]],
        set: { pres: 0, n, prog: 100 },
      };
    },
    (r) => {
      const form = r.int(0, 3), k = r.int(2, 5), G = orderTri(k);
      if (form === 0) return {
        q: [`Todd–Coxeter enumeration of $\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ closes. How many cosets of the trivial subgroup remain, that is, what is the order of the group?`, `$\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ のトッド・コクセター列挙は終了します。自明な部分群の剰余類はいくつ残りますか。つまり群の位数はいくつですか。`],
        a: { type: 'int', v: G },
        hint: ['For a spherical triangle group $(2,3,k)$, $|G|=2/(1/2+1/3+1/k-1)$.', '球面三角群 $(2,3,k)$ では $|G|=2/(1/2+1/3+1/k-1)$ です。'],
        sol: [[`$1/2+1/3+1/${k}-1=${k === 2 ? '1/3' : k === 3 ? '1/6' : k === 4 ? '1/12' : '1/30'}$, so $|G|=${G}$.`, `$1/2+1/3+1/${k}-1=${k === 2 ? '1/3' : k === 3 ? '1/6' : k === 4 ? '1/12' : '1/30'}$ なので $|G|=${G}$ です。`], [`${['This is the dihedral group of order 6.', 'This is the rotation group of the tetrahedron, $A_4$.', 'This is the rotation group of the cube, $S_4$.', 'This is the rotation group of the icosahedron, $A_5$.'][k - 2]}`, `${['これは位数 6 の二面体群です。', 'これは正四面体の回転群 $A_4$ です。', 'これは立方体の回転群 $S_4$ です。', 'これは正二十面体の回転群 $A_5$ です。'][k - 2]}`]],
        set: { pres: 1, k, prog: 100 },
      };
      if (form === 1) return {
        q: [`The Cayley complex of $\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ (order $${G}$) has a face for each loop $t^3$ and each loop $(st)^{${k}}$. How many faces does it have?`, `$\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$（位数 $${G}$）のケイリー複体には、ループ $t^3$ とループ $(st)^{${k}}$ ごとに面があります。面はいくつありますか。`],
        a: { type: 'int', v: G / 3 + G / k },
        hint: ['Each vertex lies on exactly one $t^3$ loop (3 vertices each) and one $(st)^k$ loop.', '各頂点はちょうど 1 つの $t^3$ ループ（頂点 3 個）と 1 つの $(st)^k$ ループに乗っています。'],
        sol: [[`The $t$-triangles partition the $${G}$ vertices into $${G / 3}$ triangles, and the $(st)^{${k}}$ loops, each with $${k}$ vertices at which an $s$-edge is followed by a $t$-edge, number $${G}/${k}=${G / k}$.`, `$t$ の三角形は $${G}$ 個の頂点を $${G / 3}$ 個の三角形に分け、$(st)^{${k}}$ のループは各 $${k}$ 個の頂点（$s$ の辺のあとに $t$ の辺が続く頂点）をもつので $${G}/${k}=${G / k}$ 個です。`], [`So $F=${G / 3 + G / k}$, and indeed $V-E+F=${G}-${G * 1.5}+${G / 3 + G / k}=2$: the complex is a sphere.`, `したがって $F=${G / 3 + G / k}$ で、確かに $V-E+F=${G}-${G * 1.5}+${G / 3 + G / k}=2$ となり、複体は球面です。`]],
        set: { pres: 1, k, prog: 100 },
      };
      if (form === 2) { const n = r.int(4, 12), i = r.int(0, n - 1), j = r.int(0, n - 1), m = (((i - j) % n) + n) % n; return {
        q: [`In $D_{${n}}$, the product $r^{${i}}s\\cdot r^{${j}}s$ equals $r^m$ with $0\\le m<${n}$. What is $m$?`, `$D_{${n}}$ で積 $r^{${i}}s\\cdot r^{${j}}s$ は $0\\le m<${n}$ として $r^m$ に等しくなります。$m$ はいくつですか。`],
        a: { type: 'int', v: m },
        hint: ['Use $sr^{j}=r^{-j}s$ to move the middle $s$ to the right.', '$sr^{j}=r^{-j}s$ を使って真ん中の $s$ を右へ移します。'],
        sol: [[`$r^{${i}}s\\,r^{${j}}s=r^{${i}}r^{-${j}}ss=r^{${i - j}}$.`, `$r^{${i}}s\\,r^{${j}}s=r^{${i}}r^{-${j}}ss=r^{${i - j}}$ です。`], [`Reducing the exponent modulo $${n}$ gives $m=${m}$: two reflections compose to a rotation.`, `指数を $${n}$ で割った余りにすると $m=${m}$ です。2 つの鏡映の合成は回転です。`]],
        set: { pres: 0, n, prog: 100 },
      }; }
      const tri = r.pick([[2, 2, r.int(3, 9)], [2, 3, 3], [2, 3, 4], [2, 3, 5]]), s = 1 / tri[0] + 1 / tri[1] + 1 / tri[2] - 1, v = Math.round(2 / s);
      return {
        q: [`The von Dyck group $\\langle x,y\\mid x^{${tri[0]}},\\ y^{${tri[1]}},\\ (xy)^{${tri[2]}}\\rangle$ is finite. What is its order?`, `フォン・ディック群 $\\langle x,y\\mid x^{${tri[0]}},\\ y^{${tri[1]}},\\ (xy)^{${tri[2]}}\\rangle$ は有限です。位数はいくつですか。`],
        a: { type: 'int', v },
        hint: ['The group tiles the sphere by $2|G|$ triangles of angles $\\pi/l,\\pi/m,\\pi/n$; compare areas.', 'この群は角 $\\pi/l,\\pi/m,\\pi/n$ の三角形 $2|G|$ 枚で球面を敷き詰めます。面積を比べます。'],
        sol: [[`A spherical triangle with angles $\\pi/${tri[0]},\\pi/${tri[1]},\\pi/${tri[2]}$ has area $\\pi(1/${tri[0]}+1/${tri[1]}+1/${tri[2]}-1)$, and $2|G|$ of them cover the sphere of area $4\\pi$.`, `角 $\\pi/${tri[0]},\\pi/${tri[1]},\\pi/${tri[2]}$ の球面三角形の面積は $\\pi(1/${tri[0]}+1/${tri[1]}+1/${tri[2]}-1)$ で、その $2|G|$ 枚が面積 $4\\pi$ の球面を覆います。`], [`So $|G|=2/(1/${tri[0]}+1/${tri[1]}+1/${tri[2]}-1)=${v}$.`, `したがって $|G|=2/(1/${tri[0]}+1/${tri[1]}+1/${tri[2]}-1)=${v}$ です。`]],
        ...(tri[0] === 2 && tri[1] === 3 ? { set: { pres: 1, k: tri[2], prog: 100 } } : tri[1] === 2 ? { set: { pres: 0, n: Math.min(12, tri[2]), prog: 100 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(3, 5), G = orderTri(k), ax = r.int(0, 2), stab = [3, 2, k][ax];
        const where = [['the rotation axis of $t$', '$t$ の回転軸'], ['the rotation axis of $s$', '$s$ の回転軸'], ['the rotation axis of $st$', '$st$ の回転軸']][ax];
        return {
          q: [`The group $\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ of order $${G}$ acts on the sphere by rotations. If the base point $p_0$ is moved onto ${where[0]}, how many distinct points $g\\cdot p_0$ are there?`, `位数 $${G}$ の群 $\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ は球面に回転として作用します。基点 $p_0$ を${where[1]}の上へ動かすと、相異なる点 $g\\cdot p_0$ はいくつありますか。`],
          a: { type: 'int', v: G / stab },
          hint: ['Orbit–stabilizer: $|G\\cdot p_0|=|G|/|\\mathrm{Stab}(p_0)|$.', '軌道・固定部分群定理：$|G\\cdot p_0|=|G|/|\\mathrm{Stab}(p_0)|$ です。'],
          sol: [[`On that axis $p_0$ is fixed by the cyclic group generated by ${['$t$, of order 3', '$s$, of order 2', `$st$, of order ${k}`][ax]}, and by nothing else.`, `その軸の上では、$p_0$ は${['位数 3 の $t$', '位数 2 の $s$', `位数 ${k} の $st$`][ax]}が生成する巡回群で固定され、それ以外では固定されません。`], [`So the orbit has $${G}/${stab}=${G / stab}$ points: the Cayley graph collapses onto the ${[`$${G / 3}$ face centers`, `$${G / 2}$ edge midpoints`, `$${G / k}$ vertices`][ax]} of the polyhedron.`, `したがって軌道は $${G}/${stab}=${G / stab}$ 点で、ケイリーグラフは多面体の${[`$${G / 3}$ 個の面の中心`, `$${G / 2}$ 個の辺の中点`, `$${G / k}$ 個の頂点`][ax]}につぶれます。`]],
          set: { pres: 1, k, prog: 100 },
        };
      }
      if (form === 1) {
        const k = r.int(2, 9), s = 1 / 2 + 1 / 3 + 1 / k, v = s > 1 + 1e-9 ? 0 : Math.abs(s - 1) < 1e-9 ? 1 : 2;
        return {
          q: [`Is $\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ finite, and if not, which plane does its Cayley complex tile?`, `$\\langle s,t\\mid s^2,\\ t^3,\\ (st)^{${k}}\\rangle$ は有限ですか。有限でないなら、そのケイリー複体はどの平面を敷き詰めますか。`],
          a: { type: 'choice', opts: [['Finite: it tiles the sphere', '有限：球面を敷き詰める'], ['Infinite: it tiles the Euclidean plane', '無限：ユークリッド平面を敷き詰める'], ['Infinite: it tiles the hyperbolic plane', '無限：双曲平面を敷き詰める']], v, fixed: true },
          hint: ['Compare $1/2+1/3+1/k$ with $1$: the angle sum of the triangle with angles $\\pi/2,\\pi/3,\\pi/k$.', '$1/2+1/3+1/k$ と $1$ を比べます。角 $\\pi/2,\\pi/3,\\pi/k$ の三角形の内角の和です。'],
          sol: [[`$1/2+1/3+1/${k}=${(s).toFixed(4)}$, which is ${v === 0 ? 'greater than' : v === 1 ? 'equal to' : 'less than'} $1$.`, `$1/2+1/3+1/${k}=${(s).toFixed(4)}$ で、これは $1$ ${v === 0 ? 'より大きい' : v === 1 ? 'に等しい' : 'より小さい'}です。`], [v === 0 ? `A triangle with angle sum above $\\pi$ is spherical, so the group is finite, of order $${orderTri(k)}$.` : v === 1 ? 'Angle sum exactly $\\pi$ is Euclidean: this is the wallpaper group $p6$, and Todd–Coxeter never closes.' : 'Angle sum below $\\pi$ is hyperbolic: the group is infinite, and its Cayley complex tiles the hyperbolic plane.', v === 0 ? `内角の和が $\\pi$ より大きい三角形は球面三角形なので、群は有限で位数は $${orderTri(k)}$ です。` : v === 1 ? '内角の和がちょうど $\\pi$ ならユークリッド的です。これは壁紙群 $p6$ で、トッド・コクセター法は終了しません。' : '内角の和が $\\pi$ より小さければ双曲的です。群は無限で、ケイリー複体は双曲平面を敷き詰めます。']],
          ...(k <= 6 ? { set: { pres: 1, k, prog: 100 } } : {}),
        };
      }
      const n = r.int(3, 12), even = n % 2 === 0, v = n + (even ? 1 : 0);
      return {
        q: [`How many elements of order 2 does $D_{${n}}=\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$ have?`, `$D_{${n}}=\\langle s,r\\mid s^2,\\ r^{${n}},\\ (sr)^2\\rangle$ には位数 2 の元がいくつありますか。`],
        a: { type: 'int', v },
        hint: ['Every element is $r^j$ or $r^js$. Square each kind.', 'すべての元は $r^j$ か $r^js$ です。それぞれを 2 乗します。'],
        sol: [[`$(r^js)^2=r^jsr^js=r^jr^{-j}=1$, so all $${n}$ elements $r^js$ (the reflections) have order 2.`, `$(r^js)^2=r^jsr^js=r^jr^{-j}=1$ なので、$${n}$ 個の元 $r^js$（鏡映）はすべて位数 2 です。`], [even ? `A rotation $r^j$ has order 2 only for $j=${n / 2}$, the half turn, so there are $${n}+1=${v}$.` : `A rotation $r^j\\ne 1$ has order $${n}/\\gcd(${n},j)$, which is odd, so only the $${n}$ reflections count.`, even ? `回転 $r^j$ が位数 2 になるのは半回転 $j=${n / 2}$ のときだけなので、$${n}+1=${v}$ 個です。` : `回転 $r^j\\ne 1$ の位数 $${n}/\\gcd(${n},j)$ は奇数なので、数えるのは $${n}$ 個の鏡映だけです。`]],
        set: { pres: 0, n, prog: 100 },
      };
    },
  ];

  /* ---------------- fgp-stallings ---------------- */
  Q['fgp-stallings'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(2, 4), n = r.int(2, 8), v = 1 + n * (k - 1);
        return {
          q: [`A subgroup $H$ has index $${n}$ in the free group of rank $${k}$. What is the rank of $H$?`, `部分群 $H$ は階数 $${k}$ の自由群で指数 $${n}$ です。$H$ の階数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['Schreier: $\\operatorname{rank}H=1+n(k-1)$.', 'シュライアーの公式：$\\operatorname{rank}H=1+n(k-1)$ です。'],
          sol: [[`The folded graph of $H$ is an $${n}$-sheeted covering of the rose with $${k}$ petals: $${n}$ vertices and $${n * k}$ edges.`, `$H$ の折りたたんだグラフは、花びら $${k}$ 枚の花束の $${n}$ 重被覆で、頂点 $${n}$ 個、辺 $${n * k}$ 本です。`], [`Its rank is $E-V+1=${n * k}-${n}+1=${v}$: a subgroup of finite index is free of larger rank than the whole group.`, `階数は $E-V+1=${n * k}-${n}+1=${v}$ です。指数有限の部分群は、全体より大きい階数の自由群です。`]],
          ...(k === 2 && [2, 3, 1].includes(n) ? { set: { H: n === 2 ? 0 : 1, test: 0 } } : {}),
        };
      }
      if (form === 1) {
        const V = r.int(2, 7), E = V - 1 + r.int(1, 5), v = E - V + 1;
        return {
          q: [`A folded Stallings graph has $${V}$ vertices and $${E}$ edges, and it is connected. What is the rank of the subgroup it represents?`, `連結な折りたたまれたスターリングスのグラフに、頂点が $${V}$ 個、辺が $${E}$ 本あります。表す部分群の階数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['A spanning tree has $V-1$ edges; every other edge closes one independent loop.', '全域木の辺は $V-1$ 本です。残りの各辺が独立なループを 1 つずつ閉じます。'],
          sol: [[`A spanning tree uses $${V}-1=${V - 1}$ edges, leaving $${E}-${V - 1}=${v}$ edges.`, `全域木は $${V}-1=${V - 1}$ 本の辺を使い、$${E}-${V - 1}=${v}$ 本の辺が残ります。`], [`Each leftover edge gives one free generator (go out along the tree, cross the edge, come back), so the rank is $${v}$.`, `残った各辺が自由生成元を 1 つずつ与えます（木に沿って出ていき、その辺を渡って戻る）。したがって階数は $${v}$ です。`]],
        };
      }
      const w = plant(r, randReduced(r, r.int(2, 5)), r.int(0, 2)), even = reduce(w).length % 2 === 0;
      return {
        q: [`Is $w=${rawTeX(w)}$ in the subgroup $H=\\langle a^2,\\ ab,\\ ba\\rangle$ of $F(a,b)$?`, `$w=${rawTeX(w)}$ は $F(a,b)$ の部分群 $H=\\langle a^2,\\ ab,\\ ba\\rangle$ に入りますか。`],
        a: { type: 'choice', opts: YN, v: even ? 0 : 1, fixed: true },
        hint: ['Fold the three loops: the graph has two vertices, and every edge swaps them.', '3 つのループを折りたたむと、グラフは頂点 2 個で、どの辺も 2 つを入れ替えます。'],
        sol: [[`Folding gives two vertices joined by an $a$-edge and a $b$-edge in each direction, so a path returns to the base exactly when it has even length. $H$ is the subgroup of words of even length, of index 2.`, `折りたたむと、2 つの頂点が各向きの $a$ の辺と $b$ の辺で結ばれたグラフになるので、道が基点に戻るのは長さが偶数のときちょうどです。$H$ は偶数長の語の部分群で、指数は 2 です。`], [`$w$ has length ${w.length} (cancellation removes letters in pairs, so parity is kept), which is ${even ? 'even' : 'odd'}: ${even ? '$w\\in H$' : '$w\\notin H$'}.`, `$w$ の長さは ${w.length} で（打ち消しは文字を 2 個ずつ取り除くので偶奇は変わりません）、${even ? '偶数なので $w\\in H$ です' : '奇数なので $w\\notin H$ です'}。`]],
        set: { H: 0, test: even ? 0 : 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const len = r.int(3, 7); let w = plant(r, randReduced(r, len), r.int(0, 1)); const ea = w.reduce((s, x) => s + (x === 0 ? 1 : x === 1 ? -1 : 0), 0), inH = ((ea % 3) + 3) % 3 === 0;
        return {
          q: [`$H=\\langle a^3,\\ b,\\ aba^{-1},\\ a^{-1}ba\\rangle$. Is $w=${rawTeX(w)}$ in $H$?`, `$H=\\langle a^3,\\ b,\\ aba^{-1},\\ a^{-1}ba\\rangle$ とします。$w=${rawTeX(w)}$ は $H$ に入りますか。`],
          a: { type: 'choice', opts: YN, v: inH ? 0 : 1, fixed: true },
          hint: ['The folded graph is a triangle of $a$-edges with a $b$-loop at each vertex.', '折りたたんだグラフは $a$ の辺の三角形で、各頂点に $b$ のループがあります。'],
          sol: [[`On that graph $b$ never moves you and $a^{\\pm1}$ moves you one step around the triangle, so $w$ returns to the base exactly when its exponent sum in $a$ is divisible by 3. $H$ is the kernel of $a\\mapsto 1,\\ b\\mapsto 0$ onto $\\mathbb Z/3$.`, `このグラフでは $b$ では動かず、$a^{\\pm1}$ で三角形を 1 歩進むので、$w$ が基点に戻るのは $a$ の指数の和が 3 で割り切れるときちょうどです。$H$ は $a\\mapsto 1,\\ b\\mapsto 0$ による $\\mathbb Z/3$ への準同型の核です。`], [`Here the exponent sum is $${ea}$, so ${inH ? '$w\\in H$' : '$w\\notin H$'}.`, `ここでは指数の和は $${ea}$ なので、${inH ? '$w\\in H$' : '$w\\notin H$'} です。`]],
          set: { H: 1, test: 0 },
        };
      }
      if (form === 1) {
        const grp = r.pick([[2, ['$\\mathbb Z/2$', '$\\mathbb Z/2$']], [3, ['$\\mathbb Z/3$', '$\\mathbb Z/3$']], [4, ['$\\mathbb Z/2\\times\\mathbb Z/2$', '$\\mathbb Z/2\\times\\mathbb Z/2$']], [6, ['$S_3$', '$S_3$']], [8, ['$D_4$', '$D_4$']], [12, ['$A_4$', '$A_4$']]]), k = r.int(2, 3), m = grp[0], v = 1 + m * (k - 1);
        return {
          q: [`Let $\\varphi$ map the free group of rank $${k}$ onto ${grp[1][0]}, a group of order $${m}$. What is the rank of $\\ker\\varphi$?`, `$\\varphi$ を階数 $${k}$ の自由群から位数 $${m}$ の群 ${grp[1][1]} への全射とします。$\\ker\\varphi$ の階数はいくつですか。`],
          a: { type: 'int', v },
          hint: ['The index of the kernel is the order of the image.', '核の指数は像の位数です。'],
          sol: [[`$[F_${k}:\\ker\\varphi]=${m}$ because $\\varphi$ is onto.`, `$\\varphi$ は全射なので $[F_${k}:\\ker\\varphi]=${m}$ です。`], [`By Schreier the kernel is free of rank $1+${m}(${k}-1)=${v}$. Its folded graph is the Cayley graph of the image, with $${m}$ vertices.`, `シュライアーの公式より、核は階数 $1+${m}(${k}-1)=${v}$ の自由群です。その折りたたんだグラフは像のケイリーグラフで、頂点は $${m}$ 個です。`]],
        };
      }
      const k = r.int(2, 4), n = r.int(2, 7), rk = 1 + n * (k - 1);
      return {
        q: [`A finite-index subgroup of the free group of rank $${k}$ has rank $${rk}$. What is its index?`, `階数 $${k}$ の自由群の指数有限な部分群の階数が $${rk}$ です。指数はいくつですか。`],
        a: { type: 'int', v: n },
        hint: ['Solve Schreier\'s formula $r=1+n(k-1)$ for $n$.', 'シュライアーの公式 $r=1+n(k-1)$ を $n$ について解きます。'],
        sol: [[`$${rk}=1+n(${k}-1)$ gives $n=(${rk}-1)/${k - 1}$.`, `$${rk}=1+n(${k}-1)$ から $n=(${rk}-1)/${k - 1}$ です。`], [`So the index is $${n}$. Not every rank is possible: in $F_${k}$ a finite-index subgroup has rank $\\equiv 1 \\pmod{${k - 1}}$.`, `したがって指数は $${n}$ です。どの階数でもよいわけではなく、$F_${k}$ の指数有限な部分群の階数は $${k - 1}$ を法として $1$ に合同です。`]],
        ...(k === 2 && n <= 3 ? { set: { H: n === 2 ? 0 : 1, test: 0 } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(2, 3), n = k === 2 ? r.int(2, 5) : r.int(2, 3), v = hall(n, k);
        return {
          q: [`How many subgroups of index $${n}$ does the free group of rank $${k}$ have? Use Hall's recursion $a_n=n(n!)^{k-1}-\\sum_{j=1}^{n-1}((n-j)!)^{k-1}a_j$ with $a_1=1$.`, `階数 $${k}$ の自由群には指数 $${n}$ の部分群がいくつありますか。ホールの漸化式 $a_n=n(n!)^{k-1}-\\sum_{j=1}^{n-1}((n-j)!)^{k-1}a_j$、$a_1=1$ を使ってください。`],
          a: { type: 'int', v },
          hint: ['Subgroups of index $n$ are transitive actions on $n$ points with a marked point, up to relabeling the others; build $a_2$, $a_3$, … in turn.', '指数 $n$ の部分群は、1 点に印をつけた $n$ 点上の推移的作用（ほかの点の付け替えを除く）です。$a_2$、$a_3$ と順に求めます。'],
          sol: [[`The recursion gives ${Array.from({ length: n }, (_, i) => `$a_${i + 1}=${hall(i + 1, k)}$`).join(', ')}.`, `漸化式から ${Array.from({ length: n }, (_, i) => `$a_${i + 1}=${hall(i + 1, k)}$`).join('、')} です。`], [`So $F_${k}$ has $${v}$ subgroups of index $${n}$, each free of rank $${1 + n * (k - 1)}$. Their folded graphs are the connected $${n}$-vertex coverings of the rose with a chosen base vertex.`, `したがって $F_${k}$ には指数 $${n}$ の部分群が $${v}$ 個あり、どれも階数 $${1 + n * (k - 1)}$ の自由群です。その折りたたんだグラフは、基点を選んだ連結な $${n}$ 頂点の花束の被覆です。`]],
        };
      }
      if (form === 1) {
        let p = r.int(2, 9), q = r.int(2, 9); while (p === q) q = r.int(2, 9); const d = gcd(p, q);
        return {
          q: [`The subgroup $\\langle a^{${p}},\\ a^{${q}}\\rangle$ of $F(a,b)$ is generated by a single element $a^d$ with $d>0$. Find $d$.`, `$F(a,b)$ の部分群 $\\langle a^{${p}},\\ a^{${q}}\\rangle$ は 1 つの元 $a^d$（$d>0$）で生成されます。$d$ を求めてください。`],
          a: { type: 'int', v: d },
          hint: ['Fold the two cycles of $a$-edges, of lengths $p$ and $q$, at the base.', '基点で、長さ $p$ と $q$ の $a$ の辺の 2 つの閉路を折りたたみます。'],
          sol: [[`Folding two directed cycles of lengths $${p}$ and $${q}$ glued at a point is the Euclidean algorithm: wrapping the shorter round the longer identifies vertices whose positions agree modulo the difference.`, `1 点で貼り合わせた長さ $${p}$ と $${q}$ の有向閉路を折りたたむ操作はユークリッドの互除法です。短い方を長い方に巻きつけると、位置が差を法として一致する頂点が同一視されます。`], [`The result is one cycle of length $\\gcd(${p},${q})=${d}$, with rank $1$: so the subgroup is $\\langle a^{${d}}\\rangle$, and two generators were one too many.`, `結果は長さ $\\gcd(${p},${q})=${d}$ の閉路 1 つで、階数は $1$ です。したがって部分群は $\\langle a^{${d}}\\rangle$ で、2 つの生成元は 1 つ多すぎたことになります。`]],
        };
      }
      if (form === 2) {
        const n = r.int(2, 7);
        return {
          q: [`$H=\\langle a^{${n}},\\ b,\\ aba^{-1},\\ \\dots,\\ a^{${n - 1}}ba^{-${n - 1}}\\rangle$ is the kernel of $a\\mapsto 1,\\ b\\mapsto 0$ onto $\\mathbb Z/${n}$. How many edges does its folded graph have?`, `$H=\\langle a^{${n}},\\ b,\\ aba^{-1},\\ \\dots,\\ a^{${n - 1}}ba^{-${n - 1}}\\rangle$ は $a\\mapsto 1,\\ b\\mapsto 0$ による $\\mathbb Z/${n}$ への準同型の核です。折りたたんだグラフには辺が何本ありますか。`],
          a: { type: 'int', v: 2 * n },
          hint: ['The graph is a covering with one vertex per element of $\\mathbb Z/n$.', 'グラフは $\\mathbb Z/n$ の元ごとに頂点が 1 つある被覆です。'],
          sol: [[`The folded graph has $${n}$ vertices $0,\\dots,${n - 1}$; at each one an $a$-edge leaves and one arrives, and $b$ is a loop.`, `折りたたんだグラフの頂点は $0,\\dots,${n - 1}$ の $${n}$ 個で、各頂点から $a$ の辺が 1 本出て 1 本入り、$b$ はループです。`], [`That is $${n}$ $a$-edges and $${n}$ $b$-loops, $${2 * n}$ edges, and the rank is $${2 * n}-${n}+1=${n + 1}=1+${n}(2-1)$, as Schreier predicts for index $${n}$.`, `$a$ の辺 $${n}$ 本と $b$ のループ $${n}$ 本で $${2 * n}$ 本です。階数は $${2 * n}-${n}+1=${n + 1}=1+${n}(2-1)$ で、指数 $${n}$ に対するシュライアーの公式のとおりです。`]],
          ...(n === 3 ? { set: { H: 1, test: 0 } } : {}),
        };
      }
      // which of these subgroups has finite index? (each candidate folded here)
      const pool = [['aa', 'ab', 'ba'], ['aaa', 'b', 'abA', 'Aba'], ['aab', 'aaab'], ['a', 'bb', 'bab'], ['aa', 'bb', 'abab'], ['abAB'], ['b', 'abA', 'aabAA'], ['ab', 'ba'], ['aa', 'b']].map((g) => g.map(parse));
      const fin = pool.filter((g) => fold(g).covering), inf = pool.filter((g) => !fold(g).covering);
      const good = r.pick(fin), bad = r.sample(inf, 3), all = [good, ...bad], G = fold(good);
      const opts = all.map((g) => [`$${subTeX(g)}$`, `$${subTeX(g)}$`]);
      const str = (g) => g.map((w) => w.map((x) => 'aAbB'[x]).join('')).join(), si = SUBS.findIndex((sg) => sg.join() === str(good));
      return {
        q: ['Which of these subgroups of $F(a,b)$ has finite index?', '$F(a,b)$ の次の部分群のうち、指数が有限なのはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Fold each set of loops and check whether every vertex has exactly one $a$-edge and one $b$-edge leaving and entering it.', '各ループの組を折りたたみ、どの頂点にも $a$ の辺と $b$ の辺がちょうど 1 本ずつ出入りしているかを確かめます。'],
        sol: [[`$${subTeX(good)}$ folds to a covering with $${G.V}$ vertices and $${G.E}$ edges, so its index is $${G.V}$ and its rank $${G.rank}=1+${G.V}$.`, `$${subTeX(good)}$ は頂点 $${G.V}$ 個、辺 $${G.E}$ 本の被覆に折りたたまれるので、指数は $${G.V}$、階数は $${G.rank}=1+${G.V}$ です。`], ['Each of the others folds to a graph missing an edge at some vertex: reading a word that needs the missing edge gets stuck, so infinitely many cosets are never reached and the index is infinite.', 'ほかはどれも、ある頂点で辺が欠けたグラフに折りたたまれます。欠けた辺を必要とする語を読むと止まってしまうので、到達しない剰余類が無限にあり、指数は無限です。']],
        ...(si >= 0 ? { set: { H: si, test: 0 } } : {}),
      };
    },
  ];
})();
