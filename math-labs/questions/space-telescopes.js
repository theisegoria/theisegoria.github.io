'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, AS = 206265, SB = 5.670374e-8;

  /* ---------------- st-unfold ---------------- */
  Q['st-unfold'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([1, 1.5, 2, 3, 3.5, 4.5, 5]), D = r.pick([1.3, 2.4, 3.8, 6.1, 6.5, 8, 10]), th = lam * 1e-6 / D * AS;
        return {
          q: [`A telescope mirror is $${n(D, 1)}$ m wide and collects light of wavelength $${n(lam, 1)}\\ \\mu$m. About how small an angle $\\lambda/D$ can it make out? In arcseconds (1 radian is $206\\,265$ arcseconds).`, `望遠鏡の鏡の幅は $${n(D, 1)}$ m で、波長 $${n(lam, 1)}\\ \\mu$m の光を集めます。見分けられる角度 $\\lambda/D$ はおよそいくらですか。秒角で答えてください（1 ラジアンは $206\\,265$ 秒角です）。`],
          a: { type: 'num', v: th, rel: 0.01, unit: ['arcsec', '秒角'] },
          hint: ['Divide the wavelength by the width, both in meters, then convert radians to arcseconds.', '波長と幅をどちらも m にして割り、ラジアンを秒角に直します。'],
          sol: [[`$\\lambda/D = ${n(lam, 1)}\\times10^{-6}/${n(D, 1)} = ${sig(lam * 1e-6 / D, 3)}$ radian.`, `$\\lambda/D = ${n(lam, 1)}\\times10^{-6}/${n(D, 1)} = ${sig(lam * 1e-6 / D, 3)}$ ラジアンです。`], [`Times $206\\,265$ gives $${sig(th, 3)}$ arcseconds. A wider mirror or a shorter wavelength makes this smaller.`, `$206\\,265$ を掛けて $${sig(th, 3)}$ 秒角です。鏡が広いほど、波長が短いほど、この角度は小さくなります。`]],
          set: { s: 7, light: 1 },
        };
      }
      if (form === 1) {
        const k = r.pick([12, 15, 18, 7, 36]), a = r.pick([1.32, 1.32, 1.0, 1.44, 1.8]), A = k * Math.sqrt(3) / 2 * a * a;
        return {
          q: [`A mirror is made of $${k}$ hexagons, each $${n(a, 2)}$ m between opposite flat edges. What is its total area? In square meters.`, `鏡は $${k}$ 枚の六角形でできていて、それぞれ向かい合う辺の間が $${n(a, 2)}$ m です。面積の合計はいくらですか。m² で答えてください。`],
          a: { type: 'num', v: A, rel: 0.006, unit: ['m²', 'm²'] },
          hint: ['A hexagon of width $a$ across the flats has area $\\tfrac{\\sqrt3}{2}a^2$.', '向かい合う辺の間が $a$ の六角形の面積は $\\tfrac{\\sqrt3}{2}a^2$ です。'],
          sol: [[`One hexagon: $0.8660\\times${n(a, 2)}^2 = ${n(A / k, 3)}$ m².`, `1 枚は $0.8660\\times${n(a, 2)}^2 = ${n(A / k, 3)}$ m² です。`], [`$${k}$ of them: $${n(A, 2)}$ m².`, `$${k}$ 枚で $${n(A, 2)}$ m² です。`]],
          ...(a === 1.32 && k >= 12 && k <= 18 ? { set: { s: k === 12 ? 5 : k === 15 ? 6 : 7 } } : {}),
        };
      }
      return {
        q: ['Which part has to be in place before the camera sees any image at all?', 'カメラに像ができるために、まず所定の位置に必要なのはどれですか。'],
        a: { type: 'choice', opts: [['The secondary mirror', '副鏡'], ['Both wings of the main mirror', '主鏡の 2 枚の翼'], ['All five sunshield sheets', 'サンシールドの 5 枚の膜'], ['The tower', '塔']], v: 0 },
        hint: ['Follow a ray after it leaves the main mirror.', '主鏡で反射した後の光線をたどってください。'],
        sol: [['The main mirror sends light forward, away from the camera. Only the secondary mirror turns it back through the central hole.', '主鏡は光を前へ、カメラから遠ざかる向きに送ります。中央の穴へ送り返すのは副鏡です。'], ['The center twelve segments then already form an image. The wings make it brighter and sharper, and the shield makes it dark and cold enough to use.', 'すると中央の 12 枚だけで像ができます。翼は像を明るく鋭くし、サンシールドは観測に使えるだけの暗さと低い温度をつくります。']],
        set: { s: 5, light: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const f = r.pick([131.4, 57.6, 38, 80, 100]), th = r.pick([1, 2, 5, 10, 30]), mm = f * th / AS * 1000;
        return {
          q: [`A telescope behaves like a single mirror of focal length $${n(f, 1)}$ m. Two stars are $${th}$ arcsecond${th > 1 ? 's' : ''} apart. How far apart are their images on the camera? In millimeters.`, `望遠鏡全体は、焦点距離 $${n(f, 1)}$ m の 1 枚の鏡と同じ働きをします。2 つの星が $${th}$ 秒角離れています。カメラの上で像はどれだけ離れますか。mm で答えてください。`],
          a: { type: 'num', v: mm, rel: 0.006, unit: ['mm', 'mm'] },
          hint: ['Distance on the camera is focal length times the angle in radians.', 'カメラ上の距離は、焦点距離にラジアンで測った角度を掛けたものです。'],
          sol: [[`The angle is $${th}/206\\,265 = ${sig(th / AS, 3)}$ radian.`, `角度は $${th}/206\\,265 = ${sig(th / AS, 3)}$ ラジアンです。`], [`$${n(f, 1)}\\times ${sig(th / AS, 3)} = ${sig(mm / 1000, 3)}$ m, which is $${sig(mm, 3)}$ mm.`, `$${n(f, 1)}\\times ${sig(th / AS, 3)} = ${sig(mm / 1000, 3)}$ m、つまり $${sig(mm, 3)}$ mm です。`]],
        };
      }
      if (form === 1) {
        const D1 = r.pick([0.85, 2.4, 1.3, 3.5]), D2 = r.pick([6.5, 8, 10]), k = (D2 / D1) ** 2;
        return {
          q: [`An old space telescope has a round mirror $${n(D1, 2)}$ m across, a new one a mirror $${n(D2, 1)}$ m across. How many times more light does the new one collect from the same star?`, `古い宇宙望遠鏡の鏡は直径 $${n(D1, 2)}$ m の円、新しい方は直径 $${n(D2, 1)}$ m です。同じ星から、新しい方は何倍の光を集めますか。`],
          a: { type: 'num', v: k, rel: 0.01 },
          hint: ['Light collected goes with area, and area with the square of the width.', '集まる光は面積に比例し、面積は幅の 2 乗に比例します。'],
          sol: [[`$(${n(D2, 1)}/${n(D1, 2)})^2 = ${n(D2 / D1, 3)}^2 = ${sig(k, 3)}$.`, `$(${n(D2, 1)}/${n(D1, 2)})^2 = ${n(D2 / D1, 3)}^2 = ${sig(k, 3)}$ です。`], [`The blur also shrinks, by a factor of $${n(D2 / D1, 2)}$, so the light lands on fewer pixels.`, `ぼけの幅も $${n(D2 / D1, 2)}$ 分の 1 になるので、光はより少ない画素に集まります。`]],
        };
      }
      const R = r.pick([15.88, 12, 8, 20]), d = r.step(0.5, 3, 0.1), s = d * d / (2 * R) * 1000;
      return {
        q: [`A main mirror is a shallow dish of radius of curvature $${n(R, 2)}$ m. By how much is its surface forward of the center at a distance $${n(d, 1)}$ m from the axis? Use $x\\approx r^2/2R$; in millimeters.`, `主鏡は曲率半径 $${n(R, 2)}$ m の浅い皿です。軸から $${n(d, 1)}$ m のところで、面は中心よりどれだけ前に出ていますか。$x\\approx r^2/2R$ を使い、mm で答えてください。`],
        a: { type: 'num', v: s, rel: 0.01, unit: ['mm', 'mm'] },
        hint: ['Square the distance and divide by twice the radius of curvature.', '距離を 2 乗し、曲率半径の 2 倍で割ります。'],
        sol: [[`$x = ${n(d, 1)}^2/(2\\times${n(R, 2)}) = ${sig(s / 1000, 3)}$ m $= ${sig(s, 3)}$ mm.`, `$x = ${n(d, 1)}^2/(2\\times${n(R, 2)}) = ${sig(s / 1000, 3)}$ m $= ${sig(s, 3)}$ mm です。`], ['It must be held to a few tens of nanometers, a millionth of this depth.', 'この深さの 100 万分の 1 ほど、数十ナノメートルの精度で保たなければなりません。']],
        set: { s: 7 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const R1 = r.pick([15.88, 12, 16]), d = Number((R1 / 2 * r.pick([0.86, 0.88, 0.9, 0.903])).toFixed(3)), R2 = r.pick([1.779, 1.5, 2]), s = R1 / 2 - d, f2 = R2 / 2, si = 1 / (1 / s - 1 / f2);
        if (!(si > 0.5 && si < 60)) { const s2 = 0.771, si2 = 1 / (1 / s2 - 1 / 0.8895), F2 = 7.94 * si2 / s2; return mk(15.88, 7.169, 1.779, s2, si2, F2); }
        return mk(R1, d, R2, s, si, R1 / 2 * si / s);
      }
      const lam = r.pick([2, 3, 5]), sep = r.pick([0.05, 0.1, 0.15, 0.2]), D = lam * 1e-6 / (sep / AS);
      return {
        q: [`A planet circles its star at an angle of $${n(sep, 2)}$ arcseconds. Taking the finest detail as $\\lambda/D$, how wide must a mirror be to separate the two at a wavelength of $${lam}\\ \\mu$m? In meters.`, `ある惑星は、恒星から $${n(sep, 2)}$ 秒角離れたところを回っています。見分けられる細かさを $\\lambda/D$ とすると、波長 $${lam}\\ \\mu$m で両者を見分けるには、鏡の幅はどれだけ必要ですか。m で答えてください。`],
        a: { type: 'num', v: D, rel: 0.01, unit: ['m', 'm'] },
        hint: ['Turn the angle into radians and solve $\\theta=\\lambda/D$ for $D$.', '角度をラジアンに直し、$\\theta=\\lambda/D$ を $D$ について解きます。'],
        sol: [[`$\\theta = ${n(sep, 2)}/206\\,265 = ${sig(sep / AS, 3)}$ radian.`, `$\\theta = ${n(sep, 2)}/206\\,265 = ${sig(sep / AS, 3)}$ ラジアンです。`], [`$D = \\lambda/\\theta = ${lam}\\times10^{-6}/${sig(sep / AS, 3)} = ${sig(D, 3)}$ m.`, `$D = \\lambda/\\theta = ${lam}\\times10^{-6}/${sig(sep / AS, 3)} = ${sig(D, 3)}$ m です。`], [D > 6.5 ? 'That is wider than a 6.5 m mirror, so the pair would blur into one.' : 'A 6.5 m mirror is wide enough, although the glare of the star is a second and harder problem.', D > 6.5 ? 'これは 6.5 m の鏡より広いので、2 つは 1 つにぼけてしまいます。' : '6.5 m の鏡なら足ります。ただし、恒星のまぶしさという、もっと難しい問題が残ります。']],
      };
      function mk(R1, d, R2, s, si, F) {
        return {
          q: [`A main mirror has radius of curvature $${n(R1, 2)}$ m. A convex second mirror of radius $${n(R2, 3)}$ m stands $${n(d, 3)}$ m in front of it. What focal length do the two together have? In meters.`, `主鏡の曲率半径は $${n(R1, 2)}$ m です。その $${n(d, 3)}$ m 手前に、曲率半径 $${n(R2, 3)}$ m の凸面の第 2 の鏡があります。2 枚を合わせた焦点距離はいくらですか。m で答えてください。`],
          a: { type: 'num', v: F, rel: 0.02, unit: ['m', 'm'] },
          hint: ['The light would meet a distance $s = R_1/2 - d$ behind the second mirror; that mirror moves the meeting point out to $s\'$, with $1/s\' = 1/s - 2/R_2$.', '光は第 2 の鏡の後ろ $s = R_1/2 - d$ に集まるはずでした。この鏡は、$1/s\' = 1/s - 2/R_2$ で決まる $s\'$ まで集まる点を遠ざけます。'],
          sol: [[`$s = ${n(R1 / 2, 3)} - ${n(d, 3)} = ${n(s, 4)}$ m and $1/s' = ${n(1 / s, 4)} - ${n(2 / R2, 4)}$, so $s' = ${sig(si, 3)}$ m.`, `$s = ${n(R1 / 2, 3)} - ${n(d, 3)} = ${n(s, 4)}$ m、$1/s' = ${n(1 / s, 4)} - ${n(2 / R2, 4)}$ なので、$s' = ${sig(si, 3)}$ m です。`], [`The image is enlarged $s'/s = ${sig(si / s, 3)}$ times, so $f = ${n(R1 / 2, 3)}\\times ${sig(si / s, 3)} = ${sig(F, 3)}$ m.`, `像は $s'/s = ${sig(si / s, 3)}$ 倍に拡大されるので、$f = ${n(R1 / 2, 3)}\\times ${sig(si / s, 3)} = ${sig(F, 3)}$ m です。`], ['A short tube behaves like a very long telescope.', '短い筒が、とても長い望遠鏡と同じ働きをします。']],
          set: { s: 7, light: 1 },
        };
      }
    },
  ];

  /* ---------------- st-phasing ---------------- */
  Q['st-phasing'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const p = r.step(20, 900, 10);
        return {
          q: [`One segment stands $${p}$ nm too far back. How much farther does its light travel than the light of its neighbors? In nm.`, `1 枚の鏡が $${p}$ nm だけ後ろにあります。その光は、隣の鏡の光よりどれだけ長い道を進みますか。nm で答えてください。`],
          a: { type: 'num', v: 2 * p, rel: 0.001, unit: ['nm', 'nm'] },
          hint: ['The light goes to the mirror and comes back.', '光は鏡まで行って、戻ってきます。'],
          sol: [[`There and back: $2\\times${p} = ${2 * p}$ nm.`, `往復なので $2\\times${p} = ${2 * p}$ nm です。`], ['Mirrors double every height error, which is why they must be set twice as well as the image needs.', '鏡では高さの誤差が 2 倍になって効きます。だから像に必要な精度の 2 倍の細かさで合わせます。']],
        };
      }
      if (form === 1) {
        const N = r.pick([6, 18, 36, 7, 19]);
        return {
          q: [`$${N}$ equal segments are stacked on one star. How many times brighter is the center when all their waves are in step than when the waves are unrelated?`, `同じ大きさの $${N}$ 枚の鏡が、1 つの星に重ねてあります。波の足並みがそろったとき、中心はばらばらのときの何倍明るくなりますか。`],
          a: { type: 'int', v: N },
          hint: ['In step, the amplitudes add first and are squared afterwards. Unrelated, the brightnesses add.', '足並みがそろえば、振幅を足してから 2 乗します。ばらばらなら、明るさを足します。'],
          sol: [[`In step: amplitude $${N}$, brightness $${N}^2 = ${N * N}$. Unrelated: brightness $${N}$.`, `そろったとき：振幅は $${N}$、明るさは $${N}^2 = ${N * N}$ です。ばらばらのとき：明るさは $${N}$ です。`], [`The ratio is $${N}$. No light is created: it is taken from the edges of the image and put in the middle.`, `比は $${N}$ です。光が増えたわけではなく、像の周りから中央へ移ったのです。`]],
          ...(N === 18 ? { set: { tilt: 0, pist: 0 } } : {}),
        };
      }
      return {
        q: ['The 18 spots of a star have been stacked exactly, but the segments are not yet level. How sharp is the picture?', '星の 18 個の像をぴったり重ねましたが、鏡の高さはまだそろっていません。像の鋭さはどれくらいですか。'],
        a: { type: 'choice', opts: [['No sharper than one segment alone', '鏡 1 枚のときと同じ程度'], ['As sharp as a mirror of the full width', '全体の幅をもつ鏡と同じ'], ['Eighteen times sharper than one segment', '鏡 1 枚の 18 倍'], ['There is no image at all', '像はまったくできない']], v: 0 },
        hint: ['Sharpness comes from waves interfering across the whole width.', '鋭さは、全体の幅にわたる波の干渉から生まれます。'],
        sol: [['Without a fixed relation between the waves, stacking adds only brightness.', '波の間に決まった関係がなければ、重ねても増えるのは明るさだけです。'], ['The blur stays about $\\lambda/d$ with $d$ the width of one segment. Leveling the segments shrinks it to $\\lambda/D$.', 'ぼけは鏡 1 枚の幅 $d$ で決まる $\\lambda/d$ のままです。高さをそろえると $\\lambda/D$ に縮みます。']],
        set: { tilt: 0, pist: 400 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const s = r.pick([20, 30, 40, 50, 60, 75, 80, 100, 120]), lam = r.pick([1, 1.1, 2, 3, 3.6, 5]), S = Math.exp(-((4 * PI * s * 1e-9 / (lam * 1e-6)) ** 2));
        return {
          q: [`Segments have random height errors of $${s}$ nm rms. By what factor $e^{-(4\\pi\\sigma/\\lambda)^2}$ is the peak lowered at a wavelength of $${n(lam, 1)}\\ \\mu$m?`, `鏡の高さに、二乗平均平方根で $${s}$ nm のでたらめな誤差があります。波長 $${n(lam, 1)}\\ \\mu$m で、中心の明るさは $e^{-(4\\pi\\sigma/\\lambda)^2}$ により何倍になりますか。`],
          a: { type: 'num', v: S, tol: 0.006 },
          hint: ['Put $\\sigma$ and $\\lambda$ in the same unit and work out $4\\pi\\sigma/\\lambda$ first.', '$\\sigma$ と $\\lambda$ の単位をそろえ、まず $4\\pi\\sigma/\\lambda$ を計算します。'],
          sol: [[`$4\\pi\\sigma/\\lambda = 12.566\\times${s}/${n(lam * 1000, 0)} = ${n(4 * PI * s / (lam * 1000), 4)}$.`, `$4\\pi\\sigma/\\lambda = 12.566\\times${s}/${n(lam * 1000, 0)} = ${n(4 * PI * s / (lam * 1000), 4)}$ です。`], [`$e^{-${n((4 * PI * s / (lam * 1000)) ** 2, 4)}} = ${n(S, 3)}$. ${S >= 0.8 ? 'That passes the usual mark of 0.8 for a sharp image.' : 'That falls short of the usual mark of 0.8 for a sharp image.'}`, `$e^{-${n((4 * PI * s / (lam * 1000)) ** 2, 4)}} = ${n(S, 3)}$ です。${S >= 0.8 ? '鋭い像の目安とされる 0.8 を満たします。' : '鋭い像の目安とされる 0.8 に届きません。'}`]],
          set: { tilt: 0, pist: s, lam },
        };
      }
      const lam = r.pick([1, 2, 3, 4, 5]), N = 18, half = r.int(1, 6), S = ((N - 2 * half) / N) ** 2;
      return {
        q: [`All 18 segments are level except $${half}$, which ${half > 1 ? 'stand' : 'stands'} exactly a quarter of a wavelength too far back. What is the Strehl ratio?`, `18 枚のうち $${half}$ 枚だけが、ちょうど 4 分の 1 波長だけ後ろにあり、残りはそろっています。ストレール比はいくらですか。`],
        a: { type: 'num', v: S, tol: 0.004 },
        hint: ['A quarter wavelength back means half a wavelength late: those waves count as $-1$.', '4 分の 1 波長の後退は半波長の遅れになります。その波は $-1$ として数えます。'],
        sol: [[`The amplitudes add to $${N - half} - ${half} = ${N - 2 * half}$ out of $18$.`, `振幅の和は、$18$ のうち $${N - half} - ${half} = ${N - 2 * half}$ です。`], [`$S = (${N - 2 * half}/18)^2 = ${n(S, 4)}$.`, `$S = (${N - 2 * half}/18)^2 = ${n(S, 4)}$ です。`], [`${half} bad segment${half > 1 ? 's cost' : ' costs'} far more than ${n(100 * half / N, 0)} percent of the peak, because each one also cancels a good one.`, `不良の ${half} 枚で失う明るさは ${n(100 * half / N, 0)} パーセントよりずっと大きくなります。1 枚ごとに、正しい 1 枚分も打ち消すからです。`]],
        set: { tilt: 0, lam },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const S = r.pick([0.8, 0.9, 0.7, 0.95]), lam = r.pick([1, 1.1, 1.5, 2, 3, 5]), s = lam * 1000 / (4 * PI) * Math.sqrt(-Math.log(S));
        return {
          q: [`A Strehl ratio of $${n(S, 2)}$ is wanted at $${n(lam, 1)}\\ \\mu$m. What rms height error may the segments have? In nm. Use $S=e^{-(4\\pi\\sigma/\\lambda)^2}$.`, `波長 $${n(lam, 1)}\\ \\mu$m でストレール比 $${n(S, 2)}$ が必要です。鏡の高さの誤差は、二乗平均平方根でどこまで許されますか。$S=e^{-(4\\pi\\sigma/\\lambda)^2}$ を使い、nm で答えてください。`],
          a: { type: 'num', v: s, rel: 0.01, unit: ['nm', 'nm'] },
          hint: ['Take the logarithm, then the square root.', '対数をとってから、平方根をとります。'],
          sol: [[`$(4\\pi\\sigma/\\lambda)^2 = -\\ln ${n(S, 2)} = ${n(-Math.log(S), 4)}$, so $4\\pi\\sigma/\\lambda = ${n(Math.sqrt(-Math.log(S)), 4)}$.`, `$(4\\pi\\sigma/\\lambda)^2 = -\\ln ${n(S, 2)} = ${n(-Math.log(S), 4)}$ なので、$4\\pi\\sigma/\\lambda = ${n(Math.sqrt(-Math.log(S)), 4)}$ です。`], [`$\\sigma = ${n(lam * 1000, 0)}\\times ${n(Math.sqrt(-Math.log(S)), 4)}/12.566 = ${n(s, 1)}$ nm.`, `$\\sigma = ${n(lam * 1000, 0)}\\times ${n(Math.sqrt(-Math.log(S)), 4)}/12.566 = ${n(s, 1)}$ nm です。`], ['The allowance grows in step with the wavelength, so infrared mirrors are easier to align than visible ones.', '許される誤差は波長に比例します。赤外線用の鏡は、可視光用より合わせやすいのです。']],
          set: { tilt: 0, pist: Math.min(600, Math.round(s / 5) * 5), lam },
        };
      }
      return {
        q: ['All segments of a mirror are level except one, which is back by $p$. There are $N$ segments. Write the Strehl ratio in terms of $N$ and $c=\\cos(4\\pi p/\\lambda)$.', '鏡は $N$ 枚で、1 枚だけが $p$ だけ後ろにあり、残りはそろっています。ストレール比を、$N$ と $c=\\cos(4\\pi p/\\lambda)$ で表してください。'],
        a: { type: 'expr', v: '((N-1)^2+2(N-1)c+1)/N^2', vars: ['N', 'c'], dom: { N: [2, 20], c: [-0.9, 0.9] }, lhs: ['$S$', '$S$'] },
        hint: ['Add $N-1$ waves of phase zero and one of phase $\\varphi$, then take the squared size.', '位相 0 の波 $N-1$ 個と位相 $\\varphi$ の波 1 個を足し、大きさの 2 乗をとります。'],
        sol: [['The sum is $(N-1)+e^{i\\varphi}$ with $\\varphi = 4\\pi p/\\lambda$.', '和は $(N-1)+e^{i\\varphi}$、$\\varphi = 4\\pi p/\\lambda$ です。'], ['Its squared size is $(N-1)^2+2(N-1)\\cos\\varphi+1$, and dividing by $N^2$ gives $S$.', 'その大きさの 2 乗は $(N-1)^2+2(N-1)\\cos\\varphi+1$ で、$N^2$ で割ると $S$ になります。'], [`Check: $c=1$ gives $S=1$, and $c=-1$ gives $((N-2)/N)^2$, about $${n((16 / 18) ** 2, 2)}$ for 18 segments.`, `確かめ：$c=1$ なら $S=1$、$c=-1$ なら $((N-2)/N)^2$ で、18 枚ではおよそ $${n((16 / 18) ** 2, 2)}$ です。`]],
        set: { tilt: 0, pist: 0 },
      };
    },
  ];

  /* ---------------- st-sunshield ---------------- */
  Q['st-sunshield'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const T = r.pick([40, 50, 90, 150, 220, 300, 383]), e = r.pick([0.03, 0.05, 0.1, 0.8, 1]), q = e * SB * T ** 4;
        return {
          q: [`A surface at $${T}$ K has emittance $${n(e, 2)}$. How much heat does each square meter radiate? In W, with $\\sigma = 5.67\\times10^{-8}$ W/m²K⁴.`, `$${T}$ K の面の放射率は $${n(e, 2)}$ です。1 平方メートルあたりどれだけの熱を放射しますか。$\\sigma = 5.67\\times10^{-8}$ W/m²K⁴ として、W で答えてください。`],
          a: { type: 'num', v: q, rel: 0.01, unit: ['W', 'W'] },
          hint: ['Raise the temperature to the fourth power.', '温度を 4 乗します。'],
          sol: [[`$T^4 = ${T}^4 = ${sig(T ** 4, 4)}$.`, `$T^4 = ${T}^4 = ${sig(T ** 4, 4)}$ です。`], [`$q = ${n(e, 2)}\\times5.67\\times10^{-8}\\times${sig(T ** 4, 4)} = ${sig(q, 3)}$ W.`, `$q = ${n(e, 2)}\\times5.67\\times10^{-8}\\times${sig(T ** 4, 4)} = ${sig(q, 3)}$ W です。`], ['Halving the temperature divides this by sixteen.', '温度が半分になると、これは 16 分の 1 になります。']],
        };
      }
      const e = r.pick([0.02, 0.03, 0.04, 0.05]), k = r.pick([5, 10, 15, 20, 30]), E = Math.pow(1 - e, k);
      return {
        q: [`Shiny sheets absorb $${n(100 * e, 0)}$ percent of a heat ray at every bounce. What fraction of the energy is left after $${k}$ bounces?`, `光沢のある膜は、熱線が跳ね返るたびに $${n(100 * e, 0)}$ パーセントを吸収します。$${k}$ 回跳ね返った後、エネルギーはどれだけの割合が残っていますか。`],
        a: { type: 'num', v: E, tol: 0.006 },
        hint: ['Each bounce multiplies the energy by the same factor.', '跳ね返るたびに、同じ割合が掛かります。'],
        sol: [[`Each bounce leaves $${n(1 - e, 2)}$, so $${n(1 - e, 2)}^{${k}} = ${n(E, 3)}$.`, `1 回ごとに $${n(1 - e, 2)}$ 倍になるので、$${n(1 - e, 2)}^{${k}} = ${n(E, 3)}$ です。`], ['If the ray is out in space by then, that share of the heat never reaches the next sheet.', 'それまでに宇宙へ出ていれば、その分の熱は次の膜に届きません。']],
        set: { eps: e },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const T1 = r.pick([383, 380, 350, 300]), N = r.int(2, 7), e = r.pick([0.02, 0.03, 0.05, 0.1]), T = T1 * Math.pow(1 + (N - 1) * (2 - e), -0.25);
        return {
          q: [`$${N}$ sheets of emittance $${n(e, 2)}$ are sealed at their edges. The first is at $${T1}$ K. How warm is the last? In K, using $T_N = T_1[1+(N-1)(2-\\varepsilon)]^{-1/4}$.`, `放射率 $${n(e, 2)}$ の $${N}$ 枚の膜が、端をふさいで重ねてあります。1 枚目は $${T1}$ K です。最後の膜は何 K ですか。$T_N = T_1[1+(N-1)(2-\\varepsilon)]^{-1/4}$ を使ってください。`],
          a: { type: 'num', v: T, rel: 0.006, unit: ['K', 'K'] },
          hint: ['Work out the bracket, then take the fourth root by taking two square roots.', 'かっこの中を計算し、平方根を 2 回とって 4 乗根を求めます。'],
          sol: [[`$1+${N - 1}\\times${n(2 - e, 2)} = ${n(1 + (N - 1) * (2 - e), 3)}$, whose fourth root is $${n(Math.pow(1 + (N - 1) * (2 - e), 0.25), 4)}$.`, `$1+${N - 1}\\times${n(2 - e, 2)} = ${n(1 + (N - 1) * (2 - e), 3)}$ で、その 4 乗根は $${n(Math.pow(1 + (N - 1) * (2 - e), 0.25), 4)}$ です。`], [`$${T1}/${n(Math.pow(1 + (N - 1) * (2 - e), 0.25), 4)} = ${n(T, 1)}$ K. Sealed sheets cannot make a mirror cold enough for the infrared.`, `$${T1}/${n(Math.pow(1 + (N - 1) * (2 - e), 0.25), 4)} = ${n(T, 1)}$ K です。ふさいだ膜では、赤外線を見る鏡に必要な低い温度になりません。`]],
          set: { n: N, eps: e, th: 0 },
        };
      }
      const T1 = r.pick([380, 230, 140, 300]), T2 = r.pick([80, 100, 120]), e = r.pick([0.03, 0.05, 0.1]), q = SB * (T1 ** 4 - T2 ** 4) / (2 / e - 1);
      return {
        q: [`Two large parallel sheets of emittance $${n(e, 2)}$ face each other in vacuum at $${T1}$ K and $${T2}$ K. How much heat crosses each square meter? In W.`, `放射率 $${n(e, 2)}$ の広い 2 枚の膜が、真空中で平行に向かい合い、温度は $${T1}$ K と $${T2}$ K です。1 平方メートルあたりどれだけの熱が渡りますか。W で答えてください。`],
        a: { type: 'num', v: q, rel: 0.01, unit: ['W', 'W'] },
        hint: ['Use $q=\\sigma(T_1^4-T_2^4)/(2/\\varepsilon-1)$ with $\\sigma = 5.67\\times10^{-8}$.', '$q=\\sigma(T_1^4-T_2^4)/(2/\\varepsilon-1)$、$\\sigma = 5.67\\times10^{-8}$ を使います。'],
        sol: [[`$\\sigma(T_1^4-T_2^4) = ${sig(SB * (T1 ** 4 - T2 ** 4), 4)}$ W and $2/\\varepsilon-1 = ${n(2 / e - 1, 2)}$.`, `$\\sigma(T_1^4-T_2^4) = ${sig(SB * (T1 ** 4 - T2 ** 4), 4)}$ W、$2/\\varepsilon-1 = ${n(2 / e - 1, 2)}$ です。`], [`$q = ${sig(q, 3)}$ W, a ${n(2 / e - 1, 0)}th of what black sheets would pass.`, `$q = ${sig(q, 3)}$ W で、黒い膜の場合の ${n(2 / e - 1, 0)} 分の 1 です。`]],
        set: { eps: e, th: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.pick([0.13, 0.15, 0.18, 0.2, 0.25]), N = r.int(3, 6), T1 = r.pick([380, 383]), T = T1 * Math.pow(f, (N - 1) / 4);
        return {
          q: [`Suppose the heat radiated by each sheet of an open shield is $${n(f, 2)}$ of that radiated by the sheet before it. The first of $${N}$ equal sheets is at $${T1}$ K. How cold is the last? In K.`, `開いたサンシールドで、どの膜の放射する熱も、1 つ前の膜の $${n(f, 2)}$ 倍だとします。同じ膜が $${N}$ 枚あり、1 枚目は $${T1}$ K です。最後の膜は何 K ですか。`],
          a: { type: 'num', v: T, rel: 0.01, unit: ['K', 'K'] },
          hint: ['Radiated heat goes as $T^4$, so each step multiplies $T$ by the fourth root of the fraction.', '放射する熱は $T^4$ に比例します。1 段ごとに $T$ は割合の 4 乗根倍になります。'],
          sol: [[`The heat falls by $${n(f, 2)}^{${N - 1}} = ${sig(Math.pow(f, N - 1), 3)}$ over $${N - 1}$ steps.`, `$${N - 1}$ 段で、熱は $${n(f, 2)}^{${N - 1}} = ${sig(Math.pow(f, N - 1), 3)}$ 倍になります。`], [`$T = ${T1}\\times ${n(f, 2)}^{${N - 1}/4} = ${n(T, 1)}$ K.`, `$T = ${T1}\\times ${n(f, 2)}^{${N - 1}/4} = ${n(T, 1)}$ K です。`], [T < 50 ? 'That is below the 50 K an infrared mirror needs.' : 'That is still above the 50 K an infrared mirror needs.', T < 50 ? '赤外線用の鏡に必要な 50 K を下回ります。' : '赤外線用の鏡に必要な 50 K には、まだ届きません。']],
        };
      }
      return {
        q: ['A sealed stack has $N$ sheets of emittance $e$. The heat it passes is $\\sigma T_1^4\\,e$ times some factor. Write the ratio $(T_N/T_1)^4$ in terms of $N$ and $e$.', '端をふさいだ膜が $N$ 枚あり、放射率は $e$ です。比 $(T_N/T_1)^4$ を、$N$ と $e$ で表してください。'],
        a: { type: 'expr', v: '1/(1+(N-1)(2-e))', vars: ['N', 'e'], dom: { N: [2, 9], e: [0.02, 0.9] }, lhs: ['$(T_N/T_1)^4$', '$(T_N/T_1)^4$'] },
        hint: ['In a steady state the same heat $q$ crosses every gap, and the last sheet radiates $q=e\\sigma T_N^4$ to space.', '落ち着いた状態では、どの隙間にも同じ熱 $q$ が流れます。最後の膜は宇宙へ $q=e\\sigma T_N^4$ を放射します。'],
        sol: [['Each gap gives $\\sigma(T_i^4-T_{i+1}^4) = q(2/e-1)$. Adding the $N-1$ gaps: $\\sigma(T_1^4-T_N^4)=(N-1)\\,q\\,(2/e-1)$.', '隙間ごとに $\\sigma(T_i^4-T_{i+1}^4) = q(2/e-1)$ です。$N-1$ 個の隙間を足すと $\\sigma(T_1^4-T_N^4)=(N-1)\\,q\\,(2/e-1)$ です。'], ['Put $q=e\\sigma T_N^4$: $T_1^4-T_N^4=(N-1)(2-e)T_N^4$, so $(T_N/T_1)^4 = 1/[1+(N-1)(2-e)]$.', '$q=e\\sigma T_N^4$ を入れると $T_1^4-T_N^4=(N-1)(2-e)T_N^4$ となり、$(T_N/T_1)^4 = 1/[1+(N-1)(2-e)]$ です。'], ['The shinier the sheets, the smaller $e$, and yet this hardly changes: shininess slows the heat but does not send it elsewhere.', '光沢を増して $e$ を小さくしても、この値はほとんど変わりません。光沢は熱を遅くしますが、よそへ逃がすわけではないからです。']],
        set: { th: 0 },
      };
    },
  ];
})();
