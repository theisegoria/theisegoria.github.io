'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const inv = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
  const reduce = (w) => { const s = []; for (const c of w) { if (s.length && s[s.length - 1] === inv(c)) s.pop(); else s.push(c); } return s.join(''); };
  const invWord = (w) => [...w].reverse().map(inv).join('');
  const abel = (w) => { let p = 0, q = 0; for (const c of w) { if (c === 'a') p++; else if (c === 'A') p--; else if (c === 'b') q++; else if (c === 'B') q--; } return [p, q]; };
  const wt = (w) => {
    if (!w.length) return 'e';
    let out = '', i = 0;
    while (i < w.length) { const c = w[i]; let k = 1; while (i + k < w.length && w[i + k] === c) k++; const e = c === c.toLowerCase() ? k : -k, l = c.toLowerCase(); out += e === 1 ? l : `${l}^{${e}}`; i += k; }
    return out;
  };
  // letter by letter, no powers: for showing a word before reduction
  const wl = (w) => (w.length ? [...w].map((c) => (c === c.toLowerCase() ? c : `${c.toLowerCase()}^{-1}`)).join('\\,') : 'e');
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const randReduced = (r, len) => { let w = ''; while (w.length < len) { const c = r.pick(['a', 'A', 'b', 'B']); if (w.length && w[w.length - 1] === inv(c)) continue; w += c; } return w; };
  const reducedWords = (n) => { let out = ['']; for (let k = 0; k < n; k++) out = out.flatMap((w) => [...'aAbB'].filter((c) => !w.length || w[w.length - 1] !== inv(c)).map((c) => w + c)); return out; };
  const W1 = ['', 'a', 'ab', 'ba', 'abAB', 'aaB'], W3 = ['ab', 'ba', 'abAB', 'baB', 'abBA', 'abBaB'];
  const set1 = (w) => (W1.includes(w) ? { set: { w: W1.indexOf(w) } } : {});
  const cutEN = (c) => `the cut above $${c.toLowerCase() === 'a' ? 'p' : 'q'}$ from ${c === c.toLowerCase() ? 'right to left' : 'left to right'}`;
  const cutJA = (c) => `$${c.toLowerCase() === 'a' ? 'p' : 'q'}$ の上の切れ目を${c === c.toLowerCase() ? '右から左へ' : '左から右へ'}`;
  const r2 = (x) => Math.round(x * 100) / 100;
  const num = (x, d = 3) => { const a = Number(x.toFixed(d)); return String(a === 0 ? 0 : a); };
  // n t written as TeX: t, -t, 3t
  const lt = (n, v = 't') => (n === 0 ? '0' : n === 1 ? v : n === -1 ? `-${v}` : `${n}${v}`);
  // m + n x written as TeX with the sign folded in
  const plus = (m, term, n) => (m === 0 ? (n < 0 ? `-${term(-n)}` : term(n)) : `${m} ${n < 0 ? '-' : '+'} ${term(Math.abs(n))}`);

  /* ---------------- fg-punctured-plane ---------------- */
  Q['fg-punctured-plane'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.chance(0.35) ? r.pick(W1.slice(1)) : randReduced(r, r.int(3, 5)), [p, q] = abel(w);
        return {
          q: [`In the plane with two holes $p$ and $q$, a loop represents $${wt(w)}$, where $a$ goes once counterclockwise around $p$ and $b$ once counterclockwise around $q$. What are its winding numbers $(n_p, n_q)$?`, `2 つの穴 $p$、$q$ をもつ平面で、あるループが $${wt(w)}$ を表しています。$a$ は $p$ のまわりを反時計回りに 1 周、$b$ は $q$ のまわりを反時計回りに 1 周するループです。回転数 $(n_p, n_q)$ はいくつですか。`],
          a: { type: 'tuple', v: [p, q], labels: ['$n_p$', '$n_q$'] },
          hint: ['Each $a$ adds one turn about $p$ and each $a^{-1}$ subtracts one; $b$ does the same for $q$.', '$a$ ごとに $p$ のまわりを 1 回加え、$a^{-1}$ ごとに 1 回引きます。$b$ は $q$ について同じです。'],
          sol: [[`The winding number about $p$ is the exponent sum of $a$ in $${wt(w)}$, which is $${p}$.`, `$p$ のまわりの回転数は $${wt(w)}$ における $a$ の指数の和で、$${p}$ です。`], [`The exponent sum of $b$ is $${q}$. These two numbers only see the image of the loop in $\\mathbb Z^2$: the order of the letters is forgotten.`, `$b$ の指数の和は $${q}$ です。この 2 つの数が見ているのは $\\mathbb Z^2$ でのループの像だけで、文字の順序は忘れられています。`]],
          ...set1(w),
        };
      }
      if (form === 1) {
        const w = randReduced(r, r.int(3, 5)), [p, q] = abel(w), ask = r.int(0, 1), ans = ask ? q : p, h = ask ? 'q' : 'p';
        return {
          q: [`A loop at the base point crosses, in order, ${[...w].map(cutEN).join(', then ')}, and crosses nothing else. What is its winding number about $${h}$?`, `基点を出たループが、順に${[...w].map(cutJA).join('横切り、次に')}横切り、それ以外の切れ目は横切りません。$${h}$ のまわりの回転数はいくつですか。`],
          a: { type: 'int', v: ans },
          hint: [`Crossing the cut above $${h}$ from right to left is a counterclockwise passage, $+1$; left to right is $-1$.`, `$${h}$ の上の切れ目を右から左へ横切るのは反時計回りの通過で $+1$、左から右へは $-1$ です。`],
          sol: [[`The crossings write the word $${wl(w)}$.`, `横切った順に書くと語 $${wl(w)}$ になります。`], [`Adding $\\pm1$ for each crossing of the cut above $${h}$ gives ${ans}: the loop turns ${ans} net time${Math.abs(ans) === 1 ? '' : 's'} around $${h}$.`, `$${h}$ の上の切れ目の通過ごとに $\\pm1$ を足すと ${ans} です。ループは $${h}$ のまわりを正味 ${ans} 回まわります。`]],
        };
      }
      const base = randReduced(r, r.int(2, 4)), x = r.pick(['a', 'A', 'b', 'B']), cut = r.int(0, base.length), raw = base.slice(0, cut) + x + inv(x) + base.slice(cut), red = reduce(raw);
      return {
        q: [`A loop crosses the cuts in the order $${wl(raw)}$. How many letters are left in the reduced word, that is, how short a word represents its class in $\\pi_1$?`, `あるループが切れ目を $${wl(raw)}$ の順に横切ります。簡約した語には何文字残りますか。つまり、$\\pi_1$ での類を表すいちばん短い語は何文字ですか。`],
        a: { type: 'int', v: red.length },
        hint: ['Cancel adjacent pairs $xx^{-1}$ until none are left.', '隣り合う $xx^{-1}$ を、なくなるまで消していきます。'],
        sol: [[`The adjacent pair $${wl(x + inv(x))}$ cancels: crossing a cut and crossing straight back is a detour that can be pulled away without touching a hole.`, `隣り合う $${wl(x + inv(x))}$ は消えます。切れ目を横切ってすぐ戻るのは寄り道で、穴に触れずに引き戻せます。`], [`What is left, $${wt(red)}$, has no adjacent inverse pair, so it is reduced: ${red.length} letters.`, `残る $${wt(red)}$ には隣り合う逆元の組がないので簡約されています。${red.length} 文字です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let w = randReduced(r, r.int(3, 4)), tries = 0;
        const opts = () => [invWord(w), [...w].reverse().join(''), [...w].map(inv).join(''), w];
        while (new Set(opts()).size < 4 && tries++ < 40) w = randReduced(r, r.int(3, 4));
        const o = opts(), uniq = [...new Set(o)];
        return {
          q: [`Which word represents the inverse $\\gamma^{-1}$ of the loop $\\gamma = ${wt(w)}$, the same loop traversed backwards?`, `ループ $\\gamma = ${wt(w)}$ を逆向きにたどったループ $\\gamma^{-1}$ を表す語はどれですか。`],
          a: { type: 'choice', opts: uniq.map((x) => [`$${wt(x)}$`, `$${wt(x)}$`]), v: 0 },
          hint: ['Running backwards reverses the order of the crossings and the direction of each one.', '逆にたどると、横切る順序が逆になり、各通過の向きも逆になります。'],
          sol: [[`Backwards, the last crossing comes first, and each crossing is made in the opposite direction, so every letter is inverted as well as the order reversed.`, `逆にたどると最後の通過が最初になり、各通過は反対向きになります。したがって順序を逆にし、さらに各文字を逆元にします。`], [`So $\\gamma^{-1} = ${wt(invWord(w))}$, and indeed $\\gamma\\gamma^{-1}$ reduces to $e$ letter by letter from the middle.`, `したがって $\\gamma^{-1} = ${wt(invWord(w))}$ で、実際 $\\gamma\\gamma^{-1}$ は真ん中から 1 文字ずつ消えて $e$ になります。`]],
        };
      }
      if (form === 1) {
        const kind = r.int(0, 2); let raw;
        if (kind === 0) { const u = randReduced(r, r.int(2, 3)), x = r.pick(['a', 'A', 'b', 'B']); raw = u + x + inv(x) + invWord(u); }
        else if (kind === 1) { let g, h; do { g = randReduced(r, r.int(1, 2)); h = randReduced(r, r.int(1, 2)); raw = g + h + invWord(g) + invWord(h); } while (!reduce(raw).length || raw.length > 6); }
        else { do { raw = randReduced(r, r.int(3, 5)); } while (abel(raw).every((x) => x === 0)); }
        const red = reduce(raw), [p, q] = abel(raw);
        const opts = [['Yes: the word reduces to $e$, so the loop shrinks to the base point', 'はい。語が $e$ に簡約されるので、ループは基点まで縮みます'], ['No, although both winding numbers are 0: the reduced word is not empty', 'いいえ。回転数はどちらも 0 ですが、簡約語が空ではありません'], ['No: a winding number is not 0', 'いいえ。回転数のどちらかが 0 ではありません']];
        return {
          q: [`In the plane with two holes, can the loop $${wl(raw)}$ be shrunk to the base point without crossing a hole?`, `2 つの穴をもつ平面で、ループ $${wl(raw)}$ は穴を横切らずに基点まで縮められますか。`],
          a: { type: 'choice', opts, v: kind, fixed: true },
          hint: ['Reduce the word. The loop is null-homotopic exactly when the reduced word is empty.', '語を簡約します。ループが零ホモトープになるのは、簡約語が空のときちょうどです。'],
          sol: [[`The winding numbers are $(${p}, ${q})$ and the reduced word is $${wt(red)}$.`, `回転数は $(${p}, ${q})$、簡約語は $${wt(red)}$ です。`], [kind === 0 ? 'Every letter cancels, so the loop is trivial in $\\pi_1$.' : kind === 1 ? 'The winding numbers vanish, yet the reduced word does not: $\\pi_1$ is the free group, which sees the order of the crossings, not just how often each hole is circled.' : 'A non-zero winding number already shows the loop cannot be shrunk.', kind === 0 ? 'すべての文字が消えるので、ループは $\\pi_1$ で自明です。' : kind === 1 ? '回転数は 0 ですが、簡約語は消えません。$\\pi_1$ は自由群で、各穴を何回まわるかだけでなく、横切る順序まで見ています。' : '回転数が 0 でないことだけで、ループが縮められないことがわかります。']],
          ...set1(raw),
        };
      }
      const g = randReduced(r, 3), k = r.int(0, 2); let h;
      do { h = randReduced(r, 3); if (k > 0) h = invWord(g.slice(3 - k)) + h.slice(k); } while (reduce(h) !== h);
      const raw = g + h, red = reduce(raw), cancelled = (raw.length - red.length) / 2;
      return {
        q: [`Let $\\gamma = ${wt(g)}$ and $\\delta = ${wt(h)}$. How many letters does the reduced word of the product $\\gamma\\delta$ (first $\\gamma$, then $\\delta$) have?`, `$\\gamma = ${wt(g)}$、$\\delta = ${wt(h)}$ とします。積 $\\gamma\\delta$（まず $\\gamma$、次に $\\delta$）の簡約語は何文字ですか。`],
        a: { type: 'int', v: red.length },
        hint: ['Both words are reduced, so cancellation can only happen where they meet.', 'どちらの語も簡約されているので、打ち消しが起こるのは二つがつながる所だけです。'],
        sol: [[`Writing the words one after the other gives $${wl(raw)}$; at the junction ${cancelled} pair${cancelled === 1 ? '' : 's'} cancel${cancelled === 1 ? 's' : ''}.`, `二つの語を続けて書くと $${wl(raw)}$ で、つなぎ目で ${cancelled} 組が消えます。`], [`So $\\gamma\\delta = ${wt(red)}$, with $6 - 2\\cdot${cancelled} = ${red.length}$ letters: concatenating loops is multiplying in the free group.`, `したがって $\\gamma\\delta = ${wt(red)}$ で、$6 - 2\\cdot${cancelled} = ${red.length}$ 文字です。ループをつなぐことは自由群での積です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.int(2, 7), ball = r.chance(0.5), v = ball ? 2 * 3 ** n - 1 : 4 * 3 ** (n - 1);
        return {
          q: ball ? [`How many elements of the free group $F(a,b) = \\pi_1$ of the plane with two holes have reduced length at most ${n}?`, `2 つの穴をもつ平面の基本群 $F(a,b)$ の元のうち、簡約した長さが ${n} 以下のものはいくつありますか。`] : [`How many different homotopy classes of loops in the plane with two holes have reduced words of exactly ${n} letters?`, `2 つの穴をもつ平面のループのホモトピー類のうち、簡約語がちょうど ${n} 文字のものはいくつありますか。`],
          a: { type: 'int', v },
          hint: ['The first letter has 4 choices; each later letter has 3, since it must not undo the one before.', '最初の文字は 4 通り、そのあとの各文字は直前の文字を打ち消してはいけないので 3 通りです。'],
          sol: ball ? [[`There are $4\\cdot3^{k-1}$ reduced words of length $k\\ge1$, and one of length 0.`, `長さ $k\\ge1$ の簡約語は $4\\cdot3^{k-1}$ 個、長さ 0 のものは 1 個です。`], [`Summing, $1 + 4(1 + 3 + \\dots + 3^{${n - 1}}) = 1 + 2(3^{${n}} - 1) = ${v}$: the ball grows exponentially, unlike the $(2n+1)^2$ lattice points of $\\mathbb Z^2$.`, `足し合わせると $1 + 4(1 + 3 + \\dots + 3^{${n - 1}}) = 1 + 2(3^{${n}} - 1) = ${v}$ です。$\\mathbb Z^2$ の格子点が $(2n+1)^2$ 個なのと違い、球は指数関数的に大きくなります。`]]
            : [[`Each class has exactly one reduced word, so count reduced words of length ${n}.`, `各類にはただ一つの簡約語があるので、長さ ${n} の簡約語を数えます。`], [`$4\\cdot3^{${n - 1}} = ${v}$: these are the vertices at distance ${n} in the tree that covers the figure-eight.`, `$4\\cdot3^{${n - 1}} = ${v}$ です。これは 8 の字を覆う木で距離 ${n} にある頂点の数です。`]],
        };
      }
      if (form === 1) {
        const n = r.pick([4, 6]), cnt = reducedWords(n).filter((w) => abel(w).every((x) => x === 0)).length;
        return {
          q: [`How many reduced words of length ${n} in $F(a,b)$ have both winding numbers equal to 0, that is, lie in the kernel of $F(a,b) \\to \\mathbb Z^2$?`, `$F(a,b)$ の長さ ${n} の簡約語のうち、回転数がどちらも 0 のもの、つまり $F(a,b) \\to \\mathbb Z^2$ の核に入るものはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: [n === 4 ? 'With 4 letters and exponent sums 0, each of $a$, $b$ appears once with each sign, and no inverse pair may be adjacent.' : 'Count by the number of letters $a^{\\pm1}$: it is 0, 2, 4 or 6, and the signs must balance. A careful list or a short program helps.', n === 4 ? '4 文字で指数の和が 0 なら、$a$、$b$ がそれぞれ正負 1 回ずつ現れ、逆元どうしは隣り合えません。' : '$a^{\\pm1}$ の個数（0、2、4、6）で分けて数えます。符号はつり合う必要があります。丁寧に列挙するか、短いプログラムで数えると確実です。'],
          sol: [[n === 4 ? 'Such a word uses $a, a^{-1}, b, b^{-1}$ once each, alternating between $a$-letters and $b$-letters so that no inverse pair is adjacent: these are the commutators $[x,y] = xyx^{-1}y^{-1}$ with $x \\in \\{a^{\\pm1}\\}$, $y \\in \\{b^{\\pm1}\\}$ and those with the roles swapped.' : 'Listing the reduced words of length 6 by their letters and keeping those whose exponent sums vanish gives the count.', n === 4 ? 'そのような語は $a, a^{-1}, b, b^{-1}$ を 1 回ずつ使い、逆元どうしが隣り合わないよう $a$ の文字と $b$ の文字が交互に並びます。$x \\in \\{a^{\\pm1}\\}$、$y \\in \\{b^{\\pm1}\\}$ の交換子 $[x,y] = xyx^{-1}y^{-1}$ と、役割を入れ替えたものです。' : '長さ 6 の簡約語を文字ごとに列挙し、指数の和が消えるものを残すとこの個数になります。'], [`There are ${cnt}. All are loops that wind zero times around each hole and still cannot be shrunk: the commutator subgroup is large.`, `${cnt} 個です。どれも各穴のまわりを 0 回まわるのに縮められないループで、交換子部分群は大きいのです。`]],
          set: { w: 4 },
        };
      }
      const m = r.int(1, 3);
      return {
        q: [`For $k \\ge 1$, the loop $\\gamma_k = a^k b^{${m}} a^{-k}$ goes $k$ times around $p$, ${m} time${m > 1 ? 's' : ''} around $q$, and back. Its winding numbers are $(0, ${m})$ for every $k$. Give the length of its reduced word as a function of $k$.`, `$k \\ge 1$ に対し、ループ $\\gamma_k = a^k b^{${m}} a^{-k}$ は $p$ のまわりを $k$ 回、$q$ のまわりを ${m} 回まわって戻ります。回転数はどの $k$ でも $(0, ${m})$ です。簡約語の長さを $k$ の式で答えてください。`],
        a: { type: 'expr', v: `2*k+${m}`, vars: ['k'], dom: { k: [1, 6] }, lhs: ['$\\ell(\\gamma_k) =$', '$\\ell(\\gamma_k) =$'] },
        hint: ['Can anything cancel? Only adjacent inverse letters cancel.', '何か消えるでしょうか。消えるのは隣り合う逆元の文字だけです。'],
        sol: [[`The $a^k$ and $a^{-k}$ are separated by $b^{${m}}$, so nothing is adjacent to its inverse: the word is already reduced.`, `$a^k$ と $a^{-k}$ のあいだに $b^{${m}}$ があるので、逆元どうしが隣り合う所はなく、語はすでに簡約されています。`], [`Its length is $k + ${m} + k = 2k + ${m}$. The loops $\\gamma_k$ are all different classes with the same winding numbers: conjugates of $b^{${m}}$ that the abelian invariants cannot tell apart.`, `長さは $k + ${m} + k = 2k + ${m}$ です。$\\gamma_k$ はどれも回転数が同じ別々の類で、可換な不変量では区別できない $b^{${m}}$ の共役です。`]],
      };
    },
  ];

  /* ---------------- fg-helix-cover ---------------- */
  const phi = (n, A, s, t) => n * t + (1 - s) * A * Math.sin(4 * Math.PI * t);
  Q['fg-helix-cover'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.nz(-3, 3), A = r.step(0.1, 0.6, 0.05), s = r.pick([0, 0.25, 0.5, 0.75]);
        return {
          q: [`The loop $\\gamma(t) = e^{2\\pi i\\varphi(t)}$ on the unit circle has $\\varphi(t) = ${lt(n)} + ${num((1 - s) * A, 3)}\\sin 4\\pi t$, $0 \\le t \\le 1$. Its lift to $\\mathbb R$ starts at $0$. Where does the lift end?`, `単位円の上のループ $\\gamma(t) = e^{2\\pi i\\varphi(t)}$ は $\\varphi(t) = ${lt(n)} + ${num((1 - s) * A, 3)}\\sin 4\\pi t$（$0 \\le t \\le 1$）です。$\\mathbb R$ への持ち上げは $0$ から出発します。持ち上げはどこで終わりますか。`],
          a: { type: 'int', v: n },
          hint: ['The lift starting at $0$ is $\\varphi$ itself.', '$0$ から出発する持ち上げは $\\varphi$ そのものです。'],
          sol: [[`$\\varphi$ is continuous, $\\varphi(0) = 0$ and $e^{2\\pi i\\varphi(t)} = \\gamma(t)$, so $\\tilde\\gamma = \\varphi$ by uniqueness of lifts.`, `$\\varphi$ は連続で $\\varphi(0) = 0$、$e^{2\\pi i\\varphi(t)} = \\gamma(t)$ なので、持ち上げの一意性から $\\tilde\\gamma = \\varphi$ です。`], [`So it ends at $\\varphi(1) = ${n} + ${num((1 - s) * A, 3)}\\sin 4\\pi = ${n}$, the degree of the loop.`, `したがって終点は $\\varphi(1) = ${n} + ${num((1 - s) * A, 3)}\\sin 4\\pi = ${n}$ で、ループの次数です。`]],
          set: { n, A: r2(A), s, t: 1 },
        };
      }
      if (form === 1) {
        const n = r.nz(-3, 3), m = r.nz(-3, 3);
        return {
          q: [`A loop of degree $${n}$ at $1 \\in S^1$ is lifted to $\\mathbb R$ starting at the point $${m}$ of the fiber $p^{-1}(1) = \\mathbb Z$ instead of at $0$. Where does this lift end?`, `$1 \\in S^1$ を基点とする次数 $${n}$ のループを、$0$ ではなくファイバー $p^{-1}(1) = \\mathbb Z$ の点 $${m}$ から出発して $\\mathbb R$ へ持ち上げます。この持ち上げはどこで終わりますか。`],
          a: { type: 'int', v: m + n },
          hint: ['Translating a lift by an integer gives another lift: $x \\mapsto x + k$ commutes with $p$.', '持ち上げを整数だけ平行移動しても持ち上げです。$x \\mapsto x + k$ は $p$ と可換です。'],
          sol: [[`The lift from $0$ ends at $${n}$. Adding $${m}$ to it gives a path over the same loop that starts at $${m}$, so by uniqueness it is the lift from $${m}$.`, `$0$ からの持ち上げは $${n}$ で終わります。それに $${m}$ を足すと、同じループの上にあって $${m}$ から出発する道になるので、一意性からそれが $${m}$ からの持ち上げです。`], [`It ends at $${m} + ${n} = ${m + n}$: the endpoint moves by the degree whatever the starting sheet, which is why the degree is well defined.`, `終点は $${m} + ${n} = ${m + n}$ です。どのシートから出発しても終点は次数だけずれるので、次数がきちんと定まります。`]],
        };
      }
      const n = r.nz(-3, 3), op = r.int(0, 2), k = r.nz(-3, 3);
      const v = op === 0 ? -n : op === 1 ? 2 * n : n + k;
      const qq = [[`the reversed loop $\\gamma(1 - t)$`, `逆向きのループ $\\gamma(1 - t)$`], [`the pointwise square $\\gamma(t)^2$`, `各点での 2 乗 $\\gamma(t)^2$`], [`the product $\\gamma\\cdot\\delta$, where $\\delta$ has degree $${k}$`, `次数 $${k}$ のループ $\\delta$ との積 $\\gamma\\cdot\\delta$`]][op];
      return {
        q: [`$\\gamma$ is a loop at $1$ in $S^1$ of degree $${n}$. What is the degree of ${qq[0]}?`, `$\\gamma$ は $S^1$ の $1$ を基点とする次数 $${n}$ のループです。${qq[1]}の次数はいくつですか。`],
        a: { type: 'int', v },
        hint: ['Write $\\gamma(t) = e^{2\\pi i\\tilde\\gamma(t)}$ and find a lift of the new loop.', '$\\gamma(t) = e^{2\\pi i\\tilde\\gamma(t)}$ と書き、新しいループの持ち上げを見つけます。'],
        sol: [[op === 0 ? `A lift of $\\gamma(1 - t)$ is $\\tilde\\gamma(1 - t)$, which runs from $${n}$ to $0$.` : op === 1 ? `$\\gamma(t)^2 = e^{2\\pi i\\cdot 2\\tilde\\gamma(t)}$, so $2\\tilde\\gamma$ is a lift, from $0$ to $${2 * n}$.` : `Lift $\\gamma$ from $0$ to $${n}$, then lift $\\delta$ starting at $${n}$; it ends at $${n} + ${k}$.`, op === 0 ? `$\\gamma(1 - t)$ の持ち上げは $\\tilde\\gamma(1 - t)$ で、$${n}$ から $0$ へ進みます。` : op === 1 ? `$\\gamma(t)^2 = e^{2\\pi i\\cdot 2\\tilde\\gamma(t)}$ なので $2\\tilde\\gamma$ が持ち上げで、$0$ から $${2 * n}$ へ進みます。` : `$\\gamma$ を $0$ から $${n}$ まで持ち上げ、続けて $\\delta$ を $${n}$ から持ち上げると $${n} + ${k}$ で終わります。`], [`The degree is end minus start, $${v}$.${op === 2 ? ' Degree turns concatenation into addition: it is the isomorphism $\\pi_1(S^1) \\cong \\mathbb Z$.' : ''}`, `次数は終点から始点を引いたもので $${v}$ です。${op === 2 ? 'ループの連結が次数の和になる、これが同型 $\\pi_1(S^1) \\cong \\mathbb Z$ です。' : ''}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0 || form === 1) {
        const n = r.nz(-3, 3), A = r.step(0.1, 0.6, 0.05), s = r.pick([0, 0, 0.5]), t0 = r.pick([0.125, 0.25, 0.375, 0.625, 0.75, 0.875]);
        const sn = Math.round(Math.sin(4 * Math.PI * t0)), y = n * t0 + (1 - s) * A * sn, ang = ((y % 1) + 1) % 1 * 360;
        const intro = [`Take $\\tilde\\gamma(t) = ${lt(n)} + ${num(A, 2)}(1 - s)\\sin 4\\pi t$ with $s = ${s}$, the lift from $0$ of a loop $\\gamma$ on the unit circle.`, `$s = ${s}$ として $\\tilde\\gamma(t) = ${lt(n)} + ${num(A, 2)}(1 - s)\\sin 4\\pi t$ を、単位円の上のループ $\\gamma$ の $0$ からの持ち上げとします。`];
        if (form === 0) return {
          q: [`${intro[0]} Find $\\tilde\\gamma(${t0})$.`, `${intro[1]}$\\tilde\\gamma(${t0})$ を求めてください。`],
          a: { type: 'num', v: y, tol: 0.002 },
          hint: [`$4\\pi\\cdot${t0} = ${num(4 * t0, 2)}\\pi$, so the sine is ${sn}.`, `$4\\pi\\cdot${t0} = ${num(4 * t0, 2)}\\pi$ なので、サインの値は ${sn} です。`],
          sol: [[`$\\tilde\\gamma(${t0}) = ${n}\\cdot${t0} + ${num((1 - s) * A, 3)}\\cdot(${sn}) = ${num(y, 4)}$.`, `$\\tilde\\gamma(${t0}) = ${n}\\cdot${t0} + ${num((1 - s) * A, 3)}\\cdot(${sn}) = ${num(y, 4)}$ です。`], [`This is the height on the helix at time ${t0}: ${num(y, 4)} turns from the start, counted with sign.`, `これは時刻 ${t0} での螺旋の上の高さで、出発点から符号つきで ${num(y, 4)} 回転の位置です。`]],
          set: { n, A: r2(A), s, t: t0 },
        };
        return {
          q: [`${intro[0]} At $t = ${t0}$, at what angle $\\theta \\in [0^\\circ, 360^\\circ)$ is the point $\\gamma(${t0}) = e^{i\\theta}$?`, `${intro[1]}$t = ${t0}$ で、点 $\\gamma(${t0}) = e^{i\\theta}$ の角度 $\\theta \\in [0^\\circ, 360^\\circ)$ はいくつですか。`],
          a: { type: 'num', v: ang, tol: 0.6, unit: ['°', '°'] },
          hint: ['Project: $\\gamma(t) = e^{2\\pi i\\tilde\\gamma(t)}$, so only the fractional part of $\\tilde\\gamma$ matters.', '射影すると $\\gamma(t) = e^{2\\pi i\\tilde\\gamma(t)}$ なので、$\\tilde\\gamma$ の小数部分だけが効きます。'],
          sol: [[`$\\tilde\\gamma(${t0}) = ${num(y, 4)}$.`, `$\\tilde\\gamma(${t0}) = ${num(y, 4)}$ です。`], [`Its fractional part is $${num(((y % 1) + 1) % 1, 4)}$ of a turn, so $\\theta = ${num(ang, 2)}^\\circ$. The covering map forgets which sheet of the helix the point is on.`, `小数部分は $${num(((y % 1) + 1) % 1, 4)}$ 回転なので $\\theta = ${num(ang, 2)}^\\circ$ です。被覆写像は、点が螺旋のどのシートにあるかを忘れます。`]],
          set: { n, A: r2(A), s, t: t0 },
        };
      }
      const m = r.nz(-3, 3), k = r.nz(-3, 3);
      return {
        q: [`$\\gamma$ and $\\delta$ are loops at $1$ in $S^1$ of degrees $${m}$ and $${k}$. The product $\\gamma\\cdot\\delta$ runs through $\\gamma$ for $t \\in [0, \\tfrac12]$ and $\\delta$ for $t \\in [\\tfrac12, 1]$. Its lift from $0$ is $\\widetilde{\\gamma\\delta}$. Find $\\widetilde{\\gamma\\delta}(\\tfrac12)$ and $\\widetilde{\\gamma\\delta}(1)$.`, `$\\gamma$、$\\delta$ は $S^1$ の $1$ を基点とする次数 $${m}$、$${k}$ のループです。積 $\\gamma\\cdot\\delta$ は $t \\in [0, \\tfrac12]$ で $\\gamma$ を、$t \\in [\\tfrac12, 1]$ で $\\delta$ をたどります。$0$ からの持ち上げを $\\widetilde{\\gamma\\delta}$ とします。$\\widetilde{\\gamma\\delta}(\\tfrac12)$ と $\\widetilde{\\gamma\\delta}(1)$ を求めてください。`],
        a: { type: 'tuple', v: [m, m + k], labels: ['$\\widetilde{\\gamma\\delta}(\\tfrac12)$', '$\\widetilde{\\gamma\\delta}(1)$'] },
        hint: ['Lift the first half from $0$, then lift the second half from wherever the first one ended.', '前半を $0$ から持ち上げ、後半は前半が終わった点から持ち上げます。'],
        sol: [[`The first half is $\\gamma$ at double speed; its lift from $0$ ends at $${m}$.`, `前半は倍速の $\\gamma$ で、$0$ からの持ち上げは $${m}$ で終わります。`], [`The second half is $\\delta$ lifted from $${m}$, which ends at $${m} + ${k} = ${m + k}$. So $\\deg(\\gamma\\delta) = \\deg\\gamma + \\deg\\delta$: the degree is a homomorphism $\\pi_1(S^1) \\to \\mathbb Z$.`, `後半は $${m}$ から持ち上げた $\\delta$ で、$${m} + ${k} = ${m + k}$ で終わります。したがって $\\deg(\\gamma\\delta) = \\deg\\gamma + \\deg\\delta$ で、次数は準同型 $\\pi_1(S^1) \\to \\mathbb Z$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const n = r.nz(-3, 3), As = Math.abs(n) / (4 * Math.PI);
        return {
          q: [`For $\\tilde\\gamma(t) = ${lt(n)} + A\\sin 4\\pi t$, what is the smallest amplitude $A > 0$ for which the lift stops being monotone, so that the loop runs backwards for a while?`, `$\\tilde\\gamma(t) = ${lt(n)} + A\\sin 4\\pi t$ について、持ち上げが単調でなくなる、つまりループがしばらく逆向きに進むような最小の振幅 $A > 0$ はいくつですか。`],
          a: { type: 'num', v: As, tol: 0.001, show: `\\frac{${Math.abs(n)}}{4\\pi}` },
          hint: ['Find where $\\tilde\\gamma\'(t)$ can change sign.', '$\\tilde\\gamma\'(t)$ の符号が変わりうる所を調べます。'],
          sol: [[`$\\tilde\\gamma'(t) = ${n} + 4\\pi A\\cos 4\\pi t$, and $\\cos 4\\pi t$ takes every value in $[-1, 1]$.`, `$\\tilde\\gamma'(t) = ${n} + 4\\pi A\\cos 4\\pi t$ で、$\\cos 4\\pi t$ は $[-1, 1]$ のすべての値をとります。`], [`The derivative changes sign exactly when $4\\pi A > ${Math.abs(n)}$, so the threshold is $A = \\frac{${Math.abs(n)}}{4\\pi} \\approx ${num(As, 4)}$. Beyond it the loop doubles back, yet its degree stays $${n}$.`, `導関数の符号が変わるのは $4\\pi A > ${Math.abs(n)}$ のときちょうどなので、境目は $A = \\frac{${Math.abs(n)}}{4\\pi} \\approx ${num(As, 4)}$ です。それを超えるとループは引き返しますが、次数は $${n}$ のままです。`]],
          set: { n, A: r2(Math.min(0.6, Math.ceil(As * 100 + 1e-9) / 100 + 0.05)), s: 0, t: 1 },
        };
      }
      if (form === 1) {
        const n = r.nz(-3, 3), m = r.int(-2, 2), pw = r.pick([2, 3]);
        return {
          q: [`The loop $\\gamma(t) = e^{2\\pi i\\cdot ${n < 0 ? `(${n})` : n}t^{${pw}}}$, $0 \\le t \\le 1$, is lifted to $\\mathbb R$ starting at $${m}$. Give the lift $\\tilde\\gamma(t)$.`, `ループ $\\gamma(t) = e^{2\\pi i\\cdot ${n < 0 ? `(${n})` : n}t^{${pw}}}$（$0 \\le t \\le 1$）を、$${m}$ から出発して $\\mathbb R$ へ持ち上げます。持ち上げ $\\tilde\\gamma(t)$ を求めてください。`],
          a: { type: 'expr', v: `${m}+(${n})*t^${pw}`, vars: ['t'], dom: { t: [0, 1] }, lhs: ['$\\tilde\\gamma(t) =$', '$\\tilde\\gamma(t) =$'] },
          hint: ['Any continuous $f$ with $e^{2\\pi i f(t)} = \\gamma(t)$ and $f(0)$ equal to the starting point is the lift.', '$e^{2\\pi i f(t)} = \\gamma(t)$ を満たし、$f(0)$ が出発点に等しい連続関数 $f$ が持ち上げです。'],
          sol: [[`$f(t) = ${lt(n, `t^{${pw}}`)}$ is continuous with $e^{2\\pi i f} = \\gamma$ and $f(0) = 0$; adding the integer $${m}$ keeps $e^{2\\pi i f}$ unchanged and moves the start to $${m}$.`, `$f(t) = ${lt(n, `t^{${pw}}`)}$ は連続で $e^{2\\pi i f} = \\gamma$、$f(0) = 0$ です。整数 $${m}$ を足しても $e^{2\\pi i f}$ は変わらず、出発点が $${m}$ になります。`], [`By uniqueness of lifts, $\\tilde\\gamma(t) = ${plus(m, (c) => `${c === 1 ? '' : c}t^{${pw}}`, n)}$. It ends at $${m + n}$, so the loop has degree $${n}$: the same as $e^{2\\pi i\\cdot ${n < 0 ? `(${n})` : n}t}$, to which it is homotopic.`, `持ち上げの一意性から $\\tilde\\gamma(t) = ${plus(m, (c) => `${c === 1 ? '' : c}t^{${pw}}`, n)}$ です。終点は $${m + n}$ なのでループの次数は $${n}$ で、$e^{2\\pi i\\cdot ${n < 0 ? `(${n})` : n}t}$ と同じであり、それとホモトピックです。`]],
        };
      }
      const k = r.int(2, 6); let n = r.nz(-7, 7);
      const ang = (((n % k) + k) % k) * 360 / k, closed = n % k === 0;
      return {
        q: [`The map $p_${k}: S^1 \\to S^1$, $z \\mapsto z^{${k}}$, is a ${k}-sheeted covering. A loop of degree $${n}$ at $1$ is lifted through $p_${k}$ starting at $1$. At what angle $\\theta \\in [0^\\circ, 360^\\circ)$ does the lift end?`, `写像 $p_${k}: S^1 \\to S^1$、$z \\mapsto z^{${k}}$ は ${k} 枚の被覆です。$1$ を基点とする次数 $${n}$ のループを、$1$ から出発して $p_${k}$ で持ち上げます。持ち上げは角度 $\\theta \\in [0^\\circ, 360^\\circ)$ がいくつの点で終わりますか。`],
        a: { type: 'num', v: ang, tol: 0.5, unit: ['°', '°'] },
        hint: [`If $\\gamma(t) = e^{2\\pi i\\varphi(t)}$, then $e^{2\\pi i\\varphi(t)/${k}}$ lies over it.`, `$\\gamma(t) = e^{2\\pi i\\varphi(t)}$ なら、$e^{2\\pi i\\varphi(t)/${k}}$ がその上にあります。`],
        sol: [[`The lift from $1$ is $e^{2\\pi i\\varphi(t)/${k}}$, which ends at $e^{2\\pi i\\cdot${n}/${k}}$.`, `$1$ からの持ち上げは $e^{2\\pi i\\varphi(t)/${k}}$ で、$e^{2\\pi i\\cdot${n}/${k}}$ で終わります。`], [`That is the angle $${n}/${k}$ of a turn, reduced to $${num(ang, 2)}^\\circ$. ${closed ? `Since ${k} divides ${n}, the lift is a closed loop: the loop lies in the subgroup $${k}\\mathbb Z = (p_${k})_*\\pi_1(S^1)$.` : `Since ${k} does not divide ${n}, the lift is not closed: only loops whose degree lies in $${k}\\mathbb Z = (p_${k})_*\\pi_1(S^1)$ lift to loops.`}`, `これは $${n}/${k}$ 回転で、$[0^\\circ, 360^\\circ)$ に直すと $${num(ang, 2)}^\\circ$ です。${closed ? `${k} は ${n} を割り切るので、持ち上げは閉じたループです。ループは部分群 $${k}\\mathbb Z = (p_${k})_*\\pi_1(S^1)$ に入っています。` : `${k} は ${n} を割り切らないので、持ち上げは閉じません。ループに持ち上がるのは、次数が $${k}\\mathbb Z = (p_${k})_*\\pi_1(S^1)$ に入るループだけです。`}`]],
      };
    },
  ];

  /* ---------------- fg-torus-eight ---------------- */
  const set3 = (sp, w, extra = {}) => (W3.includes(w) ? { set: { space: sp, w: W3.indexOf(w), ...extra } } : {});
  const lattice = (w, s, tau) => {
    const l = w.length, k = Math.min(l - 1, Math.floor(tau * l)), fr = tau * l - k; let u = 0, v = 0;
    for (let i = 0; i <= k; i++) { const c = w[i], f = i < k ? 1 : fr; if (c === 'a') u += f; else if (c === 'A') u -= f; else if (c === 'b') v += f; else v -= f; }
    const [p, q] = abel(w); return [(1 - s) * u + s * p * tau, (1 - s) * v + s * q * tau];
  };
  Q['fg-torus-eight'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.chance(0.4) ? r.pick(W3) : randReduced(r, r.int(3, 6)), [p, q] = abel(w);
        return {
          q: [`On the torus, $a$ is the circle around the hole and $b$ the circle through it, both through the base point. Which element $(p, q)$ of $\\pi_1(T^2) = \\mathbb Z^2$ is the loop $${wl(w)}$?`, `トーラスで、$a$ は穴のまわりの円、$b$ は穴を通る円で、どちらも基点を通ります。ループ $${wl(w)}$ は $\\pi_1(T^2) = \\mathbb Z^2$ のどの元 $(p, q)$ ですか。`],
          a: { type: 'tuple', v: [p, q], labels: ['$p$', '$q$'] },
          hint: ['Lift to $\\mathbb R^2$: each $a^{\\pm1}$ steps one unit left or right, each $b^{\\pm1}$ one unit up or down.', '$\\mathbb R^2$ へ持ち上げます。$a^{\\pm1}$ ごとに左右へ、$b^{\\pm1}$ ごとに上下へ 1 歩進みます。'],
          sol: [[`The lift from the origin ends at the exponent sums, $(${p}, ${q})$.`, `原点からの持ち上げは指数の和 $(${p}, ${q})$ で終わります。`], [`Since $a$ and $b$ commute in $\\pi_1(T^2)$, the order of the letters is irrelevant: only these two sums survive.`, `$\\pi_1(T^2)$ では $a$ と $b$ が可換なので、文字の順序は関係なく、この 2 つの和だけが残ります。`]],
          ...set3(0, w),
        };
      }
      if (form === 1) {
        let w; do { w = r.chance(0.4) ? r.pick(W3) : (() => { const u = randReduced(r, r.int(2, 4)), x = r.pick(['a', 'A', 'b', 'B']), c = r.int(0, u.length); return u.slice(0, c) + x + inv(x) + u.slice(c); })(); } while (!w.length);
        const red = reduce(w);
        return {
          q: [`On the figure-eight, with circles $a$ and $b$, the loop $${wl(w)}$ is lifted to the universal cover, the 4-valent tree, starting at a vertex $v_0$. How many edges from $v_0$ is the vertex where the lift ends?`, `円 $a$、$b$ からなる 8 の字で、ループ $${wl(w)}$ を普遍被覆である 4 価の木へ、頂点 $v_0$ から出発して持ち上げます。持ち上げが終わる頂点は $v_0$ から何本の辺だけ離れていますか。`],
          a: { type: 'int', v: red.length },
          hint: ['A letter followed by its inverse walks out along an edge and straight back.', '文字の直後にその逆元が来ると、辺に沿って出ていってそのまま戻ります。'],
          sol: [[`Cancelling the backtracks reduces $${wl(w)}$ to $${wt(red)}$.`, `後戻りを消すと $${wl(w)}$ は $${wt(red)}$ に簡約されます。`], [`In a tree the only path between two vertices without backtracking is the shortest one, so the endpoint is ${red.length} edge${red.length === 1 ? '' : 's'} away${red.length ? '' : ': the lift is closed and the loop is trivial'}.`, `木では、後戻りのない道は 2 頂点を結ぶ最短の道だけなので、終点は ${red.length} 本の辺だけ離れています${red.length ? '' : '。持ち上げは閉じていて、ループは自明です'}。`]],
          ...set3(1, w),
        };
      }
      const pairs = [['ab', 'ba', 0], ['a', 'baB', 0], ['abAB', '', 0], ['abBA', '', 2], ['aBbA', '', 2], ['aab', 'aba', 0], ['bA', 'Ab', 0], ['aA', 'bB', 2]];
      const [u, v, ans] = r.pick(pairs);
      const opts = [['On the torus only', 'トーラスだけ'], ['On the figure-eight only', '8 の字だけ'], ['On both', '両方'], ['On neither', 'どちらでもない']];
      return {
        q: [`Do the loops $${wl(u)}$ and $${wl(v)}$ represent the same element of the fundamental group of the torus, of the figure-eight, of both, or of neither?`, `ループ $${wl(u)}$ と $${wl(v)}$ は、トーラス、8 の字、両方、どちらでもない、のうちどの基本群で同じ元を表しますか。`],
        a: { type: 'choice', opts, v: ans, fixed: true },
        hint: ['Torus: compare exponent sums. Figure-eight: compare reduced words.', 'トーラスでは指数の和を、8 の字では簡約語を比べます。'],
        sol: [[`Both have exponent sums $(${abel(u).join(', ')})$ and $(${abel(v).join(', ')})$, equal, so they agree in $\\mathbb Z^2 = \\pi_1(T^2)$.`, `指数の和はそれぞれ $(${abel(u).join(', ')})$ と $(${abel(v).join(', ')})$ で等しいので、$\\mathbb Z^2 = \\pi_1(T^2)$ で一致します。`], [`Their reduced words are $${wt(reduce(u))}$ and $${wt(reduce(v))}$, ${reduce(u) === reduce(v) ? 'equal, so they also agree in the free group $F(a,b)$ of the figure-eight' : 'different, so they are different elements of the free group $F(a,b)$ of the figure-eight'}.`, `簡約語は $${wt(reduce(u))}$ と $${wt(reduce(v))}$ で、${reduce(u) === reduce(v) ? '等しいので、8 の字の自由群 $F(a,b)$ でも一致します' : '異なるので、8 の字の自由群 $F(a,b)$ では別の元です'}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const wi = r.int(0, W3.length - 1), w = W3[wi], s = r.pick([0.25, 0.5, 0.75]), tau = r.pick([0.25, 0.5, 0.75]), [u, v] = lattice(w, s, tau), [p, q] = abel(w), [u0, v0] = lattice(w, 0, tau);
        return {
          q: [`On the torus, the loop $${wl(w)}$ lifts to a lattice path $L(\\tau)$ in $\\mathbb R^2$, one unit per letter, with $\\tau$ running from $0$ to $1$ at constant speed. The homotopy $H_s(\\tau) = (1-s)L(\\tau) + s\\,\\tau(p, q)$ slides it onto the straight segment to $(p, q) = (${p}, ${q})$. Where is $H_{${s}}(${tau})$?`, `トーラスで、ループ $${wl(w)}$ は $\\mathbb R^2$ の格子の道 $L(\\tau)$ に持ち上がります。1 文字につき 1 単位進み、$\\tau$ は $0$ から $1$ まで一定の速さで動きます。ホモトピー $H_s(\\tau) = (1-s)L(\\tau) + s\\,\\tau(p, q)$ はこれを $(p, q) = (${p}, ${q})$ への線分に滑らせます。$H_{${s}}(${tau})$ はどこですか。`],
          a: { type: 'tuple', v: [u, v], labels: ['$u$', '$v$'], tol: 0.001 },
          hint: [`With ${w.length} letters, $\\tau = ${tau}$ is $${w.length * tau}$ letters along the path.`, `${w.length} 文字なので、$\\tau = ${tau}$ は道に沿って $${w.length * tau}$ 文字分進んだ所です。`],
          sol: [[`Following the letters for $${w.length * tau}$ steps gives $L(${tau}) = (${num(u0)}, ${num(v0)})$, and $\\tau(p, q) = (${num(tau * p)}, ${num(tau * q)})$.`, `文字に従って $${w.length * tau}$ 歩進むと $L(${tau}) = (${num(u0)}, ${num(v0)})$、また $\\tau(p, q) = (${num(tau * p)}, ${num(tau * q)})$ です。`], [`So $H_{${s}}(${tau}) = ${1 - s}\\,(${num(u0)}, ${num(v0)}) + ${s}\\,(${num(tau * p)}, ${num(tau * q)}) = (${num(u, 4)}, ${num(v, 4)})$. Every stage starts at the origin and ends at $(${p}, ${q})$, so pushed down to the torus it is a homotopy of loops.`, `したがって $H_{${s}}(${tau}) = ${1 - s}\\,(${num(u0)}, ${num(v0)}) + ${s}\\,(${num(tau * p)}, ${num(tau * q)}) = (${num(u, 4)}, ${num(v, 4)})$ です。どの段階も原点から出て $(${p}, ${q})$ で終わるので、トーラスへ押し下げるとループのホモトピーになります。`]],
          set: { space: 0, w: wi, s, t: tau },
        };
      }
      if (form === 1) {
        const n = r.int(2, 6), ball = r.chance(0.5), v = ball ? 2 * 3 ** n - 1 : 4 * 3 ** (n - 1);
        return {
          q: ball ? [`In the 4-valent tree that is the universal cover of the figure-eight, how many vertices are within distance ${n} of a given vertex (the vertex itself included)? Compare the $(2\\cdot${n}+1)^2$ lattice points of the torus's cover in a square of the same radius.`, `8 の字の普遍被覆である 4 価の木で、ある頂点から距離 ${n} 以内にある頂点（その頂点自身を含む）はいくつありますか。トーラスの被覆で同じ半径の正方形に入る格子点 $(2\\cdot${n}+1)^2$ 個と比べてください。`] : [`In the 4-valent tree that is the universal cover of the figure-eight, how many vertices are at distance exactly ${n} from a given vertex?`, `8 の字の普遍被覆である 4 価の木で、ある頂点からちょうど距離 ${n} にある頂点はいくつありますか。`],
          a: { type: 'int', v },
          hint: ['Going outward, the first step has 4 choices and every later step 3, since going back is not allowed.', '外へ向かうとき、最初の一歩は 4 通り、そのあとは戻れないので各 3 通りです。'],
          sol: [[`There are $4\\cdot3^{k-1}$ vertices at distance $k \\ge 1$, one for each reduced word of length $k$.`, `距離 $k \\ge 1$ の頂点は $4\\cdot3^{k-1}$ 個で、長さ $k$ の簡約語と一つずつ対応します。`], ball ? [`In total $1 + 4\\cdot\\frac{3^{${n}}-1}{2} = ${v}$, against $${(2 * n + 1) ** 2}$ lattice points: the free group grows exponentially, $\\mathbb Z^2$ only quadratically.`, `合計で $1 + 4\\cdot\\frac{3^{${n}}-1}{2} = ${v}$ 個です。格子点は $${(2 * n + 1) ** 2}$ 個で、自由群は指数関数的に、$\\mathbb Z^2$ は 2 次でしか増えません。`] : [`For $k = ${n}$ that is $4\\cdot3^{${n - 1}} = ${v}$.`, `$k = ${n}$ では $4\\cdot3^{${n - 1}} = ${v}$ です。`]],
        };
      }
      let u = randReduced(r, 3); const same = r.chance(0.5); let v;
      if (same) { const x = r.pick(['a', 'A', 'b', 'B']), c = r.int(0, 3); v = u.slice(0, c) + x + inv(x) + u.slice(c); }
      else { let tries = 0; do { u = randReduced(r, 3); v = u[1] + u[0] + u[2]; } while ((reduce(v) === reduce(u) || reduce(v).length !== 3) && tries++ < 50); if (reduce(v) === reduce(u)) v = u + 'aA'; }
      const eq = reduce(u) === reduce(v);
      return {
        q: [`On the figure-eight, are the loops $${wl(u)}$ and $${wl(v)}$ homotopic (as loops at the base point)?`, `8 の字で、ループ $${wl(u)}$ と $${wl(v)}$ は（基点をもつループとして）ホモトピックですか。`],
        a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: eq ? 0 : 1, fixed: true },
        hint: ['$\\pi_1$ of the figure-eight is free: two loops are homotopic exactly when their reduced words agree.', '8 の字の $\\pi_1$ は自由群です。二つのループがホモトピックなのは、簡約語が一致するときちょうどです。'],
        sol: [[`The reduced words are $${wt(reduce(u))}$ and $${wt(reduce(v))}$.`, `簡約語は $${wt(reduce(u))}$ と $${wt(reduce(v))}$ です。`], [eq ? 'They agree: the extra pair is a detour out along a circle and back, which retracts.' : `They differ, so the lifts to the tree end at different vertices and no homotopy exists, even though on the torus both are $(${abel(u).join(', ')})$${abel(u).join() === abel(v).join() ? ' and therefore equal there' : ''}.`, eq ? '一致します。余分な組は円に沿って出ていって戻る寄り道で、引き戻せます。' : `異なるので、木への持ち上げは別の頂点で終わり、ホモトピーは存在しません。トーラスではそれぞれ $(${abel(u).join(', ')})$、$(${abel(v).join(', ')})$ です${abel(u).join() === abel(v).join() ? 'から、そこでは等しくなります' : ''}。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let p, q; do { p = r.int(-6, 6); q = r.int(-6, 6); } while ((p === 0 && q === 0) || gcd(p, q) === 1 && r.chance(0.5));
        const d = gcd(p, q);
        return {
          q: [`On the torus $\\mathbb R^2/\\mathbb Z^2$, the straight loop $t \\mapsto (${lt(p)}, ${lt(q)})$, $0 \\le t \\le 1$, represents $(${p}, ${q})$. It runs $d$ times around one simple closed curve. What is $d$?`, `トーラス $\\mathbb R^2/\\mathbb Z^2$ で、まっすぐなループ $t \\mapsto (${lt(p)}, ${lt(q)})$（$0 \\le t \\le 1$）は $(${p}, ${q})$ を表します。このループはある単純閉曲線を $d$ 回まわります。$d$ はいくつですか。`],
          a: { type: 'int', v: d },
          hint: ['The loop first returns to its starting point when $t(p, q)$ first lies in $\\mathbb Z^2$.', 'ループが初めて出発点に戻るのは、$t(p, q)$ が初めて $\\mathbb Z^2$ に入るときです。'],
          sol: [[`$t(${p}, ${q}) \\in \\mathbb Z^2$ first happens at $t = 1/\\gcd(${Math.abs(p)}, ${Math.abs(q)}) = 1/${d}$.`, `$t(${p}, ${q}) \\in \\mathbb Z^2$ が初めて成り立つのは $t = 1/\\gcd(${Math.abs(p)}, ${Math.abs(q)}) = 1/${d}$ のときです。`], [`So the loop traces the simple curve of class $(${p / d}, ${q / d})$ exactly $d = ${d}$ time${d > 1 ? 's' : ''}. A class $(p, q)$ contains a simple closed curve only when $\\gcd(p, q) = 1$.`, `したがってループは類 $(${p / d}, ${q / d})$ の単純閉曲線をちょうど $d = ${d}$ 回なぞります。類 $(p, q)$ が単純閉曲線を含むのは $\\gcd(p, q) = 1$ のときだけです。`]],
        };
      }
      if (form === 1) {
        const ball = r.chance(0.5);
        return {
          q: ball ? ['In the 4-valent tree covering the figure-eight, give the number of vertices within distance $n$ of a vertex, as a function of $n \\ge 0$.', '8 の字を覆う 4 価の木で、ある頂点から距離 $n$ 以内にある頂点の数を、$n \\ge 0$ の式で答えてください。'] : ['Give the number of reduced words of length exactly $n \\ge 1$ in $F(a, b)$, that is, of loops on the figure-eight with a shortest representative of $n$ letters, as a function of $n$.', '$F(a, b)$ の長さがちょうど $n \\ge 1$ の簡約語の数、つまり最短の表し方が $n$ 文字になる 8 の字のループの数を、$n$ の式で答えてください。'],
          a: { type: 'expr', v: ball ? '2*3^n-1' : '4*3^(n-1)', vars: ['n'], dom: { n: [1, 5] }, lhs: ball ? ['$B(n) =$', '$B(n) =$'] : ['$N(n) =$', '$N(n) =$'] },
          hint: ['Four choices for the first letter, three for each later one.', '最初の文字は 4 通り、そのあとの文字は各 3 通りです。'],
          sol: ball ? [['Distance $k \\ge 1$ holds $4\\cdot3^{k-1}$ vertices, so $B(n) = 1 + 4(1 + 3 + \\dots + 3^{n-1}) = 1 + 2(3^n - 1)$.', '距離 $k \\ge 1$ には $4\\cdot3^{k-1}$ 個の頂点があるので、$B(n) = 1 + 4(1 + 3 + \\dots + 3^{n-1}) = 1 + 2(3^n - 1)$ です。'], ['$B(n) = 2\\cdot3^n - 1$. Exponential growth of balls is a homotopy invariant of the space: no amount of deformation makes the figure-eight look like the torus, whose balls grow like $n^2$.', '$B(n) = 2\\cdot3^n - 1$ です。球が指数関数的に増えることは空間のホモトピー不変量で、どう変形しても 8 の字は、球が $n^2$ のように増えるトーラスのようにはなりません。']]
            : [['The first letter can be any of $a, a^{-1}, b, b^{-1}$; each later letter can be anything but the inverse of the one before.', '最初の文字は $a, a^{-1}, b, b^{-1}$ のどれでもよく、そのあとの文字は直前の文字の逆元以外ならどれでもかまいません。'], ['$N(n) = 4\\cdot3^{n-1}$: each reduced word is one homotopy class, and one vertex of the tree.', '$N(n) = 4\\cdot3^{n-1}$ です。各簡約語が一つのホモトピー類であり、木の一つの頂点です。']],
        };
      }
      let g, h; do { g = randReduced(r, 1 + r.int(0, 1)); h = randReduced(r, 1); } while (!reduce(g + h + invWord(g) + invWord(h)).length);
      const com = reduce(g + h + invWord(g) + invWord(h)), x = r.pick(['a', 'b']), y = x === 'a' ? 'b' : 'a';
      const opts = [[`$${wt(com)}$`, `$${wt(com)}$`], [`$${wl(x + y + inv(y) + inv(x))}$`, `$${wl(x + y + inv(y) + inv(x))}$`], [`$${wt(x + y)}$`, `$${wt(x + y)}$`], [`$${wt(x + x + inv(y))}$`, `$${wt(x + x + inv(y))}$`]];
      return {
        q: ['Which loop is trivial on the torus but not on the figure-eight?', 'トーラスでは自明だが、8 の字では自明でないループはどれですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Trivial on the torus means exponent sums $(0, 0)$; trivial on the figure-eight means the reduced word is empty.', 'トーラスで自明とは指数の和が $(0, 0)$ であること、8 の字で自明とは簡約語が空であることです。'],
        sol: [[`$${wt(com)}$ has exponent sums $(0, 0)$ but is reduced and not empty; $${wl(x + y + inv(y) + inv(x))}$ is trivial on both, and the other two have non-zero exponent sums.`, `$${wt(com)}$ は指数の和が $(0, 0)$ ですが、簡約されていて空ではありません。$${wl(x + y + inv(y) + inv(x))}$ はどちらでも自明で、残りの二つは指数の和が 0 ではありません。`], ['The answer is a commutator: the torus is the figure-eight with a disc glued along $aba^{-1}b^{-1}$, and that disc is what kills the commutators.', '答えは交換子です。トーラスは 8 の字に $aba^{-1}b^{-1}$ に沿って円板を貼ったもので、その円板が交換子を消すのです。']],
        ...(W3.includes(com) ? { set: { space: 1, w: W3.indexOf(com) } } : {}),
      };
    },
  ];
})();
