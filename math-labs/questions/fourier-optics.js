'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const rad = (x) => (x * Math.PI) / 180;

  /* ---------------- fo-4f ---------------- */
  Q['fo-4f'] = [
    (r) => {
      const form = r.int(0, 1), p = r.step(100, 400, 10), f = r.pick([50, 100, 150, 200]), lam = r.pick([532, 633]);
      const s = (lam * 1e-9 * f * 1e-3) / (p * 1e-6) * 1e3;
      if (form === 0) return {
        q: [`A grating of period $p = ${p}\\ \\mu$m sits in the front focal plane of a lens with $f = ${f}$ mm, lit at $\\lambda = ${lam}$ nm. How far apart are its orders in the back focal plane? In mm, three significant figures.`, `周期 $p = ${p}\\ \\mu$m の格子が焦点距離 $f = ${f}$ mm のレンズの前側焦点面にあり、$\\lambda = ${lam}$ nm で照らされています。後側焦点面で次数どうしの間隔はいくらですか。mm で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: s, rel: 0.004, unit: ['mm', 'mm'] },
        hint: ['Order $m$ leaves at $\\sin\\theta = m\\lambda/p$ and lands at $u = f\\sin\\theta$.', '次数 $m$ は $\\sin\\theta = m\\lambda/p$ で出て、$u = f\\sin\\theta$ に届きます。'],
        sol: [[`$\\Delta u = \\lambda f/p = ${lam}\\times10^{-9}\\times${f}\\times10^{-3}/${p}\\times10^{-6}$ m.`, `$\\Delta u = \\lambda f/p = ${lam}\\times10^{-9}\\times${f}\\times10^{-3}/${p}\\times10^{-6}$ m です。`], [`$= ${sig(s, 4)}$ mm: finer gratings spread their orders farther.`, `$= ${sig(s, 4)}$ mm です。細かい格子ほど次数が遠くへ広がります。`]],
        set: lam === 633 && f === 100 ? { obj: 0, p, d: 1 } : { obj: 0, d: 1 },
      };
      const fx = r.step(5, 40, 1);
      return {
        q: [`A lens of focal length $f = ${f}$ mm, light of $\\lambda = ${lam}$ nm. At what distance from the axis of its back focal plane does the spatial frequency $${fx}$ cycles/mm land? In mm, three significant figures.`, `焦点距離 $f = ${f}$ mm のレンズと $\\lambda = ${lam}$ nm の光があります。空間周波数 $${fx}$ サイクル/mm は、後側焦点面で軸からどれだけの距離に届きますか。mm で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: lam * 1e-6 * f * fx, rel: 0.004, unit: ['mm', 'mm'] },
        hint: ['$u = \\lambda f\\,f_x$.', '$u = \\lambda f\\,f_x$ です。'],
        sol: [[`$u = \\lambda f f_x = ${lam}\\times10^{-6}\\ \\text{mm}\\times${f}\\ \\text{mm}\\times${fx}\\ \\text{mm}^{-1}$.`, `$u = \\lambda f f_x = ${lam}\\times10^{-6}\\ \\text{mm}\\times${f}\\ \\text{mm}\\times${fx}\\ \\text{mm}^{-1}$ です。`], [`$u = ${sig(lam * 1e-6 * f * fx, 4)}$ mm: the focal plane is a map of spatial frequency.`, `$u = ${sig(lam * 1e-6 * f * fx, 4)}$ mm です。焦点面は空間周波数の地図です。`]],
        set: { d: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2), lam = 633, f = 100;
      if (form === 0) {
        const s = r.step(0.2, 1.2, 0.05), p = (lam * 1e-9 * f * 1e-3) / (s * 1e-3) * 1e6;
        return {
          q: [`In a 4f system with $f = 100$ mm and $\\lambda = 633$ nm, the first orders of a grating are $${n(s, 2)}$ mm from the zero order. What is the grating period? In $\\mu$m, three significant figures.`, `$f = 100$ mm、$\\lambda = 633$ nm の 4f 系で、格子の 1 次が 0 次から $${n(s, 2)}$ mm のところにあります。格子の周期はいくらですか。$\\mu$m で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: p, rel: 0.004, unit: ['μm', 'μm'] },
          hint: ['Invert $u_1 = \\lambda f/p$.', '$u_1 = \\lambda f/p$ を逆に解きます。'],
          sol: [[`$p = \\lambda f/u_1 = 633\\times10^{-9}\\times0.1/${n(s, 2)}\\times10^{-3}$ m.`, `$p = \\lambda f/u_1 = 633\\times10^{-9}\\times0.1/${n(s, 2)}\\times10^{-3}$ m です。`], [`$p = ${sig(p, 4)}\\ \\mu$m: reading a spectrum measures the structure that made it.`, `$p = ${sig(p, 4)}\\ \\mu$m です。スペクトルを読むと、それを作った構造が測れます。`]],
          set: { obj: 0, p: Math.min(400, Math.max(100, Math.round(p / 10) * 10)), d: 1 },
        };
      }
      if (form === 1) {
        const D = r.step(100, 400, 10), rA = (1.22 * lam * 1e-9 * f * 1e-3) / (D * 1e-6) * 1e3;
        return {
          q: [`A round hole of diameter $${D}\\ \\mu$m is in the front focal plane of a lens with $f = 100$ mm, lit at $633$ nm. What is the radius of the first dark ring in the back focal plane? In mm, three significant figures.`, `直径 $${D}\\ \\mu$m の円い穴が $f = 100$ mm のレンズの前側焦点面にあり、$633$ nm で照らされています。後側焦点面での最初の暗い輪の半径はいくらですか。mm で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: rA, rel: 0.004, unit: ['mm', 'mm'] },
          hint: ['Airy: $\\sin\\theta_1 = 1.22\\lambda/D$, $u = f\\sin\\theta$.', 'エアリー：$\\sin\\theta_1 = 1.22\\lambda/D$、$u = f\\sin\\theta$ です。'],
          sol: [[`$u_1 = 1.22\\lambda f/D = 1.22\\times633\\times10^{-9}\\times0.1/${D}\\times10^{-6}$ m.`, `$u_1 = 1.22\\lambda f/D = 1.22\\times633\\times10^{-9}\\times0.1/${D}\\times10^{-6}$ m です。`], [`$u_1 = ${sig(rA, 4)}$ mm.`, `$u_1 = ${sig(rA, 4)}$ mm です。`]],
          set: { obj: 2, p: D, d: 1 },
        };
      }
      const m = r.int(1, 3), p = r.step(100, 400, 10), u = (m * lam * 1e-9 * f * 1e-3) / (p * 1e-6) * 1e3;
      return {
        q: [`A wire mesh of period $${p}\\ \\mu$m is in the front focal plane of an $f = 100$ mm lens at $633$ nm. How far from the center is the diagonal spot of order $(${m},${m})$? In mm, three significant figures.`, `周期 $${p}\\ \\mu$m の金網が $f = 100$ mm のレンズの前側焦点面にあり、光は $633$ nm です。次数 $(${m},${m})$ の対角の点は中心からどれだけ離れていますか。mm で有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: u * Math.SQRT2, rel: 0.004, unit: ['mm', 'mm'] },
        hint: ['The spots form a square lattice of spacing $\\lambda f/p$.', '点は間隔 $\\lambda f/p$ の正方格子をなします。'],
        sol: [[`Each coordinate is $${m}\\lambda f/p = ${sig(u, 4)}$ mm.`, `各座標は $${m}\\lambda f/p = ${sig(u, 4)}$ mm です。`], [`Distance $\\sqrt2\\times${sig(u, 4)} = ${sig(u * Math.SQRT2, 4)}$ mm.`, `距離は $\\sqrt2\\times${sig(u, 4)} = ${sig(u * Math.SQRT2, 4)}$ mm です。`]],
        set: { obj: 1, p, d: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 1);
        return {
          q: [k ? 'Write the quadratic phase that a card at distance $d$ behind the lens multiplies onto the object, $\\phi(\\xi)$, with $x = \\xi$, $f = 1$, $\\lambda = 1$, $d = 0.5$.' : 'Write the quadratic phase that a card at distance $d$ behind the lens multiplies onto the object, $\\phi(\\xi)$, with $x = \\xi$, $f = 2$, $\\lambda = 1$, $d = 1$.', k ? 'レンズの後ろ距離 $d$ のカードが物体にかける 2 次の位相 $\\phi(\\xi)$ を、$x = \\xi$、$f = 1$、$\\lambda = 1$、$d = 0.5$ として書いてください。' : 'レンズの後ろ距離 $d$ のカードが物体にかける 2 次の位相 $\\phi(\\xi)$ を、$x = \\xi$、$f = 2$、$\\lambda = 1$、$d = 1$ として書いてください。'],
          a: { type: 'expr', v: k ? 'pi*x^2/2' : 'pi*x^2/4', vars: ['x'], lhs: ['$\\phi =$', '$\\phi =$'] },
          hint: ['$\\phi = \\pi(f-d)\\xi^2/(\\lambda f^2)$.', '$\\phi = \\pi(f-d)\\xi^2/(\\lambda f^2)$ です。'],
          sol: [[k ? '$\\pi(1-0.5)x^2/1 = \\pi x^2/2$.' : '$\\pi(2-1)x^2/4 = \\pi x^2/4$.', k ? '$\\pi(1-0.5)x^2/1 = \\pi x^2/2$ です。' : '$\\pi(2-1)x^2/4 = \\pi x^2/4$ です。'], ['It vanishes only at $d = f$, where the card sees the exact transform.', 'これは $d = f$ でだけ消え、そこでカードは厳密な変換を見ます。']],
          set: { d: k ? 0.6 : 0.6 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which ? 'The object in a 4f system is moved sideways by $1$ mm. What happens in the Fourier plane?' : 'The 4f system\'s first lens is replaced by one of twice the focal length (and the distances adjusted). What happens to the spot pattern in the Fourier plane?', which ? '4f 系の物体を横に $1$ mm 動かします。フーリエ面では何が起こりますか。' : '4f 系の 1 枚目のレンズを焦点距離 2 倍のものに替えます（距離も合わせます）。フーリエ面の点の模様はどうなりますか。'],
          a: { type: 'choice', v: 0, opts: which ? [['The intensity pattern stays put; only the phase changes', '強度の模様は動かず、位相だけが変わる'], ['The spots move by $1$ mm', '点が $1$ mm 動く'], ['The spots move by $\\lambda f$', '点が $\\lambda f$ だけ動く']] : [['It doubles in size: spot spacings scale as $\\lambda f/p$', '大きさが 2 倍になる（点の間隔は $\\lambda f/p$ に比例）'], ['It halves in size', '大きさが半分になる'], ['Nothing changes', '何も変わらない']] },
          hint: [which ? 'Shift theorem.' : '$u = \\lambda f\\,f_x$.', which ? 'シフト定理を考えます。' : '$u = \\lambda f\\,f_x$ です。'],
          sol: [[which ? 'A shift multiplies the transform by $e^{-2\\pi i f_x x_0}$, which has modulus one.' : 'Every spatial frequency lands at $u = \\lambda f f_x$.', which ? '平行移動は変換に絶対値 1 の $e^{-2\\pi i f_x x_0}$ をかけます。' : 'どの空間周波数も $u = \\lambda f f_x$ に届きます。'], [which ? 'So $|T|^2$, what the card shows, does not move; the image after lens 2 moves by $-1$ mm.' : 'Doubling $f$ doubles every distance in the Fourier plane.', which ? 'したがってカードに映る $|T|^2$ は動きません。レンズ 2 の後の像は $-1$ mm 動きます。' : '$f$ を 2 倍にすると、フーリエ面のすべての距離が 2 倍になります。']],
          set: { obj: 1, d: 1 },
        };
      }
      const p = r.step(100, 400, 10), D = r.step(5, 25, 1);
      const mmax = Math.floor(((D / 2) * 1e-3) / ((633e-9 * 0.1) / (p * 1e-6)));
      return {
        q: [`The second lens of a 4f system ($f = 100$ mm, $633$ nm) has an aperture of diameter $${D}$ mm. For a grating of period $${p}\\ \\mu$m, what is the highest order $m$ that passes it?`, `4f 系（$f = 100$ mm、$633$ nm）の 2 枚目のレンズの開口の直径は $${D}$ mm です。周期 $${p}\\ \\mu$m の格子では、通り抜ける最も高い次数 $m$ はいくつですか。`],
        a: { type: 'int', v: mmax },
        hint: ['Order $m$ sits at $m\\lambda f/p$; it must lie within the radius $D/2$.', '次数 $m$ は $m\\lambda f/p$ にあり、半径 $D/2$ の内側に入らなければなりません。'],
        sol: [[`The spacing is $\\lambda f/p = ${sig((633e-9 * 0.1) / (p * 1e-6) * 1e3, 4)}$ mm.`, `間隔は $\\lambda f/p = ${sig((633e-9 * 0.1) / (p * 1e-6) * 1e3, 4)}$ mm です。`], [`$${n(D / 2, 1)}/${sig((633e-9 * 0.1) / (p * 1e-6) * 1e3, 4)}$ rounds down to $m = ${mmax}$; finer detail than period $p/${Math.max(1, mmax)}$ cannot reach the image.`, `$${n(D / 2, 1)}/${sig((633e-9 * 0.1) / (p * 1e-6) * 1e3, 4)}$ を切り捨てて $m = ${mmax}$ です。周期 $p/${Math.max(1, mmax)}$ より細かい細部は像に届きません。`]],
        set: { obj: 0, p, d: 1 },
      };
    },
  ];

  /* ---------------- fo-abbe ---------------- */
  Q['fo-abbe'] = [
    (r) => {
      const form = r.int(0, 1), Np = r.pick([64, 128, 256, 512]), p = r.pick([4, 8, 16]);
      if (form === 0) return {
        q: [`A mesh of period $p = ${p}$ pixels is sampled on an $N = ${Np}$ grid. How many frequency pixels from the center is its first order?`, `周期 $p = ${p}$ ピクセルの金網を $N = ${Np}$ の格子で標本化します。1 次は中心から何周波数ピクセルのところにありますか。`],
        a: { type: 'int', v: Np / p },
        hint: ['Frequency index $k$ means $k$ cycles across the grid.', '周波数の番号 $k$ は、格子全体で $k$ 周期を意味します。'],
        sol: [[`The mesh repeats $N/p$ times across the grid.`, `金網は格子全体で $N/p$ 回繰り返します。`], [`So the first order is at $k = ${Np / p}$.`, `したがって 1 次は $k = ${Np / p}$ にあります。`]],
        set: { obj: 0, filt: 0 },
      };
      const which = r.int(0, 1);
      return {
        q: [which ? 'A horizontal slit in the Fourier plane passes which spots of a square mesh spectrum?' : 'A vertical slit in the Fourier plane passes which spots of a square mesh spectrum?', which ? 'フーリエ面の水平なスリットは、正方形の金網のスペクトルのどの点を通しますか。' : 'フーリエ面の縦のスリットは、正方形の金網のスペクトルのどの点を通しますか。'],
        a: { type: 'choice', v: 0, opts: which ? [['Those on the horizontal axis, $(m/p, 0)$', '水平軸上の点 $(m/p, 0)$'], ['Those on the vertical axis, $(0, n/p)$', '縦軸上の点 $(0, n/p)$'], ['Only the zero order', '0 次だけ']] : [['Those on the vertical axis, $(0, n/p)$', '縦軸上の点 $(0, n/p)$'], ['Those on the horizontal axis, $(m/p, 0)$', '水平軸上の点 $(m/p, 0)$'], ['The diagonal spots', '対角の点']] },
        hint: ['The slit lies along one axis of the spectrum.', 'スリットはスペクトルの一つの軸に沿っています。'],
        sol: [[which ? 'A horizontal slit keeps $f_y \\approx 0$.' : 'A vertical slit keeps $f_x \\approx 0$.', which ? '水平なスリットは $f_y \\approx 0$ を残します。' : '縦のスリットは $f_x \\approx 0$ を残します。'], [which ? 'Only variation along $x$ survives: the image shows vertical lines.' : 'Only variation along $y$ survives: the image shows horizontal lines.', which ? '$x$ 方向の変化だけが残り、像は縦の線になります。' : '$y$ 方向の変化だけが残り、像は横の線になります。']],
        set: { obj: 0, filt: which ? 1 : 2, r: 2 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const w = r.pick([2, 3]), p = 8, open = (p - w) / p;
        return {
          q: [`A mesh has period $${p}$ and wires $${w}$ pixels wide in both directions (transmission 1 in the openings, 0 on the wires). A pinhole passes only the zero order. What uniform intensity does the image have? Four decimals.`, `周期 $${p}$、両方向の針金の幅が $${w}$ ピクセルの金網があります（開口の透過率 1、針金の上は 0）。ピンホールが 0 次だけを通します。像の一様な強度はいくらですか。小数第 4 位まで答えてください。`],
          a: { type: 'num', v: open ** 4, tol: 0.00006 },
          hint: ['The zero order is the mean transmission; the intensity is its square.', '0 次は平均の透過率で、強度はその 2 乗です。'],
          sol: [[`Mean transmission $=(${p - w}/${p})^2 = ${n(open * open, 5)}$.`, `平均の透過率は $(${p - w}/${p})^2 = ${n(open * open, 5)}$ です。`], [`Intensity $= ${n(open ** 4, 5)}$, the same everywhere: the mesh is gone.`, `強度は $${n(open ** 4, 5)}$ でどこでも同じです。金網は消えます。`]],
          set: { obj: 0, filt: 3, r: 10 },
        };
      }
      const p = r.pick([4, 8, 16]), Np = 128, k1 = Np / p, rmin = k1;
      return {
        q: [`On a $128$ grid, a mesh of period $${p}$ pixels is low-pass filtered with a pinhole of radius $r$. What is the smallest whole $r$ for which the mesh reappears in the image?`, `$128$ の格子で、周期 $${p}$ ピクセルの金網に半径 $r$ のピンホールで低域通過フィルターをかけます。像に金網が再び現れる最小の整数 $r$ はいくつですか。`],
        a: { type: 'int', v: rmin },
        hint: ['The mesh needs at least one first order besides the zero order.', '金網には、0 次のほかに少なくとも一つの 1 次が必要です。'],
        sol: [[`The first orders are at distance $128/${p} = ${k1}$.`, `1 次は距離 $128/${p} = ${k1}$ にあります。`], [`So $r = ${rmin}$: below that only the zero order passes and the image is uniform.`, `したがって $r = ${rmin}$ です。それより小さいと 0 次だけが通り、像は一様になります。`]],
        set: { obj: 0, filt: 3, r: Math.min(40, rmin) },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const lam = r.pick([405, 488, 550, 633]), NAv = r.pick([0.25, 0.5, 0.75, 0.95, 1.4]);
        return {
          q: [`By Abbe's argument, what is the finest period a microscope objective of $\\mathrm{NA} = ${NAv}$ can image with axial illumination at $\\lambda = ${lam}$ nm? In nm, three significant figures.`, `アッベの議論によれば、軸上照明で $\\lambda = ${lam}$ nm のとき、$\\mathrm{NA} = ${NAv}$ の対物レンズが結像できる最も細かい周期はいくらですか。nm で有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: lam / NAv, rel: 0.004, unit: ['nm', 'nm'] },
          hint: ['The first orders must enter the lens: $\\lambda/p \\le \\mathrm{NA}$.', '1 次がレンズに入らなければなりません：$\\lambda/p \\le \\mathrm{NA}$。'],
          sol: [[`$p_{\\min} = \\lambda/\\mathrm{NA} = ${lam}/${NAv}$.`, `$p_{\\min} = \\lambda/\\mathrm{NA} = ${lam}/${NAv}$ です。`], [`$= ${sig(lam / NAv, 4)}$ nm; oblique illumination halves it.`, `$= ${sig(lam / NAv, 4)}$ nm です。斜め照明ではこれが半分になります。`]],
          set: { obj: 0, filt: 3, r: 16 },
        };
      }
      if (form === 1) {
        const which = r.int(0, 1);
        return {
          q: [which ? 'Dark field blocks the zero order. What happens to a large uniformly transparent region of the object?' : 'Why does a pinhole remove the mesh but keep the letter in the "letter behind a mesh" object?', which ? '暗視野は 0 次をさえぎります。物体の広い一様に透明な部分はどうなりますか。' : '「金網の後ろの文字」の物体で、ピンホールが金網を消して文字を残すのはなぜですか。'],
          a: { type: 'choice', v: 0, opts: which ? [['It turns dark: a uniform region has no frequencies but zero', '暗くなる（一様な部分には 0 以外の周波数がない）'], ['It stays equally bright', '同じ明るさのまま'], ['It becomes brighter than before', '前より明るくなる']] : [['The letter is broad, so its spectrum is near the center; the mesh is fine, so its spectrum is in the outer spots', '文字は太くスペクトルが中心付近にあり、金網は細かくスペクトルが外側の点にある'], ['The pinhole absorbs metal but not glass', 'ピンホールは金属を吸収しガラスを吸収しない'], ['The letter is brighter than the mesh', '文字は金網より明るい']] },
          hint: ['Think about where each part of the object lives in frequency.', '物体の各部分が周波数のどこにあるかを考えます。'],
          sol: [[which ? 'A constant has a transform concentrated at zero frequency.' : 'Coarse shapes are made of low spatial frequencies, fine periodic structure of high ones.', which ? '定数の変換は周波数 0 に集中しています。' : '粗い形は低い空間周波数、細かい周期構造は高い空間周波数でできています。'], [which ? 'Blocking it leaves nothing there; only edges and fine detail scatter light into the image.' : 'A pinhole smaller than the first mesh order keeps the first and discards the second.', which ? 'それをさえぎるとそこには何も残らず、縁と細部だけが像に光を散らします。' : '金網の 1 次より小さいピンホールは前者を残し後者を捨てます。']],
          set: { obj: which ? 2 : 1, filt: which ? 4 : 3, r: which ? 3 : 10 },
        };
      }
      const p = r.pick([4, 8]), r0 = r.int(1, 30), k1 = 128 / p;
      const cnt = (() => { let c = 0; for (let m = -6; m <= 6; m++) for (let q = -6; q <= 6; q++) if (Math.hypot(m * k1, q * k1) <= r0 && Math.abs(m * k1) < 64 && Math.abs(q * k1) < 64) c++; return c; })();
      return {
        q: [`On a $128$ grid, a square mesh of period $${p}$ has spectrum spots at $(m,n)\\cdot${k1}$. How many spots (including the zero order) does a pinhole of radius $${r0}$ pass?`, `$128$ の格子で、周期 $${p}$ の正方形の金網のスペクトルの点は $(m,n)\\cdot${k1}$ にあります。半径 $${r0}$ のピンホールは（0 次を含めて）いくつの点を通しますか。`],
        a: { type: 'int', v: cnt },
        hint: ['Count lattice points with $\\sqrt{m^2+n^2}\\,' + k1 + ' \\le r$.', '$\\sqrt{m^2+n^2}\\,' + k1 + ' \\le r$ を満たす格子点を数えます。'],
        sol: [[`Need $m^2+n^2 \\le (${r0}/${k1})^2 = ${n((r0 / k1) ** 2, 3)}$.`, `$m^2+n^2 \\le (${r0}/${k1})^2 = ${n((r0 / k1) ** 2, 3)}$ が必要です。`], [`That gives $${cnt}$ spot${cnt === 1 ? '' : 's'}: the more pass, the sharper the rebuilt mesh.`, `それを満たす点は $${cnt}$ 個です。多く通るほど、組み立て直した金網は鋭くなります。`]],
        set: p === 8 ? { obj: 0, filt: 3, r: r0 } : { filt: 3, r: r0 },
      };
    },
  ];

  /* ---------------- fo-hologram ---------------- */
  Q['fo-hologram'] = [
    (r) => {
      const form = r.int(0, 1), th = r.step(5, 30, 1);
      if (form === 0) return {
        q: [`A plane reference at $\\theta_r = ${th}^\\circ$ interferes with an object wave arriving along the axis. What is the fringe spacing, in wavelengths? Three significant figures.`, `$\\theta_r = ${th}^\\circ$ の平面参照波が、軸に沿って届く物体波と干渉します。縞の間隔は何波長ですか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: 1 / Math.sin(rad(th)), rel: 0.004, unit: ['λ', 'λ'] },
        hint: ['$\\Lambda = \\lambda/|\\sin\\theta_r - \\sin\\theta_o|$ with $\\theta_o = 0$.', '$\\theta_o = 0$ として $\\Lambda = \\lambda/|\\sin\\theta_r - \\sin\\theta_o|$ です。'],
        sol: [[`$\\sin${th}^\\circ = ${n(Math.sin(rad(th)), 4)}$.`, `$\\sin${th}^\\circ = ${n(Math.sin(rad(th)), 4)}$ です。`], [`$\\Lambda = ${sig(1 / Math.sin(rad(th)), 4)}\\lambda$: a steeper reference writes finer fringes.`, `$\\Lambda = ${sig(1 / Math.sin(rad(th)), 4)}\\lambda$ です。参照光が急なほど縞は細かくなります。`]],
        set: { th, y0: 0, z0: 25 },
      };
      const lam = r.pick([0.532, 0.633]), Lmm = 1 / ((lam * 1e-3) / Math.sin(rad(th)));
      return {
        q: [`A hologram is recorded at $\\lambda = ${lam * 1000}$ nm with the reference at $${th}^\\circ$ to an on-axis object wave. How many fringes per millimeter must the plate resolve? Three significant figures.`, `$\\lambda = ${lam * 1000}$ nm で、軸上の物体波に対して参照光を $${th}^\\circ$ にしてホログラムを記録します。乾板は 1 ミリメートルあたり何本の縞を解像しなければなりませんか。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: Lmm, rel: 0.004, unit: ['per mm', '本/mm'] },
        hint: ['Fringes per length $= \\sin\\theta_r/\\lambda$.', '単位長さあたりの縞の数は $\\sin\\theta_r/\\lambda$ です。'],
        sol: [[`$\\sin\\theta_r/\\lambda = ${n(Math.sin(rad(th)), 4)}/${lam * 1e-3}\\ \\text{mm}$.`, `$\\sin\\theta_r/\\lambda = ${n(Math.sin(rad(th)), 4)}/${lam * 1e-3}\\ \\text{mm}$ です。`], [`$= ${sig(Lmm, 4)}$ per mm, far beyond ordinary film.`, `$= ${sig(Lmm, 4)}$ 本/mm で、普通のフィルムをはるかに超えます。`]],
        set: { th, y0: 0, z0: 25 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const th = r.step(2, 8, 1), z0 = r.step(10, 40, 5), y0 = r.step(-10, 10, 5), y = y0 + 2 * z0 * Math.sin(rad(th));
        return {
          q: [`Paraxially, the real image of a point at distance $z_0 = ${z0}\\lambda$, height $y_0 = ${y0}\\lambda$, recorded with a reference at $${th}^\\circ$, forms at $z = z_0$ and what height? In wavelengths, one decimal.`, `近軸近似で、距離 $z_0 = ${z0}\\lambda$、高さ $y_0 = ${y0}\\lambda$ の点を参照光 $${th}^\\circ$ で記録すると、実像は $z = z_0$ のどの高さにできますか。波長単位で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: y, tol: 0.06, unit: ['λ', 'λ'] },
          hint: ['The conjugate wave $R^2O^*$ carries twice the reference tilt.', '共役な波 $R^2O^*$ は参照光の 2 倍の傾きをもちます。'],
          sol: [[`$y = y_0 + 2z_0\\sin\\theta_r = ${y0} + 2\\times${z0}\\times${n(Math.sin(rad(th)), 4)}$.`, `$y = y_0 + 2z_0\\sin\\theta_r = ${y0} + 2\\times${z0}\\times${n(Math.sin(rad(th)), 4)}$ です。`], [`$y = ${n(y, 2)}\\lambda$; at larger angles the true focus moves away from this estimate.`, `$y = ${n(y, 2)}\\lambda$ です。角度が大きいと、本当の焦点はこの見積もりからずれます。`]],
          set: { th, z0, y0 },
        };
      }
      const th = r.step(5, 30, 1);
      return {
        q: [`On replay with the reference at $\\theta_r = ${th}^\\circ$, in which direction does the undiffracted beam leave the plate? Degrees from the axis.`, `参照光 $\\theta_r = ${th}^\\circ$ で再生するとき、回折しないビームは乾板からどの方向へ出ますか。軸からの角度を度で答えてください。`],
        a: { type: 'num', v: th, tol: 0.5, unit: ['°', '°'] },
        hint: ['The term $(|R|^2+|O|^2)R$ is just the reference, scaled.', '項 $(|R|^2+|O|^2)R$ は参照光を定数倍したものにすぎません。'],
        sol: [['$(|R|^2+|O|^2)R$ has the phase of $R$, so it continues in the reference direction.', '$(|R|^2+|O|^2)R$ は $R$ の位相をもつので、参照光の方向にそのまま進みます。'], [`So $${th}^\\circ$: the dashed line in the replay panel.`, `したがって $${th}^\\circ$ で、再生の図の破線です。`]],
        set: { th, z0: 25, y0: -4 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const k = r.int(0, 1);
        return {
          q: [k ? 'Expand $I = |R+O|^2$ times $R$ on replay. Which term reproduces the object wave?' : 'Which term of $IR$ on replay converges to a real image?', k ? '再生のときの $I = |R+O|^2$ と $R$ の積を展開します。物体波を再現するのはどの項ですか。' : '再生のときの $IR$ のうち、実像に集まるのはどの項ですか。'],
          a: { type: 'choice', v: 0, opts: k ? [['$|R|^2O$', '$|R|^2O$'], ['$R^2O^*$', '$R^2O^*$'], ['$(|R|^2+|O|^2)R$', '$(|R|^2+|O|^2)R$']] : [['$R^2O^*$', '$R^2O^*$'], ['$|R|^2O$', '$|R|^2O$'], ['$|O|^2R$', '$|O|^2R$']] },
          hint: ['A converging wave has the conjugate phase of a diverging one.', '集まる波は、広がる波の共役な位相をもちます。'],
          sol: [['$IR = (|R|^2+|O|^2)R + |R|^2O + R^2O^*$.', '$IR = (|R|^2+|O|^2)R + |R|^2O + R^2O^*$ です。'], [k ? '$|R|^2O$ is the object wave times a constant: the virtual image.' : '$O^*$ reverses the curvature of the diverging object wave, so $R^2O^*$ converges: the real image.', k ? '$|R|^2O$ は物体波の定数倍で、虚像です。' : '$O^*$ は広がる物体波の曲率を反転させるので、$R^2O^*$ は集まります。これが実像です。']],
          set: { th: 20, z0: 25, y0: -4 },
        };
      }
      if (form === 1) {
        return {
          q: ['Write the recorded intensity $|1 + a e^{i\\phi}|^2$ as a function of $x = \\phi$ for object amplitude $a = 1/2$.', '物体の振幅 $a = 1/2$ のとき、記録される強度 $|1 + a e^{i\\phi}|^2$ を $x = \\phi$ の関数として書いてください。'],
          a: { type: 'expr', v: '5/4 + cos(x)', vars: ['x'] },
          hint: ['$|1+ae^{i\\phi}|^2 = 1 + a^2 + 2a\\cos\\phi$.', '$|1+ae^{i\\phi}|^2 = 1 + a^2 + 2a\\cos\\phi$ です。'],
          sol: [['$1 + 1/4 + 2\\cdot\\tfrac12\\cos x$.', '$1 + 1/4 + 2\\cdot\\tfrac12\\cos x$ です。'], ['$= 5/4 + \\cos x$: the phase $\\phi$ of the object wave is written into the position of the fringes.', '$= 5/4 + \\cos x$ です。物体波の位相 $\\phi$ が縞の位置に書き込まれます。']],
          set: { th: 20 },
        };
      }
      const th = r.step(10, 30, 1), half = r.step(5, 25, 1);
      const ok = th >= 3 * half;
      return {
        q: [`An object subtends angles up to $\\pm${half}^\\circ$ at the plate, and the reference is at $${th}^\\circ$. In the paraxial picture the conjugate image spreads over $2\\theta_r \\pm ${half}^\\circ$ and the undiffracted light (including $|O|^2R$, about twice as wide) over $\\theta_r \\pm ${2 * half}^\\circ$. Do the virtual image, centered on the axis, and the undiffracted light stay apart, that is, is $\\theta_r \\ge 3\\times${half}^\\circ$?`, `物体は乾板から見て $\\pm${half}^\\circ$ までの角度に広がり、参照光は $${th}^\\circ$ です。近軸の描像では共役な像は $2\\theta_r \\pm ${half}^\\circ$、回折しない光（約 2 倍の幅の $|O|^2R$ を含む）は $\\theta_r \\pm ${2 * half}^\\circ$ に広がります。軸を中心とする虚像と回折しない光は分かれていますか。つまり $\\theta_r \\ge 3\\times${half}^\\circ$ ですか。`],
        a: { type: 'choice', v: ok ? 0 : 1, fixed: true, opts: [['Yes', 'はい'], ['No', 'いいえ']] },
        hint: ['The virtual image occupies $0 \\pm$ the object half-angle.', '虚像は $0 \\pm$ 物体の半角を占めます。'],
        sol: [[`Virtual image up to $${half}^\\circ$, undiffracted light down to $${th} - ${2 * half} = ${th - 2 * half}^\\circ$.`, `虚像は $${half}^\\circ$ まで、回折しない光は $${th} - ${2 * half} = ${th - 2 * half}^\\circ$ まで広がります。`], [ok ? 'They do not overlap: this is the Leith–Upatnieks condition $\\theta_r \\ge 3\\theta_{\\rm obj}$.' : 'They overlap, so the reference must be tilted further.', ok ? '重なりません。これがリース・ウパトニークスの条件 $\\theta_r \\ge 3\\theta_{\\rm obj}$ です。' : '重なるので、参照光をもっと傾けなければなりません。']],
        set: { th },
      };
    },
  ];
})();
