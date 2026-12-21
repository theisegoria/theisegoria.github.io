'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, DEG = PI / 180;
  const CUB = [
    { k: 'P', en: 'simple cubic', ja: '単純立方', lat: 11, z: 6, nn: 1, pf: PI / 6, n: 1 },
    { k: 'I', en: 'body-centered cubic', ja: '体心立方', lat: 12, z: 8, nn: Math.sqrt(3) / 2, pf: (PI * Math.sqrt(3)) / 8, n: 2 },
    { k: 'F', en: 'face-centered cubic', ja: '面心立方', lat: 13, z: 12, nn: Math.SQRT1_2, pf: PI / (3 * Math.SQRT2), n: 4 },
  ];
  const XT = [{ en: 'copper', ja: '銅', a: 3.6149, xt: 0, rule: 'F' }, { en: 'α-iron', ja: 'α 鉄', a: 2.8665, xt: 1, rule: 'I' }, { en: 'rock salt', ja: '岩塩', a: 5.6402, xt: 2, rule: 'F' }];
  const xtName = (x, ja) => (ja ? x.ja : x.en).replace('α', '$\\alpha$');
  const ok = (rule, h, k, l) => (rule === 'I' ? (h + k + l) % 2 === 0 : (h % 2 === k % 2 && k % 2 === l % 2));
  const famFor = (r, rule) => { for (;;) { const h = r.int(1, 4), k = r.int(0, h), l = r.int(0, k); if (ok(rule, h, k, l)) return [h, k, l]; } };
  const hkl = (t) => `(${t.join('')})`;

  /* ---------------- xtal-bravais ---------------- */
  Q['xtal-bravais'] = [
    (r) => {
      const form = r.int(0, 2), c = r.pick(CUB);
      if (form === 0) {
        const o = r.pick([['P', 1, 11, 'primitive', '単純'], ['C', 2, 4, 'base-centered', '底心'], ['I', 2, 12, 'body-centered', '体心'], ['F', 4, 13, 'face-centered', '面心'], ['R', 3, 9, 'rhombohedral (hexagonal setting)', '菱面体（六方の取り方）']]);
        return {
          q: [`How many lattice points does a ${o[3]} (${o[0]}) conventional cell contain?`, `${o[4]}（${o[0]}）の慣用単位胞は格子点をいくつ含みますか。`],
          a: { type: 'int', v: o[1] },
          hint: ['A corner point is shared by 8 cells, a face point by 2, an interior point by 1.', '頂点の点は 8 個の単位胞に、面の点は 2 個に共有され、内部の点は 1 個の単位胞だけのものです。'],
          sol: [['The 8 corners contribute $8\\times\\tfrac18=1$.', '8 つの頂点の寄与は $8\\times\\tfrac18=1$ です。'], [`The centering adds ${o[1] - 1} more, so the cell holds ${o[1]} lattice point${o[1] > 1 ? 's' : ''} and is ${o[1]} times a primitive cell.`, `心の点が ${o[1] - 1} 個加わるので、単位胞は格子点を ${o[1]} 個含み、基本単位胞の ${o[1]} 倍です。`]],
          set: { lat: o[2] },
        };
      }
      if (form === 1) {
        const a = r.step(2.8, 5.6, 0.1);
        return {
          q: [`In a ${c.en} lattice with cube edge $a=${n(a, 1)}$ Å, how far apart are nearest neighbors? In Å.`, `立方体の辺 $a=${n(a, 1)}$ Å の${c.ja}格子で、最近接の格子点どうしの距離はいくらですか。Å で答えてください。`],
          a: { type: 'num', v: c.nn * a, rel: 0.003, unit: ['Å', 'Å'] },
          hint: [c.k === 'P' ? 'Along a cube edge.' : c.k === 'I' ? 'From a corner to the body center.' : 'From a corner to a face center.', c.k === 'P' ? '立方体の辺に沿った距離です。' : c.k === 'I' ? '頂点から体心までです。' : '頂点から面心までです。'],
          sol: [[`The distance is $${c.k === 'P' ? 'a' : c.k === 'I' ? '\\tfrac{\\sqrt3}{2}a' : '\\tfrac{a}{\\sqrt2}'}$.`, `距離は $${c.k === 'P' ? 'a' : c.k === 'I' ? '\\tfrac{\\sqrt3}{2}a' : '\\tfrac{a}{\\sqrt2}'}$ です。`], [`$= ${n(c.nn * a, 4)}$ Å, with ${c.z} such neighbors.`, `$= ${n(c.nn * a, 4)}$ Å で、そのような近接点は ${c.z} 個あります。`]],
          set: { lat: c.lat },
        };
      }
      return {
        q: [`What is the coordination number (number of nearest neighbors) of the ${c.en} lattice?`, `${c.ja}格子の配位数（最近接の点の数）はいくつですか。`],
        a: { type: 'int', v: c.z },
        hint: ['Count the points at the shortest distance from one lattice point.', '1 つの格子点から最短距離にある点を数えます。'],
        sol: [[c.k === 'P' ? 'Two along each of the three axes.' : c.k === 'I' ? 'The eight body centers of the cells meeting at a corner.' : 'Four face centers in each of the three coordinate planes.', c.k === 'P' ? '3 本の軸それぞれに沿って 2 個ずつです。' : c.k === 'I' ? '頂点で接する 8 個の単位胞の体心です。' : '3 つの座標平面それぞれに 4 個ずつの面心です。'], [`$z=${c.z}$.`, `$z=${c.z}$ です。`]],
        set: { lat: c.lat },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick(CUB);
        return {
          q: [`What fraction of space do touching equal spheres fill when centered on a ${c.en} lattice? Four decimals.`, `${c.ja}格子の点を中心とする、接し合う同じ大きさの球は、空間のどれだけを満たしますか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: c.pf, tol: 0.00006 },
          hint: ['Sphere radius is half the nearest-neighbor distance; divide by the volume per lattice point.', '球の半径は最近接距離の半分です。格子点 1 個あたりの体積で割ります。'],
          sol: [[`With $a=1$: radius $${n(c.nn / 2, 4)}$, volume per point $1/${c.n}$.`, `$a=1$ とすると、半径は $${n(c.nn / 2, 4)}$、格子点 1 個あたりの体積は $1/${c.n}$ です。`], [`$\\phi=\\tfrac43\\pi(${n(c.nn / 2, 4)})^3\\times${c.n}=${n(c.pf, 4)}$.`, `$\\phi=\\tfrac43\\pi(${n(c.nn / 2, 4)})^3\\times${c.n}=${n(c.pf, 4)}$ です。`]],
          set: { lat: c.lat },
        };
      }
      if (form === 1) {
        const c = r.pick(CUB), a = r.step(2.5, 6, 0.1);
        return {
          q: [`A ${c.en} crystal has cube edge $a=${n(a, 1)}$ Å. What is the volume of its primitive cell, in Å³?`, `${c.ja}の結晶の立方体の辺は $a=${n(a, 1)}$ Å です。基本単位胞の体積は何 Å³ ですか。`],
          a: { type: 'num', v: a ** 3 / c.n, rel: 0.003, unit: ['Å³', 'Å³'] },
          hint: ['The conventional cell holds $n$ lattice points.', '慣用単位胞は $n$ 個の格子点を含みます。'],
          sol: [[`$a^3=${n(a ** 3, 4)}$ Å³ and $n=${c.n}$.`, `$a^3=${n(a ** 3, 4)}$ Å³、$n=${c.n}$ です。`], [`$V_{\\mathrm{prim}}=a^3/${c.n}=${n(a ** 3 / c.n, 4)}$ Å³, the volume each lattice point owns.`, `$V_{\\mathrm{prim}}=a^3/${c.n}=${n(a ** 3 / c.n, 4)}$ Å³ で、各格子点がもつ体積です。`]],
          set: { lat: c.lat },
        };
      }
      const ca = r.step(0.8, 1.6, 0.05), dd = Math.sqrt(2 + ca * ca) / 2, nn = Math.min(dd, 1, ca);
      return {
        q: [`A body-centered tetragonal lattice has $a=1$ and $c/a=${n(ca, 2)}$. What is the nearest-neighbor distance?`, `体心正方格子が $a=1$、$c/a=${n(ca, 2)}$ です。最近接距離はいくらですか。`],
        a: { type: 'num', v: nn, tol: 0.0005 },
        hint: ['Compare the body diagonal half $\\sqrt{2+(c/a)^2}/2$ with $a$ and $c$.', '体対角線の半分 $\\sqrt{2+(c/a)^2}/2$ を $a$ や $c$ と比べます。'],
        sol: [[`Candidates: $\\sqrt{2+${n(ca * ca, 4)}}/2=${n(dd, 4)}$, $a=1$, $c=${n(ca, 2)}$.`, `候補は $\\sqrt{2+${n(ca * ca, 4)}}/2=${n(dd, 4)}$、$a=1$、$c=${n(ca, 2)}$ です。`], [`The smallest is $${n(nn, 4)}$; at $c/a=\\sqrt2$ the diagonal and in-plane neighbors would tie, giving fcc.`, `最小は $${n(nn, 4)}$ です。$c/a=\\sqrt2$ なら対角線方向と面内の近接点が同じ距離になり、面心立方になります。`]],
        set: { lat: 8, ca },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For which axial ratio $c/a$ does the body-centered tetragonal lattice become face-centered cubic?', '体心正方格子が面心立方格子になるのは、軸比 $c/a$ がいくらのときですか。'],
        a: { type: 'num', v: Math.SQRT2, rel: 0.002, show: '\\sqrt2' },
        hint: ['Make the eight diagonal neighbors as close as the four in-plane ones.', '対角線方向の 8 個の近接点を、面内の 4 個と同じ近さにします。'],
        sol: [['Set $\\sqrt{2+(c/a)^2}/2=1$, so $(c/a)^2=2$.', '$\\sqrt{2+(c/a)^2}/2=1$ とおくと $(c/a)^2=2$ です。'], ['$c/a=\\sqrt2$: twelve neighbors at distance $a$, the fcc lattice with edge $\\sqrt2a$. This is the Bain path between bcc ($c/a=1$) and fcc iron.', '$c/a=\\sqrt2$ で、距離 $a$ に 12 個の近接点があり、辺 $\\sqrt2a$ の面心立方格子です。これが体心立方（$c/a=1$）と面心立方の鉄を結ぶベイン経路です。']],
        set: { lat: 8, ca: 1.41 },
      };
      if (form === 1) return {
        q: ['In a body-centered tetragonal lattice with $a=1$, write the distance from a corner to the body center as a function of $r=c/a$.', '$a=1$ の体心正方格子で、頂点から体心までの距離を $r=c/a$ の関数として書いてください。'],
        a: { type: 'expr', v: 'sqrt(2+r^2)/2', vars: ['r'], dom: { r: [0.5, 2.5] }, lhs: ['$d(r)=$', '$d(r)=$'] },
        hint: ['The body center is at $(\\tfrac12,\\tfrac12,\\tfrac r2)$.', '体心は $(\\tfrac12,\\tfrac12,\\tfrac r2)$ にあります。'],
        sol: [['$d^2=\\tfrac14+\\tfrac14+\\tfrac{r^2}4$.', '$d^2=\\tfrac14+\\tfrac14+\\tfrac{r^2}4$ です。'], ['$d=\\sqrt{2+r^2}/2$, equal to $a=1$ exactly at $r=\\sqrt2$ and to $\\sqrt3/2$ (bcc) at $r=1$.', '$d=\\sqrt{2+r^2}/2$ で、ちょうど $r=\\sqrt2$ で $a=1$ に、$r=1$ で $\\sqrt3/2$（体心立方）に等しくなります。']],
        set: { lat: 8, ca: 1 },
      };
      const o = r.pick([{ en: 'α-iron (bcc)', ja: 'α 鉄（体心立方）', a: 2.8665, nC: 2, M: 55.845, lat: 12 }, { en: 'copper (fcc)', ja: '銅（面心立方）', a: 3.6149, nC: 4, M: 63.546, lat: 13 }, { en: 'aluminum (fcc)', ja: 'アルミニウム（面心立方）', a: 4.0495, nC: 4, M: 26.982, lat: 13 }, { en: 'tungsten (bcc)', ja: 'タングステン（体心立方）', a: 3.1652, nC: 2, M: 183.84, lat: 12 }]);
      const rho = (o.nC * o.M) / (6.02214076e23 * (o.a * 1e-8) ** 3);
      return {
        q: [`${o.en.replace('α', '$\\alpha$')} has cube edge $a=${o.a}$ Å and molar mass $${o.M}$ g/mol. What is its density, in g/cm³?`, `${o.ja.replace('α', '$\\alpha$')}の立方体の辺は $a=${o.a}$ Å、モル質量は $${o.M}$ g/mol です。密度は何 g/cm³ ですか。`],
        a: { type: 'num', v: rho, rel: 0.004, unit: ['g/cm³', 'g/cm³'] },
        hint: ['Mass of the atoms in one conventional cell over its volume; $N_A=6.022\\times10^{23}$.', '慣用単位胞 1 個の中の原子の質量をその体積で割ります。$N_A=6.022\\times10^{23}$ です。'],
        sol: [[`The cell holds $${o.nC}$ atoms of mass $${o.M}/N_A$ g in $(${o.a}\\times10^{-8}\\,\\mathrm{cm})^3=${n((o.a * 1e-8) ** 3, 4)}$ cm³.`, `単位胞は質量 $${o.M}/N_A$ g の原子を $${o.nC}$ 個、体積 $(${o.a}\\times10^{-8}\\,\\mathrm{cm})^3=${n((o.a * 1e-8) ** 3, 4)}$ cm³ に含みます。`], [`$\\rho=${n(rho, 4)}$ g/cm³, close to the handbook value: X-ray lattice constants are how Avogadro's number was first measured precisely.`, `$\\rho=${n(rho, 4)}$ g/cm³ で、便覧の値に近い値です。X 線で測った格子定数は、アボガドロ数を初めて精密に測る方法でした。`]],
        set: { lat: o.lat },
      };
    },
  ];

  /* ---------------- xtal-ewald ---------------- */
  Q['xtal-ewald'] = [
    (r) => {
      const form = r.int(0, 2), x = r.pick(XT), f = famFor(r, x.rule), N = f[0] ** 2 + f[1] ** 2 + f[2] ** 2, d = x.a / Math.sqrt(N);
      if (form === 0) return {
        q: [`What is the spacing $d_{${f.join('')}}$ of the ${hkl(f)} planes of ${xtName(x)} ($a=${x.a}$ Å)? In Å.`, `${xtName(x, true)}（$a=${x.a}$ Å）の ${hkl(f)} 面の間隔 $d_{${f.join('')}}$ はいくらですか。Å で答えてください。`],
        a: { type: 'num', v: d, rel: 0.002, unit: ['Å', 'Å'] },
        hint: ['$d=a/\\sqrt{h^2+k^2+l^2}$ for a cubic crystal.', '立方晶では $d=a/\\sqrt{h^2+k^2+l^2}$ です。'],
        sol: [[`$h^2+k^2+l^2=${N}$.`, `$h^2+k^2+l^2=${N}$ です。`], [`$d=${x.a}/\\sqrt{${N}}=${n(d, 4)}$ Å, and the reciprocal-lattice point is $1/d=${n(1 / d, 4)}$ Å$^{-1}$ from the origin.`, `$d=${x.a}/\\sqrt{${N}}=${n(d, 4)}$ Å で、逆格子点は原点から $1/d=${n(1 / d, 4)}$ Å$^{-1}$ の距離にあります。`]],
        set: { xt: x.xt },
      };
      if (form === 1) {
        const lam = r.step(1.3, 2.5, 0.01);
        return {
          q: [`With X-rays of wavelength $\\lambda=${n(lam, 2)}$ Å, what is the smallest lattice-plane spacing that can give a reflection? In Å.`, `波長 $\\lambda=${n(lam, 2)}$ Å の X 線で反射を起こせる格子面の間隔の最小値はいくらですか。Å で答えてください。`],
          a: { type: 'num', v: lam / 2, rel: 0.002, unit: ['Å', 'Å'] },
          hint: ['$\\sin\\theta\\le1$ in Bragg\'s law.', 'ブラッグの法則で $\\sin\\theta\\le1$ です。'],
          sol: [['$2d\\sin\\theta=\\lambda$ needs $d\\ge\\lambda/2$.', '$2d\\sin\\theta=\\lambda$ には $d\\ge\\lambda/2$ が必要です。'], [`$d_{\\min}=${n(lam / 2, 4)}$ Å: the radius $2/\\lambda$ of the limiting sphere.`, `$d_{\\min}=${n(lam / 2, 4)}$ Å で、限界球の半径 $2/\\lambda$ に対応します。`]],
          set: { lam },
        };
      }
      return {
        q: [`How far from the origin of reciprocal space is the point $(${f.join(',')})$ of ${xtName(x)} ($a=${x.a}$ Å)? In Å$^{-1}$.`, `${xtName(x, true)}（$a=${x.a}$ Å）の逆格子点 $(${f.join(',')})$ は、逆空間の原点からどれだけ離れていますか。Å$^{-1}$ で答えてください。`],
        a: { type: 'num', v: Math.sqrt(N) / x.a, rel: 0.002 },
        hint: ['$|\\mathbf G|=\\sqrt{h^2+k^2+l^2}/a=1/d$.', '$|\\mathbf G|=\\sqrt{h^2+k^2+l^2}/a=1/d$ です。'],
        sol: [[`$\\sqrt{${N}}/${x.a}$.`, `$\\sqrt{${N}}/${x.a}$ です。`], [`$|\\mathbf G|=${n(Math.sqrt(N) / x.a, 4)}$ Å$^{-1}$, the reciprocal of the plane spacing.`, `$|\\mathbf G|=${n(Math.sqrt(N) / x.a, 4)}$ Å$^{-1}$ で、面間隔の逆数です。`]],
        set: { xt: x.xt },
      };
    },
    (r) => {
      const form = r.int(0, 2), x = r.pick(XT);
      if (form === 0) {
        let f, d, lam; do { f = famFor(r, x.rule); d = x.a / Math.hypot(...f); lam = r.pick([1.5406, 1.7890, 1.9373, 2.2897]); } while (lam / (2 * d) >= 1);
        const tt = (2 * Math.asin(lam / (2 * d))) / DEG;
        return {
          q: [`At what angle $2\\theta$ does the ${hkl(f)} reflection of ${xtName(x)} ($a=${x.a}$ Å) appear with $\\lambda=${lam}$ Å? In degrees.`, `$\\lambda=${lam}$ Å のとき、${xtName(x, true)}（$a=${x.a}$ Å）の ${hkl(f)} 反射は $2\\theta$ がいくらのところに現れますか。度で答えてください。`],
          a: { type: 'num', v: tt, tol: 0.03, unit: ['°', '°'] },
          hint: ['Find $d$, then $\\sin\\theta=\\lambda/2d$.', '$d$ を求めてから $\\sin\\theta=\\lambda/2d$ とします。'],
          sol: [[`$d=${n(d, 4)}$ Å, so $\\sin\\theta=${lam}/${n(2 * d, 4)}=${n(lam / (2 * d), 4)}$.`, `$d=${n(d, 4)}$ Å なので $\\sin\\theta=${lam}/${n(2 * d, 4)}=${n(lam / (2 * d), 4)}$ です。`], [`$\\theta=${n(tt / 2, 4)}^\\circ$ and $2\\theta=${n(tt, 4)}^\\circ$, the angle between the incident and diffracted beams.`, `$\\theta=${n(tt / 2, 4)}^\\circ$、$2\\theta=${n(tt, 4)}^\\circ$ で、入射ビームと回折ビームのなす角です。`]],
          set: { xt: x.xt, lam: Math.round(lam * 100) / 100, mode: 0 },
        };
      }
      if (form === 1) {
        const f = famFor(r, x.rule), d = x.a / Math.hypot(...f), th = r.step(10, 60, 1), lam = 2 * d * Math.sin(th * DEG);
        return {
          q: [`In a Laue experiment the ${hkl(f)} planes of ${xtName(x)} ($a=${x.a}$ Å) make $\\theta=${th}^\\circ$ with the white beam. Which wavelength do they reflect in first order? In Å.`, `ラウエ法で、${xtName(x, true)}（$a=${x.a}$ Å）の ${hkl(f)} 面が白色ビームと $\\theta=${th}^\\circ$ をなしています。1 次で反射する波長は何 Å ですか。`],
          a: { type: 'num', v: lam, rel: 0.003, unit: ['Å', 'Å'] },
          hint: ['The crystal picks the wavelength: $\\lambda=2d\\sin\\theta$.', '結晶が波長を選びます。$\\lambda=2d\\sin\\theta$ です。'],
          sol: [[`$d=${n(d, 4)}$ Å.`, `$d=${n(d, 4)}$ Å です。`], [`$\\lambda=2(${n(d, 4)})\\sin${th}^\\circ=${n(lam, 4)}$ Å; the second-order point $2\\mathbf G$ reflects $\\lambda/2$ in the same direction.`, `$\\lambda=2(${n(d, 4)})\\sin${th}^\\circ=${n(lam, 4)}$ Å です。2 次の点 $2\\mathbf G$ は同じ方向に $\\lambda/2$ を反射します。`]],
        };
      }
      const d = r.step(1.5, 4, 0.1), lam = r.step(1.3, 2.5, 0.1), nMax = Math.floor((2 * d) / lam + 1e-12);
      return {
        q: [`Planes with spacing $d=${n(d, 1)}$ Å, X-rays with $\\lambda=${n(lam, 1)}$ Å. What is the highest order $n$ of Bragg reflection?`, `間隔 $d=${n(d, 1)}$ Å の面に波長 $\\lambda=${n(lam, 1)}$ Å の X 線を当てます。ブラッグ反射の最高次数 $n$ はいくつですか。`],
        a: { type: 'int', v: nMax },
        hint: ['$n\\lambda=2d\\sin\\theta\\le2d$.', '$n\\lambda=2d\\sin\\theta\\le2d$ です。'],
        sol: [[`$n\\le2d/\\lambda=${n((2 * d) / lam, 4)}$.`, `$n\\le2d/\\lambda=${n((2 * d) / lam, 4)}$ です。`], [`So $n_{\\max}=${nMax}$: the points $\\mathbf G,2\\mathbf G,\\ldots,${nMax}\\mathbf G$ lie inside the limiting sphere.`, `したがって $n_{\\max}=${nMax}$ です。点 $\\mathbf G,2\\mathbf G,\\ldots,${nMax}\\mathbf G$ が限界球の内側にあります。`]],
        set: { lam },
      };
    },
    (r) => {
      const form = r.int(0, 2), x = r.pick(XT);
      if (form === 0) {
        const f = famFor(r, x.rule), N = f[0] ** 2 + f[1] ** 2 + f[2] ** 2, lam = 1.5406, d = x.a / Math.sqrt(N);
        if (lam / (2 * d) >= 1) return Q['xtal-ewald'][2](r);
        const tt = (2 * Math.asin(lam / (2 * d))) / DEG, a = (lam * Math.sqrt(N)) / (2 * Math.sin((tt / 2) * DEG));
        const ttR = Math.round(tt * 100) / 100, aR = (lam * Math.sqrt(N)) / (2 * Math.sin((ttR / 2) * DEG));
        return {
          q: [`A cubic crystal shows its ${hkl(f)} line at $2\\theta=${n(ttR, 2)}^\\circ$ with Cu $K\\alpha$ ($\\lambda=1.5406$ Å). What is the lattice constant $a$? In Å.`, `立方晶の結晶の ${hkl(f)} の線が、Cu の $K\\alpha$（$\\lambda=1.5406$ Å）で $2\\theta=${n(ttR, 2)}^\\circ$ に現れます。格子定数 $a$ は何 Å ですか。`],
          a: { type: 'num', v: aR, rel: 0.002, unit: ['Å', 'Å'] },
          hint: ['Bragg gives $d$; then $a=d\\sqrt{h^2+k^2+l^2}$.', 'ブラッグの法則で $d$ を求め、$a=d\\sqrt{h^2+k^2+l^2}$ とします。'],
          sol: [[`$d=\\lambda/2\\sin${n(ttR / 2, 4)}^\\circ=${n(aR / Math.sqrt(N), 4)}$ Å.`, `$d=\\lambda/2\\sin${n(ttR / 2, 4)}^\\circ=${n(aR / Math.sqrt(N), 4)}$ Å です。`], [`$a=d\\sqrt{${N}}=${n(aR, 4)}$ Å${Math.abs(a - x.a) < 0.01 ? `, the lattice constant of ${x.en.replace('α', '$\\alpha$')}` : ''}.`, `$a=d\\sqrt{${N}}=${n(aR, 4)}$ Å です。`]],
          set: { xt: x.xt, lam: 1.54, mode: 0 },
        };
      }
      if (form === 1) {
        const lam = r.step(1.3, 2.5, 0.01), h = r.pick([2, 4]), d = x.rule === 'I' && h === 2 ? x.a / 2 : x.a / h;
        if (lam / (2 * d) >= 1) return Q['xtal-ewald'][2](r);
        const om = Math.acos(-lam / (2 * d)) / DEG;
        return {
          q: [`The beam runs along $+x$ and the point $(${h}00)$ of ${xtName(x)} ($a=${x.a}$ Å) is turned by $\\omega$ from $+x$ about the vertical axis. For $\\lambda=${n(lam, 2)}$ Å, at which $\\omega$ between $0^\\circ$ and $180^\\circ$ does it reflect? In degrees.`, `ビームは $+x$ 方向に進み、${xtName(x, true)}（$a=${x.a}$ Å）の点 $(${h}00)$ を鉛直軸のまわりに $+x$ から $\\omega$ だけ回します。$\\lambda=${n(lam, 2)}$ Å のとき、$0^\\circ$ から $180^\\circ$ の間のどの $\\omega$ で反射しますか。度で答えてください。`],
          a: { type: 'num', v: om, tol: 0.05, unit: ['°', '°'] },
          hint: ['Reflection needs $2\\mathbf k_0\\cdot\\mathbf G+G^2=0$ with $\\mathbf k_0\\cdot\\mathbf G=G\\cos\\omega/\\lambda$.', '反射には $2\\mathbf k_0\\cdot\\mathbf G+G^2=0$ が必要で、$\\mathbf k_0\\cdot\\mathbf G=G\\cos\\omega/\\lambda$ です。'],
          sol: [[`$G=1/d=${n(1 / d, 4)}$ Å$^{-1}$, and the condition gives $\\cos\\omega=-\\lambda G/2=${n(-lam / (2 * d), 4)}$.`, `$G=1/d=${n(1 / d, 4)}$ Å$^{-1}$ で、条件から $\\cos\\omega=-\\lambda G/2=${n(-lam / (2 * d), 4)}$ です。`], [`$\\omega=${n(om, 4)}^\\circ$, which is $90^\\circ+\\theta$: the planes make the Bragg angle $\\theta=${n(om - 90, 4)}^\\circ$ with the beam.`, `$\\omega=${n(om, 4)}^\\circ$ で、これは $90^\\circ+\\theta$ です。格子面はビームとブラッグ角 $\\theta=${n(om - 90, 4)}^\\circ$ をなします。`]],
          set: { xt: x.xt, lam, omega: Math.round(om * 2) / 2, mode: 0 },
        };
      }
      return {
        q: ['Write the Bragg angle $\\theta$ (in radians) as a function of the wavelength $\\lambda$ for planes of spacing $d=2$ Å.', '間隔 $d=2$ Å の面について、ブラッグ角 $\\theta$（ラジアン）を波長 $\\lambda$ の関数として書いてください。'],
        a: { type: 'expr', v: 'asin(L/4)', vars: ['L'], dom: { L: [0.5, 3.5] }, lhs: ['$\\theta(L)=$', '$\\theta(L)=$'] },
        hint: ['Write $L$ for $\\lambda$ and solve $2d\\sin\\theta=L$.', '$\\lambda$ を $L$ と書き、$2d\\sin\\theta=L$ を解きます。'],
        sol: [['$\\sin\\theta=L/(2\\cdot2)=L/4$.', '$\\sin\\theta=L/(2\\cdot2)=L/4$ です。'], ['$\\theta=\\arcsin(L/4)$, defined only for $L\\le4$ Å: longer waves cannot resolve these planes.', '$\\theta=\\arcsin(L/4)$ で、$L\\le4$ Å のときだけ定義されます。それより長い波ではこの面を分解できません。']],
      };
    },
  ];

  /* ---------------- xtal-structure-factor ---------------- */
  const triple = (r) => [r.int(0, 4), r.int(0, 4), r.int(0, 4)];
  const nz = (t) => t[0] + t[1] + t[2] > 0;
  Q['xtal-structure-factor'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form <= 1) {
        let t; do { t = triple(r); } while (!nz(t));
        const bcc = form === 0, on = bcc ? (t[0] + t[1] + t[2]) % 2 === 0 : (t[0] % 2 === t[1] % 2 && t[1] % 2 === t[2] % 2);
        return {
          q: [`Does the ${hkl(t)} reflection appear for a ${bcc ? 'body' : 'face'}-centered cubic crystal of one element?`, `1 種類の元素からなる${bcc ? '体心' : '面心'}立方の結晶で、${hkl(t)} 反射は現れますか。`],
          a: { type: 'choice', opts: [['Yes, it is allowed', 'はい、許されます'], ['No, it is a systematic absence', 'いいえ、消滅則で消えます']], v: on ? 0 : 1, fixed: true },
          hint: [bcc ? 'bcc: $h+k+l$ must be even.' : 'fcc: $h,k,l$ all even or all odd.', bcc ? '体心立方：$h+k+l$ が偶数でなければなりません。' : '面心立方：$h,k,l$ がすべて偶数かすべて奇数です。'],
          sol: [[bcc ? `$h+k+l=${t[0] + t[1] + t[2]}$ is ${on ? 'even' : 'odd'}.` : `The indices ${t.join(', ')} are ${on ? 'unmixed' : 'mixed'}.`, bcc ? `$h+k+l=${t[0] + t[1] + t[2]}$ は${on ? '偶数' : '奇数'}です。` : `指数 ${t.join('、')} は${on ? 'そろっています' : '偶奇が混ざっています'}。`], [on ? ['So the phasors add, and the reflection is present.', 'したがってフェーザーは足し合わさり、反射は現れます。'] : ['So the phasors cancel exactly: $F=0$.', 'したがってフェーザーはちょうど打ち消し合い、$F=0$ です。']][0]],
          set: { st: bcc ? 1 : 2, h: t[0], k: t[1], l: t[2] },
        };
      }
      const o = r.pick([['bcc', '体心立方', 2, 1], ['fcc', '面心立方', 4, 2], ['rock salt', '岩塩', 8, 3], ['cesium chloride', '塩化セシウム', 2, 5], ['diamond', 'ダイヤモンド構造', 8, 6]]);
      return {
        q: [`How many atoms does the cubic conventional cell of the ${o[0]} structure contain?`, `${o[1]}の立方晶の慣用単位胞は、原子をいくつ含みますか。`],
        a: { type: 'int', v: o[2] },
        hint: ['Each atom of the cell contributes one phasor to $F_{hkl}$.', '単位胞の各原子が $F_{hkl}$ にフェーザーを 1 つずつ加えます。'],
        sol: [['Count lattice points per cell and multiply by the atoms per lattice point.', '単位胞あたりの格子点の数に、格子点あたりの原子の数を掛けます。'], [`${o[2]} atoms, so ${o[2]} phasors in the structure factor.`, `原子は ${o[2]} 個で、構造因子のフェーザーも ${o[2]} 個です。`]],
        set: { st: o[3] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const even = r.chance(0.5), t = even ? r.pick([[2, 0, 0], [2, 2, 0], [2, 2, 2], [4, 0, 0]]) : r.pick([[1, 1, 1], [3, 1, 1], [3, 3, 1]]), F = even ? 4 * (10 + 18) : 4 * Math.abs(10 - 18);
        return {
          q: [`In rock salt, with form factors taken as the electron counts of Na$^+$ ($10$) and Cl$^-$ ($18$), what is $|F_{${t.join('')}}|$?`, `岩塩で、形状因子を Na$^+$（$10$）と Cl$^-$（$18$）の電子数とみなすとき、$|F_{${t.join('')}}|$ はいくらですか。`],
          a: { type: 'num', v: F, tol: 0.01 },
          hint: ['Na on the fcc points; Cl shifted by $(\\tfrac12,0,0)$, which adds the phase $e^{i\\pi h}$.', 'Na は面心立方の点に、Cl は $(\\tfrac12,0,0)$ だけずれた点にあり、位相 $e^{i\\pi h}$ が加わります。'],
          sol: [[`The fcc sum gives $4$ for unmixed indices, and $e^{i\\pi h}=${even ? '+1' : '-1'}$ here.`, `面心立方の和はそろった指数で $4$ を与え、ここでは $e^{i\\pi h}=${even ? '+1' : '-1'}$ です。`], [`$|F|=4\\,|10${even ? '+' : '-'}18|=${F}$: ${even ? 'strong' : 'weak, since the two ions nearly cancel'}.`, `$|F|=4\\,|10${even ? '+' : '-'}18|=${F}$ で、${even ? '強い反射です' : '2 つのイオンがほぼ打ち消し合うので弱い反射です'}。`]],
          set: { st: 3, h: t[0], k: t[1], l: t[2] },
        };
      }
      if (form === 1) {
        const t = r.pick([[1, 1, 1], [3, 1, 1], [2, 2, 0], [4, 0, 0], [2, 0, 0], [2, 2, 2], [4, 2, 2], [3, 3, 1], [4, 2, 0]]), s = t[0] + t[1] + t[2];
        const mixed = !(t[0] % 2 === t[1] % 2 && t[1] % 2 === t[2] % 2), v = mixed ? 0 : s % 2 ? 4 * Math.SQRT2 : s % 4 === 0 ? 8 : 0;
        return {
          q: [`For diamond-structure silicon, what is $|F_{${t.join('')}}|/f$, in units of one atom's form factor?`, `ダイヤモンド構造のケイ素で、$|F_{${t.join('')}}|/f$（原子 1 個の形状因子を単位とする値）はいくらですか。`],
          a: { type: 'num', v, tol: 0.01, ...(v > 5 && v < 6 ? { show: '4\\sqrt2' } : {}) },
          hint: ['$F=F_{\\mathrm{fcc}}\\big(1+e^{i\\pi(h+k+l)/2}\\big)$.', '$F=F_{\\mathrm{fcc}}\\big(1+e^{i\\pi(h+k+l)/2}\\big)$ です。'],
          sol: [[mixed ? 'The indices are mixed, so the fcc factor is $0$.' : `The fcc factor is $4f$, and $h+k+l=${s}$.`, mixed ? '指数の偶奇が混ざっているので、面心立方の因子は $0$ です。' : `面心立方の因子は $4f$ で、$h+k+l=${s}$ です。`], [mixed ? ['$|F|/f=0$.', '$|F|/f=0$ です。'] : s % 2 ? ['$|1\\pm i|=\\sqrt2$, so $|F|/f=4\\sqrt2\\approx5.657$.', '$|1\\pm i|=\\sqrt2$ なので $|F|/f=4\\sqrt2\\approx5.657$ です。'] : s % 4 === 0 ? ['$1+1=2$, so $|F|/f=8$.', '$1+1=2$ なので $|F|/f=8$ です。'] : ['$1+e^{i\\pi}=0$: absent although fcc allows it.', '$1+e^{i\\pi}=0$ で、面心立方では許されるのに消えます。']][0]],
          set: { st: 6, h: t[0], k: t[1], l: t[2] },
        };
      }
      let t; do { t = triple(r); } while (!nz(t));
      const v = (t[0] + t[1] + t[2]) % 2 === 0 ? 4 : 0;
      return {
        q: [`For bcc iron, what is $|F_{${t.join('')}}|^2/f^2$?`, `体心立方の鉄で、$|F_{${t.join('')}}|^2/f^2$ はいくらですか。`],
        a: { type: 'num', v, tol: 0.01 },
        hint: ['$F=f\\big(1+(-1)^{h+k+l}\\big)$.', '$F=f\\big(1+(-1)^{h+k+l}\\big)$ です。'],
        sol: [[`$h+k+l=${t[0] + t[1] + t[2]}$, so $F=${v ? '2f' : '0'}$.`, `$h+k+l=${t[0] + t[1] + t[2]}$ なので $F=${v ? '2f' : '0'}$ です。`], [`$|F|^2/f^2=${v}$.`, `$|F|^2/f^2=${v}$ です。`]],
        set: { st: 1, h: t[0], k: t[1], l: t[2] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const ratio = (8 * 32 * 32) / (6 * 112 * 112);
        return {
          q: ['In rock salt, ignoring the angle factors and the falloff of the form factors (Na$^+$: $10$, Cl$^-$: $18$ electrons), what is the intensity ratio $I_{111}/I_{200}$ including multiplicities?', '岩塩で、角度の因子と形状因子の減衰を無視し（Na$^+$：電子 $10$ 個、Cl$^-$：$18$ 個）、多重度を含めたときの強度比 $I_{111}/I_{200}$ はいくらですか。'],
          a: { type: 'num', v: ratio, rel: 0.003 },
          hint: ['$I\\propto m|F|^2$ with $m_{111}=8$, $m_{200}=6$.', '$I\\propto m|F|^2$ で、$m_{111}=8$、$m_{200}=6$ です。'],
          sol: [['$|F_{111}|=4\\cdot8=32$ and $|F_{200}|=4\\cdot28=112$.', '$|F_{111}|=4\\cdot8=32$、$|F_{200}|=4\\cdot28=112$ です。'], [`$I_{111}/I_{200}=(8\\cdot32^2)/(6\\cdot112^2)=${n(ratio, 4)}$: the odd lines of rock salt are weak because the Na and Cl planes scatter in opposite phase.`, `$I_{111}/I_{200}=(8\\cdot32^2)/(6\\cdot112^2)=${n(ratio, 4)}$ です。岩塩の奇数の線が弱いのは、Na の面と Cl の面が逆位相で散乱するからです。`]],
          set: { st: 3, h: 1, k: 1, l: 1 },
        };
      }
      if (form === 1) {
        const o = r.pick([{ en: 'simple cubic', ja: '単純立方', seq: '1, 2, 3, 4, 5, 6, 8', v: 0 }, { en: 'body-centered cubic', ja: '体心立方', seq: '2, 4, 6, 8, 10, 12, 14', v: 1 }, { en: 'face-centered cubic', ja: '面心立方', seq: '3, 4, 8, 11, 12, 16, 19', v: 2 }, { en: 'diamond', ja: 'ダイヤモンド構造', seq: '3, 8, 11, 16, 19, 24, 27', v: 3 }]);
        return {
          q: [`A cubic powder pattern has lines at $h^2+k^2+l^2=${o.seq}$. Which structure is it?`, `立方晶の粉末パターンに $h^2+k^2+l^2=${o.seq}$ の線があります。どの構造ですか。`],
          a: { type: 'choice', opts: [['simple cubic', '単純立方'], ['body-centered cubic', '体心立方'], ['face-centered cubic', '面心立方'], ['diamond', 'ダイヤモンド構造']], v: o.v, fixed: true },
          hint: ['Look at the first two lines and at whether $4$ is present.', '最初の 2 本の線と、$4$ があるかどうかを見ます。'],
          sol: [[o.v === 0 ? 'Every sum of three squares appears, starting at $1$.' : o.v === 1 ? 'Only even sums appear, starting at $2$.' : o.v === 2 ? 'The pair $3,4$ then $8,11,12$ is the unmixed-index rule.' : 'It starts with $3$ and $8$ but $4$ and $12$ are missing: fcc with the $4n+2$ absences of the basis.', o.v === 0 ? '$1$ から始まり、3 つの平方数の和がすべて現れます。' : o.v === 1 ? '$2$ から始まり、偶数の和だけが現れます。' : o.v === 2 ? '$3,4$ の組と $8,11,12$ は、指数がそろっているという規則です。' : '$3$ と $8$ から始まり、$4$ と $12$ がありません。面心立方に基本構造の $4n+2$ の消滅が加わったものです。'], [`So the structure is ${o.en}.`, `したがって構造は${o.ja}です。`]],
          set: { st: [0, 1, 2, 6][o.v] },
        };
      }
      const t = r.pick([[1, 0, 0], [1, 1, 0], [1, 1, 1], [2, 1, 0], [2, 1, 1], [2, 0, 0]]), even = (t[0] + t[1] + t[2]) % 2 === 0;
      return {
        q: [`Cesium chloride has Cs$^+$ ($54$ electrons) at the corner and Cl$^-$ ($18$) at the body center of a cube. Using electron counts as form factors, what is $|F_{${t.join('')}}|$?`, `塩化セシウムは立方体の頂点に Cs$^+$（電子 $54$ 個）、体心に Cl$^-$（$18$ 個）をもちます。電子数を形状因子とみなすとき、$|F_{${t.join('')}}|$ はいくらですか。`],
        a: { type: 'num', v: even ? 72 : 36, tol: 0.01 },
        hint: ['The Cl phasor has phase $\\pi(h+k+l)$.', 'Cl のフェーザーの位相は $\\pi(h+k+l)$ です。'],
        sol: [[`$h+k+l=${t[0] + t[1] + t[2]}$ is ${even ? 'even' : 'odd'}, so $F=54${even ? '+' : '-'}18$.`, `$h+k+l=${t[0] + t[1] + t[2]}$ は${even ? '偶数' : '奇数'}なので $F=54${even ? '+' : '-'}18$ です。`], [`$|F|=${even ? 72 : 36}$. Unlike bcc, the odd reflections survive because the two sites hold different atoms: CsCl is simple cubic with a two-atom basis, not bcc.`, `$|F|=${even ? 72 : 36}$ です。体心立方と違って奇数の反射が残るのは、2 つの位置に異なる原子があるからです。CsCl は体心立方ではなく、2 原子の基本構造をもつ単純立方です。`]],
        set: { st: 5, h: t[0], k: t[1], l: t[2] },
      };
    },
  ];
})();
