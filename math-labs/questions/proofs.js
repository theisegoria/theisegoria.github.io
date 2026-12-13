'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;

  /* ---------------- shared mathematics (generators do not load the topic module) ---------------- */
  const isqrt = (x) => { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r--; while ((r + 1) * (r + 1) <= x) r++; return r; };
  const isSquare = (x) => isqrt(x) ** 2 === x;
  const isPrime = (x) => { if (x < 2) return false; for (let d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; };
  const divisorCount = (x) => { let c = 0; for (let d = 1; d * d <= x; d++) if (x % d === 0) c += d * d === x ? 1 : 2; return c; };
  const sumTwo = (x) => { for (let u = 0; 2 * u * u <= x; u++) if (isSquare(x - u * u)) return true; return false; };
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const pay = (a, b, m) => { for (let j = Math.floor(m / b); j >= 0; j--) if ((m - j * b) % a === 0) return [(m - j * b) / a, j]; return null; };
  const imp = (p, q) => !p || q;
  const FORMS = [(p, q) => imp(p, q), (p, q) => imp(q, p), (p, q) => imp(!q, !p), (p, q) => imp(!p, !q)];
  const FT = ['P \\Rightarrow Q', 'Q \\Rightarrow P', '\\neg Q \\Rightarrow \\neg P', '\\neg P \\Rightarrow \\neg Q'];
  const FN = [['the statement', '元の命題'], ['the converse', '逆'], ['the contrapositive', '対偶'], ['the inverse', '裏']];
  // the six pairs of the experiment: P, Q, and their negations in words
  const PAIRS = [
    { P: (x) => x % 4 === 0, Q: (x) => x % 2 === 0, p: ['$4 \\mid n$', '$4 \\mid n$'], np: ['$4 \\nmid n$', '$4 \\nmid n$'], q: ['$n$ is even', '$n$ が偶数'], nq: ['$n$ is odd', '$n$ が奇数'] },
    { P: (x) => x % 2 === 0, Q: (x) => x % 2 === 0, p: ['$n^2$ is even', '$n^2$ が偶数'], np: ['$n^2$ is odd', '$n^2$ が奇数'], q: ['$n$ is even', '$n$ が偶数'], nq: ['$n$ is odd', '$n$ が奇数'] },
    { P: isPrime, Q: (x) => x % 2 === 1, p: ['$n$ is prime', '$n$ が素数'], np: ['$n$ is not prime', '$n$ が素数でない'], q: ['$n$ is odd', '$n$ が奇数'], nq: ['$n$ is even', '$n$ が偶数'] },
    { P: (x) => x % 2 === 1, Q: (x) => (x * x - 1) % 8 === 0, p: ['$n$ is odd', '$n$ が奇数'], np: ['$n$ is even', '$n$ が偶数'], q: ['$8 \\mid n^2 - 1$', '$8 \\mid n^2 - 1$'], nq: ['$8 \\nmid n^2 - 1$', '$8 \\nmid n^2 - 1$'] },
    { P: isSquare, Q: (x) => divisorCount(x) % 2 === 1, p: ['$n$ is a perfect square', '$n$ が平方数'], np: ['$n$ is not a perfect square', '$n$ が平方数でない'], q: ['$n$ has an odd number of divisors', '$n$ の約数の個数が奇数'], nq: ['$n$ has an even number of divisors', '$n$ の約数の個数が偶数'] },
    { P: (x) => x % 4 === 3, Q: (x) => !sumTwo(x), p: ['$n \\equiv 3 \\pmod 4$', '$n \\equiv 3 \\pmod 4$'], np: ['$n \\not\\equiv 3 \\pmod 4$', '$n \\not\\equiv 3 \\pmod 4$'], q: ['$n$ is not a sum of two squares', '$n$ が二つの平方数の和でない'], nq: ['$n$ is a sum of two squares', '$n$ が二つの平方数の和'] },
  ];
  const counter = (pi, f, N) => { const out = [], Pr = PAIRS[pi]; for (let x = 1; x <= N; x++) if (!FORMS[f](Pr.P(x), Pr.Q(x))) out.push(x); return out; };
  // "If A, then B." in both languages
  const sent = (A, B) => [`If ${A[0]}, then ${B[0]}.`, `「${A[1]}」ならば「${B[1]}」。`];
  const formSent = (pi, f) => { const Pr = PAIRS[pi]; return [sent(Pr.p, Pr.q), sent(Pr.q, Pr.p), sent(Pr.nq, Pr.np), sent(Pr.np, Pr.nq)][f]; };
  const TFw = (x) => (x ? ['true', '真'] : ['false', '偽']);

  /* ---------------- pf-implication ---------------- */
  Q['pf-implication'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.chance(0.5), q = r.chance(0.5), f = r.int(0, 3), val = FORMS[f](p, q);
        const ante = [p, q, !q, !p][f], cons = [q, p, !p, !q][f];
        return {
          q: [`Suppose $P$ is ${TFw(p)[0]} and $Q$ is ${TFw(q)[0]}. Is $${FT[f]}$ true or false?`, `$P$ が${TFw(p)[1]}、$Q$ が${TFw(q)[1]}だとします。$${FT[f]}$ は真ですか、偽ですか。`],
          a: { type: 'choice', opts: [['True', '真'], ['False', '偽']], v: val ? 0 : 1, fixed: true },
          hint: ['An implication is false in exactly one case: the hypothesis is true and the conclusion is false.', '含意が偽になるのは、仮定が真で結論が偽という一つの場合だけです。'],
          sol: [[`The hypothesis of $${FT[f]}$ is ${TFw(ante)[0]} and its conclusion is ${TFw(cons)[0]}.`, `$${FT[f]}$ の仮定は${TFw(ante)[1]}、結論は${TFw(cons)[1]}です。`],
            [val ? (ante ? 'A true hypothesis with a true conclusion makes the implication true.' : 'With a false hypothesis the implication is true no matter what the conclusion is: it is vacuously true.') : 'A true hypothesis with a false conclusion is the one case that makes an implication false.',
              val ? (ante ? '仮定も結論も真なので、含意は真です。' : '仮定が偽なら、結論が何であっても含意は真です。これを空虚な真といいます。') : '仮定が真で結論が偽というのが、含意を偽にする唯一の場合です。']],
          set: { form: f },
        };
      }
      if (form === 1) {
        const pi = r.int(0, 5), target = r.pick([1, 2, 3]);
        const s = formSent(pi, 0);
        return {
          q: [`Statement: ${s[0]} Which sentence is ${FN[target][0]}?`, `命題：${s[1]} ${FN[target][1]}はどれですか。`],
          a: { type: 'choice', opts: [0, 1, 2, 3].map((f) => formSent(pi, f)), v: target },
          hint: ['Converse: swap the two parts. Inverse: negate both. Contrapositive: swap and negate.', '逆は前後を入れ替え、裏は両方を否定し、対偶は入れ替えたうえで両方を否定します。'],
          sol: [[`Write the statement as $P \\Rightarrow Q$ with $P$: ${PAIRS[pi].p[0]} and $Q$: ${PAIRS[pi].q[0]}.`, `命題を $P \\Rightarrow Q$ と書きます。$P$：${PAIRS[pi].p[1]}、$Q$：${PAIRS[pi].q[1]} です。`],
            [`${FN[target][0][0].toUpperCase() + FN[target][0].slice(1)} is $${FT[target]}$: ${formSent(pi, target)[0]}`, `${FN[target][1]}は $${FT[target]}$ です：${formSent(pi, target)[1]}`],
            [target === 2 ? 'It is equivalent to the statement, so proving it proves the statement.' : 'It is not equivalent to the statement: it can be true when the statement is false, or the other way round.',
              target === 2 ? 'これは元の命題と同値なので、これを証明すれば元の命題が証明されます。' : 'これは元の命題と同値ではありません。元の命題が偽でもこちらが真だったり、その逆だったりします。']],
          set: { pair: pi, form: target },
        };
      }
      const cases = [];
      for (let pi = 0; pi < 6; pi++) for (let f = 0; f < 4; f++) { const c = counter(pi, f, 120); if (c.length) cases.push([pi, f, c[0]]); }
      const [pi, f, ce] = r.pick(cases), s = formSent(pi, f), N = Math.max(20, Math.ceil(ce / 10) * 10);
      return {
        q: [`Find the smallest positive integer $n$ that is a counterexample to: ${s[0]}`, `次の命題の反例となる最小の正の整数 $n$ を求めてください：${s[1]}`],
        a: { type: 'int', v: ce },
        hint: ['A counterexample makes the hypothesis true and the conclusion false. Try $n = 1, 2, 3, \\dots$ in order.', '反例とは、仮定を真に、結論を偽にする $n$ です。$n = 1, 2, 3, \\dots$ と順に試します。'],
        sol: [[`For every $n < ${ce}$ either the hypothesis is false or the conclusion is true, so none of them is a counterexample.`, `$n < ${ce}$ ではどれも、仮定が偽か結論が真なので、反例ではありません。`],
          [`At $n = ${ce}$ the hypothesis holds and the conclusion fails, so this single number refutes the statement for all $n$.`, `$n = ${ce}$ では仮定が成り立ち、結論が成り立ちません。この一つの数だけで、すべての $n$ についての主張が否定されます。`]],
        set: { pair: pi, form: f, N },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pi = r.int(0, 5), f = r.int(0, 3), N = r.step(20, 120, 10), c = counter(pi, f, N);
        return {
          q: [`Among $1 \\le n \\le ${N}$, how many integers are counterexamples to ${FN[f][0]} of "${formSent(pi, 0)[0]}"?`, `命題「${PAIRS[pi].p[1]}」ならば「${PAIRS[pi].q[1]}」の${FN[f][1]}について、$1 \\le n \\le ${N}$ の範囲に反例はいくつありますか。`],
          a: { type: 'int', v: c.length },
          hint: [`${FN[f][0][0].toUpperCase() + FN[f][0].slice(1)} is $${FT[f]}$; it fails exactly where its hypothesis is true and its conclusion false.`, `${FN[f][1]}は $${FT[f]}$ で、仮定が真で結論が偽のところでだけ破れます。`],
          sol: [[`${FN[f][0][0].toUpperCase() + FN[f][0].slice(1)} is $${FT[f]}$, so a counterexample has ${f === 0 || f === 2 ? '$P$ true and $Q$ false' : '$Q$ true and $P$ false'}.`, `${FN[f][1]}は $${FT[f]}$ なので、反例では${f === 0 || f === 2 ? ' $P$ が真で $Q$ が偽' : ' $Q$ が真で $P$ が偽'}です。`],
            [c.length ? `Those $n$ are ${c.slice(0, 8).join(', ')}${c.length > 8 ? ', ...' : ''}: ${c.length} in all.` : 'No integer in the range has that combination, so there are none.', c.length ? `該当する $n$ は ${c.slice(0, 8).join(', ')}${c.length > 8 ? ', ...' : ''} で、全部で ${c.length} 個です。` : 'この範囲にその組合せの整数はないので、0 個です。'],
            [f === 0 || f === 2 ? 'The statement and its contrapositive always have the same counterexamples.' : 'The converse and the inverse always have the same counterexamples.', f === 0 || f === 2 ? '元の命題と対偶の反例はいつも同じです。' : '逆と裏の反例はいつも同じです。']],
          set: { pair: pi, form: f, N },
        };
      }
      if (form === 1) {
        const pi = r.int(0, 5), Pr = PAIRS[pi];
        return {
          q: [`What is the negation of "for every positive integer $n$, if ${Pr.p[0]}, then ${Pr.q[0]}"?`, `「すべての正の整数 $n$ について、「${Pr.p[1]}」ならば「${Pr.q[1]}」」の否定はどれですか。`],
          a: { type: 'choice', opts: [
            [`There is an $n$ such that ${Pr.p[0]} and ${Pr.nq[0]}.`, `「${Pr.p[1]}」かつ「${Pr.nq[1]}」を満たす $n$ が存在する。`],
            [`For every $n$, if ${Pr.p[0]}, then ${Pr.nq[0]}.`, `すべての $n$ について、「${Pr.p[1]}」ならば「${Pr.nq[1]}」。`],
            [`There is an $n$ such that ${Pr.np[0]} and ${Pr.q[0]}.`, `「${Pr.np[1]}」かつ「${Pr.q[1]}」を満たす $n$ が存在する。`],
            [`For every $n$, if ${Pr.np[0]}, then ${Pr.nq[0]}.`, `すべての $n$ について、「${Pr.np[1]}」ならば「${Pr.nq[1]}」。`]], v: 0 },
          hint: ['The negation of "for all $n$, $A(n)$" is "there is an $n$ with not $A(n)$", and not $(P \\Rightarrow Q)$ is $P \\land \\neg Q$.', '「すべての $n$ で $A(n)$」の否定は「$A(n)$ でない $n$ が存在する」で、$P \\Rightarrow Q$ の否定は $P \\land \\neg Q$ です。'],
          sol: [['Negating a universal statement gives an existential one: $\\neg \\forall n\\, A(n) \\equiv \\exists n\\, \\neg A(n)$.', '全称命題を否定すると存在命題になります：$\\neg \\forall n\\, A(n) \\equiv \\exists n\\, \\neg A(n)$。'],
            ['$P \\Rightarrow Q$ is false exactly when $P$ is true and $Q$ is false, so $\\neg(P \\Rightarrow Q) \\equiv P \\land \\neg Q$.', '$P \\Rightarrow Q$ が偽になるのは $P$ が真で $Q$ が偽のときだけなので、$\\neg(P \\Rightarrow Q) \\equiv P \\land \\neg Q$ です。'],
            ['So the negation asserts that a counterexample exists, which is exactly what one exhibits to disprove the statement.', 'つまり否定は「反例が存在する」という主張で、命題を否定するときに示すものそのものです。']],
          set: { pair: pi, form: 0 },
        };
      }
      const pi = r.int(0, 5), Pr = PAIRS[pi], c = r.int(0, 3), m = r.int(11, 97);
      const toM = (t) => t.replace(/\bn\b/g, 'm');
      const known = [Pr.q, Pr.nq, Pr.p, Pr.np][c].map(toM), knownJ = known[1];
      const ans = [4, 1, 2, 4][c];
      return {
        q: [`A theorem says: for every $n$, if ${Pr.p[0]}, then ${Pr.q[0]}. For a particular integer $m$ you know only that ${known[0]}. Using this theorem and nothing else, what follows?`, `定理：すべての $n$ について「${Pr.p[1]}」ならば「${Pr.q[1]}」。ある整数 $m$ について、${knownJ}ということだけがわかっています。この定理だけを使うと、何が結論できますか。`],
        a: { type: 'choice', opts: [['$P(m)$ is true', '$P(m)$ は真'], ['$P(m)$ is false', '$P(m)$ は偽'], ['$Q(m)$ is true', '$Q(m)$ は真'], ['$Q(m)$ is false', '$Q(m)$ は偽'], ['Nothing new follows', '新しいことは何も結論できない']], v: ans, fixed: true },
        hint: ['From $P \\Rightarrow Q$ you may go forward from $P$ (modus ponens) or backward from $\\neg Q$ (the contrapositive). Nothing else is licensed.', '$P \\Rightarrow Q$ からは、$P$ から前へ進む（前件肯定）か、$\\neg Q$ から後ろへ戻る（対偶）かのどちらかしかできません。'],
        sol: [[`Write $P(m)$: ${toM(Pr.p[0])} and $Q(m)$: ${toM(Pr.q[0])}. You know ${['$Q(m)$', '$\\neg Q(m)$', '$P(m)$', '$\\neg P(m)$'][c]}.`, `$P(m)$：${toM(Pr.p[1])}、$Q(m)$：${toM(Pr.q[1])} とします。わかっているのは ${['$Q(m)$', '$\\neg Q(m)$', '$P(m)$', '$\\neg P(m)$'][c]} です。`],
          [[`Concluding $P(m)$ from $Q(m)$ is the fallacy of affirming the consequent: $Q$ can be true for other reasons.`, `$Q(m)$ から $P(m)$ を結論するのは後件肯定の誤りです。$Q$ はほかの理由で真になりえます。`],
            [`The contrapositive $\\neg Q \\Rightarrow \\neg P$ is equivalent to the theorem, so $\\neg Q(m)$ gives $\\neg P(m)$.`, `対偶 $\\neg Q \\Rightarrow \\neg P$ は定理と同値なので、$\\neg Q(m)$ から $\\neg P(m)$ が出ます。`],
            ['This is modus ponens: from $P(m)$ and $P \\Rightarrow Q$ we get $Q(m)$.', 'これは前件肯定です。$P(m)$ と $P \\Rightarrow Q$ から $Q(m)$ が出ます。'],
            [`Concluding $\\neg Q(m)$ from $\\neg P(m)$ is the fallacy of denying the antecedent: that would be the inverse, which is not equivalent.`, `$\\neg P(m)$ から $\\neg Q(m)$ を結論するのは前件否定の誤りです。それは裏で、同値ではありません。`]][c]],
        set: { pair: pi, form: [1, 2, 0, 3][c] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const pi = r.int(0, 5), f = r.pick([0, 1]), N = r.step(20, 120, 10), c = counter(pi, f, N);
        const Pr = PAIRS[pi]; let vac = 0; for (let x = 1; x <= N; x++) if (!(f === 0 ? Pr.P(x) : Pr.Q(x))) vac++;
        return {
          q: [`For how many $n$ with $1 \\le n \\le ${N}$ is the sentence $${FT[f]}$ true, where $P(n)$: ${Pr.p[0]} and $Q(n)$: ${Pr.q[0]}?`, `$P(n)$：${Pr.p[1]}、$Q(n)$：${Pr.q[1]} とします。$1 \\le n \\le ${N}$ のうち、文 $${FT[f]}$ が真になる $n$ はいくつありますか。`],
          a: { type: 'int', v: N - c.length },
          hint: ['Count the $n$ where it fails and subtract. Do not forget the $n$ that make the hypothesis false: there the implication is true.', '破れる $n$ を数えて引きます。仮定を偽にする $n$ を忘れないでください。そこでは含意は真です。'],
          sol: [[`$${FT[f]}$ fails only when ${f === 0 ? '$P(n)$ is true and $Q(n)$ false' : '$Q(n)$ is true and $P(n)$ false'}: that happens for ${c.length} values of $n$.`, `$${FT[f]}$ が破れるのは${f === 0 ? ' $P(n)$ が真で $Q(n)$ が偽' : ' $Q(n)$ が真で $P(n)$ が偽'}のときだけで、それは ${c.length} 個の $n$ です。`],
            [`Of the remaining ${N - c.length}, ${vac} are true only vacuously, because the hypothesis is false there.`, `残りの ${N - c.length} 個のうち ${vac} 個は、仮定が偽なので空虚に真です。`],
            [`So the sentence is true for $${N} - ${c.length} = ${N - c.length}$ values of $n$.`, `したがって文が真になるのは $${N} - ${c.length} = ${N - c.length}$ 個の $n$ です。`]],
          set: { pair: pi, form: f, N },
        };
      }
      if (form === 1) {
        const pi = r.int(0, 5), N = r.step(20, 120, 10), s = counter(pi, 0, N).length === 0, cv = counter(pi, 1, N).length === 0, v = s && cv ? 0 : s ? 1 : cv ? 2 : 3;
        return {
          q: [`Consider $P(n)$: ${PAIRS[pi].p[0]} and $Q(n)$: ${PAIRS[pi].q[0]}, for $1 \\le n \\le ${N}$. Which describes the statement $P \\Rightarrow Q$ and its converse on this range?`, `$1 \\le n \\le ${N}$ で、$P(n)$：${PAIRS[pi].p[1]}、$Q(n)$：${PAIRS[pi].q[1]} とします。この範囲で、命題 $P \\Rightarrow Q$ とその逆について正しいのはどれですか。`],
          a: { type: 'choice', opts: [['Both hold: $P \\Leftrightarrow Q$', '両方成り立つ：$P \\Leftrightarrow Q$'], ['The statement holds, the converse fails', '元の命題は成り立ち、逆は成り立たない'], ['The converse holds, the statement fails', '逆は成り立ち、元の命題は成り立たない'], ['Both fail', 'どちらも成り立たない']], v, fixed: true },
          hint: ['Look for an $n$ with $P$ true and $Q$ false, and separately for one with $Q$ true and $P$ false.', '$P$ が真で $Q$ が偽の $n$ と、$Q$ が真で $P$ が偽の $n$ を別々に探します。'],
          sol: [[s ? 'No $n$ in range has $P$ true and $Q$ false, so the statement holds there.' : `$n = ${counter(pi, 0, N)[0]}$ has $P$ true and $Q$ false, so the statement fails.`, s ? '範囲内に $P$ が真で $Q$ が偽の $n$ はないので、元の命題は成り立ちます。' : `$n = ${counter(pi, 0, N)[0]}$ では $P$ が真で $Q$ が偽なので、元の命題は成り立ちません。`],
            [cv ? 'No $n$ in range has $Q$ true and $P$ false, so the converse holds there.' : `$n = ${counter(pi, 1, N)[0]}$ has $Q$ true and $P$ false, so the converse fails.`, cv ? '範囲内に $Q$ が真で $P$ が偽の $n$ はないので、逆は成り立ちます。' : `$n = ${counter(pi, 1, N)[0]}$ では $Q$ が真で $P$ が偽なので、逆は成り立ちません。`],
            ['A statement and its converse are independent: each needs its own proof or its own counterexample.', '命題とその逆は互いに独立で、それぞれに証明か反例が必要です。']],
          set: { pair: pi, form: 1, N },
        };
      }
      // logical equivalence
      const F = [
        ['\\neg P \\lor Q', (p, q) => !p || q], ['\\neg Q \\Rightarrow \\neg P', (p, q) => q || !p], ['P \\land \\neg Q', (p, q) => p && !q], ['\\neg(P \\Rightarrow Q)', (p, q) => p && !q],
        ['Q \\Rightarrow P', (p, q) => !q || p], ['\\neg P \\Rightarrow \\neg Q', (p, q) => p || !q], ['P \\lor \\neg Q', (p, q) => p || !q], ['P \\Rightarrow Q', (p, q) => !p || q],
        ['(P \\Rightarrow Q) \\land (Q \\Rightarrow P)', (p, q) => p === q], ['(P \\land Q) \\lor (\\neg P \\land \\neg Q)', (p, q) => p === q], ['\\neg P \\land Q', (p, q) => !p && q], ['\\neg(Q \\Rightarrow P)', (p, q) => !p && q],
        ['P \\land Q', (p, q) => p && q], ['P \\lor Q', (p, q) => p || q],
      ];
      const mask = (fn) => [[1, 1], [1, 0], [0, 1], [0, 0]].reduce((s, [p, q], i) => s + (fn(!!p, !!q) ? 1 << i : 0), 0);
      const withPartner = F.map((x, i) => i).filter((i) => F.some((y, j) => j !== i && mask(y[1]) === mask(F[i][1])));
      const ti = r.pick(withPartner), tm = mask(F[ti][1]);
      const right = r.pick(F.map((x, j) => j).filter((j) => j !== ti && mask(F[j][1]) === tm));
      const wrong = r.sample(F.map((x, j) => j).filter((j) => mask(F[j][1]) !== tm).filter((j, k, arr) => arr.findIndex((z) => mask(F[z][1]) === mask(F[j][1])) === k), 3);
      const opts = [right, ...wrong].map((j) => [`$${F[j][0]}$`, `$${F[j][0]}$`]);
      const rows = [[1, 1], [1, 0], [0, 1], [0, 0]].filter(([p, q]) => F[ti][1](!!p, !!q)).map(([p, q]) => `(${p ? 'T' : 'F'}, ${q ? 'T' : 'F'})`);
      return {
        q: [`Which formula is logically equivalent to $${F[ti][0]}$?`, `$${F[ti][0]}$ と論理的に同値な式はどれですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Two formulas are equivalent when they have the same truth value in all four rows $(P, Q)$.', '二つの式が同値なのは、四つの行 $(P, Q)$ のすべてで真偽が一致するときです。'],
        sol: [[`$${F[ti][0]}$ is true exactly in the rows $(P, Q) = $ ${rows.join(', ') || 'none'}.`, `$${F[ti][0]}$ が真になるのはちょうど行 $(P, Q) = $ ${rows.join(', ') || 'なし'} です。`],
          [`$${F[right][0]}$ is true in exactly the same rows; each of the other options differs in at least one row.`, `$${F[right][0]}$ もまったく同じ行で真になります。ほかの選択肢は少なくとも一つの行で異なります。`],
          ['Equivalent formulas can replace each other anywhere in a proof, which is why rewriting $P \\Rightarrow Q$ as $\\neg Q \\Rightarrow \\neg P$ is a legitimate move.', '同値な式は証明のどこでも互いに置き換えられます。$P \\Rightarrow Q$ を $\\neg Q \\Rightarrow \\neg P$ と書き換えてよいのはこのためです。']],
      };
    },
  ];

  /* ---------------- pf-induction ---------------- */
  const COPRIME = []; for (let a = 3; a <= 7; a++) for (let b = 4; b <= 9; b++) if (a < b && gcd(a, b) === 1) COPRIME.push([a, b]);
  const SUMS = [
    ['k', 'n*(n+1)/2', '\\frac{n(n+1)}{2}', (k) => k],
    ['2k - 1', 'n^2', 'n^2', (k) => 2 * k - 1],
    ['k^2', 'n*(n+1)*(2*n+1)/6', '\\frac{n(n+1)(2n+1)}{6}', (k) => k * k],
    ['k(k+1)', 'n*(n+1)*(n+2)/3', '\\frac{n(n+1)(n+2)}{3}', (k) => k * (k + 1)],
    ['k^3', '(n*(n+1)/2)^2', '\\left(\\frac{n(n+1)}{2}\\right)^2', (k) => k ** 3],
    ['\\frac{1}{k(k+1)}', 'n/(n+1)', '\\frac{n}{n+1}', (k) => 1 / (k * (k + 1))],
    ['3^{k-1}', '(3^n-1)/2', '\\frac{3^n - 1}{2}', (k) => 3 ** (k - 1)],
  ];
  const repTex = (a, b, m) => { const p = pay(a, b, m); if (!p) return null; const t = []; if (p[0]) t.push(`${p[0]} \\cdot ${a}`); if (p[1]) t.push(`${p[1]} \\cdot ${b}`); return t.join(' + ') || '0'; };
  Q['pf-induction'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(1, 5), S = 2 ** k, cnt = (4 ** k - 1) / 3;
        return {
          q: [`How many L-trominoes tile a $${S} \\times ${S}$ board with one square removed?`, `1 マス欠けた $${S} \\times ${S}$ の盤を敷き詰めるには、L 字形トロミノがいくつ必要ですか。`],
          a: { type: 'int', v: cnt },
          hint: ['Each tromino covers 3 squares, and the board has one square fewer than $4^n$.', 'トロミノ 1 個は 3 マスを覆い、盤のマスの数は $4^n$ より 1 少ないです。'],
          sol: [[`The board has $${S}^2 - 1 = ${S * S - 1}$ squares to cover.`, `覆うべきマスは $${S}^2 - 1 = ${S * S - 1}$ 個です。`],
            [`Each tromino covers 3, so $${S * S - 1} / 3 = ${cnt}$ trominoes. The induction shows such a tiling exists; the count alone does not.`, `1 個が 3 マスを覆うので $${S * S - 1} / 3 = ${cnt}$ 個です。敷き詰めが存在することを示すのは帰納法で、個数だけでは示せません。`]],
          set: { mode: 0, n: k },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick(COPRIME), g = a * b - a - b, m = r.int(1, g + 6), rep = repTex(a, b, m);
        return {
          q: [`With unlimited stamps of ${a} and ${b} cents, can you pay exactly ${m} cents?`, `${a} 円と ${b} 円の切手がいくらでもあるとき、ちょうど ${m} 円を払えますか。`],
          a: { type: 'choice', opts: [['Yes', 'はい'], ['No', 'いいえ']], v: rep ? 0 : 1, fixed: true },
          hint: [`Try $${m} - ${b}j$ for $j = 0, 1, 2, \\dots$ and ask whether it is a multiple of ${a}.`, `$j = 0, 1, 2, \\dots$ について $${m} - ${b}j$ が ${a} の倍数かどうかを調べます。`],
          sol: rep ? [[`$${m} = ${rep}$.`, `$${m} = ${rep}$ です。`], ['One explicit representation is a complete proof of an existence claim.', '存在の主張は、具体的な表し方を一つ示せば完全に証明されます。']]
            : [[`None of $${m} - ${b}j$ for $0 \\le j \\le ${Math.floor(m / b)}$ is a non-negative multiple of ${a}.`, `$0 \\le j \\le ${Math.floor(m / b)}$ のどの $${m} - ${b}j$ も、${a} の非負の倍数ではありません。`], ['Checking every possible number of large stamps rules out all representations, so the answer is no.', '大きい切手の枚数をすべて調べたので、表し方は一つもありません。']],
          set: { mode: 1, a, b },
        };
      }
      const k = r.int(3, 40);
      return {
        q: [`Compute $1 + 3 + 5 + \\dots + ${2 * k - 1}$, the sum of the first ${k} odd numbers.`, `最初の ${k} 個の奇数の和 $1 + 3 + 5 + \\dots + ${2 * k - 1}$ を求めてください。`],
        a: { type: 'int', v: k * k },
        hint: ['Compute the first few sums: 1, 4, 9, 16. The pattern is proved by induction: adding $2n + 1$ turns $n^2$ into $(n+1)^2$.', '最初のいくつかを計算すると 1, 4, 9, 16 です。この規則は帰納法で証明できます：$n^2$ に $2n + 1$ を足すと $(n+1)^2$ になります。'],
        sol: [['Claim: $1 + 3 + \\dots + (2n - 1) = n^2$. Base: $n = 1$ gives $1 = 1^2$.', '主張：$1 + 3 + \\dots + (2n - 1) = n^2$。基底：$n = 1$ では $1 = 1^2$ です。'],
          ['Step: if the sum of the first $n$ odd numbers is $n^2$, adding the next one gives $n^2 + 2n + 1 = (n+1)^2$.', '帰納段階：最初の $n$ 個の和が $n^2$ なら、次の奇数を足すと $n^2 + 2n + 1 = (n+1)^2$ になります。'],
          [`So the sum is $${k}^2 = ${k * k}$.`, `したがって和は $${k}^2 = ${k * k}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick(COPRIME), g = a * b - a - b;
        return {
          q: [`Stamps come in ${a} and ${b} cents. What is the largest amount that cannot be paid exactly?`, `切手は ${a} 円と ${b} 円の 2 種類です。ちょうどには払えない最大の金額はいくらですか。`],
          a: { type: 'int', v: g },
          hint: ['For coprime $a, b$ the answer is $ab - a - b$. Check that this amount fails and the next $a$ amounts succeed.', '互いに素な $a, b$ では答えは $ab - a - b$ です。この金額が払えず、次の $a$ 個が払えることを確かめます。'],
          sol: [[`$ab - a - b = ${a * b} - ${a} - ${b} = ${g}$, and no $${g} - ${b}j$ is a non-negative multiple of ${a}.`, `$ab - a - b = ${a * b} - ${a} - ${b} = ${g}$ で、どの $${g} - ${b}j$ も ${a} の非負の倍数ではありません。`],
            [`The ${a} amounts $${g + 1}, \\dots, ${g + a}$ can all be paid: ${Array.from({ length: a }, (_, i) => `$${g + 1 + i} = ${repTex(a, b, g + 1 + i)}$`).join(', ')}.`, `${a} 個の金額 $${g + 1}, \\dots, ${g + a}$ はすべて払えます：${Array.from({ length: a }, (_, i) => `$${g + 1 + i} = ${repTex(a, b, g + 1 + i)}$`).join('、')}。`],
            [`These are the base cases of a strong induction with step $n - ${a} \\to n$, so every amount above ${g} can be paid.`, `これらは段階 $n - ${a} \\to n$ をもつ強い帰納法の基底なので、${g} を超える金額はすべて払えます。`]],
          set: { mode: 1, a, b, n0: g + 1 },
        };
      }
      if (form === 1) {
        const k = r.int(2, 5), j = r.int(0, k - 1), S = 2 ** k, ask = r.int(0, 1);
        const v = ask === 0 ? 4 ** j : 4 * (4 ** (k - 1) - 1) / 3;
        return {
          q: ask === 0 ? [`In the recursive tiling of a $${S} \\times ${S}$ board, the top-level step places one tromino (level 0). How many trominoes are placed at level ${j}?`, `$${S} \\times ${S}$ の盤の再帰的な敷き詰めでは、最上段の段階で 1 個のトロミノを置きます（段階 0）。段階 ${j} で置かれるトロミノはいくつですか。`]
            : [`After the inductive step places the central tromino on a $${S} \\times ${S}$ board, how many trominoes do the four $${S / 2} \\times ${S / 2}$ quarter boards need in total?`, `$${S} \\times ${S}$ の盤で帰納段階が中央のトロミノを置いたあと、四つの $${S / 2} \\times ${S / 2}$ の区画には合わせていくつのトロミノが必要ですか。`],
          a: { type: 'int', v },
          hint: ask === 0 ? ['Each step splits every board into four, and each of those boards receives one central tromino.', '各段階で盤はそれぞれ四つに分かれ、分かれた盤のそれぞれに中央のトロミノが 1 個置かれます。'] : ['Each quarter is a board of side $2^{n-1}$ with one square missing.', 'どの区画も、1 マス欠けた一辺 $2^{n-1}$ の盤です。'],
          sol: ask === 0 ? [[`At level ${j} there are $4^{${j}}$ boards of side $${S / 2 ** j}$.`, `段階 ${j} には一辺 $${S / 2 ** j}$ の盤が $4^{${j}}$ 個あります。`], [`Each gets one tromino, so $4^{${j}} = ${v}$. Summing $4^0 + \\dots + 4^{${k - 1}}$ gives $(4^{${k}} - 1)/3$, the total.`, `それぞれに 1 個ずつなので $4^{${j}} = ${v}$ 個です。$4^0 + \\dots + 4^{${k - 1}}$ を足すと全体の $(4^{${k}} - 1)/3$ になります。`]]
            : [[`Each quarter needs $(4^{${k - 1}} - 1)/3 = ${(4 ** (k - 1) - 1) / 3}$ trominoes by the induction hypothesis.`, `帰納法の仮定により、各区画には $(4^{${k - 1}} - 1)/3 = ${(4 ** (k - 1) - 1) / 3}$ 個が必要です。`], [`Four quarters: $4 \\cdot ${(4 ** (k - 1) - 1) / 3} = ${v}$. Adding the central one gives $${v + 1} = (4^{${k}} - 1)/3$, as it must.`, `四つの区画で $4 \\cdot ${(4 ** (k - 1) - 1) / 3} = ${v}$ 個です。中央の 1 個を足すと $${v + 1} = (4^{${k}} - 1)/3$ となり、つじつまが合います。`]],
          set: { mode: 0, n: k },
        };
      }
      const [term, v, tex, fn] = r.pick(SUMS), vals = [1, 2, 3, 4].map((m) => { let s = 0; for (let k = 1; k <= m; k++) s += fn(k); return s; });
      return {
        q: [`Find a closed form for $S(n) = \\sum_{k=1}^{n} ${term}$. (Its first values are $${vals.map((x) => n(x)).join(', ')}$.)`, `$S(n) = \\sum_{k=1}^{n} ${term}$ の閉じた式を求めてください（最初の値は $${vals.map((x) => n(x)).join(', ')}$ です）。`],
        a: { type: 'expr', v, vars: ['n'], dom: { n: [1, 6] }, lhs: ['$S(n)$', '$S(n)$'] },
        hint: ['Guess from the first values, then check the inductive step: $S(n+1) = S(n) + (\\text{the } (n+1)\\text{th term})$.', '最初の値から推測し、帰納段階 $S(n+1) = S(n) + (n+1 \\text{ 番目の項})$ を確かめます。'],
        sol: [[`Guess $S(n) = ${tex}$; it matches $S(1), \\dots, S(4)$.`, `$S(n) = ${tex}$ と推測します。$S(1), \\dots, S(4)$ と一致します。`],
          ['Base: $n = 1$ holds. Step: assume it for $n$, add the $(n+1)$th term and simplify to the same formula with $n + 1$ in place of $n$.', '基底：$n = 1$ で成り立ちます。帰納段階：$n$ で成り立つと仮定し、$n+1$ 番目の項を足して整理すると、$n$ を $n+1$ に置き換えた同じ式になります。'],
          ['By induction the formula holds for every $n \\ge 1$. Matching finitely many values suggested it; only the inductive step proves it.', '帰納法により、この式はすべての $n \\ge 1$ で成り立ちます。有限個の値の一致は手がかりにすぎず、証明するのは帰納段階です。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.pick(COPRIME); let miss = 0; for (let m = 0; m <= a * b; m++) if (!pay(a, b, m)) miss++;
        return {
          q: [`With stamps of ${a} and ${b} cents, how many positive amounts cannot be paid exactly?`, `${a} 円と ${b} 円の切手で、ちょうどには払えない正の金額はいくつありますか。`],
          a: { type: 'int', v: miss },
          hint: ['Sylvester: for coprime $a, b$ exactly half of $0, 1, \\dots, ab - a - b$ can be paid.', 'シルベスターの定理：互いに素な $a, b$ では、$0, 1, \\dots, ab - a - b$ のちょうど半分が払えます。'],
          sol: [[`Every amount above $ab - a - b = ${a * b - a - b}$ can be paid, so only $0, \\dots, ${a * b - a - b}$ need checking.`, `$ab - a - b = ${a * b - a - b}$ を超える金額はすべて払えるので、調べるのは $0, \\dots, ${a * b - a - b}$ だけです。`],
            [`Exactly half of those ${a * b - a - b + 1} amounts fail: $(a-1)(b-1)/2 = ${(a - 1) * (b - 1)} / 2 = ${miss}$.`, `その ${a * b - a - b + 1} 個のちょうど半分が払えません：$(a-1)(b-1)/2 = ${(a - 1) * (b - 1)} / 2 = ${miss}$。`],
            ['The halving comes from the pairing $m \\leftrightarrow ab - a - b - m$: exactly one of each pair can be paid.', '半分になるのは、対 $m \\leftrightarrow ab - a - b - m$ のちょうど一方だけが払えるからです。']],
          set: { mode: 1, a, b },
        };
      }
      if (form === 1) {
        const [a, b] = r.pick(COPRIME), g = a * b - a - b, n0 = g + 1;
        return {
          q: [`A student proves "every amount $n \\ge ${n0}$ can be paid with ${a}- and ${b}-cent stamps" by strong induction: base cases $${n0}, \\dots, ${n0 + a - 2}$ (that is, ${a - 1} of them), and the step "if $n - ${a}$ can be paid, so can $n$" for $n > ${n0 + a - 2}$. At which $n$ does the argument first break?`, `ある学生が「$n \\ge ${n0}$ のどの金額も ${a} 円と ${b} 円の切手で払える」を強い帰納法で証明しました。基底は $${n0}, \\dots, ${n0 + a - 2}$ の ${a - 1} 個、帰納段階は $n > ${n0 + a - 2}$ について「$n - ${a}$ が払えるなら $n$ も払える」です。議論が最初に破綻するのはどの $n$ ですか。`],
          a: { type: 'int', v: n0 + a - 1 },
          hint: ['The step for $n$ uses the claim for $n - a$. Is that number covered by a base case or by an earlier step?', '$n$ についての段階は $n - a$ についての主張を使います。その数は基底か、それより前の段階で扱われていますか。'],
          sol: [[`The step for $n = ${n0 + a - 1}$ uses $n - ${a} = ${n0 - 1}$, which is below the claimed range.`, `$n = ${n0 + a - 1}$ の段階は $n - ${a} = ${n0 - 1}$ を使いますが、これは主張の範囲より下です。`],
            [`In fact $${n0 - 1} = ab - a - b$ cannot be paid at all, so that step has nothing to stand on.`, `しかも $${n0 - 1} = ab - a - b$ はまったく払えないので、この段階には足場がありません。`],
            [`A step that reaches back ${a} places needs ${a} base cases. The claim is true, but this proof is not; adding the base case $${n0 + a - 1} = ${repTex(a, b, n0 + a - 1)}$ repairs it.`, `${a} 個前までさかのぼる段階には、${a} 個の基底が必要です。主張は正しいのですが、この証明は正しくありません。基底 $${n0 + a - 1} = ${repTex(a, b, n0 + a - 1)}$ を加えれば直ります。`]],
          set: { mode: 1, a, b, n0 },
        };
      }
      const which = r.int(0, 2), k = r.int(3, 9);
      const flawed = [
        [`"All horses in any set of $n$ horses have the same color." Base $n = 1$ is clear. Step: from a set of $n + 1$ horses remove one horse; the other $n$ share a color. Remove a different horse; those $n$ share a color too. The two groups overlap, so all $n + 1$ share a color.`,
          `「$n$ 頭の馬からなるどんな集まりでも、すべての馬は同じ色である。」基底 $n = 1$ は明らか。帰納段階：$n + 1$ 頭から 1 頭除くと、残りの $n$ 頭は同じ色。別の 1 頭を除いても、その $n$ 頭は同じ色。二つの組は重なるので、$n + 1$ 頭すべてが同じ色。`, 1],
        [`"$n = n + ${k}$ for every integer $n \\ge 1$." Step: if $n = n + ${k}$, then adding 1 to both sides gives $n + 1 = (n + 1) + ${k}$. Hence the claim holds for all $n$.`,
          `「すべての整数 $n \\ge 1$ について $n = n + ${k}$。」帰納段階：$n = n + ${k}$ なら、両辺に 1 を足して $n + 1 = (n + 1) + ${k}$。よってすべての $n$ で成り立つ。`, 0],
        [`"$${k}^n \\le ${k}n$ for every $n \\ge 1$." Base: $${k}^1 = ${k} \\le ${k}$. Step: if $${k}^n \\le ${k}n$, then $${k}^{n+1} = ${k} \\cdot ${k}^n \\le ${k} \\cdot ${k}n$, and this is $\\le ${k}(n + 1)$.`,
          `「すべての $n \\ge 1$ について $${k}^n \\le ${k}n$。」基底：$${k}^1 = ${k} \\le ${k}$。帰納段階：$${k}^n \\le ${k}n$ なら $${k}^{n+1} = ${k} \\cdot ${k}^n \\le ${k} \\cdot ${k}n$ で、これは $\\le ${k}(n + 1)$。`, 2],
      ][which];
      const opts = [['There is no base case', '基底がない'], ['The step fails for one particular $n$ (from $n = 1$ to $n = 2$)', '特定の $n$（$n = 1$ から $n = 2$）で段階が破れる'], ['An inequality in the step is false', '段階の中の不等式が誤り'], ['Nothing: the proof is correct', 'どこも誤りでない：証明は正しい']];
      return {
        q: [`Find the flaw: ${flawed[0]}`, `誤りを見つけてください：${flawed[1]}`],
        a: { type: 'choice', opts, v: flawed[2], fixed: true },
        hint: ['Check the base case, then check that the step is valid for every $n$, including the smallest one.', '基底を確かめ、次に段階が最小の $n$ も含めてすべての $n$ で正しいかを確かめます。'],
        sol: [[['For $n + 1 = 2$ the two groups are $\\{h_2\\}$ and $\\{h_1\\}$, which do not overlap, so nothing links the two colors.', '$n + 1 = 2$ のとき二つの組は $\\{h_2\\}$ と $\\{h_1\\}$ で、重なりません。二つの色をつなぐものは何もありません。'],
          [`The step is valid, but nothing ever starts the chain: $1 = 1 + ${k}$ is false. A step without a base case proves nothing.`, `段階は正しいのですが、連鎖を始めるものがありません。$1 = 1 + ${k}$ は偽です。基底のない段階は何も証明しません。`],
          [`$${k} \\cdot ${k}n = ${k * k}n$ is larger than $${k}(n + 1) = ${k}n + ${k}$ for $n \\ge 1$, so the last inequality is false.`, `$n \\ge 1$ では $${k} \\cdot ${k}n = ${k * k}n$ は $${k}(n + 1) = ${k}n + ${k}$ より大きいので、最後の不等式は偽です。`]][which],
          [['The claim is false (two horses of different colors), and the proof breaks at exactly one domino: $P(1) \\Rightarrow P(2)$.', '主張は偽です（色の違う 2 頭の馬）。証明はちょうど一つのドミノ $P(1) \\Rightarrow P(2)$ で破れています。'],
            ['The claim is false for every $n$; every domino would fall if one did, but none is pushed.', '主張はどの $n$ でも偽です。一つ倒れればすべて倒れるはずですが、どれも押されていません。'],
            [`The claim already fails at $n = 2$: $${k}^2 = ${k * k} > ${2 * k}$.`, `主張は $n = 2$ ですでに破れています：$${k}^2 = ${k * k} > ${2 * k}$。`]][which]],
      };
    },
  ];

  /* ---------------- pf-descent ---------------- */
  const KS = [2, 3, 5, 7, 4];
  const chain = (k, a, b) => {
    const m = isqrt(k), st = [[a, b]];
    for (;;) { const [x, y] = st[st.length - 1], b2 = x - m * y; if (b2 <= 0 || b2 >= y || st.length > 40) break; st.push([Math.abs(k * y - m * x), b2]); }
    return st;
  };
  const PELL2 = [[3, 2], [7, 5], [17, 12], [41, 29], [99, 70]];
  const nonSquares = []; for (let k = 2; k <= 60; k++) if (!isSquare(k)) nonSquares.push(k);
  // a pair (a, b) inside the wedge m b < a < (m + 1) b, within the controls' range
  const wedgePair = (r, k) => { const m = isqrt(k); for (;;) { const b = r.int(2, Math.min(70, Math.floor(99 / (m + 1)))), a = r.int(m * b + 1, (m + 1) * b - 1); if (a <= 99) return [a, b]; } };
  Q['pf-descent'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const b = r.int(2, 40), a = r.int(b + 1, Math.min(99, 2 * b - 1)), d = a * a - 2 * b * b;
        return {
          q: [`Compute the defect $a^2 - 2b^2$ for $(a, b) = (${a}, ${b})$.`, `$(a, b) = (${a}, ${b})$ について、欠損 $a^2 - 2b^2$ を計算してください。`],
          a: { type: 'int', v: d },
          hint: ['A solution of $a^2 = 2b^2$ would have defect 0.', '$a^2 = 2b^2$ の解なら欠損は 0 になるはずです。'],
          sol: [[`$${a}^2 - 2 \\cdot ${b}^2 = ${a * a} - ${2 * b * b} = ${d}$.`, `$${a}^2 - 2 \\cdot ${b}^2 = ${a * a} - ${2 * b * b} = ${d}$ です。`],
            [`It is not 0, so $${a}/${b}$ is not $\\sqrt2$; ${Math.abs(d) === 1 ? 'a defect of $\\pm 1$ is as close as integers can get.' : 'the descent will reveal this after finitely many steps.'}`, `0 ではないので $${a}/${b}$ は $\\sqrt2$ ではありません。${Math.abs(d) === 1 ? '欠損 $\\pm 1$ は整数で達成できる最小のずれです。' : '降下を続けると、有限段でこのことがはっきりします。'}`]],
          set: { k: 0, a, b },
        };
      }
      if (form === 1) {
        const [a, b] = wedgePair(r, 2);
        return {
          q: [`Apply one descent step for $\\sqrt2$, $(a, b) \\mapsto (2b - a,\\ a - b)$, to $(${a}, ${b})$.`, `$\\sqrt2$ の降下の段階 $(a, b) \\mapsto (2b - a,\\ a - b)$ を $(${a}, ${b})$ に一度適用してください。`],
          a: { type: 'tuple', v: [2 * b - a, a - b], labels: ["$a'$", "$b'$"] },
          hint: ['In the picture, $2b - a$ is the side of the doubly covered square and $a - b$ the side of an uncovered one.', '図では $2b - a$ が二重に覆われた正方形の一辺、$a - b$ が覆われない正方形の一辺です。'],
          sol: [[`$a' = 2 \\cdot ${b} - ${a} = ${2 * b - a}$ and $b' = ${a} - ${b} = ${a - b}$.`, `$a' = 2 \\cdot ${b} - ${a} = ${2 * b - a}$、$b' = ${a} - ${b} = ${a - b}$ です。`],
            [`Since $${b} < ${a} < ${2 * b}$, both are positive and $b' < b$: the new pair is strictly smaller.`, `$${b} < ${a} < ${2 * b}$ なので、どちらも正で $b' < b$ です。新しい組は真に小さくなります。`]],
          set: { k: 0, a, b },
        };
      }
      const k = r.pick(nonSquares.filter((x) => x > 2)), m = isqrt(k);
      return {
        q: [`What is $m = \\lfloor \\sqrt{${k}} \\rfloor$, the integer used in the descent step for $\\sqrt{${k}}$?`, `$\\sqrt{${k}}$ の降下の段階で使う整数 $m = \\lfloor \\sqrt{${k}} \\rfloor$ はいくつですか。`],
        a: { type: 'int', v: m },
        hint: ['Find the consecutive squares on either side of the number.', 'その数をはさむ連続した二つの平方数を探します。'],
        sol: [[`$${m}^2 = ${m * m} < ${k} < ${(m + 1) ** 2} = ${m + 1}^2$, so $${m} < \\sqrt{${k}} < ${m + 1}$.`, `$${m}^2 = ${m * m} < ${k} < ${(m + 1) ** 2} = ${m + 1}^2$ なので $${m} < \\sqrt{${k}} < ${m + 1}$ です。`],
          ['Both inequalities are strict because the number is not a perfect square, and the descent needs exactly that.', 'その数は平方数でないので、どちらの不等式も厳密です。降下が必要とするのはまさにこのことです。']],
        ...(KS.includes(k) ? { set: { k: KS.indexOf(k) } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const useP = r.chance(0.6), [a, b] = useP ? r.pick(PELL2) : wedgePair(r, 2), c = chain(2, a, b);
        return {
          q: [`Starting from $(${a}, ${b})$, repeat $(a, b) \\mapsto (2b - a,\\ a - b)$ while the new $b$ stays strictly between 0 and the old $b$. How many steps are made?`, `$(${a}, ${b})$ から、新しい $b$ が 0 と前の $b$ の間（両端を除く）にある限り $(a, b) \\mapsto (2b - a,\\ a - b)$ を繰り返します。何段進みますか。`],
          a: { type: 'int', v: c.length - 1 },
          hint: ['Write out the chain; it ends when $a - b$ is $0$ or not smaller than $b$.', '鎖を書き出します。$a - b$ が 0 になるか、$b$ より小さくなくなったら終わりです。'],
          sol: [[`The chain is ${c.map(([x, y]) => `$(${x}, ${y})$`).join(', ')}.`, `鎖は ${c.map(([x, y]) => `$(${x}, ${y})$`).join('、')} です。`],
            [`From $(${c[c.length - 1][0]}, ${c[c.length - 1][1]})$ the next $b$ would be $${c[c.length - 1][0] - c[c.length - 1][1]}$, which is not allowed, so there are ${c.length - 1} steps.`, `$(${c[c.length - 1][0]}, ${c[c.length - 1][1]})$ の次の $b$ は $${c[c.length - 1][0] - c[c.length - 1][1]}$ で許されないので、${c.length - 1} 段です。`],
            ['The chain had to stop because these pairs are not solutions: a true solution would allow a step forever.', 'これらの組は解ではないので、鎖は止まるしかありませんでした。本当の解なら段階はいつまでも続けられるはずです。']],
          set: { k: 0, a, b },
        };
      }
      if (form === 1) {
        const k = r.pick([3, 5, 7]), m = isqrt(k), [a, b] = wedgePair(r, k), a2 = k * b - m * a, b2 = a - m * b, ask = r.int(0, 1), d = a * a - k * b * b;
        return {
          q: ask === 0 ? [`The descent step for $\\sqrt{${k}}$ is $(a, b) \\mapsto (${k}b - ${m}a,\\ a - ${m}b)$. Apply it to $(${a}, ${b})$.`, `$\\sqrt{${k}}$ の降下の段階は $(a, b) \\mapsto (${k}b - ${m}a,\\ a - ${m}b)$ です。$(${a}, ${b})$ に適用してください。`]
            : [`For $(a, b) = (${a}, ${b})$ the defect is $a^2 - ${k}b^2 = ${d}$. What is the defect $a'^2 - ${k}b'^2$ of the pair after one step $(${k}b - ${m}a,\\ a - ${m}b)$?`, `$(a, b) = (${a}, ${b})$ の欠損は $a^2 - ${k}b^2 = ${d}$ です。一段 $(${k}b - ${m}a,\\ a - ${m}b)$ 進んだ組の欠損 $a'^2 - ${k}b'^2$ はいくらですか。`],
          a: ask === 0 ? { type: 'tuple', v: [a2, b2], labels: ["$a'$", "$b'$"] } : { type: 'int', v: a2 * a2 - k * b2 * b2 },
          hint: ask === 0 ? ['Substitute directly.', 'そのまま代入します。'] : [`Expanding shows $a'^2 - ${k}b'^2 = (m^2 - k)(a^2 - ${k}b^2)$.`, `展開すると $a'^2 - ${k}b'^2 = (m^2 - k)(a^2 - ${k}b^2)$ となります。`],
          sol: [[`$a' = ${k} \\cdot ${b} - ${m} \\cdot ${a} = ${a2}$, $b' = ${a} - ${m} \\cdot ${b} = ${b2}$.`, `$a' = ${k} \\cdot ${b} - ${m} \\cdot ${a} = ${a2}$、$b' = ${a} - ${m} \\cdot ${b} = ${b2}$ です。`],
            [`The defect becomes $(${m * m} - ${k}) \\cdot (${d}) = ${(m * m - k) * d}$, which you can confirm: $${a2}^2 - ${k} \\cdot ${b2}^2 = ${a2 * a2 - k * b2 * b2}$.`, `欠損は $(${m * m} - ${k}) \\cdot (${d}) = ${(m * m - k) * d}$ になります。確かめると $${a2}^2 - ${k} \\cdot ${b2}^2 = ${a2 * a2 - k * b2 * b2}$ です。`],
            ['A defect of 0 would therefore stay 0 at every step, which is what makes the descent endless for a genuine solution.', 'したがって欠損 0 はどの段階でも 0 のままです。本当の解なら降下が終わらないのはこのためです。']],
          set: { k: KS.indexOf(k), a, b },
        };
      }
      const k = r.pick(nonSquares.filter((x) => x <= 30)), m = isqrt(k), side = r.int(0, 1);
      return {
        q: [`In the proof that $\\sqrt{${k}}$ is irrational, suppose $a^2 = ${k}b^2$ with positive integers $a, b$ and put $b' = a - ${m}b$. Which fact gives ${side === 0 ? "$b' > 0$" : "$b' < b$"}?`, `$\\sqrt{${k}}$ が無理数であることの証明で、正の整数 $a, b$ が $a^2 = ${k}b^2$ を満たすと仮定し、$b' = a - ${m}b$ とおきます。${side === 0 ? "$b' > 0$" : "$b' < b$"} を保証するのはどの事実ですか。`],
        a: { type: 'choice', opts: [
          [side === 0 ? `$a > ${m}b$, because $a^2 = ${k}b^2 > ${m * m}b^2$` : `$a < ${m + 1}b$, because $a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2$`, side === 0 ? `$a^2 = ${k}b^2 > ${m * m}b^2$ より $a > ${m}b$` : `$a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2$ より $a < ${m + 1}b$`],
          [side === 0 ? `$a < ${m + 1}b$, because $a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2$` : `$a > ${m}b$, because $a^2 = ${k}b^2 > ${m * m}b^2$`, side === 0 ? `$a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2$ より $a < ${m + 1}b$` : `$a^2 = ${k}b^2 > ${m * m}b^2$ より $a > ${m}b$`],
          ['$a$ and $b$ can be taken coprime', '$a$ と $b$ は互いに素にとれる'],
          ['$a$ is a multiple of $b$', '$a$ は $b$ の倍数']], v: 0 },
        hint: [`$b' = a - ${m}b$ is positive or smaller than $b$ according to where $a/b = \\sqrt{${k}}$ lies relative to ${m} and ${m + 1}.`, `$b' = a - ${m}b$ が正か、$b$ より小さいかは、$a/b = \\sqrt{${k}}$ が ${m} と ${m + 1} に対してどこにあるかで決まります。`],
        sol: [[side === 0 ? `$b' > 0$ means $a > ${m}b$, i.e. $a/b > ${m}$.` : `$b' < b$ means $a - ${m}b < b$, i.e. $a < ${m + 1}b$.`, side === 0 ? `$b' > 0$ は $a > ${m}b$、つまり $a/b > ${m}$ ということです。` : `$b' < b$ は $a - ${m}b < b$、つまり $a < ${m + 1}b$ ということです。`],
          [side === 0 ? `Squaring is monotone on positive numbers, and $a^2 = ${k}b^2 > ${m * m}b^2 = (${m}b)^2$.` : `Squaring is monotone on positive numbers, and $a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2 = (${m + 1}b)^2$.`, side === 0 ? `正の数では 2 乗は単調で、$a^2 = ${k}b^2 > ${m * m}b^2 = (${m}b)^2$ です。` : `正の数では 2 乗は単調で、$a^2 = ${k}b^2 < ${(m + 1) ** 2}b^2 = (${m + 1}b)^2$ です。`],
          ['Coprimality is not needed at all: the descent argument replaces the usual "lowest terms" argument.', '互いに素であることはまったく必要ありません。降下の議論は、よくある「既約分数」の議論の代わりになるものです。']],
        ...(KS.includes(k) ? { set: { k: KS.indexOf(k) } } : {}),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.pick(nonSquares), m = isqrt(k);
        return {
          q: [`For $m = \\lfloor\\sqrt{${k}}\\rfloor = ${m}$, the step $a' = ${k}b - ${m}a$, $b' = a - ${m}b$ satisfies $a'^2 - ${k}b'^2 = c\\,(a^2 - ${k}b^2)$ for a constant $c$. Find $c$.`, `$m = \\lfloor\\sqrt{${k}}\\rfloor = ${m}$ とすると、段階 $a' = ${k}b - ${m}a$、$b' = a - ${m}b$ は定数 $c$ について $a'^2 - ${k}b'^2 = c\\,(a^2 - ${k}b^2)$ を満たします。$c$ を求めてください。`],
          a: { type: 'int', v: m * m - k },
          hint: ['Expand both squares; the $ab$ terms cancel.', '二つの 2 乗を展開すると、$ab$ の項は打ち消し合います。'],
          sol: [[`$(${k}b - ${m}a)^2 - ${k}(a - ${m}b)^2 = ${k * k}b^2 - ${2 * k * m}ab + ${m * m}a^2 - ${k}a^2 + ${2 * k * m}ab - ${k * m * m}b^2$.`, `$(${k}b - ${m}a)^2 - ${k}(a - ${m}b)^2 = ${k * k}b^2 - ${2 * k * m}ab + ${m * m}a^2 - ${k}a^2 + ${2 * k * m}ab - ${k * m * m}b^2$ です。`],
            [`This is $(${m * m} - ${k})a^2 - ${k}(${m * m} - ${k})b^2 = (${m * m - k})(a^2 - ${k}b^2)$.`, `これは $(${m * m} - ${k})a^2 - ${k}(${m * m} - ${k})b^2 = (${m * m - k})(a^2 - ${k}b^2)$ です。`],
            ['So the step sends solutions to solutions, and only the size of $b$ changes: the engine of the infinite descent.', 'したがって段階は解を解へ移し、変わるのは $b$ の大きさだけです。これが無限降下の原動力です。']],
          ...(KS.includes(k) ? { set: { k: KS.indexOf(k) } } : {}),
        };
      }
      if (form === 1) {
        const k = r.pick(nonSquares.filter((x) => x <= 40)), m = isqrt(k), which = r.int(0, 1);
        return {
          q: [`Write the new ${which === 0 ? "numerator $a'$" : "denominator $b'$"} of the descent step for $\\sqrt{${k}}$ as a formula in $a$ and $b$.`, `$\\sqrt{${k}}$ の降下の段階での新しい${which === 0 ? "分子 $a'$" : "分母 $b'$"}を、$a$ と $b$ の式で書いてください。`],
          a: { type: 'expr', v: which === 0 ? `${k}*b-${m}*a` : `a-${m}*b`, vars: ['a', 'b'], lhs: which === 0 ? ["$a'$", "$a'$"] : ["$b'$", "$b'$"] },
          hint: [`If $a/b = \\sqrt{${k}}$, then $b' = a - ${m}b = b(\\sqrt{${k}} - ${m})$ is a smaller positive number, and $a' = \\sqrt{${k}}\\,b'$.`, `$a/b = \\sqrt{${k}}$ なら $b' = a - ${m}b = b(\\sqrt{${k}} - ${m})$ はより小さな正の数で、$a' = \\sqrt{${k}}\\,b'$ です。`],
          sol: [[`Take $b' = a - ${m}b$, with $${m} = \\lfloor\\sqrt{${k}}\\rfloor$.`, `$${m} = \\lfloor\\sqrt{${k}}\\rfloor$ として $b' = a - ${m}b$ とします。`],
            [`Then $\\sqrt{${k}}\\,b' = \\sqrt{${k}}\\,a - ${m}\\sqrt{${k}}\\,b = ${k}b - ${m}a$ when $a = \\sqrt{${k}}\\,b$, so $a' = ${k}b - ${m}a$, again an integer.`, `$a = \\sqrt{${k}}\\,b$ なら $\\sqrt{${k}}\\,b' = \\sqrt{${k}}\\,a - ${m}\\sqrt{${k}}\\,b = ${k}b - ${m}a$ なので $a' = ${k}b - ${m}a$ で、これも整数です。`],
            ['Integers in, integers out: that is what lets the descent run inside the positive integers.', '整数から整数が得られることが、降下を正の整数の中で進める鍵です。']],
          ...(KS.includes(k) ? { set: { k: KS.indexOf(k) } } : {}),
        };
      }
      const which = r.int(0, 1), [pa, pb] = r.pick(PELL2), mm = r.int(2, 9);
      const opts = which === 0
        ? [[`$b' = a - ${mm}b = 0$ is not a positive integer, because $\\sqrt{${mm * mm}} = ${mm}$ exactly`, `$\\sqrt{${mm * mm}} = ${mm}$ がちょうど整数なので、$b' = a - ${mm}b = 0$ は正の整数でない`], ['The defect changes sign', '欠損の符号が変わる'], ['$a$ and $b$ cannot be coprime', '$a$ と $b$ は互いに素にできない'], ['The step makes $b$ larger', '段階で $b$ が大きくなる']]
        : [[`$${pa}^2 - 2 \\cdot ${pb}^2 = ${pa * pa - 2 * pb * pb} \\ne 0$, so these pairs were never solutions`, `$${pa}^2 - 2 \\cdot ${pb}^2 = ${pa * pa - 2 * pb * pb} \\ne 0$ なので、これらの組は最初から解ではない`], ['The descent only works for large numbers', '降下は大きな数でしか使えない'], ['$\\sqrt2$ is rational after all', 'じつは $\\sqrt2$ は有理数である'], ['The step is not defined at $(1, 1)$', '段階は $(1, 1)$ で定義されない']];
      return {
        q: which === 0 ? [`The same descent "proves" nothing for $\\sqrt{${mm * mm}}$. Where does it break?`, `同じ降下は $\\sqrt{${mm * mm}}$ については何も「証明」しません。どこで破綻しますか。`]
          : [`Starting from $(${pa}, ${pb})$ the step $(a, b) \\mapsto (2b - a,\\ a - b)$ stops at $(1, 1)$. Why does that not contradict the proof that a solution descends forever?`, `$(${pa}, ${pb})$ から段階 $(a, b) \\mapsto (2b - a,\\ a - b)$ を繰り返すと $(1, 1)$ で止まります。これが「解は限りなく降下する」という証明と矛盾しないのはなぜですか。`],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Ask which hypothesis of the argument fails in this case.', 'この場合に議論のどの仮定が崩れているかを考えます。'],
        sol: which === 0
          ? [[`With $k = ${mm * mm}$ we have $m = ${mm}$ and $a = ${mm}b$ really solves $a^2 = ${mm * mm}b^2$.`, `$k = ${mm * mm}$ では $m = ${mm}$ で、$a = ${mm}b$ は実際に $a^2 = ${mm * mm}b^2$ を満たします。`], [`Then $b' = a - ${mm}b = 0$, so the new pair is not a pair of positive integers and the descent cannot continue.`, `すると $b' = a - ${mm}b = 0$ で、新しい組は正の整数の組ではなく、降下は続けられません。`], ['The proof used the strict inequalities $m < \\sqrt k < m + 1$; for a perfect square the left one is an equality.', '証明は厳密な不等式 $m < \\sqrt k < m + 1$ を使っていました。平方数では左側が等号になります。']]
          : [[`The defect of $(${pa}, ${pb})$ is $${pa * pa - 2 * pb * pb}$, and each step only changes its sign.`, `$(${pa}, ${pb})$ の欠損は $${pa * pa - 2 * pb * pb}$ で、各段階は符号を変えるだけです。`], ['The argument says: if the defect were 0, the chain could never stop. A chain that stops therefore certifies a non-zero defect.', '議論の内容は「欠損が 0 なら鎖はけっして止まらない」です。したがって止まる鎖は、欠損が 0 でないことの証明書になります。'], ['Proof by contradiction assumes the thing to be refuted; near misses like these never satisfy that assumption.', '背理法は否定したいことを仮定します。このような惜しい組は、その仮定をそもそも満たしません。']],
        ...(which === 0 && mm === 2 ? { set: { k: 4, a: 60, b: 30 } } : which === 1 ? { set: { k: 0, a: pa, b: pb } } : {}),
      };
    },
  ];
})();
