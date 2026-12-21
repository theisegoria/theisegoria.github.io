'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac, mat, gcd } = P.util;
  const pn = (x, d = 4) => (x < 0 ? `(${n(x, d)})` : n(x, d));
  const tw = (x) => Math.round(x * 20);                 // p on the 0.05 grid, as twentieths
  const piA = (p, q) => q / (p + q);

  /* ---------- 1. transition dynamics ---------- */
  Q.transition = [
    (r) => {
      const kind = r.int(0, 2), p = r.step(0.05, 0.9, 0.05), q = r.step(0.05, 0.9, 0.05);
      if (kind === 0) {
        const a = r.pick([0.5, 0.5, 1, 0, 0.3, 0.8]), a1 = a * (1 - p) + (1 - a) * q;
        return {
          q: [`A two-state chain moves $A \\to B$ with probability $p = ${n(p)}$ and $B \\to A$ with $q = ${n(q)}$. It starts with $P(X_0 = A) = ${n(a)}$. Find $P(X_1 = A)$.`, `2状態の連鎖が $A \\to B$ に確率 $p = ${n(p)}$、$B \\to A$ に確率 $q = ${n(q)}$ で移ります。$P(X_0 = A) = ${n(a)}$ から始めるとき、$P(X_1 = A)$ を求めてください。`],
          a: { type: 'num', v: a1 },
          hint: ['Mass in $A$ next step = mass that stays in $A$ plus mass that arrives from $B$.', '次のステップで $A$ にある確率は、$A$ にとどまる分と $B$ から来る分の和です。'],
          sol: [[`$P(X_1 = A) = P(X_0 = A)(1 - p) + P(X_0 = B)\\,q = ${n(a)}\\cdot${n(1 - p)} + ${n(1 - a)}\\cdot${n(q)}$.`, `$P(X_1 = A) = P(X_0 = A)(1 - p) + P(X_0 = B)\\,q = ${n(a)}\\cdot${n(1 - p)} + ${n(1 - a)}\\cdot${n(q)}$ です。`], [`$= ${n(a1, 4)}$: one multiplication of the row vector by $P$.`, `$= ${n(a1, 4)}$ で、行ベクトルに $P$ を1回掛けたものです。`]],
          set: a === 0.5 ? { p, q, steps: 1 } : { p, q },
        };
      }
      if (kind === 1) {
        const which = r.int(0, 1);
        return {
          q: [which ? `For $P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$, what is the probability of going from $A$ to $B$ and straight back to $A$ in two steps?` : `For $P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$, what is the second eigenvalue $\\lambda_2$?`, which ? `$P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$ のとき、2ステップで $A$ から $B$ へ行き、すぐ $A$ に戻る確率はいくつですか。` : `$P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$ の第2固有値 $\\lambda_2$ はいくつですか。`],
          a: { type: 'num', v: which ? p * q : 1 - p - q },
          hint: [which ? 'Multiply the probabilities of the two moves; the chain is memoryless.' : 'One eigenvalue is always 1; the trace is the sum of the eigenvalues.', which ? '2回の移動の確率を掛けます。連鎖には記憶がありません。' : '固有値の1つは常に 1 で、跡は固有値の和です。'],
          sol: which ? [[`$P(A \\to B) = ${n(p)}$, then $P(B \\to A) = ${n(q)}$.`, `$P(A \\to B) = ${n(p)}$、続いて $P(B \\to A) = ${n(q)}$ です。`], [`$${n(p)}\\cdot${n(q)} = ${n(p * q, 4)}$. It is one of the two paths that make up $(P^2)_{AA}$.`, `$${n(p)}\\cdot${n(q)} = ${n(p * q, 4)}$ で、$(P^2)_{AA}$ を作る2つの経路の一方です。`]] : [[`The trace is $${n(1 - p)} + ${n(1 - q)} = ${n(2 - p - q)}$ and one eigenvalue is 1 (rows sum to 1).`, `跡は $${n(1 - p)} + ${n(1 - q)} = ${n(2 - p - q)}$ で、行の和が 1 なので固有値の1つは 1 です。`], [`$\\lambda_2 = ${n(2 - p - q)} - 1 = ${n(1 - p - q)}$; it is the factor by which the distance to equilibrium shrinks each step.`, `$\\lambda_2 = ${n(2 - p - q)} - 1 = ${n(1 - p - q)}$ で、平衡までの距離が毎ステップ縮む倍率です。`]],
          set: { p, q },
        };
      }
      const k = r.int(0, 1), stay = k ? 1 - q : 1 - p;
      return {
        q: [`In the chain with $p = ${n(p)}$ and $q = ${n(q)}$, what is the probability that a walker in ${k ? 'B' : 'A'} is still in ${k ? 'B' : 'A'} after one step?`, `$p = ${n(p)}$、$q = ${n(q)}$ の連鎖で、${k ? 'B' : 'A'} にいる者が1ステップ後も ${k ? 'B' : 'A'} にいる確率はいくつですか。`],
        a: { type: 'num', v: stay },
        hint: ['Each row of the transition matrix sums to 1.', '遷移行列の各行の和は 1 です。'],
        sol: [[`From ${k ? 'B' : 'A'} the only other move has probability $${n(k ? q : p)}$.`, `${k ? 'B' : 'A'} からの別の移動の確率は $${n(k ? q : p)}$ だけです。`], [`So it stays with probability $1 - ${n(k ? q : p)} = ${n(stay)}$: the self-loop in the diagram.`, `したがってとどまる確率は $1 - ${n(k ? q : p)} = ${n(stay)}$ で、図の自己ループにあたります。`]],
        set: { p, q },
      };
    },
    (r) => {
      const kind = r.int(0, 2), p = r.step(0.05, 0.9, 0.05), q = r.step(0.05, 0.9, 0.05), lam = 1 - p - q, pi = piA(p, q);
      if (kind === 0) {
        const v = (1 - p) ** 2 + p * q;
        return {
          q: [`With $p = ${n(p)}$ and $q = ${n(q)}$, find $P(X_2 = A \\mid X_0 = A)$.`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、$P(X_2 = A \\mid X_0 = A)$ を求めてください。`],
          a: { type: 'num', v },
          hint: ['Two routes: stay, stay; or leave and come back.', '経路は2つです。とどまってとどまるか、出て戻るかです。'],
          sol: [[`$A \\to A \\to A$: $(1 - p)^2 = ${n((1 - p) ** 2, 4)}$. $A \\to B \\to A$: $pq = ${n(p * q, 4)}$.`, `$A \\to A \\to A$：$(1 - p)^2 = ${n((1 - p) ** 2, 4)}$、$A \\to B \\to A$：$pq = ${n(p * q, 4)}$ です。`], [`$(P^2)_{AA} = ${n(v, 4)}$: summing over the intermediate state is matrix multiplication.`, `$(P^2)_{AA} = ${n(v, 4)}$ です。中間の状態について和をとることが行列の積です。`]],
          set: { p, q, steps: 2 },
        };
      }
      if (kind === 1) {
        const N = r.int(2, 30), v = pi + (0.5 - pi) * lam ** N;
        return {
          q: [`Start with probability $\\tfrac12$ in each state, $p = ${n(p)}$, $q = ${n(q)}$. Find $P(X_{${N}} = A)$ to four decimals.`, `各状態に $\\tfrac12$ ずつ置いて始め、$p = ${n(p)}$、$q = ${n(q)}$ とします。$P(X_{${N}} = A)$ を小数第4位まで求めてください。`],
          a: { type: 'num', v, tol: 6e-5 },
          hint: ['The distance to $\\pi(A) = q/(p+q)$ is multiplied by $\\lambda_2 = 1 - p - q$ each step.', '$\\pi(A) = q/(p+q)$ までの距離は、毎ステップ $\\lambda_2 = 1 - p - q$ 倍になります。'],
          sol: [[`$\\pi(A) = ${n(q)}/${n(p + q)} = ${n(pi, 5)}$ and $\\lambda_2 = ${n(lam)}$.`, `$\\pi(A) = ${n(q)}/${n(p + q)} = ${n(pi, 5)}$、$\\lambda_2 = ${n(lam)}$ です。`], [`$P(X_{${N}} = A) = \\pi(A) + (\\tfrac12 - \\pi(A))\\lambda_2^{${N}} = ${n(pi, 5)} + (${n(0.5 - pi, 5)})(${n(lam)})^{${N}} = ${n(v, 5)}$.`, `$P(X_{${N}} = A) = \\pi(A) + (\\tfrac12 - \\pi(A))\\lambda_2^{${N}} = ${n(pi, 5)} + (${n(0.5 - pi, 5)})(${n(lam)})^{${N}} = ${n(v, 5)}$ です。`], [Math.abs(lam) ** N < 1e-3 ? 'The start is essentially forgotten.' : 'Some memory of the start remains: the bar has not yet reached the dashed line.', Math.abs(lam) ** N < 1e-3 ? '初期分布はほぼ忘れられています。' : '初期分布の記憶がまだ残っており、棒は点線に届いていません。']],
          set: { p, q, steps: N },
        };
      }
      const P2 = [[(1 - p) ** 2 + p * q, p * (1 - p) + p * (1 - q)], [q * (1 - p) + (1 - q) * q, q * p + (1 - q) ** 2]];
      const row = r.int(0, 1);
      return {
        q: [`Compute row ${row ? 'B' : 'A'} of $P^2$ for $P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$.`, `$P = ${mat([[n(1 - p), n(p)], [n(q), n(1 - q)]], 'bmatrix')}$ について、$P^2$ の ${row ? 'B' : 'A'} 行を求めてください。`],
        a: { type: 'tuple', v: P2[row], labels: [`$(P^2)_{${row ? 'B' : 'A'}A}$`, `$(P^2)_{${row ? 'B' : 'A'}B}$`] },
        hint: ['Entry $(i, j)$ of $P^2$ is row $i$ of $P$ dotted with column $j$.', '$P^2$ の $(i, j)$ 成分は、$P$ の $i$ 行と $j$ 列の内積です。'],
        sol: [[`$(P^2)_{${row ? 'B' : 'A'}A} = ${row ? `${n(q)}\\cdot${n(1 - p)} + ${n(1 - q)}\\cdot${n(q)}` : `${n(1 - p)}^2 + ${n(p)}\\cdot${n(q)}`} = ${n(P2[row][0], 4)}$.`, `$(P^2)_{${row ? 'B' : 'A'}A} = ${row ? `${n(q)}\\cdot${n(1 - p)} + ${n(1 - q)}\\cdot${n(q)}` : `${n(1 - p)}^2 + ${n(p)}\\cdot${n(q)}`} = ${n(P2[row][0], 4)}$ です。`], [`$(P^2)_{${row ? 'B' : 'A'}B} = 1 - ${n(P2[row][0], 4)} = ${n(P2[row][1], 4)}$, since every row of a power of $P$ still sums to 1.`, `$P$ の累乗の各行も和が 1 なので、$(P^2)_{${row ? 'B' : 'A'}B} = 1 - ${n(P2[row][0], 4)} = ${n(P2[row][1], 4)}$ です。`]],
        set: { p, q, steps: 2 },
      };
    },
    (r) => {
      const kind = r.int(0, 2);
      if (kind === 0) {
        let p, q; do { p = r.step(0.05, 0.6, 0.05); q = r.step(0.05, 0.6, 0.05); } while (p + q > 0.9);
        const lam = 1 - p - q, s = tw(p) + tw(q);
        return {
          q: [`With $p = ${n(p)}$ and $q = ${n(q)}$, write $P(X_n = A \\mid X_0 = A)$ as a function of $n$.`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、$P(X_n = A \\mid X_0 = A)$ を $n$ の式で表してください。`],
          a: { type: 'expr', v: `${tw(q)}/${s}+${tw(p)}/${s}*(${n(lam)})^n`, vars: ['n'], dom: { n: [0, 12] }, lhs: ['$P(X_n = A \\mid X_0 = A) =$', '$P(X_n = A \\mid X_0 = A) =$'] },
          hint: ['Write the start as $\\pi$ plus a deviation; only the deviation is multiplied by $\\lambda_2$ each step.', '初期分布を $\\pi$ とずれの和に分けます。毎ステップ $\\lambda_2$ 倍になるのはずれだけです。'],
          sol: [[`$\\pi(A) = ${frac(tw(q), s)}$ and the starting deviation is $1 - \\pi(A) = ${frac(tw(p), s)}$.`, `$\\pi(A) = ${frac(tw(q), s)}$ で、初期のずれは $1 - \\pi(A) = ${frac(tw(p), s)}$ です。`], [`$P(X_n = A) = ${frac(tw(q), s)} + ${frac(tw(p), s)}\\,(${n(lam)})^n$.`, `$P(X_n = A) = ${frac(tw(q), s)} + ${frac(tw(p), s)}\\,(${n(lam)})^n$ です。`], ['Check: $n = 0$ gives 1, $n = 1$ gives $1 - p$, and $n \\to \\infty$ gives the stationary share.', '確認：$n = 0$ で 1、$n = 1$ で $1 - p$、$n \\to \\infty$ で定常確率になります。']],
          set: { p, q, steps: 10 },
        };
      }
      if (kind === 1) {
        const p = r.step(0.05, 0.6, 0.05), q = r.step(0.05, 0.6, 0.05), lam = 1 - p - q, pi = piA(p, q), eps = r.pick([0.01, 0.001, 0.05, 0.005]);
        const need = Math.abs(lam) < 1e-9 ? 1 : Math.max(0, Math.ceil(Math.log(eps / (1 - pi)) / Math.log(Math.abs(lam)) - 1e-9));
        const ok = (1 - pi) * Math.abs(lam) ** need < eps;
        const nn = ok ? need : need + 1;
        return {
          q: [`Start in $A$ with $p = ${n(p)}$, $q = ${n(q)}$. After how many steps is $|P(X_n = A) - \\pi(A)|$ first below $${n(eps)}$?`, `$A$ から始め、$p = ${n(p)}$、$q = ${n(q)}$ とします。$|P(X_n = A) - \\pi(A)|$ が初めて $${n(eps)}$ を下回るのは何ステップ後ですか。`],
          a: { type: 'int', v: nn },
          hint: ['The gap is $(1 - \\pi(A))\\,|\\lambda_2|^n$; take logarithms.', '差は $(1 - \\pi(A))\\,|\\lambda_2|^n$ です。対数をとります。'],
          sol: [[`$\\pi(A) = ${n(pi, 4)}$, $|\\lambda_2| = ${n(Math.abs(lam))}$, so the gap is $${n(1 - pi, 4)}\\cdot${n(Math.abs(lam))}^n$.`, `$\\pi(A) = ${n(pi, 4)}$、$|\\lambda_2| = ${n(Math.abs(lam))}$ なので、差は $${n(1 - pi, 4)}\\cdot${n(Math.abs(lam))}^n$ です。`], [`$n > \\ln(${n(eps)}/${n(1 - pi, 4)})/\\ln ${n(Math.abs(lam))} = ${n(Math.log(eps / (1 - pi)) / Math.log(Math.abs(lam)), 3)}$, so $n = ${nn}$.`, `$n > \\ln(${n(eps)}/${n(1 - pi, 4)})/\\ln ${n(Math.abs(lam))} = ${n(Math.log(eps / (1 - pi)) / Math.log(Math.abs(lam)), 3)}$ なので $n = ${nn}$ です。`], ['The mixing time grows like $1/|\\ln|\\lambda_2||$: chains with $\\lambda_2$ near 1 are slow.', '混合時間は $1/|\\ln|\\lambda_2||$ のように増えます。$\\lambda_2$ が 1 に近い連鎖は遅いのです。']],
          set: nn <= 30 ? { p, q, steps: nn } : { p, q },
        };
      }
      let p, q; do { p = r.step(0.1, 0.9, 0.05); q = r.step(0.1, 0.9, 0.05); } while (Math.abs(p + q - 1) < 1e-9);
      const lam = 1 - p - q;
      return {
        q: [`For $p = ${n(p)}$ and $q = ${n(q)}$, how does $P(X_n = A)$ approach its limit?`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、$P(X_n = A)$ は極限にどのように近づきますか。`],
        a: { type: 'choice', opts: [['Monotonically, from one side.', '片側から単調に近づきます。'], ['Oscillating, overshooting on alternate steps.', '1ステップおきに行き過ぎながら、振動して近づきます。'], ['It does not converge.', '収束しません。']], v: lam > 0 ? 0 : 1, fixed: true },
        hint: ['Look at the sign of $\\lambda_2 = 1 - p - q$.', '$\\lambda_2 = 1 - p - q$ の符号を見てください。'],
        sol: [[`$\\lambda_2 = 1 - ${n(p)} - ${n(q)} = ${n(lam)}$, and $|\\lambda_2| < 1$ so it converges.`, `$\\lambda_2 = 1 - ${n(p)} - ${n(q)} = ${n(lam)}$ で、$|\\lambda_2| < 1$ なので収束します。`], [lam > 0 ? 'A positive $\\lambda_2$ keeps the sign of the deviation: a monotone approach.' : 'A negative $\\lambda_2$ flips the sign of the deviation each step: the mass sloshes back and forth because leaving is more likely than staying.', lam > 0 ? '$\\lambda_2$ が正ならずれの符号は保たれ、単調に近づきます。' : '$\\lambda_2$ が負ならずれの符号が毎ステップ反転します。とどまるより出ていくほうが起こりやすいため、確率が行ったり来たりするのです。']],
        set: { p, q, steps: 12 },
      };
    },
  ];

  /* ---------- 2. stationary distribution ---------- */
  // three-state chain with entries in tenths; stationary vector by the Markov chain tree theorem
  function chain3(r) {
    for (;;) {
      const rows = [0, 1, 2].map(() => { const a = r.int(0, 8), b = r.int(0, 10 - a); return [a, b, 10 - a - b]; });
      const M = rows.map((row, i) => { const rr = row.slice(); const own = rr.splice(0, 1)[0]; const out = [0, 0, 0]; out[i] = own; const others = [0, 1, 2].filter((j) => j !== i); out[others[0]] = rr[0]; out[others[1]] = rr[1]; return out; });
      const [A, B, C] = [0, 1, 2], m = (i, j) => M[i][j];
      const w = [m(B, A) * m(C, A) + m(B, C) * m(C, A) + m(C, B) * m(B, A), m(A, B) * m(C, B) + m(A, C) * m(C, B) + m(C, A) * m(A, B), m(A, C) * m(B, C) + m(A, B) * m(B, C) + m(B, A) * m(A, C)];
      const tot = w[0] + w[1] + w[2];
      if (tot > 0 && w.every((x) => x > 0) && M.every((row, i) => row[i] < 10)) return { M, w, tot };
    }
  }
  Q.stationary = [
    (r) => {
      const kind = r.int(0, 2), p = r.step(0.05, 0.95, 0.05), q = r.step(0.05, 0.95, 0.05), pi = piA(p, q);
      if (kind === 0) {
        return {
          q: [`A two-state chain has $p = P(A \\to B) = ${n(p)}$ and $q = P(B \\to A) = ${n(q)}$. What is the stationary probability $\\pi(A)$?`, `2状態の連鎖で $p = P(A \\to B) = ${n(p)}$、$q = P(B \\to A) = ${n(q)}$ です。定常確率 $\\pi(A)$ はいくつですか。`],
          a: { type: 'num', v: pi, show: frac(tw(q), tw(p) + tw(q)) },
          hint: ['In equilibrium the flow $A \\to B$ balances the flow $B \\to A$.', '平衡では $A \\to B$ の流れと $B \\to A$ の流れがつり合います。'],
          sol: [[`Balance: $\\pi(A)\\,p = \\pi(B)\\,q$ with $\\pi(A) + \\pi(B) = 1$.`, `つり合いの式 $\\pi(A)\\,p = \\pi(B)\\,q$ と $\\pi(A) + \\pi(B) = 1$ を使います。`], [`$\\pi(A) = \\dfrac{q}{p + q} = \\dfrac{${n(q)}}{${n(p + q)}} = ${frac(tw(q), tw(p) + tw(q))}$: the dashed line every start converges to.`, `$\\pi(A) = \\dfrac{q}{p + q} = \\dfrac{${n(q)}}{${n(p + q)}} = ${frac(tw(q), tw(p) + tw(q))}$ で、どの初期分布もこの点線に収束します。`]],
          set: { p, q },
        };
      }
      if (kind === 1) {
        return {
          q: [`With $p = ${n(p)}$ and $q = ${n(q)}$, what is the expected number of steps between successive visits to $A$, in the long run?`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、長期的に見て $A$ を訪れてから次に訪れるまでの平均ステップ数はいくつですか。`],
          a: { type: 'num', v: 1 / pi, show: frac(tw(p) + tw(q), tw(q)) },
          hint: ['The mean return time to a state is $1/\\pi$ of that state (Kac\'s lemma).', '状態への平均再帰時間は、その状態の $1/\\pi$ です（カッツの補題）。'],
          sol: [[`$\\pi(A) = ${n(q)}/${n(p + q)} = ${n(pi, 4)}$.`, `$\\pi(A) = ${n(q)}/${n(p + q)} = ${n(pi, 4)}$ です。`], [`Mean return time $1/\\pi(A) = ${n(1 / pi, 4)}$ steps: a state visited a fraction $\\pi$ of the time is revisited every $1/\\pi$ steps on average.`, `平均再帰時間は $1/\\pi(A) = ${n(1 / pi, 4)}$ ステップです。時間の割合 $\\pi$ で訪れる状態には、平均 $1/\\pi$ ステップごとに戻ってきます。`]],
          set: { p, q },
        };
      }
      const N = r.int(1, 30), lam = 1 - p - q, g = Math.abs(lam) ** N;
      return {
        q: [`With $p = ${n(p)}$ and $q = ${n(q)}$, by what factor has the distance to equilibrium shrunk after $n = ${N}$ steps?`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、$n = ${N}$ ステップ後に平衡までの距離は何倍に縮んでいますか。`],
        a: { type: 'num', v: g, rel: 0.003 },
        hint: ['Each step multiplies the deviation from $\\pi$ by $\\lambda_2 = 1 - p - q$.', '各ステップで $\\pi$ からのずれが $\\lambda_2 = 1 - p - q$ 倍になります。'],
        sol: [[`$\\lambda_2 = ${n(lam)}$.`, `$\\lambda_2 = ${n(lam)}$ です。`], [`$|\\lambda_2|^{${N}} = ${n(g, 4)}$, whatever the starting distribution: that is the envelope in the figure.`, `初期分布によらず $|\\lambda_2|^{${N}} = ${n(g, 4)}$ です。これが図の包絡線です。`]],
        set: { p, q, steps: N },
      };
    },
    (r) => {
      const kind = r.int(0, 1);
      if (kind === 0) {
        const { M, w, tot } = chain3(r), g = w.reduce(gcd);
        const T = M.map((row) => row.map((x) => n(x / 10)));
        return {
          q: [`Find the stationary distribution of the three-state chain with transition matrix $P = ${mat(T, 'bmatrix')}$.`, `遷移行列 $P = ${mat(T, 'bmatrix')}$ の3状態の連鎖の定常分布を求めてください。`],
          a: { type: 'tuple', v: w.map((x) => x / tot), labels: ['$\\pi_1$', '$\\pi_2$', '$\\pi_3$'], tol: 6e-4 },
          hint: ['Solve $\\pi P = \\pi$ with $\\pi_1 + \\pi_2 + \\pi_3 = 1$; one balance equation is redundant.', '$\\pi P = \\pi$ と $\\pi_1 + \\pi_2 + \\pi_3 = 1$ を解きます。つり合いの式の1つは余分です。'],
          sol: [[`The equations $\\pi P = \\pi$ have the solution proportional to $(${w.map((x) => x / g).join(', ')})$ (check, for example, the first column: $${n(M[0][0] / 10)}\\pi_1 + ${n(M[1][0] / 10)}\\pi_2 + ${n(M[2][0] / 10)}\\pi_3 = \\pi_1$).`, `$\\pi P = \\pi$ の解は $(${w.map((x) => x / g).join(', ')})$ に比例します（たとえば第1列で $${n(M[0][0] / 10)}\\pi_1 + ${n(M[1][0] / 10)}\\pi_2 + ${n(M[2][0] / 10)}\\pi_3 = \\pi_1$ を確かめられます）。`], [`Normalizing: $\\pi = (${w.map((x) => frac(x, tot)).join(', ')}) \\approx (${w.map((x) => n(x / tot, 4)).join(', ')})$.`, `規格化すると $\\pi = (${w.map((x) => frac(x, tot)).join(', ')}) \\approx (${w.map((x) => n(x / tot, 4)).join(', ')})$ です。`], ['This is the long-run share of time spent in each state, whatever the start.', 'これは初期状態によらない、各状態に滞在する時間の長期的な割合です。']],
        };
      }
      let p, q, lam; do { p = r.step(0.05, 0.95, 0.05); q = r.step(0.05, 0.95, 0.05); lam = Math.abs(1 - p - q); } while (lam < 0.05);
      const hl = Math.LN2 / Math.abs(Math.log(lam));
      return {
        q: [`With $p = ${n(p)}$ and $q = ${n(q)}$, how many steps does it take for the distance to equilibrium to halve? Two decimals.`, `$p = ${n(p)}$、$q = ${n(q)}$ のとき、平衡までの距離が半分になるのに何ステップかかりますか（小数第2位まで）。`],
        a: { type: 'num', v: hl, tol: 0.006 },
        hint: ['Solve $|\\lambda_2|^h = \\tfrac12$.', '$|\\lambda_2|^h = \\tfrac12$ を解きます。'],
        sol: [[`$|\\lambda_2| = |1 - ${n(p)} - ${n(q)}| = ${n(lam)}$.`, `$|\\lambda_2| = |1 - ${n(p)} - ${n(q)}| = ${n(lam)}$ です。`], [`$h = \\ln 2/|\\ln ${n(lam)}| = ${n(hl, 4)}$ steps, matching the readout's half-life.`, `$h = \\ln 2/|\\ln ${n(lam)}| = ${n(hl, 4)}$ ステップで、読み取り欄の半減期と一致します。`]],
        set: { p, q },
      };
    },
    (r) => {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const pis = [0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8], lams = [0.5, 0.6, 0.2, 0.4, 0, -0.2, 0.8];
        let pi, lam, p, q; do { pi = r.pick(pis); lam = r.pick(lams); q = pi * (1 - lam); p = (1 - pi) * (1 - lam); } while (p < 0.05 - 1e-9 || q < 0.05 - 1e-9 || p > 0.95 + 1e-9 || q > 0.95 + 1e-9);
        const grid = [p, q].every((x) => Math.abs(x * 20 - Math.round(x * 20)) < 1e-9);
        return {
          q: [`Design a two-state chain whose stationary distribution has $\\pi(A) = ${n(pi)}$ and whose second eigenvalue is $\\lambda_2 = ${n(lam)}$. Find $p$ and $q$.`, `定常分布が $\\pi(A) = ${n(pi)}$ で、第2固有値が $\\lambda_2 = ${n(lam)}$ の2状態の連鎖を作ります。$p$ と $q$ を求めてください。`],
          a: { type: 'tuple', v: [p, q], labels: ['$p$', '$q$'], tol: 1e-6 },
          hint: ['$\\lambda_2$ fixes $p + q$, and $\\pi(A)$ fixes how that total is split.', '$\\lambda_2$ が $p + q$ を決め、$\\pi(A)$ がその分け方を決めます。'],
          sol: [[`$p + q = 1 - \\lambda_2 = ${n(1 - lam)}$.`, `$p + q = 1 - \\lambda_2 = ${n(1 - lam)}$ です。`], [`$q = \\pi(A)(p + q) = ${n(q, 4)}$ and $p = ${n(p, 4)}$.`, `$q = \\pi(A)(p + q) = ${n(q, 4)}$、$p = ${n(p, 4)}$ です。`], ['Where the chain settles and how fast it gets there are independent dials.', '連鎖がどこに落ち着くかと、どれだけ速く落ち着くかは、別々に調整できます。']],
          set: grid ? { p: Math.round(p * 20) / 20, q: Math.round(q * 20) / 20 } : undefined,
        };
      }
      if (kind === 1) {
        const u = r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), d = r.pick([0.2, 0.3, 0.4, 0.5, 0.6].filter((x) => x !== u && x + u <= 1));
        const rho = u / d, w = [1, rho, rho * rho, rho ** 3], tot = w.reduce((a, b) => a + b, 0);
        return {
          q: [`A walker on states $0, 1, 2, 3$ steps up with probability $${n(u)}$ and down with probability $${n(d)}$, otherwise stays put (moves off the ends are replaced by staying). Find the stationary distribution.`, `状態 $0, 1, 2, 3$ 上の歩行者が、確率 $${n(u)}$ で1つ上に、確率 $${n(d)}$ で1つ下に移り、それ以外はとどまります（端からはみ出す移動はとどまるに置き換えます）。定常分布を求めてください。`],
          a: { type: 'tuple', v: w.map((x) => x / tot), labels: ['$\\pi_0$', '$\\pi_1$', '$\\pi_2$', '$\\pi_3$'], tol: 6e-4 },
          hint: ['Detailed balance across each edge: $\\pi_k\\,u = \\pi_{k+1}\\,d$.', '各辺での詳細つり合い $\\pi_k\\,u = \\pi_{k+1}\\,d$ を使います。'],
          sol: [[`$\\pi_{k+1} = (${n(u)}/${n(d)})\\,\\pi_k$, so $\\pi \\propto (1, ${n(rho, 4)}, ${n(rho * rho, 4)}, ${n(rho ** 3, 4)})$.`, `$\\pi_{k+1} = (${n(u)}/${n(d)})\\,\\pi_k$ なので $\\pi \\propto (1, ${n(rho, 4)}, ${n(rho * rho, 4)}, ${n(rho ** 3, 4)})$ です。`], [`Dividing by $${n(tot, 4)}$: $\\pi = (${w.map((x) => n(x / tot, 4)).join(', ')})$.`, `$${n(tot, 4)}$ で割ると $\\pi = (${w.map((x) => n(x / tot, 4)).join(', ')})$ です。`], [rho > 1 ? 'An upward drift piles probability geometrically at the top.' : 'A downward drift piles probability geometrically at the bottom.', rho > 1 ? '上向きの偏りで、確率は上端に幾何級数的に集まります。' : '下向きの偏りで、確率は下端に幾何級数的に集まります。']],
        };
      }
      // a doubly stochastic matrix: columns also sum to 1
      for (;;) {
        const a = r.int(1, 6), b = r.int(1, 6), c = 10 - a - b;
        if (c < 1) continue;
        const perm = r.pick([[[a, b, c], [c, a, b], [b, c, a]], [[a, c, b], [b, a, c], [c, b, a]]]);
        const T = perm.map((row) => row.map((x) => n(x / 10)));
        return {
          q: [`Find the stationary distribution of $P = ${mat(T, 'bmatrix')}$.`, `$P = ${mat(T, 'bmatrix')}$ の定常分布を求めてください。`],
          a: { type: 'tuple', v: [1 / 3, 1 / 3, 1 / 3], labels: ['$\\pi_1$', '$\\pi_2$', '$\\pi_3$'], tol: 6e-4 },
          hint: ['Add up each column before solving anything.', '何かを解く前に、各列の和を計算してみてください。'],
          sol: [['Every column of $P$ also sums to 1: the matrix is doubly stochastic.', '$P$ の各列の和も 1 で、この行列は二重確率行列です。'], ['Then $(\\tfrac13, \\tfrac13, \\tfrac13)P$ has entries $\\tfrac13 \\times (\\text{column sum}) = \\tfrac13$, so the uniform distribution is stationary, and it is the only one because the chain is irreducible.', 'すると $(\\tfrac13, \\tfrac13, \\tfrac13)P$ の成分は $\\tfrac13 \\times (\\text{列和}) = \\tfrac13$ なので一様分布が定常で、連鎖が既約なのでそれが唯一の定常分布です。']],
        };
      }
    },
  ];

  /* ---------- 3. gambler's ruin ---------- */
  const hWin = (a, i, N) => (Math.abs(a - 0.5) < 1e-12 ? i / N : (1 - ((1 - a) / a) ** i) / (1 - ((1 - a) / a) ** N));
  Q.absorbing = [
    (r) => {
      const kind = r.int(0, 2), N = r.int(4, 12), i = r.int(1, Math.min(9, N - 1));
      if (kind === 0) {
        return {
          q: [`In a fair game ($\\alpha = \\tfrac12$) you start with ${i} units and stop on reaching ${N} or 0. What is the probability of reaching ${N}?`, `公平なゲーム（$\\alpha = \\tfrac12$）で ${i} 単位から始め、${N} か 0 に達したら終わります。${N} に達する確率はいくつですか。`],
          a: { type: 'num', v: i / N, show: frac(i, N) },
          hint: ['In a fair game $h_i$ is linear in $i$, with $h_0 = 0$ and $h_N = 1$.', '公平なゲームでは $h_i$ は $i$ の1次式で、$h_0 = 0$、$h_N = 1$ です。'],
          sol: [[`$h_i = \\tfrac12 h_{i+1} + \\tfrac12 h_{i-1}$ forces equal steps, so $h_i = i/N$.`, `$h_i = \\tfrac12 h_{i+1} + \\tfrac12 h_{i-1}$ から刻みは等しく、$h_i = i/N$ です。`], [`$h_{${i}} = ${frac(i, N)}$. Your fortune is a fair bet, so its expected final value $${N}\\,h_{${i}}$ must equal the ${i} you started with.`, `$h_{${i}} = ${frac(i, N)}$ です。資産は公平な賭けなので、最終値の期待値 $${N}\\,h_{${i}}$ は最初の ${i} に等しくなります。`]],
          set: { alpha: 0.5, fortune: i, goal: N },
        };
      }
      if (kind === 1) {
        return {
          q: [`In a fair game starting from ${i} with goal ${N}, what is the expected number of rounds until the game ends?`, `${i} から始めて目標 ${N} の公平なゲームで、終わるまでの平均ラウンド数はいくつですか。`],
          a: { type: 'int', v: i * (N - i) },
          hint: ['For the fair game the expected duration is $i(N - i)$.', '公平なゲームでの平均継続時間は $i(N - i)$ です。'],
          sol: [[`$D_i = 1 + \\tfrac12 D_{i+1} + \\tfrac12 D_{i-1}$ with $D_0 = D_N = 0$ is solved by $D_i = i(N - i)$.`, `$D_i = 1 + \\tfrac12 D_{i+1} + \\tfrac12 D_{i-1}$、$D_0 = D_N = 0$ の解は $D_i = i(N - i)$ です。`], [`$D_{${i}} = ${i}\\cdot${N - i} = ${i * (N - i)}$: games last longest when you start in the middle.`, `$D_{${i}} = ${i}\\cdot${N - i} = ${i * (N - i)}$ です。真ん中から始めるとゲームは最も長く続きます。`]],
          set: { alpha: 0.5, fortune: i, goal: N },
        };
      }
      return {
        q: [`A fair game starts at ${i} with goal ${N}. What is the probability of ruin (hitting 0 first)?`, `公平なゲームを ${i} から目標 ${N} で始めます。破産する（先に 0 に達する）確率はいくつですか。`],
        a: { type: 'num', v: 1 - i / N, show: frac(N - i, N) },
        hint: ['The game ends with probability 1, so ruin and success are complementary.', 'ゲームは確率 1 で終わるので、破産と成功は余事象の関係です。'],
        sol: [[`$h_{${i}} = ${frac(i, N)}$.`, `$h_{${i}} = ${frac(i, N)}$ です。`], [`Ruin: $1 - ${frac(i, N)} = ${frac(N - i, N)}$, the distance to the goal over the total width.`, `破産：$1 - ${frac(i, N)} = ${frac(N - i, N)}$ で、目標までの距離を全体の幅で割ったものです。`]],
        set: { alpha: 0.5, fortune: i, goal: N },
      };
    },
    (r) => {
      const kind = r.int(0, 2);
      if (kind === 2) {
        const a = 18 / 38, i = r.pick([5, 10, 20, 50]), N = 2 * i, rr = (1 - a) / a, h = hWin(a, i, N);
        return {
          q: [`Betting one unit on red in American roulette wins with probability $\\tfrac{18}{38}$. Starting with ${i} units and stopping at ${N} or 0, what is the probability of doubling your money? Four decimals.`, `アメリカン・ルーレットで赤に1単位賭けると、確率 $\\tfrac{18}{38}$ で勝ちます。${i} 単位から始め、${N} か 0 でやめるとき、資金を倍にできる確率を小数第4位まで求めてください。`],
          a: { type: 'num', v: h, tol: 6e-5 },
          hint: ['Use $h_i = (1 - r^i)/(1 - r^N)$ with $r = (1 - \\alpha)/\\alpha = 20/18$.', '$r = (1 - \\alpha)/\\alpha = 20/18$ として $h_i = (1 - r^i)/(1 - r^N)$ を使います。'],
          sol: [[`$r = 20/18 = ${n(rr, 5)}$.`, `$r = 20/18 = ${n(rr, 5)}$ です。`], [`$h_{${i}} = \\dfrac{1 - r^{${i}}}{1 - r^{${N}}} = \\dfrac{1 - ${n(rr ** i, 5)}}{1 - ${n(rr ** N, 5)}} = ${n(h, 5)}$.`, `$h_{${i}} = \\dfrac{1 - r^{${i}}}{1 - r^{${N}}} = \\dfrac{1 - ${n(rr ** i, 5)}}{1 - ${n(rr ** N, 5)}} = ${n(h, 5)}$ です。`], [`A house edge of about 5% per bet compounds: the more rounds the game needs, the worse your chance, which is why bold play beats timid play in an unfair game.`, `1回あたり約5%の控除が積み重なります。必要なラウンドが多いほど勝つ確率は下がるので、不利なゲームでは少しずつ賭けるより大きく賭けるほうがましなのです。`]],
        };
      }
      let a; do { a = r.step(0.3, 0.7, 0.05); } while (Math.abs(a - 0.5) < 1e-9);
      const N = r.int(4, 12), i = r.int(1, Math.min(9, N - 1)), rr = (1 - a) / a, h = hWin(a, i, N);
      if (kind === 0) {
        return {
          q: [`Each round wins one unit with probability $\\alpha = ${n(a)}$. Starting from $i = ${i}$ with goal $N = ${N}$, find the probability of reaching $N$ before 0, to four decimals.`, `各ラウンドで確率 $\\alpha = ${n(a)}$ で1単位勝ちます。$i = ${i}$ から始めて目標 $N = ${N}$ のとき、0 より先に $N$ に達する確率を小数第4位まで求めてください。`],
          a: { type: 'num', v: h, tol: 6e-5 },
          hint: ['Try $h_i = A + B r^i$ in the recursion, with $r = (1 - \\alpha)/\\alpha$.', '漸化式に $h_i = A + B r^i$（$r = (1 - \\alpha)/\\alpha$）を代入してみてください。'],
          sol: [[`$r = ${n(1 - a)}/${n(a)} = ${n(rr, 5)}$; the boundary conditions give $h_i = (1 - r^i)/(1 - r^N)$.`, `$r = ${n(1 - a)}/${n(a)} = ${n(rr, 5)}$ で、境界条件から $h_i = (1 - r^i)/(1 - r^N)$ です。`], [`$h_{${i}} = \\dfrac{1 - ${n(rr ** i, 5)}}{1 - ${n(rr ** N, 5)}} = ${n(h, 5)}$.`, `$h_{${i}} = \\dfrac{1 - ${n(rr ** i, 5)}}{1 - ${n(rr ** N, 5)}} = ${n(h, 5)}$ です。`], [`Compare the fair-game value $${frac(i, N)} = ${n(i / N, 4)}$: a small edge per round becomes a large edge per game.`, `公平なゲームの値 $${frac(i, N)} = ${n(i / N, 4)}$ と比べると、1回ごとの小さな有利不利が、ゲーム全体では大きな差になります。`]],
          set: { alpha: a, fortune: i, goal: N },
        };
      }
      const pW = a, qL = 1 - a, D = i / (qL - pW) - N / (qL - pW) * (1 - rr ** i) / (1 - rr ** N);
      return {
        q: [`With win probability $\\alpha = ${n(a)}$, start $i = ${i}$ and goal $N = ${N}$, what is the expected number of rounds until the game ends? Two decimals.`, `勝率 $\\alpha = ${n(a)}$、初期資産 $i = ${i}$、目標 $N = ${N}$ のとき、ゲームが終わるまでの平均ラウンド数を小数第2位まで求めてください。`],
        a: { type: 'num', v: D, tol: 0.006 },
        hint: ['$D_i = \\dfrac{i}{q - p} - \\dfrac{N}{q - p}\\cdot\\dfrac{1 - r^i}{1 - r^N}$, with $p = \\alpha$, $q = 1 - \\alpha$, $r = q/p$.', '$p = \\alpha$、$q = 1 - \\alpha$、$r = q/p$ として $D_i = \\dfrac{i}{q - p} - \\dfrac{N}{q - p}\\cdot\\dfrac{1 - r^i}{1 - r^N}$ です。'],
        sol: [[`$q - p = ${n(qL - pW)}$ and $h_{${i}} = (1 - r^{${i}})/(1 - r^{${N}}) = ${n(h, 5)}$.`, `$q - p = ${n(qL - pW)}$、$h_{${i}} = (1 - r^{${i}})/(1 - r^{${N}}) = ${n(h, 5)}$ です。`], [`$D_{${i}} = (${i} - ${N}\\cdot${n(h, 5)})/${pn(qL - pW)} = ${n(D, 4)}$.`, `$D_{${i}} = (${i} - ${N}\\cdot${n(h, 5)})/${pn(qL - pW)} = ${n(D, 4)}$ です。`], [`This is Wald's identity: the expected final fortune minus the start equals the drift $(p - q)$ times the expected number of rounds. The fair game would last $${i * (N - i)}$ rounds.`, `これはワルドの等式です。最終資産の期待値と初期資産の差は、ドリフト $(p - q)$ と平均ラウンド数の積に等しくなります。公平なゲームなら $${i * (N - i)}$ ラウンド続きます。`]],
        set: { alpha: a, fortune: i, goal: N },
      };
    },
    (r) => {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const N = r.pick([3, 4]);
        const v = N === 3 ? 'a^2/(1-a+a^2)' : 'a^2/(a^2+(1-a)^2)', i = N === 3 ? 1 : 2;
        return {
          q: [`Goal $N = ${N}$, start $i = ${i}$. Write the probability of reaching $N$ before 0 as a function of the win probability $a$.`, `目標 $N = ${N}$、初期資産 $i = ${i}$ です。0 より先に $N$ に達する確率を、勝率 $a$ の式で表してください。`],
          a: { type: 'expr', v, vars: ['a'], dom: { a: [0.1, 0.9] }, lhs: [`$h_${i}(a) =$`, `$h_${i}(a) =$`] },
          hint: ['Simplify $(1 - r^i)/(1 - r^N)$ with $r = (1 - a)/a$, or set up first-step equations directly.', '$r = (1 - a)/a$ として $(1 - r^i)/(1 - r^N)$ を簡単にするか、1ステップ目で場合分けした方程式を直接立てます。'],
          sol: N === 3 ? [['First-step analysis: $h_1 = a h_2$ and $h_2 = a + (1 - a) h_1$.', '1ステップ目で場合分けすると $h_1 = a h_2$、$h_2 = a + (1 - a) h_1$ です。'], ['$h_1 = a^2 + a(1 - a)h_1$, so $h_1 = \\dfrac{a^2}{1 - a + a^2}$.', '$h_1 = a^2 + a(1 - a)h_1$ より $h_1 = \\dfrac{a^2}{1 - a + a^2}$ です。'], ['At $a = \\tfrac12$ this is $\\tfrac13 = i/N$, as the fair formula says.', '$a = \\tfrac12$ では $\\tfrac13 = i/N$ となり、公平なゲームの式と一致します。']] : [['$(1 - r^2)/(1 - r^4) = 1/(1 + r^2)$ with $r = (1 - a)/a$.', '$r = (1 - a)/a$ として $(1 - r^2)/(1 - r^4) = 1/(1 + r^2)$ です。'], ['$h_2 = \\dfrac{a^2}{a^2 + (1 - a)^2}$.', '$h_2 = \\dfrac{a^2}{a^2 + (1 - a)^2}$ です。'], ['Starting in the middle, the odds of winning are $a^2 : (1 - a)^2$: you must win two rounds net before losing two.', '真ん中から始めると、勝つオッズは $a^2 : (1 - a)^2$ です。2回負け越す前に2回勝ち越す必要があるからです。']],
          set: N >= 4 ? { goal: N, fortune: i } : undefined,
        };
      }
      if (kind === 1) {
        const a = r.step(0.55, 0.8, 0.05), i = r.int(1, 9), rr = (1 - a) / a;
        return {
          q: [`You play against an infinitely rich opponent, winning each round with probability $\\alpha = ${n(a)}$. Starting with ${i} units, what is the probability you are ever ruined? Four decimals.`, `無限の資金を持つ相手と勝負し、各ラウンドに確率 $\\alpha = ${n(a)}$ で勝ちます。${i} 単位から始めるとき、いつか破産する確率を小数第4位まで求めてください。`],
          a: { type: 'num', v: rr ** i, tol: 6e-5 },
          hint: ['Let $N \\to \\infty$ in $1 - h_i = (r^i - r^N)/(1 - r^N)$; here $r < 1$.', '$1 - h_i = (r^i - r^N)/(1 - r^N)$ で $N \\to \\infty$ とします。ここでは $r < 1$ です。'],
          sol: [[`$r = ${n(1 - a)}/${n(a)} = ${n(rr, 5)} < 1$, so $r^N \\to 0$.`, `$r = ${n(1 - a)}/${n(a)} = ${n(rr, 5)} < 1$ なので $r^N \\to 0$ です。`], [`Ruin probability $r^{${i}} = ${n(rr ** i, 5)}$.`, `破産確率は $r^{${i}} = ${n(rr ** i, 5)}$ です。`], ['With a favourable edge you survive forever with positive probability; with a fair or unfavourable game ruin would be certain.', '有利なら確率は正のまま永遠に生き残れます。公平か不利なら破産は確実です。']],
          set: { alpha: a, fortune: i, goal: 12 },
        };
      }
      let a, N, target, i;
      do {
        do { a = r.step(0.35, 0.65, 0.05); } while (Math.abs(a - 0.5) < 1e-9);
        N = r.int(6, 12); target = r.pick([0.5, 0.75, 0.9, 0.25]);
        i = 1; while (i < N && hWin(a, i, N) < target) i++;
      } while (i >= N || i > 9 || i < 2);
      return {
        q: [`Win probability $\\alpha = ${n(a)}$, goal $N = ${N}$. What is the smallest starting fortune $i$ that gives at least a ${n(target * 100)}% chance of reaching $N$ before 0?`, `勝率 $\\alpha = ${n(a)}$、目標 $N = ${N}$ です。0 より先に $N$ に達する確率を ${n(target * 100)}% 以上にする最小の初期資産 $i$ はいくつですか。`],
        a: { type: 'int', v: i },
        hint: ['$h_i$ increases with $i$; evaluate it near where you expect the crossing.', '$h_i$ は $i$ について増加します。交差しそうなあたりで値を計算してください。'],
        sol: [[`With $r = ${n((1 - a) / a, 4)}$: $h_{${i - 1}} = ${n(hWin(a, i - 1, N), 4)}$ and $h_{${i}} = ${n(hWin(a, i, N), 4)}$.`, `$r = ${n((1 - a) / a, 4)}$ で $h_{${i - 1}} = ${n(hWin(a, i - 1, N), 4)}$、$h_{${i}} = ${n(hWin(a, i, N), 4)}$ です。`], [`So $i = ${i}$. ${a < 0.5 ? `Against the odds you need to start well past the midpoint ${N / 2}.` : `With the odds in your favour you can start below the midpoint ${N / 2}.`}`, `したがって $i = ${i}$ です。${a < 0.5 ? `不利なゲームでは中点 ${N / 2} よりかなり上から始める必要があります。` : `有利なゲームでは中点 ${N / 2} より下から始めても届きます。`}`]],
        set: { alpha: a, fortune: i, goal: N },
      };
    },
  ];

  /* ---------- 4. classification of states ---------- */
  const tx = String.raw;
  const gcdq = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  function classesOf(P) {   // communicating classes and which are closed, from first principles
    const n = P.length, R = P.map((row, i) => row.map((p, j) => p > 0 || i === j));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) if (R[i][k]) for (let j = 0; j < n; j++) if (R[k][j]) R[i][j] = true;
    const cls = new Array(n).fill(-1), classes = [];
    for (let i = 0; i < n; i++) if (cls[i] < 0) { const c = []; for (let j = 0; j < n; j++) if (R[i][j] && R[j][i]) { cls[j] = classes.length; c.push(j); } classes.push(c); }
    const closed = classes.map((c) => c.every((i) => P[i].every((p, j) => p <= 0 || c.includes(j))));
    return { cls, classes, closed };
  }
  const setName = (c) => `\\{${c.map((i) => i + 1).join(',')}\\}`;
  function randChain(r, n) {   // a random chain on n states with a few zero entries, rows of tenths
    const P = [];
    for (let i = 0; i < n; i++) {
      const k = r.int(1, Math.min(3, n)), tgt = r.sample(L0(n), k), row = new Array(n).fill(0);
      let left = 10; tgt.forEach((j, t) => { const w = t === k - 1 ? left : r.int(1, left - (k - 1 - t)); row[j] += w / 10; left -= w; });
      P.push(row);
    }
    return P;
  }
  const L0 = (n) => Array.from({ length: n }, (_, i) => i);
  Q['mc-classes'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const P = randChain(r, 3), C = classesOf(P);
        return {
          q: [tx`How many communicating classes does the chain with $P=${mat(P.map((row) => row.map((x) => n(x))), 'bmatrix')}$ have?`, tx`$P=${mat(P.map((row) => row.map((x) => n(x))), 'bmatrix')}$ の連鎖には、互いに行き来できる類がいくつありますか。`],
          a: { type: 'int', v: C.classes.length },
          hint: ['Draw an arrow $i\\to j$ for each positive entry; two states share a class when each can reach the other.', '正の成分ごとに矢印 $i\\to j$ を描きます。互いに到達できる2つの状態は同じ類に属します。'],
          sol: [[tx`The classes are ${C.classes.map((c) => `$${setName(c)}$`).join(', ')}.`, tx`類は ${C.classes.map((c) => `$${setName(c)}$`).join('、')} です。`], [`So there ${C.classes.length === 1 ? 'is one class: the chain is irreducible.' : `are ${C.classes.length} classes; ${C.closed.filter(Boolean).length} of them closed.`}`, `したがって類は ${C.classes.length} 個です。${C.classes.length === 1 ? '連鎖は既約です。' : `そのうち閉じた類は ${C.closed.filter(Boolean).length} 個です。`}`]],
        };
      }
      if (form === 1) {
        const m = r.int(2, 7), loop = r.chance(0.3);
        return {
          q: [tx`States $1\to2\to\cdots\to${m}\to1$ form a cycle, each arrow with probability ${loop ? `$0.9$, and state $1$ also stays put with probability $0.1$` : '$1$'}. What is the period of state $1$?`, tx`状態 $1\to2\to\cdots\to${m}\to1$ が閉路をなし、各矢印の確率は ${loop ? `$0.9$ で、状態 $1$ は確率 $0.1$ でとどまることもあります` : '$1$ です'}。状態 $1$ の周期はいくつですか。`],
          a: { type: 'int', v: loop ? 1 : m },
          hint: [tx`The period is the gcd of the lengths of all paths from $1$ back to $1$.`, tx`周期は、$1$ から $1$ へ戻るすべての経路の長さの最大公約数です。`],
          sol: [[loop ? tx`Return paths have lengths $1$ (the self-loop) and $${m}$, among others.` : tx`Every return path goes once or more round the cycle, so its length is a multiple of $${m}$.`, loop ? tx`戻る経路には長さ $1$（自己ループ）や $${m}$ などがあります。` : tx`戻る経路はどれも閉路を1周以上回るので、その長さは $${m}$ の倍数です。`], [loop ? 'Their gcd is $1$: one self-loop makes the class aperiodic.' : tx`The gcd is $${m}$: the chain visits the states in strict rotation.`, loop ? '最大公約数は $1$ です。自己ループが1つあれば類は非周期的になります。' : tx`最大公約数は $${m}$ で、連鎖は状態を厳密に順番にめぐります。`]],
          ...(m === 3 && !loop ? { set: { chain: 3, eps: 0, start: 1 } } : m === 2 && !loop ? { set: { chain: 0, eps: 0, start: 5 } } : {}),
        };
      }
      const j = r.int(1, 6), rec = j >= 3;
      return {
        q: [tx`In the first chain of the figure with $\varepsilon=0$, is state $${j}$ recurrent or transient?`, tx`図の最初の連鎖で $\varepsilon=0$ のとき、状態 $${j}$ は再帰的ですか、一時的ですか。`],
        a: { type: 'choice', v: rec ? 0 : 1, fixed: true, opts: [['Recurrent', '再帰的'], ['Transient', '一時的']] },
        hint: ['In a finite chain a class is recurrent exactly when it is closed.', '有限の連鎖では、類が再帰的であるのは閉じているときちょうどです。'],
        sol: [[tx`State $${j}$ lies in the class $${j <= 2 ? '\\{1,2\\}' : j <= 4 ? '\\{3,4\\}' : '\\{5,6\\}'}$.`, tx`状態 $${j}$ は類 $${j <= 2 ? '\\{1,2\\}' : j <= 4 ? '\\{3,4\\}' : '\\{5,6\\}'}$ に属します。`], [rec ? 'No arrow leaves that class, so it is closed and therefore recurrent.' : 'The arrows $1\\to3$ and $2\\to5$ leave it and never come back, so it is transient.', rec ? 'その類から出る矢印はないので閉じており、したがって再帰的です。' : '矢印 $1\\to3$ と $2\\to5$ がそこから出て戻ってこないので、一時的です。']],
        set: { chain: 0, eps: 0, start: j },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let P, C, i;
        do { P = randChain(r, 4); C = classesOf(P); } while (C.classes.length < 2);
        i = r.int(0, 3);
        const rec = C.closed[C.cls[i]], c = C.classes[C.cls[i]];
        const leave = []; c.forEach((u) => P[u].forEach((p, v) => { if (p > 0 && !c.includes(v)) leave.push(`${u + 1}\\to${v + 1}`); }));
        return {
          q: [tx`For $P=${mat(P.map((row) => row.map((x) => n(x))), 'bmatrix')}$, is state $${i + 1}$ recurrent or transient?`, tx`$P=${mat(P.map((row) => row.map((x) => n(x))), 'bmatrix')}$ のとき、状態 $${i + 1}$ は再帰的ですか、一時的ですか。`],
          a: { type: 'choice', v: rec ? 0 : 1, fixed: true, opts: [['Recurrent', '再帰的'], ['Transient', '一時的']] },
          hint: ['Find the class of the state, then check whether any positive entry leads out of it.', 'その状態の類を求め、類の外へ出る正の成分があるかを調べます。'],
          sol: [[tx`State $${i + 1}$ communicates with exactly $${setName(c)}$.`, tx`状態 $${i + 1}$ と互いに行き来できるのはちょうど $${setName(c)}$ です。`], [rec ? 'No transition leaves this class: it is closed, and a closed class of a finite chain is recurrent.' : tx`The transition $${leave[0]}$ leaves the class and no path returns, so the state is transient.`, rec ? 'この類から出る遷移はないので閉じており、有限の連鎖の閉じた類は再帰的です。' : tx`遷移 $${leave[0]}$ が類から出ていき、戻る経路はないので、この状態は一時的です。`]],
        };
      }
      if (form === 1) {
        let a, b; do { a = r.int(2, 9); b = r.int(2, 9); } while (a === b);
        return {
          q: [tx`State $0$ lies on two cycles through it, of lengths $${a}$ and $${b}$, and the chain has no other way back to $0$. What is the period of state $0$?`, tx`状態 $0$ を通る長さ $${a}$ と $${b}$ の2つの閉路があり、$0$ へ戻る方法はほかにありません。状態 $0$ の周期はいくつですか。`],
          a: { type: 'int', v: gcdq(a, b) },
          hint: [tx`Return times are the sums $ma+nb$; take their gcd.`, tx`戻る時刻は和 $ma+nb$ です。その最大公約数をとります。`],
          sol: [[tx`Every return time is a combination $m\cdot${a}+n\cdot${b}$ with $m,n\ge0$.`, tx`戻る時刻はどれも $m,n\ge0$ として $m\cdot${a}+n\cdot${b}$ の形です。`], [tx`The gcd of all of these is $\gcd(${a},${b})=${gcdq(a, b)}$${gcdq(a, b) === 1 ? ': aperiodic, so for large $n$ a return is possible at every time.' : '.'}`, tx`それらすべての最大公約数は $\gcd(${a},${b})=${gcdq(a, b)}$ です。${gcdq(a, b) === 1 ? '非周期的なので、$n$ が大きければどの時刻にも戻れます。' : ''}`]],
        };
      }
      const N = r.int(3, 12);
      return {
        q: [tx`In the first chain with $\varepsilon=0$, the chain starts in state $5$. What is $P(X_{${N}}=5)$?`, tx`最初の連鎖で $\varepsilon=0$ とし、状態 $5$ から出発します。$P(X_{${N}}=5)$ はいくつですか。`],
        a: { type: 'num', v: N % 2 ? 0 : 1 },
        hint: [tx`From $5$ the only moves are $5\to6$ and $6\to5$.`, tx`$5$ からの移動は $5\to6$ と $6\to5$ しかありません。`],
        sol: [[tx`The class $\{5,6\}$ is closed with period $2$: the chain alternates $5,6,5,6,\dots$`, tx`類 $\{5,6\}$ は周期 $2$ の閉じた類で、連鎖は $5,6,5,6,\dots$ と交互に移ります。`], [tx`At the ${N % 2 ? 'odd' : 'even'} time $${N}$ it is surely in state $${N % 2 ? 6 : 5}$, so the probability is $${N % 2 ? 0 : 1}$. It never settles: this is why periodic chains do not converge.`, tx`${N % 2 ? '奇数' : '偶数'}時刻 $${N}$ では確実に状態 $${N % 2 ? 6 : 5}$ にいるので、確率は $${N % 2 ? 0 : 1}$ です。決して落ち着かず、これが周期的な連鎖が収束しない理由です。`]],
        set: { chain: 0, eps: 0, start: 5 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const j = r.int(2, 5);
        return {
          q: [tx`In the chain with absorbing ends ($\varepsilon=0$: states $1$ and $6$ absorb, and $2,\dots,5$ step left or right with probability $\tfrac12$), what is the probability of being absorbed at $6$ when starting at $${j}$?`, tx`両端が吸収的な連鎖（$\varepsilon=0$：状態 $1$ と $6$ が吸収的で、$2,\dots,5$ は確率 $\tfrac12$ で左右に動きます）で、$${j}$ から出発して $6$ に吸収される確率はいくつですか。`],
          a: { type: 'num', v: (j - 1) / 5, show: `\\tfrac{${j - 1}}{5}` },
          hint: [tx`First-step analysis: $h_i=\tfrac12(h_{i-1}+h_{i+1})$ with $h_1=0$, $h_6=1$.`, tx`第1ステップ解析：$h_1=0$、$h_6=1$ として $h_i=\tfrac12(h_{i-1}+h_{i+1})$ です。`],
          sol: [[tx`The equation says $h$ is linear in $i$, so $h_i=(i-1)/5$.`, tx`この式は $h$ が $i$ について線形であることを意味するので、$h_i=(i-1)/5$ です。`], [tx`$h_{${j}}=${j - 1}/5=${n((j - 1) / 5)}$: the fair gambler's ruin on five steps.`, tx`$h_{${j}}=${j - 1}/5=${n((j - 1) / 5)}$ で、5段の公平なギャンブラーの破産問題です。`]],
          set: { chain: 2, eps: 0, start: j },
        };
      }
      if (form === 1) {
        const a = r.pick([0.1, 0.2, 0.3, 0.4]), b = r.pick([0.2, 0.3, 0.4, 0.5]), c = r.pick([0.2, 0.4, 0.5, 0.6]);
        const f = a + b * c, G = 1 / (1 - f);
        return {
          q: [tx`State $1$ stays put with probability $${n(a)}$, moves to state $2$ with probability $${n(b)}$ and otherwise leaves for a closed class. From $2$ the chain returns to $1$ with probability $${n(c)}$ and otherwise also leaves for good. Find the expected number of visits to $1$, counting time $0$.`, tx`状態 $1$ は確率 $${n(a)}$ でとどまり、確率 $${n(b)}$ で状態 $2$ へ移り、それ以外は閉じた類へ去ります。$2$ からは確率 $${n(c)}$ で $1$ へ戻り、それ以外はやはり永久に去ります。時刻 $0$ を含めて、$1$ への訪問回数の期待値を求めてください。`],
          a: { type: 'num', v: G, rel: 0.002 },
          hint: [tx`Find the return probability $f$; the number of visits is geometric with mean $1/(1-f)$.`, tx`戻る確率 $f$ を求めます。訪問回数は平均 $1/(1-f)$ の幾何分布に従います。`],
          sol: [[tx`$f=${n(a)}+${n(b)}\cdot${n(c)}=${n(f, 4)}$: return directly, or through $2$.`, tx`$f=${n(a)}+${n(b)}\cdot${n(c)}=${n(f, 4)}$ で、直接戻るか、$2$ を経由して戻ります。`], [tx`Each visit is followed by another with probability $f$, so the mean is $1/(1-f)=${n(G, 4)}$. It is finite because $f<1$: the state is transient.`, tx`各訪問の後に確率 $f$ でまた訪問があるので、平均は $1/(1-f)=${n(G, 4)}$ です。$f<1$ なので有限で、状態は一時的です。`]],
        };
      }
      const eps = r.pick([0, 0, 0.05, 0.2, 0.35]);
      return {
        q: [tx`In the cycle of six states, each step goes to a neighbor with probability $\tfrac{1-\varepsilon}2$ each and stays with probability $\varepsilon$. For $\varepsilon=${n(eps)}$, what is the period, and does $P^n$ converge?`, tx`6つの状態の閉路で、各ステップは確率 $\tfrac{1-\varepsilon}2$ ずつで隣へ移り、確率 $\varepsilon$ でとどまります。$\varepsilon=${n(eps)}$ のとき、周期はいくつで、$P^n$ は収束しますか。`],
        a: { type: 'choice', v: eps > 0 ? 0 : 1, opts: [['Period 1; $P^n$ converges to the uniform distribution', '周期 1 で、$P^n$ は一様分布に収束します'], ['Period 2; $P^n$ does not converge', '周期 2 で、$P^n$ は収束しません'], ['Period 6; $P^n$ does not converge', '周期 6 で、$P^n$ は収束しません'], ['Period 2; $P^n$ still converges to the uniform distribution', '周期 2 ですが、$P^n$ は一様分布に収束します']] },
        hint: ['Color the states alternately: without a self-loop every step changes the color.', '状態を交互に塗り分けます。自己ループがなければ、どのステップでも色が変わります。'],
        sol: [[eps > 0 ? 'The self-loops give return paths of length $1$, so the gcd of return times is $1$.' : 'Each step changes the parity of the state, so returns happen only at even times: period $2$.', eps > 0 ? '自己ループにより長さ $1$ の戻る経路があるので、戻る時刻の最大公約数は $1$ です。' : 'どのステップも状態の偶奇を変えるので、戻れるのは偶数時刻だけで、周期は $2$ です。'], [eps > 0 ? 'Irreducible and aperiodic, so $P^n$ converges to the stationary distribution, uniform by symmetry.' : 'The mass alternates between the even and odd states, so $P^n$ has no limit, although the uniform distribution is stationary.', eps > 0 ? '既約かつ非周期的なので、$P^n$ は対称性から一様な定常分布に収束します。' : '確率は偶数番目と奇数番目の状態の間を行き来するので、一様分布が定常であるにもかかわらず $P^n$ は極限をもちません。']],
        set: { chain: 1, eps, start: 1 },
      };
    },
  ];

  /* ---------- 5. Polya's theorem ---------- */
  const binomHalf = (k) => { let u = 1; for (let i = 1; i <= k; i++) u *= (2 * i - 1) / (2 * i); return u; };   // C(2k,k)/4^k
  const fact = (m) => { let f = 1; for (let i = 2; i <= m; i++) f *= i; return f; };
  const u3 = (k) => { let s = 0; for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) { const l = k - i - j; s += (fact(k) / (fact(i) * fact(j) * fact(l))) ** 2; } return binomHalf(k) * s / 9 ** k; };
  const G3 = 1.516386059;
  const DIMS = [['1D', '1次元'], ['2D', '2次元'], ['3D', '3次元']];
  Q['mc-polya'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(1, 4);
        return {
          q: [tx`For the simple random walk on $\mathbb Z^${d}$, what is the probability $P(S_2=0)$ of being back at the origin after two steps?`, tx`$\mathbb Z^${d}$ 上の単純ランダムウォークで、2ステップ後に原点に戻っている確率 $P(S_2=0)$ はいくつですか。`],
          a: { type: 'num', v: 1 / (2 * d), show: `\\tfrac1{${2 * d}}` },
          hint: [tx`There are $2d$ equally likely first steps; the second must undo the first.`, tx`最初のステップは等確率で $2d$ 通りあり、2歩目は1歩目を打ち消さなければなりません。`],
          sol: [[tx`Whatever the first step, exactly one of the $${2 * d}$ possible second steps returns.`, tx`1歩目が何であれ、$${2 * d}$ 通りの2歩目のうち戻るのはちょうど1つです。`], [tx`So $P(S_2=0)=1/${2 * d}$; the more directions, the harder it is to come back.`, tx`したがって $P(S_2=0)=1/${2 * d}$ です。方向が多いほど戻りにくくなります。`]],
          ...(d <= 3 ? { set: { dim: d } } : {}),
        };
      }
      if (form === 1) {
        const d = r.int(1, 5);
        return {
          q: [tx`Is the simple random walk on $\mathbb Z^${d}$ recurrent (it returns to the origin with probability $1$)?`, tx`$\mathbb Z^${d}$ 上の単純ランダムウォークは再帰的（確率 $1$ で原点に戻る）ですか。`],
          a: { type: 'choice', v: d <= 2 ? 0 : 1, fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']] },
          hint: ['Pólya: the answer changes between dimension 2 and dimension 3.', 'ポーヤの定理：答えは2次元と3次元の間で変わります。'],
          sol: [[tx`$P(S_{2k}=0)\sim2(d/4\pi k)^{d/2}$, and $\sum_kk^{-${d}/2}$ ${d <= 2 ? 'diverges' : 'converges'} for $d=${d}$.`, tx`$P(S_{2k}=0)\sim2(d/4\pi k)^{d/2}$ で、$d=${d}$ では $\sum_kk^{-${d}/2}$ は${d <= 2 ? '発散' : '収束'}します。`], [d <= 2 ? 'Infinitely many expected returns: the walk is recurrent.' : 'Finitely many expected returns: the walk is transient and escapes with positive probability.', d <= 2 ? '帰還回数の期待値が無限大なので、歩行は再帰的です。' : '帰還回数の期待値が有限なので、歩行は一時的で、正の確率で逃げ去ります。']],
          ...(d <= 3 ? { set: { dim: d } } : {}),
        };
      }
      const m = 2 * r.int(1, 20) + 1, d = r.int(1, 3);
      return {
        q: [tx`For the simple random walk on $\mathbb Z^${d}$, what is $P(S_{${m}}=0)$?`, tx`$\mathbb Z^${d}$ 上の単純ランダムウォークで、$P(S_{${m}}=0)$ はいくつですか。`],
        a: { type: 'num', v: 0, tol: 1e-9 },
        hint: ['Look at the parity of the sum of the coordinates.', '座標の和の偶奇を見ます。'],
        sol: [['Every step changes the sum of the coordinates by $\\pm1$, so after an odd number of steps the sum is odd.', 'どのステップも座標の和を $\\pm1$ 変えるので、奇数ステップ後には和は奇数です。'], [tx`The origin has sum $0$, so $P(S_{${m}}=0)=0$: returns happen only at even times.`, tx`原点の和は $0$ なので $P(S_{${m}}=0)=0$ です。帰還は偶数時刻にしか起こりません。`]],
        set: { dim: d },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(1, 3), v = d === 1 ? 3 / 8 : d === 2 ? 9 / 64 : u3(2);
        return {
          q: [tx`Find $P(S_4=0)$ for the simple random walk on $\mathbb Z^${d}$.`, tx`$\mathbb Z^${d}$ 上の単純ランダムウォークの $P(S_4=0)$ を求めてください。`],
          a: { type: 'num', v, show: d === 1 ? '\\tfrac38' : d === 2 ? '\\tfrac9{64}' : '\\tfrac{90}{1296}' },
          hint: [d === 1 ? 'Count the paths with two steps right and two left.' : d === 2 ? 'Rotating the lattice by $45^\\circ$ makes the walk two independent 1D walks.' : 'Sum over how the four steps split among the three axes: two steps on one axis, or one back-and-forth on each of two axes.', d === 1 ? '右に2歩、左に2歩の経路を数えます。' : d === 2 ? '格子を $45^\\circ$ 回すと、歩行は2つの独立な1次元の歩行になります。' : '4歩を3つの軸にどう分けるかで和をとります。1つの軸で往復2組か、2つの軸で1往復ずつです。'],
          sol: d === 1 ? [[tx`$\binom42=6$ of the $2^4=16$ paths return.`, tx`$2^4=16$ 通りの経路のうち $\binom42=6$ 通りが戻ります。`], [tx`$P=6/16=3/8$.`, tx`$P=6/16=3/8$ です。`]]
            : d === 2 ? [[tx`$P(S_4=0)=\big[\binom42/16\big]^2=(3/8)^2$.`, tx`$P(S_4=0)=\big[\binom42/16\big]^2=(3/8)^2$ です。`], [tx`$=9/64\approx${n(9 / 64, 4)}$, smaller than on the line because both coordinates must return.`, tx`$=9/64\approx${n(9 / 64, 4)}$ で、両方の座標が戻らなければならないので直線より小さくなります。`]]
              : [[tx`Both steps on one axis there and back twice: $3\cdot\binom42=18$ paths; one round trip on each of two axes: $3\cdot4!=72$ paths.`, tx`1つの軸で2往復：$3\cdot\binom42=18$ 通り、2つの軸で1往復ずつ：$3\cdot4!=72$ 通りです。`], [tx`$P=90/6^4=90/1296\approx${n(v, 4)}$.`, tx`$P=90/6^4=90/1296\approx${n(v, 4)}$ です。`]],
          set: { dim: d },
        };
      }
      if (form === 1) {
        const back = r.int(0, 1);
        if (back) {
          const F = r.pick([0.25, 0.34, 0.5, 0.6, 0.75]);
          return {
            q: [tx`A walk returns to the origin with probability $F=${n(F)}$. What is the expected number of visits to the origin, counting time $0$?`, tx`ある歩行は確率 $F=${n(F)}$ で原点に戻ります。時刻 $0$ を含めて、原点への訪問回数の期待値はいくつですか。`],
            a: { type: 'num', v: 1 / (1 - F) },
            hint: ['After each visit, another follows with probability $F$, independently of the past.', '各訪問の後、過去とは独立に確率 $F$ でもう1回の訪問があります。'],
            sol: [[tx`The number of visits $V$ has $P(V=k)=F^{k-1}(1-F)$.`, tx`訪問回数 $V$ は $P(V=k)=F^{k-1}(1-F)$ を満たします。`], [tx`$E[V]=1/(1-F)=${n(1 / (1 - F), 4)}$, finite exactly when $F<1$.`, tx`$E[V]=1/(1-F)=${n(1 / (1 - F), 4)}$ で、$F<1$ のときちょうど有限です。`]],
          };
        }
        return {
          q: [tx`In three dimensions the expected number of visits to the origin, counting time $0$, is $G_3\approx${n(G3, 5)}$. Find the probability $F$ that the walk ever returns.`, tx`3次元では、時刻 $0$ を含めた原点への訪問回数の期待値は $G_3\approx${n(G3, 5)}$ です。歩行がいつか戻る確率 $F$ を求めてください。`],
          a: { type: 'num', v: 1 - 1 / G3, rel: 0.002 },
          hint: [tx`$G=1/(1-F)$.`, tx`$G=1/(1-F)$ です。`],
          sol: [[tx`$F=1-1/G_3=1-1/${n(G3, 5)}$.`, tx`$F=1-1/G_3=1-1/${n(G3, 5)}$ です。`], [tx`$F\approx${n(1 - 1 / G3, 4)}$: about two walks in three never come back.`, tx`$F\approx${n(1 - 1 / G3, 4)}$ で、およそ3本に2本の歩行は二度と戻りません。`]],
          set: { dim: 3 },
        };
      }
      const k = r.int(2, 7), v = binomHalf(k), d2 = r.chance(0.4);
      return {
        q: [tx`Find $P(S_{${2 * k}}=0)$ for the simple random walk on ${d2 ? '$\\mathbb Z^2$' : 'the line $\\mathbb Z$'}.`, tx`${d2 ? '$\\mathbb Z^2$' : '直線 $\\mathbb Z$'} 上の単純ランダムウォークの $P(S_{${2 * k}}=0)$ を求めてください。`],
        a: { type: 'num', v: d2 ? v * v : v, rel: 0.002 },
        hint: [tx`On the line, choose which $${k}$ of the $${2 * k}$ steps go right: $\binom{2k}{k}2^{-2k}$.${d2 ? ' On the plane, square it.' : ''}`, tx`直線では $${2 * k}$ 歩のうちどの $${k}$ 歩が右かを選び、$\binom{2k}{k}2^{-2k}$ です。${d2 ? '平面ではそれを2乗します。' : ''}`],
        sol: [[tx`$\binom{${2 * k}}{${k}}/4^{${k}}=${Math.round(v * 4 ** k)}/${4 ** k}=${n(v, 5)}$.`, tx`$\binom{${2 * k}}{${k}}/4^{${k}}=${Math.round(v * 4 ** k)}/${4 ** k}=${n(v, 5)}$ です。`], [d2 ? tx`Squared: $${n(v * v, 5)}$, roughly $1/(\pi k)$, whose sum diverges like $\ln n$.` : tx`This is roughly $1/\sqrt{\pi k}=${n(1 / Math.sqrt(Math.PI * k), 4)}$, whose sum diverges.`, d2 ? tx`2乗して $${n(v * v, 5)}$ で、およそ $1/(\pi k)$ です。その和は $\ln n$ のように発散します。` : tx`これはおよそ $1/\sqrt{\pi k}=${n(1 / Math.sqrt(Math.PI * k), 4)}$ で、その和は発散します。`]],
        set: { dim: d2 ? 2 : 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(1, 3);
        return {
          q: [tx`Stirling's formula gives $P(S_{2k}=0)\sim2\big(\tfrac{d}{4\pi k}\big)^{d/2}$. Write the leading term as a function of $k$ for $d=${d}$.`, tx`スターリングの公式から $P(S_{2k}=0)\sim2\big(\tfrac{d}{4\pi k}\big)^{d/2}$ です。$d=${d}$ のときの主要項を $k$ の関数として書いてください。`],
          a: { type: 'expr', v: `2*(${d}/(4*pi*k))^(${d}/2)`, vars: ['k'], dom: { k: [1, 50] }, lhs: [tx`$P(S_{2k}=0)\approx$`, tx`$P(S_{2k}=0)\approx$`] },
          hint: ['Substitute $d$ and simplify; for $d=1$ it is $1/\\sqrt{\\pi k}$.', '$d$ を代入して整理します。$d=1$ なら $1/\\sqrt{\\pi k}$ です。'],
          sol: [[d === 1 ? tx`$2(1/4\pi k)^{1/2}=1/\sqrt{\pi k}$.` : d === 2 ? tx`$2\cdot\tfrac{2}{4\pi k}=\tfrac1{\pi k}$.` : tx`$2\big(\tfrac{3}{4\pi k}\big)^{3/2}$.`, d === 1 ? tx`$2(1/4\pi k)^{1/2}=1/\sqrt{\pi k}$ です。` : d === 2 ? tx`$2\cdot\tfrac{2}{4\pi k}=\tfrac1{\pi k}$ です。` : tx`$2\big(\tfrac{3}{4\pi k}\big)^{3/2}$ です。`], [tx`The series $\sum_k$ of this ${d <= 2 ? 'diverges' : 'converges'}, so the walk is ${d <= 2 ? 'recurrent' : 'transient'}.`, tx`この項の級数 $\sum_k$ は${d <= 2 ? '発散' : '収束'}するので、歩行は${d <= 2 ? '再帰的' : '一時的'}です。`]],
          set: { dim: d },
        };
      }
      if (form === 1) {
        const N = r.pick([400, 1000, 2000, 4000]);
        const v = Math.sqrt(2 * N / Math.PI);
        return {
          q: [tx`On the line, $G(n)=\sum_{k\le n}P(S_k=0)\approx\sqrt{2n/\pi}$. Estimate the expected number of visits to the origin within $n=${N}$ steps.`, tx`直線上では $G(n)=\sum_{k\le n}P(S_k=0)\approx\sqrt{2n/\pi}$ です。$n=${N}$ ステップ以内の原点への訪問回数の期待値を見積もってください。`],
          a: { type: 'num', v, rel: 0.02 },
          hint: [tx`Sum $1/\sqrt{\pi k}$ over $k\le n/2$: the integral of $k^{-1/2}$ is $2\sqrt k$.`, tx`$k\le n/2$ について $1/\sqrt{\pi k}$ を足します。$k^{-1/2}$ の積分は $2\sqrt k$ です。`],
          sol: [[tx`$\sum_{k\le n/2}\frac1{\sqrt{\pi k}}\approx\frac{2\sqrt{n/2}}{\sqrt\pi}=\sqrt{2n/\pi}$.`, tx`$\sum_{k\le n/2}\frac1{\sqrt{\pi k}}\approx\frac{2\sqrt{n/2}}{\sqrt\pi}=\sqrt{2n/\pi}$ です。`], [tx`$\sqrt{2\cdot${N}/\pi}\approx${n(v, 4)}$ visits: unbounded growth, so returns never stop.`, tx`$\sqrt{2\cdot${N}/\pi}\approx${n(v, 4)}$ 回です。際限なく増えるので、帰還は決して止まりません。`]],
          set: { dim: 1, steps: N },
        };
      }
      const k = r.int(1, 3), v = u3(k);
      return {
        q: [tx`In three dimensions $P(S_{2k}=0)=\binom{2k}{k}4^{-k}\sum_{i+j+l=k}\big(\tfrac{k!}{i!\,j!\,l!\,3^k}\big)^2$. Evaluate it for $k=${k}$.`, tx`3次元では $P(S_{2k}=0)=\binom{2k}{k}4^{-k}\sum_{i+j+l=k}\big(\tfrac{k!}{i!\,j!\,l!\,3^k}\big)^2$ です。$k=${k}$ のときの値を求めてください。`],
        a: { type: 'num', v, rel: 0.002 },
        hint: ['List the triples $(i,j,l)$ with $i+j+l=k$; each counts the round trips along one axis.', '$i+j+l=k$ となる組 $(i,j,l)$ を書き出します。それぞれが1つの軸に沿った往復の数です。'],
        sol: [[tx`$\binom{${2 * k}}{${k}}4^{-${k}}=${n(binomHalf(k), 5)}$, and the sum over triples is $${n(v / binomHalf(k), 5)}$.`, tx`$\binom{${2 * k}}{${k}}4^{-${k}}=${n(binomHalf(k), 5)}$ で、組についての和は $${n(v / binomHalf(k), 5)}$ です。`], [tx`$P(S_{${2 * k}}=0)\approx${n(v, 5)}$, already falling like $k^{-3/2}$, fast enough for the series to converge.`, tx`$P(S_{${2 * k}}=0)\approx${n(v, 5)}$ で、すでに $k^{-3/2}$ のように減っており、級数が収束するのに十分な速さです。`]],
        set: { dim: 3 },
      };
    },
  ];

  /* ---------- 6. ergodic theorem, mixing, PageRank ---------- */
  function prIter(links, alpha) {
    const N = links.length; let v = new Array(N).fill(1 / N);
    for (let it = 0; it < 2000; it++) {
      const w = new Array(N).fill((1 - alpha) / N);
      links.forEach((out, i) => { if (out.length) out.forEach((j) => { w[j] += alpha * v[i] / out.length; }); else for (let j = 0; j < N; j++) w[j] += alpha * v[i] / N; });
      v = w;
    }
    return v;
  }
  Q['mc-pagerank'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.int(4, 10), m = r.int(1, 4), a = r.pick([0.5, 0.75, 0.8, 0.85, 0.9]), v = a / m + (1 - a) / N;
        return {
          q: [tx`A web has $N=${N}$ pages and damping $\alpha=${n(a)}$. Page $i$ has $${m}$ outgoing link${m > 1 ? 's' : ''}, one of them to page $j$. Find the Google-matrix entry $G_{ij}$.`, tx`ページ数 $N=${N}$、減衰係数 $\alpha=${n(a)}$ のウェブがあります。ページ $i$ には $${m}$ 本の外向きリンクがあり、その1本がページ $j$ へ向かいます。Google 行列の成分 $G_{ij}$ を求めてください。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: [tx`Follow a link (probability $\alpha$, split among the links) or jump uniformly (probability $1-\alpha$, split among all pages).`, tx`リンクをたどる（確率 $\alpha$ をリンクで等分）か、一様に跳ぶ（確率 $1-\alpha$ を全ページで等分）かのどちらかです。`],
          sol: [[tx`$G_{ij}=\alpha/${m}+(1-\alpha)/${N}=${n(a / m, 4)}+${n((1 - a) / N, 4)}$.`, tx`$G_{ij}=\alpha/${m}+(1-\alpha)/${N}=${n(a / m, 4)}+${n((1 - a) / N, 4)}$ です。`], [tx`$G_{ij}=${n(v, 4)}$. Even a page with no link from $i$ gets $${n((1 - a) / N, 4)}>0$, which is what makes $G$ irreducible.`, tx`$G_{ij}=${n(v, 4)}$ です。$i$ からリンクのないページも $${n((1 - a) / N, 4)}>0$ を受け取り、これが $G$ を既約にしています。`]],
          set: { alpha: a },
        };
      }
      if (form === 1) {
        let x, y; do { x = r.shuffle([r.int(1, 6), r.int(1, 6), r.int(1, 6)]); y = r.shuffle([r.int(1, 6), r.int(1, 6), r.int(1, 6)]); } while (x.join() === y.join());
        const sx = x.reduce((s, t) => s + t, 0), sy = y.reduce((s, t) => s + t, 0), mu = x.map((t) => t / sx), nu = y.map((t) => t / sy);
        const d = 0.5 * mu.reduce((s, t, i) => s + Math.abs(t - nu[i]), 0);
        return {
          q: [tx`Find the total variation distance between $\mu=(${mu.map((t) => n(t, 3)).join(',\\ ')})$ and $\nu=(${nu.map((t) => n(t, 3)).join(',\\ ')})$.`, tx`$\mu=(${mu.map((t) => n(t, 3)).join(',\\ ')})$ と $\nu=(${nu.map((t) => n(t, 3)).join(',\\ ')})$ の全変動距離を求めてください。`],
          a: { type: 'num', v: d, tol: 0.003 },
          hint: [tx`$\|\mu-\nu\|_{TV}=\tfrac12\sum_j|\mu_j-\nu_j|$.`, tx`$\|\mu-\nu\|_{TV}=\tfrac12\sum_j|\mu_j-\nu_j|$ です。`],
          sol: [[tx`The absolute differences are $${mu.map((t, i) => n(Math.abs(t - nu[i]), 3)).join(',\\ ')}$.`, tx`差の絶対値は $${mu.map((t, i) => n(Math.abs(t - nu[i]), 3)).join(',\\ ')}$ です。`], [tx`Half their sum is $${n(d, 3)}$: the largest difference in probability the two give to any event.`, tx`その和の半分は $${n(d, 3)}$ で、2つの分布がある事象に与える確率の差の最大値です。`]],
        };
      }
      const N = r.int(3, 12);
      return {
        q: [tx`In a web of $N=${N}$ pages, the surfer is on a page with no outgoing links. What is the probability that the next page is any particular page, whatever $\alpha$ is?`, tx`$N=${N}$ ページのウェブで、閲覧者が外向きリンクのないページにいます。$\alpha$ によらず、次のページが特定のある1ページである確率はいくつですか。`],
        a: { type: 'num', v: 1 / N, show: `\\tfrac1{${N}}` },
        hint: ['A dangling page is treated as linking to every page.', 'リンクのないページは、すべてのページにリンクしているものとして扱います。'],
        sol: [[tx`Following a link means a uniform choice: $\alpha/${N}$; jumping is also uniform: $(1-\alpha)/${N}$.`, tx`リンクをたどることは一様な選択 $\alpha/${N}$ で、跳躍も一様 $(1-\alpha)/${N}$ です。`], [tx`Together $1/${N}$: the row of a dangling page is uniform.`, tx`合わせて $1/${N}$ で、リンクのないページの行は一様です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([0.5, 0.7, 0.8, 0.85, 0.9, 0.95]), e = r.pick([0.25, 0.1, 0.01, 0.001]), k = Math.ceil(Math.log(e) / Math.log(a) - 1e-12);
        return {
          q: [tx`The distance to PageRank satisfies $\|\mu_n-\pi\|_{TV}\le\alpha^n$. With $\alpha=${n(a)}$, after how many steps is it guaranteed to be at most $${n(e)}$?`, tx`ページランクまでの距離は $\|\mu_n-\pi\|_{TV}\le\alpha^n$ を満たします。$\alpha=${n(a)}$ のとき、何ステップ後に $${n(e)}$ 以下になることが保証されますか。`],
          a: { type: 'int', v: k },
          hint: [tx`Solve $\alpha^n\le\varepsilon$: $n\ge\ln\varepsilon/\ln\alpha$.`, tx`$\alpha^n\le\varepsilon$ を解くと $n\ge\ln\varepsilon/\ln\alpha$ です。`],
          sol: [[tx`$\ln${n(e)}/\ln${n(a)}=${n(Math.log(e) / Math.log(a), 4)}$.`, tx`$\ln${n(e)}/\ln${n(a)}=${n(Math.log(e) / Math.log(a), 4)}$ です。`], [tx`So $n=${k}$ steps suffice from any start; the bound depends on $\alpha$, not on the size of the web.`, tx`したがってどの出発点からも $n=${k}$ ステップで十分です。この上界はウェブの大きさではなく $\alpha$ で決まります。`]],
          ...(a >= 0.5 && k <= 40 ? { set: { alpha: a, steps: k } } : {}),
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 0.6, 0.75, 0.85, 0.9]), v = 1 / (2 + a);
        return {
          q: [tx`A two-page web: page $1$ links to page $2$, and page $2$ has no links. With damping $\alpha=${n(a)}$, find the PageRank $\pi_1$.`, tx`2ページのウェブで、ページ $1$ はページ $2$ にリンクし、ページ $2$ にはリンクがありません。減衰係数 $\alpha=${n(a)}$ のとき、ページランク $\pi_1$ を求めてください。`],
          a: { type: 'num', v, rel: 0.002 },
          hint: [tx`Page $1$ receives only jumps: $(1-\alpha)/2$ from page $1$ and $\tfrac12$ from the dangling page $2$.`, tx`ページ $1$ が受け取るのは跳躍だけで、ページ $1$ から $(1-\alpha)/2$、リンクのないページ $2$ から $\tfrac12$ です。`],
          sol: [[tx`$\pi_1=\pi_1\frac{1-\alpha}2+\pi_2\cdot\frac12$ with $\pi_2=1-\pi_1$.`, tx`$\pi_2=1-\pi_1$ として $\pi_1=\pi_1\frac{1-\alpha}2+\pi_2\cdot\frac12$ です。`], [tx`So $\pi_1(1+\tfrac\alpha2)=\tfrac12$ and $\pi_1=\frac1{2+\alpha}=${n(v, 4)}$: the page that is linked to gets the larger share.`, tx`したがって $\pi_1(1+\tfrac\alpha2)=\tfrac12$ で $\pi_1=\frac1{2+\alpha}=${n(v, 4)}$ です。リンクされている側のページが大きな割合を得ます。`]],
          set: { alpha: a },
        };
      }
      const p = r.step(0.1, 0.9, 0.1), q = r.step(0.1, 0.9, 0.1), f = [r.int(0, 5), r.int(0, 5)];
      const pi = q / (p + q), avg = pi * f[0] + (1 - pi) * f[1];
      return {
        q: [tx`A two-state chain moves $A\to B$ with probability $${n(p)}$ and $B\to A$ with probability $${n(q)}$. It earns $${f[0]}$ per step in $A$ and $${f[1]}$ per step in $B$. What is the long-run average earning per step?`, tx`2状態の連鎖が確率 $${n(p)}$ で $A\to B$、確率 $${n(q)}$ で $B\to A$ と移ります。$A$ では1ステップあたり $${f[0]}$、$B$ では $${f[1]}$ を得ます。長期的な1ステップあたりの平均の稼ぎはいくつですか。`],
        a: { type: 'num', v: avg, rel: 0.002 },
        hint: ['By the ergodic theorem the time average equals the average under the stationary distribution.', 'エルゴード定理により、時間平均は定常分布での平均に等しくなります。'],
        sol: [[tx`$\pi=\big(\tfrac{q}{p+q},\tfrac{p}{p+q}\big)=(${n(pi, 4)},\ ${n(1 - pi, 4)})$.`, tx`$\pi=\big(\tfrac{q}{p+q},\tfrac{p}{p+q}\big)=(${n(pi, 4)},\ ${n(1 - pi, 4)})$ です。`], [tx`Average $=${n(pi, 4)}\cdot${f[0]}+${n(1 - pi, 4)}\cdot${f[1]}=${n(avg, 4)}$, almost surely, whatever the start.`, tx`平均 $=${n(pi, 4)}\cdot${f[0]}+${n(1 - pi, 4)}\cdot${f[1]}=${n(avg, 4)}$ で、出発点によらず確率 $1$ でこの値になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        return {
          q: [tx`For the two-page web where page $1$ links to page $2$ and page $2$ has no links, write $\pi_1$ as a function of the damping $a=\alpha$.`, tx`ページ $1$ がページ $2$ にリンクし、ページ $2$ にリンクがない2ページのウェブで、$\pi_1$ を減衰係数 $a=\alpha$ の関数として書いてください。`],
          a: { type: 'expr', v: '1/(2+a)', vars: ['a'], dom: { a: [0.1, 0.95] }, lhs: ['$\\pi_1(a) =$', '$\\pi_1(a) =$'] },
          hint: [tx`Balance the probability flowing into page $1$ with $\pi_1$ itself.`, tx`ページ $1$ に流れ込む確率と $\pi_1$ 自身をつり合わせます。`],
          sol: [[tx`Inflow to page $1$: $\pi_1\frac{1-a}2+(1-\pi_1)\frac12$.`, tx`ページ $1$ への流入は $\pi_1\frac{1-a}2+(1-\pi_1)\frac12$ です。`], [tx`Setting it equal to $\pi_1$ gives $\pi_1=\frac1{2+a}$: from $\tfrac12$ at $a=0$ down to $\tfrac13$ as $a\to1$.`, tx`それを $\pi_1$ に等しいとおくと $\pi_1=\frac1{2+a}$ です。$a=0$ では $\tfrac12$ で、$a\to1$ で $\tfrac13$ まで下がります。`]],
        };
      }
      if (form === 1) {
        const a = r.pick([0.5, 0.7, 0.85, 0.9]), ask = r.int(0, 2), v = prIter([[1], [2], [0, 1]], a)[ask];
        return {
          q: [tx`Three pages: $1\to2$, $2\to3$, and $3$ links to both $1$ and $2$. With $\alpha=${n(a)}$, find the PageRank of page $${ask + 1}$.`, tx`3つのページで、$1\to2$、$2\to3$、$3$ は $1$ と $2$ の両方にリンクしています。$\alpha=${n(a)}$ のとき、ページ $${ask + 1}$ のページランクを求めてください。`],
          a: { type: 'num', v, rel: 0.004 },
          hint: [tx`Write $\pi_j=\frac{1-\alpha}3+\alpha\sum_{i\to j}\pi_i/\text{out}(i)$ for each page and solve.`, tx`各ページについて $\pi_j=\frac{1-\alpha}3+\alpha\sum_{i\to j}\pi_i/\text{out}(i)$ と書いて解きます。`],
          sol: [[tx`$\pi_1=c+\tfrac\alpha2\pi_3$, $\pi_2=c+\alpha\pi_1+\tfrac\alpha2\pi_3$, $\pi_3=c+\alpha\pi_2$, with $c=\frac{1-\alpha}3$.`, tx`$c=\frac{1-\alpha}3$ として $\pi_1=c+\tfrac\alpha2\pi_3$、$\pi_2=c+\alpha\pi_1+\tfrac\alpha2\pi_3$、$\pi_3=c+\alpha\pi_2$ です。`], [tx`Solving gives $\pi_${ask + 1}\approx${n(v, 4)}$${ask === 0 ? ': page 1 receives only half of page 3, so it ranks lowest.' : '.'}`, tx`解くと $\pi_${ask + 1}\approx${n(v, 4)}$ です。${ask === 0 ? 'ページ 1 はページ 3 の半分しか受け取らないので、順位が最も低くなります。' : ''}`]],
        };
      }
      const a = r.pick([0.5, 0.6, 0.75, 0.85, 0.9, 0.95]), k = Math.ceil(Math.log(4) / Math.log(1 / a) - 1e-12);
      return {
        q: [tx`Using only $\|\mu_n-\pi\|_{TV}\le\alpha^n$, give an upper bound for the mixing time $t_{\rm mix}(1/4)$ of a Google chain with $\alpha=${n(a)}$, on any web.`, tx`$\|\mu_n-\pi\|_{TV}\le\alpha^n$ だけを使って、$\alpha=${n(a)}$ の Google 連鎖の混合時間 $t_{\rm mix}(1/4)$ の上界を、どんなウェブについても成り立つ形で求めてください。`],
        a: { type: 'int', v: k },
        hint: [tx`The first $n$ with $\alpha^n\le\tfrac14$.`, tx`$\alpha^n\le\tfrac14$ となる最初の $n$ です。`],
        sol: [[tx`$n\ge\ln4/\ln(1/\alpha)=${n(Math.log(4) / Math.log(1 / a), 4)}$.`, tx`$n\ge\ln4/\ln(1/\alpha)=${n(Math.log(4) / Math.log(1 / a), 4)}$ です。`], [tx`So $t_{\rm mix}(1/4)\le${k}$; for the six pages in the figure the true value is at most this, often smaller.`, tx`したがって $t_{\rm mix}(1/4)\le${k}$ です。図の6ページでは実際の値はこれ以下で、もっと小さいことも多くあります。`]],
        set: { alpha: a },
      };
    },
  ];
})();
