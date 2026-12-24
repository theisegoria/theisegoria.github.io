'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, MP = 938.272, ME = 0.510999, CC = 299.792458, s3 = (x) => sig(x, 3);

  Q['pa-cyclotron'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const V = r.pick([50, 80, 100, 150, 200]), N = r.pick([20, 40, 60, 100, 140]);
        return { q: [`A proton crosses a gap with $${V}$ kV across it twice in every turn and always gets the full push. What energy does it gain in $${N}$ turns? In MeV.`, `陽子が、$${V}$ kV の電圧がかかった隙間を 1 周に 2 回渡り、いつも最大限に押されます。$${N}$ 周で得るエネルギーは何 MeV ですか。`],
          a: { type: 'num', v: 2 * V * N / 1000, rel: 0.004, unit: ['MeV', 'MeV'] }, hint: ['One crossing of $V$ kilovolts gives $V$ keV.', '$V$ キロボルトを 1 回渡ると $V$ keV を得ます。'],
          sol: [[`$2\\times${N}\\times${V}$ keV $= ${2 * V * N}$ keV.`, `$2\\times${N}\\times${V}$ keV $= ${2 * V * N}$ keV です。`], [`That is $${n(2 * V * N / 1000, 1)}$ MeV from a modest voltage, used $${2 * N}$ times.`, `つまり $${n(2 * V * N / 1000, 1)}$ MeV です。控えめな電圧を $${2 * N}$ 回使った結果です。`]], set: { V, shape: 1 } };
      }
      const k = r.pick([2, 3, 4]);
      return { q: [`A slow proton in an even magnetic field is given $${k}$ times its speed. What happens to the time it takes for one turn?`, `一様な磁場の中の遅い陽子の速さを $${k}$ 倍にします。1 周にかかる時間はどうなりますか。`], a: { type: 'choice', opts: [['It stays the same', '変わらない'], [`It becomes ${k} times shorter`, `${k} 分の 1 になる`], [`It becomes ${k} times longer`, `${k} 倍になる`], [`It becomes ${k * k} times longer`, `${k * k} 倍になる`]], v: 0 },
        hint: ['Compare the new circle with the new speed.', '新しい円の大きさと新しい速さを比べてください。'], sol: [[`The radius $r = mv/eB$ grows $${k}$ times, and so does the path.`, `半径 $r = mv/eB$ は $${k}$ 倍になり、道のりも同じだけ長くなります。`], ['Distance and speed grow together, so the time is unchanged as long as the proton is slow beside light.', '道のりと速さが同じ割合で増えるので、光に比べて遅いうちは、時間は変わりません。']], set: { shape: 0 } };
    },
    (r) => {
      const form = r.int(0, 1), B = r.pick([0.8, 1, 1.2, 1.5, 1.8, 2]);
      if (form === 0) {
        const f = B * 15.2452;
        return { q: [`At what frequency does a slow proton (mass $1.673\\times10^{-27}$ kg) circle in a field of $${n(B, 1)}$ T? In MHz.`, `遅い陽子（質量 $1.673\\times10^{-27}$ kg）は、$${n(B, 1)}$ T の磁場の中を何 MHz で回りますか。`], a: { type: 'num', v: f, rel: 0.006, unit: ['MHz', 'MHz'] }, hint: ['$f = eB/2\\pi m$.', '$f = eB/2\\pi m$ です。'],
          sol: [[`$f = 1.602\\times10^{-19}\\times${n(B, 1)}/(2\\pi\\times1.673\\times10^{-27}) = ${s3(f * 1e6)}$ per second.`, `$f = 1.602\\times10^{-19}\\times${n(B, 1)}/(2\\pi\\times1.673\\times10^{-27})$、つまり毎秒 $${s3(f * 1e6)}$ 回です。`], [`$${n(f, 1)}$ MHz, in the range of short-wave radio.`, `$${n(f, 1)}$ MHz で、短波ラジオの周波数にあたります。`]], set: { B } };
      }
      const R = r.pick([0.3, 0.4, 0.5, 0.8, 1]), p = CC * B * R, K = Math.sqrt(p * p + MP * MP) - MP;
      return { q: [`What kinetic energy does a proton have on a circle of radius $${n(R, 1)}$ m in $${n(B, 1)}$ T? Use $pc = 299.8\\,BR$ (MeV) and $mc^2 = 938.3$ MeV. In MeV.`, `$${n(B, 1)}$ T の磁場の中で半径 $${n(R, 1)}$ m の円を回る陽子の運動エネルギーはいくらですか。$pc = 299.8\\,BR$（MeV）と $mc^2 = 938.3$ MeV を使い、MeV で答えてください。`],
        a: { type: 'num', v: K, rel: 0.012, unit: ['MeV', 'MeV'] }, hint: ['$K = \\sqrt{(pc)^2+(mc^2)^2}-mc^2$.', '$K = \\sqrt{(pc)^2+(mc^2)^2}-mc^2$ です。'], sol: [[`$pc = 299.8\\times${n(B, 1)}\\times${n(R, 1)} = ${n(p, 1)}$ MeV.`, `$pc = 299.8\\times${n(B, 1)}\\times${n(R, 1)} = ${n(p, 1)}$ MeV です。`], [`$K = \\sqrt{${n(p, 1)}^2+938.3^2}-938.3 = ${s3(K)}$ MeV.`, `$K = \\sqrt{${n(p, 1)}^2+938.3^2}-938.3 = ${s3(K)}$ MeV です。`]], set: { B } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const V = r.pick([50, 80, 100, 150, 200, 300]), K = Math.sqrt(2 * MP * V / 1000 / PI);
        return { q: [`In an even field with the radio wave tuned to a slow proton, the timing obeys $\\sin\\varphi = \\pi K^2/(2mc^2\\,eV)$. At what energy does the push fail ($\\varphi = 90^\\circ$) for $${V}$ kV? In MeV, with $mc^2 = 938.3$ MeV.`, `一様な磁場で、電波を遅い陽子に合わせると、タイミングは $\\sin\\varphi = \\pi K^2/(2mc^2\\,eV)$ に従います。電圧が $${V}$ kV のとき、押しがなくなる（$\\varphi = 90^\\circ$）のは何 MeV のときですか。$mc^2 = 938.3$ MeV とします。`],
          a: { type: 'num', v: K, rel: 0.01, unit: ['MeV', 'MeV'] }, hint: ['Set the sine to 1 and solve for $K$, with $eV$ in MeV.', '正弦を 1 とおき、$eV$ を MeV で表して $K$ を求めます。'], sol: [[`$K = \\sqrt{2\\,mc^2\\,eV/\\pi} = \\sqrt{2\\times938.3\\times${n(V / 1000, 2)}/\\pi}$.`, `$K = \\sqrt{2\\,mc^2\\,eV/\\pi} = \\sqrt{2\\times938.3\\times${n(V / 1000, 2)}/\\pi}$ です。`], [`$K = ${s3(K)}$ MeV. Four times the voltage buys only twice the energy.`, `$K = ${s3(K)}$ MeV です。電圧を 4 倍にしても、エネルギーは 2 倍にしかなりません。`]], set: { V, shape: 0, df: 0 } };
      }
      return { q: ['To keep the turning time fixed the field must be $B = \\gamma B_0$. A proton on radius $r$ then moves at speed $v = \\omega r$. Write $B/B_0$ in terms of $u = \\omega r/c$.', '周回の時間を一定に保つには、磁場を $B = \\gamma B_0$ にします。このとき半径 $r$ の陽子の速さは $v = \\omega r$ です。$B/B_0$ を $u = \\omega r/c$ で表してください。'],
        a: { type: 'expr', v: '1/sqrt(1-u^2)', vars: ['u'], dom: { u: [0.05, 0.9] }, lhs: ['$B/B_0$', '$B/B_0$'] }, hint: ['$\\gamma = 1/\\sqrt{1-v^2/c^2}$.', '$\\gamma = 1/\\sqrt{1-v^2/c^2}$ です。'], sol: [['With a fixed turning rate, $v/c = \\omega r/c = u$.', '周回の速さが一定なので、$v/c = \\omega r/c = u$ です。'], ['So $B/B_0 = \\gamma = 1/\\sqrt{1-u^2}$: gentle near the center and steep as the edge nears the speed of light.', 'したがって $B/B_0 = \\gamma = 1/\\sqrt{1-u^2}$ です。中心付近ではゆるやかで、縁の速さが光の速さに近づくと急に大きくなります。']], set: { shape: 1 } };
    },
  ];

  Q['pa-focusing'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return { q: ['A four-pole magnet pushes particles that stray left or right back toward the middle. What does it do to those that stray up or down?', '4 極の磁石が、左右にそれた粒子を中心へ押し戻しています。上下にそれた粒子にはどうはたらきますか。'], a: { type: 'choice', opts: [['It pushes them farther away', 'さらに遠ざける'], ['It pushes them back as well', '同じように押し戻す'], ['It leaves them alone', '何もしない'], ['It slows them down', '減速させる']], v: 0 },
        hint: ['In empty space the magnetic field cannot focus in both directions at once.', '何もない空間の磁場は、両方向を同時に絞れません。'], sol: [['The field in the bore obeys $\\partial B_y/\\partial x = \\partial B_x/\\partial y$, which gives the two directions opposite signs.', '穴の中の磁場は $\\partial B_y/\\partial x = \\partial B_x/\\partial y$ に従うので、2 つの方向で符号が逆になります。'], ['That is why the magnets come in pairs, the second turned by a quarter circle.', 'だから磁石を組にして、2 台目を 4 分の 1 回転させます。']], set: { G: 8 } };
      const G = r.pick([4, 5, 8, 10, 16]), l = r.pick([0.3, 0.4, 0.5, 1]), p = r.pick([0.5, 1, 2, 3]), f = 3.33564 * p / (G * l);
      return { q: [`A magnet $${n(l, 1)}$ m long has a gradient of $${G}$ T/m. What is its focal length for protons of $${n(p, 1)}$ GeV/c? Use $1/f = Gl/(3.336\\,p)$; in meters.`, `長さ $${n(l, 1)}$ m、勾配 $${G}$ T/m の磁石があります。$${n(p, 1)}$ GeV/c の陽子に対する焦点距離はいくらですか。$1/f = Gl/(3.336\\,p)$ を使い、m で答えてください。`], a: { type: 'num', v: f, rel: 0.008, unit: ['m', 'm'] }, hint: ['Work out $Gl/(3.336p)$, then turn it over.', '$Gl/(3.336p)$ を計算し、逆数をとります。'],
        sol: [[`$1/f = ${G}\\times${n(l, 1)}/(3.336\\times${n(p, 1)}) = ${s3(1 / f)}$ per meter.`, `$1/f = ${G}\\times${n(l, 1)}/(3.336\\times${n(p, 1)}) = ${s3(1 / f)}$ m⁻¹ です。`], [`$f = ${s3(f)}$ m. Faster particles are harder to bend, so $f$ grows with momentum.`, `$f = ${s3(f)}$ m です。速い粒子ほど曲げにくいので、$f$ は運動量とともに長くなります。`]], ...(l === 0.4 ? { set: { G, p } } : {}) };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.pick([0.6, 0.8, 1, 1.5, 2]), d = r.pick([1, 1.2, 1.5, 2, 2.5, 3]), c = 1 - d * d / (2 * f * f), ok = f > d / 2;
        return { q: [`Thin lenses of focal length $\\pm${n(f, 1)}$ m alternate $${n(d, 1)}$ m apart. Work out half the trace of the matrix for one pair, $1-d^2/2f^2$.`, `焦点距離 $\\pm${n(f, 1)}$ m の薄いレンズが、$${n(d, 1)}$ m おきに交互に並んでいます。1 組の行列のトレースの半分 $1-d^2/2f^2$ を計算してください。`], a: { type: 'num', v: c, tol: 0.006 }, hint: ['The line is stable when this lies between $-1$ and $1$.', 'この値が $-1$ と $1$ の間なら安定です。'],
          sol: [[`$1-${n(d, 1)}^2/(2\\times${n(f, 1)}^2) = ${n(c, 3)}$.`, `$1-${n(d, 1)}^2/(2\\times${n(f, 1)}^2) = ${n(c, 3)}$ です。`], [Math.abs(f - d / 2) < 1e-9 ? 'That is exactly the edge of stability, $f=d/2$.' : ok ? 'It lies between $-1$ and $1$: the beam stays together.' : 'It is below $-1$: the beam is thrown out.', Math.abs(f - d / 2) < 1e-9 ? 'ちょうど安定の境目 $f=d/2$ です。' : ok ? '$-1$ と $1$ の間なので、ビームはまとまり続けます。' : '$-1$ より小さいので、ビームは飛び散ります。']], set: { d } };
      }
      const e = r.pick([1, 2, 5, 10, 20]), b = r.pick([2, 5, 10, 40, 100]), s = Math.sqrt(e * b);
      return { q: [`A beam has emittance $${e}$ mm mrad, and at one place $\\beta = ${b}$ m. How wide is it there, $\\sigma=\\sqrt{\\varepsilon\\beta}$? In mm.`, `ビームのエミッタンスは $${e}$ mm mrad で、ある場所での $\\beta$ は $${b}$ m です。そこでの幅 $\\sigma=\\sqrt{\\varepsilon\\beta}$ は何 mm ですか。`], a: { type: 'num', v: s, rel: 0.008, unit: ['mm', 'mm'] }, hint: ['1 mm mrad times 1 m is 1 mm².', '1 mm mrad と 1 m の積は 1 mm² です。'], sol: [[`$\\sigma = \\sqrt{${e}\\times${b}} = ${s3(s)}$ mm.`, `$\\sigma = \\sqrt{${e}\\times${b}} = ${s3(s)}$ mm です。`], ['The magnets set $\\beta$; the emittance is what the source gave the beam, and no magnet can shrink it.', '$\\beta$ は磁石で決まります。エミッタンスはビームが生まれたときに決まり、磁石では小さくできません。']] };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) return { q: ['A lens of focal length $f$ is followed, a distance $d$ later, by one of focal length $-f$. Using $1/F = 1/f_1+1/f_2-d/(f_1f_2)$, write the strength $1/F$ of the pair.', '焦点距離 $f$ のレンズの後ろ、距離 $d$ のところに、焦点距離 $-f$ のレンズがあります。$1/F = 1/f_1+1/f_2-d/(f_1f_2)$ を使い、組の強さ $1/F$ を表してください。'], a: { type: 'expr', v: 'd/f^2', vars: ['d', 'f'], lhs: ['$1/F$', '$1/F$'] }, hint: ['The first two terms cancel.', '最初の 2 項は打ち消し合います。'], sol: [['$1/f-1/f = 0$, and $-d/(f\\cdot(-f)) = d/f^2$.', '$1/f-1/f = 0$、$-d/(f\\cdot(-f)) = d/f^2$ です。'], ['It is positive, so the pair focuses, and swapping the two lenses changes nothing. That is why it works sideways and up and down at once.', '正なので、組としては絞ります。2 枚を入れ替えても変わりません。だから左右と上下で同時にはたらきます。']] };
      const d = r.pick([1, 1.2, 1.5, 2, 2.5, 3]), p = r.pick([0.5, 1, 2]), G = 3.33564 * p / (0.4 * d / 2);
      return { q: [`Magnets $0.4$ m long stand $${n(d, 1)}$ m apart in a proton line at $${n(p, 1)}$ GeV/c. Treating them as thin, at what gradient does the beam become unstable ($f = d/2$)? In T/m, with $1/f = Gl/(3.336\\,p)$.`, `$${n(p, 1)}$ GeV/c の陽子の列に、長さ $0.4$ m の磁石が $${n(d, 1)}$ m おきに並んでいます。薄いレンズとみなすと、ビームが不安定になる（$f = d/2$）勾配はいくらですか。$1/f = Gl/(3.336\\,p)$ を使い、T/m で答えてください。`], a: { type: 'num', v: G, rel: 0.01, unit: ['T/m', 'T/m'] }, hint: ['Put $f=d/2$ and solve for $G$.', '$f=d/2$ とおいて $G$ について解きます。'],
        sol: [[`$G = 3.336\\,p/(l\\,d/2) = 3.336\\times${n(p, 1)}/(0.4\\times${n(d / 2, 2)}) = ${s3(G)}$ T/m.`, `$G = 3.336\\,p/(l\\,d/2) = 3.336\\times${n(p, 1)}/(0.4\\times${n(d / 2, 2)}) = ${s3(G)}$ T/m です。`], ['The real length of the magnets shifts this by a few percent: try values on both sides of it in the figure.', '磁石には長さがあるので、実際の境目は数パーセントずれます。図で両側の値を試してください。']], set: { d, p, G: Math.min(20, Math.round(G * 10) / 10) } };
    },
  ];

  Q['pa-synchrotron'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const p = r.pick([3, 28, 400, 450, 1000, 6800, 7000]), rho = r.pick({ 3: [6, 10], 28: [70, 85], 400: [740, 1000], 450: [740, 2804], 1000: [754, 1000], 6800: [2804], 7000: [2804, 10000] }[p]), B = p / (0.299792458 * rho);
        return { q: [`What magnetic field keeps protons of momentum $${p}$ GeV/c on a bending radius of $${rho}$ m? Use $B = p/(0.2998\\,\\rho)$; in tesla.`, `運動量 $${p}$ GeV/c の陽子を、曲げ半径 $${rho}$ m に保つ磁場はいくらですか。$B = p/(0.2998\\,\\rho)$ を使い、T で答えてください。`], a: { type: 'num', v: B, rel: 0.006, unit: ['T', 'T'] }, hint: ['Divide, with $p$ in GeV/c and $\\rho$ in meters.', '$p$ を GeV/c、$\\rho$ を m として割ります。'], sol: [[`$B = ${p}/(0.2998\\times${rho}) = ${s3(B)}$ T.`, `$B = ${p}/(0.2998\\times${rho}) = ${s3(B)}$ T です。`], [B < 2 ? 'Iron magnets can do that.' : 'That is beyond iron, which gives up at about 2 T, and calls for superconducting coils.', B < 2 ? '鉄の磁石で足ります。' : '鉄の磁石の限界（約 2 T）を超えるので、超伝導コイルが必要です。']], set: { kind: 0, lE: Math.min(4, Number(Math.log10(Math.hypot(p, 0.938272)).toFixed(2))), lr: Math.min(3.6, Number(Math.log10(rho).toFixed(2))) } };
      }
      return { q: ['A particle has slightly too little energy and reaches the cavity late, on the rising slope of the wave. What happens?', 'エネルギーが少し足りない粒子が、波の上り坂で、遅れて空洞に着きます。何が起こりますか。'], a: { type: 'choice', opts: [['It gets a bigger push and catches up', '大きく押されて、追いつく'], ['It gets a smaller push and falls further behind', '小さく押されて、さらに遅れる'], ['It gets the same push as the others', 'ほかの粒子と同じだけ押される'], ['It is lost at once', 'すぐに失われる']], v: 0 }, hint: ['On a rising slope, later means higher.', '上り坂では、遅いほど波は高くなります。'], sol: [['Later on a rising slope the voltage is higher, so the late particle gains more than the rest.', '上り坂では、遅いほど電圧が高いので、遅れた粒子はほかより多くのエネルギーを得ます。'], ['It overshoots, comes early next time, and gets less. So the bunch swings about the right energy instead of falling apart.', 'すると今度は行き過ぎて早く着き、小さく押されます。こうして塊は崩れずに、正しいエネルギーのまわりで揺れ続けます。']], set: { ps: 20 } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [E, rho] = r.pick([[3, 10], [6, 23], [8, 39.3], [2, 5.6], [1, 2], [50, 3026], [104.5, 3026]]), U = 88.46 * E ** 4 / rho;
        return { q: [`Electrons of $${n(E, 1)}$ GeV run on a bending radius of $${n(rho, 1)}$ m. How much energy does each lose per turn? Use $U_0 = 88.46\\,E^4/\\rho$ keV; in MeV.`, `$${n(E, 1)}$ GeV の電子が、曲げ半径 $${n(rho, 1)}$ m の輪を回っています。1 周ごとに失うエネルギーはいくらですか。$U_0 = 88.46\\,E^4/\\rho$ keV を使い、MeV で答えてください。`], a: { type: 'num', v: U / 1000, rel: 0.01, unit: ['MeV', 'MeV'] }, hint: ['Fourth power first, then divide by the radius.', 'まず 4 乗し、それから半径で割ります。'], sol: [[`$${n(E, 1)}^4 = ${sig(E ** 4, 4)}$, so $U_0 = 88.46\\times${sig(E ** 4, 4)}/${n(rho, 1)} = ${sig(U, 4)}$ keV.`, `$${n(E, 1)}^4 = ${sig(E ** 4, 4)}$ なので、$U_0 = 88.46\\times${sig(E ** 4, 4)}/${n(rho, 1)} = ${sig(U, 4)}$ keV です。`], [`That is $${s3(U / 1000)}$ MeV, or $${s3(U / E / 1e4)}$ percent of the energy, on every turn.`, `つまり $${s3(U / 1000)}$ MeV で、1 周ごとにエネルギーの $${s3(U / E / 1e4)}$ パーセントを失います。`]], set: { kind: 1, lE: Number(Math.log10(E).toFixed(2)), lr: Math.max(0.5, Number(Math.log10(rho).toFixed(2))) } };
      }
      const E = r.pick([1, 2, 3, 6, 8]), g = E * 1000 / ME, L = r.pick([10, 20, 30, 50]), w = L / g * 1000;
      return { q: [`Light from an electron of $${E}$ GeV leaves within an angle of about $1/\\gamma$. How wide has the beam of light spread after $${L}$ m? In mm, with $mc^2 = 0.511$ MeV.`, `$${E}$ GeV の電子の光は、およそ $1/\\gamma$ の角度の中に出ます。$${L}$ m 先で、光はどれだけの幅に広がりますか。$mc^2 = 0.511$ MeV として、mm で答えてください。`], a: { type: 'num', v: w, rel: 0.012, unit: ['mm', 'mm'] }, hint: ['$\\gamma$ is the energy divided by $mc^2$.', '$\\gamma$ は、エネルギーを $mc^2$ で割ったものです。'], sol: [[`$\\gamma = ${E * 1000}/0.511 = ${s3(g)}$.`, `$\\gamma = ${E * 1000}/0.511 = ${s3(g)}$ です。`], [`$${L}$ m$/${s3(g)} = ${s3(w)}$ mm: a needle of light.`, `$${L}$ m$/${s3(g)} = ${s3(w)}$ mm です。針のように細い光です。`]], set: { kind: 1, lE: Number(Math.log10(E).toFixed(2)) } };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const k = r.pick([2, 3, 1.5]), keep = r.pick([0, 1]), v = keep ? k ** 3 : k ** 4;
        return { q: [keep ? `An electron ring is to run at $${n(k, 1)}$ times its energy while losing the same fraction of its energy per turn. By what factor must the bending radius grow?` : `An electron ring is to run at $${n(k, 1)}$ times its energy while losing the same number of MeV per turn. By what factor must the bending radius grow?`, keep ? `電子の輪のエネルギーを $${n(k, 1)}$ 倍にし、1 周で失うエネルギーの割合は変えないことにします。曲げ半径を何倍にしなければなりませんか。` : `電子の輪のエネルギーを $${n(k, 1)}$ 倍にし、1 周で失うエネルギー（MeV）は変えないことにします。曲げ半径を何倍にしなければなりませんか。`], a: { type: 'num', v, rel: 0.006 }, hint: ['The loss goes as $E^4/\\rho$.', '損失は $E^4/\\rho$ に比例します。'],
          sol: [keep ? ['The fraction lost goes as $E^3/\\rho$.', '失う割合は $E^3/\\rho$ に比例します。'] : ['The loss goes as $E^4/\\rho$.', '損失は $E^4/\\rho$ に比例します。'], [`$${n(k, 1)}^${keep ? 3 : 4} = ${n(v, 3)}$. Rings for electrons soon become impossibly long.`, `$${n(k, 1)}^${keep ? 3 : 4} = ${n(v, 3)}$ 倍です。電子の輪は、すぐに実現できない長さになってしまいます。`]], set: { kind: 1 } };
      }
      return { q: ['A ring can hold at most field $B$ on bending radius $R$ and its cavities can restore at most energy $U$ per turn. For electrons the loss is $C E^4/R$. Write the highest energy the cavities allow.', 'ある輪の曲げ半径は $R$ で、加速空洞が 1 周ごとに補えるエネルギーは最大で $U$ です。電子の損失は $C E^4/R$ です。空洞が許す最高のエネルギーを表してください。'], a: { type: 'expr', v: '(U R/C)^(1/4)', vars: ['U', 'R', 'C'], lhs: ['$E$', '$E$'] }, hint: ['Set the loss equal to $U$.', '損失を $U$ に等しいとおきます。'], sol: [['$C E^4/R = U$ gives $E = (UR/C)^{1/4}$.', '$C E^4/R = U$ から $E = (UR/C)^{1/4}$ です。'], ['Doubling the cavities adds only 19 percent to the energy.', '加速空洞を 2 倍にしても、エネルギーは 19 パーセントしか増えません。']], set: { kind: 1 } };
    },
  ];
})();
