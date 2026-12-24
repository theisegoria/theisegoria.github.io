'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, R = 0.54, MU = 0.194, MB = 0.5;

  /* ---------------- ct-gantry ---------------- */
  Q['ct-gantry'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = r.step(2, 30, 0.5), p = MU * x, v = 100 * Math.exp(-p);
        return {
          q: [`Water attenuates 70 keV X-rays with $\\mu = 0.194$ per centimeter. What percentage of the photons passes through $${n(x, 1)}$ cm of water? Two decimals.`, `水は 70 keV の X 線を、1 cm あたり $\\mu = 0.194$ で減弱させます。$${n(x, 1)}$ cm の水を通り抜ける光子は何パーセントですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.03, unit: ['%', '%'] },
          hint: ['First $p = \\mu x$, then $e^{-p}$.', 'まず $p = \\mu x$、次に $e^{-p}$ を求めます。'],
          sol: [[`$p = 0.194 \\times ${n(x, 1)} = ${n(p, 3)}$.`, `$p = 0.194 \\times ${n(x, 1)} = ${n(p, 3)}$ です。`], [`$e^{-${n(p, 3)}} = ${sig(v / 100, 4)}$, so $${n(v, 2)}\\%$ arrive. The rest are absorbed or scattered.`, `$e^{-${n(p, 3)}} = ${sig(v / 100, 4)}$ なので、届くのは $${n(v, 2)}\\%$ です。残りは吸収されるか散乱されます。`]],
        };
      }
      const f = r.pick([50, 40, 25, 20, 10, 5, 4, 2, 1]), v = -Math.log(f / 100);
      return {
        q: [`A detector channel receives $${f}\\%$ of the photons it would receive with nothing in the way. What is $p = -\\ln(I/I_0)$? Three decimals.`, `ある検出器のチャンネルに、何もないときの $${f}\\%$ の光子が届きました。$p = -\\ln(I/I_0)$ はいくらですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.0012 },
        hint: ['Take the natural logarithm of the fraction and change its sign.', '割合の自然対数をとり、符号を変えます。'],
        sol: [[`$p = -\\ln(${n(f / 100, 2)}) = ${n(v, 3)}$.`, `$p = -\\ln(${n(f / 100, 2)}) = ${n(v, 3)}$ です。`], [`That is the total of $\\mu\\,ds$ along the ray, as much as $${n(v / MU, 1)}$ cm of water.`, `これが線に沿った $\\mu\\,ds$ の合計で、水 $${n(v / MU, 1)}$ cm 分にあたります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const T = r.step(0.25, 1, 0.01), om = (2 * PI) / T, g = (om * om * R) / 9.81;
        return {
          q: [`The X-ray tube circles at $R = 0.54$ m and takes $${n(T, 2)}$ s for a turn. How many times the acceleration of gravity ($9.81\\ \\mathrm{m/s^2}$) does it feel? One decimal.`, `X 線管は $R = 0.54$ m の円を $${n(T, 2)}$ s で 1 周します。重力加速度（$9.81\\ \\mathrm{m/s^2}$）の何倍の加速度を受けますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.06 },
          hint: ['$a = 4\\pi^2R/T^2$.', '$a = 4\\pi^2R/T^2$ です。'],
          sol: [[`$\\omega = 2\\pi/${n(T, 2)} = ${n(om, 2)}$ rad/s.`, `$\\omega = 2\\pi/${n(T, 2)} = ${n(om, 2)}$ rad/s です。`], [`$a = \\omega^2R = ${n(om * om * R, 1)}\\ \\mathrm{m/s^2}$, which is $${n(g, 1)}$ times gravity.`, `$a = \\omega^2R = ${n(om * om * R, 1)}\\ \\mathrm{m/s^2}$ で、重力の $${n(g, 1)}$ 倍です。`]],
          set: { T },
        };
      }
      if (form === 1) {
        const x = r.step(10, 18, 0.5), b = r.step(4, 16, 1), p = MU * x + (MB * b) / 10, v = 100 * Math.exp(-p);
        return {
          q: [`A ray crosses $${n(x, 1)}$ cm of soft tissue ($\\mu = 0.194$ per cm) and $${b}$ mm of cortical bone ($\\mu = 0.50$ per cm). What is $p$? Three decimals.`, `1 本の線が、軟部組織 $${n(x, 1)}$ cm（1 cm あたり $\\mu = 0.194$）と皮質骨 $${b}$ mm（1 cm あたり $\\mu = 0.50$）を通ります。$p$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: p, tol: 0.003 },
          hint: ['The contributions $\\mu x$ add. Watch the units of the bone.', '$\\mu x$ は足し算になります。骨の単位に注意してください。'],
          sol: [[`Soft tissue: $0.194 \\times ${n(x, 1)} = ${n(MU * x, 3)}$. Bone: $0.50 \\times ${n(b / 10, 1)} = ${n((MB * b) / 10, 3)}$.`, `軟部組織は $0.194 \\times ${n(x, 1)} = ${n(MU * x, 3)}$、骨は $0.50 \\times ${n(b / 10, 1)} = ${n((MB * b) / 10, 3)}$ です。`], [`$p = ${n(p, 3)}$, so $${n(v, 2)}\\%$ of the photons arrive. Their order along the ray does not matter.`, `$p = ${n(p, 3)}$ なので、光子の $${n(v, 2)}\\%$ が届きます。線の上での順番は関係ありません。`]],
        };
      }
      const phi = r.step(2, 26, 1), s = 1000 * R * Math.sin((phi * PI) / 180);
      return {
        q: [`A ray leaves the source $${phi}^\\circ$ away from the central ray of the fan. How far from the center of rotation does it pass, if $R = 540$ mm? In mm, to the nearest millimeter.`, `扇の中央の線から $${phi}^\\circ$ 離れた線があります。$R = 540$ mm のとき、この線は回転の中心からどれだけ離れた所を通りますか。mm で、1 mm の位まで答えてください。`],
        a: { type: 'num', v: s, tol: 0.6, unit: ['mm', 'mm'] },
        hint: ['$s = R\\sin\\varphi$.', '$s = R\\sin\\varphi$ です。'],
        sol: [[`$s = 540 \\times \\sin ${phi}^\\circ$.`, `$s = 540 \\times \\sin ${phi}^\\circ$ です。`], [`$s = ${n(s, 0)}$ mm. ${s > 105 ? 'That misses a head about 200 mm long, whose edge is at most 100 mm out.' : 'That can still cross a head about 200 mm long.'}`, `$s = ${n(s, 0)}$ mm です。${s > 105 ? '長さ約 200 mm の頭部の縁は中心から 100 mm 以内なので、この線は頭部を外れます。' : '長さ約 200 mm の頭部なら、まだ通る可能性があります。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const G = r.step(10, 40, 1), T = 2 * PI * Math.sqrt(R / (G * 9.81));
        return {
          q: [`The mounts of a tube at $R = 0.54$ m are rated for $${G}$ times gravity ($g = 9.81\\ \\mathrm{m/s^2}$). What is the shortest time per turn? In s, three decimals.`, `$R = 0.54$ m にある X 線管の取り付け部は、重力の $${G}$ 倍（$g = 9.81\\ \\mathrm{m/s^2}$）まで耐えます。1 回転の最短の時間はいくらですか。s で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: T, tol: 0.0015, unit: ['s', 's'] },
          hint: ['Solve $4\\pi^2R/T^2 = Gg$ for $T$.', '$4\\pi^2R/T^2 = Gg$ を $T$ について解きます。'],
          sol: [[`$T = 2\\pi\\sqrt{R/(${G}g)} = 2\\pi\\sqrt{0.54/${n(G * 9.81, 1)}}$.`, `$T = 2\\pi\\sqrt{R/(${G}g)} = 2\\pi\\sqrt{0.54/${n(G * 9.81, 1)}}$ です。`], [`$T = ${n(T, 3)}$ s. Halving the time would ask for four times the strength.`, `$T = ${n(T, 3)}$ s です。時間を半分にするには 4 倍の強度が要ります。`]],
        };
      }
      if (form === 1) return {
        q: ['A parallel-beam scan needs directions over $180^\\circ$. A fan of full width $F$ (in degrees) must turn a little more before every line through the slice has been measured. Write the smallest turn, in degrees, as a function of $F$.', '平行な線束では $180^\\circ$ にわたる方向が必要です。全幅 $F$（度）の扇では、断面を通るすべての線を測るのに、もう少し多く回る必要があります。必要な最小の回転角を、$F$ の関数として度で書いてください。'],
        a: { type: 'expr', v: '180+F', vars: ['F'], dom: { F: [20, 60] } },
        hint: ['The ray at $\\varphi$ from a source at $\\beta$ has direction $\\beta - \\varphi$. Every ray of the fan must sweep $180^\\circ$.', '線源が $\\beta$ にあるとき、角度 $\\varphi$ の線の方向は $\\beta - \\varphi$ です。どの方向の範囲がそろえばよいかを考えます。'],
        sol: [['Directions run over $\\theta = \\beta - \\varphi$ with $\\varphi$ from $-F/2$ to $F/2$. For a line at the very edge of the fan to have been covered at all directions, $\\beta$ must run over $180^\\circ$ shifted by up to $F/2$ either way.', '方向は $\\theta = \\beta - \\varphi$ で、$\\varphi$ は $-F/2$ から $F/2$ までです。扇の端の線まですべての方向がそろうには、$\\beta$ は $180^\\circ$ の範囲を、両側に $F/2$ ずつ広げて動かなければなりません。'], ['The turn is $180^\\circ + F$: about $234^\\circ$ for a $54^\\circ$ fan, which is how a scanner freezes a beating heart in less than a full turn.', '必要な回転角は $180^\\circ + F$ です。$54^\\circ$ の扇なら約 $234^\\circ$ で、スキャナーはこれを使って、拍動する心臓を 1 回転より短い時間で写します。']],
      };
      const pos = r.pick([0, 1, 2]);
      return {
        q: [[`A small dense bead lies exactly on the axis of rotation. What does it draw in the sinogram?`, `A small dense bead lies well off the axis of rotation. What does it draw in the sinogram?`, `A dead detector channel reads the same wrong value at every angle. What does it draw in the sinogram?`][pos], ['小さく密な玉が、ちょうど回転軸の上にあります。サイノグラムには何が描かれますか？', '小さく密な玉が、回転軸から離れた所にあります。サイノグラムには何が描かれますか？', '故障した検出器のチャンネルが、どの角度でも同じ誤った値を出しています。サイノグラムには何が描かれますか？'][pos]],
        a: { type: 'choice', opts: [['A straight vertical line in the middle', '中央のまっすぐな縦線'], ['A wavy, nearly sinusoidal line', '波打つ、ほぼ正弦波の線'], ['A straight vertical line, wherever the channel sits', 'そのチャンネルの位置にまっすぐな縦線'], ['A single horizontal line', '1 本の横線']], v: pos },
        hint: ['Each row is one source position. Ask how the detail moves across the fan from row to row.', '1 行が線源の 1 つの位置です。行が変わると、それが扇の中をどう動くかを考えます。'],
        sol: [[['On the axis the bead is always hit by the central ray, at every source angle.', 'Seen from the turning source, the bead swings from one side of the central ray to the other and back once a turn.', 'The channel turns with the drum, so it keeps the same angle in the fan.'][pos], ['軸の上の玉には、線源がどの角度にあっても、いつも中央の線が当たります。', '回る線源から見ると、玉は中央の線の片側から反対側へ動き、1 回転で戻ります。', 'チャンネルは回転体と一緒に回るので、扇の中での角度は変わりません。'][pos]], [['So it draws a straight vertical line in the middle.', 'So it draws a wave, which gave the sinogram its name.', 'So it draws a vertical line. After reconstruction such a line becomes a ring around the center, a well-known artifact.'][pos], ['そのため、中央にまっすぐな縦線が描かれます。', 'そのため波が描かれ、これがサイノグラムの名前の由来です。', 'そのため縦線になります。再構成すると、この線は中心のまわりのリングになります。よく知られたアーチファクトです。'][pos]]],
      };
    },
  ];

  /* ---------------- ct-reconstruct ---------------- */
  Q['ct-reconstruct'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.pick([4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 30, 36, 45, 60, 90, 120, 180]);
        return {
          q: [`$${N}$ directions are spread evenly over $180^\\circ$. What is the angle between neighbors? In degrees.`, `$${N}$ 個の方向を $180^\\circ$ の中に等間隔でとります。隣どうしの角度は何度ですか。`],
          a: { type: 'num', v: 180 / N, tol: 0.006, unit: ['°', '°'] },
          hint: ['Why $180^\\circ$ and not $360^\\circ$? The opposite direction sees the same lines.', '$360^\\circ$ でなく $180^\\circ$ なのは、反対の方向からは同じ線が見えるからです。'],
          sol: [[`$180^\\circ/${N} = ${n(180 / N, 2)}^\\circ$.`, `$180^\\circ/${N} = ${n(180 / N, 2)}^\\circ$ です。`], [`${N < 30 ? 'The gaps between smears are wide, and streaks will show.' : 'The smears overlap over most of the picture.'}`, `${N < 30 ? '塗り広げた帯の間のすき間が広く、筋が現れます。' : '帯は画像の大部分で重なり合います。'}`]],
          set: { n: N },
        };
      }
      const k = r.pick([1, 2, 3, 4, 5, 7]), v = k % 2 ? -1 / (PI * k * 0.1) ** 2 : 0;
      return {
        q: [`The ramp kernel sampled at $\\tau = 0.1$ cm has $h_0 = 25$, $h_n = -1/(\\pi n\\tau)^2$ for odd $n$ and $0$ for the other even $n$. What is $h_{${k}}$? Two decimals.`, `$\\tau = 0.1$ cm で標本化したランプフィルターの核は、$h_0 = 25$、奇数の $n$ で $h_n = -1/(\\pi n\\tau)^2$、0 以外の偶数の $n$ で $0$ です。$h_{${k}}$ はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.006 },
        hint: ['Is $n$ odd or even?', '$n$ は奇数ですか、偶数ですか？'],
        sol: [k % 2 ? [`$h_{${k}} = -1/(\\pi \\times ${k} \\times 0.1)^2 = ${n(v, 2)}$.`, `$h_{${k}} = -1/(\\pi \\times ${k} \\times 0.1)^2 = ${n(v, 2)}$ です。`] : [`$${k}$ is even and not zero, so $h_{${k}} = 0$.`, `$${k}$ は 0 でない偶数なので、$h_{${k}} = 0$ です。`], ['The negative neighbors of the central spike are what carve the moat beside every edge.', '中央の峰の隣にある負の値が、すべての縁の両脇に溝をつくります。']],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const m = r.pick([64, 128, 150, 200, 256, 320, 400, 512, 768, 1024]), v = (PI / 2) * m;
        return {
          q: [`About how many directions does a clean picture of $${m} \\times ${m}$ elements need, by the rule $\\tfrac{\\pi}{2}n$? Round to the nearest whole number.`, `$${m} \\times ${m}$ 画素の画像をきれいに再構成するには、$\\tfrac{\\pi}{2}n$ の目安でおよそ何方向が必要ですか。整数に丸めてください。`],
          a: { type: 'num', v, tol: 1.1 },
          hint: ['Along the rim of the picture, neighboring smears should be no farther apart than one element.', '画像の縁で、隣り合う帯の間隔が 1 画素を超えないようにします。'],
          sol: [[`The rim of half a turn is $\\pi \\times ${m}/2$ elements long.`, `半回転分の縁の長さは $\\pi \\times ${m}/2$ 画素です。`], [`So $N \\approx ${n(v, 0)}$ directions, one per element of rim. ${m >= 512 ? 'Clinical pictures are $512$ across, and scanners take around a thousand directions.' : 'Fewer would leave streaks near the edge first.'}`, `したがって縁の 1 画素に 1 方向ずつ、$N \\approx ${n(v, 0)}$ 方向です。${m >= 512 ? '臨床の画像は一辺 $512$ 画素で、スキャナーは 1000 前後の方向をとります。' : 'これより少ないと、まず縁の近くに筋が残ります。'}`]],
        };
      }
      const a = r.step(20, 80, 5), s = r.pick([0, 0.2, 0.4, 0.5, 0.6, 0.8]) * a, v = 2 * Math.sqrt(a * a - s * s);
      return {
        q: [`A uniform disk has radius $${a}$ mm and density 1. What is its shadow a distance $${n(s, 1)}$ mm from its center? In mm, one decimal.`, `半径 $${a}$ mm、密度 1 の一様な円板があります。中心から $${n(s, 1)}$ mm 離れた線での影の値はいくらですか。mm で、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.06, unit: ['mm', 'mm'] },
        hint: ['The shadow is the length of the chord.', '影の値は弦の長さです。'],
        sol: [[`$p(s) = 2\\sqrt{a^2 - s^2} = 2\\sqrt{${a * a} - ${n(s * s, 1)}}$.`, `$p(s) = 2\\sqrt{a^2 - s^2} = 2\\sqrt{${a * a} - ${n(s * s, 1)}}$ です。`], [`$p = ${n(v, 1)}$ mm, the same from every direction: a centered disk looks alike from all sides.`, `$p = ${n(v, 1)}$ mm で、どの方向から見ても同じです。中心にある円板は、どちらから見ても同じ形だからです。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const r1 = r.int(2, 10), k = r.int(2, 6), h = r.step(20, 90, 5);
        return {
          q: [`A single pin is smeared back from very many directions without any filter. At $${r1}$ mm from the pin the picture has the value $${h}$. What is it at $${r1 * k}$ mm?`, `1 本のピンの影を、フィルターなしで非常に多くの方向から塗り戻します。ピンから $${r1}$ mm の所での値は $${h}$ です。$${r1 * k}$ mm の所ではいくらですか。`],
          a: { type: 'num', v: h / k, rel: 0.006 },
          hint: ['The same smears are spread over a circle whose circumference grows with $r$.', '同じ数の帯が、$r$ に比例して大きくなる円周に広がります。'],
          sol: [['Without the filter a point is blurred to $1/r$.', 'フィルターなしでは、点は $1/r$ にぼけます。'], [`$${h} \\times ${r1}/${r1 * k} = ${n(h / k, 2)}$. So slow a decay is why the unfiltered head drowns in its own skull.`, `$${h} \\times ${r1}/${r1 * k} = ${n(h / k, 2)}$ です。これほどゆっくりしか減らないので、フィルターなしの頭部は自分の頭蓋骨に埋もれてしまいます。`]],
          set: { filt: 0, obj: 1 },
        };
      }
      if (form === 1) return {
        q: ['A uniform disk of radius $a$ and density 1 sits at the center. Write its projection $p(s)$ for $|s| < a$ (use $a$ and $s$).', '半径 $a$、密度 1 の一様な円板が中心にあります。$|s| < a$ での投影 $p(s)$ を $a$ と $s$ で書いてください。'],
        a: { type: 'expr', v: '2*sqrt(a^2-s^2)', vars: ['a', 's'], dom: { a: [1.2, 2], s: [0.05, 1] }, lhs: ['$p(s) =$', '$p(s) =$'] },
        hint: ['The ray at distance $s$ cuts a chord. Use Pythagoras.', '距離 $s$ の線は弦を切り取ります。三平方の定理を使います。'],
        sol: [['Half the chord, $s$ and $a$ form a right triangle, so half the chord is $\\sqrt{a^2 - s^2}$.', '弦の半分と $s$ と $a$ は直角三角形をつくるので、弦の半分は $\\sqrt{a^2 - s^2}$ です。'], ['$p(s) = 2\\sqrt{a^2 - s^2}$, a half ellipse with steep ends. The ramp filter turns those ends into spikes that redraw the edge.', '$p(s) = 2\\sqrt{a^2 - s^2}$ で、端が急な半楕円です。ランプフィルターはこの端を鋭い峰に変え、縁を描き直します。']],
      };
      const c = r.pick([0, 1, 2]);
      return {
        q: [[`Twelve directions are used instead of 180. What appears in the picture?`, `The ramp filter is left out. What appears in the picture?`, `A smoother version of the ramp filter is used. What changes?`][c], ['180 方向の代わりに 12 方向だけを使います。画像には何が現れますか？', 'ランプフィルターを省きます。画像には何が現れますか？', 'より滑らかなランプフィルターを使います。何が変わりますか？'][c]],
        a: { type: 'choice', opts: [['Streaks radiating from dense objects', '密なものから放射状に伸びる筋'], ['A heavy blur that hides soft tissue', '軟部組織を隠す強いぼけ'], ['Less grain, slightly softer edges', '粒状の雑音が減り、縁が少し軟らかくなる'], ['A mirror image', '左右が入れ替わった画像']], v: c },
        hint: ['Try it in the figure.', '図で試してください。'],
        sol: [[['The smears no longer overlap away from the dense objects, so each one shows as a separate ray.', 'Each point keeps its $1/r$ skirt.', 'High spatial frequencies are damped, and they carry both the finest edges and most of the noise.'][c], ['密なものから離れると帯が重ならなくなり、1 本 1 本が別々の線として見えます。', 'どの点にも $1/r$ の裾が残ります。', '高い空間周波数が抑えられます。そこには最も細かい縁と、雑音の大部分が含まれています。'][c]], [['Those are streaks.', 'The sum of all skirts, mostly from the skull, covers everything as a blur.', 'So the grain falls and the edges soften: the usual choice for looking at brain.'][c], ['それが筋です。', 'すべての裾、とくに頭蓋骨の裾が足し合わされ、ぼけとなって全体を覆います。', 'そのため粒状の雑音が減り、縁が軟らかくなります。脳を見るときによく選ばれます。'][c]]],
        set: [{ n: 12, filt: 1 }, { filt: 0, n: 180 }, { filt: 2, n: 180 }][c],
      };
    },
  ];

  /* ---------------- ct-hounsfield ---------------- */
  const TIS = [['fat', '脂肪', -100], ['cerebrospinal fluid', '髄液', 12], ['white matter', '白質', 27], ['gray matter', '灰白質', 40], ['a fresh clot', '新しい血腫', 68]];
  Q['ct-hounsfield'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const h = r.pick([-1000, -500, -100, 0, 50, 100, 250, 500, 1000, 1500]), mu = MU * (1 + h / 1000);
        return {
          q: [`Water has $\\mu = 0.194$ per cm. A box of tissue has $\\mu = ${n(mu, 4)}$ per cm. What is its CT number, to the nearest unit?`, `水の $\\mu$ は 1 cm あたり $0.194$ です。ある組織の箱の $\\mu$ は 1 cm あたり $${n(mu, 4)}$ です。CT 値はいくらですか。1 の位まで答えてください。`],
          a: { type: 'num', v: (1000 * (Number(mu.toFixed(4)) - MU)) / MU, tol: 1.1, unit: ['HU', 'HU'] },
          hint: ['$\\mathrm{HU} = 1000(\\mu - \\mu_w)/\\mu_w$.', '$\\mathrm{HU} = 1000(\\mu - \\mu_w)/\\mu_w$ です。'],
          sol: [[`$\\mu/\\mu_w = ${n(mu / MU, 4)}$.`, `$\\mu/\\mu_w = ${n(mu / MU, 4)}$ です。`], [`$\\mathrm{HU} = 1000 \\times (${n(mu / MU, 4)} - 1) = ${h}$, ${h < -900 ? 'which is air' : h < -200 ? 'typical of aerated lung' : h < -50 ? 'typical of fat' : h === 0 ? 'which is water by definition' : h < 101 ? 'in the range of soft tissue, blood or contrast' : 'in the range of bone or dense contrast'}.`, `$\\mathrm{HU} = 1000 \\times (${n(mu / MU, 4)} - 1) = ${h}$ で、${h < -900 ? '空気です' : h < -200 ? '空気を含む肺に典型的な値です' : h < -50 ? '脂肪に典型的な値です' : h === 0 ? '定義により水です' : h < 101 ? '軟部組織、血液、造影剤の範囲です' : '骨や濃い造影剤の範囲です'}。`]],
        };
      }
      const D = r.step(10, 80, 1), len = r.int(10, 25), v = D * len;
      return {
        q: [`A scan has $\\mathrm{CTDI_{vol}} = ${D}$ mGy over a length of $${len}$ cm. What is its dose–length product, in mGy cm?`, `$\\mathrm{CTDI_{vol}} = ${D}$ mGy で $${len}$ cm の長さを撮影しました。線量長さ積はいくらですか。mGy cm で答えてください。`],
        a: { type: 'num', v, tol: 0.5, unit: ['mGy cm', 'mGy cm'] },
        hint: ['Multiply.', '掛け算です。'],
        sol: [[`$\\mathrm{DLP} = ${D} \\times ${len} = ${v}$ mGy cm.`, `$\\mathrm{DLP} = ${D} \\times ${len} = ${v}$ mGy cm です。`], ['Doubling the length doubles this number, although the dose at any one place stays the same.', '長さを 2 倍にすると、どの場所の線量も変わらないのに、この値は 2 倍になります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const t = r.pick(TIS), [Cn, Wn] = r.pick([[35, 80], [40, 400], [40, 160], [50, 200]]), g = Math.min(1, Math.max(0, (t[2] - (Cn - Wn / 2)) / Wn));
        return {
          q: [`With window center $C = ${Cn}$ and width $W = ${Wn}$ HU, how bright is ${t[0]} at $${t[2]}$ HU, from 0 (black) to 1 (white)? Two decimals.`, `ウィンドウの中心 $C = ${Cn}$、幅 $W = ${Wn}$ HU のとき、$${t[2]}$ HU の${t[1]}の明るさは、0（黒）から 1（白）の間でいくらですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: g, tol: 0.006 },
          hint: ['$g = (\\mathrm{HU} - (C - W/2))/W$, cut off at 0 and 1.', '$g = (\\mathrm{HU} - (C - W/2))/W$ で、0 と 1 で頭打ちになります。'],
          sol: [[`The window runs from $${Cn - Wn / 2}$ to $${Cn + Wn / 2}$ HU.`, `ウィンドウは $${Cn - Wn / 2}$ から $${Cn + Wn / 2}$ HU までです。`], [g <= 0 ? `$${t[2]}$ lies below the window, so it is black: $0$.` : g >= 1 ? `$${t[2]}$ lies above the window, so it is white: $1$.` : `$g = (${t[2]} - (${Cn - Wn / 2}))/${Wn} = ${n(g, 2)}$.`, g <= 0 ? `$${t[2]}$ はウィンドウより下なので黒、つまり $0$ です。` : g >= 1 ? `$${t[2]}$ はウィンドウより上なので白、つまり $1$ です。` : `$g = (${t[2]} - (${Cn - Wn / 2}))/${Wn} = ${n(g, 2)}$ です。`]],
          set: { C: Cn, W: Wn },
        };
      }
      if (form === 1) {
        const D = r.pick([7, 14, 20, 28, 40, 56, 70]), h = r.pick([1, 1.5, 2, 2.5, 3, 4, 5]), v = 4 * Math.sqrt((56 / D) * (5 / h));
        return {
          q: [`A scanner gives $4$ HU of noise at $56$ mGy with $5$ mm slices. What noise do you expect at $${D}$ mGy with $${n(h, 1)}$ mm slices? In HU, one decimal.`, `あるスキャナーの雑音は、$56$ mGy、厚さ $5$ mm で $4$ HU です。$${D}$ mGy、厚さ $${n(h, 1)}$ mm では雑音はいくらになりますか。HU で、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.06, unit: ['HU', 'HU'] },
          hint: ['$\\sigma \\propto 1/\\sqrt{\\text{dose} \\times h}$.', '$\\sigma$ は線量と厚さの積の平方根に反比例します。'],
          sol: [[`The photons per box change by the factor $\\tfrac{${D}}{56} \\times \\tfrac{${n(h, 1)}}{5} = ${n((D * h) / 280, 3)}$.`, `1 つの箱に集まる光子は $\\tfrac{${D}}{56} \\times \\tfrac{${n(h, 1)}}{5} = ${n((D * h) / 280, 3)}$ 倍になります。`], [`$\\sigma = 4/\\sqrt{${n((D * h) / 280, 3)}} = ${n(v, 1)}$ HU, ${v > 13 ? 'more than the 13 HU between gray and white matter' : 'less than the 13 HU between gray and white matter'}.`, `$\\sigma = 4/\\sqrt{${n((D * h) / 280, 3)}} = ${n(v, 1)}$ HU で、灰白質と白質の差 13 HU より${v > 13 ? '大きい' : '小さい'}値です。`]],
          set: { D, h },
        };
      }
      const D = r.step(20, 80, 1), len = r.int(12, 20), v = 0.0021 * D * len;
      return {
        q: [`A head scan covers $${len}$ cm at $\\mathrm{CTDI_{vol}} = ${D}$ mGy. With $k = 0.0021\\ \\mathrm{mSv/(mGy\\,cm)}$, what is the effective dose? In mSv, two decimals.`, `頭部を $\\mathrm{CTDI_{vol}} = ${D}$ mGy で $${len}$ cm 撮影します。$k = 0.0021\\ \\mathrm{mSv/(mGy\\,cm)}$ として、実効線量はいくらですか。mSv で、小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.012, unit: ['mSv', 'mSv'] },
        hint: ['$E = k \\times \\mathrm{CTDI_{vol}} \\times L$.', '$E = k \\times \\mathrm{CTDI_{vol}} \\times L$ です。'],
        sol: [[`$\\mathrm{DLP} = ${D} \\times ${len} = ${D * len}$ mGy cm.`, `$\\mathrm{DLP} = ${D} \\times ${len} = ${D * len}$ mGy cm です。`], [`$E = 0.0021 \\times ${D * len} = ${n(v, 2)}$ mSv. Natural background in the United States is about 3 mSv a year.`, `$E = 0.0021 \\times ${D * len} = ${n(v, 2)}$ mSv です。米国での自然放射線は 1 年におよそ 3 mSv です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const c = r.pick([2, 3, 4, 5]), s0 = r.pick([4, 5, 6]), D0 = r.pick([10, 14, 20]);
        return {
          q: [`At $${D0}$ mGy a scan has $${s0 * c}$ HU of noise. What dose brings the noise down to $${s0}$ HU, everything else unchanged? In mGy.`, `$${D0}$ mGy で撮影すると、雑音は $${s0 * c}$ HU でした。ほかの条件を変えずに雑音を $${s0}$ HU まで下げるには、何 mGy の線量が必要ですか。`],
          a: { type: 'num', v: D0 * c * c, tol: 0.5, unit: ['mGy', 'mGy'] },
          hint: ['Noise goes as one over the square root of dose.', '雑音は線量の平方根に反比例します。'],
          sol: [[`The noise must fall by a factor of $${c}$, so the dose must rise by $${c}^2 = ${c * c}$.`, `雑音を $${c}$ 分の 1 にするので、線量は $${c}^2 = ${c * c}$ 倍になります。`], [`$${D0} \\times ${c * c} = ${D0 * c * c}$ mGy. This steep price is why protocols accept as much grain as the question allows.`, `$${D0} \\times ${c * c} = ${D0 * c * c}$ mGy です。これほど高くつくので、撮影の条件は、知りたいことが分かる範囲で雑音を許すように決められます。`]],
        };
      }
      if (form === 1) {
        const lo = r.pick([-10, -5, 0, 5]), hi = r.pick([70, 80, 100, 120]);
        return {
          q: [`You want $${lo}$ HU to be just black and $${hi}$ HU to be just white. Give the window center $C$ and width $W$.`, `$${lo}$ HU をちょうど黒、$${hi}$ HU をちょうど白にしたいとします。ウィンドウの中心 $C$ と幅 $W$ を答えてください。`],
          a: { type: 'tuple', v: [(lo + hi) / 2, hi - lo], labels: ['$C$', '$W$'], tol: 0.05 },
          hint: ['The window runs from $C - W/2$ to $C + W/2$.', 'ウィンドウは $C - W/2$ から $C + W/2$ までです。'],
          sol: [[`$W = ${hi} - (${lo}) = ${hi - lo}$ HU.`, `$W = ${hi} - (${lo}) = ${hi - lo}$ HU です。`], [`$C = (${lo} + ${hi})/2 = ${n((lo + hi) / 2, 1)}$ HU. Gray and white matter, 13 HU apart, then differ by $${n(1300 / (hi - lo), 0)}\\%$ of the gray scale.`, `$C = (${lo} + ${hi})/2 = ${n((lo + hi) / 2, 1)}$ HU です。このとき 13 HU 離れた灰白質と白質の差は、灰色の階調の $${n(1300 / (hi - lo), 0)}\\%$ になります。`]],
        };
      }
      return {
        q: ['Let $x$ be the ratio of the new dose to the old. Write the ratio of the new noise to the old as a function of $x$.', '元の線量に対する新しい線量の比を $x$ とします。元の雑音に対する新しい雑音の比を $x$ の関数として書いてください。'],
        a: { type: 'expr', v: '1/sqrt(x)', vars: ['x'], dom: { x: [0.2, 4] } },
        hint: ['Counting $N$ photons, the relative fluctuation is $\\sqrt N/N$.', '$N$ 個の光子を数えるとき、相対的なゆらぎは $\\sqrt N/N$ です。'],
        sol: [['The number of photons is proportional to the dose, and the relative fluctuation of a count is $1/\\sqrt N$.', '光子の数は線量に比例し、計数の相対的なゆらぎは $1/\\sqrt N$ です。'], ['So the noise changes by $x^{-1/2}$: a quarter of the dose doubles it.', 'したがって雑音は $x^{-1/2}$ 倍になります。線量を 4 分の 1 にすると 2 倍です。']],
      };
    },
  ];
})();
