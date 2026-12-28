'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, f2 = (x) => n(x, 2), f4 = (x) => n(x, 4);
  const DG = ['°', '°'], TOL = 0.06;
  // [name en, ja, wavelength, index of water]
  const LIGHT = [['red', '赤い', 0.7, 1.3315], ['orange', 'オレンジ色の', 0.6, 1.334], ['green', '緑の', 0.55, 1.3357], ['blue', '青い', 0.45, 1.3406], ['violet', '紫の', 0.4, 1.3446]];
  const LIQ = [['water', '水', 1.3315], ['glycerol', 'グリセリン', 1.47], ['ethanol', 'エタノール', 1.36], ['corn syrup', 'コーンシロップ', 1.48]];
  const bowOf = (m, k) => { const i = Math.acos(Math.sqrt((m * m - 1) / (k * (k + 2)))), r = Math.asin(Math.sin(i) / m); return { i: deg(i), r: deg(r), th: k === 1 ? deg(4 * r - 2 * i) : 180 + deg(2 * i - 6 * r), b: Math.sin(i) }; };

  /* ---------------- 1. one drop ---------------- */
  Q['rh-drop'] = [
    (r) => {
      const form = r.int(0, 2), [en, ja, lam, m] = r.pick(LIGHT);
      if (form === 0) {
        const b = r.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]), v = deg(Math.asin(b / m));
        return {
          q: [`A ray of ${en} light ($n = ${m}$) meets a drop of radius $1$ at the height $b = ${b}$. What angle $r$ does it make with the normal inside the drop?`, `${ja}光（$n = ${m}$）の光線が、半径 $1$ の水滴に高さ $b = ${b}$ で当たります。水滴の中で、光線と法線のなす角 $r$ は何度ですか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['At the surface $\\sin i = b$. Then use Snell’s law.', '表面では $\\sin i = b$ です。次にスネルの法則を使います。'],
          sol: [[`The drop has radius $1$, so $\\sin i = b = ${b}$.`, `水滴の半径は $1$ なので、$\\sin i = b = ${b}$ です。`], [`Snell’s law gives $\\sin r = ${b}/${m} = ${f4(b / m)}$, so $r = ${f2(v)}^\\circ$, smaller than $i = ${f2(deg(Math.asin(b)))}^\\circ$.`, `スネルの法則から $\\sin r = ${b}/${m} = ${f4(b / m)}$、$r = ${f2(v)}^\\circ$ です。$i = ${f2(deg(Math.asin(b)))}^\\circ$ より小さくなります。`]],
          set: { b, lam, k: 1, show: 0 },
        };
      }
      if (form === 1) {
        const i = r.int(20, 80), rr = deg(Math.asin(Math.sin(rad(i)) / 1.3315)), k = r.int(1, 2), v = k === 1 ? 4 * rr - 2 * i : 2 * (i - rr) + 2 * (180 - 2 * rr);
        return {
          q: k === 1 ? [`Red light enters a drop at the angle of incidence $i = ${i}^\\circ$ and is refracted to $r = ${f2(rr)}^\\circ$. After one reflection, at what angle from the direction away from the Sun does it leave?`, `赤い光が入射角 $i = ${i}^\\circ$ で水滴に入り、$r = ${f2(rr)}^\\circ$ に屈折します。1 回反射したあと、太陽と反対の方向から何度の角度で出ていきますか。`]
            : [`Red light enters a drop at $i = ${i}^\\circ$, is refracted to $r = ${f2(rr)}^\\circ$ and is reflected twice. Through what total angle $D$ has it been turned when it leaves?`, `赤い光が $i = ${i}^\\circ$ で水滴に入り、$r = ${f2(rr)}^\\circ$ に屈折して 2 回反射します。出ていくまでに合計で何度曲がりましたか。$D$ を求めてください。`],
          a: { type: 'num', v, unit: DG, tol: 0.08 }, hint: ['Two refractions turn the ray by $i-r$ each, every reflection by $180^\\circ-2r$.', '2 回の屈折でそれぞれ $i-r$、反射のたびに $180^\\circ-2r$ だけ曲がります。'],
          sol: k === 1 ? [[`The total turn is $2(i-r) + 180^\\circ - 2r = ${f2(180 - v)}^\\circ$.`, `曲がりの合計は $2(i-r) + 180^\\circ - 2r = ${f2(180 - v)}^\\circ$ です。`], [`Measured from the direction away from the Sun that is $4r - 2i = ${f2(v)}^\\circ$.`, `太陽と反対の方向から測ると $4r - 2i = ${f2(v)}^\\circ$ です。`]]
            : [[`The refractions give $2(i-r) = ${f2(2 * (i - rr))}^\\circ$, the reflections $2(180^\\circ-2r) = ${f2(2 * (180 - 2 * rr))}^\\circ$.`, `屈折で $2(i-r) = ${f2(2 * (i - rr))}^\\circ$、反射で $2(180^\\circ-2r) = ${f2(2 * (180 - 2 * rr))}^\\circ$ です。`], [`Together $D = ${f2(v)}^\\circ$, more than half a turn.`, `合わせて $D = ${f2(v)}^\\circ$ で、半回転を超えます。`]],
          set: { b: Math.round(Math.sin(rad(i)) * 200) / 200, k, lam: 0.7, show: 0 },
        };
      }
      const qs = [
        [['Which color lies on the outside of the main bow?', '主虹のいちばん外側は何色ですか。'], [['Red', '赤'], ['Violet', '紫'], ['Green', '緑'], ['Yellow', '黄']], ['Red light has the smallest index, so it is bent least and leaves at the largest angle, $42.3^\\circ$.', '赤い光は屈折率が最も小さく、曲がり方も最も小さいので、最大の角度 $42.3^\\circ$ で出ていきます。'], 1],
        [['Which color lies on the inside of the second bow?', '副虹のいちばん内側は何色ですか。'], [['Red', '赤'], ['Violet', '紫'], ['Blue', '青'], ['Green', '緑']], ['The second bow has red at $50.5^\\circ$ and violet at $53.9^\\circ$, the reverse of the main bow.', '副虹では赤が $50.5^\\circ$、紫が $53.9^\\circ$ にあり、主虹と順が逆になります。'], 2],
        [['Which part of the sky is darkest?', '空のどの部分が最も暗くなりますか。'], [['Between the two bows', '2 つの虹の間'], ['Inside the main bow', '主虹の内側'], ['Outside the second bow', '副虹の外側'], ['It is the same everywhere', 'どこも同じ']], ['One reflection sends light up to $42^\\circ$, two reflections only beyond $50^\\circ$. Between them there is neither.', '1 回反射した光は $42^\\circ$ まで、2 回反射した光は $50^\\circ$ より外にしか届きません。その間にはどちらもありません。'], 1],
        [['Why does the bow appear at one definite angle?', '虹が決まった 1 つの角度に見えるのはなぜですか。'], [['The outgoing angle has a turning point there, and rays crowd together', '出ていく角度がそこで折り返し、光線が集まるから'], ['Only one ray enters each drop', '1 つの水滴に光線が 1 本しか入らないから'], ['Total reflection happens only at that angle', '全反射がその角度でだけ起こるから'], ['The drops are all the same size', '水滴の大きさがみな同じだから']], ['Where the derivative of the angle vanishes, many neighboring rays leave in the same direction.', '角度の微分が $0$ になるところでは、隣り合う多くの光線が同じ向きに出ていきます。'], 1]];
      const [q, opts, why, k] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Look at the two curves of angle against $b$ for red and violet.', '赤と紫について、$b$ と角度の 2 つの曲線を見てください。'], sol: [why, ['The two curves in the figure show it for red and violet light.', '図の 2 つの曲線で、赤い光と紫の光について確かめられます。']], set: { k } };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [en, ja, lam, m] = r.pick(LIGHT), k = r.int(1, 2), o = bowOf(m, k);
        return {
          q: [`At what angle from the point opposite the Sun does ${en} light ($n = ${m}$) form the ${k === 1 ? 'main' : 'second'} bow?`, `${ja}光（$n = ${m}$）の${k === 1 ? '主虹' : '副虹'}は、太陽の反対側の点から何度のところに見えますか。`],
          a: { type: 'num', v: o.th, unit: DG, tol: TOL }, hint: [`The turning ray has $\\cos i = \\sqrt{(n^2-1)/${k * (k + 2)}}$.`, `折り返す光線は $\\cos i = \\sqrt{(n^2-1)/${k * (k + 2)}}$ を満たします。`],
          sol: [[`$\\cos i = \\sqrt{${f4(m * m - 1)}/${k * (k + 2)}} = ${f4(Math.cos(rad(o.i)))}$, so $i = ${f2(o.i)}^\\circ$.`, `$\\cos i = \\sqrt{${f4(m * m - 1)}/${k * (k + 2)}} = ${f4(Math.cos(rad(o.i)))}$ なので $i = ${f2(o.i)}^\\circ$ です。`], [`Snell’s law gives $r = ${f2(o.r)}^\\circ$.`, `スネルの法則から $r = ${f2(o.r)}^\\circ$ です。`], [k === 1 ? `The bow is at $4r - 2i = ${f2(o.th)}^\\circ$.` : `The bow is at $180^\\circ + 2i - 6r = ${f2(o.th)}^\\circ$.`, k === 1 ? `虹の角度は $4r - 2i = ${f2(o.th)}^\\circ$ です。` : `虹の角度は $180^\\circ + 2i - 6r = ${f2(o.th)}^\\circ$ です。`]],
          set: { lam, k, b: Math.min(0.995, Math.round(o.b * 200) / 200), show: 1 },
        };
      }
      if (form === 1) {
        const k = r.int(1, 3), m = r.pick([1.31, 1.33, 1.3315, 1.34, 1.3446, 1.36]), v = Math.sin(Math.acos(Math.sqrt((m * m - 1) / (k * (k + 2)))));
        return {
          q: [`For a liquid of index $n = ${m}$, at what height $b$ (drop radius $1$) does the turning ray enter when light is reflected ${['once', 'twice', 'three times'][k - 1]} inside the drop?`, `屈折率 $n = ${m}$ の液体の滴（半径 $1$）で、光が中で ${k} 回反射するとき、折り返す光線はどの高さ $b$ から入りますか。`],
          a: { type: 'num', v }, hint: ['$\\cos i = \\sqrt{(n^2-1)/(k(k+2))}$ and $b = \\sin i$.', '$\\cos i = \\sqrt{(n^2-1)/(k(k+2))}$、$b = \\sin i$ です。'],
          sol: [[`$\\cos^2 i = ${f4(m * m - 1)}/${k * (k + 2)} = ${f4((m * m - 1) / (k * (k + 2)))}$.`, `$\\cos^2 i = ${f4(m * m - 1)}/${k * (k + 2)} = ${f4((m * m - 1) / (k * (k + 2)))}$ です。`], [`So $b = \\sin i = \\sqrt{1 - ${f4((m * m - 1) / (k * (k + 2)))}} = ${f4(v)}$. More reflections push the turning ray toward the edge of the drop.`, `したがって $b = \\sin i = \\sqrt{1 - ${f4((m * m - 1) / (k * (k + 2)))}} = ${f4(v)}$ です。反射の回数が増えるほど、折り返す光線は滴の縁に近づきます。`]],
          set: k < 3 ? { k, b: Math.min(0.995, Math.round(v * 200) / 200) } : undefined,
        };
      }
      const k = r.int(1, 2), A = r.pick(LIGHT.slice(0, 2)), B = r.pick(LIGHT.slice(3)), a = bowOf(A[3], k).th, c = bowOf(B[3], k).th, v = Math.abs(a - c);
      return {
        q: [`How far apart, in degrees, are ${A[0]} light ($n = ${A[3]}$) and ${B[0]} light ($n = ${B[3]}$) in the ${k === 1 ? 'main' : 'second'} bow?`, `${k === 1 ? '主虹' : '副虹'}の中で、${A[1]}光（$n = ${A[3]}$）と${B[1]}光（$n = ${B[3]}$）は何度離れていますか。`],
        a: { type: 'num', v, unit: DG, tol: 0.03 }, hint: ['Find the angle of the bow for each color and subtract.', '色ごとに虹の角度を求めて差をとります。'],
        sol: [[`The two bows stand at $${f2(a)}^\\circ$ and $${f2(c)}^\\circ$.`, `2 つの色の虹は $${f2(a)}^\\circ$ と $${f2(c)}^\\circ$ にあります。`], [`The difference is $${f2(v)}^\\circ$, about ${n(v / 0.53, 1)} times the width of the Sun.`, `差は $${f2(v)}^\\circ$ で、太陽の見かけの直径の約 ${n(v / 0.53, 1)} 倍です。`]],
        set: { k, lam: A[2], show: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const m = r.pick([1.3, 1.33, 1.34, 1.4, 1.5]);
        return r.chance(0.5) ? {
          q: [`Write the angle $4r - 2i$ of the outgoing ray, in radians, as a function of the height of entry $b$ for a drop with $n = ${m}$ and one reflection.`, `$n = ${m}$ の滴で 1 回反射する光線について、出ていく角度 $4r - 2i$ を、入る高さ $b$ の関数としてラジアンで書いてください。`],
          a: { type: 'expr', v: `4*asin(b/${m})-2*asin(b)`, vars: ['b'], dom: { b: [0.05, 0.95] }, lhs: ['$\\theta(b) =$', '$\\theta(b) =$'] }, hint: ['Express $i$ and $r$ through $b$ with the inverse sine.', '逆正弦を使って $i$ と $r$ を $b$ で表します。'],
          sol: [['From $\\sin i = b$ and $\\sin r = b/n$ follow $i = \\arcsin b$ and $r = \\arcsin(b/n)$.', '$\\sin i = b$、$\\sin r = b/n$ から $i = \\arcsin b$、$r = \\arcsin(b/n)$ です。'], [`So $\\theta(b) = 4\\arcsin(b/${m}) - 2\\arcsin b$. Its largest value is the bow.`, `したがって $\\theta(b) = 4\\arcsin(b/${m}) - 2\\arcsin b$ です。その最大値が虹の角度です。`]],
        } : {
          q: [`For $n = ${m}$ and one reflection, find the derivative $\\theta^\\prime(b)$ of the outgoing angle $\\theta = 4r - 2i$ (in radians).`, `$n = ${m}$ で 1 回反射するとき、出ていく角度 $\\theta = 4r - 2i$（ラジアン）の微分 $\\theta^\\prime(b)$ を求めてください。`],
          a: { type: 'expr', v: `4/sqrt(${m}^2-b^2)-2/sqrt(1-b^2)`, vars: ['b'], dom: { b: [0.05, 0.8] }, lhs: ['$\\theta^\\prime(b) =$', '$\\theta^\\prime(b) =$'] }, hint: ['Differentiate $4\\arcsin(b/n) - 2\\arcsin b$.', '$4\\arcsin(b/n) - 2\\arcsin b$ を微分します。'],
          sol: [['The derivative of $\\arcsin(b/n)$ is $1/\\sqrt{n^2-b^2}$.', '$\\arcsin(b/n)$ の微分は $1/\\sqrt{n^2-b^2}$ です。'], [`So $\\theta^\\prime(b) = \\dfrac4{\\sqrt{${m}^2-b^2}} - \\dfrac2{\\sqrt{1-b^2}}$.`, `したがって $\\theta^\\prime(b) = \\dfrac4{\\sqrt{${m}^2-b^2}} - \\dfrac2{\\sqrt{1-b^2}}$ です。`], ['Setting it to zero gives $4(1-b^2) = n^2-b^2$, that is $\\cos^2 i = (n^2-1)/3$: the rule for the bow.', 'これを $0$ とおくと $4(1-b^2) = n^2-b^2$、つまり $\\cos^2 i = (n^2-1)/3$ となり、虹の条件が得られます。']],
        };
      }
      if (form === 1) {
        const [en, ja, m] = r.pick(LIQ), o = bowOf(m, 1);
        return {
          q: [`Suppose it rained drops of ${en} with $n = ${m}$. At what angle would the main bow stand?`, `もし $n = ${m}$ の${ja}の雨が降ったら、主虹は何度のところに見えますか。`],
          a: { type: 'num', v: o.th, unit: DG, tol: TOL }, hint: ['The same formulas with another index.', '屈折率を変えて同じ式を使います。'],
          sol: [[`$\\cos i = \\sqrt{(${m}^2-1)/3} = ${f4(Math.cos(rad(o.i)))}$ gives $i = ${f2(o.i)}^\\circ$ and $r = ${f2(o.r)}^\\circ$.`, `$\\cos i = \\sqrt{(${m}^2-1)/3} = ${f4(Math.cos(rad(o.i)))}$ から $i = ${f2(o.i)}^\\circ$、$r = ${f2(o.r)}^\\circ$ です。`], [`The bow would stand at $4r-2i = ${f2(o.th)}^\\circ$. A larger index makes a smaller bow.`, `虹は $4r-2i = ${f2(o.th)}^\\circ$ に見えます。屈折率が大きいほど虹は小さくなります。`]],
        };
      }
      if (form === 2) {
        const i = r.pick([55, 56, 57, 58, 59, 60, 61, 62]), m = Math.sqrt(1 + 3 * Math.cos(rad(i)) ** 2);
        return {
          q: [`In a drop of an unknown liquid the turning ray of the main bow enters at $i = ${i}^\\circ$. What is the refractive index of the liquid?`, `ある液体の滴で、主虹の折り返す光線の入射角は $i = ${i}^\\circ$ でした。この液体の屈折率はいくつですか。`],
          a: { type: 'num', v: m, tol: 0.0015 }, hint: ['Solve $\\cos^2 i = (n^2-1)/3$ for $n$.', '$\\cos^2 i = (n^2-1)/3$ を $n$ について解きます。'],
          sol: [[`$n^2 = 1 + 3\\cos^2 ${i}^\\circ = ${f4(m * m)}$.`, `$n^2 = 1 + 3\\cos^2 ${i}^\\circ = ${f4(m * m)}$ です。`], [`So $n = ${f4(m)}$. A steeper turning ray means a smaller index.`, `したがって $n = ${f4(m)}$ です。折り返す光線の入射角が大きいほど、屈折率は小さくなります。`]],
        };
      }
      const k = r.int(1, 4), v = Math.sqrt(1 + k * (k + 2));
      return {
        q: [`A bow with $k = ${k}$ inner reflection${k > 1 ? 's' : ''} has a turning ray only if $(n^2-1)/(k(k+2)) \\le 1$. What is the largest index $n$ for which this bow exists?`, `中で $k = ${k}$ 回反射する虹に折り返す光線があるのは、$(n^2-1)/(k(k+2)) \\le 1$ のときだけです。この虹ができる最大の屈折率 $n$ はいくつですか。`],
        a: { type: 'num', v }, hint: ['Set the fraction equal to one.', '分数を $1$ とおきます。'],
        sol: [[`$n^2 = 1 + k(k+2) = (k+1)^2 = ${(k + 1) ** 2}$.`, `$n^2 = 1 + k(k+2) = (k+1)^2 = ${(k + 1) ** 2}$ です。`], [`So $n = k+1 = ${k + 1}$. There the turning ray enters at $i = 0$ and the bow has shrunk to a point.`, `したがって $n = k+1 = ${k + 1}$ です。このとき折り返す光線は $i = 0$ で入り、虹は 1 点に縮みます。`]],
      };
    },
  ];

  /* ---------------- 2. the bow in the sky ---------------- */
  const T1 = 42.3, T2 = 50.5;
  Q['rh-sky'] = [
    (r) => {
      const form = r.int(0, 2), h = r.int(2, 41);
      if (form === 0) {
        const sec = r.chance(0.4), t = sec ? T2 : T1;
        return {
          q: [`The Sun is $${h}^\\circ$ above the horizon. How high is the top of the ${sec ? 'second' : 'main'} bow (red edge at $${t}^\\circ$)?`, `太陽の高さが $${h}^\\circ$ のとき、${sec ? '副虹' : '主虹'}（赤い縁は $${t}^\\circ$）の頂上の高さは何度ですか。`],
          a: { type: 'num', v: t - h, unit: DG, tol: 0.05 }, hint: ['The point opposite the Sun is as far below the horizon as the Sun is above it.', '太陽の反対側の点は、太陽の高さと同じ角度だけ地平線の下にあります。'],
          sol: [[`The center of the bow lies $${h}^\\circ$ below the horizon.`, `虹の中心は地平線の $${h}^\\circ$ 下にあります。`], [`The top is $${t}^\\circ$ above that center: $${t}^\\circ - ${h}^\\circ = ${n(t - h, 1)}^\\circ$.`, `頂上はその中心から $${t}^\\circ$ 上なので、$${t}^\\circ - ${h}^\\circ = ${n(t - h, 1)}^\\circ$ です。`]],
          set: { h, view: 0 },
        };
      }
      if (form === 1) {
        const top = r.int(3, 40);
        return {
          q: [`The top of the main bow (red edge at $42.3^\\circ$) stands $${top}^\\circ$ above the horizon. How high is the Sun?`, `主虹（赤い縁は $42.3^\\circ$）の頂上が地平線の上 $${top}^\\circ$ にあります。太陽の高さは何度ですか。`],
          a: { type: 'num', v: T1 - top, unit: DG, tol: 0.05 }, hint: ['Solve $42.3^\\circ - h$ for $h$.', '$42.3^\\circ - h$ から $h$ を求めます。'],
          sol: [[`From $42.3^\\circ - h = ${top}^\\circ$ follows $h = ${n(T1 - top, 1)}^\\circ$.`, `$42.3^\\circ - h = ${top}^\\circ$ から $h = ${n(T1 - top, 1)}^\\circ$ です。`], ['A rainbow is a sundial of a kind: its height tells how high the Sun is.', '虹は一種の日時計です。虹の高さから太陽の高さがわかります。']],
          set: { h: Math.round(T1 - top), view: 0 },
        };
      }
      const hs = r.pick([10, 25, 35, 40, 45, 48, 55, 60]), ok1 = hs < T1, ok2 = hs < T2, a = ok1 ? 0 : ok2 ? 1 : 2, opts = [['Both bows', '主虹も副虹も見える'], ['Only the second bow', '副虹だけが見える'], ['Neither bow', 'どちらも見えない'], ['Only the main bow', '主虹だけが見える']];
      return {
        q: [`On flat ground, with the Sun $${hs}^\\circ$ high and rain opposite, which bows rise above the horizon? (Red edges at $42.3^\\circ$ and $50.5^\\circ$.)`, `平らな地面の上で、太陽の高さが $${hs}^\\circ$、反対側に雨が降っています。地平線の上に出る虹はどれですか（赤い縁は $42.3^\\circ$ と $50.5^\\circ$）。`],
        a: { type: 'choice', opts: [opts[a], ...opts.filter((_, i) => i !== a)], v: 0 }, hint: ['Compare the height of the Sun with each of the two angles.', '太陽の高さをそれぞれの角度と比べます。'],
        sol: [[`The tops stand at $${n(T1 - hs, 1)}^\\circ$ and $${n(T2 - hs, 1)}^\\circ$.`, `頂上の高さは $${n(T1 - hs, 1)}^\\circ$ と $${n(T2 - hs, 1)}^\\circ$ です。`], [['Both are above the horizon.', 'どちらも地平線の上にあります。'], ['Only the second is positive, so in principle the fainter bow appears alone.', '正になるのは副虹だけなので、原理的には暗い方の虹だけが現れます。'], ['Both lie below the horizon.', 'どちらも地平線の下です。']][a]],
        set: { h: hs, view: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const h = r.int(3, 40), v = (100 * Math.acos(Math.tan(rad(h)) / Math.tan(rad(T1)))) / PI;
        return {
          q: [`The Sun is $${h}^\\circ$ high. What percentage of the full circle of the main bow ($42.3^\\circ$) can be seen from level ground?`, `太陽の高さは $${h}^\\circ$ です。平らな地面から、主虹（$42.3^\\circ$）の円全体の何パーセントが見えますか。`],
          a: { type: 'num', v, unit: ['%', '%'], tol: 0.15 }, hint: ['The bow meets the horizon where $\\cos\\omega = \\tan h/\\tan\\theta$.', '虹が地平線と交わるのは $\\cos\\omega = \\tan h/\\tan\\theta$ のところです。'],
          sol: [[`$\\cos\\omega = \\tan ${h}^\\circ/\\tan 42.3^\\circ = ${f4(Math.tan(rad(h)) / Math.tan(rad(T1)))}$, so $\\omega = ${f2((v * 180) / 100)}^\\circ$.`, `$\\cos\\omega = \\tan ${h}^\\circ/\\tan 42.3^\\circ = ${f4(Math.tan(rad(h)) / Math.tan(rad(T1)))}$ なので $\\omega = ${f2((v * 180) / 100)}^\\circ$ です。`], [`The arc reaches $\\omega$ to each side of the top, which is $\\omega/180^\\circ = ${n(v, 1)}\\%$ of the circle.`, `弧は頂上の両側に $\\omega$ ずつ広がるので、円の $\\omega/180^\\circ = ${n(v, 1)}\\%$ です。`]],
          set: { h, view: 0 },
        };
      }
      const h = r.int(0, 38), v = deg(Math.acos(Math.cos(rad(T1)) / Math.cos(rad(h))));
      return {
        q: [`The Sun is $${h}^\\circ$ high. How many degrees to the left of the direction away from the Sun does the foot of the main bow ($42.3^\\circ$) stand on the horizon?`, `太陽の高さは $${h}^\\circ$ です。主虹（$42.3^\\circ$）の足もとは、地平線の上で、太陽と反対の方角から左へ何度のところにありますか。`],
        a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['For a point on the horizon at azimuth $a$, $\\cos\\theta = \\cos h\\cos a$.', '地平線の上で方位が $a$ だけずれた点では $\\cos\\theta = \\cos h\\cos a$ です。'],
        sol: [[`On the horizon $\\cos 42.3^\\circ = \\cos ${h}^\\circ\\cos a$.`, `地平線の上では $\\cos 42.3^\\circ = \\cos ${h}^\\circ\\cos a$ です。`], [`So $\\cos a = ${f4(Math.cos(rad(T1)) / Math.cos(rad(h)))}$ and $a = ${f2(v)}^\\circ$. The two feet are $${f2(2 * v)}^\\circ$ apart.`, `したがって $\\cos a = ${f4(Math.cos(rad(T1)) / Math.cos(rad(h)))}$、$a = ${f2(v)}^\\circ$ です。2 つの足もとは $${f2(2 * v)}^\\circ$ 離れています。`]],
        set: { h, view: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const [a, b, tx] = r.pick([[1, 3, '\\tfrac13'], [1, 4, '\\tfrac14'], [2, 5, '\\tfrac25'], [1, 5, '\\tfrac15'], [1, 6, '\\tfrac16'], [3, 8, '\\tfrac38'], [1, 8, '\\tfrac18']]), v = deg(Math.atan(Math.tan(rad(T1)) * Math.cos((PI * a) / b)));
        return {
          q: [`From level ground exactly $${tx}$ of the circle of the main bow ($42.3^\\circ$) is above the horizon. How high is the Sun?`, `平らな地面から、主虹（$42.3^\\circ$）の円のちょうど $${tx}$ が地平線の上に見えます。太陽の高さは何度ですか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['Turn $\\cos\\omega = \\tan h/\\tan\\theta$ round.', '$\\cos\\omega = \\tan h/\\tan\\theta$ を逆に使います。'],
          sol: [[`The half arc is $\\omega = 180^\\circ\\cdot ${a}/${b} = ${n((180 * a) / b, 2)}^\\circ$.`, `弧の半分は $\\omega = 180^\\circ\\cdot ${a}/${b} = ${n((180 * a) / b, 2)}^\\circ$ です。`], [`So $\\tan h = \\tan 42.3^\\circ\\cos\\omega = ${f4(Math.tan(rad(v)))}$ and $h = ${f2(v)}^\\circ$.`, `したがって $\\tan h = \\tan 42.3^\\circ\\cos\\omega = ${f4(Math.tan(rad(v)))}$、$h = ${f2(v)}^\\circ$ です。`]],
          set: { h: Math.round(v), view: 0 },
        };
      }
      if (form === 1) {
        const h = r.int(5, 55), d = r.pick([5, 10, 15, 20, 25, 30]), c = (-Math.sin(rad(d)) + Math.sin(rad(h)) * Math.cos(rad(T1))) / (Math.cos(rad(h)) * Math.sin(rad(T1))), v = c >= 1 ? 0 : c <= -1 ? 100 : (100 * Math.acos(c)) / PI;
        return {
          q: [`From a tower you can see rain down to $${d}^\\circ$ below the horizon. The Sun is $${h}^\\circ$ high. What percentage of the circle of the main bow ($42.3^\\circ$) is in view?`, `塔の上から、地平線の $${d}^\\circ$ 下まで雨が見えます。太陽の高さは $${h}^\\circ$ です。主虹（$42.3^\\circ$）の円の何パーセントが見えますか。`],
          a: { type: 'num', v, unit: ['%', '%'], tol: 0.15 }, hint: ['Set the height of a point of the bow equal to $-' + d + '^\\circ$ and solve for $\\cos\\omega$.', '虹の上の点の高さを $-' + d + '^\\circ$ とおき、$\\cos\\omega$ について解きます。'],
          sol: [[`At the lower edge $\\sin(-${d}^\\circ) = \\cos h\\sin\\theta\\cos\\omega - \\sin h\\cos\\theta$, which gives $\\cos\\omega = ${f4(c)}$.`, `見える範囲の下端では $\\sin(-${d}^\\circ) = \\cos h\\sin\\theta\\cos\\omega - \\sin h\\cos\\theta$ なので、$\\cos\\omega = ${f4(c)}$ です。`], [c >= 1 ? 'This is more than $1$: the whole circle is out of view, $0\\%$.' : c <= -1 ? 'This is below $-1$: the whole circle is in view, $100\\%$.' : `So $\\omega = ${f2(deg(Math.acos(c)))}^\\circ$, and $${n(v, 1)}\\%$ of the circle is in view.`, c >= 1 ? '$1$ より大きいので、円はまったく見えず $0\\%$ です。' : c <= -1 ? '$-1$ より小さいので、円全体が見えて $100\\%$ です。' : `したがって $\\omega = ${f2(deg(Math.acos(c)))}^\\circ$ で、円の $${n(v, 1)}\\%$ が見えます。`]],
          set: d === 25 ? { h, view: 1 } : undefined,
        };
      }
      const th = r.pick([40, 42, 45, 50]);
      return {
        q: [`A bow stands at the angle $${th}^\\circ$. Write the share of its circle seen from level ground as a function of the height $h$ of the Sun, in radians, for $0 \\le h < ${th}^\\circ$.`, `角度 $${th}^\\circ$ の虹があります。平らな地面から見える円の割合を、太陽の高さ $h$（ラジアン、$0 \\le h < ${th}^\\circ$）の関数で書いてください。`],
        a: { type: 'expr', v: `acos(tan(h)/tan(${th}*pi/180))/pi`, vars: ['h'], dom: { h: [0.02, rad(th) - 0.05] }, lhs: ['$s(h) =$', '$s(h) =$'] }, hint: ['Find the angle $\\omega$ at which the bow meets the horizon.', '虹が地平線と交わる角 $\\omega$ を求めます。'],
        sol: [['Height zero means $\\cos h\\sin\\theta\\cos\\omega = \\sin h\\cos\\theta$, so $\\cos\\omega = \\tan h/\\tan\\theta$.', '高さが $0$ になる条件は $\\cos h\\sin\\theta\\cos\\omega = \\sin h\\cos\\theta$ で、$\\cos\\omega = \\tan h/\\tan\\theta$ です。'], [`The share is $\\omega/\\pi = \\tfrac1\\pi\\arccos(\\tan h/\\tan ${th}^\\circ)$: one half at sunset, falling to zero at $h = ${th}^\\circ$.`, `割合は $\\omega/\\pi = \\tfrac1\\pi\\arccos(\\tan h/\\tan ${th}^\\circ)$ です。日没には半分で、$h = ${th}^\\circ$ で $0$ になります。`]],
        set: { view: 0 },
      };
    },
  ];

  /* ---------------- 3. ice ---------------- */
  const ICE = [['red', '赤い', 1.3078], ['green', '緑の', 1.3108], ['violet', '紫の', 1.3192]];
  Q['rh-halo'] = [
    (r) => {
      const form = r.int(0, 2), [en, ja, m] = r.pick(ICE);
      if (form === 0) {
        const A = r.pick([60, 90]), v = 2 * deg(Math.asin(m * Math.sin(rad(A / 2)))) - A;
        return {
          q: [`What is the least angle through which ice bends ${en} light ($n = ${m}$) when the two faces make an angle of $${A}^\\circ$?`, `2 つの面のなす角が $${A}^\\circ$ のとき、氷が${ja}光（$n = ${m}$）を曲げる最小の角度は何度ですか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['$D_{\\min} = 2\\arcsin(n\\sin\\tfrac A2) - A$.', '$D_{\\min} = 2\\arcsin(n\\sin\\tfrac A2) - A$ です。'],
          sol: [[`$n\\sin ${A / 2}^\\circ = ${f4(m * Math.sin(rad(A / 2)))}$, whose arcsine is $${f2((v + A) / 2)}^\\circ$.`, `$n\\sin ${A / 2}^\\circ = ${f4(m * Math.sin(rad(A / 2)))}$ で、その逆正弦は $${f2((v + A) / 2)}^\\circ$ です。`], [`So $D_{\\min} = ${f2(v + A)}^\\circ - ${A}^\\circ = ${f2(v)}^\\circ$, the radius of the ${A === 60 ? 'common inner' : 'rare outer'} ring.`, `したがって $D_{\\min} = ${f2(v + A)}^\\circ - ${A}^\\circ = ${f2(v)}^\\circ$ で、${A === 60 ? 'よく見える内側の' : 'まれにしか見えない外側の'}輪の半径です。`]],
          set: { faces: A === 60 ? 0 : 1, w: 90 },
        };
      }
      if (form === 1) {
        const i = r.int(35, 75), r1 = deg(Math.asin(Math.sin(rad(i)) / m)), v = 60 - r1;
        return {
          q: [`A ray of ${en} light ($n = ${m}$) enters a side face of an ice crystal at $i = ${i}^\\circ$. At what angle to the normal does it reach the second face, which makes $60^\\circ$ with the first?`, `${ja}光（$n = ${m}$）が入射角 $i = ${i}^\\circ$ で氷の側面に入ります。1 つ目の面と $60^\\circ$ をなす 2 つ目の面には、法線から何度の角度で当たりますか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['Inside a wedge the two angles add up to the angle of the wedge.', 'くさびの中では、2 つの角の和がくさびの角になります。'],
          sol: [[`Snell’s law gives $r_1 = \\arcsin(\\sin ${i}^\\circ/${m}) = ${f2(r1)}^\\circ$.`, `スネルの法則から $r_1 = \\arcsin(\\sin ${i}^\\circ/${m}) = ${f2(r1)}^\\circ$ です。`], [`The two inner angles add up to $60^\\circ$, so $r_2 = ${f2(v)}^\\circ$.`, `中の 2 つの角の和は $60^\\circ$ なので、$r_2 = ${f2(v)}^\\circ$ です。`]],
          set: { faces: 0, i },
        };
      }
      const qs = [
        [['Thin plates of ice fall flat through still air. What appears?', '薄い板状の氷の結晶が、静かな空気の中を水平に落ちています。何が見えますか。'], [['Two bright spots beside the Sun', '太陽の左右に 2 つの明るい点'], ['An even ring round the Sun', '太陽のまわりの一様な輪'], ['A bow opposite the Sun', '太陽の反対側の虹'], ['Nothing at all', '何も見えない']], ['Only the upright side faces can act as a $60^\\circ$ wedge, so the light is bent sideways: sun dogs.', '$60^\\circ$ のくさびとして働くのは立った側面だけなので、光は横に曲げられます。これが幻日です。'], { w: 3, faces: 0 }],
        [['Crystals lie every which way. What does the sky look like just inside the $22^\\circ$ ring?', '結晶があらゆる向きに散らばっています。$22^\\circ$ の輪のすぐ内側の空はどう見えますか。'], [['Darker than outside', '外側より暗い'], ['Brighter than outside', '外側より明るい'], ['Exactly as bright', '同じ明るさ'], ['Violet', '紫色']], ['No light is bent by less than the least angle, so none arrives from there.', '最小の角度より小さく曲がる光はないので、そこからは光が届きません。'], { w: 90, faces: 0 }],
        [['Which color forms the inner edge of the ring?', '輪の内縁は何色ですか。'], [['Red', '赤'], ['Violet', '紫'], ['Green', '緑'], ['Blue', '青']], ['Red has the smallest index in ice and so the smallest least bend.', '氷の屈折率は赤で最も小さく、最小の曲がりも最も小さくなります。'], { w: 90, faces: 0 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Think of the least bend, and of which faces stand upright.', '最小の曲がりと、どの面が立っているかを考えます。'], sol: [why, ['The computed sky in the figure shows it.', '図の計算した空で確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 2), [en, ja, m] = r.pick(ICE);
      if (form === 0) {
        const i = r.int(20, 85), r1 = Math.asin(Math.sin(rad(i)) / m), r2 = rad(60) - r1, e = Math.asin(m * Math.sin(r2)), v = i + deg(e) - 60;
        return {
          q: [`${en[0].toUpperCase() + en.slice(1)} light ($n = ${m}$) enters a $60^\\circ$ wedge of ice at $i = ${i}^\\circ$. Through what angle $D$ is it bent?`, `${ja}光（$n = ${m}$）が $60^\\circ$ の氷のくさびに $i = ${i}^\\circ$ で入ります。光は何度曲がりますか。$D$ を求めてください。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['Follow the ray: $r_1$, then $r_2 = 60^\\circ - r_1$, then $e$.', '光線を順に追います。$r_1$、$r_2 = 60^\\circ - r_1$、そして $e$ です。'],
          sol: [[`Inside, $r_1 = ${f2(deg(r1))}^\\circ$ and $r_2 = 60^\\circ - r_1 = ${f2(deg(r2))}^\\circ$.`, `中では $r_1 = ${f2(deg(r1))}^\\circ$、$r_2 = 60^\\circ - r_1 = ${f2(deg(r2))}^\\circ$ です。`], [`It leaves at $\\sin e = ${m}\\sin ${f2(deg(r2))}^\\circ$, so $e = ${f2(deg(e))}^\\circ$.`, `$\\sin e = ${m}\\sin ${f2(deg(r2))}^\\circ$ から $e = ${f2(deg(e))}^\\circ$ で出ていきます。`], [`The bend is $i + e - 60^\\circ = ${f2(v)}^\\circ$, never less than the least bend of $${f2(2 * deg(Math.asin(m / 2)) - 60)}^\\circ$.`, `曲がりは $i + e - 60^\\circ = ${f2(v)}^\\circ$ で、最小値 $${f2(2 * deg(Math.asin(m / 2)) - 60)}^\\circ$ を下回りません。`]],
          set: { faces: 0, i },
        };
      }
      if (form === 1) {
        const A = r.pick([60, 90]), v = deg(Math.asin(m * Math.sin(rad(A) - Math.asin(1 / m))));
        return {
          q: [`Below which angle of incidence can ${en} light ($n = ${m}$) no longer leave through the second face of a $${A}^\\circ$ wedge of ice?`, `${ja}光（$n = ${m}$）が $${A}^\\circ$ の氷のくさびの 2 つ目の面から出られなくなるのは、入射角が何度より小さいときですか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['At the limit the ray meets the second face at the angle of total reflection, $\\sin r_2 = 1/n$.', '限界では、2 つ目の面に全反射の角 $\\sin r_2 = 1/n$ で当たります。'],
          sol: [[`Total reflection starts at $r_2 = \\arcsin(1/${m}) = ${f2(deg(Math.asin(1 / m)))}^\\circ$.`, `全反射は $r_2 = \\arcsin(1/${m}) = ${f2(deg(Math.asin(1 / m)))}^\\circ$ から始まります。`], [`Then $r_1 = ${A}^\\circ - r_2 = ${f2(A - deg(Math.asin(1 / m)))}^\\circ$ and $\\sin i = ${m}\\sin r_1$, so $i = ${f2(v)}^\\circ$.`, `このとき $r_1 = ${A}^\\circ - r_2 = ${f2(A - deg(Math.asin(1 / m)))}^\\circ$、$\\sin i = ${m}\\sin r_1$ から $i = ${f2(v)}^\\circ$ です。`]],
          set: { faces: A === 60 ? 0 : 1, i: Math.round(v) },
        };
      }
      const h = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]), v = Math.sqrt(m * m - Math.sin(rad(h)) ** 2) / Math.cos(rad(h));
      return {
        q: [`The Sun is $${h}^\\circ$ high and ice plates lie flat. What effective index $n_h$ decides how far ${en} light ($n = ${m}$) is bent sideways?`, `太陽の高さは $${h}^\\circ$ で、板状の氷の結晶が水平に浮かんでいます。${ja}光（$n = ${m}$）が横に曲がる大きさを決める実効的な屈折率 $n_h$ はいくつですか。`],
        a: { type: 'num', v }, hint: ['$n_h = \\sqrt{n^2-\\sin^2h}/\\cos h$.', '$n_h = \\sqrt{n^2-\\sin^2h}/\\cos h$ です。'],
        sol: [[`$n^2 - \\sin^2 ${h}^\\circ = ${f4(m * m - Math.sin(rad(h)) ** 2)}$ and $\\cos ${h}^\\circ = ${f4(Math.cos(rad(h)))}$.`, `$n^2 - \\sin^2 ${h}^\\circ = ${f4(m * m - Math.sin(rad(h)) ** 2)}$、$\\cos ${h}^\\circ = ${f4(Math.cos(rad(h)))}$ です。`], [`So $n_h = ${f4(v)}$. It is larger than $n$, which is why sun dogs move outward as the Sun climbs.`, `したがって $n_h = ${f4(v)}$ です。$n$ より大きいので、太陽が高くなると幻日は外側へ動きます。`]],
        set: { h, w: 3, faces: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const D = r.int(12, 35), A = 60, v = Math.sin(rad((D + A) / 2)) / Math.sin(rad(A / 2));
        return {
          q: [`On another planet the clouds hold six-sided crystals of an unknown substance, and a ring appears $${D}^\\circ$ from its sun. What is the refractive index of the crystals?`, `別の惑星の雲に、正体不明の物質の六角柱の結晶があり、その太陽から $${D}^\\circ$ のところに輪が見えます。結晶の屈折率はいくつですか。`],
          a: { type: 'num', v }, hint: ['Solve $D_{\\min} = 2\\arcsin(n\\sin30^\\circ) - 60^\\circ$ for $n$.', '$D_{\\min} = 2\\arcsin(n\\sin30^\\circ) - 60^\\circ$ を $n$ について解きます。'],
          sol: [[`$\\arcsin(n/2) = (${D}^\\circ + 60^\\circ)/2 = ${n((D + 60) / 2, 1)}^\\circ$.`, `$\\arcsin(n/2) = (${D}^\\circ + 60^\\circ)/2 = ${n((D + 60) / 2, 1)}^\\circ$ です。`], [`So $n = 2\\sin ${n((D + 60) / 2, 1)}^\\circ = ${f4(v)}$. Measuring a halo measures the substance.`, `したがって $n = 2\\sin ${n((D + 60) / 2, 1)}^\\circ = ${f4(v)}$ です。暈を測れば物質の屈折率がわかります。`]],
        };
      }
      if (form === 1) {
        const m = r.pick([1.2, 1.31, 1.35, 1.4, 1.45, 1.5, 1.55, 1.6, 1.7]), v = 2 * deg(Math.asin(1 / m));
        return {
          q: [`Crystals of index $n = ${m}$ can have wedges of any angle $A$. Above which $A$, in degrees, can no light pass through both faces?`, `屈折率 $n = ${m}$ の結晶にいろいろな角 $A$ のくさびがあるとします。$A$ が何度を超えると、2 つの面を通り抜ける光がなくなりますか。`],
          a: { type: 'num', v, unit: DG, tol: TOL }, hint: ['Light passes only if $n\\sin\\tfrac A2 \\le 1$.', '光が通るのは $n\\sin\\tfrac A2 \\le 1$ のときだけです。'],
          sol: [[`At the limit $\\sin\\tfrac A2 = 1/${m} = ${f4(1 / m)}$.`, `限界では $\\sin\\tfrac A2 = 1/${m} = ${f4(1 / m)}$ です。`], [`So $A = 2\\cdot ${f2(v / 2)}^\\circ = ${f2(v)}^\\circ$. The neighboring sides of a hexagon, at $120^\\circ$, are ${v < 120 ? 'beyond it' : 'still within it'}.`, `したがって $A = 2\\cdot ${f2(v / 2)}^\\circ = ${f2(v)}^\\circ$ です。六角形の隣り合う側面の $120^\\circ$ は、この限界${v < 120 ? 'を超えています。' : 'の内側です。'}`]],
        };
      }
      if (form === 2) {
        const h = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]), m = 1.3078, N = Math.sqrt(m * m - Math.sin(rad(h)) ** 2) / Math.cos(rad(h)), az = 2 * deg(Math.asin(N / 2)) - 60, v = deg(Math.acos(Math.sin(rad(h)) ** 2 + Math.cos(rad(h)) ** 2 * Math.cos(rad(az))));
        return {
          q: [`The Sun is $${h}^\\circ$ high. How many degrees from the Sun do the red edges of the sun dogs stand ($n = 1.3078$)?`, `太陽の高さは $${h}^\\circ$ です。幻日の赤い縁（$n = 1.3078$）は太陽から何度離れていますか。`],
          a: { type: 'num', v, unit: DG, tol: 0.08 }, hint: ['First the turn in azimuth with $n_h$ in place of $n$, then the angle between two directions of equal height.', 'まず $n$ の代わりに $n_h$ を使って方位の差を求め、次に同じ高さの 2 方向の間の角を求めます。'],
          sol: [[`$n_h = \\sqrt{n^2-\\sin^2 ${h}^\\circ}/\\cos ${h}^\\circ = ${f4(N)}$.`, `$n_h = \\sqrt{n^2-\\sin^2 ${h}^\\circ}/\\cos ${h}^\\circ = ${f4(N)}$ です。`], [`The turn in azimuth is $a = 2\\arcsin(n_h/2) - 60^\\circ = ${f2(az)}^\\circ$.`, `方位の差は $a = 2\\arcsin(n_h/2) - 60^\\circ = ${f2(az)}^\\circ$ です。`], [`The angle in the sky follows from $\\cos D = \\sin^2h + \\cos^2h\\cos a$: $D = ${f2(v)}^\\circ$, outside the ring of $21.67^\\circ$.`, `空での角度は $\\cos D = \\sin^2h + \\cos^2h\\cos a$ から $D = ${f2(v)}^\\circ$ で、$21.67^\\circ$ の輪の外側です。`]],
          set: { h, w: 3, faces: 0 },
        };
      }
      const A = r.pick([60, 90]);
      return {
        q: [`Write the least bend of a $${A}^\\circ$ wedge, in radians, as a function of the refractive index $n$.`, `$${A}^\\circ$ のくさびの最小の曲がりを、屈折率 $n$ の関数としてラジアンで書いてください。`],
        a: { type: 'expr', v: A === 60 ? '2*asin(n/2)-pi/3' : '2*asin(n/sqrt(2))-pi/2', vars: ['n'], dom: { n: A === 60 ? [1.05, 1.9] : [1.02, 1.4] }, lhs: ['$D_{\\min}(n) =$', '$D_{\\min}(n) =$'] }, hint: ['Put the symmetric ray, $r = A/2$, into Snell’s law.', '左右対称な光線 $r = A/2$ をスネルの法則に入れます。'],
        sol: [[`On the symmetric ray $\\sin i = n\\sin ${A / 2}^\\circ = ${A === 60 ? 'n/2' : 'n/\\sqrt2'}$ and $D = 2i - A$.`, `左右対称な光線では $\\sin i = n\\sin ${A / 2}^\\circ = ${A === 60 ? 'n/2' : 'n/\\sqrt2'}$、$D = 2i - A$ です。`], [A === 60 ? 'So $D_{\\min} = 2\\arcsin(n/2) - \\pi/3$, which vanishes for $n = 1$, as it must.' : 'So $D_{\\min} = 2\\arcsin(n/\\sqrt2) - \\pi/2$, which vanishes for $n = 1$, as it must.', A === 60 ? 'したがって $D_{\\min} = 2\\arcsin(n/2) - \\pi/3$ です。$n = 1$ ではたしかに $0$ になります。' : 'したがって $D_{\\min} = 2\\arcsin(n/\\sqrt2) - \\pi/2$ です。$n = 1$ ではたしかに $0$ になります。']],
        set: { faces: A === 60 ? 0 : 1 },
      };
    },
  ];
})();
