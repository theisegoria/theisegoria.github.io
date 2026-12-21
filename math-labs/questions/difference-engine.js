'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const binom = (m, j) => { let c = 1; for (let i = 0; i < j; i++) c = (c * (m - i)) / (i + 1); return c; };
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  const quad = (a, b, c) => `${a === 1 ? '' : a}x^2${b === 0 ? '' : b > 0 ? ` + ${b === 1 ? '' : b}x` : ` - ${b === -1 ? '' : -b}x`}${c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${-c}`}`;

  /* ---------------- difference-engine-3d ---------------- */
  Q['difference-engine-3d'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const f = r.int(40, 900), d1 = r.int(2, 90), d2 = r.pick([2, 2, 4, 6]);
        return {
          q: [`The engine’s columns read $f = ${f}$, $\\Delta f = ${d1}$, $\\Delta^2 f = ${d2}$. After one more full turn, what does the $f$ column read?`, `エンジンの列は $f = ${f}$、$\\Delta f = ${d1}$、$\\Delta^2 f = ${d2}$ を示しています。もう 1 回転した後、$f$ の列は何を示しますか。`],
          a: { type: 'int', v: f + d1 },
          hint: ['The value column takes in the first difference; the second difference only changes the first.', '値の列は 1 階差分を受け取ります。2 階差分が変えるのは 1 階差分だけです。'],
          sol: [[`$f \\leftarrow f + \\Delta f = ${f} + ${d1} = ${f + d1}$.`, `$f \\leftarrow f + \\Delta f = ${f} + ${d1} = ${f + d1}$ です。`], [`Meanwhile $\\Delta f$ becomes $${d1} + ${d2} = ${d1 + d2}$, ready for the next row.`, `その間に $\\Delta f$ は $${d1} + ${d2} = ${d1 + d2}$ になり、次の行に備えます。`]],
        };
      }
      const a = r.int(1, 9), b = r.int(-9, 9), c = r.int(0, 50);
      return {
        q: [`What constant does the second-difference column hold when the engine tabulates $${quad(a, b, c)}$ at $x = 0, 1, 2, \\dots$?`, `エンジンが $x = 0, 1, 2, \\dots$ で $${quad(a, b, c)}$ を作表するとき、2 階差分の列はどんな定数を保持しますか。`],
        a: { type: 'int', v: 2 * a },
        hint: ['Only the $x^2$ term survives two differences, and $\\Delta^2 x^2 = 2$.', '2 回差分をとって残るのは $x^2$ の項だけで、$\\Delta^2 x^2 = 2$ です。'],
        sol: [[`$\\Delta x^2 = 2x + 1$ and $\\Delta(2x + 1) = 2$; linear and constant terms are gone after two differences.`, `$\\Delta x^2 = 2x + 1$、$\\Delta(2x + 1) = 2$ で、1 次と定数の項は 2 回差分をとると消えます。`], [`So $\\Delta^2 f = 2 \\times ${a} = ${2 * a}$.`, `したがって $\\Delta^2 f = 2 \\times ${a} = ${2 * a}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const a = r.int(1, 5), b = r.int(-5, 9), c = r.int(1, 60), m = r.int(4, 12), f = (x) => a * x * x + b * x + c;
        let F = f(0), d1 = f(1) - f(0); const d2 = 2 * a;
        for (let i = 0; i < m; i++) { F += d1; d1 += d2; }
        return {
          q: [`Set an engine with $f(0)$, $\\Delta f(0)$ and $\\Delta^2 f$ for $f(x) = ${quad(a, b, c)}$ and turn the crank $${m}$ times. What does the value column read?`, `$f(x) = ${quad(a, b, c)}$ の $f(0)$、$\\Delta f(0)$、$\\Delta^2 f$ をエンジンに設定し、クランクを $${m}$ 回まわします。値の列は何を示しますか。`],
          a: { type: 'int', v: F },
          hint: ['After $m$ turns the engine shows $f(m)$.', '$m$ 回転の後、エンジンは $f(m)$ を示します。'],
          sol: [[`The columns start at $${f(0)}$, $${f(1) - f(0)}$, $${d2}$, and each turn moves the table one row.`, `列は $${f(0)}$、$${f(1) - f(0)}$、$${d2}$ から始まり、1 回転ごとに表が 1 行進みます。`], [`So it reads $f(${m}) = ${a} \\times ${m * m} ${b >= 0 ? '+' : '-'} ${Math.abs(b) * m} + ${c} = ${F}$, found with $${2 * m}$ additions.`, `したがって $f(${m}) = ${a} \\times ${m * m} ${b >= 0 ? '+' : '-'} ${Math.abs(b) * m} + ${c} = ${F}$ を示し、$${2 * m}$ 回の足し算で得られます。`]],
          set: a === 1 && b === 1 && c === 41 ? { t: m, poly: 0 } : undefined,
        };
      }
      const a = r.int(1, 6), b = r.int(-6, 9), c = r.int(0, 60);
      return {
        q: [`To tabulate $${quad(a, b, c)}$ from $x = 0$, what must be set on the three columns: $f(0)$, $\\Delta f(0)$, $\\Delta^2 f$?`, `$x = 0$ から $${quad(a, b, c)}$ を作表するには、3 つの列に何を設定しなければなりませんか。$f(0)$、$\\Delta f(0)$、$\\Delta^2 f$ を答えてください。`],
        a: { type: 'tuple', v: [c, a + b, 2 * a], labels: ['$f(0)$', '$\\Delta f(0)$', '$\\Delta^2 f$'] },
        hint: ['$\\Delta f(0) = f(1) - f(0)$.', '$\\Delta f(0) = f(1) - f(0)$ です。'],
        sol: [[`$f(0) = ${c}$ and $f(1) = ${a + b + c}$, so $\\Delta f(0) = ${a + b}$.`, `$f(0) = ${c}$、$f(1) = ${a + b + c}$ なので $\\Delta f(0) = ${a + b}$ です。`], [`$\\Delta^2 f = 2a = ${2 * a}$; with these three numbers set, the crank does the rest.`, `$\\Delta^2 f = 2a = ${2 * a}$ です。この 3 つの数を設定すれば、あとはクランクが行います。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.int(1, 5), b = r.int(-5, 9);
        return {
          q: [`Write the first difference $\\Delta f(x) = f(x + 1) - f(x)$ of $f(x) = ${quad(a, b, 7)}$ as a function of $x$.`, `$f(x) = ${quad(a, b, 7)}$ の 1 階差分 $\\Delta f(x) = f(x + 1) - f(x)$ を、$x$ の関数として書いてください。`],
          a: { type: 'expr', v: `${2 * a}*x+${a + b}`, vars: ['x'], dom: { x: [-3, 5] }, lhs: ['$\\Delta f(x) =$', '$\\Delta f(x) =$'] },
          hint: ['Expand $a(x+1)^2 + b(x+1)$ and subtract.', '$a(x+1)^2 + b(x+1)$ を展開して引きます。'],
          sol: [[`$${a}\\bigl((x+1)^2 - x^2\\bigr) = ${a}(2x + 1)$ and $${b}\\bigl((x+1) - x\\bigr) = ${b}$.`, `$${a}\\bigl((x+1)^2 - x^2\\bigr) = ${a}(2x + 1)$、$${b}\\bigl((x+1) - x\\bigr) = ${b}$ です。`], [`$\\Delta f(x) = ${2 * a}x + ${a + b}$, a straight line, which is why its own difference is the constant $${2 * a}$.`, `$\\Delta f(x) = ${2 * a}x + ${a + b}$ で、直線です。そのためその差分は定数 $${2 * a}$ になります。`]],
        };
      }
      if (form === 1) {
        const a = r.int(1, 4), deg = 3;
        return {
          q: [`An engine is to tabulate the cubic $${a === 1 ? '' : a}x^3 + \\dots$ at unit spacing. How many columns does it need, and what constant does the last one hold? Give (columns, constant).`, `エンジンで 3 次式 $${a === 1 ? '' : a}x^3 + \\dots$ を間隔 1 で作表します。列はいくつ必要で、最後の列はどんな定数を保持しますか。（列の数、定数）を答えてください。`],
          a: { type: 'tuple', v: [deg + 1, 6 * a], labels: [['columns', '列の数'], ['constant', '定数']] },
          hint: ['A cubic needs the value and three differences; $\\Delta^3 x^3 = 3! = 6$.', '3 次式には値と 3 つの差分が必要です。$\\Delta^3 x^3 = 3! = 6$ です。'],
          sol: [['The third difference of a cubic is constant, so the value plus three difference columns is enough: four columns.', '3 次式の 3 階差分は一定なので、値と 3 つの差分の列、つまり 4 列で足ります。'], [`The constant is $3!\\,a = 6 \\times ${a} = ${6 * a}$. Babbage’s eight-column engine handles degree seven.`, `定数は $3!\\,a = 6 \\times ${a} = ${6 * a}$ です。バベッジの 8 列のエンジンは 7 次まで扱えます。`]],
        };
      }
      const m = r.int(15, 60), rows = m + 1;
      return {
        q: [`How many single additions does a three-column engine make to print the rows $x = 0$ to $x = ${m}$ of a quadratic, starting from the row $x = 0$ already set?`, `3 列のエンジンが、すでに設定された $x = 0$ の行から始めて、2 次式の $x = 0$ から $x = ${m}$ までの行を印刷するのに、何回の足し算をしますか。`],
        a: { type: 'int', v: 2 * m },
        hint: ['Each new row costs one turn, and each turn makes two additions.', '新しい行 1 つに 1 回転かかり、1 回転で 2 回の足し算をします。'],
        sol: [[`There are $${rows}$ rows, of which $${m}$ are new.`, `行は $${rows}$ 行で、そのうち新しいのは $${m}$ 行です。`], [`$2 \\times ${m} = ${2 * m}$ additions and not one multiplication, against about $${2 * m}$ multiplications plus additions by direct evaluation of $ax^2 + bx + c$.`, `足し算は $2 \\times ${m} = ${2 * m}$ 回で、掛け算は 1 回もありません。$ax^2 + bx + c$ を直接計算すれば、掛け算と足し算がそれぞれ約 $${2 * m}$ 回必要です。`]],
        set: { t: Math.min(60, m), poly: 0 },
      };
    },
  ];

  /* ---------------- forward-differences ---------------- */
  Q['forward-differences'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const deg = r.int(2, 5), a = r.int(1, 5), h = r.pick([0.1, 0.2, 0.5, 1, 2]), v = fact(deg) * a * h ** deg;
        return {
          q: [`What is the constant $${deg}$-th difference of $${a === 1 ? '' : a}x^{${deg}}$ at spacing $h = ${h}$?`, `間隔 $h = ${h}$ での $${a === 1 ? '' : a}x^{${deg}}$ の一定の $${deg}$ 階差分はいくらですか。`],
          a: { type: 'num', v, rel: 0.001 },
          hint: ['$\\Delta^n(a x^n) = n!\\,a\\,h^n$.', '$\\Delta^n(a x^n) = n!\\,a\\,h^n$ です。'],
          sol: [[`$${deg}! = ${fact(deg)}$ and $h^{${deg}} = ${n(h ** deg, 6)}$.`, `$${deg}! = ${fact(deg)}$、$h^{${deg}} = ${n(h ** deg, 6)}$ です。`], [`$\\Delta^{${deg}} = ${fact(deg)} \\times ${a} \\times ${n(h ** deg, 6)} = ${n(v, 6)}$, the same at every $x$.`, `$\\Delta^{${deg}} = ${fact(deg)} \\times ${a} \\times ${n(h ** deg, 6)} = ${n(v, 6)}$ で、どの $x$ でも同じです。`]],
        };
      }
      const y = [r.int(1, 20)]; const d = r.int(-5, 9), dd = r.int(1, 6); y.push(y[0] + d, y[0] + 2 * d + dd);
      return {
        q: [`Three successive table entries are $${y[0]}$, $${y[1]}$, $${y[2]}$. What is their second difference?`, `表の連続する 3 つの値が $${y[0]}$、$${y[1]}$、$${y[2]}$ です。それらの 2 階差分はいくらですか。`],
        a: { type: 'int', v: dd },
        hint: ['Take differences twice.', '差分を 2 回とります。'],
        sol: [[`First differences: $${y[1]} - ${y[0]} = ${y[1] - y[0]}$ and $${y[2]} - ${y[1]} = ${y[2] - y[1]}$.`, `1 階差分は $${y[1]} - ${y[0]} = ${y[1] - y[0]}$ と $${y[2]} - ${y[1]} = ${y[2] - y[1]}$ です。`], [`Second difference: $${y[2] - y[1]} - (${y[1] - y[0]}) = ${dd}$.`, `2 階差分は $${y[2] - y[1]} - (${y[1] - y[0]}) = ${dd}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const D0 = r.int(-10, 20), D1 = r.int(-6, 9), D2 = r.int(1, 6), m = r.int(3, 12), v = D0 + m * D1 + binom(m, 2) * D2;
        return {
          q: [`At $x_0$ a table has $f = ${D0}$, $\\Delta f = ${D1}$, $\\Delta^2 f = ${D2}$ and all higher differences zero. Use Newton’s forward formula to find $f(x_0 + ${m}h)$.`, `$x_0$ で表の値が $f = ${D0}$、$\\Delta f = ${D1}$、$\\Delta^2 f = ${D2}$ で、それより高い差分はすべてゼロです。ニュートンの前進公式を使って $f(x_0 + ${m}h)$ を求めてください。`],
          a: { type: 'int', v },
          hint: ['$f(x_0 + mh) = f + m\\,\\Delta f + \\binom{m}{2}\\Delta^2 f$.', '$f(x_0 + mh) = f + m\\,\\Delta f + \\binom{m}{2}\\Delta^2 f$ です。'],
          sol: [[`$\\binom{${m}}{2} = ${binom(m, 2)}$.`, `$\\binom{${m}}{2} = ${binom(m, 2)}$ です。`], [`$${D0} + ${m} \\times (${D1}) + ${binom(m, 2)} \\times ${D2} = ${v}$, the number the engine would show after ${m} turns.`, `$${D0} + ${m} \\times (${D1}) + ${binom(m, 2)} \\times ${D2} = ${v}$ で、エンジンが ${m} 回転の後に示す数です。`]],
        };
      }
      const deg = r.int(2, 7);
      return {
        q: [`How many difference columns, not counting the value column, does an engine need to tabulate a polynomial of degree $${deg}$ exactly?`, `$${deg}$ 次の多項式を正確に作表するには、値の列を除いて、差分の列がいくつ必要ですか。`],
        a: { type: 'int', v: deg },
        hint: ['The last column must be the one that is constant.', '最後の列は一定になる列でなければなりません。'],
        sol: [[`The $${deg}$-th difference of a degree-$${deg}$ polynomial is constant, and all higher ones vanish.`, `$${deg}$ 次の多項式の $${deg}$ 階差分は一定で、それより高い差分はすべて消えます。`], [`So $${deg}$ difference columns plus the value: $${deg + 1}$ columns in all.${deg === 7 ? ' That is exactly Difference Engine No. 2.' : ''}`, `したがって差分の列が $${deg}$ 本と値の列で、全部で $${deg + 1}$ 列です。${deg === 7 ? 'これはちょうど階差機関 2 号です。' : ''}`]],
        set: { k: Math.min(5, deg), fn: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const x0 = r.pick([0.5, 1, 1.2]), h = r.pick([0.02, 0.05, 0.1]), m = r.pick([10, 20, 30]), d4 = h ** 4 * Math.sin(x0), e = binom(m, 4) * d4;
        return {
          q: [`An engine keeps columns up to $\\Delta^3$ while tabulating $\\sin x$ from $x_0 = ${x0}$ at $h = ${h}$. Estimate the size of its error after $${m}$ steps from the first neglected term, using $\\Delta^4 f \\approx h^4 \\sin x_0$. Three significant figures.`, `エンジンが $\\Delta^3$ までの列を保持して、$x_0 = ${x0}$ から $h = ${h}$ で $\\sin x$ を作表します。$\\Delta^4 f \\approx h^4 \\sin x_0$ を使い、最初に捨てた項から、$${m}$ ステップ後の誤差の大きさを見積もってください。有効数字 3 桁で答えてください。`],
          a: { type: 'num', v: e, rel: 0.01 },
          hint: ['The error is about $\\binom{m}{4}\\,\\Delta^4 f$; the fourth derivative of $\\sin$ is $\\sin$.', '誤差はおよそ $\\binom{m}{4}\\,\\Delta^4 f$ です。$\\sin$ の 4 階導関数は $\\sin$ です。'],
          sol: [[`$\\Delta^4 f \\approx ${h}^4 \\times \\sin ${x0} = ${sig(d4, 4)}$ and $\\binom{${m}}{4} = ${binom(m, 4)}$.`, `$\\Delta^4 f \\approx ${h}^4 \\times \\sin ${x0} = ${sig(d4, 4)}$、$\\binom{${m}}{4} = ${binom(m, 4)}$ です。`], [`Error $\\approx ${sig(e, 3)}$; halving the run would cut it by about 16.`, `誤差は約 $${sig(e, 3)}$ です。実行を半分にすれば約 16 分の 1 になります。`]],
          set: { fn: 1, k: 3, h, steps: m },
        };
      }
      if (form === 1) return {
        q: ['Write the first difference $\\Delta f = f(x + h) - f(x)$ of $f(x) = x^2$ in terms of $x$ and $h$.', '$f(x) = x^2$ の 1 階差分 $\\Delta f = f(x + h) - f(x)$ を、$x$ と $h$ で書いてください。'],
        a: { type: 'expr', v: '2*h*x+h^2', vars: ['x', 'h'], dom: { x: [-2, 3], h: [0.1, 1.5] }, lhs: ['$\\Delta f =$', '$\\Delta f =$'] },
        hint: ['Expand $(x + h)^2$.', '$(x + h)^2$ を展開します。'],
        sol: [['$(x + h)^2 - x^2 = 2hx + h^2$.', '$(x + h)^2 - x^2 = 2hx + h^2$ です。'], ['Linear in $x$, so the next difference is the constant $2h^2$: the degree drops by one with each difference.', '$x$ について 1 次なので、次の差分は定数 $2h^2$ です。差分をとるたびに次数が 1 下がります。']],
      };
      const k = r.int(1, 5), f = r.pick([2, 3, 4]), ratio = f ** (k + 1);
      return {
        q: [`An engine keeps columns up to $\\Delta^{${k}}$ on a function that is not a polynomial. If the run is made $${f}$ times longer, by roughly what factor does the error grow?`, `エンジンが多項式でない関数について $\\Delta^{${k}}$ までの列を保持しています。実行を $${f}$ 倍長くすると、誤差はおよそ何倍になりますか。`],
        a: { type: 'num', v: ratio, rel: 0.01 },
        hint: ['The error is about $\\binom{m}{k+1}\\Delta^{k+1}f$, and $\\binom{m}{k+1}$ grows like $m^{k+1}$.', '誤差はおよそ $\\binom{m}{k+1}\\Delta^{k+1}f$ で、$\\binom{m}{k+1}$ は $m^{k+1}$ のように増えます。'],
        sol: [[`For long runs the error scales as $m^{${k + 1}}$.`, `長い実行では、誤差は $m^{${k + 1}}$ に比例します。`], [`$${f}^{${k + 1}} = ${ratio}$: keeping more columns makes the engine more accurate but also makes long runs more dangerous, which is why Babbage restarted from fresh differences.`, `$${f}^{${k + 1}} = ${ratio}$ です。列を増やすとエンジンは正確になりますが、長い実行はより危険になります。バベッジが新しい差分で始め直したのはそのためです。`]],
        set: { fn: 1, k },
      };
    },
  ];

  /* ---------------- anticipating-carriage ---------------- */
  const carry = (A, B) => { const N = A.length, cin = [0], tau = [0]; for (let i = 0; i < N - 1; i++) { const s = A[i] + B[i] + cin[i]; cin.push(s >= 10 ? 1 : 0); tau.push(s >= 10 ? (A[i] + B[i] >= 10 ? 1 : tau[i] + 1) : 0); } return { cin, tau, steps: Math.max(0, ...tau) }; };
  const show = (D) => D.slice().reverse().join('');
  Q['anticipating-carriage'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.int(4, 31);
        return {
          q: [`With successive carriage, how many carry steps does adding 1 to a row of $${N}$ nines take?`, `逐次繰り上げで、$${N}$ 個の 9 の並びに 1 を足すのに、繰り上げのステップは何回かかりますか。`],
          a: { type: 'int', v: N - 1 },
          hint: ['The units place overflows at once; every other place overflows only when its carry arrives.', '一の位はすぐにあふれ、ほかの位は繰り上がりが届いたときに初めてあふれます。'],
          sol: [[`The carry into the tens place is made at step 1, into the hundreds at step 2, and so on up the column.`, `十の位への繰り上がりはステップ 1 で、百の位へはステップ 2 で、と列を上がっていきます。`], [`The top place receives its carry at step $${N - 1}$; anticipating carriage does all of them in one.`, `いちばん上の位はステップ $${N - 1}$ で繰り上がりを受け取ります。先回り繰り上げはそれらすべてを 1 ステップで行います。`]],
          set: { N, mode: 0 },
        };
      }
      const N = 4, A = Array.from({ length: N }, () => r.int(0, 9)), B = Array.from({ length: N }, () => r.int(0, 9)), C = carry(A, B), k = C.cin.reduce((s, c) => s + c, 0);
      return {
        q: [`Adding $${show(A)} + ${show(B)}$, how many places receive a carry?`, `$${show(A)} + ${show(B)}$ を計算するとき、繰り上がりを受け取る位はいくつありますか。`],
        a: { type: 'int', v: k },
        hint: ['Go from the units up, keeping track of the carry.', '一の位から上へ、繰り上がりを追いながら進みます。'],
        sol: [[`Carries arrive at the places ${C.cin.map((c, i) => (c ? ['units', 'tens', 'hundreds', 'thousands'][i] : null)).filter(Boolean).join(', ') || 'none'}.`, `繰り上がりが届く位は${C.cin.map((c, i) => (c ? ['一の位', '十の位', '百の位', '千の位'][i] : null)).filter(Boolean).join('、') || 'ありません'}です。`], [`That is $${k}$ place${k === 1 ? '' : 's'}; the sum is $${show(A.map((a, i) => (a + B[i] + C.cin[i]) % 10))}$${C.cin.length && A[N - 1] + B[N - 1] + C.cin[N - 1] >= 10 ? ' with a carry out of the column' : ''}.`, `$${k}$ か所です。和の下 4 桁は $${show(A.map((a, i) => (a + B[i] + C.cin[i]) % 10))}$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const L9 = r.int(2, 8), N = L9 + 4, A = [], B = [];
        for (let i = 0; i < N; i++) { if (i === 0) { A.push(r.int(5, 9)); B.push(r.int(5, 9)); } else if (i <= L9) { const a = r.int(0, 9); A.push(a); B.push(9 - a); } else { A.push(r.int(0, 4)); B.push(r.int(0, 4)); } }
        const C = carry(A, B);
        return {
          q: [`With successive carriage (all standing warnings carried at once, a 9 that receives a carry overflowing at the next step), how many steps does $${show(A)} + ${show(B)}$ take?`, `逐次繰り上げ（立っている警告はすべて同時に繰り上げ、繰り上がりを受け取った 9 は次のステップであふれる）では、$${show(A)} + ${show(B)}$ に何ステップかかりますか。`],
          a: { type: 'int', v: C.steps },
          hint: ['Find where a carry is generated, then count the places summing to 9 above it.', '繰り上がりが生まれる所を見つけ、その上で和が 9 になる位を数えます。'],
          sol: [[`The units sum to $${A[0] + B[0]}$, so a carry is generated there; the next $${L9}$ places each sum to 9.`, `一の位の和は $${A[0] + B[0]}$ なので、そこで繰り上がりが生まれます。その上の $${L9}$ 個の位はどれも和が 9 です。`], [`The carry passes through them one per step: $1 + ${L9} = ${C.steps}$ steps, against 1 with anticipating carriage.`, `繰り上がりは 1 ステップに 1 桁ずつそこを通り抜けるので、$1 + ${L9} = ${C.steps}$ ステップです。先回り繰り上げなら 1 ステップです。`]],
        };
      }
      const k = r.int(2, 6), p = 0.1 ** k;
      return {
        q: [`For random digits, two digits sum to exactly 9 one time in ten. What is the probability that a carry, once started, passes through the next $${k}$ places in a row?`, `でたらめな数字では、2 つの数字の和がちょうど 9 になるのは 10 回に 1 回です。いったん生まれた繰り上がりが、続く $${k}$ 個の位を続けて通り抜ける確率はいくらですか。`],
        a: { type: 'num', v: p, rel: 0.001, show: `10^{-${k}}` },
        hint: ['Each place must sum to 9, independently.', 'それぞれの位で、独立に和が 9 にならなければなりません。'],
        sol: [[`$0.1^{${k}} = 10^{-${k}}$.`, `$0.1^{${k}} = 10^{-${k}}$ です。`], ['Long carry chains are rare, which is why random additions finish in a step or two; but a machine must be built for the rare worst case.', '長い繰り上がりの連鎖はまれなので、でたらめな数の足し算は 1、2 ステップで終わります。しかし機械はまれな最悪の場合に備えて作らなければなりません。']],
        set: { mode: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const A = Array.from({ length: 5 }, () => r.int(0, 9)), B = A.map((a, i) => (i === 1 || i === 2 ? 9 - a : r.int(0, 9))), C = carry(A, B), i = 3;
        return {
          q: [`Using $c_{i+1} = g_i \\lor (p_i \\land c_i)$, with $g_i$ meaning $a_i + b_i \\ge 10$ and $p_i$ meaning $a_i + b_i = 9$, does place 3 (the thousands, counting the units as place 0) receive a carry when adding $${show(A)} + ${show(B)}$? Answer 1 for yes, 0 for no.`, `$c_{i+1} = g_i \\lor (p_i \\land c_i)$ を使います。$g_i$ は $a_i + b_i \\ge 10$、$p_i$ は $a_i + b_i = 9$ を表します。$${show(A)} + ${show(B)}$ を計算するとき、位 3（一の位を位 0 として千の位）は繰り上がりを受け取りますか。はいなら 1、いいえなら 0 と答えてください。`],
          a: { type: 'int', v: C.cin[i] },
          hint: ['Places 1 and 2 both sum to 9, so they pass on whatever arrives from place 0.', '位 1 と位 2 はどちらも和が 9 なので、位 0 から届いたものをそのまま先へ送ります。'],
          sol: [[`Place 0: $${A[0]} + ${B[0]} = ${A[0] + B[0]}$, so $g_0 = ${A[0] + B[0] >= 10 ? 1 : 0}$ and $c_1 = ${C.cin[1]}$.`, `位 0：$${A[0]} + ${B[0]} = ${A[0] + B[0]}$ なので $g_0 = ${A[0] + B[0] >= 10 ? 1 : 0}$、$c_1 = ${C.cin[1]}$ です。`], [`Places 1 and 2 propagate: $c_3 = c_1 = ${C.cin[3]}$. A look-ahead circuit computes this from the digits alone, without waiting for $c_2$.`, `位 1 と位 2 は伝えるだけなので $c_3 = c_1 = ${C.cin[3]}$ です。桁上げ先見回路は、$c_2$ を待たずに、数字だけからこれを計算します。`]],
        };
      }
      if (form === 1) {
        const N = r.int(8, 31), cyc = r.pick([1, 2]);
        return {
          q: [`A machine must allow for the worst case in every addition. With ${cyc === 1 ? 'one carry step' : 'two carry steps'} taking as long as the rest of the addition, how many times faster is an $${N}$-digit addition with anticipating carriage than with successive carriage, in the worst case? (Count the time as ${cyc} plus the carry steps.)`, `機械はどの足し算でも最悪の場合に備えなければなりません。足し算の残りの部分にかかる時間を${cyc === 1 ? '繰り上げ 1 ステップ分' : '繰り上げ 2 ステップ分'}とすると、最悪の場合、$${N}$ 桁の足し算は先回り繰り上げで逐次繰り上げの何倍速くなりますか。（時間を ${cyc} に繰り上げのステップ数を足したものとして数えます。）`],
          a: { type: 'num', v: (cyc + N - 1) / (cyc + 1), rel: 0.005 },
          hint: ['Worst case: $N - 1$ successive steps against 1 anticipating step.', '最悪の場合、逐次は $N - 1$ ステップ、先回りは 1 ステップです。'],
          sol: [[`Successive: $${cyc} + ${N - 1} = ${cyc + N - 1}$ units; anticipating: $${cyc} + 1 = ${cyc + 1}$.`, `逐次は $${cyc} + ${N - 1} = ${cyc + N - 1}$ 単位、先回りは $${cyc} + 1 = ${cyc + 1}$ 単位です。`], [`Ratio $${n((cyc + N - 1) / (cyc + 1), 3)}$: the wider the column, the more the look-ahead pays.`, `比は $${n((cyc + N - 1) / (cyc + 1), 3)}$ です。列が広いほど、先回りの効果は大きくなります。`]],
          set: { N, mode: 0 },
        };
      }
      const opts = [
        ['It finds every run of nines before any carry is made, so all carries can be made at once.', '繰り上げを行う前に 9 の並びをすべて見つけるので、すべての繰り上がりを同時に行える。'],
        ['It skips carries that are too small to matter.', '小さすぎて影響のない繰り上がりを省く。'],
        ['It turns the wheels faster, so each carry takes less time.', '車をより速く回すので、各繰り上がりにかかる時間が短い。'],
        ['It works only for random numbers, where long carry chains are rare.', '長い繰り上がりの連鎖がまれな、でたらめな数でだけはたらく。'],
      ];
      return {
        q: ['Why does anticipating carriage take one step even for $999\\ldots9 + 1$?', '$999\\ldots9 + 1$ に対しても、先回り繰り上げが 1 ステップですむのはなぜですか。'],
        a: { type: 'choice', opts, v: 0 },
        hint: ['Which places will receive a carry is already decided by the digits before any carry happens.', 'どの位が繰り上がりを受け取るかは、繰り上がりが起こる前に、数字によってすでに決まっています。'],
        sol: [['A place receives a carry if some place below it generates one and every place in between sums to 9; all of that can be read off the digits at once.', 'ある位が繰り上がりを受け取るのは、その下のどこかの位で繰り上がりが生まれ、その間のすべての位の和が 9 のときです。これはすべて、数字から一度に読み取れます。'], ['So the mechanism sets every carry together, exactly as a carry look-ahead adder in a processor does.', 'そのため、仕組みはすべての繰り上がりを同時に設定します。プロセッサの桁上げ先見加算器とまったく同じです。']],
        set: { mode: 0 },
      };
    },
  ];
})();
