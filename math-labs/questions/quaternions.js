'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, rad = (d) => d * PI / 180, deg = (r) => r * 180 / PI;

  /* ---------- quaternion arithmetic, [w, x, y, z] ---------- */
  const qmul = (a, b) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  const conj = (q) => [q[0], -q[1], -q[2], -q[3]];
  const axisAngle = (u, th) => { const l = Math.hypot(...u), s = Math.sin(th / 2); return [Math.cos(th / 2), s * u[0] / l, s * u[1] / l, s * u[2] / l]; };
  const rotate = (q, v) => { const r = qmul(qmul(q, [0, ...v]), conj(q)); return [r[1], r[2], r[3]]; };
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const clean = (x) => (Math.abs(x) < 1e-12 ? 0 : x);

  /* exact-looking TeX for the numbers these questions produce */
  function nice(x) {
    x = clean(x);
    const s = x < 0 ? '-' : '', a = Math.abs(x);
    const tries = [[1, ''], [2, '\\tfrac12'], [Math.SQRT2, '\\tfrac{\\sqrt2}{2}'], [Math.sqrt(3), '\\tfrac{\\sqrt3}{2}']];
    if (Math.abs(a - Math.round(a)) < 1e-9) return String(Math.round(x));
    if (Math.abs(a - 0.5) < 1e-9) return s + '\\tfrac12';
    if (Math.abs(a - Math.SQRT1_2) < 1e-9) return s + '\\tfrac{\\sqrt2}{2}';
    if (Math.abs(a - Math.sqrt(3) / 2) < 1e-9) return s + '\\tfrac{\\sqrt3}{2}';
    if (Math.abs(a - 1 / Math.sqrt(3)) < 1e-9) return s + '\\tfrac{1}{\\sqrt3}';
    void tries;
    return n(x, 4);
  }
  const UNITS = ['', '\\mathbf i', '\\mathbf j', '\\mathbf k'];
  function qTeX(q) {
    let out = '';
    q.forEach((c, i) => {
      c = clean(c); if (c === 0) return;
      const t = nice(c), neg = t.startsWith('-'), mag = neg ? t.slice(1) : t;
      const body = i === 0 ? mag : (mag === '1' ? UNITS[i] : mag + UNITS[i]);
      out += out ? (neg ? ' - ' : ' + ') + body : (neg ? '-' : '') + body;
    });
    return out || '0';
  }
  const vTeX = (v) => `(${v.map((x) => nice(x)).join(',\\ ')})`;
  const AX = [{ v: [1, 0, 0], t: '\\mathbf i', name: ['the $x$ axis', '$x$ 軸'], az: 0, el: 0 }, { v: [0, 1, 0], t: '\\mathbf j', name: ['the $y$ axis', '$y$ 軸'], az: 90, el: 0 }, { v: [0, 0, 1], t: '\\mathbf k', name: ['the $z$ axis', '$z$ 軸'], az: 0, el: 90 }];
  // azimuth and elevation (degrees) of a direction, if they are whole degrees
  const azel = (v) => { const l = Math.hypot(...v), az = deg(Math.atan2(v[1], v[0])), el = deg(Math.asin(v[2] / l)); return Math.abs(az - Math.round(az)) < 1e-6 && Math.abs(el - Math.round(el)) < 1e-6 ? [Math.round(az) === -180 ? 180 : Math.round(az), Math.round(el)] : null; };
  const vset = (v) => { const p = azel(v); return p ? { vaz: p[0], vel: p[1] } : {}; };

  /* ---------- 1. the sandwich ---------- */
  Q['quat-sandwich'] = [
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const ax = r.pick(AX), th = r.pick([60, 90, 120, 180, 240, 270, 300]);
        const w = Math.cos(rad(th / 2)), s = Math.sin(rad(th / 2));
        return {
          q: [`Write the unit quaternion that rotates by $${th}^\\circ$ about ${ax.name[0]} as $q = w + s\\,${ax.t}$. Find $w$ and $s$.`, `${ax.name[1]}のまわりに $${th}^\\circ$ 回転させる単位四元数を $q = w + s\\,${ax.t}$ と書きます。$w$ と $s$ を求めてください。`],
          a: { type: 'tuple', v: [w, s], labels: ['$w$', '$s$'], tol: 0.002 },
          hint: ['The quaternion carries half the angle: $q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,\\mathbf n$.', '四元数には角度の半分が入ります。$q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,\\mathbf n$ です。'],
          sol: [[`Half the angle is $${th / 2}^\\circ$, so $w = \\cos ${th / 2}^\\circ = ${nice(w)}$ and $s = \\sin ${th / 2}^\\circ = ${nice(s)}$.`, `角度の半分は $${th / 2}^\\circ$ なので、$w = \\cos ${th / 2}^\\circ = ${nice(w)}$、$s = \\sin ${th / 2}^\\circ = ${nice(s)}$ です。`], [`So $q = ${qTeX([w, s * ax.v[0], s * ax.v[1], s * ax.v[2]])}$. ${th > 180 ? 'Past $180^\\circ$ the real part turns negative; $-q$ would describe the same rotation.' : 'The sandwich $q\\,v\\,q^*$ applies the half angle twice, which is why the full angle comes out.'}`, `よって $q = ${qTeX([w, s * ax.v[0], s * ax.v[1], s * ax.v[2]])}$ です。${th > 180 ? '$180^\\circ$ を超えると実部は負になります。$-q$ も同じ回転を表します。' : 'サンドイッチ $q\\,v\\,q^*$ は半分の角度を二回施すので、全体の角度が現れます。'}`]],
          set: { th, naz: ax.az, nel: ax.el },
        };
      }
      if (form === 1) {
        const a = r.int(1, 3), b = r.int(1, 3);
        const prod = qmul(UNITS.map((_, i) => (i === a ? 1 : 0)), UNITS.map((_, i) => (i === b ? 1 : 0)));
        const idx = prod.findIndex((x) => Math.abs(x) > 0.5), sg = prod[idx];
        const lab = (k, s) => (s < 0 ? '-' : '') + (k === 0 ? '1' : UNITS[k]);
        const opts = a === b ? [[-1, 0], [1, 0], [1, a], [-1, a]] : [[sg, idx], [-sg, idx], [-1, 0], [1, 0]];
        return {
          q: [`Compute the product $${UNITS[a]}${UNITS[b]}$.`, `積 $${UNITS[a]}${UNITS[b]}$ を計算してください。`],
          a: { type: 'choice', opts: opts.map(([s, k]) => [`$${lab(k, s)}$`, `$${lab(k, s)}$`]), v: 0 },
          hint: ['Hamilton\'s rules: $\\mathbf i^2 = \\mathbf j^2 = \\mathbf k^2 = \\mathbf{ijk} = -1$, so $\\mathbf{ij} = \\mathbf k$ and going against the cycle $\\mathbf i \\to \\mathbf j \\to \\mathbf k$ costs a sign.', 'ハミルトンの規則 $\\mathbf i^2 = \\mathbf j^2 = \\mathbf k^2 = \\mathbf{ijk} = -1$ から $\\mathbf{ij} = \\mathbf k$ で、巡回 $\\mathbf i \\to \\mathbf j \\to \\mathbf k$ に逆らうと符号が変わります。'],
          sol: [[a === b ? `Every unit squares to $-1$: $${UNITS[a]}^2 = -1$.` : `For pure quaternions $uv = -u\\cdot v + u\\times v$. Here $u\\cdot v = 0$ and $${UNITS[a]}\\times${UNITS[b]} = ${lab(idx, sg)}$.`, a === b ? `どの単位も二乗すると $-1$ です。$${UNITS[a]}^2 = -1$ です。` : `純粋四元数では $uv = -u\\cdot v + u\\times v$ です。ここで $u\\cdot v = 0$、$${UNITS[a]}\\times${UNITS[b]} = ${lab(idx, sg)}$ です。`], [a === b ? 'This is the rotation by $180^\\circ$ done twice, a full turn, which the quaternions record as $-1$.' : 'Reversing the order flips the sign: quaternion multiplication does not commute, just like rotations.', a === b ? 'これは $180^\\circ$ の回転を二回、つまり一回転で、四元数ではそれが $-1$ として記録されます。' : '順序を逆にすると符号が変わります。回転と同じく、四元数の積は可換ではありません。']],
        };
      }
      if (form === 2) {
        const w = r.pick([Math.sqrt(3) / 2, Math.SQRT1_2, 0.5, 0, -0.5, -Math.SQRT1_2, -Math.sqrt(3) / 2]);
        const ax = r.pick(AX), s = Math.sqrt(1 - w * w), th = 2 * deg(Math.acos(w));
        return {
          q: [`The unit quaternion $q = ${qTeX([w, s * ax.v[0], s * ax.v[1], s * ax.v[2]])}$ rotates space about ${ax.name[0]}. By what angle, measured anticlockwise about the positive axis, in degrees?`, `単位四元数 $q = ${qTeX([w, s * ax.v[0], s * ax.v[1], s * ax.v[2]])}$ は${ax.name[1]}のまわりに空間を回転させます。正の軸のまわりに反時計回りに測った角度は何度ですか。`],
          a: { type: 'num', v: th, tol: 0.5, unit: ['°', '°'] },
          hint: ['The real part is $\\cos\\tfrac\\theta2$.', '実部が $\\cos\\tfrac\\theta2$ です。'],
          sol: [[`$\\cos\\tfrac\\theta2 = ${nice(w)}$ with $\\sin\\tfrac\\theta2 = ${nice(s)} \\ge 0$, so $\\tfrac\\theta2 = ${n(th / 2)}^\\circ$.`, `$\\cos\\tfrac\\theta2 = ${nice(w)}$ で $\\sin\\tfrac\\theta2 = ${nice(s)} \\ge 0$ なので、$\\tfrac\\theta2 = ${n(th / 2)}^\\circ$ です。`], [`$\\theta = ${n(th)}^\\circ$.${th > 180 ? ` The same rotation is $${n(360 - th)}^\\circ$ the other way, and $-q$ writes it that way.` : ''}`, `$\\theta = ${n(th)}^\\circ$ です。${th > 180 ? `同じ回転を逆向きに $${n(360 - th)}^\\circ$ と見ることもでき、$-q$ がその書き方です。` : ''}`]],
          set: { th: Math.round(th), naz: ax.az, nel: ax.el },
        };
      }
      const th = r.pick([40, 60, 90, 120, 150]), ax = r.pick(AX);
      return {
        q: [`$q$ rotates by $${th}^\\circ$ about ${ax.name[0]}. What does $-q$ do to a vector $v$ through $v \\mapsto (-q)\\,v\\,(-q)^*$?`, `$q$ は${ax.name[1]}のまわりに $${th}^\\circ$ 回転させます。$v \\mapsto (-q)\\,v\\,(-q)^*$ によって $-q$ はベクトル $v$ に何をしますか。`],
        a: { type: 'choice', opts: [[`The same rotation by $${th}^\\circ$`, `同じ $${th}^\\circ$ の回転`], [`The rotation by $${th}^\\circ$ the other way`, `逆向きの $${th}^\\circ$ の回転`], [`It reverses $v$, then rotates by $${th}^\\circ$`, `$v$ を反転してから $${th}^\\circ$ 回転させる`], [`The rotation by $${360 - th}^\\circ$ the same way`, `同じ向きの $${360 - th}^\\circ$ の回転`]], v: 0 },
        hint: ['Pull the two minus signs out of the product.', '積から二つのマイナス符号をくくり出してください。'],
        sol: [['$(-q)\\,v\\,(-q)^* = (-1)(-1)\\,q\\,v\\,q^* = q\\,v\\,q^*$: the signs cancel.', '$(-q)\\,v\\,(-q)^* = (-1)(-1)\\,q\\,v\\,q^* = q\\,v\\,q^*$ で、符号は打ち消し合います。'], [`$-q = \\cos(\\tfrac{${th}^\\circ}{2} + 180^\\circ) + \\sin(\\tfrac{${th}^\\circ}{2} + 180^\\circ)\\,${ax.t}$ is the angle $${th}^\\circ + 360^\\circ$: the same rotation. Each rotation appears twice among unit quaternions.`, `$-q = \\cos(\\tfrac{${th}^\\circ}{2} + 180^\\circ) + \\sin(\\tfrac{${th}^\\circ}{2} + 180^\\circ)\\,${ax.t}$ は角度 $${th}^\\circ + 360^\\circ$ にあたり、同じ回転です。どの回転も単位四元数の中に二回現れます。`]],
        set: { th, naz: ax.az, nel: ax.el },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const ax = r.pick(AX), th = r.pick([90, 180, 270]);
        let v; do { v = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; } while (Math.hypot(...v) < 1 || Math.abs(dot3(v, ax.v)) === Math.hypot(...v));
        const q = axisAngle(ax.v, rad(th)), vr = rotate(q, v).map((x) => Math.round(x * 1e9) / 1e9);
        return {
          q: [`Rotate $v = ${vTeX(v)}$ by $${th}^\\circ$ about ${ax.name[0]} using $q\\,v\\,q^*$. What is the image?`, `$v = ${vTeX(v)}$ を $q\\,v\\,q^*$ で${ax.name[1]}のまわりに $${th}^\\circ$ 回転させます。像を求めてください。`],
          a: { type: 'tuple', v: vr, labels: ['$x\'$', '$y\'$', '$z\'$'], tol: 0.01 },
          hint: ['Split $v$ into its part along the axis, which stays, and its part across, which turns by $\\theta$.', '$v$ を軸方向の成分（動かない）と、それに垂直な成分（$\\theta$ 回る）に分けてください。'],
          sol: [[`$q = ${qTeX(q)}$. The component along ${ax.name[0]} is $${n(dot3(v, ax.v))}$ and does not move.`, `$q = ${qTeX(q)}$ です。${ax.name[1]}方向の成分は $${n(dot3(v, ax.v))}$ で、動きません。`], [`The perpendicular part turns by $${th}^\\circ$ anticlockwise seen from the tip of the axis, giving $${vTeX(vr)}$.`, `垂直な成分は軸の先端から見て反時計回りに $${th}^\\circ$ 回り、$${vTeX(vr)}$ になります。`], [`The length is unchanged, $|v| = \\sqrt{${dot3(v, v)}}$, as it must be for a rotation.`, `長さは $|v| = \\sqrt{${dot3(v, v)}}$ のまま変わりません。回転なので当然です。`]],
          set: { th, naz: ax.az, nel: ax.el, ...vset(v) },
        };
      }
      if (form === 1) {
        const th = r.pick([120, 240]);
        let v; do { v = [r.int(-3, 3), r.int(-3, 3), r.int(-3, 3)]; } while (v[0] === v[1] && v[1] === v[2]);
        const q = axisAngle([1, 1, 1], rad(th)), vr = rotate(q, v).map((x) => Math.round(x * 1e9) / 1e9);
        return {
          q: [`$q = ${th === 120 ? '\\tfrac12(1 + \\mathbf i + \\mathbf j + \\mathbf k)' : '\\tfrac12(-1 + \\mathbf i + \\mathbf j + \\mathbf k)'}$. Compute $q\\,v\\,q^*$ for $v = ${vTeX(v)}$.`, `$q = ${th === 120 ? '\\tfrac12(1 + \\mathbf i + \\mathbf j + \\mathbf k)' : '\\tfrac12(-1 + \\mathbf i + \\mathbf j + \\mathbf k)'}$ のとき、$v = ${vTeX(v)}$ に対する $q\\,v\\,q^*$ を求めてください。`],
          a: { type: 'tuple', v: vr, labels: ['$x\'$', '$y\'$', '$z\'$'], tol: 0.01 },
          hint: ['Read off the axis and the angle first: $\\cos\\tfrac\\theta2$ is the real part.', 'まず軸と角度を読み取ります。実部が $\\cos\\tfrac\\theta2$ です。'],
          sol: [[`$\\cos\\tfrac\\theta2 = ${th === 120 ? '\\tfrac12' : '-\\tfrac12'}$ and the vector part points along $(1, 1, 1)$, so this is a turn by $${th}^\\circ$ about the main diagonal.`, `$\\cos\\tfrac\\theta2 = ${th === 120 ? '\\tfrac12' : '-\\tfrac12'}$ で、ベクトル部は $(1, 1, 1)$ 方向なので、主対角線のまわりの $${th}^\\circ$ 回転です。`], [`That turn carries the cube's axes into one another: ${th === 120 ? '$x \\to y \\to z \\to x$, so $(a, b, c) \\mapsto (c, a, b)$' : '$x \\to z \\to y \\to x$, so $(a, b, c) \\mapsto (b, c, a)$'}.`, `この回転は立方体の軸を互いに移します。${th === 120 ? '$x \\to y \\to z \\to x$ なので $(a, b, c) \\mapsto (c, a, b)$' : '$x \\to z \\to y \\to x$ なので $(a, b, c) \\mapsto (b, c, a)$'} です。`], [`So $q\\,v\\,q^* = ${vTeX(vr)}$: three such turns bring every vector back.`, `よって $q\\,v\\,q^* = ${vTeX(vr)}$ です。この回転を三回行うと、どのベクトルも元に戻ります。`]],
          set: { th, naz: 45, nel: 35, ...vset(v) },
        };
      }
      if (form === 2) {
        const a = [r.int(-2, 3), r.nz(-2, 2), r.int(-2, 2), r.int(-2, 2)], b = [r.int(-2, 3), r.int(-2, 2), r.nz(-2, 2), r.int(-2, 2)];
        const ab = qmul(a, b);
        return {
          q: [`Multiply $(${qTeX(a)})(${qTeX(b)})$. Give the components $(w, x, y, z)$ of the product $w + x\\mathbf i + y\\mathbf j + z\\mathbf k$.`, `$(${qTeX(a)})(${qTeX(b)})$ を計算し、積 $w + x\\mathbf i + y\\mathbf j + z\\mathbf k$ の成分 $(w, x, y, z)$ を答えてください。`],
          a: { type: 'tuple', v: ab, labels: ['$w$', '$x$', '$y$', '$z$'], tol: 1e-6 },
          hint: ['Write each as a scalar plus a vector: $(a, \\mathbf u)(b, \\mathbf v) = (ab - \\mathbf u\\cdot\\mathbf v,\\ a\\mathbf v + b\\mathbf u + \\mathbf u\\times\\mathbf v)$.', 'それぞれをスカラーとベクトルの和に書きます。$(a, \\mathbf u)(b, \\mathbf v) = (ab - \\mathbf u\\cdot\\mathbf v,\\ a\\mathbf v + b\\mathbf u + \\mathbf u\\times\\mathbf v)$ です。'],
          sol: [[`Scalars $${a[0]}$ and $${b[0]}$, vectors $\\mathbf u = (${a.slice(1).join(', ')})$ and $\\mathbf v = (${b.slice(1).join(', ')})$; $\\mathbf u\\cdot\\mathbf v = ${dot3(a.slice(1), b.slice(1))}$.`, `スカラーは $${a[0]}$ と $${b[0]}$、ベクトルは $\\mathbf u = (${a.slice(1).join(', ')})$ と $\\mathbf v = (${b.slice(1).join(', ')})$ で、$\\mathbf u\\cdot\\mathbf v = ${dot3(a.slice(1), b.slice(1))}$ です。`], [`$\\mathbf u\\times\\mathbf v = (${[a[2] * b[3] - a[3] * b[2], a[3] * b[1] - a[1] * b[3], a[1] * b[2] - a[2] * b[1]].join(', ')})$, so the product is $${qTeX(ab)}$.`, `$\\mathbf u\\times\\mathbf v = (${[a[2] * b[3] - a[3] * b[2], a[3] * b[1] - a[1] * b[3], a[1] * b[2] - a[2] * b[1]].join(', ')})$ なので、積は $${qTeX(ab)}$ です。`], ['The cross product term is what changes sign if the factors are swapped: that is the non-commutativity.', '因子を入れ替えると符号が変わるのは外積の項です。これが非可換性の正体です。']],
        };
      }
      const ax = r.pick(AX), th = r.pick([60, 90, 120, 180, 240, 300]);
      let v; do { v = [r.int(-2, 2), r.int(-2, 2), r.int(-2, 2)]; } while (dot3(v, ax.v) === 0);
      const q = axisAngle(ax.v, rad(th)), re = -Math.sin(rad(th / 2)) * dot3(ax.v, v);
      return {
        q: [`$q$ rotates by $${th}^\\circ$ about ${ax.name[0]}, and $v = ${vTeX(v)}$. What is the real part of the one-sided product $q\\,v$? Give three decimals.`, `$q$ は${ax.name[1]}のまわりに $${th}^\\circ$ 回転させ、$v = ${vTeX(v)}$ です。片側だけの積 $q\\,v$ の実部を小数第3位まで求めてください。`],
        a: { type: 'num', v: re, tol: 0.002 },
        hint: ['For $q = (c, s\\mathbf n)$ and pure $v$, the real part of $qv$ is $-s\\,\\mathbf n\\cdot v$.', '$q = (c, s\\mathbf n)$ と純粋な $v$ に対し、$qv$ の実部は $-s\\,\\mathbf n\\cdot v$ です。'],
        sol: [[`$q = ${qTeX(q)}$, so $s = \\sin ${th / 2}^\\circ = ${nice(Math.sin(rad(th / 2)))}$ and $\\mathbf n\\cdot v = ${dot3(ax.v, v)}$.`, `$q = ${qTeX(q)}$ なので $s = \\sin ${th / 2}^\\circ = ${nice(Math.sin(rad(th / 2)))}$、$\\mathbf n\\cdot v = ${dot3(ax.v, v)}$ です。`], [`Real part $= -${nice(Math.sin(rad(th / 2)))}\\cdot(${dot3(ax.v, v)}) = ${n(re, 4)}$.`, `実部 $= -${nice(Math.sin(rad(th / 2)))}\\cdot(${dot3(ax.v, v)}) = ${n(re, 4)}$ です。`], ['Not zero, so $qv$ is not a 3D vector at all. Multiplying by $q^*$ on the right cancels this real part; the panel of the parallel part shows it tipping out and back.', '0 ではないので、$qv$ はもはや三次元ベクトルではありません。右から $q^*$ を掛けるとこの実部が打ち消されます。平行成分のパネルで、それが傾いて戻る様子が見えます。']],
        set: { th, naz: ax.az, nel: ax.el, ...vset(v) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        let i1, i2, t1, t2, q;
        do { i1 = r.int(0, 2); i2 = (i1 + r.int(1, 2)) % 3; t1 = r.pick([90, 180, -90]); t2 = r.pick([90, 180, -90]); q = qmul(axisAngle(AX[i2].v, rad(t2)), axisAngle(AX[i1].v, rad(t1))); } while (Math.abs(Math.abs(q[0]) - 1) < 1e-9);
        if (q[0] < 0) q = q.map((x) => -x);
        const ang = 2 * deg(Math.acos(Math.min(1, q[0]))), s = Math.sqrt(Math.max(0, 1 - q[0] * q[0])), axis = q.slice(1).map((x) => x / s);
        const p = azel(axis), tn = (t) => `${t}^\\circ`;
        return {
          q: [`First rotate by $${tn(t1)}$ about ${AX[i1].name[0]}, then by $${tn(t2)}$ about ${AX[i2].name[0]}. The result is one rotation. Through what angle $\\theta \\in [0^\\circ, 180^\\circ]$?`, `まず${AX[i1].name[1]}のまわりに $${tn(t1)}$、次に${AX[i2].name[1]}のまわりに $${tn(t2)}$ 回転させます。結果は一つの回転です。その角度 $\\theta \\in [0^\\circ, 180^\\circ]$ を求めてください。`],
          a: { type: 'num', v: ang, tol: 0.3, unit: ['°', '°'] },
          hint: ['Multiply the quaternions, the second one on the left, and read $\\cos\\tfrac\\theta2$ from the real part.', '二つ目を左にして四元数を掛け、実部から $\\cos\\tfrac\\theta2$ を読み取ります。'],
          sol: [[`$q_1 = ${qTeX(axisAngle(AX[i1].v, rad(t1)))}$, $q_2 = ${qTeX(axisAngle(AX[i2].v, rad(t2)))}$, and $q_2 q_1 = ${qTeX(q)}$ (up to sign).`, `$q_1 = ${qTeX(axisAngle(AX[i1].v, rad(t1)))}$、$q_2 = ${qTeX(axisAngle(AX[i2].v, rad(t2)))}$ で、$q_2 q_1 = ${qTeX(q)}$（符号を除いて）です。`], [`$\\cos\\tfrac\\theta2 = ${nice(q[0])}$ gives $\\theta = ${n(ang, 2)}^\\circ$, about the axis $${vTeX(axis)}$.`, `$\\cos\\tfrac\\theta2 = ${nice(q[0])}$ から $\\theta = ${n(ang, 2)}^\\circ$ で、軸は $${vTeX(axis)}$ です。`], ['Turns about two different axes compose to a turn about a third, slanted axis: the quaternion product does this bookkeeping in one line.', '異なる軸のまわりの回転を合成すると、斜めの第三の軸のまわりの回転になります。四元数の積はこの計算を一行で済ませます。']],
          set: p ? { th: Math.round(ang), naz: p[0], nel: p[1] } : { th: Math.round(ang) },
        };
      }
      if (form === 1) {
        // a rotation matrix that permutes and signs the axes
        let M, tr;
        do {
          const perm = r.shuffle([0, 1, 2]), sg = [r.sign(), r.sign(), r.sign()];
          M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (perm[i] === j ? sg[i] : 0)));
          const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
          if (det < 0) M[2] = M[2].map((x) => -x);
          tr = M[0][0] + M[1][1] + M[2][2];
        } while (tr === 3);
        const th = deg(Math.acos((tr - 1) / 2)), w = Math.sqrt(1 + tr) / 2;
        const mt = `\\begin{pmatrix}${M.map((row) => row.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`;
        if (r.chance(0.5)) return {
          q: [`The rotation matrix $${mt}$ is a rotation by some angle $\\theta \\in [0^\\circ, 180^\\circ]$. Find $\\theta$.`, `回転行列 $${mt}$ はある角度 $\\theta \\in [0^\\circ, 180^\\circ]$ の回転です。$\\theta$ を求めてください。`],
          a: { type: 'num', v: th, tol: 0.3, unit: ['°', '°'] },
          hint: ['The trace of a rotation by $\\theta$ is $1 + 2\\cos\\theta$, in any basis.', '角度 $\\theta$ の回転のトレースは、どの基底でも $1 + 2\\cos\\theta$ です。'],
          sol: [[`The trace is $${tr}$, so $\\cos\\theta = (${tr} - 1)/2 = ${nice((tr - 1) / 2)}$.`, `トレースは $${tr}$ なので $\\cos\\theta = (${tr} - 1)/2 = ${nice((tr - 1) / 2)}$ です。`], [`$\\theta = ${n(th)}^\\circ$. In quaternion terms $|w| = \\tfrac12\\sqrt{1 + \\operatorname{tr}} = ${nice(w)}$, the same angle.`, `$\\theta = ${n(th)}^\\circ$ です。四元数でいえば $|w| = \\tfrac12\\sqrt{1 + \\operatorname{tr}} = ${nice(w)}$ で、同じ角度になります。`]],
        };
        return {
          q: [`Extract the real part $w \\ge 0$ of the unit quaternion of the rotation matrix $${mt}$.`, `回転行列 $${mt}$ を表す単位四元数の実部 $w \\ge 0$ を求めてください。`],
          a: { type: 'num', v: w, tol: 0.002, show: nice(w) },
          hint: ['The diagonal of the matrix sums to $4w^2 - 1$.', '行列の対角成分の和は $4w^2 - 1$ です。'],
          sol: [[`From the Euler-Rodrigues matrix, $\\operatorname{tr} R = 3 - 4(x^2 + y^2 + z^2) = 4w^2 - 1$.`, `オイラー・ロドリゲスの行列から $\\operatorname{tr} R = 3 - 4(x^2 + y^2 + z^2) = 4w^2 - 1$ です。`], [`Here $\\operatorname{tr} R = ${tr}$, so $w = \\tfrac12\\sqrt{${tr + 1}} = ${nice(w)}$${w < 1e-9 ? ': a half turn, where $w$ vanishes and the trace method cannot find the axis; the largest diagonal entry must be used instead (Shepperd\'s method)' : ''}.`, `ここでは $\\operatorname{tr} R = ${tr}$ なので $w = \\tfrac12\\sqrt{${tr + 1}} = ${nice(w)}$ です。${w < 1e-9 ? '半回転では $w$ が 0 になり、トレースからは軸が求まりません。対角成分の最大のものを使う必要があります（シェパードの方法）。' : ''}`], [`That is the angle $\\theta = 2\\arccos w = ${n(2 * deg(Math.acos(w)))}^\\circ$.`, `これは角度 $\\theta = 2\\arccos w = ${n(2 * deg(Math.acos(w)))}^\\circ$ にあたります。`]],
        };
      }
      const k = r.int(0, 2), ax = AX[k], vv = AX[(k + 1) % 3], w3 = AX[(k + 2) % 3], sub = r.int(0, 2);
      const lhs = sub === 0 ? `$${vv.t}$-component` : sub === 1 ? `$${w3.t}$-component` : 'real part';
      const ans = sub === 0 ? 'cos(2t)' : sub === 1 ? 'sin(2t)' : '0';
      if (sub === 2) {
        return {
          q: [`Let $q = \\cos t + \\sin t\\,${ax.t}$. Write the real part of the one-sided product $q\\,${ax.t}$ as a function of $t$.`, `$q = \\cos t + \\sin t\\,${ax.t}$ とします。片側だけの積 $q\\,${ax.t}$ の実部を $t$ の式で表してください。`],
          a: { type: 'expr', v: '-sin(t)', vars: ['t'], dom: { t: [0.2, 3] }, lhs: ['$\\operatorname{Re}(q\\,' + ax.t + ') =$', '$\\operatorname{Re}(q\\,' + ax.t + ') =$'] },
          hint: [`$${ax.t}^2 = -1$.`, `$${ax.t}^2 = -1$ です。`],
          sol: [[`$q\\,${ax.t} = \\cos t\\,${ax.t} + \\sin t\\,${ax.t}^2 = -\\sin t + \\cos t\\,${ax.t}$.`, `$q\\,${ax.t} = \\cos t\\,${ax.t} + \\sin t\\,${ax.t}^2 = -\\sin t + \\cos t\\,${ax.t}$ です。`], ['The vector along the axis is tipped into the real direction by the angle $t$; the right factor $q^*$ tips it back, so the axis is left fixed.', '軸方向のベクトルは角度 $t$ だけ実数方向へ傾きます。右の因子 $q^*$ がそれを戻すので、軸は固定されたままです。']],
        };
      }
      return {
        q: [`Let $q = \\cos t + \\sin t\\,${ax.t}$. Write the ${lhs} of $q\\,${vv.t}\\,q^*$ as a function of $t$.`, `$q = \\cos t + \\sin t\\,${ax.t}$ とします。$q\\,${vv.t}\\,q^*$ の${sub === 0 ? `$${vv.t}$ 成分` : `$${w3.t}$ 成分`}を $t$ の式で表してください。`],
        a: { type: 'expr', v: ans, vars: ['t'], dom: { t: [0.2, 3] }, lhs: [`$${sub === 0 ? vv.t : w3.t}\\text{-component} =$`, `$${sub === 0 ? vv.t : w3.t}\\text{ 成分} =$`] },
        hint: [`$${ax.t}${vv.t} = ${w3.t}$ and $${vv.t}${ax.t} = -${w3.t}$. Multiply out, or recall which angle $q$ rotates by.`, `$${ax.t}${vv.t} = ${w3.t}$、$${vv.t}${ax.t} = -${w3.t}$ です。展開するか、$q$ が何度回転させるかを思い出してください。`],
        sol: [[`$q\\,${vv.t} = \\cos t\\,${vv.t} + \\sin t\\,${w3.t}$, already turned by $t$.`, `$q\\,${vv.t} = \\cos t\\,${vv.t} + \\sin t\\,${w3.t}$ で、すでに $t$ 回っています。`], [`Multiplying by $q^* = \\cos t - \\sin t\\,${ax.t}$ on the right turns it by $t$ again: $q\\,${vv.t}\\,q^* = \\cos 2t\\,${vv.t} + \\sin 2t\\,${w3.t}$.`, `右から $q^* = \\cos t - \\sin t\\,${ax.t}$ を掛けるとさらに $t$ 回ります。$q\\,${vv.t}\\,q^* = \\cos 2t\\,${vv.t} + \\sin 2t\\,${w3.t}$ です。`], ['So $q = \\cos t + \\sin t\\,\\mathbf n$ rotates by $2t$: the angle in the quaternion is half the angle of the rotation.', 'つまり $q = \\cos t + \\sin t\\,\\mathbf n$ は $2t$ だけ回転させます。四元数の中の角度は回転角の半分です。']],
      };
    },
  ];

  /* ---------- 2. slerp ---------- */
  const slerpW = (phi, t) => [Math.sin((1 - t) * phi) / Math.sin(phi), Math.sin(t * phi) / Math.sin(phi)];
  Q.slerp = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.pick([[Math.sqrt(3) / 2, 60], [Math.SQRT1_2, 90], [0.5, 120], [0, 180], [Math.cos(rad(20)), 40], [Math.cos(rad(75)), 150]]);
        return {
          q: [`Two unit quaternions have dot product $q_A\\cdot q_B = ${nice(d[0])}$. Through what angle $\\Omega$ must the body turn to get from orientation $A$ to orientation $B$?`, `二つの単位四元数の内積が $q_A\\cdot q_B = ${nice(d[0])}$ です。姿勢 $A$ から姿勢 $B$ へ移るのに物体は何度 $\\Omega$ 回らなければなりませんか。`],
          a: { type: 'num', v: d[1], tol: 0.3, unit: ['°', '°'] },
          hint: ['The angle on the 3-sphere is half the rotation angle.', '3 次元球面上の角度は回転角の半分です。'],
          sol: [[`$\\cos\\varphi = ${nice(d[0])}$ gives $\\varphi = ${d[1] / 2}^\\circ$ on the 3-sphere.`, `$\\cos\\varphi = ${nice(d[0])}$ より、3 次元球面上で $\\varphi = ${d[1] / 2}^\\circ$ です。`], [`The rotation angle is twice that: $\\Omega = 2\\varphi = ${d[1]}^\\circ$, and slerp turns through it at a constant rate.`, `回転角はその 2 倍で $\\Omega = 2\\varphi = ${d[1]}^\\circ$ です。slerp はこれを一定の速さで回ります。`]],
          set: { om: d[1], path: 0 },
        };
      }
      if (form === 1) {
        const om = r.pick([30, 60, 90, 100, 120, 150, 170]);
        return {
          q: [`Orientations $A$ and $B$ differ by a rotation of $\\Omega = ${om}^\\circ$, and $q_A\\cdot q_B \\ge 0$. What is $q_A\\cdot q_B$? Give three decimals.`, `姿勢 $A$ と $B$ は $\\Omega = ${om}^\\circ$ の回転だけ異なり、$q_A\\cdot q_B \\ge 0$ です。$q_A\\cdot q_B$ を小数第3位まで求めてください。`],
          a: { type: 'num', v: Math.cos(rad(om / 2)), tol: 0.002 },
          hint: ['The rotation from $A$ to $B$ is $q_B q_A^*$, whose real part equals $q_A\\cdot q_B$.', '$A$ から $B$ への回転は $q_B q_A^*$ で、その実部が $q_A\\cdot q_B$ に等しくなります。'],
          sol: [[`$q_B q_A^*$ rotates by $\\Omega$, so its real part is $\\cos\\tfrac\\Omega2$; that real part is exactly $q_A\\cdot q_B$.`, `$q_B q_A^*$ は $\\Omega$ の回転なので実部は $\\cos\\tfrac\\Omega2$ で、それがちょうど $q_A\\cdot q_B$ です。`], [`$q_A\\cdot q_B = \\cos ${om / 2}^\\circ = ${n(Math.cos(rad(om / 2)), 4)}$.`, `$q_A\\cdot q_B = \\cos ${om / 2}^\\circ = ${n(Math.cos(rad(om / 2)), 4)}$ です。`]],
          set: { om, path: 0 },
        };
      }
      const om = r.pick([40, 80, 120, 160]);
      return {
        q: [`An animation system finds $q_A\\cdot q_B = ${n(-Math.cos(rad(om / 2)), 3)} < 0$ for two keyframes. What should it do before interpolating?`, `アニメーションのシステムが二つのキーフレームで $q_A\\cdot q_B = ${n(-Math.cos(rad(om / 2)), 3)} < 0$ を得ました。補間の前に何をすべきですか。`],
        a: { type: 'choice', opts: [['Replace $q_B$ by $-q_B$', '$q_B$ を $-q_B$ に置き換える'], ['Replace $q_B$ by its conjugate $q_B^*$', '$q_B$ を共役 $q_B^*$ に置き換える'], ['Negate both $q_A$ and $q_B$', '$q_A$ と $q_B$ の両方の符号を反転する'], ['Nothing: the dot product does not affect the motion', '何もしない（内積は動きに影響しない）']], v: 0 },
        hint: ['$q$ and $-q$ are the same orientation. Which one is closer to $q_A$ on the 3-sphere?', '$q$ と $-q$ は同じ姿勢です。3 次元球面上で $q_A$ に近いのはどちらでしょうか。'],
        sol: [['$-q_B$ is the same orientation as $q_B$, and $q_A\\cdot(-q_B) > 0$, so the arc to it is the short one.', '$-q_B$ は $q_B$ と同じ姿勢で、$q_A\\cdot(-q_B) > 0$ なので、そこへの弧が短い方です。'], [`Left alone, the interpolation turns through $360^\\circ - ${om}^\\circ = ${360 - om}^\\circ$ instead of $${om}^\\circ$. The conjugate is a different (inverse) rotation, and negating both changes nothing.`, `そのままでは $${om}^\\circ$ ではなく $360^\\circ - ${om}^\\circ = ${360 - om}^\\circ$ 回ってしまいます。共役は別の（逆の）回転で、両方を反転しても何も変わりません。`]],
        set: { om, path: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const om = r.pick([60, 90, 120, 180]), t = r.pick([0.25, 0.5, 0.75, 1 / 3]), ax = r.pick(AX);
        const w = Math.cos(rad(om * t / 2)), s = Math.sin(rad(om * t / 2));
        return {
          q: [`Slerp from $q_A = 1$ to the rotation by $${om}^\\circ$ about ${ax.name[0]}. At $t = ${t === 1 / 3 ? '\\tfrac13' : n(t)}$, the result is $w + s\\,${ax.t}$. Find $w$ and $s$.`, `$q_A = 1$ から${ax.name[1]}のまわりの $${om}^\\circ$ 回転へ slerp します。$t = ${t === 1 / 3 ? '\\tfrac13' : n(t)}$ での結果を $w + s\\,${ax.t}$ とするとき、$w$ と $s$ を求めてください。`],
          a: { type: 'tuple', v: [w, s], labels: ['$w$', '$s$'], tol: 0.002 },
          hint: ['Slerp from 1 moves along the great circle $\\cos\\alpha + \\sin\\alpha\\,\\mathbf n$ at a constant rate.', '1 からの slerp は大円 $\\cos\\alpha + \\sin\\alpha\\,\\mathbf n$ に沿って一定の速さで進みます。'],
          sol: [[`$q_B = \\cos ${om / 2}^\\circ + \\sin ${om / 2}^\\circ\\,${ax.t}$, so $\\varphi = ${om / 2}^\\circ$ and slerp gives $\\cos(t\\varphi) + \\sin(t\\varphi)\\,${ax.t}$.`, `$q_B = \\cos ${om / 2}^\\circ + \\sin ${om / 2}^\\circ\\,${ax.t}$ なので $\\varphi = ${om / 2}^\\circ$ で、slerp は $\\cos(t\\varphi) + \\sin(t\\varphi)\\,${ax.t}$ を与えます。`], [`$t\\varphi = ${n(om * t / 2, 3)}^\\circ$: $w = ${n(w, 4)}$, $s = ${n(s, 4)}$.`, `$t\\varphi = ${n(om * t / 2, 3)}^\\circ$ より $w = ${n(w, 4)}$、$s = ${n(s, 4)}$ です。`], [`The body has turned through $t\\Omega = ${n(om * t, 3)}^\\circ$: the fraction $t$ of the whole turn, exactly.`, `物体は $t\\Omega = ${n(om * t, 3)}^\\circ$ 回っています。全体の回転のちょうど $t$ の割合です。`]],
          set: { om, path: 0 },
        };
      }
      if (form === 1) {
        const om = r.pick([60, 90, 120, 150, 180]), t = r.pick([0.2, 0.25, 0.3, 0.4, 0.6, 0.75]), phi = rad(om / 2);
        const [a, b] = slerpW(phi, t);
        return {
          q: [`$A$ and $B$ are $\\Omega = ${om}^\\circ$ apart. Slerp writes $q(t) = a\\,q_A + b\\,q_B$. Find the weights $a$ and $b$ at $t = ${n(t)}$.`, `$A$ と $B$ は $\\Omega = ${om}^\\circ$ 離れています。slerp は $q(t) = a\\,q_A + b\\,q_B$ と書けます。$t = ${n(t)}$ での重み $a$ と $b$ を求めてください。`],
          a: { type: 'tuple', v: [a, b], labels: ['$a$', '$b$'], tol: 0.002 },
          hint: ['The weights are $\\sin((1-t)\\varphi)/\\sin\\varphi$ and $\\sin(t\\varphi)/\\sin\\varphi$, with $\\varphi = \\Omega/2$.', '重みは $\\sin((1-t)\\varphi)/\\sin\\varphi$ と $\\sin(t\\varphi)/\\sin\\varphi$ で、$\\varphi = \\Omega/2$ です。'],
          sol: [[`$\\varphi = ${om / 2}^\\circ$, $\\sin\\varphi = ${n(Math.sin(phi), 4)}$.`, `$\\varphi = ${om / 2}^\\circ$、$\\sin\\varphi = ${n(Math.sin(phi), 4)}$ です。`], [`$a = \\sin ${n((1 - t) * om / 2, 3)}^\\circ / ${n(Math.sin(phi), 4)} = ${n(a, 4)}$ and $b = \\sin ${n(t * om / 2, 3)}^\\circ / ${n(Math.sin(phi), 4)} = ${n(b, 4)}$.`, `$a = \\sin ${n((1 - t) * om / 2, 3)}^\\circ / ${n(Math.sin(phi), 4)} = ${n(a, 4)}$、$b = \\sin ${n(t * om / 2, 3)}^\\circ / ${n(Math.sin(phi), 4)} = ${n(b, 4)}$ です。`], [`$a + b = ${n(a + b, 4)} > 1$: the plain average $(1-t)q_A + tq_B$ would cut the chord inside the sphere, and slerp stays on it.`, `$a + b = ${n(a + b, 4)} > 1$ です。単なる平均 $(1-t)q_A + tq_B$ は球の内側の弦を通りますが、slerp は球面上にとどまります。`]],
          set: { om, path: 0 },
        };
      }
      const om = r.pick([60, 90, 120, 150, 170, 180]), phi = rad(om / 2), ratio = 2 * Math.tan(phi / 2) / phi;
      return {
        q: [`Normalized lerp between orientations $\\Omega = ${om}^\\circ$ apart (short way). At $t = \\tfrac12$, how many times faster than its average does it turn?`, `$\\Omega = ${om}^\\circ$ 離れた姿勢の間の正規化線形補間（近い方）で、$t = \\tfrac12$ では平均の何倍の速さで回りますか。`],
        a: { type: 'num', v: ratio, tol: 0.003 },
        hint: ['On the 3-sphere, nlerp at the midpoint moves at $2\\tan(\\varphi/2)$ against an average of $\\varphi$.', '3 次元球面上で、中点での nlerp の速さは $2\\tan(\\varphi/2)$、平均は $\\varphi$ です。'],
        sol: [[`$\\varphi = \\Omega/2 = ${om / 2}^\\circ = ${n(phi, 4)}$ rad.`, `$\\varphi = \\Omega/2 = ${om / 2}^\\circ = ${n(phi, 4)}$ rad です。`], [`The chord point $(q_A + q_B)/2$ is closest to the center, so the projection sweeps fastest there: $2\\tan(\\varphi/2)/\\varphi = 2\\tan ${n(om / 4, 3)}^\\circ / ${n(phi, 4)} = ${n(ratio, 4)}$.`, `弦上の点 $(q_A + q_B)/2$ は中心に最も近いので、そこで射影が最も速く動きます。$2\\tan(\\varphi/2)/\\varphi = 2\\tan ${n(om / 4, 3)}^\\circ / ${n(phi, 4)} = ${n(ratio, 4)}$ です。`], [`About ${n((ratio - 1) * 100, 2)}% above average: small for small angles, which is why games often use nlerp for nearby keyframes.`, `平均より約 ${n((ratio - 1) * 100, 2)}% 速いだけです。角度が小さければ差も小さいので、近いキーフレームにはよく nlerp が使われます。`]],
        set: { om, path: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const om = r.pick([40, 60, 90, 100, 120, 140]), phi = rad(180 - om / 2), ratio = 2 * Math.tan(phi / 2) / phi;
        return {
          q: [`Keyframes $\\Omega = ${om}^\\circ$ apart, but $q_B$ was stored with the wrong sign, so $q_A\\cdot q_B < 0$. Without fixing it, how far does slerp turn the body, and how many times its average speed does nlerp reach at $t = \\tfrac12$?`, `キーフレームは $\\Omega = ${om}^\\circ$ 離れていますが、$q_B$ が逆の符号で保存されていたため $q_A\\cdot q_B < 0$ です。修正しないとき、slerp で物体は何度回り、nlerp は $t = \\tfrac12$ で平均の何倍の速さになりますか。`],
          a: { type: 'tuple', v: [360 - om, ratio], labels: [['angle (°)', '角度（°）'], ['speed ratio', '速さの比']], tol: 0.02 },
          hint: ['On the 3-sphere the two points are now $\\varphi = 180^\\circ - \\Omega/2$ apart.', '3 次元球面上で二点は $\\varphi = 180^\\circ - \\Omega/2$ 離れています。'],
          sol: [[`$\\varphi = 180^\\circ - ${om / 2}^\\circ = ${180 - om / 2}^\\circ$, so the body turns $2\\varphi = ${360 - om}^\\circ$, the long way round.`, `$\\varphi = 180^\\circ - ${om / 2}^\\circ = ${180 - om / 2}^\\circ$ なので、物体は遠回りに $2\\varphi = ${360 - om}^\\circ$ 回ります。`], [`nlerp at the midpoint: $2\\tan(\\varphi/2)/\\varphi = 2\\tan ${n(90 - om / 4, 3)}^\\circ / ${n(phi, 4)} = ${n(ratio, 3)}$.`, `中点での nlerp：$2\\tan(\\varphi/2)/\\varphi = 2\\tan ${n(90 - om / 4, 3)}^\\circ / ${n(phi, 4)} = ${n(ratio, 3)}$ です。`], om <= 90 ? ['The chord nearly passes through the origin, so the normalized point whips round: the visible jerk in the middle of a badly signed animation.', '弦がほぼ原点を通るので、正規化した点が急に回り込みます。符号を誤ったアニメーションの中央で見えるガクッとした動きはこれです。'] : ['The long chord passes much closer to the origin than the short one, so the normalized point speeds up in the middle; for small $\\Omega$ the effect becomes a violent jerk.', '長い弦は短い弦よりずっと原点の近くを通るので、正規化した点は中央で速くなります。$\\Omega$ が小さいと、これが激しいガクッとした動きになります。']],
          set: { om, path: 1 },
        };
      }
      if (form === 1) {
        const om = r.pick([60, 90, 120, 180]), phi = om / 2, s = Math.sin(rad(phi));
        const k = 180 / phi;  // phi = pi / k
        const sTeX = nice(s);
        return {
          q: [`For keyframes $\\Omega = ${om}^\\circ$ apart, write the slerp weight $b(t)$ on $q_B$ as a function of $t$.`, `$\\Omega = ${om}^\\circ$ 離れたキーフレームについて、$q_B$ にかかる slerp の重み $b(t)$ を $t$ の式で表してください。`],
          a: { type: 'expr', v: `sin(pi*t/${k})/${n(s, 12)}`, vars: ['t'], dom: { t: [0.05, 0.95] }, lhs: ['$b(t) =$', '$b(t) =$'] },
          hint: ['$b(t) = \\sin(t\\varphi)/\\sin\\varphi$ with $\\varphi$ half the rotation angle, in radians.', '$b(t) = \\sin(t\\varphi)/\\sin\\varphi$ で、$\\varphi$ は回転角の半分（ラジアン）です。'],
          sol: [[`$\\varphi = ${phi}^\\circ = \\pi/${k}$ and $\\sin\\varphi = ${sTeX}$.`, `$\\varphi = ${phi}^\\circ = \\pi/${k}$、$\\sin\\varphi = ${sTeX}$ です。`], [`$b(t) = \\dfrac{\\sin(\\pi t/${k})}{${sTeX}}$, which rises from 0 to 1 but not in a straight line.`, `$b(t) = \\dfrac{\\sin(\\pi t/${k})}{${sTeX}}$ で、0 から 1 へ増えますが直線的ではありません。`], ['That bend is exactly what keeps $|q(t)| = 1$ and the angular speed constant.', 'この曲がり具合こそが $|q(t)| = 1$ と角速度一定を保つものです。']],
          set: { om, path: 0 },
        };
      }
      const om = r.pick([60, 90, 120, 180]), t = r.pick([0.25, 0.5, 0.75]);
      // slerp from a rotation about z by alpha to the rotation about z by alpha + om
      const a0 = r.pick([0, 30, 45, 90, -60]), ang = a0 + t * om;
      return {
        q: [`$q_A$ rotates by $${a0}^\\circ$ about the $z$ axis and $q_B$ by $${a0 + om}^\\circ$ about the same axis, with $q_A\\cdot q_B \\ge 0$. What rotation angle about $z$ does $\\operatorname{slerp}(q_A, q_B; ${n(t)})$ represent?`, `$q_A$ は $z$ 軸のまわりの $${a0}^\\circ$ 回転、$q_B$ は同じ軸のまわりの $${a0 + om}^\\circ$ 回転で、$q_A\\cdot q_B \\ge 0$ です。$\\operatorname{slerp}(q_A, q_B; ${n(t)})$ は $z$ 軸のまわりの何度の回転を表しますか。`],
        a: { type: 'num', v: ang, tol: 0.3, unit: ['°', '°'] },
        hint: ['Both lie on the great circle $\\cos\\alpha + \\sin\\alpha\\,\\mathbf k$; slerp moves along it at a constant rate.', 'どちらも大円 $\\cos\\alpha + \\sin\\alpha\\,\\mathbf k$ 上にあり、slerp はそれに沿って一定の速さで動きます。'],
        sol: [[`$q_A = \\cos ${n(a0 / 2)}^\\circ + \\sin ${n(a0 / 2)}^\\circ\\,\\mathbf k$ and $q_B = \\cos ${n((a0 + om) / 2)}^\\circ + \\sin ${n((a0 + om) / 2)}^\\circ\\,\\mathbf k$: they are $\\varphi = ${om / 2}^\\circ$ apart along that circle.`, `$q_A = \\cos ${n(a0 / 2)}^\\circ + \\sin ${n(a0 / 2)}^\\circ\\,\\mathbf k$、$q_B = \\cos ${n((a0 + om) / 2)}^\\circ + \\sin ${n((a0 + om) / 2)}^\\circ\\,\\mathbf k$ で、この円に沿って $\\varphi = ${om / 2}^\\circ$ 離れています。`], [`At $t = ${n(t)}$ the half angle is $${n(a0 / 2)}^\\circ + ${n(t)}\\cdot ${om / 2}^\\circ = ${n(ang / 2)}^\\circ$, so the rotation angle is $${n(ang)}^\\circ$.`, `$t = ${n(t)}$ での半角は $${n(a0 / 2)}^\\circ + ${n(t)}\\cdot ${om / 2}^\\circ = ${n(ang / 2)}^\\circ$ なので、回転角は $${n(ang)}^\\circ$ です。`], ['For rotations about one axis slerp is just linear interpolation of the angle; its power is that it does the same thing for any pair of orientations.', '同じ軸のまわりの回転なら slerp は角度の線形補間にすぎません。その強みは、どんな二つの姿勢に対しても同じことをする点にあります。']],
      };
    },
  ];

  /* ---------- 3. gimbal lock ---------- */
  const pc = (c) => (c < 0 ? `(${c})` : String(c));
  const wrap180 = (a) => { a = ((a + 180) % 360 + 360) % 360 - 180; return a === -180 ? 180 : a; };
  Q['gimbal-lock'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([0, 30, 45, 60, 75, 85, 89, -30, -60, -80]);
        return {
          q: [`At pitch $\\theta = ${p}^\\circ$, what is $|\\det J| = \\cos\\theta$ for the map from Euler rates to angular velocity? Give three decimals.`, `ピッチ $\\theta = ${p}^\\circ$ で、オイラー角速度から角速度への写像の $|\\det J| = \\cos\\theta$ はいくつですか（小数第3位まで）。`],
          a: { type: 'num', v: Math.cos(rad(p)), tol: 0.002 },
          hint: ['Only the pitch matters; yaw and roll do not appear in $\\det J$.', '効くのはピッチだけで、ヨーとロールは $\\det J$ に現れません。'],
          sol: [[`$|\\det J| = \\cos ${p}^\\circ = ${n(Math.cos(rad(p)), 4)}$.`, `$|\\det J| = \\cos ${p}^\\circ = ${n(Math.cos(rad(p)), 4)}$ です。`], [Math.abs(p) > 80 ? 'Close to zero: the three gimbal axes nearly lie in one plane, and some turns need huge Euler rates.' : 'Far from zero: the three gimbal axes are still well spread and every turn is easy to make.', Math.abs(p) > 80 ? '0 に近いので、三つのジンバルの軸がほぼ一つの平面に入り、ある向きの回転には巨大なオイラー角速度が必要です。' : '0 から遠いので、三つのジンバルの軸はまだ十分に広がっていて、どの回転も容易です。']],
          set: { pitch: p },
        };
      }
      if (form === 1) {
        const p = r.pick([0, 20, 40, 55, 70, 80, -25, -50, -75]);
        return {
          q: [`With pitch $\\theta = ${p}^\\circ$, what angle separates the yaw axis from the roll axis?`, `ピッチ $\\theta = ${p}^\\circ$ のとき、ヨー軸とロール軸のなす角は何度ですか。`],
          a: { type: 'num', v: 90 - Math.abs(p), tol: 0.3, unit: ['°', '°'] },
          hint: ['The roll axis is the body\'s nose direction; pitch tips it towards the vertical yaw axis.', 'ロール軸は機首の向きで、ピッチはそれを鉛直なヨー軸へ傾けます。'],
          sol: [[`The roll axis is $(\\cos\\psi\\cos\\theta, \\sin\\psi\\cos\\theta, -\\sin\\theta)$; its dot product with $\\hat z$ is $-\\sin\\theta$.`, `ロール軸は $(\\cos\\psi\\cos\\theta, \\sin\\psi\\cos\\theta, -\\sin\\theta)$ で、$\\hat z$ との内積は $-\\sin\\theta$ です。`], [`The angle between the lines is $\\arccos|\\sin\\theta| = 90^\\circ - |\\theta| = ${90 - Math.abs(p)}^\\circ$. It reaches zero at $|\\theta| = 90^\\circ$: gimbal lock.`, `二直線のなす角は $\\arccos|\\sin\\theta| = 90^\\circ - |\\theta| = ${90 - Math.abs(p)}^\\circ$ です。$|\\theta| = 90^\\circ$ で 0 になり、これがジンバルロックです。`]],
          set: { pitch: p },
        };
      }
      return {
        q: ['With yaw-pitch-roll Euler angles (yaw about $z$, pitch about the carried $y$ axis, roll about the body $x$ axis), at which angles do the gimbals lock?', 'ヨー・ピッチ・ロールのオイラー角（$z$ まわりのヨー、運ばれた $y$ 軸まわりのピッチ、機体の $x$ 軸まわりのロール）で、ジンバルがロックするのはどの角度ですか。'],
        a: { type: 'choice', opts: [['Pitch $= \\pm 90^\\circ$, whatever the yaw and roll', 'ピッチ $= \\pm 90^\\circ$（ヨーとロールによらない）'], ['Pitch $= 0^\\circ$', 'ピッチ $= 0^\\circ$'], ['Yaw $= \\pm 180^\\circ$', 'ヨー $= \\pm 180^\\circ$'], ['Roll $= \\pm 90^\\circ$', 'ロール $= \\pm 90^\\circ$']], v: 0 },
        hint: ['Lock means two of the three rotation axes line up. Which angle moves the roll axis towards the yaw axis?', 'ロックとは三つの回転軸のうち二つが揃うことです。どの角度がロール軸をヨー軸に近づけるでしょうか。'],
        sol: [['The roll axis is the nose; pitching the nose straight up or down puts it along the yaw axis $z$.', 'ロール軸は機首です。機首を真上か真下に向けると、それがヨー軸 $z$ に重なります。'], ['Then $|\\det J| = \\cos\\theta = 0$: yaw and roll turn about the same line and one direction of turning is lost. The middle angle is always the one that locks.', 'このとき $|\\det J| = \\cos\\theta = 0$ で、ヨーとロールが同じ直線のまわりに回り、回転の一方向が失われます。ロックを起こすのは常に真ん中の角度です。']],
        set: { pitch: r.pick([90, -90]) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([30, 45, 60, 70, 80, 85, -40, -65]), sm = Math.sqrt(1 - Math.abs(Math.sin(rad(p))));
        return {
          q: [`At pitch $\\theta = ${p}^\\circ$, the smallest singular value of $J$ is $\\sigma_{\\min} = \\sqrt{1 - |\\sin\\theta|}$. To turn the aircraft at $1$ rad/s in the worst direction, how large must the Euler rate vector be, in rad/s?`, `ピッチ $\\theta = ${p}^\\circ$ で、$J$ の最小特異値は $\\sigma_{\\min} = \\sqrt{1 - |\\sin\\theta|}$ です。最悪の方向に機体を $1$ rad/s で回すには、オイラー角速度ベクトルの大きさはいくら必要ですか（rad/s）。`],
          a: { type: 'num', v: 1 / sm, tol: 0.005, unit: ['rad/s', 'rad/s'] },
          hint: ['Inverting $J$ stretches the worst direction by $1/\\sigma_{\\min}$.', '$J$ の逆写像は最悪の方向を $1/\\sigma_{\\min}$ 倍に引き伸ばします。'],
          sol: [[`$\\sigma_{\\min} = \\sqrt{1 - \\sin ${Math.abs(p)}^\\circ} = \\sqrt{${n(1 - Math.abs(Math.sin(rad(p))), 4)}} = ${n(sm, 4)}$.`, `$\\sigma_{\\min} = \\sqrt{1 - \\sin ${Math.abs(p)}^\\circ} = \\sqrt{${n(1 - Math.abs(Math.sin(rad(p))), 4)}} = ${n(sm, 4)}$ です。`], [`Euler rates of size $1/\\sigma_{\\min} = ${n(1 / sm, 3)}$ rad/s are needed. ${Math.abs(p) >= 80 ? 'Already several times the turning rate itself, and it diverges at $90^\\circ$.' : 'Still moderate; it diverges only as the pitch approaches $90^\\circ$.'}`, `大きさ $1/\\sigma_{\\min} = ${n(1 / sm, 3)}$ rad/s のオイラー角速度が必要です。${Math.abs(p) >= 80 ? 'すでに回転の速さそのものの数倍で、$90^\\circ$ で発散します。' : 'まだ穏やかですが、ピッチが $90^\\circ$ に近づくと発散します。'}`]],
          set: { pitch: p },
        };
      }
      if (form === 1) {
        const p = r.pick([0, 30, 45, 60, 90]), rates = [r.int(-2, 2), r.int(-2, 2), r.nz(-2, 2)];
        const x2 = [Math.cos(rad(p)), 0, -Math.sin(rad(p))];
        const w = [rates[2] * x2[0], rates[1], rates[0] + rates[2] * x2[2]];
        return {
          q: [`Yaw $\\psi = 0^\\circ$, pitch $\\theta = ${p}^\\circ$. The Euler angles change at $(\\dot\\psi, \\dot\\theta, \\dot\\varphi) = (${rates.join(', ')})$ rad/s. Find the angular velocity $\\omega$ in world coordinates.`, `ヨー $\\psi = 0^\\circ$、ピッチ $\\theta = ${p}^\\circ$ です。オイラー角が $(\\dot\\psi, \\dot\\theta, \\dot\\varphi) = (${rates.join(', ')})$ rad/s で変化するとき、世界座標での角速度 $\\omega$ を求めてください。`],
          a: { type: 'tuple', v: w, labels: ['$\\omega_x$', '$\\omega_y$', '$\\omega_z$'], tol: 0.005 },
          hint: ['$\\omega = \\dot\\psi\\,\\hat z + \\dot\\theta\\,(\\text{pitch axis}) + \\dot\\varphi\\,(\\text{roll axis})$, each axis where its gimbal holds it now.', '$\\omega = \\dot\\psi\\,\\hat z + \\dot\\theta\\,(\\text{ピッチ軸}) + \\dot\\varphi\\,(\\text{ロール軸})$ で、各軸は今ジンバルが保持している向きです。'],
          sol: [[`With $\\psi = 0$: yaw axis $(0, 0, 1)$, pitch axis $(0, 1, 0)$, roll axis $(\\cos\\theta, 0, -\\sin\\theta) = (${n(x2[0], 4)}, 0, ${n(x2[2], 4)})$.`, `$\\psi = 0$ ではヨー軸 $(0, 0, 1)$、ピッチ軸 $(0, 1, 0)$、ロール軸 $(\\cos\\theta, 0, -\\sin\\theta) = (${n(x2[0], 4)}, 0, ${n(x2[2], 4)})$ です。`], [`$\\omega = ${pc(rates[0])}(0, 0, 1) + ${pc(rates[1])}(0, 1, 0) + ${pc(rates[2])}(${n(x2[0], 4)}, 0, ${n(x2[2], 4)}) = (${n(w[0], 4)}, ${n(w[1], 4)}, ${n(w[2], 4)})$.`, `$\\omega = ${pc(rates[0])}(0, 0, 1) + ${pc(rates[1])}(0, 1, 0) + ${pc(rates[2])}(${n(x2[0], 4)}, 0, ${n(x2[2], 4)}) = (${n(w[0], 4)}, ${n(w[1], 4)}, ${n(w[2], 4)})$ です。`], [p === 90 ? 'At $90^\\circ$ the roll axis is $-\\hat z$: yaw and roll rates only ever add up along $z$, and no rate makes $\\omega_x \\ne 0$.' : 'The columns of $J$ are these three axes; while they are independent every $\\omega$ can be produced.', p === 90 ? '$90^\\circ$ ではロール軸は $-\\hat z$ で、ヨーとロールの角速度は $z$ 方向にしか足し合わされず、どんな角速度でも $\\omega_x \\ne 0$ にできません。' : '$J$ の列はこの三つの軸です。それらが独立である限り、どんな $\\omega$ も作れます。']],
          set: { yaw: 0, pitch: p },
        };
      }
      const ang = [r.pick([90, -90, 180]), r.pick([90, 0, -90]), r.pick([90, -90, 180])];
      const qz = axisAngle([0, 0, 1], rad(ang[0])), qy = axisAngle([0, 1, 0], rad(ang[1])), qx = axisAngle([1, 0, 0], rad(ang[2]));
      let q = qmul(qmul(qz, qy), qx); if (q[0] < -1e-9 || (Math.abs(q[0]) < 1e-9 && q.find((x) => Math.abs(x) > 1e-9) < 0)) q = q.map((x) => -x);
      q = q.map(clean);
      return {
        q: [`Compute the quaternion $q = q_z(\\psi)\\,q_y(\\theta)\\,q_x(\\varphi)$ for yaw $\\psi = ${ang[0]}^\\circ$, pitch $\\theta = ${ang[1]}^\\circ$, roll $\\varphi = ${ang[2]}^\\circ$. Give $(w, x, y, z)$, choosing the sign that makes the first non-zero component positive.`, `ヨー $\\psi = ${ang[0]}^\\circ$、ピッチ $\\theta = ${ang[1]}^\\circ$、ロール $\\varphi = ${ang[2]}^\\circ$ に対する四元数 $q = q_z(\\psi)\\,q_y(\\theta)\\,q_x(\\varphi)$ を求め、$(w, x, y, z)$ で答えてください。符号は最初の 0 でない成分が正になるように選びます。`],
        a: { type: 'tuple', v: q, labels: ['$w$', '$x$', '$y$', '$z$'], tol: 0.003 },
        hint: ['Each factor is $\\cos\\tfrac\\alpha2 + \\sin\\tfrac\\alpha2\\,(\\text{axis})$; multiply them in the order written.', '各因子は $\\cos\\tfrac\\alpha2 + \\sin\\tfrac\\alpha2\\,(\\text{軸})$ です。書かれた順に掛けます。'],
        sol: [[`$q_z = ${qTeX(qz)}$, $q_y = ${qTeX(qy)}$, $q_x = ${qTeX(qx)}$.`, `$q_z = ${qTeX(qz)}$、$q_y = ${qTeX(qy)}$、$q_x = ${qTeX(qx)}$ です。`], [`Multiplying, $q = ${qTeX(q)}$ (up to the overall sign).`, `掛け合わせると $q = ${qTeX(q)}$（全体の符号を除いて）です。`], ['Unlike the Euler angles, these four numbers depend smoothly on the orientation everywhere, including at a pitch of $90^\\circ$.', 'オイラー角と違い、この四つの数はピッチ $90^\\circ$ を含めて至るところで姿勢になめらかに依存します。']],
        set: { yaw: ang[0], pitch: ang[1], roll: ang[2] },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.pick([90, -90]), y0 = r.step(-150, 150, 10), f0 = r.step(-150, 150, 10);
        let y1; do { y1 = r.step(-150, 150, 10); } while (y1 === y0);
        const f1 = wrap180(p > 0 ? f0 + (y1 - y0) : f0 - (y1 - y0));
        return {
          q: [`An aircraft sits at yaw $${y0}^\\circ$, pitch $${p}^\\circ$, roll $${f0}^\\circ$. The same orientation can be written with yaw $${y1}^\\circ$ and pitch $${p}^\\circ$. Which roll, in $(-180^\\circ, 180^\\circ]$?`, `機体がヨー $${y0}^\\circ$、ピッチ $${p}^\\circ$、ロール $${f0}^\\circ$ の姿勢にあります。同じ姿勢をヨー $${y1}^\\circ$、ピッチ $${p}^\\circ$ でも表せます。ロールはいくつですか（$(-180^\\circ, 180^\\circ]$ の範囲で）。`],
          a: { type: 'num', v: f1, tol: 0.5, unit: ['°', '°'] },
          hint: [`At pitch $${p}^\\circ$ the roll axis lies along the yaw axis. Which combination of $\\psi$ and $\\varphi$ is all that matters?`, `ピッチ $${p}^\\circ$ ではロール軸がヨー軸に沿います。$\\psi$ と $\\varphi$ のどんな組み合わせだけが効くでしょうか。`],
          sol: [[`$R_y(${p}^\\circ)$ carries $\\hat x$ to $${p > 0 ? '-' : ''}\\hat z$, so $R_y(${p}^\\circ)R_x(\\varphi) = R_z(${p > 0 ? '-' : ''}\\varphi)R_y(${p}^\\circ)$ and $R = R_z(\\psi ${p > 0 ? '-' : '+'} \\varphi)R_y(${p}^\\circ)$.`, `$R_y(${p}^\\circ)$ は $\\hat x$ を $${p > 0 ? '-' : ''}\\hat z$ に移すので、$R_y(${p}^\\circ)R_x(\\varphi) = R_z(${p > 0 ? '-' : ''}\\varphi)R_y(${p}^\\circ)$、よって $R = R_z(\\psi ${p > 0 ? '-' : '+'} \\varphi)R_y(${p}^\\circ)$ です。`], [`Keep $\\psi ${p > 0 ? '-' : '+'} \\varphi = ${y0 + (p > 0 ? -f0 : f0)}^\\circ$: with $\\psi = ${y1}^\\circ$, $\\varphi = ${f1}^\\circ$ (mod $360^\\circ$).`, `$\\psi ${p > 0 ? '-' : '+'} \\varphi = ${y0 + (p > 0 ? -f0 : f0)}^\\circ$ を保てばよいので、$\\psi = ${y1}^\\circ$ なら $\\varphi = ${f1}^\\circ$（$360^\\circ$ を法として）です。`], ['A whole line of Euler angles gives one orientation: that lost uniqueness is the lost dimension, seen from the other side.', 'オイラー角の一本の直線全体が一つの姿勢を与えます。一意性が失われることは、失われた次元を反対側から見たものです。']],
          set: { yaw: y0, pitch: p, roll: f0 },
        };
      }
      if (form === 1) {
        const s = r.pick([0.1, 0.2, 0.3, 0.5, 0.6, 0.8]), p = deg(Math.asin(1 - s * s));
        return {
          q: [`A flight controller can only command Euler rates up to ${n(1 / s, 3)} times the turning rate it needs. Up to what pitch $|\\theta|$ (degrees) can it still turn the aircraft in every direction?`, `ある飛行制御装置は、必要な回転速度の ${n(1 / s, 3)} 倍までのオイラー角速度しか出せません。機体をどの方向にも回せるのは、ピッチ $|\\theta|$ が何度までですか。`],
          a: { type: 'num', v: p, tol: 0.1, unit: ['°', '°'] },
          hint: ['The worst case needs $1/\\sigma_{\\min}$ times the turning rate, with $\\sigma_{\\min} = \\sqrt{1 - |\\sin\\theta|}$.', '最悪の場合は回転速度の $1/\\sigma_{\\min}$ 倍が必要で、$\\sigma_{\\min} = \\sqrt{1 - |\\sin\\theta|}$ です。'],
          sol: [[`Require $1/\\sigma_{\\min} \\le ${n(1 / s, 3)}$, i.e. $\\sigma_{\\min} \\ge ${n(s)}$, so $1 - |\\sin\\theta| \\ge ${n(s * s)}$.`, `$1/\\sigma_{\\min} \\le ${n(1 / s, 3)}$、すなわち $\\sigma_{\\min} \\ge ${n(s)}$ が必要なので、$1 - |\\sin\\theta| \\ge ${n(s * s)}$ です。`], [`$|\\sin\\theta| \\le ${n(1 - s * s)}$ gives $|\\theta| \\le ${n(p, 2)}^\\circ$.`, `$|\\sin\\theta| \\le ${n(1 - s * s)}$ より $|\\theta| \\le ${n(p, 2)}^\\circ$ です。`], ['Because $\\sigma_{\\min}$ falls like a square root near $90^\\circ$, even a generous rate limit leaves a cone of forbidden attitudes around straight up and down.', '$\\sigma_{\\min}$ は $90^\\circ$ の近くで平方根のように落ちるので、余裕のある上限でも真上と真下のまわりに禁じられた姿勢の円錐が残ります。']],
          set: { pitch: Math.round(p) },
        };
      }
      const yaw = r.pick([0, 90, 180, -90, 45]), p = r.pick([90, -90]);
      const dirs = { 0: ['the world $x$ axis', '世界の $x$ 軸'], 90: ['the world $y$ axis', '世界の $y$ 軸'], 180: ['the world $x$ axis', '世界の $x$ 軸'], '-90': ['the world $y$ axis', '世界の $y$ 軸'], 45: ['the horizontal direction $(1, 1, 0)/\\sqrt2$', '水平方向 $(1, 1, 0)/\\sqrt2$'] };
      const wrong = yaw === 0 || yaw === 180 ? [['the world $y$ axis', '世界の $y$ 軸']] : yaw === 45 ? [['the horizontal direction $(-1, 1, 0)/\\sqrt2$', '水平方向 $(-1, 1, 0)/\\sqrt2$']] : [['the world $x$ axis', '世界の $x$ 軸']];
      return {
        q: [`Yaw $\\psi = ${yaw}^\\circ$, pitch $\\theta = ${p}^\\circ$: the gimbals are locked. About which axis can no combination of Euler rates turn the aircraft?`, `ヨー $\\psi = ${yaw}^\\circ$、ピッチ $\\theta = ${p}^\\circ$ で、ジンバルはロックしています。どんなオイラー角速度の組み合わせでも機体を回せないのは、どの軸のまわりですか。`],
        a: { type: 'choice', opts: [dirs[yaw], ...wrong, ['the world $z$ axis', '世界の $z$ 軸'], ['none: three angles always give three directions', 'ない（三つの角度は常に三方向を与える）']], v: 0 },
        hint: ['The reachable $\\omega$ are combinations of the yaw axis $\\hat z$ and the pitch axis $(-\\sin\\psi, \\cos\\psi, 0)$. What is perpendicular to both?', '作れる $\\omega$ はヨー軸 $\\hat z$ とピッチ軸 $(-\\sin\\psi, \\cos\\psi, 0)$ の一次結合です。その両方に垂直なのは何でしょうか。'],
        sol: [[`At $\\theta = ${p}^\\circ$ the roll axis is $${p > 0 ? '-' : ''}\\hat z$, so the columns of $J$ span only $\\hat z$ and the pitch axis $(-\\sin\\psi, \\cos\\psi, 0)$.`, `$\\theta = ${p}^\\circ$ ではロール軸が $${p > 0 ? '-' : ''}\\hat z$ なので、$J$ の列は $\\hat z$ とピッチ軸 $(-\\sin\\psi, \\cos\\psi, 0)$ しか張りません。`], [`The missing direction is perpendicular to both: $(\\cos\\psi, \\sin\\psi, 0)$, the horizontal heading, here ${dirs[yaw][0]}.`, `欠けている方向はその両方に垂直な $(\\cos\\psi, \\sin\\psi, 0)$、つまり水平な進行方向で、ここでは${dirs[yaw][1]}です。`], ['The aircraft can still physically turn that way, but the Euler angles cannot follow it smoothly: the problem lies in the coordinates, not in the rotation.', '機体は物理的にはその向きにも回れますが、オイラー角がなめらかに追従できません。問題は回転そのものではなく座標にあります。']],
        set: { yaw, pitch: p },
      };
    },
  ];

  /* ---------- 4. the division algebra ---------- */
  const U4 = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], ULAB = ['1', '\\mathbf i', '\\mathbf j', '\\mathbf k'];
  const n2 = (q) => q.reduce((s, x) => s + x * x, 0);
  const small = (r, lo = -3, hi = 3) => { let q; do { q = [r.int(lo, hi), r.int(lo, hi), r.int(lo, hi), r.int(lo, hi)]; } while (q.filter((x) => x).length < 2); return q; };
  const LAB4 = ['$1$', '$\\mathbf i$', '$\\mathbf j$', '$\\mathbf k$'];
  const sumSq = (q) => q.filter((x) => x).map((x) => `${Math.abs(x)}^2`).join(' + ');
  const fr = (a, b) => { const g = P.util.gcd(Math.abs(a), b) || 1; a /= g; b /= g; return b === 1 ? String(a) : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b}}`; };
  // alpha + beta i + gamma j with zero and unit coefficients tidied
  const trialT = (al, be, ga) => { let o = al ? n(al) : ''; for (const [c, u] of [[be, '\\mathbf i'], [ga, '\\mathbf j']]) { if (!c) continue; const m = Math.abs(c) === 1 ? u : `${n(Math.abs(c))}\\,${u}`; o += o ? (c < 0 ? ' - ' : ' + ') + m : (c < 0 ? '-' : '') + m; } return o || '0'; };
  Q['quat-frobenius'] = [
    (r) => {
      if (r.chance(0.5)) {
        const q = small(r, -4, 4);
        return {
          q: [`Find $|q|^2$ for $q = ${qTeX(q)}$.`, `$q = ${qTeX(q)}$ の $|q|^2$ を求めてください。`],
          a: { type: 'int', v: n2(q) },
          hint: ['$|q|^2 = qq^* = w^2 + x^2 + y^2 + z^2$.', '$|q|^2 = qq^* = w^2 + x^2 + y^2 + z^2$ です。'],
          sol: [[`$|q|^2 = ${sumSq(q)} = ${n2(q)}$.`, `$|q|^2 = ${sumSq(q)} = ${n2(q)}$ です。`], [`It is not zero, so $q$ has the inverse $q^*/${n2(q)}$: in $\\mathbb H$ every nonzero element can be divided by.`, `$0$ ではないので $q$ には逆元 $q^*/${n2(q)}$ があります。$\\mathbb H$ では $0$ でない元はすべて割り算に使えます。`]],
        };
      }
      const a = r.int(1, 3), b = r.pick([1, 2, 3].filter((x) => x !== a)), c = r.int(1, 3), ab = qmul(U4[a], U4[b]), p = qmul(ab, U4[c]), k = p.findIndex((x) => Math.abs(x) > 0.5), s = p[k];
      const k1 = ab.findIndex((x) => Math.abs(x) > 0.5), s1 = ab[k1], lab = (sg, i) => `${sg < 0 ? '-' : ''}${ULAB[i]}`;
      const other = [1, 2, 3].filter((x) => x !== k)[0], opts = [[s, k], [-s, k], [s, other], [-s, other]];
      return {
        q: [`Compute $${ULAB[a]}\\,${ULAB[b]}\\,${ULAB[c]}$.`, `$${ULAB[a]}\\,${ULAB[b]}\\,${ULAB[c]}$ を計算してください。`],
        a: { type: 'choice', opts: opts.map(([sg, i]) => [`$${lab(sg, i)}$`, `$${lab(sg, i)}$`]), v: 0 },
        hint: ['Multiply the first two using $\\mathbf{ij} = \\mathbf k$, $\\mathbf{jk} = \\mathbf i$, $\\mathbf{ki} = \\mathbf j$; the reverse order changes the sign.', '$\\mathbf{ij} = \\mathbf k$、$\\mathbf{jk} = \\mathbf i$、$\\mathbf{ki} = \\mathbf j$ を使って最初の2つを掛けます。逆の順序では符号が変わります。'],
        sol: [[`$${ULAB[a]}${ULAB[b]} = ${lab(s1, k1)}$.`, `$${ULAB[a]}${ULAB[b]} = ${lab(s1, k1)}$ です。`], [`Then $(${lab(s1, k1)})\\,${ULAB[c]} = ${lab(s, k)}$. The bracketing does not matter, because the product is associative, but the order does.`, `次に $(${lab(s1, k1)})\\,${ULAB[c]} = ${lab(s, k)}$ です。積は結合的なので括弧の付け方は関係ありませんが、順序は関係します。`]],
        set: { u: a, w: b },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const q = small(r), N = n2(q), inv = [q[0], -q[1], -q[2], -q[3]].map((x) => clean(x / N));
        return {
          q: [`Find $q^{-1}$ for $q = ${qTeX(q)}$.`, `$q = ${qTeX(q)}$ の $q^{-1}$ を求めてください。`],
          a: { type: 'tuple', v: inv, labels: LAB4, tol: 0.002 },
          hint: ['$q^{-1} = q^*/|q|^2$.', '$q^{-1} = q^*/|q|^2$ です。'],
          sol: [[`$q^* = ${qTeX(conj(q))}$ and $|q|^2 = ${sumSq(q)} = ${N}$.`, `$q^* = ${qTeX(conj(q))}$、$|q|^2 = ${sumSq(q)} = ${N}$ です。`], [`So $q^{-1}$ has components $${inv.map((_, i) => fr([q[0], -q[1], -q[2], -q[3]][i], N)).join(',\\ ')}$.`, `よって $q^{-1}$ の成分は $${inv.map((_, i) => fr([q[0], -q[1], -q[2], -q[3]][i], N)).join(',\\ ')}$ です。`], ['Check: $qq^* = |q|^2$ is real, so dividing by it gives $qq^{-1} = 1$.', '確認：$qq^* = |q|^2$ は実数なので、それで割ると $qq^{-1} = 1$ になります。']],
        };
      }
      if (form === 1) {
        const p = small(r), q = small(r), N = n2(p) * n2(q);
        return {
          q: [`Without multiplying them out, find $|pq|^2$ for $p = ${qTeX(p)}$ and $q = ${qTeX(q)}$.`, `$p = ${qTeX(p)}$、$q = ${qTeX(q)}$ の $|pq|^2$ を、積を展開せずに求めてください。`],
          a: { type: 'int', v: N },
          hint: ['The norm is multiplicative.', 'ノルムは乗法的です。'],
          sol: [[`$|p|^2 = ${n2(p)}$ and $|q|^2 = ${n2(q)}$.`, `$|p|^2 = ${n2(p)}$、$|q|^2 = ${n2(q)}$ です。`], [`$|pq|^2 = |p|^2|q|^2 = ${n2(p)}\\cdot${n2(q)} = ${N}$.`, `$|pq|^2 = |p|^2|q|^2 = ${n2(p)}\\cdot${n2(q)} = ${N}$ です。`], [`Written out, the four components of $pq$ are integers whose squares add to $${N}$: this is Euler's four-square identity.`, `展開すると $pq$ の4つの成分は整数で、その2乗の和が $${N}$ です。これがオイラーの四平方恒等式です。`]],
        };
      }
      const p = small(r, -2, 3), q = small(r, -2, 3), m = qmul(p, q).map(clean), rev = qmul(q, p).map(clean);
      return {
        q: [`Compute $pq$ for $p = ${qTeX(p)}$ and $q = ${qTeX(q)}$.`, `$p = ${qTeX(p)}$、$q = ${qTeX(q)}$ の積 $pq$ を計算してください。`],
        a: { type: 'tuple', v: m, labels: LAB4, tol: 0 },
        hint: ['Expand with $\\mathbf{ij} = \\mathbf k = -\\mathbf{ji}$ and its cyclic versions, or use $(a, u)(b, v) = (ab - u\\cdot v,\\ av + bu + u\\times v)$.', '$\\mathbf{ij} = \\mathbf k = -\\mathbf{ji}$ とその巡回版で展開するか、$(a, u)(b, v) = (ab - u\\cdot v,\\ av + bu + u\\times v)$ を使います。'],
        sol: [[`Real part: $${p[0]}\\cdot${q[0] < 0 ? `(${q[0]})` : q[0]} - u\\cdot v = ${p[0] * q[0]} - (${p[1] * q[1] + p[2] * q[2] + p[3] * q[3]}) = ${m[0]}$, with $u = (${p.slice(1).join(', ')})$ and $v = (${q.slice(1).join(', ')})$.`, `実部：$u = (${p.slice(1).join(', ')})$、$v = (${q.slice(1).join(', ')})$ として $${p[0] * q[0]} - (${p[1] * q[1] + p[2] * q[2] + p[3] * q[3]}) = ${m[0]}$ です。`], [`Vector part: $av + bu + u\\times v = (${m.slice(1).join(', ')})$, so $pq = ${qTeX(m)}$.`, `ベクトル部：$av + bu + u\\times v = (${m.slice(1).join(', ')})$ なので $pq = ${qTeX(m)}$ です。`], [`In the other order, $qp = ${qTeX(rev)}$: only the cross product changes sign.`, `逆の順では $qp = ${qTeX(rev)}$ で、符号が変わるのは外積だけです。`]],
      };
    },
    (r) => {
      if (r.chance(0.5)) {
        const al = r.step(-2, 2, 0.5), be = r.step(-2, 2, 0.5), ga = r.step(-2, 2, 0.5), v = [al * ga - be, al + be * ga, ga * ga + 1].map(clean);
        return {
          q: [`Suppose $1, \\mathbf i, \\mathbf j$ spanned an associative algebra with $\\mathbf i^2 = -1$ and $\\mathbf{ij} = ${trialT(al, be, ga)}$. Find the components of $\\mathbf i(\\mathbf{ij}) + \\mathbf j$, which associativity requires to vanish.`, `$1, \\mathbf i, \\mathbf j$ が $\\mathbf i^2 = -1$ と $\\mathbf{ij} = ${trialT(al, be, ga)}$ を満たす結合的な代数を張ると仮定します。結合法則から $0$ でなければならない $\\mathbf i(\\mathbf{ij}) + \\mathbf j$ の成分を求めてください。`],
          a: { type: 'tuple', v, labels: LAB4.slice(0, 3), tol: 0.002 },
          hint: ['Expand $\\mathbf i(\\alpha + \\beta\\mathbf i + \\gamma\\mathbf j)$ and substitute for $\\mathbf{ij}$ once more.', '$\\mathbf i(\\alpha + \\beta\\mathbf i + \\gamma\\mathbf j)$ を展開し、$\\mathbf{ij}$ をもう一度代入します。'],
          sol: [['$\\mathbf i(\\mathbf{ij}) = \\alpha\\mathbf i - \\beta + \\gamma(\\alpha + \\beta\\mathbf i + \\gamma\\mathbf j) = (\\alpha\\gamma - \\beta) + (\\alpha + \\beta\\gamma)\\mathbf i + \\gamma^2\\mathbf j$.', '$\\mathbf i(\\mathbf{ij}) = \\alpha\\mathbf i - \\beta + \\gamma(\\alpha + \\beta\\mathbf i + \\gamma\\mathbf j) = (\\alpha\\gamma - \\beta) + (\\alpha + \\beta\\gamma)\\mathbf i + \\gamma^2\\mathbf j$ です。'], [`With the numbers, and adding $\\mathbf j$, the components are $${v.map((x) => n(x, 4)).join(',\\ ')}$.`, `数値を代入して $\\mathbf j$ を加えると、成分は $${v.map((x) => n(x, 4)).join(',\\ ')}$ です。`], [`The last one is $\\gamma^2 + 1 = ${n(v[2], 4)} \\ge 1$ whatever $\\gamma$ is, so no such algebra exists in dimension $3$.`, `最後の成分 $\\gamma^2 + 1 = ${n(v[2], 4)}$ は $\\gamma$ が何であっても $1$ 以上なので、3次元にはそのような代数は存在しません。`]],
          set: { al, be, ga },
        };
      }
      const p = small(r, -2, 2), x = small(r, -3, 3), m = qmul(p, x).map(clean), num = qmul(conj(p), m).map(clean), wrong = r.chance(0.5);
      return {
        q: [`Solve $p\\,x = m$ for the quaternion $x$, where $p = ${qTeX(p)}$ and $m = ${qTeX(m)}$.`, `$p = ${qTeX(p)}$、$m = ${qTeX(m)}$ のとき、$p\\,x = m$ を満たす四元数 $x$ を求めてください。`],
        a: { type: 'tuple', v: x, labels: LAB4, tol: 0.002 },
        hint: [wrong ? 'Divide on the correct side: $x = p^{-1}m$, not $mp^{-1}$.' : 'Multiply both sides on the left by $p^{-1} = p^*/|p|^2$.', wrong ? '割る側に注意します。$mp^{-1}$ ではなく $x = p^{-1}m$ です。' : '両辺に左から $p^{-1} = p^*/|p|^2$ を掛けます。'],
        sol: [[`$|p|^2 = ${n2(p)}$, so $x = p^{-1}m = \\tfrac{1}{${n2(p)}}\\,p^*m$.`, `$|p|^2 = ${n2(p)}$ なので $x = p^{-1}m = \\tfrac{1}{${n2(p)}}\\,p^*m$ です。`], [`$p^*m = (${qTeX(conj(p))})(${qTeX(m)}) = ${qTeX(num)}$.`, `$p^*m = (${qTeX(conj(p))})(${qTeX(m)}) = ${qTeX(num)}$ です。`], [`Dividing by $${n2(p)}$ gives $x = ${qTeX(x)}$. Every linear equation with $p \\ne 0$ has exactly one solution: that is what division algebra means.`, `$${n2(p)}$ で割ると $x = ${qTeX(x)}$ です。$p \\ne 0$ なら一次方程式の解はちょうど1つです。これが可除代数ということの意味です。`]],
      };
    },
  ];

  /* ---------- 5. the double cover ---------- */
  const SOL = [{ en: 'regular tetrahedron', ja: '正四面体', rot: 12, ord: [3, 2, 3], cls: [['\\tfrac12', 0.5, 8, 120, 4, 3], ['0', 0, 6, 180, 3, 2]] },
    { en: 'cube', ja: '立方体', rot: 24, ord: [3, 2, 4], cls: [['\\tfrac{\\sqrt2}{2}', Math.SQRT1_2, 6, 90, 3, 4], ['\\tfrac12', 0.5, 8, 120, 4, 3]] },
    { en: 'regular dodecahedron', ja: '正十二面体', rot: 60, ord: [3, 2, 5], cls: [['\\cos36^\\circ', Math.cos(PI / 5), 12, 72, 6, 5], ['\\tfrac12', 0.5, 20, 120, 10, 3], ['\\cos72^\\circ', Math.cos(2 * PI / 5), 12, 144, 6, 5], ['0', 0, 30, 180, 15, 2]] }];
  const gcd = P.util.gcd;
  Q['quat-double-cover'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const s = r.pick([60, 90, 120, 180, 240, 270, 300, 360, 420, 450, 480, 540, 600, 630, 660, 720]), w = clean(Math.cos(rad(s / 2)));
        return {
          q: [`A die is turned steadily by $${s}^\\circ$ about a fixed axis $\\mathbf n$, starting from $q = 1$. What is the real part of $q$ at the end?`, `さいころを $q = 1$ から始めて、固定した軸 $\\mathbf n$ のまわりに連続的に $${s}^\\circ$ 回します。終わりの $q$ の実部はいくつですか。`],
          a: { type: 'num', v: w, tol: 0.002, show: nice(w) },
          hint: ['Follow $q = \\cos\\tfrac s2 + \\sin\\tfrac s2\\,\\mathbf n$ all the way; do not reduce $s$ modulo $360^\\circ$ first.', '$q = \\cos\\tfrac s2 + \\sin\\tfrac s2\\,\\mathbf n$ を最後までたどります。先に $s$ を $360^\\circ$ で割った余りにしてはいけません。'],
          sol: [[`$w = \\cos\\tfrac{${s}^\\circ}{2} = \\cos${s / 2}^\\circ = ${nice(w)}$.`, `$w = \\cos\\tfrac{${s}^\\circ}{2} = \\cos${s / 2}^\\circ = ${nice(w)}$ です。`], [s === 360 ? 'The die is back at the start but $q = -1$: the quaternion has only gone half way round.' : s === 720 ? 'After two full turns $q$ is back at $1$.' : s > 360 ? `The die looks as if it had turned by $${s - 360}^\\circ$, for which $w$ would be $${nice(clean(Math.cos(rad((s - 360) / 2))))}$: one full turn changes the sign of $q$.` : 'The quaternion turns at half the speed of the die.', s === 360 ? 'さいころは初めの姿勢に戻りますが $q = -1$ です。四元数はまだ半周しただけです。' : s === 720 ? '2回転すると $q$ は $1$ に戻ります。' : s > 360 ? `さいころは $${s - 360}^\\circ$ 回ったのと同じに見え、そのときの $w$ は $${nice(clean(Math.cos(rad((s - 360) / 2))))}$ のはずです。1回転で $q$ の符号が変わっています。` : '四元数はさいころの半分の速さで回ります。']],
          set: { turn: s },
        };
      }
      if (form === 1) {
        const k = r.int(0, 2), S = SOL[k];
        return {
          q: [`A ${S.en} has ${S.rot} rotations that carry it onto itself. How many unit quaternions give these rotations?`, `${S.ja}を自分自身に重ねる回転は ${S.rot} 個あります。それらを与える単位四元数はいくつありますか。`],
          a: { type: 'int', v: 2 * S.rot },
          hint: ['$q$ and $-q$ give the same rotation.', '$q$ と $-q$ は同じ回転を与えます。'],
          sol: [[`Each rotation comes from exactly two unit quaternions, $q$ and $-q$, so there are $2\\cdot${S.rot} = ${2 * S.rot}$.`, `どの回転もちょうど2つの単位四元数 $q$、$-q$ から得られるので、$2\\cdot${S.rot} = ${2 * S.rot}$ 個です。`], ['They are closed under multiplication and form a group: the binary cover of the rotation group of the solid.', 'これらは掛け算で閉じていて群をなします。立体の回転群の二重の被覆です。']],
          set: { grp: k },
        };
      }
      const th = r.pick([36, 45, 60, 72, 90, 108, 120, 135, 144, 150, 180, 240, 270, 300]);
      return {
        q: [`In the ball picture of $S^3$, the center is $1$ and the outer surface, at radius $1$, is $-1$. How far from the center is $q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,\\mathbf n$ for a turn by $\\theta = ${th}^\\circ$?`, `$S^3$ の球の図では、中心が $1$、半径 $1$ の外側の表面が $-1$ です。$\\theta = ${th}^\\circ$ の回転の $q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,\\mathbf n$ は中心からどれだけ離れていますか。`],
        a: { type: 'num', v: th / 360, tol: 0.002, show: fr(th, 360) },
        hint: ['The distance is $\\psi/180^\\circ$ with $\\psi = \\theta/2$.', '距離は $\\psi/180^\\circ$ で、$\\psi = \\theta/2$ です。'],
        sol: [[`$\\psi = ${th / 2}^\\circ$, so the distance is $${th / 2}/180 = ${fr(th, 360)}$ of the radius.`, `$\\psi = ${th / 2}^\\circ$ なので、距離は半径の $${th / 2}/180 = ${fr(th, 360)}$ です。`], [`Its partner $-q$ lies on the other side, $${fr(360 - th, 360)}$ of the radius from the center, so the two are always one radius apart.`, `相手の $-q$ は反対側に、中心から半径の $${fr(360 - th, 360)}$ だけ離れてあり、2つの間隔は常にちょうど半径です。`]],
        set: { turn: th },
      };
    },
    (r) => {
      if (r.chance(0.55)) {
        const s = r.pick([200, 210, 225, 240, 260, 270, 300, 320, 400, 420, 450, 480, 500, 560, 600, 640]), m = s % 360, ang = m > 180 ? 360 - m : m, plus = m <= 180;
        return {
          q: [`The quaternion $q = \\cos${s / 2}^\\circ + \\sin${s / 2}^\\circ\\,\\mathbf n$ gives a rotation. Describe it as a turn by an angle between $0^\\circ$ and $180^\\circ$: which angle, about $+\\mathbf n$ (enter $1$) or $-\\mathbf n$ (enter $-1$)?`, `四元数 $q = \\cos${s / 2}^\\circ + \\sin${s / 2}^\\circ\\,\\mathbf n$ が与える回転を、$0^\\circ$ から $180^\\circ$ の角度で表してください。角度はいくつで、軸は $+\\mathbf n$（$1$ と入力）と $-\\mathbf n$（$-1$ と入力）のどちらですか。`],
          a: { type: 'tuple', v: [ang, plus ? 1 : -1], labels: [['angle (°)', '角度（°）'], ['axis sign', '軸の符号']], tol: 0.01 },
          hint: ['The turn is twice the angle in $q$; remove full turns, then reverse the axis if more than half a turn is left.', '回転角は $q$ の中の角度の2倍です。1回転分を取り除き、半回転より多く残れば軸を逆にします。'],
          sol: [[`The angle in $q$ is half the turn, so the turn is $${s}^\\circ$${s > 360 ? `, the same rotation as $${m}^\\circ$` : ''}.`, `$q$ の中の角度は回転角の半分なので、回転角は $${s}^\\circ$ です${s > 360 ? `。これは $${m}^\\circ$ と同じ回転です` : ''}。`], [plus ? `That is at most $180^\\circ$, so it is a turn by $${ang}^\\circ$ about $+\\mathbf n$. The quaternion used here is minus the one with angle $${m / 2}^\\circ$.` : `A turn by $${m}^\\circ$ about $\\mathbf n$ equals a turn by $360^\\circ - ${m}^\\circ = ${ang}^\\circ$ about $-\\mathbf n$.`, plus ? `$180^\\circ$ 以下なので、$+\\mathbf n$ のまわりの $${ang}^\\circ$ の回転です。ここでの四元数は、角度 $${m / 2}^\\circ$ の四元数の符号を変えたものです。` : `$\\mathbf n$ のまわりの $${m}^\\circ$ の回転は、$-\\mathbf n$ のまわりの $360^\\circ - ${m}^\\circ = ${ang}^\\circ$ の回転に等しくなります。`]],
          set: { turn: s },
        };
      }
      const th = r.pick([60, 72, 90, 120, 144, 180, 240, 270]), tr = clean(2 * Math.cos(rad(th / 2))), ax = r.pick(AX);
      return {
        q: [`Find the trace of the $SU(2)$ matrix $U$ for a turn by $${th}^\\circ$ about ${ax.name[0]}, taking the quaternion with $q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,${ax.t}$.`, `${ax.name[1]}のまわりの $${th}^\\circ$ の回転について、四元数 $q = \\cos\\tfrac\\theta2 + \\sin\\tfrac\\theta2\\,${ax.t}$ に対応する $SU(2)$ 行列 $U$ のトレースを求めてください。`],
        a: { type: 'num', v: tr, tol: 0.002 },
        hint: ['The diagonal entries are $w + xi$ and $w - xi$.', '対角成分は $w + xi$ と $w - xi$ です。'],
        sol: [[`$\\operatorname{tr}U = (w + xi) + (w - xi) = 2w$, whatever the axis.`, `軸が何であっても $\\operatorname{tr}U = (w + xi) + (w - xi) = 2w$ です。`], [`$w = \\cos${th / 2}^\\circ$, so $\\operatorname{tr}U = 2\\cos${th / 2}^\\circ = ${n(tr, 4)}$.`, `$w = \\cos${th / 2}^\\circ$ なので $\\operatorname{tr}U = 2\\cos${th / 2}^\\circ = ${n(tr, 4)}$ です。`], [`The rotation matrix has trace $1 + 2\\cos${th}^\\circ = ${n(1 + 2 * Math.cos(rad(th)), 4)} = (\\operatorname{tr}U)^2 - 1$, which does not see the sign of $U$.`, `回転行列のトレースは $1 + 2\\cos${th}^\\circ = ${n(1 + 2 * Math.cos(rad(th)), 4)} = (\\operatorname{tr}U)^2 - 1$ で、$U$ の符号を区別しません。`]],
        set: { turn: th },
      };
    },
    (r) => {
      if (r.chance(0.5)) {
        const N = r.int(3, 12); let k; do { k = r.int(1, N - 1); } while (gcd(k, N) === N); const o1 = N / gcd(k, N), o2 = 2 * N / gcd(k, 2 * N), th = 360 * k / N, kT = k === 1 ? '' : String(k);
        return {
          q: [`$R$ is the rotation by $\\tfrac{${k}}{${N}}$ of a full turn and $q = \\cos\\tfrac{${kT}\\pi}{${N}} + \\sin\\tfrac{${kT}\\pi}{${N}}\\,\\mathbf n$. Find the order of $R$ in $SO(3)$ and the order of $q$ among the unit quaternions.`, `$R$ は1回転の $\\tfrac{${k}}{${N}}$ の回転で、$q = \\cos\\tfrac{${kT}\\pi}{${N}} + \\sin\\tfrac{${kT}\\pi}{${N}}\\,\\mathbf n$ です。$SO(3)$ での $R$ の位数と、単位四元数の群での $q$ の位数を求めてください。`],
          a: { type: 'tuple', v: [o1, o2], labels: [['order of $R$', '$R$ の位数'], ['order of $q$', '$q$ の位数']], tol: 0 },
          hint: ['$q^m = \\cos\\tfrac{mk\\pi}{N} + \\sin\\tfrac{mk\\pi}{N}\\,\\mathbf n$ is $1$ only when $mk/N$ is an even integer.', '$q^m = \\cos\\tfrac{mk\\pi}{N} + \\sin\\tfrac{mk\\pi}{N}\\,\\mathbf n$ が $1$ になるのは $mk/N$ が偶数のときだけです。'],
          sol: [[`$R^m = I$ needs $${kT}m/${N}$ to be an integer, so the order of $R$ is $${N}/\\gcd(${k}, ${N}) = ${o1}$.`, `$R^m = I$ には $${kT}m/${N}$ が整数であることが必要なので、$R$ の位数は $${N}/\\gcd(${k}, ${N}) = ${o1}$ です。`], [`$q^m = 1$ needs $${kT}m/${N}$ to be even, so the order of $q$ is $${2 * N}/\\gcd(${k}, ${2 * N}) = ${o2}$.`, `$q^m = 1$ には $${kT}m/${N}$ が偶数であることが必要なので、$q$ の位数は $${2 * N}/\\gcd(${k}, ${2 * N}) = ${o2}$ です。`], [o2 === 2 * o1 ? `Here $q^{${o1}} = -1$, so $q$ needs twice as many steps.` : `Here $q^{${o1}} = +1$ already, because $R^{${o1}}$ makes an even number of full turns. The other lift $-q$ has order $${2 * o1}$.`, o2 === 2 * o1 ? `ここでは $q^{${o1}} = -1$ なので、$q$ には2倍の歩数が必要です。` : `ここでは $R^{${o1}}$ がちょうど偶数回転になるので、すでに $q^{${o1}} = +1$ です。もう一方の持ち上げ $-q$ の位数は $${2 * o1}$ です。`]],
          ...(Number.isInteger(th) ? { set: { turn: th } } : {}),
        };
      }
      const k = r.int(0, 2), S = SOL[k], [wT, , cnt, ang, axes, ord] = r.pick(S.cls), neg = wT !== '0' && r.chance(0.4), half = wT === '0';
      return {
        q: [`Among the $${2 * S.rot}$ unit quaternions that carry a ${S.en} onto itself, how many have real part $w = ${neg ? '-' : ''}${wT}$?`, `${S.ja}を自分自身に重ねる $${2 * S.rot}$ 個の単位四元数のうち、実部が $w = ${neg ? '-' : ''}${wT}$ のものはいくつありますか。`],
        a: { type: 'int', v: cnt },
        hint: [`$w = \\cos\\tfrac\\theta2$, so find the rotations with that angle and count the axes, with both directions.`, `$w = \\cos\\tfrac\\theta2$ なので、その角度の回転を見つけ、軸を両方の向きで数えます。`],
        sol: [[half ? '$w = 0$ means $\\theta = 180^\\circ$, a half turn.' : `$w = ${wT}$ means $\\theta = ${ang}^\\circ$, a turn about ${ord === 3 ? 'a vertex axis' : 'a face axis'}.${neg ? ' The quaternions with $-w$ are the negatives of these.' : ''}`, half ? '$w = 0$ は $\\theta = 180^\\circ$、つまり半回転です。' : `$w = ${wT}$ は $\\theta = ${ang}^\\circ$、つまり${ord === 3 ? '頂点を通る軸' : '面を通る軸'}のまわりの回転です。${neg ? '$-w$ の四元数はこれらの符号を変えたものです。' : ''}`],
          [half ? (k === 1 ? '' : `There are $${axes}$ axes of half turns, and each gives $\\mathbf n$ and $-\\mathbf n$ as two different quaternions: $2\\cdot${axes} = ${cnt}$.`) : `There are $${axes}$ such axes, and $+\\mathbf n$ and $-\\mathbf n$ give different rotations: $2\\cdot${axes} = ${cnt}$.`, half ? `半回転の軸は $${axes}$ 本で、それぞれ $\\mathbf n$ と $-\\mathbf n$ が別の四元数になります。$2\\cdot${axes} = ${cnt}$ 個です。` : `そのような軸は $${axes}$ 本あり、$+\\mathbf n$ と $-\\mathbf n$ は別の回転を与えます。$2\\cdot${axes} = ${cnt}$ 個です。`],
          ['In the ball picture they all lie on one sphere about the center, since the distance depends only on $w$.', '球の図では、距離が $w$ だけで決まるので、これらはすべて中心のまわりの1つの球面上にあります。']],
        set: { grp: k },
      };
    },
  ];

  /* ---------- 6. composing rotations ---------- */
  // composite angle 2 gamma (degrees) of turns t1, t2 (degrees) about axes sep degrees apart
  const cosG = (t1, t2, sep) => Math.cos(rad(t1 / 2)) * Math.cos(rad(t2 / 2)) - Math.sin(rad(t1 / 2)) * Math.sin(rad(t2 / 2)) * Math.cos(rad(sep));
  const comp = (t1, t2, sep) => 2 * deg(Math.acos(Math.max(-1, Math.min(1, cosG(t1, t2, sep)))));
  Q['quat-composition'] = [
    (r) => {
      if (r.chance(0.5)) {
        const t1 = r.step(20, 180, 10), t2 = r.step(20, 180, 10), atA = r.chance(0.5);
        return {
          q: [`Turn by $${t1}^\\circ$ about $A$, then by $${t2}^\\circ$ about $B$. In the spherical triangle $ABC$ that gives the composite, what is the angle at $${atA ? 'A' : 'B'}$, in degrees?`, `$A$ のまわりに $${t1}^\\circ$、次に $B$ のまわりに $${t2}^\\circ$ 回します。合成を与える球面三角形 $ABC$ で、頂点 $${atA ? 'A' : 'B'}$ の角は何度ですか。`],
          a: { type: 'num', v: (atA ? t1 : t2) / 2, tol: 0.05 },
          hint: ['Quaternions carry half-angles, and so do the corners of the triangle.', '四元数には半角が入り、三角形の頂点の角も半角です。'],
          sol: [[`The corner at $${atA ? 'A' : 'B'}$ is half of the turn there: $${atA ? t1 : t2}^\\circ/2 = ${(atA ? t1 : t2) / 2}^\\circ$.`, `$${atA ? 'A' : 'B'}$ の角はそこでの回転の半分で、$${atA ? t1 : t2}^\\circ/2 = ${(atA ? t1 : t2) / 2}^\\circ$ です。`], [`The third corner $C$ is where the two sides meet, and it is the axis of the composite.`, '2つの辺が交わる3つ目の頂点 $C$ が、合成の軸です。']],
          set: { t1, t2 },
        };
      }
      const t1 = r.pick([60, 90, 120, 180]), t2 = r.pick([60, 90, 120, 180]), w = clean(cosG(t1, t2, 90));
      return {
        q: [`Turn by $${t1}^\\circ$ about the $x$ axis, then by $${t2}^\\circ$ about the $z$ axis. Find the real part of the composite quaternion $q_zq_x$.`, `$x$ 軸のまわりに $${t1}^\\circ$、次に $z$ 軸のまわりに $${t2}^\\circ$ 回します。合成の四元数 $q_zq_x$ の実部を求めてください。`],
        a: { type: 'num', v: w, tol: 0.002 },
        hint: ['For perpendicular axes $A\\cdot B = 0$, so only $\\cos\\alpha\\cos\\beta$ is left.', '軸が直交するとき $A\\cdot B = 0$ なので、$\\cos\\alpha\\cos\\beta$ だけが残ります。'],
        sol: [[`Half-angles $\\alpha = ${t1 / 2}^\\circ$ and $\\beta = ${t2 / 2}^\\circ$, and $A\\cdot B = 0$.`, `半角は $\\alpha = ${t1 / 2}^\\circ$、$\\beta = ${t2 / 2}^\\circ$ で、$A\\cdot B = 0$ です。`], [`$\\cos\\gamma = \\cos${t1 / 2}^\\circ\\cos${t2 / 2}^\\circ = ${n(w, 4)}$, so the composite turns by $2\\gamma = ${n(comp(t1, t2, 90), 5)}^\\circ$.`, `$\\cos\\gamma = \\cos${t1 / 2}^\\circ\\cos${t2 / 2}^\\circ = ${n(w, 4)}$ なので、合成の回転角は $2\\gamma = ${n(comp(t1, t2, 90), 5)}^\\circ$ です。`]],
        set: { t1, t2, sep: 90, ord: 0 },
      };
    },
    (r) => {
      if (r.chance(0.6)) {
        const t1 = r.pick([60, 80, 90, 100, 120, 140, 180]), t2 = r.pick([60, 80, 90, 100, 120, 140, 180]), sep = r.pick([30, 45, 60, 90, 120, 135, 150]), c = clean(cosG(t1, t2, sep)), g2 = comp(t1, t2, sep);
        return {
          q: [`Two axes make an angle of $${sep}^\\circ$. Turn by $${t1}^\\circ$ about the first, then by $${t2}^\\circ$ about the second. Find the angle $2\\gamma$ of the composite rotation, in degrees to 1 decimal ($0^\\circ \\le 2\\gamma \\le 360^\\circ$).`, `2つの軸のなす角は $${sep}^\\circ$ です。1つ目のまわりに $${t1}^\\circ$、次に2つ目のまわりに $${t2}^\\circ$ 回します。合成の回転角 $2\\gamma$ を小数第1位まで度で求めてください（$0^\\circ \\le 2\\gamma \\le 360^\\circ$）。`],
          a: { type: 'num', v: g2, tol: 0.15 },
          hint: ['$\\cos\\gamma = \\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta\\,A\\cdot B$ with the half-angles.', '半角を使って $\\cos\\gamma = \\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta\\,A\\cdot B$ です。'],
          sol: [[`$\\alpha = ${t1 / 2}^\\circ$, $\\beta = ${t2 / 2}^\\circ$ and $A\\cdot B = \\cos${sep}^\\circ = ${n(clean(Math.cos(rad(sep))), 4)}$.`, `$\\alpha = ${t1 / 2}^\\circ$、$\\beta = ${t2 / 2}^\\circ$、$A\\cdot B = \\cos${sep}^\\circ = ${n(clean(Math.cos(rad(sep))), 4)}$ です。`], [`$\\cos\\gamma = ${n(clean(Math.cos(rad(t1 / 2)) * Math.cos(rad(t2 / 2))), 4)} - ${n(Math.sin(rad(t1 / 2)) * Math.sin(rad(t2 / 2)), 4)}\\cdot(${n(clean(Math.cos(rad(sep))), 4)}) = ${n(c, 4)}$.`, `$\\cos\\gamma = ${n(clean(Math.cos(rad(t1 / 2)) * Math.cos(rad(t2 / 2))), 4)} - ${n(Math.sin(rad(t1 / 2)) * Math.sin(rad(t2 / 2)), 4)}\\cdot(${n(clean(Math.cos(rad(sep))), 4)}) = ${n(c, 4)}$ です。`], [`$\\gamma = ${n(g2 / 2, 5)}^\\circ$, so $2\\gamma = ${n(g2, 5)}^\\circ$, less than the sum $${t1 + t2}^\\circ$.`, `$\\gamma = ${n(g2 / 2, 5)}^\\circ$ なので $2\\gamma = ${n(g2, 5)}^\\circ$ で、和 $${t1 + t2}^\\circ$ より小さくなります。`]],
          set: { t1, t2, sep, ord: 0 },
        };
      }
      const order = r.sample([0, 1, 2], 2), [i, j] = order, t1 = r.pick([60, 90, 120, 180]), t2 = r.pick([60, 90, 120, 180]), q = qmul(axisAngle(AX[j].v, rad(t2)), axisAngle(AX[i].v, rad(t1))).map(clean), l = Math.hypot(q[1], q[2], q[3]), ax = [q[1] / l, q[2] / l, q[3] / l].map(clean);
      return {
        q: [`Turn by $${t1}^\\circ$ about ${AX[i].name[0]}, then by $${t2}^\\circ$ about ${AX[j].name[0]}. Find the unit axis of the composite, with the sign that goes with $q = q_2q_1$ (3 decimals).`, `${AX[i].name[1]}のまわりに $${t1}^\\circ$、次に${AX[j].name[1]}のまわりに $${t2}^\\circ$ 回します。$q = q_2q_1$ に対応する符号で、合成の単位軸を小数第3位まで求めてください。`],
        a: { type: 'tuple', v: ax, labels: ['$x$', '$y$', '$z$'], tol: 0.003 },
        hint: ['Multiply the quaternions with the first rotation on the right, then normalize the vector part.', '最初の回転を右に置いて四元数を掛け、ベクトル部を正規化します。'],
        sol: [[`$q_1 = \\cos${t1 / 2}^\\circ + \\sin${t1 / 2}^\\circ\\,${AX[i].t}$ and $q_2 = \\cos${t2 / 2}^\\circ + \\sin${t2 / 2}^\\circ\\,${AX[j].t}$.`, `$q_1 = \\cos${t1 / 2}^\\circ + \\sin${t1 / 2}^\\circ\\,${AX[i].t}$、$q_2 = \\cos${t2 / 2}^\\circ + \\sin${t2 / 2}^\\circ\\,${AX[j].t}$ です。`], [`$q_2q_1$ has real part $${n(q[0], 4)}$ and vector part $(${q.slice(1).map((x) => n(x, 4)).join(', ')})$, of length $${n(l, 4)}$.`, `$q_2q_1$ の実部は $${n(q[0], 4)}$、ベクトル部は $(${q.slice(1).map((x) => n(x, 4)).join(', ')})$ で長さは $${n(l, 4)}$ です。`], [`Dividing gives the axis $(${ax.map((x) => n(x, 3)).join(', ')})$. In the other order the component along $${AX[j].t}\\times${AX[i].t}$ changes sign.`, `割ると軸は $(${ax.map((x) => n(x, 3)).join(', ')})$ です。逆の順では $${AX[j].t}\\times${AX[i].t}$ 方向の成分の符号が変わります。`]],
        set: { t1, t2, sep: 90, ord: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.step(10, 90, 5);
        return {
          q: [`Two half turns are made about axes at an angle $\\delta$. Together they turn space by $${2 * d}^\\circ$. Find $\\delta$ in degrees, with $\\delta \\le 90^\\circ$.`, `なす角 $\\delta$ の2つの軸のまわりに半回転を続けて行うと、空間は全体で $${2 * d}^\\circ$ 回ります。$\\delta \\le 90^\\circ$ として $\\delta$ を度で求めてください。`],
          a: { type: 'num', v: d, tol: 0.05 },
          hint: ['With $\\alpha = \\beta = 90^\\circ$ the real part of the product is $-\\cos\\delta$.', '$\\alpha = \\beta = 90^\\circ$ のとき、積の実部は $-\\cos\\delta$ です。'],
          sol: [['A half turn is the pure quaternion of its axis, so $q_Bq_A = BA = -\\cos\\delta + B\\times A$.', '半回転はその軸の純四元数なので、$q_Bq_A = BA = -\\cos\\delta + B\\times A$ です。'], [`This is a turn by $360^\\circ - 2\\delta$ about $B\\times A$, that is by $2\\delta$ about $A\\times B$. So $2\\delta = ${2 * d}^\\circ$ and $\\delta = ${d}^\\circ$.`, `これは $B\\times A$ のまわりの $360^\\circ - 2\\delta$ の回転、つまり $A\\times B$ のまわりの $2\\delta$ の回転です。$2\\delta = ${2 * d}^\\circ$ なので $\\delta = ${d}^\\circ$ です。`], ['Every rotation is therefore a product of two half turns, just as every plane rotation is a product of two reflections.', 'したがってどの回転も2つの半回転の積です。平面の回転がどれも2つの鏡映の積であるのと同じです。']],
          set: { t1: 180, t2: 180, sep: d, ord: 0 },
        };
      }
      if (form === 1) {
        const t1 = r.step(60, 180, 20), t2 = r.step(60, 180, 20), sep = r.step(40, 140, 10), E = t1 / 2 + t2 / 2 - comp(t1, t2, sep) / 2;
        return {
          q: [`For turns by $${t1}^\\circ$ about $A$ and $${t2}^\\circ$ about $B$, with the axes $${sep}^\\circ$ apart, find the area of the spherical triangle $ABC$ on the unit sphere, in steradians (3 decimals).`, `$A$ のまわりの $${t1}^\\circ$ と $B$ のまわりの $${t2}^\\circ$ の回転で、軸のなす角が $${sep}^\\circ$ のとき、単位球面上の球面三角形 $ABC$ の面積をステラジアンで小数第3位まで求めてください。`],
          a: { type: 'num', v: rad(E), tol: 0.004 },
          hint: ['Girard: the area is the angle sum minus $\\pi$. The angles are $\\alpha$, $\\beta$ and $180^\\circ - \\gamma$.', 'ジラールの定理：面積は内角の和から $\\pi$ を引いたものです。角は $\\alpha$、$\\beta$、$180^\\circ - \\gamma$ です。'],
          sol: [[`$\\cos\\gamma = \\cos${t1 / 2}^\\circ\\cos${t2 / 2}^\\circ - \\sin${t1 / 2}^\\circ\\sin${t2 / 2}^\\circ\\cos${sep}^\\circ = ${n(cosG(t1, t2, sep), 4)}$, so $\\gamma = ${n(comp(t1, t2, sep) / 2, 5)}^\\circ$.`, `$\\cos\\gamma = \\cos${t1 / 2}^\\circ\\cos${t2 / 2}^\\circ - \\sin${t1 / 2}^\\circ\\sin${t2 / 2}^\\circ\\cos${sep}^\\circ = ${n(cosG(t1, t2, sep), 4)}$ なので $\\gamma = ${n(comp(t1, t2, sep) / 2, 5)}^\\circ$ です。`], [`Area $= \\alpha + \\beta + (180^\\circ - \\gamma) - 180^\\circ = \\alpha + \\beta - \\gamma = ${n(E, 5)}^\\circ = ${n(rad(E), 4)}$ sr.`, `面積 $= \\alpha + \\beta + (180^\\circ - \\gamma) - 180^\\circ = \\alpha + \\beta - \\gamma = ${n(E, 5)}^\\circ = ${n(rad(E), 4)}$ sr です。`], ['So the composite turn falls short of the sum of the two turns by exactly twice this area.', 'つまり合成の回転角は、2つの回転角の和よりちょうどこの面積の2倍だけ小さくなります。']],
          set: { t1, t2, sep, ord: 0 },
        };
      }
      const [t1, t2] = r.pick([[90, 90], [90, 120], [120, 90], [120, 120], [100, 140], [140, 100], [150, 60], [60, 150], [150, 90], [90, 150], [120, 150], [150, 150]]), c = clean(1 / (Math.tan(rad(t1 / 2)) * Math.tan(rad(t2 / 2)))), sep = deg(Math.acos(Math.min(1, c)));
      return {
        q: [`Turns by $${t1}^\\circ$ about $A$ and $${t2}^\\circ$ about $B$ are to combine into a half turn. What must the angle between the axes be, in degrees to 1 decimal?`, `$A$ のまわりの $${t1}^\\circ$ と $B$ のまわりの $${t2}^\\circ$ の回転を合成して半回転にしたいとき、軸のなす角は何度でなければなりませんか。小数第1位まで求めてください。`],
        a: { type: 'num', v: sep, tol: 0.12 },
        hint: ['A half turn has real part $\\cos\\gamma = 0$.', '半回転の実部は $\\cos\\gamma = 0$ です。'],
        sol: [['$\\cos\\alpha\\cos\\beta = \\sin\\alpha\\sin\\beta\\cos\\delta$, so $\\cos\\delta = \\cot\\alpha\\cot\\beta$.', '$\\cos\\alpha\\cos\\beta = \\sin\\alpha\\sin\\beta\\cos\\delta$ なので $\\cos\\delta = \\cot\\alpha\\cot\\beta$ です。'], [`$\\cot${t1 / 2}^\\circ\\cot${t2 / 2}^\\circ = ${n(c, 4)}$, so $\\delta = ${n(sep, 4)}^\\circ$.`, `$\\cot${t1 / 2}^\\circ\\cot${t2 / 2}^\\circ = ${n(c, 4)}$ なので $\\delta = ${n(sep, 4)}^\\circ$ です。`], ['In the triangle this is a right angle at $C$, and the relation is one of Napier\'s rules for right spherical triangles.', '三角形では $C$ が直角になる場合で、この関係は直角球面三角形についてのネイピアの規則の1つです。']],
        ...(sep >= 5 && Math.abs(sep - Math.round(sep)) < 1e-6 ? { set: { t1, t2, sep: Math.round(sep), ord: 0 } } : {}),
      };
    },
  ];
})();
