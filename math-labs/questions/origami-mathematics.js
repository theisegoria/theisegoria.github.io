'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const DEG = Math.PI / 180, c = (d) => Math.cos(d * DEG), s = (d) => Math.sin(d * DEG), t = (d) => Math.tan(d * DEG), sum = (a) => a.reduce((x, y) => x + y, 0), D = (a) => a.map((x) => `${x}^\\circ`).join(',\\ ');
  const YN = [['Yes', 'はい'], ['No', 'いいえ']], binom = (m, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (m - k + i) / i; return Math.round(r); };

  Q['or-flat-vertex'] = [
    (r) => {
      if (r.chance(0.5)) {
        const a = r.step(30, 85, 5), b = r.step(45, 85, 5), ok = r.chance(0.5), e = ok ? 0 : r.pick([-15, -10, 10, 15]), al = [a, b, 180 - a + e, 180 - b - e];
        return {
          q: [`Four creases meet at a point with sectors $${D(al)}$ in order. Can this corner be folded flat, using all four creases?`, `1 点に 4 本の折り目が集まり、扇形の角は順に $${D(al)}$ です。4 本すべてを使って平らに折れますか？`],
          a: { type: 'choice', fixed: true, opts: YN, v: ok ? 0 : 1 }, hint: ['Add every other angle.', '1 つおきに角を足します。'],
          sol: [[`$${al[0]} + ${al[2]} = ${al[0] + al[2]}$ and $${al[1]} + ${al[3]} = ${al[1] + al[3]}$.`, `$${al[0]} + ${al[2]} = ${al[0] + al[2]}$、$${al[1]} + ${al[3]} = ${al[1] + al[3]}$ です。`], [ok ? 'Both are $180$, so by Kawasaki\'s theorem it folds flat.' : 'They are not both $180$, so a walk round the folded rim does not return to its start.', ok ? 'どちらも $180$ なので、川崎の定理により平らに折れます。' : 'どちらも $180$ ではないので、折った縁をひと回りしても出発点に戻りません。']], set: { n: 0, a, b, off: e, fold: 100 },
        };
      }
      const k = r.pick([4, 6, 8, 10]), m = k / 2 + r.pick([-1, 1]), giveM = r.chance(0.5), v = giveM ? [m, k - m] : [k - m, m];
      return {
        q: [`A corner with $${k}$ creases is folded flat and has more ${m > k / 2 ? 'mountains than valleys' : 'valleys than mountains'}. How many ${giveM ? 'mountain' : 'valley'} folds does it have?`, `$${k}$ 本の折り目をもつ頂点を平らに折ると、${m > k / 2 ? '山折りのほうが谷折りより' : '谷折りのほうが山折りより'}多くなりました。${giveM ? '山折り' : '谷折り'}は何本ですか？`],
        a: { type: 'int', v: v[0] }, hint: ['The two numbers differ by exactly two.', '2 つの数の差はちょうど 2 です。'],
        sol: [[`$M + V = ${k}$ and $M - V = ${m > k / 2 ? '' : '-'}2$ by Maekawa's theorem.`, `前川の定理より $M + V = ${k}$、$M - V = ${m > k / 2 ? '' : '-'}2$ です。`], [`So $M = ${m}$ and $V = ${k - m}$.`, `よって $M = ${m}$、$V = ${k - m}$ です。`]],
      };
    },
    (r) => {
      if (r.chance(0.5)) {
        const al = [r.step(35, 80, 5), r.step(35, 80, 5), r.step(30, 60, 5), r.step(30, 60, 5)], x = 180 - al[0] - al[2], y = 180 - al[1] - al[3], w = r.chance(0.5);
        return {
          q: [`Six creases meet at a point. The sectors are $${D(al)},\\ x,\\ y$ in order, and the corner folds flat. What is $${w ? 'x' : 'y'}$ in degrees?`, `1 点に 6 本の折り目が集まります。扇形の角は順に $${D(al)},\\ x,\\ y$ で、この頂点は平らに折れます。$${w ? 'x' : 'y'}$ は何度ですか？`],
          a: { type: 'num', v: w ? x : y, tol: 0.01, unit: ['°', '°'] }, hint: ['$x$ is the fifth sector, so it belongs with the first and the third.', '$x$ は 5 番目なので、1 番目と 3 番目の仲間です。'],
          sol: [[`Odd sectors: $${al[0]} + ${al[2]} + x = 180$, so $x = ${x}$.`, `奇数番目：$${al[0]} + ${al[2]} + x = 180$ より $x = ${x}$ です。`], [`Even sectors: $${al[1]} + ${al[3]} + y = 180$, so $y = ${y}$.`, `偶数番目：$${al[1]} + ${al[3]} + y = 180$ より $y = ${y}$ です。`]],
        };
      }
      const m = r.pick([2, 3, 4, 5]), v = 2 * binom(2 * m, m - 1);
      return {
        q: [`A corner has $${2 * m}$ creases with equal angles between them. When the angles are equal, every choice allowed by Maekawa's theorem works. In how many ways can mountains and valleys be chosen?`, `ある頂点では $${2 * m}$ 本の折り目が等しい角で並んでいます。角が等しいときは、前川の定理を満たす選び方がすべて実現できます。山と谷の選び方は何通りですか？`],
        a: { type: 'int', v }, hint: ['Choose which creases are in the minority, then double.', '少数派の折り目を選び、2 倍します。'],
        sol: [[`One kind appears $${m + 1}$ times and the other $${m - 1}$ times: $\\binom{${2 * m}}{${m - 1}} = ${v / 2}$ choices.`, `一方が $${m + 1}$ 本、もう一方が $${m - 1}$ 本なので、$\\binom{${2 * m}}{${m - 1}} = ${v / 2}$ 通りです。`], [`Either kind can be the majority, so $2\\cdot${v / 2} = ${v}$.`, `どちらが多数派でもよいので $2\\cdot${v / 2} = ${v}$ 通りです。`]],
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const al = [r.step(35, 80, 5), r.step(40, 85, 5), r.step(35, 80, 5)], miss = 360 - 2 * (al[0] + al[2]), v = Math.abs(miss);
        return {
          q: [`Four sectors start $${D(al)}$ and the fourth completes the circle. If the creases are pressed flat in order, how many degrees of rim lie between the two edges that should meet?`, `4 つの扇形は $${D(al)}$ で始まり、4 つ目が円を閉じます。折り目を順に平らに押すと、出会うはずの 2 本の縁の間には、縁に沿って何度の隔たりができますか？`],
          a: { type: 'num', v, tol: 0.01, unit: ['°', '°'] }, hint: ['Follow the walk: forward, back, forward, back.', '前、後ろ、前、後ろと歩きます。'],
          sol: [[`The fourth sector is $${360 - sum(al)}^\\circ$.`, `4 つ目の扇形は $${360 - sum(al)}^\\circ$ です。`], [`The walk ends at $${al[0]} - ${al[1]} + ${al[2]} - ${360 - sum(al)} = ${-miss}$, that is $${v}^\\circ$ from its start. ${v === 0 ? 'The corner closes.' : 'Only a corner with $0$ can close.'}`, `歩き終わる位置は $${al[0]} - ${al[1]} + ${al[2]} - ${360 - sum(al)} = ${-miss}$、つまり出発点から $${v}^\\circ$ のところです。${v === 0 ? '頂点は閉じます。' : '閉じるのは $0$ のときだけです。'}`]],
        };
      }
      if (f === 1) return {
        q: ['A flat-foldable corner has four creases with sectors $x, x, 180^\\circ-x, 180^\\circ-x$ with $x<90^\\circ$. In how many ways can mountains and valleys be chosen? (The run of two equal smallest sectors must have two folds of one kind and one of the other among its three creases.)', '扇形の角が $x, x, 180^\\circ-x, 180^\\circ-x$（$x<90^\\circ$）で、平らに折れる 4 本の折り目の頂点があります。山と谷の選び方は何通りですか？（最小の角が 2 つ並ぶところでは、3 本の折り目のうち 2 本が同じ種類、1 本が別の種類になります。）'],
        a: { type: 'int', v: 6 }, sol: [['The three creases round the two small sectors can be split two against one in $2\\cdot3 = 6$ ways.', '小さい 2 つの扇形を囲む 3 本は、2 本対 1 本に $2\\cdot3 = 6$ 通りに分けられます。'], ['The fourth crease must then join the majority, by Maekawa\'s theorem. So there are $6$ ways, between the general $4$ and the $8$ of right angles.', '前川の定理により、4 本目は多数派と同じ種類に決まります。よって $6$ 通りで、一般の $4$ 通りと直角の $8$ 通りの間です。']],
      };
      const k = r.pick([3, 5, 7]);
      return {
        q: [`Can a corner with $${k}$ creases, all of them folded, be pressed flat?`, `$${k}$ 本の折り目をすべて折った頂点を、平らにたためますか？`], a: { type: 'choice', fixed: true, opts: [['Yes, if the angles are right', 'はい、角が適切なら'], ['Only if all angles are equal', '角がすべて等しいときだけ'], ['Never', '決してできない']], v: 2 },
        sol: [[`Maekawa's theorem gives $M - V = \\pm2$, so $M + V$ is even.`, `前川の定理より $M - V = \\pm2$ なので、$M + V$ は偶数です。`], [`$${k}$ is odd. Seen another way, each crease turns the paper over, and after a full circle it must be the same side up.`, `$${k}$ は奇数です。別の見方をすると、折り目ごとに紙が裏返り、1 周したら同じ面が上に戻らなければなりません。`]],
      };
    },
  ];

  Q['or-miura'] = [
    (r) => {
      if (r.chance(0.5)) {
        const th = r.pick([20, 30, 40, 45, 60, 70, 75, 80, 85]), A = r.pick([1, 2, 6, 12, 20]);
        return {
          q: [`A Miura sheet has a flat area of $${A}\\ \\mathrm{m^2}$. Its panels are tilted by $\\theta = ${th}^\\circ$. How much of the table does it cover, in square meters? Give three decimals.`, `広げた面積が $${A}\\ \\mathrm{m^2}$ のミウラ折りシートがあります。板の傾きは $\\theta = ${th}^\\circ$ です。机の何平方メートルを占めますか（小数第3位まで）。`],
          a: { type: 'num', v: A * c(th), tol: 0.002, unit: ['m²', 'm²'] }, sol: [['Every panel is tilted by $\\theta$, so its shadow is $\\cos\\theta$ times its area.', 'どの板も $\\theta$ だけ傾くので、影は面積の $\\cos\\theta$ 倍です。'], [`$${A}\\cos${th}^\\circ = ${n(A * c(th))}$. The panel angle does not matter.`, `$${A}\\cos${th}^\\circ = ${n(A * c(th))}$ です。板の角は関係ありません。`]], set: { th },
        };
      }
      const g = r.step(45, 84, 1);
      return {
        q: [`The panels of a Miura sheet have the acute angle $${g}^\\circ$. What are the two different sector angles at each corner of the pattern? Enter the larger one, in degrees.`, `ミウラ折りの板の鋭角は $${g}^\\circ$ です。模様の頂点に現れる 2 種類の角のうち、大きいほうは何度ですか？`],
        a: { type: 'num', v: 180 - g, tol: 0.01, unit: ['°', '°'] }, sol: [['Neighboring angles of a parallelogram add up to $180^\\circ$, and four panels meet at each corner.', '平行四辺形の隣り合う角の和は $180^\\circ$ で、頂点には 4 枚の板が集まります。'], [`The sectors are $${g}, ${g}, ${180 - g}, ${180 - g}$ in order. Every other one adds up to $180$, so the whole pattern folds flat.`, `角は順に $${g}, ${g}, ${180 - g}, ${180 - g}$ です。1 つおきの和が $180$ なので、模様全体が平らに折れます。`]], set: { g },
      };
    },
    (r) => {
      const g = r.pick([50, 55, 60, 65, 70, 75, 80]), th = r.pick([20, 30, 40, 45, 50, 60, 70, 80]), q = c(th) * t(g), w = c(th) / Math.sqrt(1 + q * q) / c(g), l = c(g) * Math.sqrt(1 + q * q), f = r.int(0, 2), v = [100 * w, 100 * l, -1 / (q * q)][f];
      return {
        q: [`A Miura sheet has panel angle $\\gamma = ${g}^\\circ$ and tilt $\\theta = ${th}^\\circ$. ${['What percentage of its flat width does it have? Give one decimal.', 'What percentage of its flat length does it have? Give one decimal.', 'What is its Poisson\'s ratio in the plane? Give three decimals.'][f]}`, `ミウラ折りシートの板の角は $\\gamma = ${g}^\\circ$、傾きは $\\theta = ${th}^\\circ$ です。${['幅は広げたときの何 % ですか（小数第1位まで）。', '長さは広げたときの何 % ですか（小数第1位まで）。', '面内のポアソン比はいくらですか（小数第3位まで）。'][f]}`],
        a: { type: 'num', v, ...(f < 2 ? { tol: 0.06, unit: ['%', '%'] } : { rel: 0.004 }) }, hint: [['Divide $S$ by its value $b\\sin\\gamma$ at $\\theta = 0$.', '$S$ を $\\theta = 0$ での値 $b\\sin\\gamma$ で割ります。'], ['At $\\theta = 0$ the length of half a cell is $a$.', '$\\theta = 0$ では半周期の長さは $a$ です。'], ['$\\nu = -1/(\\cos^2\\theta\\tan^2\\gamma)$.', '$\\nu = -1/(\\cos^2\\theta\\tan^2\\gamma)$ です。']][f],
        sol: [[`$\\cos\\theta\\tan\\gamma = ${n(q)}$ and $\\sqrt{1+\\cos^2\\theta\\tan^2\\gamma} = ${n(Math.sqrt(1 + q * q))}$.`, `$\\cos\\theta\\tan\\gamma = ${n(q)}$、$\\sqrt{1+\\cos^2\\theta\\tan^2\\gamma} = ${n(Math.sqrt(1 + q * q))}$ です。`], [[`Width: $${n(q)}/(${n(Math.sqrt(1 + q * q))}\\cdot\\sin${g}^\\circ) = ${n(w)}$, that is $${n(100 * w, 1)}\\%$.`, `幅：$${n(q)}/(${n(Math.sqrt(1 + q * q))}\\cdot\\sin${g}^\\circ) = ${n(w)}$、つまり $${n(100 * w, 1)}\\%$ です。`], [`Length: $\\cos${g}^\\circ\\cdot${n(Math.sqrt(1 + q * q))} = ${n(l)}$, that is $${n(100 * l, 1)}\\%$.`, `長さ：$\\cos${g}^\\circ\\cdot${n(Math.sqrt(1 + q * q))} = ${n(l)}$、つまり $${n(100 * l, 1)}\\%$ です。`], [`$\\nu = -1/${n(q)}^2 = ${n(v)}$. Negative: pulling it wider also makes it longer.`, `$\\nu = -1/${n(q)}^2 = ${n(v)}$ です。負なので、幅を広げると長さも伸びます。`]][f]], set: { g, th },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const k = r.pick([5, 10, 20, 25, 40, 50, 75]), v = Math.acos(k / 100) / DEG;
        return {
          q: [`To what tilt $\\theta$ must a Miura sheet be folded so that it covers only $${k}\\%$ of its flat area? Give one decimal, in degrees.`, `ミウラ折りシートが広げたときの面積の $${k}\\%$ だけを占めるようにするには、傾き $\\theta$ を何度にすればよいですか（小数第1位まで）。`],
          a: { type: 'num', v, tol: 0.06, unit: ['°', '°'] }, sol: [[`The footprint is $\\cos\\theta$ of the flat area, so $\\cos\\theta = ${k / 100}$.`, `占める面積は $\\cos\\theta$ 倍なので、$\\cos\\theta = ${k / 100}$ です。`], [`$\\theta = ${n(v, 2)}^\\circ$. The last degrees matter most: from $80^\\circ$ to $90^\\circ$ the sheet gives up its last $17\\%$.`, `$\\theta = ${n(v, 2)}^\\circ$ です。最後の数度が最も効きます。$80^\\circ$ から $90^\\circ$ の間に、残りの $17\\%$ が消えます。`]], ...(v <= 86 ? { set: { th: Math.round(v) } } : {}),
        };
      }
      if (f === 1) return {
        q: ['Fully folded, $\\theta \\to 90^\\circ$. Write the limit of the length of the sheet, as a fraction of its flat length, as a function of the panel angle $g$ (in radians).', '完全にたたむと $\\theta \\to 90^\\circ$ です。このときの長さが広げたときの何倍に近づくかを、板の角 $g$（ラジアン）の式で表してください。'],
        a: { type: 'expr', v: 'cos(g)', vars: ['g'], dom: { g: [0.5, 1.5] } }, hint: ['Put $\\cos\\theta = 0$ into the formula for $L$.', '$L$ の式で $\\cos\\theta = 0$ とします。'],
        sol: [['$L = a\\cos\\gamma\\sqrt{1+\\cos^2\\theta\\tan^2\\gamma} \\to a\\cos\\gamma$, and flat it is $a$.', '$L = a\\cos\\gamma\\sqrt{1+\\cos^2\\theta\\tan^2\\gamma} \\to a\\cos\\gamma$ で、広げたときは $a$ です。'], ['So the packed length is $\\cos\\gamma$ of the flat length, while the width goes to zero. A small $\\gamma$ leaves a long thin stack; $\\gamma$ near $90^\\circ$ packs into a short one.', 'たたんだ長さは広げたときの $\\cos\\gamma$ 倍で、幅は 0 になります。$\\gamma$ が小さいと細長い束が残り、$90^\\circ$ に近いと短く収まります。']],
      };
      const g = r.pick([50, 55, 60, 65, 70, 75, 80]), v = Math.acos(1 / t(g)) / DEG;
      return {
        q: [`At what tilt $\\theta$ does a Miura sheet with $\\gamma = ${g}^\\circ$ have Poisson's ratio exactly $-1$, so that width and length change by the same percentage? Give one decimal, in degrees.`, `$\\gamma = ${g}^\\circ$ のミウラ折りシートのポアソン比がちょうど $-1$ になり、幅と長さが同じ割合で変わるのは、傾き $\\theta$ が何度のときですか（小数第1位まで）。`],
        a: { type: 'num', v, tol: 0.06, unit: ['°', '°'] }, hint: ['Set $\\cos\\theta\\tan\\gamma = 1$.', '$\\cos\\theta\\tan\\gamma = 1$ とおきます。'],
        sol: [[`$\\cos\\theta = 1/\\tan${g}^\\circ = ${n(1 / t(g))}$.`, `$\\cos\\theta = 1/\\tan${g}^\\circ = ${n(1 / t(g))}$ です。`], [`$\\theta = ${n(v, 2)}^\\circ$. Flatter than this the length changes faster, more folded the width does.`, `$\\theta = ${n(v, 2)}^\\circ$ です。これより平らなときは長さのほうが、折れているときは幅のほうが速く変わります。`]], set: { g, th: Math.round(v) },
      };
    },
  ];

  const ratio = (a, b, m) => (m ? c((a + b) / 2) / c((a - b) / 2) : Math.abs(s((a - b) / 2)) / s((a + b) / 2)), slow = (k, f) => 2 * Math.atan(k * t(f / 2)) / DEG;
  Q['or-rigid-vertex'] = [
    (r) => {
      if (r.chance(0.5)) {
        const m = r.int(4, 9);
        return {
          q: [`$${m}$ rigid plates are hinged in a ring round one point. In general, how many degrees of freedom does the ring have?`, `$${m}$ 枚のかたい板を 1 点のまわりに輪のようにちょうつがいでつなぎます。一般に、自由度はいくつですか？`],
          a: { type: 'int', v: m - 3 }, hint: ['Closing the ring fixes a rotation in space.', '輪が閉じる条件は、空間の回転を 1 つ定めます。'], sol: [['There is one fold angle per hinge, and closing the ring imposes three conditions.', 'ちょうつがいごとに折り角が 1 つあり、輪が閉じるための条件は 3 つです。'], [`$${m} - 3 = ${m - 3}$.${m === 4 ? ' One control moves everything.' : ''}`, `$${m} - 3 = ${m - 3}$ です。${m === 4 ? '1 つの操作ですべてが動きます。' : ''}`]],
        };
      }
      const f = r.step(10, 150, 10), m = r.int(0, 1), i = r.int(1, 4), same = m ? i % 2 === 1 : i % 2 === 0, j = ((i + 1) % 4) + 1, v = same ? f : -f;
      return {
        q: [`A flat-foldable four-plate vertex moves in its ${m ? 'second' : 'first'} motion. Crease $${i}$ is folded by $+${f}^\\circ$ (a mountain). What is the fold at the opposite crease $${j}$, with its sign?`, `平らに折れる 4 枚板の頂点が ${m ? '2' : '1'} つ目の動きをしています。折り目 $${i}$ の折り角は $+${f}^\\circ$（山折り）です。向かいの折り目 $${j}$ の折り角を符号つきで答えてください。`],
        a: { type: 'num', v, tol: 0.01, unit: ['°', '°'] }, hint: [m ? 'In the second motion creases 1 and 3 agree, 2 and 4 are opposite.' : 'In the first motion creases 2 and 4 agree, 1 and 3 are opposite.', m ? '2 つ目の動きでは、折り目 1 と 3 は同じ向き、2 と 4 は逆向きです。' : '1 つ目の動きでは、折り目 2 と 4 は同じ向き、1 と 3 は逆向きです。'],
        sol: [['Opposite creases always fold by the same amount.', '向かい合う折り目は、いつも同じ大きさだけ折れます。'], [same ? `This pair folds in the same sense: $+${f}^\\circ$.` : `This pair folds in opposite senses: $-${f}^\\circ$, a valley.`, same ? `この組は同じ向きなので $+${f}^\\circ$ です。` : `この組は逆向きなので $-${f}^\\circ$、つまり谷折りです。`]],
      };
    },
    (r) => {
      const a = r.step(50, 85, 5), b = r.pick([50, 55, 60, 65, 70, 75, 80, 85].filter((x) => x !== a)), m = r.int(0, 1), f = r.pick([30, 60, 90, 100, 120, 140]), k = ratio(a, b, m), v = slow(k, f), form = r.chance(0.4);
      return {
        q: form ? [`For sectors $\\alpha = ${a}^\\circ$ and $\\beta = ${b}^\\circ$, what is the size of the half-angle ratio $k$ (slow over fast) in the ${m ? 'second' : 'first'} motion? Give three decimals.`, `$\\alpha = ${a}^\\circ$、$\\beta = ${b}^\\circ$ のとき、${m ? '2' : '1'} つ目の動きの半角の正接の比 $k$（遅い組÷速い組）の大きさはいくつですか（小数第3位まで）。`] : [`Sectors are $\\alpha = ${a}^\\circ$ and $\\beta = ${b}^\\circ$. In the ${m ? 'second' : 'first'} motion the fast pair is folded by $${f}^\\circ$. By how many degrees is the slow pair folded? Give one decimal.`, `扇形の角は $\\alpha = ${a}^\\circ$、$\\beta = ${b}^\\circ$ です。${m ? '2' : '1'} つ目の動きで速い組を $${f}^\\circ$ 折ると、遅い組は何度折れますか（小数第1位まで）。`],
        a: form ? { type: 'num', v: k, tol: 0.001 } : { type: 'num', v, tol: 0.06, unit: ['°', '°'] },
        hint: m ? ['$k = \\cos\\frac{\\alpha+\\beta}{2}\\big/\\cos\\frac{\\alpha-\\beta}{2}$ in size.', '大きさは $k = \\cos\\frac{\\alpha+\\beta}{2}\\big/\\cos\\frac{\\alpha-\\beta}{2}$ です。'] : ['$k = \\sin\\frac{|\\alpha-\\beta|}{2}\\big/\\sin\\frac{\\alpha+\\beta}{2}$ in size.', '大きさは $k = \\sin\\frac{|\\alpha-\\beta|}{2}\\big/\\sin\\frac{\\alpha+\\beta}{2}$ です。'],
        sol: [[`$k = ${n(m ? c((a + b) / 2) : s(Math.abs(a - b) / 2))}/${n(m ? c((a - b) / 2) : s((a + b) / 2))} = ${n(k)}$.`, `$k = ${n(m ? c((a + b) / 2) : s(Math.abs(a - b) / 2))}/${n(m ? c((a - b) / 2) : s((a + b) / 2))} = ${n(k)}$ です。`], form ? ['It stays the same through the whole motion, like a gear ratio.', '歯車の比のように、動きの間ずっと変わりません。'] : [`$\\tan(\\rho/2) = ${n(k)}\\tan${f / 2}^\\circ = ${n(k * t(f / 2))}$, so $\\rho = ${n(v, 2)}^\\circ$.`, `$\\tan(\\rho/2) = ${n(k)}\\tan${f / 2}^\\circ = ${n(k * t(f / 2))}$ なので $\\rho = ${n(v, 2)}^\\circ$ です。`]], set: { a, b, mode: m, drive: form ? 90 : f },
      };
    },
    (r) => {
      const f = r.int(0, 2);
      if (f === 0) {
        const a = r.pick([50, 55, 60, 65, 70, 75, 80]), v = c(a);
        return {
          q: [`At a Miura corner $\\alpha = \\beta = ${a}^\\circ$. In the motion that is not a plain fold, what is the size of the ratio $k$? Give three decimals.`, `ミウラ折りの頂点では $\\alpha = \\beta = ${a}^\\circ$ です。ただの二つ折りでないほうの動きで、比 $k$ の大きさはいくつですか（小数第3位まで）。`],
          a: { type: 'num', v, tol: 0.001 }, hint: ['Put $\\alpha = \\beta$ into both formulas.', '2 つの式で $\\alpha = \\beta$ とします。'], sol: [['The first ratio becomes $\\sin 0/\\sin\\alpha = 0$: that motion is a plain fold.', '1 つ目の比は $\\sin 0/\\sin\\alpha = 0$ となり、その動きはただの二つ折りです。'], [`The second becomes $\\cos\\alpha/\\cos0 = \\cos${a}^\\circ = ${n(v)}$, the ratio at every corner of a Miura sheet with panel angle $${a}^\\circ$.`, `2 つ目は $\\cos\\alpha/\\cos0 = \\cos${a}^\\circ = ${n(v)}$ で、板の角が $${a}^\\circ$ のミウラ折りのすべての頂点の比です。`]], set: { a, b: a, mode: 1, drive: 90 },
        };
      }
      if (f === 1) return {
        q: ['When the fast pair is folded by $x$, the slow pair is folded by $\\rho = 2\\arctan(k\\tan(x/2))$. Write the derivative $d\\rho/dx$ as a function of $k$ and $x$ (radians).', '速い組の折り角が $x$ のとき、遅い組の折り角は $\\rho = 2\\arctan(k\\tan(x/2))$ です。微分 $d\\rho/dx$ を $k$ と $x$（ラジアン）の式で表してください。'],
        a: { type: 'expr', v: 'k/(cos(x/2)^2+k^2*sin(x/2)^2)', vars: ['k', 'x'], dom: { k: [0.1, 0.9], x: [0.2, 2.8] } }, hint: ['Chain rule, then multiply top and bottom by $\\cos^2(x/2)$.', '連鎖律を使い、分母と分子に $\\cos^2(x/2)$ を掛けます。'],
        sol: [['$\\dfrac{d\\rho}{dx} = \\dfrac{k\\sec^2(x/2)}{1+k^2\\tan^2(x/2)} = \\dfrac{k}{\\cos^2(x/2)+k^2\\sin^2(x/2)}$.', '$\\dfrac{d\\rho}{dx} = \\dfrac{k\\sec^2(x/2)}{1+k^2\\tan^2(x/2)} = \\dfrac{k}{\\cos^2(x/2)+k^2\\sin^2(x/2)}$ です。'], ['It starts at $k$ when flat and ends at $1/k$ when folded: the slow pair lags at first and then has to catch up.', '平らなときは $k$、折りたたんだときは $1/k$ です。遅い組ははじめ遅れ、最後に追いつきます。']],
      };
      const a = r.step(50, 85, 5), b = r.pick([50, 55, 60, 65, 70, 75, 80, 85].filter((x) => x !== a)), w = r.pick([20, 30, 45, 60]), k = ratio(a, b, 1), v = 2 * Math.atan(t(w / 2) / k) / DEG;
      return {
        q: [`Sectors are $\\alpha = ${a}^\\circ$, $\\beta = ${b}^\\circ$. In the second motion the slow pair must stand at $${w}^\\circ$. To what angle must the fast pair be driven? Give one decimal.`, `扇形の角は $\\alpha = ${a}^\\circ$、$\\beta = ${b}^\\circ$ です。2 つ目の動きで遅い組を $${w}^\\circ$ にするには、速い組を何度まで折ればよいですか（小数第1位まで）。`],
        a: { type: 'num', v, tol: 0.06, unit: ['°', '°'] }, hint: ['Divide the half-angle tangent by $k$.', '半角の正接を $k$ で割ります。'], sol: [[`$k = \\cos${(a + b) / 2}^\\circ/\\cos${Math.abs(a - b) / 2}^\\circ = ${n(k)}$.`, `$k = \\cos${(a + b) / 2}^\\circ/\\cos${Math.abs(a - b) / 2}^\\circ = ${n(k)}$ です。`], [`$\\tan(\\rho/2) = \\tan${w / 2}^\\circ/${n(k)} = ${n(t(w / 2) / k)}$, so $\\rho = ${n(v, 2)}^\\circ$.`, `$\\tan(\\rho/2) = \\tan${w / 2}^\\circ/${n(k)} = ${n(t(w / 2) / k)}$ なので $\\rho = ${n(v, 2)}^\\circ$ です。`]],
      };
    },
  ];
})();
