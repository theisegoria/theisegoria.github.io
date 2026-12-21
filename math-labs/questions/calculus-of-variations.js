'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, frac } = P.util;
  const PI = Math.PI, rad = (d) => d * PI / 180, dg = (r) => r * 180 / PI, RE = 6371;
  const half = (c) => (c === 1 ? '\\tfrac12' : c === 2 ? '' : `\\tfrac{${c}}{2}`);
  const km = (x) => Math.round(x).toLocaleString('en-US').replace(/,/g, '{,}');

  /* ---------- 1. Euler-Lagrange ---------- */
  // the three variations of the figure, max |eta| = 1, with c2 = (1/2) * integral of eta'^2 and I = integral of eta
  const ETA = [
    { tex: '\\sin\\pi t', en: '$\\eta = \\sin\\pi t$', c2: PI * PI / 4, c2tex: '\\tfrac{\\pi^2}{4}', I: 2 / PI, Itex: '\\tfrac{2}{\\pi}' },
    { tex: '\\sin 2\\pi t', en: '$\\eta = \\sin 2\\pi t$', c2: PI * PI, c2tex: '\\pi^2', I: 0, Itex: '0' },
    { tex: '\\tfrac{27}{4}t^2(1 - t)', en: '$\\eta = \\tfrac{27}{4}t^2(1 - t)$', c2: 3.0375, c2tex: '\\tfrac{243}{80}', I: 0.5625, Itex: '\\tfrac{9}{16}' },
  ];
  const POT = [
    { V: (a) => `${a}q`, Vtex: (a) => `- ${a}q`, dV: (a) => `${a}`, rhs: (a, m) => `-${a}/${m}` },
    { V: (a) => `${a}q^2/2`, Vtex: (a) => `- \\tfrac{${a}}{2}q^2`, dV: (a) => `${a}q`, rhs: (a, m) => `-${a}*q/${m}` },
    { V: (a) => `${a}q^4/4`, Vtex: (a) => `- \\tfrac{${a}}{4}q^4`, dV: (a) => `${a}q^3`, rhs: (a, m) => `-${a}*q^3/${m}` },
    { V: (a) => `-${a}cos q`, Vtex: (a) => `+ ${a}\\cos q`, dV: (a) => `${a}\\sin q`, rhs: (a, m) => `-${a}*sin(q)/${m}` },
  ];
  Q['euler-lagrange'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.int(0, POT.length - 1), a = r.int(1, 6), m = r.pick([1, 2, 3]);
        const mt = m === 1 ? '' : `${m}`;
        return {
          q: [`For $L = ${half(m)}\\dot q^2 ${POT[k].Vtex(a)}$, the Euler–Lagrange equation gives $\\ddot q$ as a function of $q$. Write it.`, `$L = ${half(m)}\\dot q^2 ${POT[k].Vtex(a)}$ のオイラー・ラグランジュ方程式から、$\\ddot q$ を $q$ の関数として表してください。`],
          a: { type: 'expr', v: POT[k].rhs(a, m), vars: ['q'], dom: { q: [-1.5, 1.5] }, lhs: ['$\\ddot q =$', '$\\ddot q =$'] },
          hint: ['Compute $\\partial L/\\partial\\dot q$ and $\\partial L/\\partial q$, then $\\tfrac{d}{dt}\\tfrac{\\partial L}{\\partial\\dot q} = \\tfrac{\\partial L}{\\partial q}$.', '$\\partial L/\\partial\\dot q$ と $\\partial L/\\partial q$ を計算し、$\\tfrac{d}{dt}\\tfrac{\\partial L}{\\partial\\dot q} = \\tfrac{\\partial L}{\\partial q}$ とします。'],
          sol: [[`$\\partial L/\\partial\\dot q = ${mt}\\dot q$ and $\\partial L/\\partial q = -${POT[k].dV(a)}$.`, `$\\partial L/\\partial\\dot q = ${mt}\\dot q$、$\\partial L/\\partial q = -${POT[k].dV(a)}$ です。`], [`So $${mt}\\ddot q = -${POT[k].dV(a)}$: Newton's second law, with the force $-V'(q)$ coming out of the variational principle.`, `よって $${mt}\\ddot q = -${POT[k].dV(a)}$ です。変分原理から、力 $-V'(q)$ をもつニュートンの第2法則が出てきます。`]],
        };
      }
      const g = r.pick([8, 8, 9.8, 4, 10, 6]), t = r.pick([0.1, 0.2, 0.25, 0.3, 0.5, 0.6, 0.75, 0.9]), q = 0.5 * g * t * (1 - t);
      return {
        q: [`With $L = \\tfrac12\\dot q^2 - gq$, $g = ${g}$ and $q(0) = q(1) = 0$, what is the height $q^*(${t})$ on the stationary path?`, `$L = \\tfrac12\\dot q^2 - gq$、$g = ${g}$、$q(0) = q(1) = 0$ のとき、停留経路上の高さ $q^*(${t})$ はいくつですか。`],
        a: { type: 'num', v: q },
        hint: ['The equation is $\\ddot q = -g$; fit a parabola through both ends.', '方程式は $\\ddot q = -g$ です。両端を通る放物線を当てはめます。'],
        sol: [['$\\ddot q = -g$ with $q(0) = q(1) = 0$ gives $q^* = \\tfrac12 g\\,t(1 - t)$.', '$q(0) = q(1) = 0$ のもとで $\\ddot q = -g$ を解くと $q^* = \\tfrac12 g\\,t(1 - t)$ です。'], [`$q^*(${t}) = \\tfrac12\\cdot${g}\\cdot${t}\\cdot${n(1 - t)} = ${n(q, 4)}$.${g === 8 ? ' This is the blue curve in the figure.' : ''}`, `$q^*(${t}) = \\tfrac12\\cdot${g}\\cdot${t}\\cdot${n(1 - t)} = ${n(q, 4)}$ です。${g === 8 ? '図の青い曲線がこれです。' : ''}`]],
        set: g === 8 ? { bend: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const s = r.int(0, 2), e = r.pick([-1, -0.8, -0.6, -0.5, -0.4, -0.3, -0.2, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1]), E = ETA[s];
        return {
          q: [`In the figure ($g = 8$), bend the stationary path by $\\varepsilon\\eta$ with ${E.en} and $\\varepsilon = ${n(e)}$. By how much does the action increase, $\\Delta S = S[q^* + \\varepsilon\\eta] - S[q^*]$?`, `図（$g = 8$）で停留経路を $\\varepsilon\\eta$ だけ曲げます。${E.en}、$\\varepsilon = ${n(e)}$ です。作用の増加 $\\Delta S = S[q^* + \\varepsilon\\eta] - S[q^*]$ はいくつですか。`],
          a: { type: 'num', v: e * e * E.c2 },
          hint: ['Expand the action in $\\varepsilon$. The linear term vanishes on the stationary path; the potential is linear in $q$, so nothing beyond $\\varepsilon^2$ survives.', '作用を $\\varepsilon$ で展開します。停留経路では1次の項が消え、ポテンシャルが $q$ について1次なので $\\varepsilon^2$ より高次の項は残りません。'],
          sol: [['$S[q^* + \\varepsilon\\eta] = S[q^*] + \\varepsilon\\int(\\dot q^*\\dot\\eta - g\\eta)\\,dt + \\tfrac{\\varepsilon^2}{2}\\int\\dot\\eta^2\\,dt$, and the middle integral is $-\\int(\\ddot q^* + g)\\eta\\,dt = 0$.', '$S[q^* + \\varepsilon\\eta] = S[q^*] + \\varepsilon\\int(\\dot q^*\\dot\\eta - g\\eta)\\,dt + \\tfrac{\\varepsilon^2}{2}\\int\\dot\\eta^2\\,dt$ で、中央の積分は $-\\int(\\ddot q^* + g)\\eta\\,dt = 0$ です。'], [`$\\tfrac12\\int_0^1\\dot\\eta^2\\,dt = ${E.c2tex} = ${n(E.c2, 4)}$, so $\\Delta S = ${n(e * e, 4)}\\cdot ${n(E.c2, 4)} = ${n(e * e * E.c2, 4)}$.`, `$\\tfrac12\\int_0^1\\dot\\eta^2\\,dt = ${E.c2tex} = ${n(E.c2, 4)}$ なので $\\Delta S = ${n(e * e, 4)}\\cdot ${n(E.c2, 4)} = ${n(e * e * E.c2, 4)}$ です。`], ['It is positive for every bend: here the stationary path is a true minimum, and wigglier variations cost more.', 'どの曲げ方でも正です。この場合の停留経路は本当の最小で、細かく揺れる変分ほど作用が大きく増えます。']],
          set: { bend: e, shape: s },
        };
      }
      const g = r.pick([2, 4, 6, 8, 10, 12]), S0 = -g * g / 24;
      return {
        q: [`For $L = \\tfrac12\\dot q^2 - gq$ with $g = ${g}$ and $q(0) = q(1) = 0$, compute the action $S[q^*] = \\int_0^1 L\\,dt$ of the stationary path.`, `$L = \\tfrac12\\dot q^2 - gq$、$g = ${g}$、$q(0) = q(1) = 0$ のとき、停留経路の作用 $S[q^*] = \\int_0^1 L\\,dt$ を計算してください。`],
        a: { type: 'num', v: S0, show: frac(-g * g, 24) },
        hint: ['Use $q^* = \\tfrac12 g\\,t(1 - t)$ and $\\dot q^* = \\tfrac12 g(1 - 2t)$.', '$q^* = \\tfrac12 g\\,t(1 - t)$、$\\dot q^* = \\tfrac12 g(1 - 2t)$ を使います。'],
        sol: [[`$\\int_0^1 \\tfrac12\\dot q^{*2}\\,dt = \\tfrac{g^2}{8}\\int_0^1(1 - 2t)^2\\,dt = \\tfrac{g^2}{24}$.`, `$\\int_0^1 \\tfrac12\\dot q^{*2}\\,dt = \\tfrac{g^2}{8}\\int_0^1(1 - 2t)^2\\,dt = \\tfrac{g^2}{24}$ です。`], [`$\\int_0^1 g q^*\\,dt = \\tfrac{g^2}{2}\\int_0^1 t(1 - t)\\,dt = \\tfrac{g^2}{12}$.`, `$\\int_0^1 g q^*\\,dt = \\tfrac{g^2}{2}\\int_0^1 t(1 - t)\\,dt = \\tfrac{g^2}{12}$ です。`], [`$S[q^*] = \\tfrac{g^2}{24} - \\tfrac{g^2}{12} = -\\tfrac{g^2}{24} = ${n(S0, 4)}$.${g === 8 ? ' The readout shows the same value.' : ''} Every other path with these ends has a larger action.`, `$S[q^*] = \\tfrac{g^2}{24} - \\tfrac{g^2}{12} = -\\tfrac{g^2}{24} = ${n(S0, 4)}$ です。${g === 8 ? '読み取り欄にも同じ値が出ます。' : ''}同じ端点をもつ他のどの経路も、作用がこれより大きくなります。`]],
        set: g === 8 ? { bend: 0 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.nz(-3, 3), k = r.int(1, 5), m = r.pick([1, 2]);
        const mt = m === 1 ? '' : `${m}`;
        return {
          q: [`Find $\\ddot q$ as a function of $q$ for $L = ${half(m)}\\dot q^2 ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}q\\dot q - ${half(k)}q^2$.`, `$L = ${half(m)}\\dot q^2 ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}q\\dot q - ${half(k)}q^2$ について、$\\ddot q$ を $q$ の関数として求めてください。`],
          a: { type: 'expr', v: `-${k}*q/${m}`, vars: ['q'], dom: { q: [-1.5, 1.5] }, lhs: ['$\\ddot q =$', '$\\ddot q =$'] },
          hint: ['Do the term in $q\\dot q$ carefully: it contributes to both sides. Is it the derivative of something?', '$q\\dot q$ の項に注意してください。両辺に寄与します。何かの導関数になっていませんか。'],
          sol: [[`$\\partial L/\\partial\\dot q = ${mt}\\dot q ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}q$, whose time derivative is $${mt}\\ddot q ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\dot q$; and $\\partial L/\\partial q = ${a}\\dot q - ${k}q$.`, `$\\partial L/\\partial\\dot q = ${mt}\\dot q ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}q$ の時間微分は $${mt}\\ddot q ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\dot q$、また $\\partial L/\\partial q = ${a}\\dot q - ${k}q$ です。`], [`The $${a}\\dot q$ terms cancel, leaving $${mt}\\ddot q = -${k}q$, so $\\ddot q = -${frac(k, m)}\\,q$.`, `$${a}\\dot q$ の項が打ち消し合い、$${mt}\\ddot q = -${k}q$、すなわち $\\ddot q = -${frac(k, m)}\\,q$ が残ります。`], [`The reason: $${a}q\\dot q = \\tfrac{d}{dt}\\big(\\tfrac{${a}}{2}q^2\\big)$ is a total derivative, which only adds a constant to $S$ once the ends are fixed. Lagrangians that differ by $\\tfrac{dF}{dt}$ give the same motion.`, `理由：$${a}q\\dot q = \\tfrac{d}{dt}\\big(\\tfrac{${a}}{2}q^2\\big)$ は全微分で、端点を固定すると $S$ に定数を足すだけだからです。$\\tfrac{dF}{dt}$ だけ異なるラグランジアンは同じ運動を与えます。`]],
        };
      }
      if (form === 1) {
        const s = r.int(0, 2), E = ETA[s], g = 8, c = r.pick([2, 3, 5, 6]), slope = (2 * c - g) * E.I;
        return {
          q: [`Start instead from the wrong path $q_0 = ${c}\\,t(1 - t)$ (with $g = 8$) and bend it by $\\varepsilon\\eta$ with ${E.en}. What is $\\tfrac{dS}{d\\varepsilon}$ at $\\varepsilon = 0$?`, `代わりに誤った経路 $q_0 = ${c}\\,t(1 - t)$（$g = 8$）から出発し、${E.en} で $\\varepsilon\\eta$ だけ曲げます。$\\varepsilon = 0$ での $\\tfrac{dS}{d\\varepsilon}$ はいくつですか。`],
          a: { type: 'num', v: slope, tol: 1e-4 + Math.abs(slope) * 0.003 },
          hint: ['$\\tfrac{dS}{d\\varepsilon}\\big|_0 = -\\int_0^1(\\ddot q_0 + g)\\,\\eta\\,dt$ after integrating by parts.', '部分積分すると $\\tfrac{dS}{d\\varepsilon}\\big|_0 = -\\int_0^1(\\ddot q_0 + g)\\,\\eta\\,dt$ です。'],
          sol: [[`$\\ddot q_0 = -${2 * c}$, so the residual is $\\ddot q_0 + g = ${g - 2 * c}$, constant in $t$.`, `$\\ddot q_0 = -${2 * c}$ なので、残差は $\\ddot q_0 + g = ${g - 2 * c}$ で $t$ によりません。`], [`$\\int_0^1\\eta\\,dt = ${E.Itex}$, so $\\tfrac{dS}{d\\varepsilon} = -(${g - 2 * c})\\cdot ${E.Itex} = ${n(slope, 4)}$.`, `$\\int_0^1\\eta\\,dt = ${E.Itex}$ なので $\\tfrac{dS}{d\\varepsilon} = -(${g - 2 * c})\\cdot ${E.Itex} = ${n(slope, 4)}$ です。`], [E.I === 0 ? 'Zero, even though $q_0$ is not stationary: this one variation happens to be orthogonal to the residual. Stationarity needs a zero slope for every $\\eta$, which is why the residual itself must vanish.' : 'Nonzero: the wrong path is not stationary, and the slope is the overlap of the residual with $\\eta$.', E.I === 0 ? '$q_0$ は停留していないのに 0 です。この変分がたまたま残差と直交しているからです。停留にはすべての $\\eta$ で傾きが 0 であることが必要で、だから残差そのものが 0 でなければなりません。' : '0 ではありません。誤った経路は停留しておらず、傾きは残差と $\\eta$ の重なりです。']],
        };
      }
      const s = r.int(0, 2), E = ETA[s], D = r.pick([0.1, 0.25, 0.5, 1, 1.5, 2]), e = Math.sqrt(D / E.c2);
      return {
        q: [`With $g = 8$ and ${E.en}, how large must the bend $\\varepsilon > 0$ be for the action to rise by $\\Delta S = ${D}$?`, `$g = 8$、${E.en} のとき、作用が $\\Delta S = ${D}$ だけ増えるには曲がり $\\varepsilon > 0$ をどれだけにすればよいですか。`],
        a: { type: 'num', v: e, tol: 0.002 },
        hint: ['$\\Delta S = \\varepsilon^2\\cdot\\tfrac12\\int\\dot\\eta^2\\,dt$ exactly here.', 'ここでは $\\Delta S = \\varepsilon^2\\cdot\\tfrac12\\int\\dot\\eta^2\\,dt$ が厳密に成り立ちます。'],
        sol: [[`$\\tfrac12\\int_0^1\\dot\\eta^2\\,dt = ${E.c2tex} = ${n(E.c2, 4)}$.`, `$\\tfrac12\\int_0^1\\dot\\eta^2\\,dt = ${E.c2tex} = ${n(E.c2, 4)}$ です。`], [`$\\varepsilon = \\sqrt{${D}/${n(E.c2, 4)}} = ${n(e, 4)}$.`, `$\\varepsilon = \\sqrt{${D}/${n(E.c2, 4)}} = ${n(e, 4)}$ です。`], ['The action grows only quadratically away from the stationary path, so a small change in $S$ allows a comparatively large bend: that flatness is what stationary means.', '作用は停留経路から2次でしか増えないので、$S$ の小さな変化でも比較的大きな曲げが許されます。この平らさこそが停留の意味です。']],
        set: { bend: Math.round(e * 20) / 20, shape: s },
      };
    },
  ];

  /* ---------- 2. geodesics on a sphere ---------- */
  const LATS = [-70, -60, -50, -40, -30, -20, 20, 30, 35, 40, 45, 50, 55, 60, 70];
  const ARCS = [30, 40, 60, 80, 90, 100, 120, 140, 150, 160];
  const gcLen = (p, l) => 2 * Math.asin(Math.cos(rad(p)) * Math.sin(rad(l) / 2));
  const CITIES = [['Melbourne', 'メルボルン', -37.81, 144.96], ['Tokyo', '東京', 35.68, 139.69], ['London', 'ロンドン', 51.51, -0.13], ['New York', 'ニューヨーク', 40.71, -74.01], ['Cape Town', 'ケープタウン', -33.92, 18.42], ['Singapore', 'シンガポール', 1.35, 103.82], ['Los Angeles', 'ロサンゼルス', 34.05, -118.24], ['Santiago', 'サンティアゴ', -33.45, -70.67]];
  Q.geodesic = [
    (r) => {
      const form = r.int(0, 1), p = r.pick(LATS), l = r.pick(ARCS);
      if (form === 0) {
        const L0 = rad(l) * Math.cos(rad(p));
        return {
          q: [`Two cities lie on latitude $${p}^\\circ$, $${l}^\\circ$ of longitude apart. How long is the route along the parallel, on the unit sphere?`, `2つの都市が緯度 $${p}^\\circ$ にあり、経度が $${l}^\\circ$ 離れています。緯線に沿った経路の長さは、単位球面上でいくつですか。`],
          a: { type: 'num', v: L0, tol: 0.002 },
          hint: ['With $ds^2 = d\\varphi^2 + \\cos^2\\!\\varphi\\,d\\lambda^2$ and $\\varphi$ fixed, $ds = \\cos\\varphi\\,d\\lambda$.', '$ds^2 = d\\varphi^2 + \\cos^2\\!\\varphi\\,d\\lambda^2$ で $\\varphi$ を固定すると $ds = \\cos\\varphi\\,d\\lambda$ です。'],
          sol: [[`The parallel is a circle of radius $\\cos\\varphi = ${n(Math.cos(rad(p)), 4)}$.`, `緯線は半径 $\\cos\\varphi = ${n(Math.cos(rad(p)), 4)}$ の円です。`], [`Its length is $\\Delta\\lambda\\cos\\varphi = ${n(rad(l), 4)}\\cdot ${n(Math.cos(rad(p)), 4)} = ${n(L0, 4)}$, about $${km(L0 * RE)}$ km on Earth.`, `長さは $\\Delta\\lambda\\cos\\varphi = ${n(rad(l), 4)}\\cdot ${n(Math.cos(rad(p)), 4)} = ${n(L0, 4)}$ で、地球上では約 $${km(L0 * RE)}$ km です。`]],
          set: { latitude: p, arc: l, pull: 0 },
        };
      }
      const north = p > 0;
      return {
        q: [`On the longitude–latitude map, two cities at latitude $${p}^\\circ$ are joined by the shortest route on the globe. Which way does that route bend on the map?`, `経度・緯度の地図上で、緯度 $${p}^\\circ$ にある2都市を地球上の最短経路で結びます。その経路は地図上でどちらへ曲がりますか。`],
        a: { type: 'choice', opts: [[`Toward the ${north ? 'North' : 'South'} Pole`, `${north ? '北' : '南'}極の方へ`], [`Toward the ${north ? 'South' : 'North'} Pole, across the equator side`, `${north ? '南' : '北'}極の方へ（赤道側へ）`], ['Not at all: it is the straight parallel', '曲がらない。まっすぐな緯線である']], v: 0 },
        hint: ['East–west distances shrink like $\\cos\\varphi$ toward the poles.', '東西方向の距離は極に近づくにつれて $\\cos\\varphi$ のように縮みます。'],
        sol: [['A degree of longitude is worth $\\cos\\varphi$ of arc, so a path saves length by spending its east–west travel at higher $|\\varphi|$.', '経度1度は弧長 $\\cos\\varphi$ に相当するので、東西の移動を $|\\varphi|$ の大きいところで行うと経路が短くなります。'], [`So the great circle bulges toward the nearer pole, the ${north ? 'North' : 'South'} Pole here, even though it looks longer on the map.`, `よって大円は地図上では長く見えても、近い方の極、ここでは${north ? '北' : '南'}極の方へ膨らみます。`]],
        set: { latitude: p, arc: l, pull: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), p = r.pick(LATS), l = r.pick(ARCS);
      const Lg = gcLen(p, l), Lp = rad(l) * Math.cos(rad(p));
      if (form === 0) {
        return {
          q: [`Two cities on latitude $${p}^\\circ$ are $${l}^\\circ$ of longitude apart. How long is the great-circle route between them on Earth ($R = 6371$ km)? Answer in km.`, `緯度 $${p}^\\circ$ にある2都市の経度差が $${l}^\\circ$ です。地球（$R = 6371$ km）上の大円経路の長さは何 km ですか。`],
          a: { type: 'num', v: Lg * RE, tol: 6, unit: ['km', 'km'] },
          hint: ['Half the chord between the cities is $\\cos\\varphi\\sin(\\Delta\\lambda/2)$ on the unit sphere.', '単位球面上で、2都市を結ぶ弦の半分は $\\cos\\varphi\\sin(\\Delta\\lambda/2)$ です。'],
          sol: [[`The central angle is $2\\arcsin\\big(\\cos ${p}^\\circ\\sin ${l / 2}^\\circ\\big) = ${n(Lg, 4)}$ rad.`, `中心角は $2\\arcsin\\big(\\cos ${p}^\\circ\\sin ${l / 2}^\\circ\\big) = ${n(Lg, 4)}$ rad です。`], [`Length $= ${n(Lg, 4)}\\cdot 6371 \\approx ${km(Lg * RE)}$ km, against $${km(Lp * RE)}$ km along the parallel.`, `長さは $${n(Lg, 4)}\\cdot 6371 \\approx ${km(Lg * RE)}$ km で、緯線に沿うと $${km(Lp * RE)}$ km です。`]],
          set: { latitude: p, arc: l, pull: 1 },
        };
      }
      if (form === 1) {
        return {
          q: [`Two cities on latitude $${p}^\\circ$, $${l}^\\circ$ of longitude apart. How many km does the great circle save compared with following the parallel ($R = 6371$ km)?`, `緯度 $${p}^\\circ$、経度差 $${l}^\\circ$ の2都市です。緯線に沿う場合と比べて、大円は何 km 短いですか（$R = 6371$ km）。`],
          a: { type: 'num', v: (Lp - Lg) * RE, tol: 6, unit: ['km', 'km'] },
          hint: ['Compute both lengths on the unit sphere first, then scale.', 'まず単位球面上で両方の長さを求めてから拡大します。'],
          sol: [[`Parallel: $\\Delta\\lambda\\cos\\varphi = ${n(Lp, 4)}$. Great circle: $2\\arcsin(\\cos\\varphi\\sin\\tfrac{\\Delta\\lambda}{2}) = ${n(Lg, 4)}$.`, `緯線：$\\Delta\\lambda\\cos\\varphi = ${n(Lp, 4)}$。大円：$2\\arcsin(\\cos\\varphi\\sin\\tfrac{\\Delta\\lambda}{2}) = ${n(Lg, 4)}$ です。`], [`Saving $= (${n(Lp, 4)} - ${n(Lg, 4)})\\cdot 6371 \\approx ${km((Lp - Lg) * RE)}$ km. The saving grows with latitude and with the longitude gap.`, `差は $(${n(Lp, 4)} - ${n(Lg, 4)})\\cdot 6371 \\approx ${km((Lp - Lg) * RE)}$ km です。緯度が高いほど、経度差が大きいほど差は大きくなります。`]],
          set: { latitude: p, arc: l, pull: 1 },
        };
      }
      const pm = dg(Math.atan(Math.tan(rad(p)) / Math.cos(rad(l) / 2)));
      return {
        q: [`Cities on latitude $${p}^\\circ$, $${l}^\\circ$ of longitude apart. What is the most ${p > 0 ? 'northerly' : 'southerly'} latitude the great circle between them reaches, in degrees?`, `緯度 $${p}^\\circ$、経度差 $${l}^\\circ$ の2都市を結ぶ大円は、最も${p > 0 ? '北' : '南'}でどの緯度に達しますか（度）。`],
        a: { type: 'num', v: pm, tol: 0.15, unit: ['°', '°'] },
        hint: ['On the map the great circle is $\\tan\\varphi = A\\cos\\lambda$, with $\\lambda$ measured from the midpoint.', '地図上で大円は $\\tan\\varphi = A\\cos\\lambda$ と表されます（$\\lambda$ は中点から測ります）。'],
        sol: [[`At the cities $\\lambda = \\pm${l / 2}^\\circ$, so $A = \\tan ${p}^\\circ/\\cos ${l / 2}^\\circ = ${n(Math.tan(rad(p)) / Math.cos(rad(l) / 2), 4)}$.`, `都市では $\\lambda = \\pm${l / 2}^\\circ$ なので $A = \\tan ${p}^\\circ/\\cos ${l / 2}^\\circ = ${n(Math.tan(rad(p)) / Math.cos(rad(l) / 2), 4)}$ です。`], [`The extreme is at $\\lambda = 0$: $\\varphi_{\\max} = \\arctan A = ${n(pm, 2)}^\\circ$, the top of the blue curve on the map.`, `極値は $\\lambda = 0$ にあり、$\\varphi_{\\max} = \\arctan A = ${n(pm, 2)}^\\circ$ です。地図上の青い曲線の頂点です。`]],
        set: { latitude: p, arc: l, pull: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b] = r.sample(CITIES, 2), p1 = rad(a[2]), p2 = rad(b[2]), dl = rad(b[3] - a[3]);
        const c = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl), d = Math.acos(c);
        return {
          q: [`${a[0]} is at $(${a[2]}^\\circ, ${a[3]}^\\circ)$ and ${b[0]} at $(${b[2]}^\\circ, ${b[3]}^\\circ)$ (latitude, longitude). How long is the shortest route between them on a sphere of radius $6371$ km?`, `${a[1]}は $(${a[2]}^\\circ, ${a[3]}^\\circ)$、${b[1]}は $(${b[2]}^\\circ, ${b[3]}^\\circ)$ にあります（緯度、経度）。半径 $6371$ km の球面上での最短経路の長さを求めてください。`],
          a: { type: 'num', v: d * RE, tol: 10, unit: ['km', 'km'] },
          hint: ['Take the dot product of the two unit position vectors: $\\cos d = \\sin\\varphi_1\\sin\\varphi_2 + \\cos\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda$.', '2つの単位位置ベクトルの内積をとります：$\\cos d = \\sin\\varphi_1\\sin\\varphi_2 + \\cos\\varphi_1\\cos\\varphi_2\\cos\\Delta\\lambda$。'],
          sol: [[`$\\cos d = ${n(Math.sin(p1) * Math.sin(p2), 4)} + ${n(Math.cos(p1) * Math.cos(p2), 4)}\\cdot\\cos(${n(b[3] - a[3], 2)}^\\circ) = ${n(c, 4)}$.`, `$\\cos d = ${n(Math.sin(p1) * Math.sin(p2), 4)} + ${n(Math.cos(p1) * Math.cos(p2), 4)}\\cdot\\cos(${n(b[3] - a[3], 2)}^\\circ) = ${n(c, 4)}$ です。`], [`$d = ${n(d, 4)}$ rad, so the great-circle distance is about $${km(d * RE)}$ km.`, `$d = ${n(d, 4)}$ rad なので、大円距離は約 $${km(d * RE)}$ km です。`], ['The geodesic is the arc of the great circle through both cities and the centre: the plane through the centre is what makes it straight on the sphere.', '測地線は2都市と中心を通る大円の弧です。中心を通る平面であることが、球面上で「まっすぐ」であることを意味します。']],
        };
      }
      if (form === 1) {
        const p = r.pick([20, 30, 40, 45, 50, 60, -30, -40, -50]), l = r.pick([40, 60, 90, 100, 120, 140]);
        const pm = Math.atan(Math.tan(rad(p)) / Math.cos(rad(l) / 2)), a0 = dg(Math.asin(Math.cos(pm) / Math.cos(rad(p))));
        return {
          q: [`A plane flies the great circle east from one city on latitude $${p}^\\circ$ to another $${l}^\\circ$ further east on the same latitude. At departure, what angle does its heading make with due ${p > 0 ? 'north' : 'south'}, in degrees?`, `飛行機が緯度 $${p}^\\circ$ の都市から、同じ緯度で経度が $${l}^\\circ$ 東の都市まで大円に沿って東へ飛びます。出発時の進行方向は真${p > 0 ? '北' : '南'}から何度ですか。`],
          a: { type: 'num', v: a0, tol: 0.2, unit: ['°', '°'] },
          hint: ['Clairaut: along a great circle $\\cos\\varphi\\,\\sin\\alpha$ is constant, where $\\alpha$ is the heading from the meridian. At the highest point the heading is due east.', 'クレローの定理：大円に沿って $\\cos\\varphi\\,\\sin\\alpha$ は一定です（$\\alpha$ は子午線からの方位角）。最も極に近い点では進行方向は真東です。'],
          sol: [[`The extreme latitude satisfies $\\tan\\varphi_{\\max} = \\tan ${p}^\\circ/\\cos ${l / 2}^\\circ$, so $\\varphi_{\\max} = ${n(dg(pm), 3)}^\\circ$.`, `最も極寄りの緯度は $\\tan\\varphi_{\\max} = \\tan ${p}^\\circ/\\cos ${l / 2}^\\circ$ を満たし、$\\varphi_{\\max} = ${n(dg(pm), 3)}^\\circ$ です。`], [`Clairaut gives $\\cos ${p}^\\circ\\sin\\alpha_0 = \\cos\\varphi_{\\max}\\cdot 1$, so $\\sin\\alpha_0 = ${n(Math.cos(pm) / Math.cos(rad(p)), 4)}$.`, `クレローの定理より $\\cos ${p}^\\circ\\sin\\alpha_0 = \\cos\\varphi_{\\max}\\cdot 1$ なので $\\sin\\alpha_0 = ${n(Math.cos(pm) / Math.cos(rad(p)), 4)}$ です。`], [`$\\alpha_0 = ${n(a0, 2)}^\\circ$: the plane sets off $${n(90 - a0, 1)}^\\circ$ ${p > 0 ? 'north' : 'south'} of east, though the destination is due east on the map.`, `$\\alpha_0 = ${n(a0, 2)}^\\circ$ で、目的地は地図上では真東なのに、飛行機は東から $${n(90 - a0, 1)}^\\circ$ ${p > 0 ? '北' : '南'}寄りに出発します。`]],
          set: { latitude: p, arc: l, pull: 1 },
        };
      }
      const p = r.pick([30, 40, 50, 60, -40, -50]), l = r.pick([80, 100, 120, 140]);
      return {
        q: [`In the figure's family, the path with pull $s$ is $\\varphi_s(\\lambda) = \\varphi_0 + s\\,\\big(\\varphi_{\\text{gc}}(\\lambda) - \\varphi_0\\big)$ (latitude $${p}^\\circ$, gap $${l}^\\circ$). At which pull is the length stationary, and what kind of stationary point is it?`, `図の経路の族では、引き寄せ $s$ の経路は $\\varphi_s(\\lambda) = \\varphi_0 + s\\,\\big(\\varphi_{\\text{gc}}(\\lambda) - \\varphi_0\\big)$ です（緯度 $${p}^\\circ$、経度差 $${l}^\\circ$）。長さはどの引き寄せで停留し、それはどんな停留点ですか。`],
        a: { type: 'choice', opts: [['$s = 1$, a minimum', '$s = 1$ で最小'], ['$s = 0$, a minimum', '$s = 0$ で最小'], ['$s = 1$, a maximum', '$s = 1$ で最大'], ['$s = \\tfrac12$, a minimum', '$s = \\tfrac12$ で最小']], v: 0 },
        hint: ['The great circle solves the geodesic equation, so every variation of it has zero first-order effect on length.', '大円は測地線の方程式の解なので、どんな変分も長さに1次の影響を与えません。'],
        sol: [['$s = 1$ is the great circle, a solution of the Euler–Lagrange equation for $\\int ds$; so $\\tfrac{d}{ds}\\text{length} = 0$ there.', '$s = 1$ は大円で、$\\int ds$ のオイラー・ラグランジュ方程式の解です。よってそこで長さの微分は 0 です。'], [`The cities are less than $180^\\circ$ apart along it (central angle $${n(dg(gcLen(p, l)), 1)}^\\circ$), so there is no conjugate point between them and it is a strict minimum: the length curve below the map has its lowest point at $1$.`, `大円に沿った2都市の間隔は $180^\\circ$ 未満（中心角 $${n(dg(gcLen(p, l)), 1)}^\\circ$）なので間に共役点はなく、狭義の最小です。地図の下の長さのグラフは $1$ で最低になります。`]],
        set: { latitude: p, arc: l, pull: 1 },
      };
    },
  ];

  /* ---------- 3. least action ---------- */
  const SPANS = [[PI / 2, '\\tfrac{\\pi}{2}'], [3 * PI / 4, '\\tfrac{3\\pi}{4}'], [5 * PI / 4, '\\tfrac{5\\pi}{4}'], [3 * PI / 2, '\\tfrac{3\\pi}{2}']];
  const coef = (T, k) => (T / 4) * ((k * PI / T) ** 2 - 1);
  Q['least-action'] = [
    (r) => {
      const form = r.int(0, 2), si = r.int(0, 3), [T, Tt] = SPANS[si];
      if (form === 0) {
        return {
          q: [`For $L = \\tfrac12(\\dot q^2 - q^2)$ from $q(0) = 0$ to $q(T) = 1$, the classical path is $q^* = \\sin t/\\sin T$. Its action is $S[q^*] = \\tfrac12\\cot T$. Evaluate it for $T = ${Tt}$.`, `$L = \\tfrac12(\\dot q^2 - q^2)$ で $q(0) = 0$ から $q(T) = 1$ への古典経路は $q^* = \\sin t/\\sin T$、その作用は $S[q^*] = \\tfrac12\\cot T$ です。$T = ${Tt}$ のときの値を求めてください。`],
          a: { type: 'num', v: 0.5 / Math.tan(T), tol: 1e-4 },
          hint: ['Find $\\cot T$ from the unit circle.', '単位円から $\\cot T$ を求めます。'],
          sol: [[`$\\cot ${Tt} = ${n(1 / Math.tan(T), 4)}$.`, `$\\cot ${Tt} = ${n(1 / Math.tan(T), 4)}$ です。`], [`$S[q^*] = ${n(0.5 / Math.tan(T), 4)}$, which the readout shows as $\\tfrac12\\cot T$.`, `$S[q^*] = ${n(0.5 / Math.tan(T), 4)}$ で、読み取り欄の $\\tfrac12\\cot T$ と一致します。`]],
          set: { span: si, amplitude: 0 },
        };
      }
      if (form === 1) {
        const f = r.pick([0.25, 0.5, 0.75]), t = f * T, q = Math.sin(t) / Math.sin(T);
        return {
          q: [`With $T = ${Tt}$, what is the height of the classical path $q^* = \\sin t/\\sin T$ at $t = ${frac(f * 4, 4)}T$?`, `$T = ${Tt}$ のとき、古典経路 $q^* = \\sin t/\\sin T$ の $t = ${frac(f * 4, 4)}T$ での高さはいくつですか。`],
          a: { type: 'num', v: q, tol: 0.002 },
          hint: ['Substitute $t$ and divide by $\\sin T$.', '$t$ を代入して $\\sin T$ で割ります。'],
          sol: [[`$t = ${n(t, 4)}$, $\\sin t = ${n(Math.sin(t), 4)}$ and $\\sin T = ${n(Math.sin(T), 4)}$.`, `$t = ${n(t, 4)}$、$\\sin t = ${n(Math.sin(t), 4)}$、$\\sin T = ${n(Math.sin(T), 4)}$ です。`], [`$q^* = ${n(q, 4)}$.${T > PI ? ' Since $\\sin T < 0$ the path first swings to negative $q$ before arriving at $1$.' : ''}`, `$q^* = ${n(q, 4)}$ です。${T > PI ? '$\\sin T < 0$ なので、経路は $1$ に着く前にいったん負の側へ振れます。' : ''}`]],
          set: { span: si, amplitude: 0 },
        };
      }
      return {
        q: [`For the oscillator with $T = ${Tt}$, is the classical path a minimum of the action or only a saddle?`, `$T = ${Tt}$ の振動子で、古典経路は作用の最小ですか、それとも鞍点にすぎませんか。`],
        a: { type: 'choice', opts: [['A minimum: $T < \\pi$', '最小：$T < \\pi$'], ['A saddle: $T > \\pi$', '鞍点：$T > \\pi$']], v: T > PI ? 1 : 0, fixed: true },
        hint: ['Compare $T$ with the first conjugate time $\\pi$, where the slowest variation stops costing action.', '最も遅い変分が作用を増やさなくなる最初の共役時刻 $\\pi$ と $T$ を比べてください。'],
        sol: [['The $k = 1$ variation changes the action by $\\varepsilon^2\\tfrac T4\\big(\\tfrac{\\pi^2}{T^2} - 1\\big)$, which is negative exactly when $T > \\pi$.', '$k = 1$ の変分による作用の変化は $\\varepsilon^2\\tfrac T4\\big(\\tfrac{\\pi^2}{T^2} - 1\\big)$ で、$T > \\pi$ のときちょうど負になります。'], [T > PI ? `$T = ${Tt} > \\pi$, so a saddle: still stationary, but not least.` : `$T = ${Tt} < \\pi$, so every variation raises the action: a minimum.`, T > PI ? `$T = ${Tt} > \\pi$ なので鞍点です。停留していますが最小ではありません。` : `$T = ${Tt} < \\pi$ なので、どの変分も作用を上げます。最小です。`]],
        set: { span: si, mode: 1, amplitude: 0.5 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const si = r.int(0, 3), [T, Tt] = SPANS[si], k = r.int(1, 3), e = r.pick([-1, -0.75, -0.5, -0.35, 0.25, 0.35, 0.5, 0.75, 1]), c = coef(T, k);
        return {
          q: [`With $T = ${Tt}$, add $\\varepsilon\\sin(${k === 1 ? '' : k}\\pi t/T)$ with $\\varepsilon = ${e}$ to the classical path. What is the change of action $\\Delta S$?`, `$T = ${Tt}$ で、古典経路に $\\varepsilon\\sin(${k === 1 ? '' : k}\\pi t/T)$（$\\varepsilon = ${e}$）を加えます。作用の変化 $\\Delta S$ はいくつですか。`],
          a: { type: 'num', v: e * e * c, tol: 2e-4 + Math.abs(e * e * c) * 0.003 },
          hint: ['The cross term vanishes; $\\Delta S = \\tfrac{\\varepsilon^2}{2}\\int_0^T(\\dot\\eta^2 - \\eta^2)\\,dt$.', '交差項は消え、$\\Delta S = \\tfrac{\\varepsilon^2}{2}\\int_0^T(\\dot\\eta^2 - \\eta^2)\\,dt$ です。'],
          sol: [[`$\\int_0^T\\eta^2\\,dt = \\tfrac T2$ and $\\int_0^T\\dot\\eta^2\\,dt = \\tfrac T2\\big(\\tfrac{${k}\\pi}{T}\\big)^2$, so $\\Delta S = \\varepsilon^2\\tfrac T4\\Big(\\big(\\tfrac{${k}\\pi}{T}\\big)^2 - 1\\Big)$.`, `$\\int_0^T\\eta^2\\,dt = \\tfrac T2$、$\\int_0^T\\dot\\eta^2\\,dt = \\tfrac T2\\big(\\tfrac{${k}\\pi}{T}\\big)^2$ なので $\\Delta S = \\varepsilon^2\\tfrac T4\\Big(\\big(\\tfrac{${k}\\pi}{T}\\big)^2 - 1\\Big)$ です。`], [`The coefficient is $${n(c, 4)}$, so $\\Delta S = ${n(e * e, 4)}\\cdot ${n(c, 4)} = ${n(e * e * c, 4)}$.`, `係数は $${n(c, 4)}$ なので $\\Delta S = ${n(e * e, 4)}\\cdot ${n(c, 4)} = ${n(e * e * c, 4)}$ です。`], [c < 0 ? 'Negative: this variation lowers the action, so the classical path is not a minimum here.' : 'Positive: this variation costs action.', c < 0 ? '負です。この変分は作用を下げるので、ここでは古典経路は最小ではありません。' : '正です。この変分は作用を増やします。']],
          set: { span: si, mode: k, amplitude: e },
        };
      }
      const T = r.pick([[0.8 * PI, '0.8\\pi', 0], [1.5 * PI, '\\tfrac{3\\pi}{2}', 3], [2.5 * PI, '\\tfrac{5\\pi}{2}', -1], [3.2 * PI, '3.2\\pi', -1], [0.5 * PI, '\\tfrac{\\pi}{2}', 0], [1.25 * PI, '\\tfrac{5\\pi}{4}', 2], [4.5 * PI, '\\tfrac{9\\pi}{2}', -1]]);
      const cnt = Math.floor(T[0] / PI - 1e-9);
      return {
        q: [`For the oscillator path over a time span $T = ${T[1]}$, how many of the variations $\\eta_k = \\sin(k\\pi t/T)$, $k = 1, 2, 3, \\dots$, lower the action?`, `時間幅 $T = ${T[1]}$ の振動子の経路で、変分 $\\eta_k = \\sin(k\\pi t/T)$（$k = 1, 2, 3, \\dots$）のうち作用を下げるものはいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: ['$\\eta_k$ lowers the action exactly when $k\\pi/T < 1$.', '$\\eta_k$ が作用を下げるのは、ちょうど $k\\pi/T < 1$ のときです。'],
        sol: [['$\\Delta S = \\varepsilon^2\\tfrac T4\\big((k\\pi/T)^2 - 1\\big) < 0 \\iff k < T/\\pi$.', '$\\Delta S = \\varepsilon^2\\tfrac T4\\big((k\\pi/T)^2 - 1\\big) < 0 \\iff k < T/\\pi$ です。'], [`$T/\\pi = ${n(T[0] / PI, 3)}$, so $${cnt}$ of them. This count is the Morse index: the number of conjugate points $\\pi, 2\\pi, \\dots$ passed before $T$.`, `$T/\\pi = ${n(T[0] / PI, 3)}$ なので $${cnt}$ 個です。この個数はモース指数、つまり $T$ より前に通過した共役点 $\\pi, 2\\pi, \\dots$ の数です。`]],
        set: T[2] >= 0 ? { span: T[2], mode: 1 } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [w, wsh] = r.pick([[0.5, '2\\pi'], [1, '\\pi'], [2, '\\tfrac{\\pi}{2}'], [3, '\\tfrac{\\pi}{3}'], [4, '\\tfrac{\\pi}{4}'], [0.25, '4\\pi'], [1.5, '\\tfrac{2\\pi}{3}']]);
        return {
          q: [`For $L = \\tfrac12(\\dot q^2 - \\omega^2 q^2)$ with $\\omega = ${w}$ and both ends fixed, beyond what time span $T$ does the classical path stop being a minimum?`, `$L = \\tfrac12(\\dot q^2 - \\omega^2 q^2)$、$\\omega = ${w}$ で両端を固定するとき、時間幅 $T$ がいくつを超えると古典経路は最小でなくなりますか。`],
          a: { type: 'num', v: PI / w, show: wsh },
          hint: ['Find when $\\eta = \\sin(\\pi t/T)$ makes $\\int(\\dot\\eta^2 - \\omega^2\\eta^2)\\,dt$ change sign.', '$\\eta = \\sin(\\pi t/T)$ で $\\int(\\dot\\eta^2 - \\omega^2\\eta^2)\\,dt$ の符号が変わるときを求めます。'],
          sol: [['The second variation along $\\eta_1$ is $\\tfrac T4\\big((\\pi/T)^2 - \\omega^2\\big)$, and $\\eta_1$ is the cheapest variation.', '$\\eta_1$ に沿った第2変分は $\\tfrac T4\\big((\\pi/T)^2 - \\omega^2\\big)$ で、$\\eta_1$ は最も作用を増やさない変分です。'], [`It turns negative when $T > \\pi/\\omega = ${n(PI / w, 4)}$: half a period of the oscillator, the first conjugate point, where paths from the start refocus.`, `$T > \\pi/\\omega = ${n(PI / w, 4)}$ で負になります。振動子の半周期、すなわち出発点からの経路が再び集まる最初の共役点です。`]],
          set: w === 1 ? { span: 2, mode: 1 } : undefined,
        };
      }
      if (form === 1) {
        let si, k, c; do { si = r.int(0, 3); k = r.int(1, 3); c = coef(SPANS[si][0], k); } while (Math.abs(c) < 0.15);
        const D = r.pick([0.05, 0.1, 0.2, 0.3].filter((x) => x <= 0.9 * Math.abs(c))) * Math.sign(c), e = Math.sqrt(D / c);
        return {
          q: [`With $T = ${SPANS[si][1]}$ and the variation $\\eta_${k} = \\sin(${k === 1 ? '' : k}\\pi t/T)$, which amplitude $\\varepsilon > 0$ changes the action by $\\Delta S = ${D}$?`, `$T = ${SPANS[si][1]}$、変分 $\\eta_${k} = \\sin(${k === 1 ? '' : k}\\pi t/T)$ のとき、作用を $\\Delta S = ${D}$ だけ変える振幅 $\\varepsilon > 0$ はいくつですか。`],
          a: { type: 'num', v: e, tol: 0.003 },
          hint: ['$\\Delta S$ is exactly quadratic in $\\varepsilon$ for this quadratic Lagrangian.', 'この2次のラグランジアンでは $\\Delta S$ は $\\varepsilon$ についてちょうど2次です。'],
          sol: [[`The coefficient is $\\tfrac T4\\big((${k}\\pi/T)^2 - 1\\big) = ${n(c, 4)}$.`, `係数は $\\tfrac T4\\big((${k}\\pi/T)^2 - 1\\big) = ${n(c, 4)}$ です。`], [`$\\varepsilon = \\sqrt{${D}/(${n(c, 4)})} = ${n(e, 4)}$.`, `$\\varepsilon = \\sqrt{${D}/(${n(c, 4)})} = ${n(e, 4)}$ です。`], [D < 0 ? 'A negative target is reachable only because this variation is a descent direction: the path is a saddle.' : 'A positive target: this variation raises the action.', D < 0 ? '負の目標に届くのは、この変分が作用を下げる方向だからです。経路は鞍点です。' : '正の目標です。この変分は作用を上げます。']],
          set: { span: si, mode: k, amplitude: Math.round(e * 20) / 20 },
        };
      }
      const k = r.int(1, 3);
      return {
        q: [`For the oscillator $L = \\tfrac12(\\dot q^2 - q^2)$ and the variation $\\eta_${k} = \\sin(${k === 1 ? '' : k}\\pi t/T)$, write the coefficient $c(T)$ in $\\Delta S = \\varepsilon^2 c(T)$ as a function of the time span $T$.`, `振動子 $L = \\tfrac12(\\dot q^2 - q^2)$ と変分 $\\eta_${k} = \\sin(${k === 1 ? '' : k}\\pi t/T)$ について、$\\Delta S = \\varepsilon^2 c(T)$ の係数 $c(T)$ を時間幅 $T$ の関数で表してください。`],
        a: { type: 'expr', v: `${k * k}*pi^2/(4*T) - T/4`, vars: ['T'], dom: { T: [0.5, 5] }, lhs: ['$c(T) =$', '$c(T) =$'] },
        hint: ['Over $[0, T]$, $\\sin^2$ and $\\cos^2$ of $k\\pi t/T$ each average to $\\tfrac12$.', '$[0, T]$ 上で $k\\pi t/T$ の $\\sin^2$ と $\\cos^2$ の平均はどちらも $\\tfrac12$ です。'],
        sol: [[`$\\tfrac12\\int_0^T\\dot\\eta^2\\,dt = \\tfrac12\\cdot\\tfrac{${k * k}\\pi^2}{T^2}\\cdot\\tfrac T2 = \\tfrac{${k * k}\\pi^2}{4T}$ and $\\tfrac12\\int_0^T\\eta^2\\,dt = \\tfrac T4$.`, `$\\tfrac12\\int_0^T\\dot\\eta^2\\,dt = \\tfrac12\\cdot\\tfrac{${k * k}\\pi^2}{T^2}\\cdot\\tfrac T2 = \\tfrac{${k * k}\\pi^2}{4T}$、$\\tfrac12\\int_0^T\\eta^2\\,dt = \\tfrac T4$ です。`], [`$c(T) = \\tfrac{${k * k}\\pi^2}{4T} - \\tfrac T4$, which vanishes at $T = ${k === 1 ? '' : k}\\pi$, the ${['first', 'second', 'third'][k - 1]} conjugate point, and is negative beyond it.`, `$c(T) = \\tfrac{${k * k}\\pi^2}{4T} - \\tfrac T4$ で、${['最初', '2番目', '3番目'][k - 1]}の共役点 $T = ${k === 1 ? '' : k}\\pi$ で 0 になり、それを超えると負になります。`]],
      };
    },
  ];
  /* ---------- 4. brachistochrone ---------- */
  const G9 = 9.81, sq = Math.sqrt;
  Q['cv-brachistochrone'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const y = r.pick([0.5, 0.8, 1, 1.5, 2, 2.5, 3]), v = sq(2 * G9 * y);
        return {
          q: [`A bead starts at rest and slides without friction down some wire. How fast is it moving when it is $${n(y)}$ m below its start ($g = 9.81$ m/s²)?`, `ビーズが静止から摩擦なしに針金を滑り降ります。出発点より $${n(y)}$ m 下にあるとき、速さはいくらですか（$g = 9.81$ m/s²）。`],
          a: { type: 'num', v, unit: ['m/s', 'm/s'] },
          hint: ['Energy is conserved and the wire does no work.', 'エネルギーは保存され、針金は仕事をしません。'],
          sol: [[`$\\tfrac12mv^2 = mgy$ gives $v = \\sqrt{2gy} = \\sqrt{2\\cdot 9.81\\cdot ${n(y)}}$.`, `$\\tfrac12mv^2 = mgy$ から $v = \\sqrt{2gy} = \\sqrt{2\\cdot 9.81\\cdot ${n(y)}}$ です。`], [`So $v \\approx ${n(v, 3)}$ m/s, whatever the shape of the wire: only the time to get there depends on the shape.`, `よって $v \\approx ${n(v, 3)}$ m/s で、針金の形によりません。形によって変わるのは、そこに着くまでの時間だけです。`]],
        };
      }
      const X = r.pick([1, 1.5, 2, 2.5, 3]), Y = r.pick([0.5, 1, 1.5, 2]), d = Math.hypot(X, Y), t = d * sq(2 / (G9 * Y));
      return {
        q: [`A straight wire runs from $A$ to $B$, $${n(X)}$ m across and $${n(Y)}$ m down. How long does a bead released from rest at $A$ take to reach $B$ ($g = 9.81$ m/s²)?`, `まっすぐな針金が $A$ から、水平に $${n(X)}$ m、下に $${n(Y)}$ m の $B$ まで張られています。$A$ で静かに放したビーズが $B$ に着くまでの時間はいくらですか（$g = 9.81$ m/s²）。`],
        a: { type: 'num', v: t, unit: ['s', 's'] },
        hint: ['Along the line the acceleration is constant: $g$ times the sine of the slope angle.', '直線に沿った加速度は一定で、$g$ に傾斜角の正弦を掛けたものです。'],
        sol: [[`The wire has length $\\ell = \\sqrt{${n(X)}^2 + ${n(Y)}^2} = ${n(d, 4)}$ m and the acceleration along it is $gY/\\ell$.`, `針金の長さは $\\ell = \\sqrt{${n(X)}^2 + ${n(Y)}^2} = ${n(d, 4)}$ m で、それに沿った加速度は $gY/\\ell$ です。`], [`$\\ell = \\tfrac12(gY/\\ell)t^2$ gives $t = \\ell\\sqrt{2/(gY)} = ${n(d, 4)}\\sqrt{2/(9.81\\cdot ${n(Y)})}$.`, `$\\ell = \\tfrac12(gY/\\ell)t^2$ から $t = \\ell\\sqrt{2/(gY)} = ${n(d, 4)}\\sqrt{2/(9.81\\cdot ${n(Y)})}$ です。`], [`So $t \\approx ${n(t, 3)}$ s; the cycloid through the same points is faster.`, `よって $t \\approx ${n(t, 3)}$ s です。同じ2点を通るサイクロイドの方が速く着きます。`]],
        set: { bx: X, by: Y },
      };
    },
    (r) => {
      const rr = r.pick([0.25, 0.4, 0.5, 0.6, 0.75, 0.8, 1]);
      if (r.int(0, 1) === 0) {
        const t = PI * sq(rr / G9);
        return {
          q: [`A cycloid wire $x = r(\\theta - \\sin\\theta)$, $y = r(1 - \\cos\\theta)$ ($y$ downward) has $r = ${n(rr)}$ m. How long does a bead released at the cusp take to reach the lowest point, $\\theta = \\pi$?`, `サイクロイドの針金 $x = r(\\theta - \\sin\\theta)$、$y = r(1 - \\cos\\theta)$（$y$ は下向き）で $r = ${n(rr)}$ m とします。尖点で放したビーズが最下点 $\\theta = \\pi$ に着くまでの時間はいくらですか。`],
          a: { type: 'num', v: t, unit: ['s', 's'] },
          hint: ['On the cycloid the time to the parameter value $\\theta$ is $\\theta\\sqrt{r/g}$.', 'サイクロイド上で、パラメータ $\\theta$ に達するまでの時間は $\\theta\\sqrt{r/g}$ です。'],
          sol: [[`Along the cycloid $ds = 2r\\sin(\\theta/2)\\,d\\theta$ and $v = \\sqrt{2gy} = 2\\sqrt{gr}\\sin(\\theta/2)$, so $dt = \\sqrt{r/g}\\,d\\theta$.`, `サイクロイドに沿って $ds = 2r\\sin(\\theta/2)\\,d\\theta$、$v = \\sqrt{2gy} = 2\\sqrt{gr}\\sin(\\theta/2)$ なので $dt = \\sqrt{r/g}\\,d\\theta$ です。`], [`Hence $T = \\pi\\sqrt{${n(rr)}/9.81} \\approx ${n(t, 3)}$ s, the descent to the bottom of one arch.`, `したがって $T = \\pi\\sqrt{${n(rr)}/9.81} \\approx ${n(t, 3)}$ s で、アーチ1つの底までの降下時間です。`]],
          set: { by: 2 * rr },
        };
      }
      const th = r.pick([PI / 2, 2 * PI / 3, 3 * PI / 2]), lab = th === PI / 2 ? '\\pi/2' : th === 2 * PI / 3 ? '2\\pi/3' : '3\\pi/2', t = th * sq(rr / G9);
      return {
        q: [`The fastest wire to a point $B$ is the cycloid with $r = ${n(rr)}$ m, which reaches $B$ at the rolling angle $\\theta_B = ${lab}$. What is the descent time ($g = 9.81$ m/s²)?`, `点 $B$ への最速の針金は $r = ${n(rr)}$ m のサイクロイドで、回転角 $\\theta_B = ${lab}$ で $B$ に達します。降下時間はいくらですか（$g = 9.81$ m/s²）。`],
        a: { type: 'num', v: t, unit: ['s', 's'] },
        hint: ['$T = \\theta_B\\sqrt{r/g}$.', '$T = \\theta_B\\sqrt{r/g}$ です。'],
        sol: [[`On the cycloid $dt = \\sqrt{r/g}\\,d\\theta$, so the time grows linearly with the rolling angle.`, `サイクロイド上では $dt = \\sqrt{r/g}\\,d\\theta$ なので、時間は回転角に比例して増えます。`], [`$T = ${lab}\\cdot\\sqrt{${n(rr)}/9.81} \\approx ${n(t, 3)}$ s.${th > PI ? ' Since $\\theta_B > \\pi$, the wire dips below $B$ and climbs back to it.' : ''}`, `$T = ${lab}\\cdot\\sqrt{${n(rr)}/9.81} \\approx ${n(t, 3)}$ s です。${th > PI ? '$\\theta_B > \\pi$ なので、針金は $B$ より下まで下がってから上り返します。' : ''}`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const k = sq(PI * PI + 4) / PI;
        const rr = r.pick([0.3, 0.5, 0.7, 1]);
        return {
          q: [`The point $B$ lies at $(\\pi r, 2r)$ with $r = ${n(rr)}$ m ($y$ downward), the bottom of the cycloid's first arch. By what factor is the straight wire from $A$ to $B$ slower than the cycloid?`, `点 $B$ は $(\\pi r, 2r)$（$r = ${n(rr)}$ m、$y$ は下向き）で、サイクロイドの最初のアーチの底です。$A$ から $B$ への直線の針金は、サイクロイドの何倍の時間がかかりますか。`],
          a: { type: 'num', v: k, show: '\\sqrt{\\pi^2+4}/\\pi' },
          hint: ['Compute both times with $X = \\pi r$, $Y = 2r$; the factor $\\sqrt{r/g}$ cancels.', '$X = \\pi r$、$Y = 2r$ で両方の時間を計算すると、因子 $\\sqrt{r/g}$ が打ち消し合います。'],
          sol: [[`Cycloid: $T_c = \\pi\\sqrt{r/g}$.`, `サイクロイドでは $T_c = \\pi\\sqrt{r/g}$ です。`], [`Line: $T_l = \\sqrt{X^2+Y^2}\\sqrt{2/(gY)} = r\\sqrt{\\pi^2+4}\\sqrt{1/(gr)} = \\sqrt{\\pi^2+4}\\sqrt{r/g}$.`, `直線では $T_l = \\sqrt{X^2+Y^2}\\sqrt{2/(gY)} = r\\sqrt{\\pi^2+4}\\sqrt{1/(gr)} = \\sqrt{\\pi^2+4}\\sqrt{r/g}$ です。`], [`The ratio $\\sqrt{\\pi^2+4}/\\pi \\approx ${n(k, 4)}$ does not depend on $r$: the line is about $${Math.round((k - 1) * 100)}\\%$ slower at every scale.`, `比 $\\sqrt{\\pi^2+4}/\\pi \\approx ${n(k, 4)}$ は $r$ によりません。どの大きさでも直線は約 $${Math.round((k - 1) * 100)}\\%$ 遅くなります。`]],
        };
      }
      const rr = r.pick([0.5, 1, 2]), y = r.pick([0.25, 0.5, 1, 1.5].map((f) => f * rr).filter((v) => v < 2 * rr)), ang = Math.atan(sq(2 * rr / y - 1)) * 180 / PI;
      return {
        q: [`The brachistochrone satisfies $y(1 + y'^2) = 2r$ with $y$ measured downward. For $r = ${n(rr)}$, at what angle below the horizontal (in degrees) does the wire run at depth $y = ${n(y)}$?`, `最速降下曲線は $y(1 + y'^2) = 2r$（$y$ は下向き）を満たします。$r = ${n(rr)}$ のとき、深さ $y = ${n(y)}$ で針金は水平から下に何度傾いていますか。`],
        a: { type: 'num', v: ang, tol: 0.05, unit: ['°', '°'] },
        hint: ['Solve for $y\'$ and take the arctangent.', '$y\'$ について解き、逆正接をとります。'],
        sol: [[`$y'^2 = 2r/y - 1 = ${n(2 * rr / y - 1, 4)}$, so $y' = ${n(sq(2 * rr / y - 1), 4)}$.`, `$y'^2 = 2r/y - 1 = ${n(2 * rr / y - 1, 4)}$ なので $y' = ${n(sq(2 * rr / y - 1), 4)}$ です。`], [`The angle is $\\arctan ${n(sq(2 * rr / y - 1), 4)} \\approx ${n(ang, 2)}^\\circ$. The wire is vertical at the start ($y \\to 0$) and horizontal at the depth $2r$, which is the Beltrami identity at work: steep where the bead is slow.`, `角度は $\\arctan ${n(sq(2 * rr / y - 1), 4)} \\approx ${n(ang, 2)}^\\circ$ です。針金は出発点（$y \\to 0$）で鉛直、深さ $2r$ で水平です。これがベルトラミの恒等式の意味で、ビーズが遅いところほど急になります。`]],
      };
    },
  ];

  /* ---------- 5. Dido's problem ---------- */
  const arcLen = (R) => 2 * R * Math.asin(1 / R), arcArea = (R) => R * R * Math.asin(1 / R) - sq(R * R - 1);
  Q['cv-isoperimetric'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const len = r.pick([2.2, 2.4, 2.5, 2.6, 2.8, 3]), h = sq((len / 2) ** 2 - 1);
        return {
          q: [`A fence of length $${n(len)}$ is laid on the shore $[-1, 1]$ as two straight sides meeting above the midpoint. What area does it enclose?`, `長さ $${n(len)}$ の柵を、海岸 $[-1, 1]$ の上に、中点の上で交わる2本の直線として置きます。囲む面積はいくらですか。`],
          a: { type: 'num', v: h },
          hint: ['Each side has length $\\ell/2$ and runs over a horizontal distance $1$.', '各辺の長さは $\\ell/2$ で、水平距離 $1$ を進みます。'],
          sol: [[`The apex height is $h = \\sqrt{(${n(len)}/2)^2 - 1} = ${n(h, 4)}$.`, `頂点の高さは $h = \\sqrt{(${n(len)}/2)^2 - 1} = ${n(h, 4)}$ です。`], [`The triangle has base $2$ and height $h$, so its area is $h \\approx ${n(h, 4)}$, less than the circular arc of the same length encloses.`, `三角形の底辺は $2$、高さは $h$ なので、面積は $h \\approx ${n(h, 4)}$ です。同じ長さの円弧が囲む面積より小さくなります。`]],
        };
      }
      return {
        q: ['In Dido\'s problem the length constraint gets a Lagrange multiplier $\\lambda$. For the optimal arc, what is $\\lambda$?', 'ディドの問題では、長さの制約にラグランジュ乗数 $\\lambda$ をつけます。最適な円弧について $\\lambda$ は何ですか。'],
        a: { type: 'choice', opts: [['The radius $R$ of the arc', '円弧の半径 $R$'], ['The curvature $1/R$ of the arc', '円弧の曲率 $1/R$'], ['The enclosed area $A$', '囲む面積 $A$'], ['The fence length $\\ell$', '柵の長さ $\\ell$']], v: 0 },
        hint: ['The Euler–Lagrange equation says the curvature is $1/\\lambda$.', 'オイラー・ラグランジュ方程式は、曲率が $1/\\lambda$ であることを述べています。'],
        sol: [['$\\frac{d}{dx}\\big(\\lambda y\'/\\sqrt{1+y\'^2}\\big) = -1$ says the curvature is $1/\\lambda$, so the arc has radius $R = \\lambda$.', '$\\frac{d}{dx}\\big(\\lambda y\'/\\sqrt{1+y\'^2}\\big) = -1$ は曲率が $1/\\lambda$ であることを述べるので、円弧の半径は $R = \\lambda$ です。'], ['It is also the price of fence: $dA^*/d\\ell = \\lambda = R$.', 'これは柵の値段でもあり、$dA^*/d\\ell = \\lambda = R$ です。']],
      };
    },
    (r) => {
      const R = r.pick([1.1, 1.25, 1.5, 2, 2.5]);
      if (r.int(0, 1) === 0) {
        const A = arcArea(R), len = arcLen(R);
        return {
          q: [`A circular-arc fence of radius $R = ${n(R)}$ joins $(-1, 0)$ to $(1, 0)$, bulging upward with its center below the shore. What area does it enclose with the shore?`, `半径 $R = ${n(R)}$ の円弧の柵が $(-1, 0)$ と $(1, 0)$ を結び、中心は海岸の下にあって上に膨らんでいます。海岸とともに囲む面積はいくらですか。`],
          a: { type: 'num', v: A },
          hint: ['It is a circular segment: sector minus triangle, with half-angle $\\arcsin(1/R)$.', '円の弓形です。半角 $\\arcsin(1/R)$ の扇形から三角形を引きます。'],
          sol: [[`The half-angle is $\\alpha = \\arcsin(1/${n(R)}) = ${n(Math.asin(1 / R), 4)}$, so the sector has area $R^2\\alpha = ${n(R * R * Math.asin(1 / R), 4)}$.`, `半角は $\\alpha = \\arcsin(1/${n(R)}) = ${n(Math.asin(1 / R), 4)}$ なので、扇形の面積は $R^2\\alpha = ${n(R * R * Math.asin(1 / R), 4)}$ です。`], [`The triangle from the center has base $2$ and height $\\sqrt{R^2-1} = ${n(sq(R * R - 1), 4)}$, area $${n(sq(R * R - 1), 4)}$.`, `中心からの三角形は底辺 $2$、高さ $\\sqrt{R^2-1} = ${n(sq(R * R - 1), 4)}$ で、面積は $${n(sq(R * R - 1), 4)}$ です。`], [`So $A = ${n(A, 4)}$, enclosed by a fence of length $2R\\alpha = ${n(len, 4)}$.`, `よって $A = ${n(A, 4)}$ で、柵の長さは $2R\\alpha = ${n(len, 4)}$ です。`]],
        };
      }
      const dl = r.pick([0.02, 0.05, 0.1]), gain = R * dl;
      return {
        q: [`The optimal fence for a certain length is an arc of radius $R = ${n(R)}$. Roughly how much extra area does $${n(dl)}$ more units of fence buy?`, `ある長さに対する最適な柵は半径 $R = ${n(R)}$ の円弧です。柵を $${n(dl)}$ だけ延ばすと、面積はおよそどれだけ増えますか。`],
        a: { type: 'num', v: gain, rel: 0.02 },
        hint: ['The multiplier is the sensitivity of the optimum to the constraint.', '乗数は、制約に対する最適値の感度です。'],
        sol: [[`$dA^*/d\\ell = \\lambda = R = ${n(R)}$.`, `$dA^*/d\\ell = \\lambda = R = ${n(R)}$ です。`], [`So $\\Delta A \\approx ${n(R)}\\cdot ${n(dl)} = ${n(gain, 4)}$: one unit of fence is worth $R$ units of area at the margin.`, `よって $\\Delta A \\approx ${n(R)}\\cdot ${n(dl)} = ${n(gain, 4)}$ です。限界的には、柵1単位は面積 $R$ 単位に相当します。`]],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const h = r.pick([0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), R = (1 + h * h) / (2 * h);
        return {
          q: [`An optimal Dido fence over $[-1, 1]$ reaches its highest point at height $h = ${n(h)}$. What is the multiplier $\\lambda$?`, `$[-1, 1]$ 上の最適なディドの柵は、高さ $h = ${n(h)}$ で最も高くなります。乗数 $\\lambda$ はいくらですか。`],
          a: { type: 'num', v: R, show: frac(Math.round((1 + h * h) * 100), Math.round(2 * h * 100)) },
          hint: ['$\\lambda$ is the radius; the circle passes through $(\\pm1, 0)$ and $(0, h)$.', '$\\lambda$ は半径で、円は $(\\pm1, 0)$ と $(0, h)$ を通ります。'],
          sol: [[`With center $(0, h - R)$, the point $(1, 0)$ gives $1 + (R - h)^2 = R^2$, so $R = (1 + h^2)/(2h)$.`, `中心を $(0, h - R)$ とすると、点 $(1, 0)$ から $1 + (R - h)^2 = R^2$、つまり $R = (1 + h^2)/(2h)$ です。`], [`$R = (1 + ${n(h * h)})/${n(2 * h)} = ${n(R, 4)}$, and $\\lambda = R$ because the Euler–Lagrange equation fixes the curvature at $1/\\lambda$.`, `$R = (1 + ${n(h * h)})/${n(2 * h)} = ${n(R, 4)}$ で、オイラー・ラグランジュ方程式が曲率を $1/\\lambda$ に定めるので $\\lambda = R$ です。`]],
        };
      }
      const R = r.pick([1.25, 1.5, 2, 3]), at0 = r.chance(0.5), v = at0 ? R : (R * R - 1) ** 1.5 / (R * R);
      return {
        q: [`For the optimal arc of radius $R = \\lambda = ${n(R)}$, evaluate Legendre's quantity $F_{y'y'} = \\lambda/(1 + y'^2)^{3/2}$ at ${at0 ? 'the top, $x = 0$' : 'an end, $x = 1$'}.`, `半径 $R = \\lambda = ${n(R)}$ の最適な円弧について、ルジャンドルの量 $F_{y'y'} = \\lambda/(1 + y'^2)^{3/2}$ を${at0 ? '頂点 $x = 0$' : '端点 $x = 1$'}で求めてください。`],
        a: { type: 'num', v },
        hint: [at0 ? 'At the top the arc is horizontal.' : 'At $x = 1$, $y\' = -1/\\sqrt{R^2-1}$.', at0 ? '頂点で円弧は水平です。' : '$x = 1$ では $y\' = -1/\\sqrt{R^2-1}$ です。'],
        sol: at0 ? [['At $x = 0$, $y\' = 0$, so $F_{y\'y\'} = \\lambda = ' + n(R) + '$.', '$x = 0$ では $y\' = 0$ なので $F_{y\'y\'} = \\lambda = ' + n(R) + '$ です。'], ['It is positive, as Legendre\'s condition requires for a minimum of $\\lambda\\ell - A$, so a maximum of the area.', '正なので、$\\lambda\\ell - A$ の最小、つまり面積の最大に対するルジャンドルの条件を満たします。']]
          : [[`$1 + y'^2 = 1 + 1/(R^2 - 1) = R^2/(R^2 - 1)$.`, `$1 + y'^2 = 1 + 1/(R^2 - 1) = R^2/(R^2 - 1)$ です。`], [`So $F_{y'y'} = R\\,(R^2 - 1)^{3/2}/R^3 = (R^2 - 1)^{3/2}/R^2 = ${n(v, 4)}$.`, `よって $F_{y'y'} = R\\,(R^2 - 1)^{3/2}/R^3 = (R^2 - 1)^{3/2}/R^2 = ${n(v, 4)}$ です。`], ['It is smaller than at the top but still positive: Legendre\'s condition holds along the whole arc.', '頂点より小さいものの正のままで、ルジャンドルの条件は円弧全体で成り立ちます。']],
      };
    },
  ];

  /* ---------- 6. catenoid ---------- */
  const USTAR = (() => { let lo = 0.5, hi = 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (m * Math.tanh(m) < 1) lo = m; else hi = m; } return (lo + hi) / 2; })();
  const HMAX = USTAR / Math.cosh(USTAR);
  const roots = (h) => { const g = (u) => u / Math.cosh(u) - h; let lo = 0, hi = USTAR; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } const u1 = lo; lo = USTAR; hi = 40; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } return [1 / Math.cosh(u1), 1 / Math.cosh(lo)]; };
  const catA = (c, h) => PI * c * (2 * h + c * Math.sinh(2 * h / c));
  Q['cv-catenoid'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.pick([2, 3, 4, 5, 6]), A = 2 * PI * a * a;
        return {
          q: [`A soap film between two rings of radius $${a}$ cm snaps into two flat discs. What is their total area?`, `半径 $${a}$ cm の2つのリングの間の石けん膜が切れて、2枚の平らな円板になりました。合計の面積はいくらですか。`],
          a: { type: 'num', v: A, unit: ['cm²', 'cm²'], show: `${2 * a * a}\\pi` },
          hint: ['Each disc spans one ring.', '円板はそれぞれ1つのリングに張ります。'],
          sol: [[`Each disc has area $\\pi\\cdot ${a}^2 = ${a * a}\\pi$.`, `各円板の面積は $\\pi\\cdot ${a}^2 = ${a * a}\\pi$ です。`], [`Together $2\\pi a^2 = ${2 * a * a}\\pi \\approx ${n(A, 4)}$ cm², the Goldschmidt solution.`, `合わせて $2\\pi a^2 = ${2 * a * a}\\pi \\approx ${n(A, 4)}$ cm² で、これがゴールドシュミット解です。`]],
        };
      }
      const c = r.pick([0.6, 0.7, 0.8, 0.9]), z = r.pick([0.2, 0.3, 0.4, 0.5]), rr = c * Math.cosh(z / c);
      return {
        q: [`A catenoid film has neck radius $c = ${n(c)}$. What is its radius $r = c\\cosh(z/c)$ at height $z = ${n(z)}$ above the neck?`, `首の半径が $c = ${n(c)}$ のカテノイドの膜があります。首から高さ $z = ${n(z)}$ での半径 $r = c\\cosh(z/c)$ はいくらですか。`],
        a: { type: 'num', v: rr },
        hint: ['Substitute into the catenary.', '懸垂線の式に代入します。'],
        sol: [[`$z/c = ${n(z / c, 4)}$ and $\\cosh(${n(z / c, 4)}) = ${n(Math.cosh(z / c), 4)}$.`, `$z/c = ${n(z / c, 4)}$、$\\cosh(${n(z / c, 4)}) = ${n(Math.cosh(z / c), 4)}$ です。`], [`So $r = ${n(c)}\\cdot ${n(Math.cosh(z / c), 4)} = ${n(rr, 4)}$: the film flares out from its narrowest point.`, `よって $r = ${n(c)}\\cdot ${n(Math.cosh(z / c), 4)} = ${n(rr, 4)}$ で、膜は最も細いところから広がります。`]],
      };
    },
    (r) => {
      const c = r.pick([0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95]), h = c * Math.acosh(1 / c);
      if (r.int(0, 1) === 0) {
        return {
          q: [`Rings of radius $1$ hold a catenoid film with neck radius $c = ${n(c)}$. What is the half-separation $h$ of the rings?`, `半径 $1$ のリングが、首の半径 $c = ${n(c)}$ のカテノイドの膜を支えています。リングの間隔の半分 $h$ はいくらですか。`],
          a: { type: 'num', v: h },
          hint: ['The ring condition is $c\\cosh(h/c) = 1$.', 'リングの条件は $c\\cosh(h/c) = 1$ です。'],
          sol: [[`$\\cosh(h/c) = 1/c = ${n(1 / c, 4)}$, so $h/c = \\cosh^{-1}(${n(1 / c, 4)}) = ${n(Math.acosh(1 / c), 4)}$.`, `$\\cosh(h/c) = 1/c = ${n(1 / c, 4)}$ なので $h/c = \\cosh^{-1}(${n(1 / c, 4)}) = ${n(Math.acosh(1 / c), 4)}$ です。`], [`$h = ${n(c)}\\cdot ${n(Math.acosh(1 / c), 4)} = ${n(h, 4)}$; a neck this wide is the stable film.`, `$h = ${n(c)}\\cdot ${n(Math.acosh(1 / c), 4)} = ${n(h, 4)}$ です。この太さの首は安定な膜です。`]],
          set: { sep: Math.round(2 * h * 100) / 100, branch: 0 },
        };
      }
      const A = catA(c, h);
      return {
        q: [`A catenoid film with neck radius $c = ${n(c)}$ spans rings of radius $1$ at $z = \\pm h$, $h = ${n(h, 4)}$. What is its area $\\pi c\\,(2h + c\\sinh(2h/c))$?`, `首の半径 $c = ${n(c)}$ のカテノイドの膜が、$z = \\pm h$（$h = ${n(h, 4)}$）にある半径 $1$ のリングに張っています。面積 $\\pi c\\,(2h + c\\sinh(2h/c))$ はいくらですか。`],
        a: { type: 'num', v: A },
        hint: ['Evaluate $\\sinh(2h/c)$ first.', 'まず $\\sinh(2h/c)$ を計算します。'],
        sol: [[`$2h/c = ${n(2 * h / c, 4)}$ and $\\sinh(${n(2 * h / c, 4)}) = ${n(Math.sinh(2 * h / c), 4)}$.`, `$2h/c = ${n(2 * h / c, 4)}$、$\\sinh(${n(2 * h / c, 4)}) = ${n(Math.sinh(2 * h / c), 4)}$ です。`], [`$A = \\pi\\cdot ${n(c)}\\,(${n(2 * h, 4)} + ${n(c * Math.sinh(2 * h / c), 4)}) = ${n(A, 4)}$.`, `$A = \\pi\\cdot ${n(c)}\\,(${n(2 * h, 4)} + ${n(c * Math.sinh(2 * h / c), 4)}) = ${n(A, 4)}$ です。`], [A < 2 * PI ? `That is less than the two discs' $2\\pi \\approx 6.283$, so this film is the least-area surface.` : `That exceeds the two discs' $2\\pi \\approx 6.283$: the film is only metastable.`, A < 2 * PI ? '2枚の円板の $2\\pi \\approx 6.283$ より小さいので、この膜が面積最小の曲面です。' : '2枚の円板の $2\\pi \\approx 6.283$ を超えるので、この膜は準安定にすぎません。']],
        set: { sep: Math.round(2 * h * 100) / 100, branch: 0 },
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const a = r.pick([3, 4, 5, 8, 10]), d = 2 * HMAX * a;
        return {
          q: [`Two coaxial rings of radius $${a}$ cm hold a soap film. Beyond what separation can no catenoid span them? (For radius $1$, $h_{\\max} \\approx 0.6627$.)`, `半径 $${a}$ cm の同軸のリング2つが石けん膜を支えています。間隔がいくらを超えるとカテノイドが張れなくなりますか（半径 $1$ では $h_{\\max} \\approx 0.6627$）。`],
          a: { type: 'num', v: d, unit: ['cm', 'cm'], rel: 0.003 },
          hint: ['Minimal surfaces scale: lengths scale with the ring radius.', '極小曲面は相似に拡大できます。長さはリングの半径に比例します。'],
          sol: [[`Scaling the whole picture by $${a}$ maps catenoids to catenoids, so $h_{\\max}$ becomes $0.6627\\cdot ${a} = ${n(HMAX * a, 4)}$ cm.`, `図全体を $${a}$ 倍すると、カテノイドはカテノイドに移るので、$h_{\\max}$ は $0.6627\\cdot ${a} = ${n(HMAX * a, 4)}$ cm になります。`], [`The separation is $2h$, so the film snaps beyond about $${n(d, 3)}$ cm, about $1.33$ ring radii.`, `間隔は $2h$ なので、約 $${n(d, 3)}$ cm を超えると膜は切れます。リングの半径の約 $1.33$ 倍です。`]],
        };
      }
      const h = r.pick([0.3, 0.4, 0.45, 0.56, 0.6, 0.64, 0.68, 0.72]), sol = h <= HMAX ? roots(h) : null, A = sol ? catA(sol[0], h) : 0;
      const v = !sol ? 2 : A < 2 * PI ? 0 : 1;
      return {
        q: [`Rings of radius $1$ are held at $z = \\pm${n(h)}$. Which describes the soap film?`, `半径 $1$ のリングを $z = \\pm${n(h)}$ に置きます。石けん膜について正しいものはどれですか。`],
        a: { type: 'choice', fixed: true, opts: [['A stable catenoid with less area than two discs', '2枚の円板より面積の小さい安定なカテノイド'], ['A catenoid that is a local minimum but has more area than two discs', '局所的に最小だが2枚の円板より面積の大きいカテノイド'], ['No catenoid exists: the film becomes two discs', 'カテノイドは存在せず、膜は2枚の円板になる']], v },
        hint: ['Compare $h$ with $h_{\\max} \\approx 0.6627$ and with the crossover $h \\approx 0.528$.', '$h$ を $h_{\\max} \\approx 0.6627$ および境目 $h \\approx 0.528$ と比べます。'],
        sol: sol ? [[`$h = ${n(h)} < h_{\\max}$, so $c\\cosh(h/c) = 1$ has the roots $c = ${n(sol[0], 4)}$ and $c = ${n(sol[1], 4)}$; the wide one is the local minimum.`, `$h = ${n(h)} < h_{\\max}$ なので、$c\\cosh(h/c) = 1$ の根は $c = ${n(sol[0], 4)}$ と $c = ${n(sol[1], 4)}$ で、太い方が局所的な最小です。`], [`Its area is $${n(A, 4)}$, ${A < 2 * PI ? 'below' : 'above'} $2\\pi \\approx 6.283$.`, `その面積は $${n(A, 4)}$ で、$2\\pi \\approx 6.283$ より${A < 2 * PI ? '小さい' : '大きい'}です。`]]
          : [[`$h = ${n(h)} > h_{\\max} \\approx 0.6627$, so $c\\cosh(h/c) = 1$ has no root.`, `$h = ${n(h)} > h_{\\max} \\approx 0.6627$ なので、$c\\cosh(h/c) = 1$ には根がありません。`], ['No catenoid spans the rings; the film snaps and leaves a flat disc on each ring.', 'リングを張るカテノイドはなく、膜は切れて各リングに平らな円板が残ります。']],
        set: { sep: Math.round(2 * h * 100) / 100, branch: 0 },
      };
    },
  ];
})();
