'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => (a / gcd(a, b)) * b;

  /* permutations of places 1..m written as arrays; words are read left to right */
  const cyc = (p) => { const seen = new Set(), out = []; p.forEach((_, i) => { if (seen.has(i)) return; const c = []; let j = i; while (!seen.has(j)) { seen.add(j); c.push(j); j = p[j]; } if (c.length > 1) out.push(c); }); return out; };
  const tex = (cs) => (cs.length ? cs.map((c) => `(${c.map((x) => x + 1).join('\\ ')})`).join('') : '1');
  const then = (a, b) => a.map((x) => b[x]), inv = (a) => { const o = []; a.forEach((x, i) => { o[x] = i; }); return o; };
  const fromCycle = (c, m) => { const p = Array.from({ length: m }, (_, i) => i); c.forEach((x, i) => { p[x] = c[(i + 1) % c.length]; }); return p; };
  const YN = [['Yes', 'できます'], ['No', 'できません']];

  Q['tc-moves'] = [
    (r) => {
      if (r.chance(0.5)) {
        const w = r.pick([['R', 4, 0], ["R U R' U'", 6, 2], ['R2 U2', 6, 3], ['R U', 105, 1]]), k = r.int(w[1] + 1, Math.min(1200, w[1] * 12)), v = k % w[1];
        return {
          q: [`The word ${w[0]} has order $${w[1]}$. Repeating it $${k}$ times has the same effect as repeating it how many times, with an answer from $0$ to $${w[1] - 1}$?`, `語 ${w[0]} の位数は $${w[1]}$ です。$${k}$ 回繰り返すことは、$0$ から $${w[1] - 1}$ までの何回と同じ効果をもちますか？`],
          a: { type: 'int', v },
          sol: [[`Every $${w[1]}$ repetitions do nothing, so only the remainder matters.`, `$${w[1]}$ 回ごとに何もしないのと同じなので、余りだけが効きます。`], [`$${k} = ${Math.floor(k / w[1])}\\cdot${w[1]} + ${v}$, so the answer is $${v}$.`, `$${k} = ${Math.floor(k / w[1])}\\cdot${w[1]} + ${v}$ なので、答えは $${v}$ です。`]],
          set: { word: w[2], k },
        };
      }
      const l = r.int(2, 7), corner = r.chance(0.5), tw = r.chance(0.6), v = l * (tw ? (corner ? 3 : 2) : 1);
      return {
        q: [`A word moves $${l}$ ${corner ? 'corners' : 'edges'} in one cycle, and after $${l}$ repetitions they are back in place ${tw ? (corner ? 'but twisted by a third of a turn' : 'but flipped') : 'and facing the right way'}. After how many repetitions are they fully restored for the first time?`, `ある語は${corner ? '頂点' : '辺'} $${l}$ 個を 1 つの巡回で動かし、$${l}$ 回繰り返すと元の場所に${tw ? (corner ? '3 分の 1 ねじれて' : '裏返って') : '正しい向きで'}戻ります。初めて完全に元どおりになるのは何回目ですか？`],
        a: { type: 'int', v },
        hint: ['A third of a turn must happen three times, and a flip twice, before it cancels.', '3 分の 1 回転は 3 回、反転は 2 回で打ち消されます。'],
        sol: [[tw ? `Each pass round the cycle adds the same ${corner ? 'twist, so three passes' : 'flip, so two passes'} are needed: $${l}\\cdot${corner ? 3 : 2} = ${v}$.` : `The pieces are already right after one pass: $${l}$.`, tw ? `巡回を 1 周するたびに同じ${corner ? 'ねじれが加わるので 3 周' : '反転が加わるので 2 周'}必要です。$${l}\\cdot${corner ? 3 : 2} = ${v}$ です。` : `1 周で正しく戻るので $${l}$ 回です。`], ['That number is the period of the clock for this cycle.', 'この数が、この巡回の時計の周期です。']],
      };
    },
    (r) => {
      if (r.chance(0.6)) {
        const a = r.int(2, 6), ta = r.chance(0.5), b = r.int(2, 9), fb = r.chance(0.4), pa = a * (ta ? 3 : 1), pb = b * (fb ? 2 : 1), v = lcm(pa, pb);
        return {
          q: [`A word has one cycle of $${a}$ corners that return ${ta ? 'twisted' : 'untwisted'} and one cycle of $${b}$ edges that return ${fb ? 'flipped' : 'unflipped'}. What is its order?`, `ある語は、${ta ? 'ねじれて' : 'ねじれずに'}戻る頂点 $${a}$ 個の巡回と、${fb ? '反転して' : '反転せずに'}戻る辺 $${b}$ 個の巡回をもちます。位数はいくつですか？`],
          a: { type: 'int', v },
          hint: ['Find the period of each cycle, then their least common multiple.', 'それぞれの巡回の周期を求め、最小公倍数をとります。'],
          sol: [[`Corner period: $${a}${ta ? '\\cdot3' : ''} = ${pa}$. Edge period: $${b}${fb ? '\\cdot2' : ''} = ${pb}$.`, `頂点の周期は $${a}${ta ? '\\cdot3' : ''} = ${pa}$、辺の周期は $${b}${fb ? '\\cdot2' : ''} = ${pb}$ です。`], [`The clocks agree first at $\\mathrm{lcm}(${pa},${pb}) = ${v}$.`, `時計が初めてそろうのは $\\mathrm{lcm}(${pa},${pb}) = ${v}$ 回目です。`]],
        };
      }
      const m = 7, p = fromCycle(r.sample([0, 1, 2, 3, 4, 5, 6], r.int(3, 4)), m), q = fromCycle(r.sample([0, 1, 2, 3, 4, 5, 6], r.int(2, 4)), m), c = then(p, q), cs = cyc(c), v = cs.reduce((x, y) => lcm(x, y.length), 1);
      return {
        q: [`Two moves permute seven places by $a = ${tex(cyc(p))}$ and $b = ${tex(cyc(q))}$. Do $a$ first and then $b$. What is the order of the combined move?`, `2 つの操作が 7 つの場所を $a = ${tex(cyc(p))}$、$b = ${tex(cyc(q))}$ のように入れ替えます。先に $a$、次に $b$ を行います。合わせた操作の位数はいくつですか？`],
        a: { type: 'int', v },
        hint: ['Follow each place through $a$ and then through $b$ to get the cycles of the product.', 'それぞれの場所を $a$、$b$ の順に追って、積の巡回を求めます。'],
        sol: [[`Following each place gives $${tex(cs)}$.`, `それぞれの場所を追うと $${tex(cs)}$ になります。`], [`The cycle lengths are $${cs.length ? cs.map((x) => x.length).join(',\\ ') : 1}$, so the order is $${v}$.`, `巡回の長さは $${cs.length ? cs.map((x) => x.length).join(',\\ ') : 1}$ なので、位数は $${v}$ です。`]],
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const opt = [[1, 7, 5, 'all the edges are home', '辺がすべて元に戻る'], [1, 15, 7, 'all the corners are home and untwisted', '頂点がすべてねじれなく元に戻る']], [, per, , en, ja] = r.pick(opt), v = 105 / per - 1;
        return {
          q: [`The word R U has order $105$. Its edges form one 7-cycle, and its corners have periods $15$ and $3$. In repetitions $1$ to $104$, how many times does it happen that ${en}?`, `語 R U の位数は $105$ です。辺は長さ 7 の巡回が 1 つ、頂点の周期は $15$ と $3$ です。$1$ 回目から $104$ 回目までに、${ja}のは何回ありますか？`],
          a: { type: 'int', v },
          hint: ['Count the multiples of the relevant period.', '該当する周期の倍数を数えます。'],
          sol: [[`It happens at the multiples of $${per}$${per === 15 ? ' (which are also multiples of $3$)' : ''}.`, `それが起こるのは $${per}$ の倍数の回です${per === 15 ? '（$3$ の倍数でもあります）' : ''}。`], [`Below $105$ there are $105/${per} - 1 = ${v}$ of them. At none of these is the whole cube solved.`, `$105$ 未満では $105/${per} - 1 = ${v}$ 回です。どの回でも立方体全体は完成していません。`]],
          set: { word: 1, k: per },
        };
      }
      if (f === 1) {
        const v = [r.chance(0.25) ? 77 : 0];
        if (v[0] === 77) return {
          q: ['Is there a word of order $11$ in the cube group?', '立方体の群に位数 $11$ の語はありますか？'], a: { type: 'choice', fixed: true, opts: [['Yes, an 11-cycle of edges', 'あります。辺の長さ 11 の巡回です'], ['No, because there are only 8 corners', 'ありません。頂点が 8 個しかないからです'], ['No, because 11 does not divide the order of the group', 'ありません。11 が群の位数を割り切らないからです']], v: 0 },
          sol: [['There are twelve edges, so a cycle of eleven of them fits.', '辺は 12 個あるので、そのうち 11 個の巡回が作れます。'], ['An 11-cycle is an even permutation and needs no flips, so it lies in the solvable room. Since $11$ divides $12!$, Cauchy\'s theorem agrees.', '長さ 11 の巡回は偶置換で反転もいらないので、解ける部屋の中にあります。$11$ は $12!$ を割り切るので、コーシーの定理とも合います。']],
        };
        const pa = r.pick([3, 4, 6, 9, 12, 15]), b0 = r.pick([5, 7, 8, 10, 14, 4, 9]), N = lcm(pa, b0); let b = 1; while (lcm(pa, b) !== N) b++;
        return {
          q: [`A word has one corner cycle, of period $${pa}$, and one edge cycle, and its order is $${N}$. What is the smallest period the edge cycle can have?`, `ある語は周期 $${pa}$ の頂点の巡回 1 つと辺の巡回 1 つからなり、位数は $${N}$ です。辺の巡回の周期として考えられる最小の値はいくつですか？`],
          a: { type: 'int', v: b },
          hint: ['The edge clock must supply every prime power of the order that the corner clock lacks.', '位数に含まれる素数のべきのうち、頂点の時計に足りないものを辺の時計が補います。'],
          sol: [[`We need $\\mathrm{lcm}(${pa}, x) = ${N}$ with $x$ as small as possible.`, `$\\mathrm{lcm}(${pa}, x) = ${N}$ となる最小の $x$ を求めます。`], [`Only the prime powers of $${N}$ that do not divide $${pa}$ are needed, which gives $x = ${b}$.`, `$${N}$ に含まれる素数のべきのうち $${pa}$ を割り切らないものだけが必要なので、$x = ${b}$ です。`]],
        };
      }
      const t = r.int(3, 9), W = 43252003274489856000 / (t * 1e9) / 31557600;
      return {
        q: [`A machine visits $${t}$ billion new positions every second. How many years would it need to visit all $4.3252\\times10^{19}$ positions? Give three significant figures.`, `ある機械が毎秒 $${t * 10}$ 億個の新しい配置を訪れます。$4.3252\\times10^{19}$ 個すべてを訪れるには何年かかりますか（有効数字 3 桁）。`],
        a: { type: 'num', v: W, rel: 0.01, unit: ['years', '年'] },
        hint: ['A year has about $3.156\\times10^7$ seconds.', '1 年は約 $3.156\\times10^7$ 秒です。'],
        sol: [[`$4.3252\\times10^{19}/(${t}\\times10^9) = ${sig(4.3252003e19 / (t * 1e9), 4)}$ s.`, `$4.3252\\times10^{19}/(${t}\\times10^9) = ${sig(4.3252003e19 / (t * 1e9), 4)}$ 秒です。`], [`Divided by $3.156\\times10^7$ that is about $${sig(W, 3)}$ years. Repeating one word would never do it: no word has an order above $1260$.`, `$3.156\\times10^7$ で割ると約 $${sig(W, 3)}$ 年です。1 つの語の繰り返しでは決して足りません。位数が $1260$ を超える語はないからです。`]],
      };
    },
  ];

  Q['tc-invariants'] = [
    (r) => {
      if (r.chance(0.5)) {
        const t = Array.from({ length: 7 }, () => r.int(0, 2)), s = t.reduce((a, b) => a + b, 0), v = (3 - (s % 3)) % 3;
        return {
          q: [`On a solvable cube seven corners have twists $${t.join(',\\ ')}$. What is the twist of the eighth, $0$, $1$ or $2$?`, `解ける立方体で、7 つの頂点のねじれは $${t.join(',\\ ')}$ です。8 つ目のねじれは $0$、$1$、$2$ のどれですか？`],
          a: { type: 'int', v }, hint: ['All eight must add up to a multiple of $3$.', '8 つの和は $3$ の倍数でなければなりません。'],
          sol: [[`The seven add up to $${s}$, which leaves $${s % 3}$ on division by $3$.`, `7 つの和は $${s}$ で、$3$ で割った余りは $${s % 3}$ です。`], [`The eighth must be $${v}$. The last corner is never free: that is where one factor $3$ in the twelve comes from.`, `8 つ目は $${v}$ です。最後の頂点は自由に決められません。12 のうちの因子 $3$ はここから来ます。`]],
        };
      }
      const e = r.int(1, 7), v = e % 2 ? 1 : 0;
      return {
        q: [`Exactly $${e}$ edge${e > 1 ? 's are' : ' is'} flipped on an otherwise solved cube. Can it be solved by turning layers?`, `ほかは完成している立方体で、ちょうど $${e}$ 個の辺が反転しています。層を回すだけで完成形に戻せますか？`],
        a: { type: 'choice', fixed: true, opts: YN, v }, sol: [[`The flip sum is $${e}$, which is ${v ? 'odd' : 'even'}. Turns keep it even on a solvable cube.`, `反転の和は $${e}$ で${v ? '奇数' : '偶数'}です。解ける立方体では、回しても和は偶数のままです。`], [v ? 'So the cube is in another room.' : 'The other two quantities are zero as well, so some sequence of turns does it.', v ? 'したがって別の部屋にあります。' : 'ほかの 2 つの量も 0 なので、直す手順があります。']], ...(e === 1 ? { set: { s: 100, tw: 0, fl: 1, sw: 0 } } : {}),
      };
    },
    (r) => {
      if (r.chance(0.5)) {
        const tw = r.int(0, 2), fl = r.int(0, 1), sw = r.int(0, 1), v = tw || fl || sw ? 1 : 0;
        return {
          q: [`Starting from a solved cube you twist one corner by $${tw}$ thirds, flip $${fl}$ edges and swap $${sw}$ pairs of edges by hand. Can turning solve it?`, `完成した立方体に、手で頂点 1 つを 3 分の 1 の $${tw}$ 倍ねじり、辺を $${fl}$ 個反転させ、辺の組を $${sw}$ 組入れ替えます。回すだけで完成形に戻せますか？`],
          a: { type: 'choice', fixed: true, opts: YN, v }, hint: ['Check three quantities: twist sum mod 3, flip sum mod 2, parity.', '3 つの量を調べます。ねじれの和 mod 3、反転の和 mod 2、偶奇です。'],
          sol: [[`Twist sum $${tw}$, flip sum $${fl}$, and the permutation is ${sw ? 'odd' : 'even'}.`, `ねじれの和は $${tw}$、反転の和は $${fl}$、置換は${sw ? '奇' : '偶'}です。`], [v ? 'At least one is not zero, and no turn can change it. An error of one kind cannot make up for another.' : 'All are zero: nothing was changed.', v ? '少なくとも 1 つが 0 でなく、回しても変えられません。1 種類のずれを別の種類で埋め合わせることもできません。' : 'すべて 0 で、何も変わっていません。']], set: { s: 100, tw, fl, sw },
        };
      }
      const k = r.int(5, 24), o = k % 2;
      return {
        q: [`Starting from solved, a player makes $${k}$ quarter turns. Is the permutation of the corners even or odd?`, `完成形から 4 分の 1 回転を $${k}$ 回行います。頂点の置換は偶ですか、奇ですか？`],
        a: { type: 'choice', fixed: true, opts: [['Even', '偶'], ['Odd', '奇'], ['It depends on the turns', '回し方による']], v: o },
        sol: [['Each quarter turn is a 4-cycle of corners, which is three swaps and so odd.', '4 分の 1 回転は頂点の長さ 4 の巡回で、互換 3 回分なので奇です。'], [`$${k}$ odd permutations make an ${o ? 'odd' : 'even'} one, whichever faces were turned. The edges have the same parity.`, `奇置換を $${k}$ 回重ねると、どの面を回しても${o ? '奇' : '偶'}置換です。辺の偶奇も同じになります。`]],
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const c = r.int(2, 8), v = 3 ** (c - 1);
        return {
          q: [`Everything on a solvable cube is right except the twists of $${c}$ particular corners. In how many ways can those corners be twisted, counting the solved position?`, `解ける立方体で、特定の $${c}$ 個の頂点のねじれ以外はすべて正しい状態です。その頂点のねじれ方は、完成形も含めて何通りありますか？`],
          a: { type: 'int', v }, hint: ['Choose freely until the last corner.', '最後の頂点までは自由に選べます。'],
          sol: [[`The first $${c - 1}$ corners may have any twist, $3^{${c - 1}}$ ways.`, `最初の $${c - 1}$ 個は自由なので $3^{${c - 1}}$ 通りです。`], [`The last is forced by the sum being a multiple of $3$. The answer is $${v}$.`, `最後の 1 つは和が $3$ の倍数という条件で決まります。答えは $${v}$ です。`]],
        };
      }
      if (f === 1) {
        const c = r.int(1, 5), v = 1 - (11 / 12) ** c;
        return {
          q: [`$${c}$ cube${c > 1 ? 's are' : ' is'} taken apart and put together at random. What is the probability that ${c > 1 ? 'at least one of them' : 'it'} can be solved by turning? Give three decimals.`, `$${c}$ 個の立方体を分解してでたらめに組み立てます。${c > 1 ? '少なくとも 1 つが' : 'それが'}回すだけで解ける確率はいくらですか（小数第3位まで）。`],
          a: { type: 'num', v, tol: 0.001 }, sol: [['The twelve rooms are equally large, so each cube is solvable with probability $1/12$.', '12 の部屋は同じ大きさなので、1 つの立方体が解ける確率は $1/12$ です。'], [`$1 - (11/12)^{${c}} = ${n(v)}$.`, `$1 - (11/12)^{${c}} = ${n(v)}$ です。`]],
        };
      }
      if (r.chance(0.4)) return {
        q: ['A $2\\times2\\times2$ puzzle has only the eight corners. Turning can produce every permutation of them, and only the twist sum is conserved. Taken apart and rebuilt at random, with what probability can it be solved? Give three decimals.', '$2\\times2\\times2$ のパズルには 8 個の頂点しかありません。回転で頂点のどの置換も実現でき、保たれるのはねじれの和だけです。分解してでたらめに組み直したとき、解ける確率はいくらですか（小数第3位まで）。'],
        a: { type: 'num', v: 1 / 3, tol: 0.001, show: '\\tfrac13' }, sol: [['There are no edges, so there is no flip sum and no second parity to compare with.', '辺がないので、反転の和も、比べるべきもう 1 つの偶奇もありません。'], ['Only the twist sum modulo $3$ remains, and its three values are equally likely: $1/3$.', '残るのはねじれの和 mod $3$ だけで、3 つの値は同じ確率なので $1/3$ です。']],
      };
      const m = r.int(3, 7); let v = 1; for (let i = 3; i <= m; i++) v *= i;
      return {
        q: [`On a solvable cube everything is right except that $${m}$ particular edges may have changed places among themselves, unflipped. How many arrangements are possible, counting the solved one?`, `解ける立方体で、特定の $${m}$ 個の辺が反転せずに互いに入れ替わっているかもしれず、それ以外はすべて正しい状態です。完成形も含めて、ありうる配置は何通りですか？`],
        a: { type: 'int', v }, hint: ['The corners are all home, so their permutation is even.', '頂点はすべて元の場所にあるので、その置換は偶です。'],
        sol: [['The parities must agree, so the edges too are permuted evenly.', '偶奇は一致しなければならないので、辺の置換も偶です。'], [`Half of the $${m}!$ permutations are even: $${m}!/2 = ${v}$.`, `$${m}!$ 通りの置換の半分が偶なので、$${m}!/2 = ${v}$ 通りです。`]],
      };
    },
  ];

  Q['tc-commutators'] = [
    (r) => {
      if (r.chance(0.5)) {
        const k = r.int(0, 4);
        return {
          q: [`Sequences $X$ and $Y$ share $${k}$ block${k === 1 ? '' : 's'}. At most how many blocks can $XYX^{-1}Y^{-1}$ disturb?`, `手順 $X$ と $Y$ は $${k}$ 個のブロックを共有します。$XYX^{-1}Y^{-1}$ が乱すブロックは高々何個ですか？`],
          a: { type: 'int', v: 3 * k }, sol: [['A block is disturbed only if it is shared or is carried into or out of the overlap by $X$ or by $Y$.', '乱されるのは、共有されたブロックか、$X$ や $Y$ によって重なりに出入りするブロックだけです。'], [`That is at most three blocks for each shared one: $3\\cdot${k} = ${3 * k}$.`, `共有 1 個につき高々 3 個なので、$3\\cdot${k} = ${3 * k}$ です。`]], ...(k === 0 ? { set: { pair: 3, t: 4 } } : k === 1 ? { set: { pair: 1, t: 4 } } : k === 3 ? { set: { pair: 0, t: 4 } } : {}),
        };
      }
      const F = r.pick([['R', 'U'], ['F', 'D'], ['L', 'B'], ['U', 'F']]), o = [`${F[0]} ${F[1]} ${F[0]}' ${F[1]}'`, `${F[1]} ${F[0]} ${F[1]}' ${F[0]}'`, `${F[1]}' ${F[0]}' ${F[1]} ${F[0]}`, `${F[0]}' ${F[1]}' ${F[0]} ${F[1]}`];
      return {
        q: [`Which word undoes the commutator ${o[0]}?`, `交換子 ${o[0]} を元に戻す語はどれですか？`], a: { type: 'choice', opts: [[o[1], o[1]], [o[2], o[2]], [o[3], o[3]], [o[0], o[0]]], v: 0 },
        hint: ['Reverse the order and invert each turn.', '順序を逆にし、それぞれの回転を逆にします。'], sol: [[`Reversing and inverting ${o[0]} gives ${o[1]}.`, `${o[0]} の順序を逆にして各回転を逆にすると ${o[1]} です。`], ['In general $[X,Y]^{-1} = [Y,X]$.', '一般に $[X,Y]^{-1} = [Y,X]$ です。']],
      };
    },
    (r) => {
      const m = 7, s = r.shuffle([0, 1, 2, 3, 4, 5, 6]), sh = r.int(0, 3) ? 1 : 0, a = fromCycle(s.slice(0, 4 - (sh ? 0 : 1)), m), b = fromCycle(s.slice(3, 7), m), c = then(then(then(a, b), inv(a)), inv(b)), start = s[r.int(0, 6)];
      if (sh && r.chance(0.5)) return {
        q: [`On seven places let $X = ${tex(cyc(a))}$ and $Y = ${tex(cyc(b))}$. Doing $X$, $Y$, $X^{-1}$, $Y^{-1}$ in this order, where does the block that starts in place $${start + 1}$ end up?`, `7 つの場所で $X = ${tex(cyc(a))}$、$Y = ${tex(cyc(b))}$ とします。$X$、$Y$、$X^{-1}$、$Y^{-1}$ をこの順に行うと、場所 $${start + 1}$ から出発したブロックはどこに着きますか？`],
        a: { type: 'int', v: c[start] + 1 }, hint: ['Follow it one step at a time; an inverse cycle is read backwards.', '1 つずつ追います。逆の巡回は後ろ向きに読みます。'],
        sol: [[`$${start + 1}\\to${a[start] + 1}\\to${b[a[start]] + 1}\\to${inv(a)[b[a[start]]] + 1}\\to${c[start] + 1}$.`, `$${start + 1}\\to${a[start] + 1}\\to${b[a[start]] + 1}\\to${inv(a)[b[a[start]]] + 1}\\to${c[start] + 1}$ です。`], [`The whole commutator is $${tex(cyc(c))}$, a 3-cycle, because the two cycles share only place $${s[3] + 1}$.`, `交換子全体は長さ 3 の巡回 $${tex(cyc(c))}$ です。2 つの巡回が場所 $${s[3] + 1}$ だけを共有するからです。`]],
      };
      const cs = sh ? cyc(c)[0].length : 0;
      return {
        q: [`On seven places let $X = ${tex(cyc(a))}$ and $Y = ${tex(cyc(b))}$. How many places does $XYX^{-1}Y^{-1}$ move?`, `7 つの場所で $X = ${tex(cyc(a))}$、$Y = ${tex(cyc(b))}$ とします。$XYX^{-1}Y^{-1}$ が動かす場所はいくつですか？`],
        a: { type: 'int', v: cs }, sol: !sh ? [['The two cycles have no place in common.', '2 つの巡回に共通の場所はありません。'], ['So they commute and the commutator moves nothing: $0$.', 'よって可換で、交換子は何も動かしません。答えは $0$ です。']] : [[`The cycles share exactly one place, $${s[3] + 1}$.`, `2 つの巡回が共有する場所は $${s[3] + 1}$ の 1 つだけです。`], [`So the commutator is a 3-cycle: following each place gives $${tex(cyc(c))}$.`, `したがって交換子は長さ 3 の巡回です。それぞれの場所を追うと $${tex(cyc(c))}$ になります。`]], set: { pair: sh ? 1 : 3, t: 4 },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const o = r.pick([[0, 6, 'R', 'U'], [1, 3, "R' D' R", 'U'], [2, 3, "R E R'", 'U']]), k = r.int(7, 60), v = k % o[1];
        return {
          q: [`With $X$ = ${o[2]} and $Y$ = ${o[3]}, the commutator has order $${o[1]}$. How many more times must it be repeated after $${k}$ repetitions to restore the cube? Give the smallest number, from $0$.`, `$X$ = ${o[2]}、$Y$ = ${o[3]} の交換子の位数は $${o[1]}$ です。$${k}$ 回繰り返したあと、元に戻すにはあと最低何回必要ですか（$0$ 以上）。`],
          a: { type: 'int', v: (o[1] - v) % o[1] }, sol: [[`$${k}$ leaves the remainder $${v}$ on division by $${o[1]}$.`, `$${k}$ を $${o[1]}$ で割った余りは $${v}$ です。`], [`So $${(o[1] - v) % o[1]}$ more are needed.${o[1] === 3 ? ' A clean 3-cycle is its own shortest cure: do it twice more, or run it backwards once.' : ''}`, `よってあと $${(o[1] - v) % o[1]}$ 回です。${o[1] === 3 ? '長さ 3 の巡回は、あと 2 回行うか、逆向きに 1 回行えば元に戻ります。' : ''}`]], set: { pair: o[0], t: 4 },
        };
      }
      if (f === 1) return {
        q: ['Only two edges of a cube are in each other\'s places and everything else is right. Can a commutator, or any product of commutators, repair it?', 'ほかはすべて正しく、2 つの辺だけが入れ替わっています。交換子、または交換子をいくつか続けたもので直せますか？'],
        a: { type: 'choice', fixed: true, opts: [['Yes, by a short one', '短いもので直せます'], ['Yes, but only by a long product', '長い積なら直せます'], ['No, never', '決して直せません']], v: 2 },
        sol: [['Every commutator is an even permutation of the edges, since $\\operatorname{sgn}(X)^2\\operatorname{sgn}(Y)^2 = 1$, and so is a product of them.', '$\\operatorname{sgn}(X)^2\\operatorname{sgn}(Y)^2 = 1$ なので、交換子は辺の偶置換であり、その積も偶置換です。'], ['A single swap is odd. In fact no turns at all can do it: the corners would have to be odd too.', '1 回の入れ替えは奇置換です。どんな回転でも直せません。頂点の置換も奇でなければならないからです。']],
      };
      const a = r.int(4, 8), b = r.int(4, 8), k = r.pick([1, 2, 3]);
      return {
        q: [`$X$ moves $${a}$ blocks and $Y$ moves $${b}$, and $${k}$ of these are the same. At least how many of the $${a + b - k}$ blocks that $X$ or $Y$ touches are home again after $XYX^{-1}Y^{-1}$?`, `$X$ は $${a}$ 個、$Y$ は $${b}$ 個のブロックを動かし、そのうち $${k}$ 個は共通です。$X$ か $Y$ が触れる $${a + b - k}$ 個のうち、$XYX^{-1}Y^{-1}$ のあとで少なくとも何個が元に戻っていますか？`],
        a: { type: 'int', v: Math.max(0, a + b - 4 * k) }, hint: ['At most three blocks are disturbed for each shared one.', '共有 1 個につき、乱されるのは高々 3 個です。'],
        sol: [[`At most $3\\cdot${k} = ${3 * k}$ blocks are disturbed.`, `乱されるのは高々 $3\\cdot${k} = ${3 * k}$ 個です。`], [`So at least $${a + b - k} - ${3 * k}${a + b - 4 * k < 0 ? '$, which is negative, so the bound gives only $0' : ` = ${a + b - 4 * k}`}$ are home.`, `よって少なくとも $${a + b - k} - ${3 * k}${a + b - 4 * k < 0 ? '$ 個ですが、負なので、この上限からわかるのは $0' : ` = ${a + b - 4 * k}`}$ 個が元に戻っています。`]],
      };
    },
  ];
})();
