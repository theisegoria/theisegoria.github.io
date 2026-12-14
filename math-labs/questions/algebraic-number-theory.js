'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};

  /* ---------- shared mathematics (independent of the topic module) ---------- */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const primes = (lo, hi, f = () => true) => { const o = []; for (let n = lo; n <= hi; n++) if (isPrime(n) && f(n)) o.push(n); return o; };
  const mod = (a, m) => ((a % m) + m) % m;
  const powmod = (b, e, m) => { let r = 1; b = mod(b, m); while (e > 0) { if (e & 1) r = (r * b) % m; b = (b * b) % m; e = Math.floor(e / 2); } return r; };
  const sqf = (n) => { n = Math.abs(n); for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) return false; return true; };
  const isFund = (D) => (mod(D, 4) === 1 ? sqf(D) : mod(D, 4) === 0 && [2, 3].includes(mod(D / 4, 4)) && sqf(D / 4));
  const reducedForms = (D) => { const o = []; for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) { if ((b * b - D) % (4 * a)) continue; const c = (b * b - D) / (4 * a); if (c < a || (b < 0 && a === c) || gcd(gcd(a, b), c) !== 1) continue; o.push([a, b, c]); } return o; };
  const reduce = (f) => { let [a, b] = f; const D = f[1] * f[1] - 4 * f[0] * f[2]; for (let i = 0; i < 200; i++) { let r = mod(b, 2 * a); if (r > a) r -= 2 * a; b = r; const c = (b * b - D) / (4 * a); if (a > c) { a = c; b = -b; continue; } if (a === c && b < 0) b = -b; return [a, b, c]; } return null; };
  const egcd = (a, b) => { let [r0, r1, s0, s1, t0, t1] = [a, b, 1, 0, 0, 1]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; [t0, t1] = [t1, t0 - q * t1]; } return r0 < 0 ? [-s0, -t0, -r0] : [s0, t0, r0]; };
  const compose = (f, g) => {
    if (f[0] > g[0]) [f, g] = [g, f];
    const D = f[1] * f[1] - 4 * f[0] * f[2], [a1, b1] = f, [a2, b2, c2] = g, s = (b1 + b2) / 2, n = b2 - s;
    let y1, d; if (a2 % a1 === 0) { y1 = 0; d = a1; } else { const [u, , dd] = egcd(a2, a1); y1 = u; d = dd; }
    let x2, y2, d1; if (s % d === 0) { y2 = -1; x2 = 0; d1 = d; } else { const [xx, yy, dd] = egcd(s, d); x2 = xx; y2 = -yy; d1 = dd; }
    const v1 = a1 / d1, v2 = a2 / d1, r = mod(y1 * y2 * n - x2 * c2, v1), b3 = b2 + 2 * v2 * r, a3 = v1 * v2;
    return reduce([a3, b3, (b3 * b3 - D) / (4 * a3)]);
  };
  const same = (f, g) => f[0] === g[0] && f[1] === g[1] && f[2] === g[2];
  const ident = (D) => reduce([1, mod(D, 2), (mod(D, 2) - D) / 4]);
  const powList = (f) => { const D = f[1] * f[1] - 4 * f[0] * f[2], e = ident(D), o = [f]; let g = f; while (!same(g, e) && o.length < 100) { g = compose(g, f); o.push(g); } return o; };
  const act = ([a, b, c], [p, q, r, s]) => { const f = (x, y) => a * x * x + b * x * y + c * y * y; return [f(p, r), 2 * (a * p * q + c * r * s) + b * (p * s + q * r), f(q, s)]; };
  const kronP = (D, p) => (p === 2 ? (mod(D, 2) === 0 ? 0 : [1, 7].includes(mod(D, 8)) ? 1 : -1) : mod(D, p) === 0 ? 0 : powmod(D, (p - 1) / 2, p) === 1 ? 1 : -1);
  const kron = (D, n) => { let s = 1; for (let d = 2; d * d <= n; d++) while (n % d === 0) { s *= kronP(D, d); n /= d; } if (n > 1) s *= kronP(D, n); return s; };
  const Bsq = ([a, b, c]) => { const D = b * b - 4 * a * c; for (let B = 0; B < 2 * a * a; B++) if (mod(B - b, 2 * a) === 0 && mod(B * B - D, 4 * a * a) === 0) return B; return null; };
  const fT = (f) => `(${f[0]},${f[1]},${f[2]})`;
  const yn = [['Yes', 'はい'], ['No', 'いいえ']];
  const setD = (D) => (-D <= 400 ? { set: { d: -D } } : {});
  const FUND = []; for (let D = -3; D >= -400; D--) if (isFund(D)) FUND.push(D);
  const DISC = []; for (let D = -3; D >= -400; D--) if (mod(D, 4) <= 1) DISC.push(D);

  /* ---------------- ant-class-forms ---------------- */
  Q['ant-class-forms'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 6), b = r.int(-6, 6), c = r.int(Math.ceil((b * b + 4) / (4 * a)), 12), D = b * b - 4 * a * c;
        return {
          q: [`What is the discriminant of the form $${a}x^2${b < 0 ? '-' : '+'}${Math.abs(b)}xy+${c}y^2$?`, `形式 $${a}x^2${b < 0 ? '-' : '+'}${Math.abs(b)}xy+${c}y^2$ の判別式はいくつですか。`],
          a: { type: 'int', v: D },
          hint: ['The discriminant of $(a,b,c)$ is $b^2-4ac$.', '$(a,b,c)$ の判別式は $b^2-4ac$ です。'],
          sol: [[`$D=b^2-4ac=${b * b}-4\\cdot${a}\\cdot${c}=${D}$.`, `$D=b^2-4ac=${b * b}-4\\cdot${a}\\cdot${c}=${D}$ です。`], [`It is negative, so the form is positive definite, and its root $\\tau$ lies in the upper half-plane.`, `負なので形式は正定値で、その根 $\\tau$ は上半平面にあります。`]],
          ...(-D <= 400 ? setD(D) : {}),
        };
      }
      if (form === 1) {
        const D = r.pick(DISC.filter((x) => x >= -160 && reducedForms(x).length >= 2)), F = reducedForms(D), red = r.chance(0.5);
        let f;
        if (red) f = r.pick(F);
        else { const g = r.pick(F); f = r.pick([[g[2], g[1], g[0]], [g[0], g[1] + 2 * g[0], g[0] + g[1] + g[2]], [g[0], -g[1], g[2]]]); if (same(reduce(f), f)) f = [g[0], g[1] + 2 * g[0], g[0] + g[1] + g[2]]; }
        const isR = same(reduce(f), f) && Math.abs(f[1]) <= f[0] && f[0] <= f[2];
        const why = Math.abs(f[1]) > f[0] ? [`$|b|=${Math.abs(f[1])}>a=${f[0]}$`, `$|b|=${Math.abs(f[1])}>a=${f[0]}$ です`] : f[0] > f[2] ? [`$a=${f[0]}>c=${f[2]}$`, `$a=${f[0]}>c=${f[2]}$ です`] : !isR ? [`$|b|=a$ or $a=c$ requires $b\\ge0$`, `$|b|=a$ または $a=c$ のときは $b\\ge0$ が必要です`] : [`$|b|\\le a\\le c$ holds`, `$|b|\\le a\\le c$ が成り立ちます`];
        return {
          q: [`Is the form $${fT(f)}$ of discriminant $${D}$ reduced?`, `判別式 $${D}$ の形式 $${fT(f)}$ は簡約されていますか。`],
          a: { type: 'choice', opts: yn, v: isR ? 0 : 1, fixed: true },
          hint: ['Reduced means $|b|\\le a\\le c$, with $b\\ge0$ when $|b|=a$ or $a=c$.', '簡約とは $|b|\\le a\\le c$ で、$|b|=a$ または $a=c$ のときは $b\\ge0$ であることです。'],
          sol: [[`Check the inequalities: ${why[0]}.`, `不等式を確かめます。${why[1]}。`], [isR ? `So $${fT(f)}$ is reduced: its root $\\tau$ lies in the fundamental domain.` : `So it is not reduced; it reduces to $${fT(reduce(f))}$, whose root lies in the fundamental domain.`, isR ? `したがって $${fT(f)}$ は簡約されていて、根 $\\tau$ は基本領域にあります。` : `したがって簡約されていません。簡約すると $${fT(reduce(f))}$ になり、その根は基本領域にあります。`]],
          ...setD(D),
        };
      }
      const D = r.pick(DISC.filter((x) => x >= -200)), f = r.pick(reducedForms(D)), y = Math.sqrt(-D) / (2 * f[0]);
      return {
        q: [`The reduced form $${fT(f)}$ has discriminant $${D}$. Find $\\operatorname{Im}\\tau$ for its root $\\tau=\\frac{-b+\\sqrt D}{2a}$, to three decimals.`, `簡約形式 $${fT(f)}$ の判別式は $${D}$ です。根 $\\tau=\\frac{-b+\\sqrt D}{2a}$ の $\\operatorname{Im}\\tau$ を小数第 3 位まで求めてください。`],
        a: { type: 'num', v: y, tol: 0.0015 },
        hint: ['$\\sqrt D=i\\sqrt{|D|}$ for $D<0$.', '$D<0$ では $\\sqrt D=i\\sqrt{|D|}$ です。'],
        sol: [[`$\\operatorname{Im}\\tau=\\frac{\\sqrt{|D|}}{2a}=\\frac{\\sqrt{${-D}}}{${2 * f[0]}}\\approx${y.toFixed(3)}$.`, `$\\operatorname{Im}\\tau=\\frac{\\sqrt{|D|}}{2a}=\\frac{\\sqrt{${-D}}}{${2 * f[0]}}\\approx${y.toFixed(3)}$ です。`], [`All forms with first coefficient $a=${f[0]}$ sit at this height; the principal form $a=1$ is the highest point.`, `第 1 係数が $a=${f[0]}$ の形式はすべてこの高さにあり、主形式 $a=1$ が最も高い点です。`]],
        ...setD(D),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick(DISC.filter((x) => x >= -250 && reducedForms(x).length >= 2)), g = r.pick(reducedForms(D));
        const Ms = [[1, 1, 0, 1], [1, 0, 1, 1], [2, 1, 1, 1], [1, -1, 0, 1], [1, 0, -1, 1], [1, 2, 1, 3], [3, 1, 2, 1]];
        let f = g;
        for (let k = 0; k < 12; k++) { f = g; const w = r.int(2, 3); for (let i = 0; i < w; i++) f = act(f, r.pick(Ms)); if (!same(f, g) && Math.max(...f.map(Math.abs)) <= 90) break; }
        if (same(f, g) || Math.max(...f.map(Math.abs)) > 90) f = act(g, [1, 1, 0, 1]);
        return {
          q: [`Reduce the form $${fT(f)}$ of discriminant $${D}$.`, `判別式 $${D}$ の形式 $${fT(f)}$ を簡約してください。`],
          a: { type: 'tuple', v: g, labels: ['$a$', '$b$', '$c$'] },
          hint: ['Alternate two moves: shift $b$ by multiples of $2a$ into $(-a,a]$, and swap $(a,b,c)\\to(c,-b,a)$ when $a>c$.', '二つの操作を交互に行います。$b$ を $2a$ の倍数だけずらして $(-a,a]$ に入れ、$a>c$ なら $(a,b,c)\\to(c,-b,a)$ と入れ替えます。'],
          sol: [[`Each move is a change of variables in $\\mathrm{SL}_2(\\mathbb Z)$, so the class and the discriminant $${D}$ are unchanged, while $a$ never increases.`, `各操作は $\\mathrm{SL}_2(\\mathbb Z)$ による変数変換なので、類と判別式 $${D}$ は変わらず、$a$ は増えません。`], [`The process ends at $${fT(g)}$, which satisfies $|b|\\le a\\le c$; its root lies in the fundamental domain.`, `この操作は $|b|\\le a\\le c$ を満たす $${fT(g)}$ で終わり、その根は基本領域にあります。`]],
          ...setD(D),
        };
      }
      if (form === 1) {
        const D = r.pick(DISC.filter((x) => x >= -72)), F = reducedForms(D);
        return {
          q: [`How many primitive reduced forms have discriminant $${D}$? (This is $h(${D})$.)`, `判別式 $${D}$ の原始的な簡約形式はいくつありますか（これが $h(${D})$ です）。`],
          a: { type: 'int', v: F.length },
          hint: [`A reduced form has $3a^2\\le|D|$, so $a\\le${Math.floor(Math.sqrt(-D / 3))}$. For each $a$ try $|b|\\le a$ with $b\\equiv D\\pmod 2$ and $4a\\mid b^2-D$.`, `簡約形式では $3a^2\\le|D|$ なので $a\\le${Math.floor(Math.sqrt(-D / 3))}$ です。各 $a$ について、$b\\equiv D\\pmod 2$ で $4a\\mid b^2-D$ となる $|b|\\le a$ を試します。`],
          sol: [[`From $|b|\\le a\\le c$ and $|D|=4ac-b^2\\ge3a^2$ we get $a\\le${Math.floor(Math.sqrt(-D / 3))}$.`, `$|b|\\le a\\le c$ と $|D|=4ac-b^2\\ge3a^2$ から $a\\le${Math.floor(Math.sqrt(-D / 3))}$ です。`], [`The primitive reduced forms are $${F.map(fT).join(',\\ ')}$.`, `原始的な簡約形式は $${F.map(fT).join(',\\ ')}$ です。`], [`So $h(${D})=${F.length}$: there are ${F.length} classes of forms, and ${F.length === 1 ? 'every form is equivalent to the principal one' : 'the reduced forms are the class representatives'}.`, `したがって $h(${D})=${F.length}$ で、形式の類は ${F.length} 個です。`]],
          ...setD(D),
        };
      }
      const D = r.pick(FUND.filter((x) => x <= -7 && x >= -31)), n = -D, chi = [];
      for (let a = 1; a < n; a++) chi.push(kron(D, a));
      const S = chi.reduce((s, c, i) => s + c * (i + 1), 0), h = -S / n;
      const pos = chi.map((c, i) => (c > 0 ? i + 1 : null)).filter((x) => x), neg = chi.map((c, i) => (c < 0 ? i + 1 : null)).filter((x) => x);
      return {
        q: [`Use Dirichlet's formula $h(D)=-\\frac1{|D|}\\sum_{a=1}^{|D|-1}\\chi_D(a)\\,a$ to compute $h(${D})$.`, `ディリクレの公式 $h(D)=-\\frac1{|D|}\\sum_{a=1}^{|D|-1}\\chi_D(a)\\,a$ を使って $h(${D})$ を求めてください。`],
        a: { type: 'int', v: h },
        hint: [`$\\chi_D(a)$ is the Kronecker symbol $(D/a)$: multiplicative in $a$, with $(D/p)$ the Legendre symbol for odd $p$.`, `$\\chi_D(a)$ はクロネッカー記号 $(D/a)$ で、$a$ について乗法的です。奇素数 $p$ では $(D/p)$ はルジャンドル記号です。`],
        sol: [[`$\\chi_{${D}}(a)=+1$ for $a=${pos.join(',')}$ and $-1$ for $a=${neg.join(',')}$.`, `$\\chi_{${D}}(a)$ は $a=${pos.join(',')}$ で $+1$、$a=${neg.join(',')}$ で $-1$ です。`], [`The sum is $${pos.reduce((s, x) => s + x, 0)}-${neg.reduce((s, x) => s + x, 0)}=${S}$, so $h=-${S < 0 ? `(${S})` : S}/${n}=${h}$.`, `和は $${pos.reduce((s, x) => s + x, 0)}-${neg.reduce((s, x) => s + x, 0)}=${S}$ なので $h=-${S < 0 ? `(${S})` : S}/${n}=${h}$ です。`], [`Listing the reduced forms gives the same: $${reducedForms(D).map(fT).join(',\\ ')}$.`, `簡約形式を書き出しても同じです。$${reducedForms(D).map(fT).join(',\\ ')}$ です。`]],
        ...setD(D),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const D = r.pick(DISC.filter((x) => x >= -300 && reducedForms(x).length >= 3 && reducedForms(x).length <= 9)), F = reducedForms(D), f = r.pick(F.filter((g) => g[0] > 1)), pw = powList(f);
        return {
          q: [`In the form class group of discriminant $${D}$, what is the order of the class of $${fT(f)}$?`, `判別式 $${D}$ の形式類群で、$${fT(f)}$ の類の位数はいくつですか。`],
          a: { type: 'int', v: pw.length },
          hint: ['Compose the form with itself and reduce, repeatedly, until you reach the principal form.', '形式を自分自身と合成して簡約することをくり返し、主形式に戻るまで続けます。'],
          sol: [[`The powers are $${pw.map((g, i) => `f^{${i + 1}}=${fT(g)}`).join(',\\ ')}$.`, `累乗は $${pw.map((g, i) => `f^{${i + 1}}=${fT(g)}`).join(',\\ ')}$ です。`], [`The first power equal to the principal form $${fT(ident(D))}$ is $f^{${pw.length}}$, so the order is $${pw.length}$, a divisor of $h(${D})=${F.length}$.`, `主形式 $${fT(ident(D))}$ に等しくなる最初の累乗は $f^{${pw.length}}$ なので、位数は $${pw.length}$ で、$h(${D})=${F.length}$ の約数です。`]],
          ...setD(D),
        };
      }
      if (form === 1) {
        const D = r.pick([-39, -55, -56, -68, -84, -120, -132, -136, -155, -168, -184, -195, -203, -219, -228, -260, -280]), F = reducedForms(D), ords = F.map((f) => powList(f).length), mx = Math.max(...ords), cyc = mx === F.length;
        return {
          q: [`The discriminant $${D}$ has $h=${F.length}$, with reduced forms $${F.map(fT).join(',\\ ')}$. Is the class group cyclic?`, `判別式 $${D}$ では $h=${F.length}$ で、簡約形式は $${F.map(fT).join(',\\ ')}$ です。類群は巡回群ですか。`],
          a: { type: 'choice', opts: yn, v: cyc ? 0 : 1, fixed: true },
          hint: ['A group of order $h$ is cyclic exactly when some element has order $h$. Forms $(a,0,c)$, $(a,a,c)$ and $(a,b,a)$ are their own inverses.', '位数 $h$ の群が巡回群であるのは、位数 $h$ の元があるときちょうどです。$(a,0,c)$、$(a,a,c)$、$(a,b,a)$ の形の形式は自分自身が逆元です。'],
          sol: [[`The orders of the classes are $${ords.join(',')}$.`, `各類の位数は $${ords.join(',')}$ です。`], [cyc ? `Some class has order $${F.length}$, so the group is cyclic, $\\mathbb Z/${F.length}$.` : `The largest order is $${mx}<${F.length}$, so no class generates the group and it is not cyclic.`, cyc ? `位数 $${F.length}$ の類があるので、群は巡回群 $\\mathbb Z/${F.length}$ です。` : `最大の位数は $${mx}<${F.length}$ なので、群を生成する類はなく、巡回群ではありません。`]],
          ...setD(D),
        };
      }
      const okF = (g) => g[0] > 1 && gcd(g[0], g[1]) === 1;
      const D = r.pick(FUND.filter((x) => x >= -250 && reducedForms(x).length >= 3 && reducedForms(x).some(okF))), F = reducedForms(D), f = r.pick(F.filter(okF)), g2 = compose(f, f);
      return {
        q: [`Compose the form $f=${fT(f)}$ of discriminant $${D}$ with itself and reduce. Which reduced form represents the class of $f^2$?`, `判別式 $${D}$ の形式 $f=${fT(f)}$ を自分自身と合成して簡約してください。$f^2$ の類を代表する簡約形式はどれですか。`],
        a: { type: 'tuple', v: g2, labels: ['$a$', '$b$', '$c$'] },
        hint: [`Since $\\gcd(a,b)=1$, look for $B\\equiv ${f[1]}\\pmod{${2 * f[0]}}$ with $B^2\\equiv ${D}\\pmod{${4 * f[0] * f[0]}}$; then $f^2\\sim(${f[0] * f[0]},\\,B,\\,\\cdot)$.`, `$\\gcd(a,b)=1$ なので、$B\\equiv ${f[1]}\\pmod{${2 * f[0]}}$ かつ $B^2\\equiv ${D}\\pmod{${4 * f[0] * f[0]}}$ となる $B$ を探します。すると $f^2\\sim(${f[0] * f[0]},\\,B,\\,\\cdot)$ です。`],
        sol: [[`Dirichlet composition of $f$ with itself: $B=${Bsq(f)}$ satisfies $B\\equiv ${f[1]}\\pmod{${2 * f[0]}}$ and $B^2-(${D})=${Bsq(f) ** 2 - D}$ is divisible by $${4 * f[0] * f[0]}$, so $f^2\\sim(${f[0] * f[0]},${Bsq(f)},${(Bsq(f) ** 2 - D) / (4 * f[0] * f[0])})$.`, `$f$ と自分自身のディリクレ合成です。$B=${Bsq(f)}$ は $B\\equiv ${f[1]}\\pmod{${2 * f[0]}}$ を満たし、$B^2-(${D})=${Bsq(f) ** 2 - D}$ は $${4 * f[0] * f[0]}$ で割り切れるので、$f^2\\sim(${f[0] * f[0]},${Bsq(f)},${(Bsq(f) ** 2 - D) / (4 * f[0] * f[0])})$ です。`], [`Reducing gives $f^2\\sim${fT(g2)}$.`, `簡約すると $f^2\\sim${fT(g2)}$ です。`], [same(g2, ident(D)) ? `This is the principal form, so $f$ has order $2$.` : `This is not the principal form, so the class of $f$ has order greater than $2$.`, same(g2, ident(D)) ? `これは主形式なので、$f$ の位数は $2$ です。` : `これは主形式ではないので、$f$ の類の位数は $2$ より大きいです。`]],
        ...setD(D),
      };
    },
  ];

  /* ---------------- ant-minkowski-cubic ---------------- */
  const CM = [2, 3, 5, 6], CM_ALL = [2, 3, 5, 6, 7, 11, 13, 14, 15];
  const MK = (m) => (8 / (9 * Math.PI)) * Math.sqrt(27) * m;
  const cn = (m, a, b, c) => a * a * a + m * b * b * b + m * m * c * c * c - 3 * m * a * b * c;
  const aT = (a, b, c) => { const parts = [[a, ''], [b, '\\alpha'], [c, '\\alpha^2']].filter(([x]) => x); if (!parts.length) return '0'; return parts.map(([x, s], i) => (x < 0 ? '-' : i ? '+' : '') + (s && Math.abs(x) === 1 ? '' : Math.abs(x)) + s).join(''); };
  const croots = (m, p) => { const o = []; for (let x = 0; x < p; x++) if (mod(x * x * x - m, p) === 0) o.push(x); return o; };
  // prime ideals above p in Z[cbrt m] (= O_K for these m): list of norms
  const normsAbove = (m, p) => { if (m % p === 0 || p === 3) return [p]; const R = croots(m, p); return R.length === 3 ? [p, p, p] : R.length === 1 ? [p, p * p] : [p * p * p]; };
  const SPLIT3 = [];
  for (const m of CM_ALL) for (const p of primes(5, 80)) {
    if (m % p === 0 || croots(m, p).length !== 3) continue;
    let v = null; for (let s = 1; s <= 4 && !v; s++) for (let a = -s; a <= s && !v; a++) for (let b = -s; b <= s && !v; b++) for (let c = -1; c <= 1 && !v; c++) if (Math.abs(cn(m, a, b, c)) === p) v = [a, b, c];
    if (v) SPLIT3.push([m, p, v]);
  }
  const setC = (m, ideal = 0) => (CM.includes(m) ? { set: { m: CM.indexOf(m), ideal } } : {});
  const typeName = (m, p) => { const n = normsAbove(m, p); if (m % p === 0 || p === 3) return 0; return n.length === 3 ? 1 : n.length === 2 ? 2 : 3; };
  const TYPES = [['$(p)=\\mathfrak p^3$ (totally ramified)', '$(p)=\\mathfrak p^3$（完全分岐）'], ['three primes of norm $p$', 'ノルム $p$ の素イデアル 3 個'], ['a prime of norm $p$ and one of norm $p^2$', 'ノルム $p$ とノルム $p^2$ の素イデアル 1 個ずつ'], ['$(p)$ stays prime (inert)', '$(p)$ は素のまま（惰性）']];
  Q['ant-minkowski-cubic'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(CM), b = r.nz(-2, 2), a = r.int(-3, 3), c = r.chance(0.5) ? 0 : r.int(-1, 1), N = cn(m, a, b, c);
        return {
          q: [`Let $\\alpha=\\sqrt[3]{${m}}$. Compute the norm $N(${aT(a, b, c)})$ from $\\mathbb Q(\\alpha)$ to $\\mathbb Q$.`, `$\\alpha=\\sqrt[3]{${m}}$ とします。$\\mathbb Q(\\alpha)$ から $\\mathbb Q$ へのノルム $N(${aT(a, b, c)})$ を求めてください。`],
          a: { type: 'int', v: N },
          hint: ['For $\\alpha^3=m$, $N(a+b\\alpha+c\\alpha^2)=a^3+mb^3+m^2c^3-3mabc$.', '$\\alpha^3=m$ のとき $N(a+b\\alpha+c\\alpha^2)=a^3+mb^3+m^2c^3-3mabc$ です。'],
          sol: [[`The norm is the product of the three conjugates $a+b\\alpha\\omega^k+c\\alpha^2\\omega^{2k}$, which multiplies out to $a^3+mb^3+m^2c^3-3mabc$.`, `ノルムは三つの共役 $a+b\\alpha\\omega^k+c\\alpha^2\\omega^{2k}$ の積で、展開すると $a^3+mb^3+m^2c^3-3mabc$ になります。`], [`With $a=${a}$, $b=${b}$, $c=${c}$, $m=${m}$: $N=${N}$.`, `$a=${a}$、$b=${b}$、$c=${c}$、$m=${m}$ を代入すると $N=${N}$ です。`]],
          ...setC(m),
        };
      }
      if (form === 1) {
        const m = r.pick(CM_ALL), D = -27 * m * m;
        return {
          q: [`The ring of integers of $\\mathbb Q(\\sqrt[3]{${m}})$ is $\\mathbb Z[\\sqrt[3]{${m}}]$, with discriminant $-27\\cdot${m}^2=${D}$. Compute the Minkowski bound $M_K=\\frac4\\pi\\cdot\\frac{3!}{3^3}\\sqrt{|D|}$ to two decimals.`, `$\\mathbb Q(\\sqrt[3]{${m}})$ の整数環は $\\mathbb Z[\\sqrt[3]{${m}}]$ で、判別式は $-27\\cdot${m}^2=${D}$ です。ミンコフスキー限界 $M_K=\\frac4\\pi\\cdot\\frac{3!}{3^3}\\sqrt{|D|}$ を小数第 2 位まで求めてください。`],
          a: { type: 'num', v: MK(m), tol: 0.006 },
          hint: ['Here $r_2=1$ and $n=3$; $\\sqrt{27m^2}=3\\sqrt3\\,m$.', 'ここでは $r_2=1$、$n=3$ で、$\\sqrt{27m^2}=3\\sqrt3\\,m$ です。'],
          sol: [[`$M_K=\\frac4\\pi\\cdot\\frac{6}{27}\\cdot3\\sqrt3\\cdot${m}=\\frac{8\\sqrt3}{3\\pi}\\cdot${m}\\approx${MK(m).toFixed(2)}$.`, `$M_K=\\frac4\\pi\\cdot\\frac{6}{27}\\cdot3\\sqrt3\\cdot${m}=\\frac{8\\sqrt3}{3\\pi}\\cdot${m}\\approx${MK(m).toFixed(2)}$ です。`], [`Every ideal class contains an ideal of norm at most $${MK(m).toFixed(2)}$, so only the primes $p\\le${Math.floor(MK(m))}$ need to be examined.`, `どのイデアル類もノルム $${MK(m).toFixed(2)}$ 以下のイデアルを含むので、調べるべき素数は $p\\le${Math.floor(MK(m))}$ だけです。`]],
          ...setC(m),
        };
      }
      const g = r.int(6, 30) / 2;
      return {
        q: [`A point $\\beta$ of a cubic field with one real and one pair of complex embeddings has gauge $|\\sigma_1(\\beta)|+2|\\sigma_2(\\beta)|=${g}$. What is the largest $|N(\\beta)|$ this allows? (Two decimals.)`, `実埋め込み 1 個と複素埋め込みの組 1 個をもつ 3 次体の点 $\\beta$ のゲージが $|\\sigma_1(\\beta)|+2|\\sigma_2(\\beta)|=${g}$ です。$|N(\\beta)|$ がとりうる最大値はいくつですか（小数第 2 位まで）。`],
        a: { type: 'num', v: (g / 3) ** 3, tol: 0.006 },
        hint: ['$|N(\\beta)|=|\\sigma_1||\\sigma_2||\\sigma_2|$, a product of three numbers with a fixed sum.', '$|N(\\beta)|=|\\sigma_1||\\sigma_2||\\sigma_2|$ は和が一定の三つの数の積です。'],
        sol: [[`By the inequality of arithmetic and geometric means, $|\\sigma_1||\\sigma_2|^2\\le\\left(\\frac{|\\sigma_1|+|\\sigma_2|+|\\sigma_2|}3\\right)^3=(${g}/3)^3$.`, `相加平均と相乗平均の不等式により $|\\sigma_1||\\sigma_2|^2\\le\\left(\\frac{|\\sigma_1|+|\\sigma_2|+|\\sigma_2|}3\\right)^3=(${g}/3)^3$ です。`], [`So $|N(\\beta)|\\le${((g / 3) ** 3).toFixed(2)}$, with equality when $|\\sigma_1|=|\\sigma_2|$: this is the step that turns a convex body into a bound on norms.`, `よって $|N(\\beta)|\\le${((g / 3) ** 3).toFixed(2)}$ で、等号は $|\\sigma_1|=|\\sigma_2|$ のときです。これが凸体をノルムの限界に変える一歩です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const mi = r.int(0, 3), m = CM[mi], ii = r.int(0, 3), NI = [1, 2, 3, 5][ii], D = 27 * m * m, ts = Math.cbrt((24 * NI * Math.sqrt(D)) / Math.PI);
        return {
          q: [`In $\\mathbb Q(\\sqrt[3]{${m}})$ ($|D|=${D}$), an ideal $I$ of norm $${NI}$ is a lattice of covolume $N(I)\\sqrt{|D|}/2$ in $\\mathbb R\\times\\mathbb C$. For which $t^*$ does the body $|\\sigma_1|+2|\\sigma_2|\\le t$, of volume $\\pi t^3/6$, reach $2^3$ times that covolume? (Two decimals.)`, `$\\mathbb Q(\\sqrt[3]{${m}})$（$|D|=${D}$）で、ノルム $${NI}$ のイデアル $I$ は $\\mathbb R\\times\\mathbb C$ の中の余体積 $N(I)\\sqrt{|D|}/2$ の格子です。体積 $\\pi t^3/6$ の凸体 $|\\sigma_1|+2|\\sigma_2|\\le t$ がその余体積の $2^3$ 倍に達する $t^*$ はいくつですか（小数第 2 位まで）。`],
          a: { type: 'num', v: ts, tol: 0.006 },
          hint: ['Solve $\\pi t^3/6=8\\cdot N(I)\\sqrt{|D|}/2$ for $t$.', '$\\pi t^3/6=8\\cdot N(I)\\sqrt{|D|}/2$ を $t$ について解きます。'],
          sol: [[`$t^{*3}=\\frac{24\\,N(I)\\sqrt{|D|}}{\\pi}=\\frac{24\\cdot${NI}\\cdot${Math.sqrt(D).toFixed(3)}}{\\pi}\\approx${(ts ** 3).toFixed(2)}$, so $t^*\\approx${ts.toFixed(2)}$.`, `$t^{*3}=\\frac{24\\,N(I)\\sqrt{|D|}}{\\pi}=\\frac{24\\cdot${NI}\\cdot${Math.sqrt(D).toFixed(3)}}{\\pi}\\approx${(ts ** 3).toFixed(2)}$ なので $t^*\\approx${ts.toFixed(2)}$ です。`], [`From $t^*$ on, Minkowski's theorem puts a nonzero $\\beta\\in I$ in the body, with $|N(\\beta)|\\le(t^*/3)^3\\approx${((ts / 3) ** 3).toFixed(2)}=M_K\\,N(I)$.`, `$t^*$ 以上では、ミンコフスキーの定理により凸体は 0 でない $\\beta\\in I$ を含み、$|N(\\beta)|\\le(t^*/3)^3\\approx${((ts / 3) ** 3).toFixed(2)}=M_K\\,N(I)$ です。`]],
          ...setC(m, ii),
        };
      }
      if (form === 1) {
        const m = r.pick(CM_ALL), p = r.pick(primes(2, 43, (q) => q !== 3 && m % q !== 0)), R = croots(m, p), k = typeName(m, p);
        return {
          q: [`How does $${p}$ factor in $\\mathbb Z[\\sqrt[3]{${m}}]$?`, `$${p}$ は $\\mathbb Z[\\sqrt[3]{${m}}]$ でどのように分解しますか。`],
          a: { type: 'choice', opts: TYPES, v: k, fixed: true },
          hint: [`By Dedekind's criterion, factor $x^3-${m}$ modulo $${p}$.`, `デデキントの判定法により、$x^3-${m}$ を $${p}$ を法として因数分解します。`],
          sol: [[`The cubes modulo $${p}$ that equal $${mod(m, p)}$: $x^3\\equiv${m}$ has ${R.length ? `the root${R.length > 1 ? 's' : ''} $${R.join(',')}$` : 'no root'}.`, `$${p}$ を法として $x^3\\equiv${m}$ の根は${R.length ? ` $${R.join(',')}$ です` : 'ありません'}。`], [R.length === 3 ? `So $x^3-${m}$ splits into three distinct linear factors and $(${p})=\\mathfrak p\\mathfrak p'\\mathfrak p''$, each of norm $${p}$.` : R.length === 1 ? `So $x^3-${m}\\equiv(x-${R[0]})(x^2+${R[0]}x+${mod(R[0] * R[0], p)})$ with an irreducible quadratic, and $(${p})=\\mathfrak p\\mathfrak q$ with norms $${p}$ and $${p * p}$.` : `So $x^3-${m}$ is irreducible modulo $${p}$, and $(${p})$ is a prime of norm $${p}^3$.`, R.length === 3 ? `したがって $x^3-${m}$ は相異なる 1 次式 3 個に分解し、$(${p})=\\mathfrak p\\mathfrak p'\\mathfrak p''$ で、どれもノルム $${p}$ です。` : R.length === 1 ? `したがって既約な 2 次式とともに $x^3-${m}\\equiv(x-${R[0]})(x^2+${R[0]}x+${mod(R[0] * R[0], p)})$ となり、$(${p})=\\mathfrak p\\mathfrak q$ でノルムは $${p}$ と $${p * p}$ です。` : `したがって $x^3-${m}$ は $${p}$ を法として既約で、$(${p})$ はノルム $${p}^3$ の素イデアルです。`]],
          ...setC(m),
        };
      }
      const m = r.pick(CM), ii = r.int(1, 3), p = [1, 2, 3, 5][ii], rr = croots(m, p)[0], yes = r.chance(0.5);
      const cands = []; for (let a = -4; a <= 4; a++) for (let b = -2; b <= 2; b++) for (let c = -1; c <= 1; c++) { const N = Math.abs(cn(m, a, b, c)); if (mod(a + b * rr + c * rr * rr, p) === 0 && (yes ? N === p : N > p && N <= 6 * p)) cands.push([a, b, c]); }
      const v = r.pick(cands), N = cn(m, ...v), val = v[0] + v[1] * rr + v[2] * rr * rr;
      return {
        q: [`In $\\mathbb Z[\\alpha]$, $\\alpha=\\sqrt[3]{${m}}$, the ideal $\\mathfrak p=(${p},\\ \\alpha${rr ? `-${rr}` : ''})$ has norm $${p}$. Is it generated by $\\beta=${aT(...v)}$?`, `$\\alpha=\\sqrt[3]{${m}}$ として、$\\mathbb Z[\\alpha]$ のイデアル $\\mathfrak p=(${p},\\ \\alpha${rr ? `-${rr}` : ''})$ のノルムは $${p}$ です。これは $\\beta=${aT(...v)}$ で生成されますか。`],
        a: { type: 'choice', opts: yn, v: yes ? 0 : 1, fixed: true },
        hint: ['Check that $\\beta\\in\\mathfrak p$ (substitute $\\alpha\\mapsto r$ modulo $p$) and compare $|N(\\beta)|$ with $N(\\mathfrak p)$.', '$\\beta\\in\\mathfrak p$ を確かめ（$p$ を法として $\\alpha\\mapsto r$ を代入）、$|N(\\beta)|$ と $N(\\mathfrak p)$ を比べます。'],
        sol: [[`Substituting $\\alpha\\mapsto${rr}$ gives $${val}\\equiv0\\pmod{${p}}$, so $\\beta\\in\\mathfrak p$ and $(\\beta)\\subseteq\\mathfrak p$.`, `$\\alpha\\mapsto${rr}$ を代入すると $${val}\\equiv0\\pmod{${p}}$ なので $\\beta\\in\\mathfrak p$、$(\\beta)\\subseteq\\mathfrak p$ です。`], [yes ? `$N(\\beta)=${N}$, so $(\\beta)$ also has index $${p}$ in $\\mathbb Z[\\alpha]$, hence $(\\beta)=\\mathfrak p$: the ideal is principal.` : `$|N(\\beta)|=${Math.abs(N)}\\ne${p}$, so $(\\beta)$ has index $${Math.abs(N)}$ and is strictly smaller than $\\mathfrak p$: $\\beta$ is a multiple of a generator, not a generator.`, yes ? `$N(\\beta)=${N}$ なので $(\\beta)$ の $\\mathbb Z[\\alpha]$ における指数も $${p}$ で、$(\\beta)=\\mathfrak p$ です。このイデアルは単項です。` : `$|N(\\beta)|=${Math.abs(N)}\\ne${p}$ なので、$(\\beta)$ の指数は $${Math.abs(N)}$ で $\\mathfrak p$ より真に小さく、$\\beta$ は生成元ではありません。`]],
        ...setC(m, ii),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const m = r.pick(CM_ALL), M = MK(m); let cnt = 0; const list = [];
        for (let p = 2; p <= M; p++) if (isPrime(p)) for (const N of normsAbove(m, p)) if (N <= M) { cnt++; list.push(`${N}`); }
        return {
          q: [`In $\\mathbb Q(\\sqrt[3]{${m}})$, with $M_K\\approx${M.toFixed(2)}$, how many prime ideals have norm at most $M_K$?`, `$M_K\\approx${M.toFixed(2)}$ の $\\mathbb Q(\\sqrt[3]{${m}})$ で、ノルムが $M_K$ 以下の素イデアルはいくつありますか。`],
          a: { type: 'int', v: cnt },
          hint: ['For each prime $p\\le M_K$, factor $x^3-m$ modulo $p$: $p\\mid 3m$ ramifies totally, three roots give three primes of norm $p$, one root gives norms $p$ and $p^2$, no root leaves $(p)$ prime.', '各素数 $p\\le M_K$ について $x^3-m$ を $p$ を法として因数分解します。$p\\mid 3m$ なら完全分岐、根が三つならノルム $p$ の素イデアルが 3 個、根が一つならノルム $p$ と $p^2$、根がなければ $(p)$ は素のままです。'],
          sol: [[`The primes up to $${M.toFixed(2)}$ are $${primes(2, Math.floor(M)).join(',')}$.`, `$${M.toFixed(2)}$ 以下の素数は $${primes(2, Math.floor(M)).join(',')}$ です。`], [`Their prime ideals of norm at most $M_K$ have norms $${list.join(',') || '\\text{none}'}$.`, `それらの上のノルム $M_K$ 以下の素イデアルのノルムは $${list.join(',') || '\\text{なし}'}$ です。`], [`So there are $${cnt}$ of them; they generate the class group, and if all are principal then $h=1$.`, `したがって $${cnt}$ 個で、これらが類群を生成します。すべて単項なら $h=1$ です。`]],
          ...setC(m),
        };
      }
      if (form === 1) {
        const m = r.pick(CM), ii = r.int(0, 3), NI = [1, 2, 3, 5][ii], M = MK(m), k = Math.floor(M);
        return {
          q: [`Minkowski gives a nonzero $\\beta$ in an ideal $I$ of norm $${NI}$ in $\\mathbb Q(\\sqrt[3]{${m}})$ with $|N(\\beta)|\\le M_K\\,N(I)\\approx${(M * NI).toFixed(2)}$. Since $N(I)$ divides $N(\\beta)$, how many values can $|N(\\beta)|$ take?`, `ミンコフスキーの定理により、$\\mathbb Q(\\sqrt[3]{${m}})$ のノルム $${NI}$ のイデアル $I$ に $|N(\\beta)|\\le M_K\\,N(I)\\approx${(M * NI).toFixed(2)}$ となる 0 でない $\\beta$ があります。$N(I)$ は $N(\\beta)$ を割るので、$|N(\\beta)|$ がとりうる値はいくつありますか。`],
          a: { type: 'int', v: k },
          hint: ['$(\\beta)\\subseteq I$ means $(\\beta)=IJ$ for an ideal $J$, and norms multiply.', '$(\\beta)\\subseteq I$ は、あるイデアル $J$ について $(\\beta)=IJ$ となることで、ノルムは乗法的です。'],
          sol: [[`$|N(\\beta)|=N(I)\\,N(J)$ with $N(J)\\le M_K\\approx${M.toFixed(2)}$.`, `$|N(\\beta)|=N(I)\\,N(J)$ で、$N(J)\\le M_K\\approx${M.toFixed(2)}$ です。`], [`So $N(J)\\in\\{1,\\dots,${k}\\}$ and $|N(\\beta)|\\in\\{${Array.from({ length: k }, (_, i) => (i + 1) * NI).join(',')}\\}$: $${k}$ values.`, `よって $N(J)\\in\\{1,\\dots,${k}\\}$、$|N(\\beta)|\\in\\{${Array.from({ length: k }, (_, i) => (i + 1) * NI).join(',')}\\}$ で、$${k}$ 通りです。`], [`The ideal $J=(\\beta)I^{-1}$ lies in the inverse class of $I$ and has norm at most $M_K$: that is why every class has a small representative.`, `イデアル $J=(\\beta)I^{-1}$ は $I$ の逆の類に属し、ノルムは $M_K$ 以下です。これが、どの類にも小さな代表があることの理由です。`]],
          ...setC(m, ii),
        };
      }
      const [m, p, v] = r.pick(SPLIT3), R = croots(m, p);
      const rt = R.find((x) => mod(v[0] + v[1] * x + v[2] * x * x, p) === 0);
      return {
        q: [`In $\\mathbb Z[\\alpha]$, $\\alpha=\\sqrt[3]{${m}}$, the prime $${p}$ splits as $\\prod_r(${p},\\alpha-r)$ over the roots $r=${R.join(',')}$ of $x^3\\equiv${m}\\pmod{${p}}$. The element $\\beta=${aT(...v)}$ has norm $${cn(m, ...v)}$. Which root $r$ gives $(\\beta)=(${p},\\alpha-r)$?`, `$\\alpha=\\sqrt[3]{${m}}$ として、$\\mathbb Z[\\alpha]$ で素数 $${p}$ は $x^3\\equiv${m}\\pmod{${p}}$ の根 $r=${R.join(',')}$ にわたる積 $\\prod_r(${p},\\alpha-r)$ に分解します。元 $\\beta=${aT(...v)}$ のノルムは $${cn(m, ...v)}$ です。$(\\beta)=(${p},\\alpha-r)$ となる根 $r$ はどれですか。`],
        a: { type: 'choice', opts: R.map((x) => [`$r=${x}$`, `$r=${x}$`]), v: R.indexOf(rt), fixed: true },
        hint: ['$\\beta$ lies in $(p,\\alpha-r)$ exactly when $\\beta$ vanishes modulo $p$ after substituting $\\alpha\\mapsto r$.', '$\\beta$ が $(p,\\alpha-r)$ に入るのは、$\\alpha\\mapsto r$ を代入して $p$ を法として 0 になるときちょうどです。'],
        sol: [[`Substitute each root: ${R.map((x) => `$r=${x}$ gives $${mod(v[0] + v[1] * x + v[2] * x * x, p)}$`).join(', ')} modulo $${p}$.`, `各根を代入すると、${R.map((x) => `$r=${x}$ では $${mod(v[0] + v[1] * x + v[2] * x * x, p)}$`).join('、')}（$${p}$ を法として）です。`], [`Only $r=${rt}$ gives $0$, so $\\beta\\in(${p},\\alpha-${rt})$, and since $|N(\\beta)|=${p}$ equals the norm of that prime, $(\\beta)=(${p},\\alpha-${rt})$.`, `$0$ になるのは $r=${rt}$ だけなので $\\beta\\in(${p},\\alpha-${rt})$ で、$|N(\\beta)|=${p}$ はその素イデアルのノルムに等しいので $(\\beta)=(${p},\\alpha-${rt})$ です。`]],
        ...setC(m),
      };
    },
  ];

  /* ---------------- ant-prime-splitting ---------------- */
  const FIELDS = [[-1, -4, 'i'], [-3, -3, '\\tfrac{1+\\sqrt{-3}}2'], [-5, -20, '\\sqrt{-5}'], [-23, -23, '\\tfrac{1+\\sqrt{-23}}2'], [2, 8, '\\sqrt2'], [5, 5, '\\tfrac{1+\\sqrt5}2']];
  const qf = (D) => (mod(D, 4) === 1 ? [1, (1 - D) / 4] : [0, -D / 4]);
  const qn = (D, x, y) => { const [t, n] = qf(D); return x * x + t * x * y + n * y * y; };
  const reps = (D, p) => { const o = []; const B = D < 0 ? Math.ceil(Math.sqrt(p)) + 2 : 40; for (let y = -B; y <= B; y++) for (let x = -2 * B; x <= 2 * B; x++) if (Math.abs(qn(D, x, y)) === p) o.push([x, y]); return o; };
  const sType = (D, p) => { const k = kronP(D, p); return k === 0 ? 2 : k > 0 ? 0 : 1; };
  const STYPE = [['splits: $(p)=\\mathfrak p\\bar{\\mathfrak p}$', '分解：$(p)=\\mathfrak p\\bar{\\mathfrak p}$'], ['stays prime (inert)', '素のまま（惰性）'], ['ramifies: $(p)=\\mathfrak p^2$', '分岐：$(p)=\\mathfrak p^2$']];
  const setF = (fi, p) => (p <= 199 ? { set: { field: fi, p } } : {});
  const qroot = (D, p) => { const [t, n] = qf(D); const o = []; for (let x = 0; x < p; x++) if (mod(x * x - t * x + n, p) === 0) o.push(x); return o; };
  const sym = (D, p) => { const k = kronP(D, p); return k > 0 ? '+1' : k < 0 ? '-1' : '0'; };
  Q['ant-prime-splitting'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fi = r.int(0, 5), [d, D] = FIELDS[fi], p = r.pick(primes(3, 97)), k = kronP(D, p);
        return {
          q: [`What is the Kronecker symbol $\\left(\\frac{${D}}{${p}}\\right)$, the discriminant of $\\mathbb Q(\\sqrt{${d}})$ over $${p}$?`, `$\\mathbb Q(\\sqrt{${d}})$ の判別式についてのクロネッカー記号 $\\left(\\frac{${D}}{${p}}\\right)$ はいくつですか。`],
          a: { type: 'choice', opts: [['$+1$', '$+1$'], ['$-1$', '$-1$'], ['$0$', '$0$']], v: k > 0 ? 0 : k < 0 ? 1 : 2, fixed: true },
          hint: [`For an odd prime this is the Legendre symbol: is $${D}$ a square modulo $${p}$?`, `奇素数ではルジャンドル記号です。$${D}$ は $${p}$ を法として平方数ですか。`],
          sol: [[k === 0 ? `$${p}$ divides $${D}$, so the symbol is $0$.` : `$${D}\\equiv${mod(D, p)}\\pmod{${p}}$ and $${mod(D, p)}^{${(p - 1) / 2}}\\equiv${k > 0 ? 1 : -1}$, by Euler's criterion.`, k === 0 ? `$${p}$ は $${D}$ を割るので記号は $0$ です。` : `$${D}\\equiv${mod(D, p)}\\pmod{${p}}$ で、オイラーの規準により $${mod(D, p)}^{${(p - 1) / 2}}\\equiv${k > 0 ? 1 : -1}$ です。`], [`So $\\left(\\frac{${D}}{${p}}\\right)=${sym(D, p)}$, and $${p}$ ${k > 0 ? 'splits' : k < 0 ? 'stays prime' : 'ramifies'} in $\\mathbb Q(\\sqrt{${d}})$.`, `したがって $\\left(\\frac{${D}}{${p}}\\right)=${sym(D, p)}$ で、$${p}$ は $\\mathbb Q(\\sqrt{${d}})$ で${k > 0 ? '分解します' : k < 0 ? '素のままです' : '分岐します'}。`]],
          ...setF(fi, p),
        };
      }
      if (form === 1) {
        const d = r.pick([-1, -2, -3, -5, -6, -7, -10, -11, -13, -15, -19, -23, 2, 3, 5, 6, 7, 10, 11, 13, 17, 21]), D = mod(d, 4) === 1 ? d : 4 * d, fi = FIELDS.findIndex((f) => f[0] === d);
        return {
          q: [`What is the discriminant of $\\mathbb Q(\\sqrt{${d}})$?`, `$\\mathbb Q(\\sqrt{${d}})$ の判別式はいくつですか。`],
          a: { type: 'int', v: D },
          hint: ['It depends on $d\\bmod 4$: the ring of integers is $\\mathbb Z[\\frac{1+\\sqrt d}2]$ when $d\\equiv1$, else $\\mathbb Z[\\sqrt d]$.', '$d\\bmod 4$ によります。$d\\equiv1$ なら整数環は $\\mathbb Z[\\frac{1+\\sqrt d}2]$、そうでなければ $\\mathbb Z[\\sqrt d]$ です。'],
          sol: [[`$${d}\\equiv${mod(d, 4)}\\pmod 4$, so $\\mathcal O_K=${mod(d, 4) === 1 ? `\\mathbb Z[\\frac{1+\\sqrt{${d}}}2]` : `\\mathbb Z[\\sqrt{${d}}]`}$.`, `$${d}\\equiv${mod(d, 4)}\\pmod 4$ なので $\\mathcal O_K=${mod(d, 4) === 1 ? `\\mathbb Z[\\frac{1+\\sqrt{${d}}}2]` : `\\mathbb Z[\\sqrt{${d}}]`}$ です。`], [`The discriminant is $${mod(d, 4) === 1 ? `d=${d}` : `4d=${4 * d}`}$, the square of the determinant of the conjugate matrix of the basis.`, `判別式は $${mod(d, 4) === 1 ? `d=${d}` : `4d=${4 * d}`}$ で、基底の共役行列の行列式の 2 乗です。`]],
          ...(fi >= 0 ? { set: { field: fi } } : {}),
        };
      }
      const fi = r.int(0, 5), [d, D, tau] = FIELDS[fi], x = r.int(-5, 6), y = r.nz(-3, 3), N = qn(D, x, y);
      return {
        q: [`In $\\mathbb Z[\\tau]$, $\\tau=${tau}$, compute the norm of $${x}${y < 0 ? '-' : '+'}${Math.abs(y) === 1 ? '' : Math.abs(y)}\\tau$.`, `$\\tau=${tau}$ として、$\\mathbb Z[\\tau]$ の元 $${x}${y < 0 ? '-' : '+'}${Math.abs(y) === 1 ? '' : Math.abs(y)}\\tau$ のノルムを求めてください。`],
        a: { type: 'int', v: N },
        hint: [`$N(x+y\\tau)=(x+y\\tau)(x+y\\bar\\tau)=x^2+xy\\,\\mathrm{tr}\\,\\tau+y^2N(\\tau)$, here $\\mathrm{tr}\\,\\tau=${qf(D)[0]}$ and $N(\\tau)=${qf(D)[1]}$.`, `$N(x+y\\tau)=(x+y\\tau)(x+y\\bar\\tau)=x^2+xy\\,\\mathrm{tr}\\,\\tau+y^2N(\\tau)$ で、ここでは $\\mathrm{tr}\\,\\tau=${qf(D)[0]}$、$N(\\tau)=${qf(D)[1]}$ です。`],
        sol: [[`$N=${x}^2+(${x})(${y})\\cdot${qf(D)[0]}+(${y})^2\\cdot${qf(D)[1]}=${N}$.`, `$N=${x}^2+(${x})(${y})\\cdot${qf(D)[0]}+(${y})^2\\cdot${qf(D)[1]}=${N}$ です。`], [D < 0 ? `For an imaginary field the norm is $|x+y\\tau|^2\\ge0$, the squared distance from $0$ in the lattice picture.` : `For a real field the norm is $\\sigma_1\\sigma_2$ and can be negative; the element lies on the hyperbola $\\sigma_1\\sigma_2=${N}$.`, D < 0 ? `虚 2 次体ではノルムは $|x+y\\tau|^2\\ge0$ で、格子の図での原点からの距離の 2 乗です。` : `実 2 次体ではノルムは $\\sigma_1\\sigma_2$ で負にもなり、この元は双曲線 $\\sigma_1\\sigma_2=${N}$ の上にあります。`]],
        set: { field: fi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const fi = r.int(0, 5), [d, D] = FIELDS[fi], p = r.pick(primes(2, 199)), k = sType(D, p);
        return {
          q: [`How does $${p}$ factor in the ring of integers of $\\mathbb Q(\\sqrt{${d}})$ (discriminant $${D}$)?`, `$${p}$ は $\\mathbb Q(\\sqrt{${d}})$（判別式 $${D}$）の整数環でどのように分解しますか。`],
          a: { type: 'choice', opts: STYPE, v: k, fixed: true },
          hint: ['Compute $(D/p)$: $+1$ splits, $-1$ inert, $0$ ramified. For $p=2$ use $D\\bmod 8$.', '$(D/p)$ を計算します。$+1$ なら分解、$-1$ なら惰性、$0$ なら分岐です。$p=2$ では $D\\bmod 8$ を使います。'],
          sol: [[p === 2 ? (D % 2 === 0 ? `$2\\mid D$, so $(D/2)=0$.` : `$D\\equiv${mod(D, 8)}\\pmod 8$, so $(D/2)=${sym(D, 2)}$.`) : `$\\left(\\frac{${D}}{${p}}\\right)=${sym(D, p)}$ by Euler's criterion.`, p === 2 ? (D % 2 === 0 ? `$2\\mid D$ なので $(D/2)=0$ です。` : `$D\\equiv${mod(D, 8)}\\pmod 8$ なので $(D/2)=${sym(D, 2)}$ です。`) : `オイラーの規準により $\\left(\\frac{${D}}{${p}}\\right)=${sym(D, p)}$ です。`], [`So $${p}$ ${['splits into two primes of norm $' + p + '$', 'stays prime, with residue field of $' + p * p + '$ elements', 'ramifies as the square of a prime of norm $' + p + '$'][k]}.`, `したがって $${p}$ は${['ノルム $' + p + '$ の二つの素イデアルに分解します', '素のままで、剰余体の元の個数は $' + p * p + '$ です', 'ノルム $' + p + '$ の素イデアルの 2 乗に分岐します'][k]}。`]],
          ...setF(fi, p),
        };
      }
      if (form === 1) {
        const c = r.pick([[-4, 'x^2+y^2', (q) => q % 4 === 1, 0, ([x, y]) => x > 0 && y > 0 && x % 2 === 1, ['with $x$ odd', '$x$ は奇数']], [-3, 'x^2+xy+y^2', (q) => q % 3 === 1, 1, ([x, y]) => x > 0 && y > x, ['with $0<x<y$', '$0<x<y$']], [-20, 'x^2+5y^2', (q) => [1, 9].includes(q % 20), 2, ([x, y]) => x > 0 && y > 0, ['', '']]]);
        const p = r.pick(primes(5, 199, c[2])), sol = reps(c[0], p).filter(c[4])[0];
        const plug = c[1].replace(/x/g, `(${sol[0]})`).replace(/y/g, `(${sol[1]})`).replace(/\)\(/g, ')\\cdot(');
        return {
          q: [`Write $${p}=${c[1]}$ in positive integers${c[5][0] ? ' ' + c[5][0] : ''}, and give $(x,y)$.`, `$${p}=${c[1]}$ を正の整数で表し${c[5][1] ? `（${c[5][1]}）` : ''}、$(x,y)$ を答えてください。`],
          a: { type: 'tuple', v: sol, labels: ['$x$', '$y$'] },
          hint: [`The primes above $${p}$ are principal, so some element has norm $${p}$. Try $y=1,2,\\dots$ and test whether the rest is a square.`, `$${p}$ の上の素イデアルは単項なので、ノルム $${p}$ の元があります。$y=1,2,\\dots$ と試し、残りが平方数かどうかを調べます。`],
          sol: [[`$${p}\\equiv${p % Math.abs(c[0])}\\pmod{${Math.abs(c[0])}}$ is the congruence for which the primes above $${p}$ in $\\mathbb Q(\\sqrt{${c[0] === -4 ? -1 : c[0] === -3 ? -3 : -5}})$ are principal, so the norm form represents $${p}$.`, `$${p}\\equiv${p % Math.abs(c[0])}\\pmod{${Math.abs(c[0])}}$ は、$\\mathbb Q(\\sqrt{${c[0] === -4 ? -1 : c[0] === -3 ? -3 : -5}})$ で $${p}$ の上の素イデアルが単項になる合同条件なので、ノルム形式は $${p}$ を表します。`], [`The search gives $(x,y)=(${sol.join(',')})$: $${plug}=${p}$.`, `探すと $(x,y)=(${sol.join(',')})$ で、$${plug}=${p}$ です。`]],
          ...setF(c[3], p),
        };
      }
      const fi = r.int(0, 5), [d, D] = FIELDS[fi], n = Math.abs(D);
      let phi = 0; for (let k = 1; k < n; k++) if (gcd(k, n) === 1) phi++;
      const sp = []; for (let k = 1; k < n; k++) if (gcd(k, n) === 1 && kron(D, k) === 1) sp.push(k);
      return {
        q: [`For how many residue classes $a\\bmod ${n}$ (with $\\gcd(a,${n})=1$) do the primes $p\\equiv a$ split in $\\mathbb Q(\\sqrt{${d}})$?`, `$\\gcd(a,${n})=1$ となる剰余類 $a\\bmod ${n}$ のうち、$p\\equiv a$ の素数が $\\mathbb Q(\\sqrt{${d}})$ で分解するものはいくつありますか。`],
        a: { type: 'int', v: sp.length },
        hint: ['$p\\mapsto(D/p)$ is a nontrivial character of $(\\mathbb Z/|D|)^\\times$, so it is $+1$ on exactly half of the classes.', '$p\\mapsto(D/p)$ は $(\\mathbb Z/|D|)^\\times$ の自明でない指標なので、ちょうど半分の類で $+1$ です。'],
        sol: [[`By quadratic reciprocity $(D/p)$ depends only on $p\\bmod ${n}$, and it is a character of $(\\mathbb Z/${n})^\\times$, a group of order $${phi}$.`, `平方剰余の相互法則により $(D/p)$ は $p\\bmod ${n}$ だけで決まり、位数 $${phi}$ の群 $(\\mathbb Z/${n})^\\times$ の指標です。`], [`It is $+1$ on the classes $${sp.join(',')}$: $${sp.length}=${phi}/2$ of them, so half of all primes split (Dirichlet, Chebotarev).`, `$+1$ となるのは類 $${sp.join(',')}$ で、$${sp.length}=${phi}/2$ 個です。素数のちょうど半分が分解します（ディリクレ、チェボタレフ）。`]],
        set: { field: fi },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick(primes(3, 199, (q) => q !== 5 && kronP(-20, q) === 1)), pr = reps(-20, p).length > 0, rt = qroot(-20, p);
        return {
          q: [`In $\\mathbb Z[\\sqrt{-5}]$ the prime $${p}$ splits, since $(-20/${p})=+1$. Is the prime ideal $\\mathfrak p=(${p},\\sqrt{-5}-${rt[0]})$ principal?`, `$\\mathbb Z[\\sqrt{-5}]$ で素数 $${p}$ は $(-20/${p})=+1$ なので分解します。素イデアル $\\mathfrak p=(${p},\\sqrt{-5}-${rt[0]})$ は単項ですか。`],
          a: { type: 'choice', opts: yn, v: pr ? 0 : 1, fixed: true },
          hint: ['$\\mathfrak p=(\\pi)$ would force $N(\\pi)=x^2+5y^2=p$. Look at $p\\bmod 20$.', '$\\mathfrak p=(\\pi)$ なら $N(\\pi)=x^2+5y^2=p$ となるはずです。$p\\bmod 20$ を見ます。'],
          sol: [[`$${p}\\equiv${p % 20}\\pmod{20}$. The values $x^2+5y^2$ coprime to $10$ are $\\equiv1,9\\pmod{20}$, while the other form $2x^2+2xy+3y^2$ of discriminant $-20$ takes the split primes $\\equiv3,7$.`, `$${p}\\equiv${p % 20}\\pmod{20}$ です。$10$ と互いに素な $x^2+5y^2$ の値は $20$ を法として $1,9$ で、判別式 $-20$ のもう一つの形式 $2x^2+2xy+3y^2$ が $3,7$ の分解する素数をとります。`], [pr ? `So $${p}=${reps(-20, p).filter(([x, y]) => x > 0 && y > 0)[0].map((t, i) => (i ? `5\\cdot${t}^2` : `${t}^2`)).join('+')}$ and $\\mathfrak p$ is principal, generated by an element of norm $${p}$.` : `So no element has norm $${p}$ and $\\mathfrak p$ is not principal: it represents the nontrivial class of the class group $\\mathbb Z/2$.`, pr ? `したがって $${p}=${reps(-20, p).filter(([x, y]) => x > 0 && y > 0)[0].map((t, i) => (i ? `5\\cdot${t}^2` : `${t}^2`)).join('+')}$ で、$\\mathfrak p$ はノルム $${p}$ の元で生成される単項イデアルです。` : `したがってノルム $${p}$ の元はなく、$\\mathfrak p$ は単項ではありません。類群 $\\mathbb Z/2$ の自明でない類を表します。`]],
          ...setF(2, p),
        };
      }
      if (form === 1) {
        const p = r.pick(primes(2, 199, (q) => q !== 23 && kronP(-23, q) === 1)), pr = reps(-23, p).length > 0;
        let c3 = 0; const rr = []; for (let x = 0; x < p; x++) if (mod(x * x * x - x - 1, p) === 0) { c3++; rr.push(x); }
        return {
          q: [`The prime $${p}$ splits in $\\mathbb Q(\\sqrt{-23})$. Modulo $${p}$, the polynomial $x^3-x-1$ has $${c3}$ root${c3 === 1 ? '' : 's'}. Is $${p}=x^2+xy+6y^2$ solvable in integers?`, `素数 $${p}$ は $\\mathbb Q(\\sqrt{-23})$ で分解します。$${p}$ を法として多項式 $x^3-x-1$ の根は $${c3}$ 個です。$${p}=x^2+xy+6y^2$ は整数解をもちますか。`],
          a: { type: 'choice', opts: yn, v: pr ? 0 : 1, fixed: true },
          hint: ['The class group of $\\mathbb Q(\\sqrt{-23})$ is $\\mathbb Z/3$, and its Hilbert class field is the splitting field of $x^3-x-1$.', '$\\mathbb Q(\\sqrt{-23})$ の類群は $\\mathbb Z/3$ で、そのヒルベルト類体は $x^3-x-1$ の分解体です。'],
          sol: [[`A split prime $\\mathfrak p$ is principal exactly when it splits completely in the Hilbert class field, that is, when $x^3-x-1$ has three roots modulo $${p}$.`, `分解した素イデアル $\\mathfrak p$ が単項であるのは、それがヒルベルト類体で完全分解するとき、つまり $x^3-x-1$ が $${p}$ を法として三つの根をもつときちょうどです。`], [pr ? `Here there are three roots ($${rr.join(',')}$), and indeed $${p}=${(() => { const s = reps(-23, p).filter(([x, y]) => y > 0).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; return `(${s[0]})^2+(${s[0]})(${s[1]})+6\\cdot${s[1]}^2`; })()}$.` : `Here there ${c3 === 1 ? 'is only one root' : 'are none'}, so $\\mathfrak p$ is not principal and $${p}$ is represented by $2x^2\\pm xy+3y^2$ instead.`, pr ? `ここでは根は三つ（$${rr.join(',')}$）で、実際 $${p}=${(() => { const s = reps(-23, p).filter(([x, y]) => y > 0).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]))[0]; return `(${s[0]})^2+(${s[0]})(${s[1]})+6\\cdot${s[1]}^2`; })()}$ です。` : `ここでは根は${c3 === 1 ? '一つだけ' : 'ありません'}。したがって $\\mathfrak p$ は単項ではなく、$${p}$ は代わりに $2x^2\\pm xy+3y^2$ で表されます。`]],
          ...setF(3, p),
        };
      }
      const fi = r.int(0, 5), [d, D, tau] = FIELDS[fi], p = r.pick(primes(3, 97, (q) => kronP(D, q) === 1)), rt = qroot(D, p), [t, n] = qf(D);
      return {
        q: [`The prime $${p}$ splits in $\\mathbb Z[\\tau]$, $\\tau=${tau}$, whose minimal polynomial is $x^2${t ? '-x' : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}$. The two primes above $${p}$ are $(${p},\\tau-r)$ for its roots $r$ modulo $${p}$. Find the smaller root $r$ in $\\{0,\\dots,${p - 1}\\}$.`, `素数 $${p}$ は $\\mathbb Z[\\tau]$（$\\tau=${tau}$、最小多項式 $x^2${t ? '-x' : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}$）で分解します。$${p}$ の上の二つの素イデアルは、$${p}$ を法とする根 $r$ による $(${p},\\tau-r)$ です。$\\{0,\\dots,${p - 1}\\}$ の中の小さい方の根 $r$ を求めてください。`],
        a: { type: 'int', v: rt[0] },
        hint: [`Solve $r^2${t ? '-r' : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}\\equiv0\\pmod{${p}}$; the two roots add up to $${t}$ modulo $${p}$.`, `$r^2${t ? '-r' : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}\\equiv0\\pmod{${p}}$ を解きます。二つの根の和は $${p}$ を法として $${t}$ です。`],
        sol: [[`The roots modulo $${p}$ are $r=${rt.join(',\\ ')}$ (check: $${rt[0]}^2${t ? `-${rt[0]}` : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}=${rt[0] * rt[0] - t * rt[0] + n}$, a multiple of $${p}$).`, `$${p}$ を法とする根は $r=${rt.join(',\\ ')}$ です（確認：$${rt[0]}^2${t ? `-${rt[0]}` : ''}${n < 0 ? '-' : '+'}${Math.abs(n)}=${rt[0] * rt[0] - t * rt[0] + n}$ は $${p}$ の倍数）。`], [`By Dedekind's criterion $(${p})=(${p},\\tau-${rt[0]})(${p},\\tau-${rt[1]})$, two distinct primes of norm $${p}$, conjugate to each other.`, `デデキントの判定法により $(${p})=(${p},\\tau-${rt[0]})(${p},\\tau-${rt[1]})$ で、互いに共役なノルム $${p}$ の相異なる素イデアルです。`]],
        ...setF(fi, p),
      };
    },
  ];
})();
