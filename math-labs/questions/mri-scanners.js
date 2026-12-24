'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const GB = 42.58, E = Math.exp;
  const TIS = [['white matter', '白質', 0.63, 681, 72], ['gray matter', '灰白質', 0.71, 998, 95], ['cerebrospinal fluid', '髄液', 1, 4300, 2000], ['fat', '脂肪', 0.9, 382, 68]];

  /* ---------------- mri-spins ---------------- */
  Q['mri-spins'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const B = r.pick([0.5, 1, 1.5, 2, 3, 4, 5, 7]), v = GB * B;
        return {
          q: [`At what frequency do protons turn in a field of $${n(B, 1)}$ T? Use $\\bar\\gamma = 42.58$ MHz/T. In MHz, one decimal.`, `$${n(B, 1)}$ T の磁場の中で、陽子はどの周波数で回りますか。$\\bar\\gamma = 42.58$ MHz/T を使い、MHz で小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.06, unit: ['MHz', 'MHz'] }, hint: ['$f_0 = \\bar\\gamma B_0$.', '$f_0 = \\bar\\gamma B_0$ です。'],
          sol: [[`$42.58 \\times ${n(B, 1)} = ${n(v, 1)}$ MHz.`, `$42.58 \\times ${n(B, 1)} = ${n(v, 1)}$ MHz です。`], ['This is in the range of short-wave and FM radio, which is why the scanner room is shielded like a cage.', '短波や FM ラジオの範囲の周波数です。そのため撮影室は、かごのように電波から遮蔽されています。']],
          set: { B },
        };
      }
      const a = r.pick([15, 30, 45, 60, 90, 120, 135, 150]), v = Math.sin((a * Math.PI) / 180);
      return {
        q: [`A pulse tips the magnetization by $${a}^\\circ$ from the field direction. What fraction of it lies across the field right after the pulse? Three decimals.`, `パルスが磁化を磁場の向きから $${a}^\\circ$ 倒しました。パルスの直後、磁場に垂直な成分は全体の何倍ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0012 }, hint: ['Draw the arrow and its shadow on the transverse plane.', '矢印と、垂直な面に落ちるその影を描いてみてください。'],
        sol: [[`$M_{xy} = \\sin ${a}^\\circ = ${n(v, 3)}$.`, `$M_{xy} = \\sin ${a}^\\circ = ${n(v, 3)}$ です。`], [a === 90 ? 'A right angle gives the largest signal.' : 'A right angle would have given 1, the largest signal.', a === 90 ? '直角のとき信号は最大になります。' : '直角なら 1 で、信号は最大になります。']], set: { a, t: 0, view: 1 },
      };
    },
    (r) => {
      const [en, ja, , T1, T2] = r.pick(TIS), k = r.int(0, 1), t = k ? r.step(100, 2000, 50) : Math.round((r.real(0.3, 2.5, 2) * T2) / 5) * 5, v = k ? 1 - E(-t / T1) : E(-t / T2);
      const i = TIS.findIndex((x) => x[0] === en);
      return {
        q: k ? [`For ${en} at 1.5 T, $T_1 = ${T1}$ ms. What is $M_z$, $${t}$ ms after a $90^\\circ$ pulse? Three decimals.`, `1.5 T での${ja}は $T_1 = ${T1}$ ms です。$90^\\circ$ パルスの $${t}$ ms 後の $M_z$ はいくらですか。小数第 3 位まで答えてください。`]
          : [`For ${en}, $T_2 = ${T2}$ ms. What is $M_{xy}$, $${t}$ ms after a $90^\\circ$ pulse? Three decimals.`, `${ja}は $T_2 = ${T2}$ ms です。$90^\\circ$ パルスの $${t}$ ms 後の $M_{xy}$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0015 }, hint: k ? ['$M_z = 1 - e^{-t/T_1}$ after a right-angle pulse.', '直角のパルスのあとは $M_z = 1 - e^{-t/T_1}$ です。'] : ['$M_{xy} = e^{-t/T_2}$.', '$M_{xy} = e^{-t/T_2}$ です。'],
        sol: k ? [[`$e^{-${t}/${T1}} = ${n(E(-t / T1), 3)}$.`, `$e^{-${t}/${T1}} = ${n(E(-t / T1), 3)}$ です。`], [`$M_z = 1 - ${n(E(-t / T1), 3)} = ${n(v, 3)}$: that share of the magnetization is ready for the next pulse.`, `$M_z = 1 - ${n(E(-t / T1), 3)} = ${n(v, 3)}$ で、磁化のこの割合が次のパルスに使えます。`]]
          : [[`$t/T_2 = ${n(t / T2, 3)}$.`, `$t/T_2 = ${n(t / T2, 3)}$ です。`], [`$M_{xy} = e^{-${n(t / T2, 3)}} = ${n(v, 3)}$: that share of the signal is left.`, `$M_{xy} = e^{-${n(t / T2, 3)}} = ${n(v, 3)}$ で、信号のこの割合が残っています。`]],
        set: { tis: i, a: 90, t, view: 1, B: 1.5 },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const T2 = r.step(40, 200, 5), s = r.pick([50, 25, 20, 10, 5]), v = T2 * Math.log(100 / s);
        return {
          q: [`A tissue has $T_2 = ${T2}$ ms. How long after the pulse is $${s}\\%$ of the signal left? In ms, one decimal.`, `ある組織の $T_2$ は $${T2}$ ms です。信号が $${s}\\%$ になるのはパルスの何 ms 後ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.12, unit: ['ms', 'ms'] }, hint: ['Solve $e^{-t/T_2} = f$ for $t$.', '$e^{-t/T_2} = f$ を $t$ について解きます。'],
          sol: [[`$t = T_2\\ln(1/${n(s / 100, 2)}) = ${T2} \\times ${n(Math.log(100 / s), 3)}$.`, `$t = T_2\\ln(1/${n(s / 100, 2)}) = ${T2} \\times ${n(Math.log(100 / s), 3)}$ です。`], [`$t = ${n(v, 1)}$ ms. Whatever is to be measured must be measured within that time.`, `$t = ${n(v, 1)}$ ms です。測るべきものは、この時間のうちに測らなければなりません。`]],
        };
      }
      if (f === 1) return {
        q: ['A pulse of $180^\\circ$ turns the magnetization upside down. Write the time at which $M_z$ passes zero, as a function of $T$ (standing for $T_1$).', '$180^\\circ$ のパルスが磁化を上下逆さまにします。$M_z$ が 0 を通る時刻を、$T_1$ を $T$ と書いて、$T$ の関数で表してください。'],
        a: { type: 'expr', v: 'T*ln(2)', vars: ['T'], dom: { T: [0.4, 4] }, lhs: ['$t_0 =$', '$t_0 =$'] }, hint: ['After an inversion $M_z = 1 - 2e^{-t/T_1}$.', '反転のあとは $M_z = 1 - 2e^{-t/T_1}$ です。'],
        sol: [['$1 - 2e^{-t/T} = 0$ gives $e^{-t/T} = \\tfrac12$.', '$1 - 2e^{-t/T} = 0$ から $e^{-t/T} = \\tfrac12$ です。'], ['$t_0 = T\\ln 2 \\approx 0.69\\,T$. A reading taken then hears nothing from that tissue.', '$t_0 = T\\ln 2 \\approx 0.69\\,T$ です。その時に読むと、その組織からは何も聞こえません。']], set: { a: 180, view: 1 },
      };
      const c = r.pick([0, 1, 2]);
      return {
        q: [['Neighboring protons lose step with one another. Which quantity falls because of this alone?', 'The field is raised from 1.5 T to 3 T. What happens to $T_1$ of brain tissue?', 'The field is raised from 1.5 T to 3 T. What happens to the surplus of aligned protons?'][c], ['隣り合う陽子の足並みが乱れます。それだけで減る量はどれですか？', '磁場を 1.5 T から 3 T に上げます。脳の組織の $T_1$ はどうなりますか？', '磁場を 1.5 T から 3 T に上げます。磁場の向きにそろう陽子の余りはどうなりますか？'][c]],
        a: { type: 'choice', opts: [['$M_{xy}$, the part across the field', '磁場に垂直な成分 $M_{xy}$'], ['It gets longer, by roughly a third', 'およそ 3 分の 1 長くなる'], ['It doubles', '2 倍になる'], ['$M_z$, the part along the field', '磁場に沿った成分 $M_z$']], v: c }, hint: ['Think of which clock is involved, $T_1$, $T_2$ or neither.', '関わるのは $T_1$、$T_2$、どちらでもない、のどれかを考えます。'],
        sol: [[['Losing step exchanges no energy with the surroundings, so $M_z$ is untouched.', 'Measured values follow $T_1 \\propto B_0^{0.38}$, and $2^{0.38} = 1.30$.', '$P = hf_0/2k_{\\rm B}T$ is proportional to the field.'][c], ['足並みが乱れても、まわりとエネルギーをやりとりしないので、$M_z$ は変わりません。', '測定値は $T_1 \\propto B_0^{0.38}$ に従い、$2^{0.38} = 1.30$ です。', '$P = hf_0/2k_{\\rm B}T$ は磁場に比例します。'][c]], [['Arrows that point in different directions across the field add up to less, so $M_{xy}$ falls.', 'White matter goes from about 680 to about 890 ms, so timings must be adjusted.', 'Twice the magnetization is the main reason for building stronger magnets.'][c], ['磁場に垂直な面で違う向きを向いた矢印は、足し合わせると短くなるので、$M_{xy}$ が減ります。', '白質では約 680 ms から約 890 ms になるので、時間設定を変える必要があります。', '磁化が 2 倍になることが、より強い磁石をつくる主な理由です。'][c]]],
      };
    },
  ];

  /* ---------------- mri-gradients ---------------- */
  Q['mri-gradients'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const G = r.step(5, 30, 1), z = r.step(10, 80, 5), v = (GB * G * z) / 1000;
        return {
          q: [`A gradient of $${G}$ mT/m is on. How far is the resonance frequency at $z = ${z}$ mm from that at the center? In kHz, two decimals ($\\bar\\gamma = 42.58$ MHz/T).`, `$${G}$ mT/m の傾斜磁場をかけています。$z = ${z}$ mm での共鳴周波数は、中心と何 kHz 違いますか。小数第 2 位まで答えてください（$\\bar\\gamma = 42.58$ MHz/T）。`],
          a: { type: 'num', v, tol: 0.012, unit: ['kHz', 'kHz'] }, hint: ['1 MHz/T is 1 kHz/mT.', '1 MHz/T は 1 kHz/mT です。'],
          sol: [[`The extra field is $${G} \\times ${n(z / 1000, 3)} = ${n((G * z) / 1000, 3)}$ mT.`, `加わる磁場は $${G} \\times ${n(z / 1000, 3)} = ${n((G * z) / 1000, 3)}$ mT です。`], [`$\\Delta f = 42.58 \\times ${n((G * z) / 1000, 3)} = ${n(v, 2)}$ kHz. Shift the pulse by this much and that slab answers.`, `$\\Delta f = 42.58 \\times ${n((G * z) / 1000, 3)} = ${n(v, 2)}$ kHz です。パルスをこれだけずらすと、その断面が応答します。`]], set: { G, z },
        };
      }
      const N = r.pick([64, 128, 192, 256, 320, 512]), F = r.pick([180, 200, 220, 240, 256]);
      return {
        q: [`A picture $${F}$ mm wide has $${N}$ elements across. How large is one element? In mm, two decimals.`, `幅 $${F}$ mm の画像が一辺 $${N}$ 画素でできています。1 画素の大きさはいくらですか。mm で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v: F / N, tol: 0.006, unit: ['mm', 'mm'] }, hint: ['$\\Delta x = \\mathrm{FOV}/N$.', '$\\Delta x = \\mathrm{FOV}/N$ です。'],
        sol: [[`$${F}/${N} = ${n(F / N, 2)}$ mm.`, `$${F}/${N} = ${n(F / N, 2)}$ mm です。`], ['Halving it takes twice as many lines, and each element then holds a quarter of the protons.', 'これを半分にするには 2 倍の数の線が必要で、1 画素に含まれる陽子は 4 分の 1 になります。']],
      };
    },
    (r) => {
      if (r.int(0, 1) === 0) {
        const G = r.step(5, 30, 1), bw = r.step(0.5, 4, 0.1), v = (1000 * bw) / (GB * G);
        return {
          q: [`A pulse with a bandwidth of $${n(bw, 1)}$ kHz is sent under a gradient of $${G}$ mT/m. How thick is the slab it tips? In mm, two decimals.`, `帯域幅 $${n(bw, 1)}$ kHz のパルスを、$${G}$ mT/m の傾斜磁場のもとで送ります。倒れる断面の厚さはいくらですか。mm で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.012, unit: ['mm', 'mm'] }, hint: ['$\\Delta z = \\mathrm{BW}/(\\bar\\gamma G)$.', '$\\Delta z = \\mathrm{BW}/(\\bar\\gamma G)$ です。'],
          sol: [[`The frequency changes by $42.58 \\times ${G} = ${n(GB * G, 0)}$ kHz per meter, $${n((GB * G) / 1000, 3)}$ kHz per millimeter.`, `周波数は 1 m あたり $42.58 \\times ${G} = ${n(GB * G, 0)}$ kHz、1 mm あたり $${n((GB * G) / 1000, 3)}$ kHz 変わります。`], [`$\\Delta z = ${n(bw, 1)}/${n((GB * G) / 1000, 3)} = ${n(v, 2)}$ mm. A steeper gradient or a narrower band gives a thinner slab.`, `$\\Delta z = ${n(bw, 1)}/${n((GB * G) / 1000, 3)} = ${n(v, 2)}$ mm です。傾きを急にするか、帯域を狭くすると、断面は薄くなります。`]], set: { G, bw },
        };
      }
      const N = r.pick([64, 128, 256]), TR = r.pick([400, 500, 600, 2000, 3000, 4000]), v = (N * TR) / 1000;
      return {
        q: [`One line of k-space is read after each pulse, and pulses follow every $${TR}$ ms. How long do $${N}$ lines take? In seconds.`, `パルス 1 回ごとに k 空間の線を 1 本読み、パルスは $${TR}$ ms ごとに送ります。$${N}$ 本の線を読むのに何秒かかりますか。`],
        a: { type: 'num', v, tol: 0.06, unit: ['s', '秒'] }, hint: ['Multiply, and convert to seconds.', '掛け算をして、秒に直します。'],
        sol: [[`$${N} \\times ${n(TR / 1000, 1)}$ s $= ${n(v, 1)}$ s.`, `$${N} \\times ${n(TR / 1000, 1)}$ s $= ${n(v, 1)}$ s です。`], [v > 200 ? 'That is several minutes of lying still, which is why scanners now read many lines after each pulse.' : 'Reading several lines after each pulse shortens this in proportion.', v > 200 ? '何分も動かずにいなければなりません。そのため今のスキャナーは、パルス 1 回で何本もの線を読みます。' : 'パルス 1 回で何本も読めば、その分だけ短くなります。']],
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const dz = r.pick([1, 2, 3, 4, 5]), bw = r.pick([1, 1.5, 2, 2.5, 3]), v = (1000 * bw) / (GB * dz);
        return {
          q: [`You want a slab $${dz}$ mm thick with a pulse of $${n(bw, 1)}$ kHz bandwidth. What gradient do you need? In mT/m, one decimal.`, `帯域幅 $${n(bw, 1)}$ kHz のパルスで厚さ $${dz}$ mm の断面を選びたいとします。必要な傾斜磁場はいくらですか。mT/m で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.12, unit: ['mT/m', 'mT/m'] }, hint: ['Turn $\\Delta z = \\mathrm{BW}/(\\bar\\gamma G)$ around.', '$\\Delta z = \\mathrm{BW}/(\\bar\\gamma G)$ を $G$ について解きます。'],
          sol: [[`$G = \\mathrm{BW}/(\\bar\\gamma\\Delta z) = ${n(bw * 1000, 0)}/(42.58 \\times ${dz})$.`, `$G = \\mathrm{BW}/(\\bar\\gamma\\Delta z) = ${n(bw * 1000, 0)}/(42.58 \\times ${dz})$ です。`], [`$G = ${n(v, 1)}$ mT/m, ${v > 40 ? 'near the limit of a clinical gradient coil' : 'well within reach of a clinical gradient coil'}.`, `$G = ${n(v, 1)}$ mT/m で、${v > 40 ? '臨床用の傾斜磁場コイルの限界に近い値です' : '臨床用の傾斜磁場コイルで十分に出せる値です'}。`]],
        };
      }
      if (f === 1) {
        const G = r.step(5, 30, 1), F = r.pick([200, 220, 240, 250]), N = r.pick([128, 256]), km = N / 2 / (F / 1000), t = km / (GB * 1e6 * G * 1e-3) * 1e3;
        return {
          q: [`The pen must travel from the center of k-space to $k_{\\max} = N/(2\\,\\mathrm{FOV})$ with $N = ${N}$ and $\\mathrm{FOV} = ${F}$ mm, under a gradient of $${G}$ mT/m. How long does it take? In ms, three decimals.`, `$N = ${N}$、$\\mathrm{FOV} = ${F}$ mm のとき、ペンは $${G}$ mT/m の傾斜磁場で k 空間の中心から $k_{\\max} = N/(2\\,\\mathrm{FOV})$ まで動きます。何 ms かかりますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: t, rel: 0.006, unit: ['ms', 'ms'] }, hint: ['$k = \\bar\\gamma Gt$ with a steady gradient.', '傾斜磁場が一定なら $k = \\bar\\gamma Gt$ です。'],
          sol: [[`$k_{\\max} = ${N}/(2 \\times ${n(F / 1000, 2)}) = ${n(km, 1)}$ per meter.`, `$k_{\\max} = ${N}/(2 \\times ${n(F / 1000, 2)}) = ${n(km, 1)}$（1 m あたり）です。`], [`$\\bar\\gamma G = 42.58 \\times ${G} = ${n(GB * G, 0)}$ per meter per millisecond, so $t = ${n(t, 3)}$ ms: far shorter than $T_2$, so many lines fit into one echo train.`, `$\\bar\\gamma G = 42.58 \\times ${G} = ${n(GB * G, 0)}$（1 m、1 ms あたり）なので、$t = ${n(t, 3)}$ ms です。$T_2$ よりはるかに短く、1 回のパルスで何本もの線を読めます。`]],
        };
      }
      const c = r.pick([0, 1, 2]);
      return {
        q: [['Only the 16 lines nearest the center of k-space are read. What does the picture look like?', 'All lines but the central ones are read. What does the picture look like?', 'Every other line of k-space is skipped, over the full range. What does the picture look like?'][c], ['k 空間の中心に最も近い 16 本の線だけを読みます。画像はどう見えますか？', '中央以外の線をすべて読みます。画像はどう見えますか？', 'k 空間の全範囲で、線を 1 本おきに飛ばします。画像はどう見えますか？'][c]],
        a: { type: 'choice', opts: [['Right light and shade, but blurred up and down', '明暗は正しいが、上下方向にぼける'], ['Edges only, with little light and shade', '輪郭だけで、明暗がほとんどない'], ['Sharp, but overlapped by a copy of itself', '鋭いが、自分の写しと重なる'], ['The upper half is missing', '上半分が欠ける']], v: c }, hint: ['Range in k-space sets detail; spacing sets the field of view.', 'k 空間の範囲が細かさを、間隔が視野を決めます。'],
        sol: [[['The center holds the broad stripes, which carry the light and shade.', 'The outer lines hold only fine stripes.', 'Doubling the spacing $\\Delta k$ halves the field of view $1/\\Delta k$.'][c], ['中央には幅の広い縞があり、それが明暗を担います。', '外側の線には細かい縞しかありません。', '間隔 $\\Delta k$ を 2 倍にすると、視野 $1/\\Delta k$ は半分になります。'][c]], [['Without the outer lines, fine detail in the direction of the missing lines is lost.', 'Fine stripes add up to outlines and cancel elsewhere.', 'What lies outside the smaller field is folded back in. Several receiver coils together can undo the folding, which is how parallel imaging saves time.'][c], ['外側の線がないので、その方向の細かい部分が失われます。', '細かい縞は輪郭では足し合わさり、ほかの所では打ち消し合います。', '小さくなった視野の外にあるものが折り返して重なります。複数の受信コイルを使うと折り返しを解けるので、パラレルイメージングは時間を節約できます。'][c]]],
        ...(c < 2 ? { set: [{ n: 16, ord: 0 }, { n: 112, ord: 1 }][c] } : {}),
      };
    },
  ];

  /* ---------------- mri-contrast ---------------- */
  const S = (t, TR, TE) => t[2] * (1 - E(-TR / t[3])) * E(-TE / t[4]);
  Q['mri-contrast'] = [
    (r) => {
      if (r.int(0, 1) === 0) {
        const t = r.pick(TIS), TR = r.pick([400, 500, 600, 800, 1000, 2000, 3000, 4000]), v = 1 - E(-TR / t[3]);
        return {
          q: [`At 1.5 T ${t[0]} has $T_1 = ${t[3]}$ ms. What fraction of its magnetization has recovered after $T_R = ${TR}$ ms? Three decimals.`, `1.5 T での${t[1]}は $T_1 = ${t[3]}$ ms です。$T_R = ${TR}$ ms の後、磁化のどれだけの割合が回復していますか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.0015 }, hint: ['$1 - e^{-T_R/T_1}$.', '$1 - e^{-T_R/T_1}$ です。'],
          sol: [[`$T_R/T_1 = ${n(TR / t[3], 3)}$.`, `$T_R/T_1 = ${n(TR / t[3], 3)}$ です。`], [`$1 - e^{-${n(TR / t[3], 3)}} = ${n(v, 3)}$${v < 0.4 ? ': still low, so this tissue comes out dark.' : '.'}`, `$1 - e^{-${n(TR / t[3], 3)}} = ${n(v, 3)}$ です。${v < 0.4 ? 'まだ低いので、この組織は暗く写ります。' : ''}`]], set: { TR, TI: 0, B: 0 },
        };
      }
      const c = r.pick([0, 1, 2]);
      return {
        q: [['Short $T_R$ and short $T_E$: which weighting is this?', 'Long $T_R$ and long $T_E$: which weighting is this?', 'Long $T_R$ and short $T_E$: which weighting is this?'][c], ['$T_R$ も $T_E$ も短い場合、どの強調画像ですか？', '$T_R$ も $T_E$ も長い場合、どの強調画像ですか？', '$T_R$ が長く $T_E$ が短い場合、どの強調画像ですか？'][c]],
        a: { type: 'choice', fixed: true, opts: [['$T_1$-weighted', '$T_1$ 強調画像'], ['$T_2$-weighted', '$T_2$ 強調画像'], ['Proton-density-weighted', 'プロトン密度強調画像']], v: c }, hint: ['Short $T_R$ lets $T_1$ show. Long $T_E$ lets $T_2$ show.', '$T_R$ が短いと $T_1$ の差が、$T_E$ が長いと $T_2$ の差が現れます。'],
        sol: [[['A short $T_R$ catches tissues at different stages of recovery; a short $T_E$ leaves no time for decay.', 'After a long $T_R$ all have recovered; a long $T_E$ lets them decay by different amounts.', 'Everything has recovered and nothing has decayed.'][c], ['$T_R$ が短いと、組織は回復の途中のさまざまな段階で次のパルスを受けます。$T_E$ が短いので、減衰する時間はありません。', '$T_R$ が長いとすべてが回復し、$T_E$ が長いと違う割合で減衰します。', 'すべてが回復していて、何も減衰していません。'][c]], [['So $T_1$ makes the difference, and fluid is dark.', 'So $T_2$ makes the difference, and fluid is bright.', 'So what remains is the number of protons.'][c], ['差をつくるのは $T_1$ で、液体は暗く写ります。', '差をつくるのは $T_2$ で、液体は明るく写ります。', '残るのは陽子の数の差です。'][c]]], set: [{ TR: 500, TE: 14, TI: 0 }, { TR: 4000, TE: 90, TI: 0 }, { TR: 4000, TE: 14, TI: 0 }][c],
      };
    },
    (r) => {
      const t = r.pick(TIS), [TR, TE] = r.pick([[500, 14], [600, 10], [4000, 90], [3000, 100], [4000, 14], [2500, 20]]), v = S(t, TR, TE), a = 1 - E(-TR / t[3]), b = E(-TE / t[4]);
      return {
        q: [`Compute the spin-echo signal $S = \\rho(1 - e^{-T_R/T_1})e^{-T_E/T_2}$ of ${t[0]} ($\\rho = ${n(t[2], 2)}$, $T_1 = ${t[3]}$, $T_2 = ${t[4]}$ ms) at $T_R = ${TR}$, $T_E = ${TE}$ ms. Three decimals.`, `${t[1]}（$\\rho = ${n(t[2], 2)}$、$T_1 = ${t[3]}$、$T_2 = ${t[4]}$ ms）のスピンエコーの信号 $S = \\rho(1 - e^{-T_R/T_1})e^{-T_E/T_2}$ を、$T_R = ${TR}$、$T_E = ${TE}$ ms で求めてください。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0025 }, hint: ['Three factors: how many protons, how much has recovered, how much is left.', '3 つの因子は、陽子の数、回復した割合、残っている割合です。'],
        sol: [[`Recovered: $1 - e^{-${n(TR / t[3], 3)}} = ${n(a, 3)}$. Left at the echo: $e^{-${n(TE / t[4], 3)}} = ${n(b, 3)}$.`, `回復した割合は $1 - e^{-${n(TR / t[3], 3)}} = ${n(a, 3)}$、エコーの時に残っている割合は $e^{-${n(TE / t[4], 3)}} = ${n(b, 3)}$ です。`], [`$S = ${n(t[2], 2)} \\times ${n(a, 3)} \\times ${n(b, 3)} = ${n(v, 3)}$.`, `$S = ${n(t[2], 2)} \\times ${n(a, 3)} \\times ${n(b, 3)} = ${n(v, 3)}$ です。`]], set: { TR, TE, TI: 0, B: 0 },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const T1 = r.pick([382, 681, 887, 998, 1295, 4300]), TR = r.pick([3000, 5000, 8000, 9000, 10000]), v = T1 * Math.log(2 / (1 + E(-TR / T1)));
        return {
          q: [`Pulses follow every $T_R = ${TR}$ ms, each preceded by an inversion. Which $T_I = T_1\\ln\\frac{2}{1 + e^{-T_R/T_1}}$ silences a tissue with $T_1 = ${T1}$ ms? In ms, nearest whole number.`, `パルスは $T_R = ${TR}$ ms ごとで、毎回その前に反転パルスを送ります。$T_1 = ${T1}$ ms の組織を消す $T_I = T_1\\ln\\frac{2}{1 + e^{-T_R/T_1}}$ はいくらですか。ms で、整数で答えてください。`],
          a: { type: 'num', v, tol: 1.5, unit: ['ms', 'ms'] }, hint: ['Work out $e^{-T_R/T_1}$ first.', 'まず $e^{-T_R/T_1}$ を求めます。'],
          sol: [[`$e^{-${TR}/${T1}} = ${sig(E(-TR / T1), 3)}$.`, `$e^{-${TR}/${T1}} = ${sig(E(-TR / T1), 3)}$ です。`], [`$T_I = ${T1} \\times \\ln(2/${n(1 + E(-TR / T1), 4)}) = ${n(v, 0)}$ ms. ${T1 === 4300 ? 'This is how FLAIR silences cerebrospinal fluid.' : T1 === 382 ? 'This is how fat is silenced in the sequence called STIR.' : 'Other tissues, with other values of $T_1$, still give a signal.'}`, `$T_I = ${T1} \\times \\ln(2/${n(1 + E(-TR / T1), 4)}) = ${n(v, 0)}$ ms です。${T1 === 4300 ? 'FLAIR はこの方法で髄液を消します。' : T1 === 382 ? 'STIR と呼ばれる撮り方では、この方法で脂肪を消します。' : '$T_1$ の違うほかの組織は、まだ信号を出します。'}`]],
        };
      }
      if (f === 1) return {
        q: ['Two tissues hold equally many protons and are fully recovered. Their $T_2$ values are $a$ and $b$ with $a > b$. Write the ratio of their signals, the first over the second, at an echo time $t$.', '陽子の数が同じで、完全に回復した 2 つの組織があります。$T_2$ はそれぞれ $a$ と $b$ で、$a > b$ です。エコー時間 $t$ での信号の比（1 つ目を 2 つ目で割ったもの）を書いてください。'],
        a: { type: 'expr', v: 'e^(t/b-t/a)', vars: ['t', 'a', 'b'], dom: { t: [0.2, 1.5], a: [1.5, 3], b: [0.6, 1.3] } }, hint: ['Divide $e^{-t/a}$ by $e^{-t/b}$.', '$e^{-t/a}$ を $e^{-t/b}$ で割ります。'],
        sol: [['$e^{-t/a}/e^{-t/b} = e^{t/b - t/a}$.', '$e^{-t/a}/e^{-t/b} = e^{t/b - t/a}$ です。'], ['The ratio grows without limit as $t$ grows, but both signals fade, so the useful echo time is a compromise near $T_2$ itself.', '比は $t$ とともに限りなく大きくなりますが、信号はどちらも弱くなります。そのため、役に立つエコー時間は $T_2$ 自身に近い妥協の値になります。']],
      };
      const a = TIS[0], b = TIS[1], TR = r.pick([400, 500, 600, 4000, 5000]), TE = TR < 1000 ? r.pick([10, 14, 20]) : r.pick([80, 90, 100, 120]), v = S(b, TR, TE) / S(a, TR, TE);
      return {
        q: [`With $T_R = ${TR}$ and $T_E = ${TE}$ ms at 1.5 T, how bright is gray matter ($0.71$, $998$, $95$ ms) relative to white matter ($0.63$, $681$, $72$ ms)? The numbers are $\\rho$, $T_1$, $T_2$. Two decimals.`, `1.5 T で $T_R = ${TR}$、$T_E = ${TE}$ ms のとき、灰白質（$0.71$、$998$、$95$ ms）の明るさは白質（$0.63$、$681$、$72$ ms）の何倍ですか。数値は $\\rho$、$T_1$、$T_2$ の順です。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.012 }, hint: ['Compute both signals and divide.', '両方の信号を求めて割ります。'],
        sol: [[`Gray matter: $${n(S(b, TR, TE), 3)}$. White matter: $${n(S(a, TR, TE), 3)}$.`, `灰白質は $${n(S(b, TR, TE), 3)}$、白質は $${n(S(a, TR, TE), 3)}$ です。`], [`The ratio is $${n(v, 2)}$, ${v < 1 ? 'below 1: gray matter is darker, as its name promises, in a $T_1$-weighted picture' : 'above 1: in a $T_2$-weighted picture gray matter is the brighter one, and the names no longer fit'}.`, `比は $${n(v, 2)}$ で、${v < 1 ? '1 より小さく、$T_1$ 強調画像では名前のとおり灰白質のほうが暗くなります' : '1 より大きく、$T_2$ 強調画像では灰白質のほうが明るくなり、名前と逆になります'}。`]], set: { TR, TE, TI: 0, B: 0 },
      };
    },
  ];
})();
