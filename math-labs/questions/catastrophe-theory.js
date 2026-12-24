'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const f3 = (x) => n(x, 3), f4 = (x) => n(x, 4), yes = ['Yes', 'はい'], no = ['No', 'いいえ'];
  const sg = (x) => (x < 0 ? `- ${n(-x)}` : `+ ${n(x)}`);
  const cubic = (a, b) => `x^3 ${a ? `${a > 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : n(Math.abs(a))}x` : ''} ${b ? sg(-b) : ''} = 0`.replace(/\s+/g, ' ');

  /* ---------------- cat-cusp ---------------- */
  Q['cat-cusp'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([-1, 0.5, 1, 1.5, 2, 2.5, 3]), b = r.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]), d = 4 * a ** 3 - 27 * b * b, k = d > 0 ? 3 : 1;
        if (Math.abs(d) > 1e-6) return {
          q: [`How many equilibria does $V = \\tfrac14x^4 - \\tfrac12ax^2 - bx$ have when $a = ${n(a)}$ and $b = ${n(b)}$?`, `$a = ${n(a)}$、$b = ${n(b)}$ のとき、$V = \\tfrac14x^4 - \\tfrac12ax^2 - bx$ の平衡点はいくつありますか。`],
          a: { type: 'int', v: k }, hint: ['Compare $4a^3$ with $27b^2$.', '$4a^3$ と $27b^2$ を比べます。'],
          sol: [[`$4a^3 = ${f4(4 * a ** 3)}$ and $27b^2 = ${f4(27 * b * b)}$.`, `$4a^3 = ${f4(4 * a ** 3)}$、$27b^2 = ${f4(27 * b * b)}$ です。`], [d > 0 ? '$4a^3$ is larger, so the point lies inside the cusp: three equilibria, two of them stable.' : '$4a^3$ is smaller, so the point lies outside the cusp and only one equilibrium is left.', d > 0 ? '$4a^3$ の方が大きいので、点は尖点の内側にあります。平衡点は 3 つで、そのうち 2 つが安定です。' : '$4a^3$ の方が小さいので、点は尖点の外側にあり、平衡点は 1 つだけです。']],
          set: { a, b },
        };
      }
      if (form <= 1) {
        const c = r.pick([0.5, 0.6, 0.8, 0.9, 1]), a = 3 * c * c, v = 2 * c ** 3;
        return {
          q: [`At $a = ${n(a)}$, at which positive value of $b$ does the lower sheet end?`, `$a = ${n(a)}$ のとき、下のシートが終わる正の $b$ の値はいくつですか。`],
          a: { type: 'num', v, tol: 0.006 }, hint: ['On a fold $a = 3x^2$ and $b = -2x^3$.', '折り目の上では $a = 3x^2$、$b = -2x^3$ です。'],
          sol: [[`The fold has $x^2 = a/3 = ${f4(c * c)}$, so $x = -${n(c)}$ on the lower sheet.`, `折り目では $x^2 = a/3 = ${f4(c * c)}$ なので、下のシートでは $x = -${n(c)}$ です。`], [`Then $b = -2x^3 = 2\\cdot${n(c)}^3 = ${f4(v)}$. Beyond it the state has to jump up.`, `したがって $b = -2x^3 = 2\\cdot${n(c)}^3 = ${f4(v)}$ です。それを超えると状態は上へ跳ぶしかありません。`]],
          set: { a: Math.round(a * 20) / 20 },
        };
      }
      const x = r.pick([-1.2, -0.9, -0.5, 0.4, 0.6, 1.1, 1.3]), a = r.pick([1, 1.5, 2, 2.5, 3]), s = 3 * x * x - a;
      return {
        q: [`The point $x = ${n(x)}$ is an equilibrium for $a = ${n(a)}$ and a suitable $b$. Is it stable?`, `$a = ${n(a)}$ と適当な $b$ に対して、$x = ${n(x)}$ は平衡点です。これは安定ですか。`],
        a: { type: 'choice', opts: [yes, no], v: s > 0 ? 0 : 1, fixed: true }, hint: ["Look at the sign of $V''(x)$.", "$V''(x)$ の符号を調べます。"],
        sol: [[`$V''(x) = 3x^2 - a = ${f4(3 * x * x)} - ${n(a)} = ${f4(s)}$.`, `$V''(x) = 3x^2 - a = ${f4(3 * x * x)} - ${n(a)} = ${f4(s)}$ です。`], [s > 0 ? 'It is positive, so $x$ is at the bottom of a valley, on one of the outer sheets.' : 'It is negative, so $x$ is on top of a hill, on the middle sheet.', s > 0 ? '正なので、$x$ は谷の底、つまり外側のシートの上にあります。' : '負なので、$x$ は山の頂上、つまり中央のシートの上にあります。']],
      };
    },
    (r) => {
      const form = r.int(0, 2), c = r.pick([0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]), a = 3 * c * c;
      if (form === 0) return {
        q: [`At $a = ${n(a)}$ the control $b$ increases slowly until the state jumps. To which value of $x$ does it jump?`, `$a = ${n(a)}$ のまま $b$ をゆっくり増やすと、状態が跳びます。跳んだ先の $x$ の値はいくつですか。`],
        a: { type: 'num', v: 2 * c, tol: 0.006 }, hint: ['At the fold the cubic has a double root, and its roots add up to zero.', '折り目では 3 次式が重根をもち、根の和は 0 です。'],
        sol: [[`The lower sheet ends at $x = -\\sqrt{a/3} = -${n(c)}$, a double root of the cubic.`, `下のシートは $x = -\\sqrt{a/3} = -${n(c)}$ で終わり、これは 3 次式の重根です。`], [`There is no $x^2$ term, so the three roots add up to $0$ and the third is $2\\cdot${n(c)} = ${n(2 * c)}$.`, `$x^2$ の項がないので 3 つの根の和は $0$ で、残りの根は $2\\cdot${n(c)} = ${n(2 * c)}$ です。`], ['The jump always covers three times the distance from the fold to the middle.', '跳躍の幅は、いつも折り目から中央までの距離の 3 倍です。']],
        set: { a: Math.round(a * 20) / 20 },
      };
      if (form === 1) { const aa = r.pick([0.8, 1, 1.2, 1.6, 2, 2.4, 2.8, 3]), v = 0.75 * aa * aa; return {
        q: [`How much potential does the state lose when it falls off a fold at $a = ${n(aa)}$?`, `$a = ${n(aa)}$ の折り目から落ちるとき、状態はポテンシャルをどれだけ失いますか。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['Compare $V$ at $x = -\\sqrt{a/3}$ and at $x = 2\\sqrt{a/3}$, both at the same $b$.', '同じ $b$ での $x = -\\sqrt{a/3}$ と $x = 2\\sqrt{a/3}$ の $V$ を比べます。'],
        sol: [['Write $c = \\sqrt{a/3}$, so $a = 3c^2$ and $b = 2c^3$. Then $V(-c) = \\tfrac34c^4$ and $V(2c) = -6c^4$.', '$c = \\sqrt{a/3}$ とおくと $a = 3c^2$、$b = 2c^3$ で、$V(-c) = \\tfrac34c^4$、$V(2c) = -6c^4$ です。'], [`The drop is $\\tfrac{27}4c^4 = \\tfrac34a^2 = 0.75\\cdot${n(aa * aa)} = ${f4(v)}$.`, `差は $\\tfrac{27}4c^4 = \\tfrac34a^2 = 0.75\\cdot${n(aa * aa)} = ${f4(v)}$ です。`]], set: { a: aa } }; }
      const v = 4 * c ** 3;
      return {
        q: [`At $a = ${n(a)}$, how wide is the hysteresis loop in $b$, from one jump to the other?`, `$a = ${n(a)}$ のとき、ヒステリシスの輪は $b$ の方向にどれだけの幅がありますか（一方の跳躍からもう一方まで）。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['The two folds sit at $b = \\pm2(a/3)^{3/2}$.', '2 つの折り目は $b = \\pm2(a/3)^{3/2}$ にあります。'],
        sol: [[`$(a/3)^{3/2} = ${n(c)}^3 = ${f4(c ** 3)}$, so the jumps happen at $b = \\pm${f4(2 * c ** 3)}$.`, `$(a/3)^{3/2} = ${n(c)}^3 = ${f4(c ** 3)}$ なので、跳躍は $b = \\pm${f4(2 * c ** 3)}$ で起こります。`], [`The width is $4(a/3)^{3/2} = ${f4(v)}$. It shrinks to zero at the cusp.`, `幅は $4(a/3)^{3/2} = ${f4(v)}$ です。尖点に近づくと 0 になります。`]], set: { a: Math.round(a * 20) / 20 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: [r.chance(0.5) ? 'For $a > 0$, write the positive value of $b$ on the bifurcation set as a function of $a$.' : 'The lower sheet ends at some $b > 0$ when $a > 0$. Give that $b$ as a function of $a$.', '$a > 0$ のとき、分岐集合の上の正の $b$ の値を $a$ の関数として表してください。'],
        a: { type: 'expr', v: '2*(a/3)^(3/2)', vars: ['a'], dom: { a: [0.4, 3] }, lhs: ['$b =$', '$b =$'] }, hint: ["Solve $V' = 0$ and $V'' = 0$ together.", "$V' = 0$ と $V'' = 0$ を連立させます。"],
        sol: [["$V'' = 3x^2 - a = 0$ gives $x = -\\sqrt{a/3}$ on the lower sheet.", "$V'' = 3x^2 - a = 0$ より、下のシートでは $x = -\\sqrt{a/3}$ です。"], ["Then $V' = 0$ gives $b = x^3 - ax = x(x^2 - a) = -\\sqrt{a/3}\\cdot(-\\tfrac23a) = 2(a/3)^{3/2}$.", "$V' = 0$ から $b = x^3 - ax = x(x^2 - a) = -\\sqrt{a/3}\\cdot(-\\tfrac23a) = 2(a/3)^{3/2}$ です。"], ['Squaring gives $27b^2 = 4a^3$, the cusp on the board.', '2 乗すると $27b^2 = 4a^3$、台の上の尖点の式になります。']],
      };
      if (form === 1) { const w = r.pick([0.5, 1, 1.5, 2, 3, 4]), v = 3 * (w / 4) ** (2 / 3); return {
        q: [`An experiment finds a hysteresis loop of width $${n(w)}$ in $b$. What is $a$?`, `ある実験で、$b$ の方向の幅が $${n(w)}$ のヒステリシスの輪が得られました。$a$ はいくつですか。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['The width is $4(a/3)^{3/2}$.', '幅は $4(a/3)^{3/2}$ です。'],
        sol: [[`$4(a/3)^{3/2} = ${n(w)}$ gives $a/3 = (${n(w)}/4)^{2/3} = ${f4(v / 3)}$.`, `$4(a/3)^{3/2} = ${n(w)}$ より $a/3 = (${n(w)}/4)^{2/3} = ${f4(v / 3)}$ です。`], [`So $a = ${f4(v)}$. The loop alone tells you how far you are past the cusp.`, `したがって $a = ${f4(v)}$ です。輪の幅だけで、尖点からどれだけ進んだかがわかります。`]], set: { a: Math.round(v * 20) / 20 } }; }
      const a = r.pick([1, 1.5, 2, 2.5, 3]), B = 2 * (a / 3) ** 1.5, up = r.chance(0.5), b1 = r.pick([0.4, 0.6, 0.8]) * B, over = r.chance(0.5), top = over ? B * 1.4 : b1;
      return {
        q: [`At $a = ${n(a)}$ the state starts on the ${up ? 'lower' : 'upper'} sheet at $b = ${up ? '-2.5' : '2.5'}$. The control moves slowly to $b = ${f3(up ? top : -top)}$ and back. How many jumps happen in all?`, `$a = ${n(a)}$ で、状態は $b = ${up ? '-2.5' : '2.5'}$ の${up ? '下' : '上'}のシートから出発します。制御をゆっくり $b = ${f3(up ? top : -top)}$ まで動かし、元に戻します。跳躍は全部で何回ですか。`],
        a: { type: 'int', v: over ? 2 : 0 }, hint: ['A jump needs the control to leave the cusp on the far side.', '跳躍が起こるのは、制御が尖点の反対側へ出たときだけです。'],
        sol: [[`The folds are at $b = \\pm${f3(B)}$.`, `折り目は $b = \\pm${f3(B)}$ にあります。`], over ? ['The control passes the far fold, so the state jumps. On the way back it stays on the new sheet until the other fold and jumps again: two jumps.', '制御は反対側の折り目を越えるので、状態は跳びます。戻るときは、もう一方の折り目まで新しいシートにとどまり、そこでまた跳びます。合わせて 2 回です。'] : ['The control turns back before the far fold, so the sheet never ends and there is no jump at all.', '制御は反対側の折り目の手前で引き返すので、シートは終わらず、跳躍は一度も起こりません。']], set: { a },
      };
    },
  ];

  /* ---------------- cat-zeeman ---------------- */
  const D2R = Math.PI / 180;
  Q['cat-zeeman'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.pick([0, 60, 90, 120, 180]), l = Math.sqrt(17 + 8 * Math.cos(t * D2R));
        return {
          q: [`The peg is at $\\theta = ${t}^\\circ$ and the fixed pin at $(-4, 0)$. How long is the band between them?`, `ペグが $\\theta = ${t}^\\circ$、固定ピンが $(-4, 0)$ にあります。その間のゴムの長さはいくつですか。`],
          a: { type: 'num', v: l, tol: 0.006 }, hint: ['The peg is at $(\\cos\\theta, \\sin\\theta)$.', 'ペグの位置は $(\\cos\\theta, \\sin\\theta)$ です。'],
          sol: [[`$\\ell_1^2 = (\\cos\\theta + 4)^2 + \\sin^2\\theta = 17 + 8\\cos\\theta = ${f4(l * l)}$.`, `$\\ell_1^2 = (\\cos\\theta + 4)^2 + \\sin^2\\theta = 17 + 8\\cos\\theta = ${f4(l * l)}$ です。`], [`So $\\ell_1 = ${f4(l)}$, always at least $3$: this band is stretched at every angle.`, `よって $\\ell_1 = ${f4(l)}$ です。いつも $3$ 以上なので、このゴムはどの角度でも伸びています。`]],
        };
      }
      const l = r.pick([2.5, 3, 3.5, 4, 4.5]), m = r.pick([2.4, 2.8, 3.2, 1.6]), e = (l - 2) ** 2 / 2 + (m > 2 ? (m - 2) ** 2 / 2 : 0);
      return {
        q: [`The bands have natural length $2$ and stiffness $1$. They are now $${n(l)}$ and $${n(m)}$ long. How much energy do they store?`, `ゴムの自然長は $2$、剛性は $1$ です。いまの長さは $${n(l)}$ と $${n(m)}$ です。ためているエネルギーはいくつですか。`],
        a: { type: 'num', v: e, tol: 0.006 }, hint: ['A band shorter than its natural length is slack.', '自然長より短いゴムはたるんでいます。'],
        sol: [[`The first band stores $\\tfrac12(${n(l)} - 2)^2 = ${f4((l - 2) ** 2 / 2)}$.`, `1 本目は $\\tfrac12(${n(l)} - 2)^2 = ${f4((l - 2) ** 2 / 2)}$ をためています。`], [m > 2 ? `The second stores $\\tfrac12(${n(m)} - 2)^2 = ${f4((m - 2) ** 2 / 2)}$, so the total is $${f4(e)}$.` : `The second is slack and stores nothing, so the total is $${f4(e)}$.`, m > 2 ? `2 本目は $\\tfrac12(${n(m)} - 2)^2 = ${f4((m - 2) ** 2 / 2)}$ なので、合計は $${f4(e)}$ です。` : `2 本目はたるんでいて何もためないので、合計は $${f4(e)}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const x = r.pick([2.4, 2.6, 2.7, 3, 3.2, 3.5, 4]), k = 4 / 3 - (x * (x - 1)) / (x + 1), st = k > 0;
        return {
          q: [`The pencil is on the axis at $x = ${n(x)}$. Is the angle $\\theta = 180^\\circ$, with the peg nearest the pin, a stable rest for the disc?`, `鉛筆が軸上の $x = ${n(x)}$ にあります。ペグがピンに最も近い $\\theta = 180^\\circ$ で、円板は安定に静止しますか。`],
          a: { type: 'choice', opts: [yes, no], v: st ? 0 : 1, fixed: true }, hint: ['Compare the stiffness $\\tfrac43$ of the pin band with $\\frac{x(x-1)}{x+1}$.', 'ピン側のゴムの剛性 $\\tfrac43$ と $\\frac{x(x-1)}{x+1}$ を比べます。'],
          sol: [[`The pin band pulls the peg back with stiffness $\\tfrac43 \\approx 1.333$. The pencil band pushes it away with $\\frac{x(x-1)}{x+1} = ${f4((x * (x - 1)) / (x + 1))}$.`, `ピン側のゴムは剛性 $\\tfrac43 \\approx 1.333$ でペグを引き戻し、鉛筆側のゴムは $\\frac{x(x-1)}{x+1} = ${f4((x * (x - 1)) / (x + 1))}$ で遠ざけます。`], [st ? 'The pull back wins: the rest is stable, and the pencil is still short of the first cusp at $2.808$.' : 'The push wins: the rest is unstable. The pencil has passed the cusp at $2.808$, and the disc has turned to one side.', st ? '引き戻す力が勝つので安定です。鉛筆は、$2.808$ にある最初の尖点の手前にあります。' : '遠ざける力が勝つので不安定です。鉛筆は $2.808$ の尖点を過ぎていて、円板はどちらかへ回っています。']], set: { px: Math.round(x * 20) / 20, py: 0 },
        };
      }
      const x = r.pick([2.5, 3, 3.6, 4, 4.5, 5]), t = r.pick([60, 90, 120]), c = Math.cos(t * D2R), l = Math.sqrt(1 + x * x - 2 * x * c);
      return {
        q: [`The pencil is at $(${n(x)}, 0)$ and the peg at $\\theta = ${t}^\\circ$. How long is the band between them?`, `鉛筆が $(${n(x)}, 0)$、ペグが $\\theta = ${t}^\\circ$ にあります。その間のゴムの長さはいくつですか。`],
        a: { type: 'num', v: l, tol: 0.006 }, hint: ['Use the law of cosines in the triangle center, peg, pencil.', '中心、ペグ、鉛筆の三角形に余弦定理を使います。'],
        sol: [[`$\\ell_2^2 = 1 + x^2 - 2x\\cos\\theta = 1 + ${f4(x * x)} - ${f4(2 * x * c)} = ${f4(l * l)}$.`.replace('- -', '+ '), `$\\ell_2^2 = 1 + x^2 - 2x\\cos\\theta = 1 + ${f4(x * x)} - ${f4(2 * x * c)} = ${f4(l * l)}$ です。`.replace('- -', '+ ')], [`So $\\ell_2 = ${f4(l)}$, ${l > 2 ? 'stretched beyond its natural length of $2$.' : 'shorter than $2$, so the band is slack.'}`, `よって $\\ell_2 = ${f4(l)}$ です。${l > 2 ? '自然長の $2$ より伸びています。' : '$2$ より短いので、ゴムはたるんでいます。'}`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['The peg is at $\\theta = 180^\\circ$, the pencil at $(x, 0)$ with $x > 1$, natural length $2$, stiffness $1$. The pencil band has length $\\ell_2 = \\sqrt{1 + x^2 + 2x\\cos\\psi}$ after a turn $\\psi$. Find $\\frac{d^2}{d\\psi^2}\\tfrac12(\\ell_2-2)^2$ at $\\psi = 0$ as a function of $x$.', 'ペグが $\\theta = 180^\\circ$、鉛筆が $(x, 0)$（$x > 1$）にあり、自然長は $2$、剛性は $1$ です。角度 $\\psi$ だけ回すと、鉛筆側のゴムの長さは $\\ell_2 = \\sqrt{1 + x^2 + 2x\\cos\\psi}$ です。$\\psi = 0$ での $\\frac{d^2}{d\\psi^2}\\tfrac12(\\ell_2-2)^2$ を $x$ の関数として求めてください。'],
        a: { type: 'expr', v: '-(x-1)*x/(x+1)', vars: ['x'], dom: { x: [1.3, 5] } }, hint: ["At $\\psi = 0$ the first derivative of $\\ell_2$ is zero, so only $(\\ell_2 - 2)\\,\\ell_2''$ is left.", "$\\psi = 0$ では $\\ell_2$ の 1 階微分が 0 なので、$(\\ell_2 - 2)\\,\\ell_2''$ だけが残ります。"],
        sol: [["For small $\\psi$, $\\ell_2 \\approx (x+1) - \\frac{x}{2(x+1)}\\psi^2$, so $\\ell_2'' = -\\frac{x}{x+1}$.", "$\\psi$ が小さいとき $\\ell_2 \\approx (x+1) - \\frac{x}{2(x+1)}\\psi^2$ なので、$\\ell_2'' = -\\frac{x}{x+1}$ です。"], ["The tension is $\\ell_2 - 2 = x - 1$, and the second derivative is $-\\frac{x(x-1)}{x+1}$.", "張力は $\\ell_2 - 2 = x - 1$ なので、2 階微分は $-\\frac{x(x-1)}{x+1}$ です。"], ['Adding $\\tfrac43$ for the pin band and setting the sum to zero gives the cusp, $3x^2 - 7x - 4 = 0$.', 'ピン側のゴムの $\\tfrac43$ を足して 0 とおくと、尖点の式 $3x^2 - 7x - 4 = 0$ になります。']], set: { py: 0 },
      };
      if (form === 1) { const d = r.pick([3.5, 4, 4.5, 5, 6]), K = ((d - 3) * d) / (d - 1), A = 1, B = -(1 + K), C = -K, v = (-B + Math.sqrt(B * B - 4 * A * C)) / 2; return {
        q: [`Rebuild the machine with the fixed pin at distance $d = ${n(d)}$. Where on the axis is the near cusp? (Radius $1$, natural length $2$, equal stiffness.)`, `固定ピンまでの距離を $d = ${n(d)}$ にして機械を作り直します。軸上の手前の尖点はどこにありますか（半径 $1$、自然長 $2$、剛性は等しいとします）。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['With the peg nearest the pin, the pin band has stiffness $\\frac{(d-3)d}{d-1}$ against turning.', 'ペグがピンに最も近いとき、ピン側のゴムが回転に抵抗する剛性は $\\frac{(d-3)d}{d-1}$ です。'],
        sol: [[`The pin band has tension $d - 3$ and resists turning with $\\frac{(d-3)d}{d-1} = ${f4(K)}$.`, `ピン側のゴムの張力は $d - 3$ で、回転に $\\frac{(d-3)d}{d-1} = ${f4(K)}$ で抵抗します。`], [`Setting $\\frac{x(x-1)}{x+1} = ${f4(K)}$ gives $x^2 - ${f4(1 + K)}x - ${f4(K)} = 0$.`, `$\\frac{x(x-1)}{x+1} = ${f4(K)}$ とおくと $x^2 - ${f4(1 + K)}x - ${f4(K)} = 0$ です。`], [`The positive root is $x = ${f4(v)}$. A tighter pin band pushes the cusp farther out.`, `正の根は $x = ${f4(v)}$ です。ピン側のゴムが強く張るほど、尖点は遠くなります。`]] }; }
      const x = r.pick([3, 3.2, 3.4, 3.6, 3.8, 4]);
      return {
        q: [`With $x = ${n(x)}$ the pencil enters the diamond from below, stops at the middle, $y = 0$, where the two valleys are equally deep, and goes on to the far edge. When does the disc jump?`, `$x = ${n(x)}$ で、鉛筆が下からひし形に入り、2 つの谷の深さが等しい中央 $y = 0$ を通って、反対側の縁まで進みます。円板はいつ跳びますか。`],
        a: { type: 'choice', opts: [['on entering the diamond', 'ひし形に入るとき'], ['at the middle, where the valleys are level', '谷の深さが等しい中央で'], ['on leaving at the far edge', '反対側の縁から出るとき'], ['it never jumps', '跳ばない']], v: 2 }, hint: ['The disc stays in its valley as long as the valley exists.', '円板は、谷がある限りその谷にとどまります。'],
        sol: [['On entering, a new valley appears away from the disc, and nothing happens to the one it is in.', '入るときには、円板から離れたところに新しい谷が現れるだけで、円板のいる谷には何も起こりません。'], ['At the middle the valleys are level, but there is still a hill between them.', '中央では谷の深さが等しくなりますが、間にはまだ山があります。'], ['At the far edge the hill meets the valley of the disc and both vanish, so the disc has to move.', '反対側の縁で、山が円板のいる谷と出会って両方が消え、円板は動かざるをえません。']], set: { px: x, py: 0 },
      };
    },
  ];

  /* ---------------- cat-caustic ---------------- */
  Q['cat-caustic'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const R = r.pick([3, 3.5, 4, 4.5, 5]); return {
        q: [`Sunlight falls into a round cup of radius $${n(R)}$ cm. How far from the wall is the tip of the caustic, in cm?`, `半径 $${n(R)}$ cm の丸いカップに日光が差し込んでいます。火線の先端は壁から何 cm のところにありますか。`],
        a: { type: 'num', v: R / 2, tol: 0.006, unit: ['cm', 'cm'] }, hint: ['At the tip the ray hits the wall head on, $\\alpha = 0$, with $p = \\infty$.', '先端では光線が壁に正面から当たり、$\\alpha = 0$、$p = \\infty$ です。'],
        sol: [['The mirror formula $\\frac1p + \\frac1q = \\frac{2}{R\\cos\\alpha}$ becomes $\\frac1q = \\frac2R$.', '鏡の公式 $\\frac1p + \\frac1q = \\frac{2}{R\\cos\\alpha}$ は $\\frac1q = \\frac2R$ となります。'], [`So $q = R/2 = ${n(R / 2)}$ cm, halfway to the center.`, `したがって $q = R/2 = ${n(R / 2)}$ cm、壁と中心の中間です。`]], set: { s: 0 } }; }
      if (form === 1) { const inside = r.chance(0.5), x = inside ? r.pick([0.56, 0.6, 0.64, 0.7, 0.76]) : r.pick([0.1, 0.2, 0.3, 0.4, 0.44]); return {
        q: [`Parallel light, cup radius $1$. A point lies on the axis between the center and the lit wall, at distance $${n(x)}$ from the center. How many rays reflected once pass through it?`, `平行光線、カップの半径 $1$ とします。ある点が、中心と照らされた壁の間の軸上で、中心から $${n(x)}$ の距離にあります。1 回反射してこの点を通る光線は何本ですか。`],
        a: { type: 'int', v: inside ? 3 : 1 }, hint: ['The tip of the caustic is at distance $\\tfrac12$ from the center.', '火線の先端は中心から $\\tfrac12$ の距離にあります。'],
        sol: [['One ray always comes straight back along the axis.', '軸に沿ってまっすぐ戻る光線が、いつも 1 本あります。'], [inside ? `At $${n(x)} > 0.5$ the point is on the wall side of the tip, inside the folded region, so two more rays cross there: $3$.` : `At $${n(x)} < 0.5$ the point is beyond the tip, outside the fold, so there is no other: $1$.`, inside ? `$${n(x)} > 0.5$ なので、点は先端より壁側、折り重なった領域の内側にあり、さらに 2 本が通ります。答えは $3$ 本です。` : `$${n(x)} < 0.5$ なので、点は先端より向こう、折り重なりの外側にあり、ほかの光線はありません。答えは $1$ 本です。`]], set: { s: 0, az: 0, px: -Math.round(x * 50) / 50, py: 0 } }; }
      const k = r.pick([1, 2, 3, 4]), a = 2 * k + 1;
      return {
        q: [`A point in the light has $${a}$ rays through it. It moves across a fold of the caustic to the side with fewer rays. How many are left?`, `光の中のある点を $${a}$ 本の光線が通っています。点が火線の折り目を横切って、光線の少ない側へ移りました。残りは何本ですか。`],
        a: { type: 'int', v: a - 2 }, hint: ['Stationary points of a smooth function vanish in pairs.', 'なめらかな関数の停留点は対になって消えます。'],
        sol: [['At a fold a shortest and a longest path merge and vanish together.', '折り目では、極小の道と極大の道が合体して一緒に消えます。'], [`So exactly two rays are lost: $${a} - 2 = ${a - 2}$.`, `失われる光線はちょうど 2 本で、$${a} - 2 = ${a - 2}$ 本になります。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const t = r.pick([20, 30, 40, 45, 50, 60]), v = Math.cos(t * D2R) / 2, x = -Math.cos(t * D2R) + v * Math.cos(2 * t * D2R); return {
        q: [`Parallel light, cup radius $1$. A ray meets the wall at angle of incidence $${t}^\\circ$. How far does it travel from the wall before it touches the caustic?`, `平行光線、カップの半径 $1$ とします。ある光線が入射角 $${t}^\\circ$ で壁に当たります。壁からどれだけ進むと火線に接しますか。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['Put $p = \\infty$ and $R = 1$ into the mirror formula.', '鏡の公式で $p = \\infty$、$R = 1$ とします。'],
        sol: [[`$\\frac1q = \\frac{2}{\\cos ${t}^\\circ}$, so $q = \\tfrac12\\cos ${t}^\\circ = ${f4(v)}$.`, `$\\frac1q = \\frac{2}{\\cos ${t}^\\circ}$ なので $q = \\tfrac12\\cos ${t}^\\circ = ${f4(v)}$ です。`], [`The whole chord is $2\\cos ${t}^\\circ = ${f4(4 * v)}$ long: every ray touches the caustic a quarter of the way along.`, `弦全体の長さは $2\\cos ${t}^\\circ = ${f4(4 * v)}$ です。どの光線も、弦の 4 分の 1 のところで火線に接します。`]], set: { s: 0 } }; }
      const s = r.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]), p = 1 + 1 / s, v = 1 / (2 - 1 / p);
      return {
        q: [`A small lamp stands at distance $${n(1 / s)}$ from the center of a cup of radius $1$. How far from the opposite wall is the tip of the caustic?`, `半径 $1$ のカップの中心から距離 $${n(1 / s)}$ のところに小さなランプがあります。火線の先端は、反対側の壁からどれだけ離れていますか。`],
        a: { type: 'num', v, tol: 0.006 }, hint: ['The lamp is at $p = 1 + d$ from the opposite wall, and $\\alpha = 0$.', 'ランプは反対側の壁から $p = 1 + d$ の距離にあり、$\\alpha = 0$ です。'],
        sol: [[`$p = 1 + ${n(1 / s)} = ${n(p)}$, so $\\frac1q = 2 - \\frac1{${n(p)}} = ${f4(1 / v)}$.`, `$p = 1 + ${n(1 / s)} = ${n(p)}$ なので、$\\frac1q = 2 - \\frac1{${n(p)}} = ${f4(1 / v)}$ です。`], [`$q = ${f4(v)}$. It lies between $\\tfrac12$ for sunlight and $\\tfrac23$ for a lamp on the rim.`, `$q = ${f4(v)}$ です。日光のときの $\\tfrac12$ と、縁のランプのときの $\\tfrac23$ の間にあります。`]], set: { s },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['A lamp sits on the rim of a cup of radius $1$. A ray from it meets the wall at angle of incidence $a$. Find the distance from the wall to the caustic along the reflected ray as a function of $a$.', '半径 $1$ のカップの縁にランプがあります。そこから出た光線が入射角 $a$ で壁に当たります。反射した光線に沿った壁から火線までの距離を、$a$ の関数として求めてください。'],
        a: { type: 'expr', v: '2*cos(a)/3', vars: ['a'], dom: { a: [0.1, 1.4] }, lhs: ['$q =$', '$q =$'] }, hint: ['The ray from the rim travels a chord, so $p = 2\\cos a$.', '縁から出た光線は弦に沿って進むので、$p = 2\\cos a$ です。'],
        sol: [['$\\frac1q = \\frac{2}{\\cos a} - \\frac{1}{2\\cos a} = \\frac{3}{2\\cos a}$.', '$\\frac1q = \\frac{2}{\\cos a} - \\frac{1}{2\\cos a} = \\frac{3}{2\\cos a}$ です。'], ['So $q = \\tfrac23\\cos a$, a third of the reflected chord. These points trace a cardioid.', 'したがって $q = \\tfrac23\\cos a$、反射した弦の 3 分の 1 です。これらの点はカージオイドを描きます。']], set: { s: 1 },
      };
      if (form === 1) { const q = r.pick([0.52, 0.54, 0.55, 0.58, 0.6, 0.625]), p = 1 / (2 - 1 / q), d = p - 1; return {
        q: [`In a cup of radius $1$ the tip of the caustic is $${n(q)}$ from the wall. How far from the center is the lamp?`, `半径 $1$ のカップで、火線の先端が壁から $${n(q)}$ のところにあります。ランプは中心からどれだけ離れていますか。`],
        a: { type: 'num', v: d, rel: 0.01 }, hint: ['Solve $\\frac1p + \\frac1q = 2$ for $p$, then subtract the radius.', '$\\frac1p + \\frac1q = 2$ を $p$ について解き、半径を引きます。'],
        sol: [[`$\\frac1p = 2 - \\frac1{${n(q)}} = ${f4(2 - 1 / q)}$, so $p = ${f4(p)}$.`, `$\\frac1p = 2 - \\frac1{${n(q)}} = ${f4(2 - 1 / q)}$ なので $p = ${f4(p)}$ です。`], [`The lamp is $p - 1 = ${f4(d)}$ from the center. The caustic tells you where the light is.`, `ランプは中心から $p - 1 = ${f4(d)}$ のところにあります。火線を見れば光源の位置がわかります。`]] }; }
      const k = r.pick([4, 9, 16, 25, 100]);
      return {
        q: [`Just inside a fold the brightness varies like $1/\\sqrt{x}$, where $x$ is the distance to the edge. By what factor does it grow when you move $${k}$ times closer?`, `折り目のすぐ内側では、明るさは縁までの距離 $x$ に対して $1/\\sqrt{x}$ のように変わります。$${k}$ 倍近づくと、明るさは何倍になりますか。`],
        a: { type: 'num', v: Math.sqrt(k) }, hint: ['Near a fold the rays look like the roots of $t^2 = x$.', '折り目の近くでは、光線は $t^2 = x$ の根のように振る舞います。'],
        sol: [[`Replacing $x$ by $x/${k}$ multiplies $1/\\sqrt x$ by $\\sqrt{${k}} = ${Math.sqrt(k)}$.`, `$x$ を $x/${k}$ に置き換えると、$1/\\sqrt x$ は $\\sqrt{${k}} = ${Math.sqrt(k)}$ 倍になります。`], ['Every fold caustic, from a cup to a rainbow, has the same square root, because the fold itself is always $t^2 = x$ in suitable coordinates.', 'カップでも虹でも、折り目の火線はみな同じ平方根をもちます。適当な座標をとれば、折り目はいつも $t^2 = x$ だからです。']], set: { s: 0 },
      };
    },
  ];
})();
