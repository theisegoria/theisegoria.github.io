'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const DEG = Math.PI / 180, gcd = (a, b) => (b ? gcd(b, a % b) : a), mod = (x, m) => ((x % m) + m) % m;
  const primes = (x) => { const f = []; for (let d = 2; d * d <= x; d++) while (x % d === 0) { f.push(d); x /= d; } if (x > 1) f.push(x); return f; };

  /* ---------------- ak-gears ---------------- */
  Q['ak-gears'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N2 = r.pick([15, 20, 24, 30, 32, 48]), k = r.pick([2, 3, 4, 5]), t = r.int(2, 9), N1 = N2 * k;
        return {
          q: [`A wheel of $${N1}$ teeth meshes with one of $${N2}$ teeth and turns $${t}$ times. How many turns does the smaller wheel make?`, `歯数 $${N1}$ の歯車が歯数 $${N2}$ の歯車とかみ合い、$${t}$ 回転します。小さい方の歯車は何回転しますか。`],
          a: { type: 'int', v: k * t },
          hint: ['The same number of teeth passes the meeting point on both wheels.', 'かみ合う点を通る歯の数は、どちらの歯車でも同じです。'],
          sol: [[`$${t} \\times ${N1} = ${t * N1}$ teeth go by.`, `$${t} \\times ${N1} = ${t * N1}$ 枚の歯が通ります。`], [`The small wheel makes $${t * N1} / ${N2} = ${k * t}$ turns, in the opposite direction.`, `小さい歯車は $${t * N1} / ${N2} = ${k * t}$ 回転し、向きは逆です。`]],
        };
      }
      if (form === 1) {
        const c = r.int(2, 40), d = (c * 48 * 365.2422) / 223;
        return {
          q: [`The crank’s crown gear has 48 teeth and the main wheel 223, and one turn of the main wheel is a year of 365.24 days. How many days pass in $${c}$ turns of the crank? Give the nearest day.`, `クランクの冠歯車は歯数 48、主歯車は歯数 223 で、主歯車の 1 回転が 365.24 日の 1 年です。クランクを $${c}$ 回まわすと何日過ぎますか。整数で答えてください。`],
          a: { type: 'num', v: d, tol: 1 },
          hint: ['One turn of the crank is $48/223$ of a year.', 'クランク 1 回転は $48/223$ 年です。'],
          sol: [[`$${c} \\times 48 / 223 = ${sig((c * 48) / 223, 4)}$ years.`, `$${c} \\times 48 / 223 = ${sig((c * 48) / 223, 4)}$ 年です。`], [`Times $365.24$: about $${Math.round(d)}$ days, or $${n(d / 29.53, 1)}$ months.`, `$365.24$ を掛けて約 $${Math.round(d)}$ 日、つまり $${n(d / 29.53, 1)}$ か月です。`]],
          set: { n: c },
        };
      }
      const k = r.int(2, 6);
      return {
        q: [`In 19 years the Moon’s pointer goes round 254 times and the Sun’s 19 times. How many times does the Moon overtake the Sun in $${19 * k}$ years?`, `19 年で月の針は 254 周、太陽の針は 19 周します。$${19 * k}$ 年では、月は太陽を何回追い越しますか。`],
        a: { type: 'int', v: 235 * k },
        hint: ['Each overtaking is one extra lap.', '追い越すたびに 1 周ぶん多く進みます。'],
        sol: [['In 19 years the Moon gains $254 - 19 = 235$ laps.', '19 年で月は $254 - 19 = 235$ 周ぶん先に進みます。'], [`In $${k}$ such periods: $${k} \\times 235 = ${235 * k}$ months.`, `その $${k}$ 倍で $${k} \\times 235 = ${235 * k}$ か月です。`]],
        set: { train: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const a = r.pick([64, 96, 60, 48]), b = r.pick([38, 24, 32, 30]), c = r.pick([48, 53, 127, 60]), d = r.pick([24, 15, 32, 20]), v = (a * c) / (b * d), g = gcd(a * c, b * d);
        return {
          q: [`A wheel of $${a}$ teeth drives one of $${b}$; on the same arbor a wheel of $${c}$ drives one of $${d}$. How many turns does the last wheel make for one turn of the first? A fraction is fine.`, `歯数 $${a}$ の歯車が歯数 $${b}$ の歯車を動かし、それと同じ軸の歯数 $${c}$ の歯車が歯数 $${d}$ の歯車を動かします。最初の歯車が 1 回転すると、最後の歯車は何回転しますか。分数で答えてもかまいません。`],
          a: { type: 'num', v, rel: 0.002, show: `\\frac{${(a * c) / g}}{${(b * d) / g}}` },
          hint: ['Multiply the two ratios, driver over driven.', '駆動側の歯数を被動側の歯数で割った比を、2 つ掛けます。'],
          sol: [[`$\\frac{${a}}{${b}} \\times \\frac{${c}}{${d}} = \\frac{${a * c}}{${b * d}}$.`, `$\\frac{${a}}{${b}} \\times \\frac{${c}}{${d}} = \\frac{${a * c}}{${b * d}}$ です。`], [`That is $${sig(v, 4)}$ turns. With two meshes the last wheel turns the same way as the first.`, `$${sig(v, 4)}$ 回転です。かみ合いが 2 つなので、最後の歯車は最初と同じ向きに回ります。`]],
        };
      }
      if (form === 1) {
        const c = r.int(3, 30), v = (c * 48 * 254) / (223 * 19);
        return {
          q: [`How many times does the Moon’s pointer go round the zodiac in $${c}$ turns of the crank? The crank moves the year wheel by $48/223$ of a turn, and the Moon’s train multiplies by $254/19$. Give two decimals.`, `クランクを $${c}$ 回まわすと、月の針は黄道を何周しますか。クランク 1 回転で年の歯車は $48/223$ 回転し、月の歯車列はそれを $254/19$ 倍にします。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.02 },
          hint: ['Multiply the three numbers.', '3 つの数を掛けます。'],
          sol: [[`The year wheel turns $${c} \\times 48/223 = ${sig((c * 48) / 223, 4)}$ times.`, `年の歯車は $${c} \\times 48/223 = ${sig((c * 48) / 223, 4)}$ 回転します。`], [`Times $254/19 = 13.368$: $${n(v, 2)}$ turns, about $2.88$ for each turn of the crank.`, `$254/19 = 13.368$ を掛けて $${n(v, 2)}$ 周です。クランク 1 回転あたり約 $2.88$ 周です。`]],
          set: { n: c, train: 0 },
        };
      }
      const y = r.int(1, 18), v = mod((y * 235) / 19, 1) * 29.5306;
      return {
        q: [`On some date the Moon is new. How old is the Moon, in days, on the same date $${y}$ year${y === 1 ? '' : 's'} later? Use 235 months in 19 years and a month of 29.53 days. Give one decimal.`, `ある日付に新月だったとします。$${y}$ 年後の同じ日付の月齢は何日ですか。19 年を 235 か月、1 か月を 29.53 日とし、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.15 },
        hint: ['Only the part of a month left over matters.', '1 か月に満たない端数だけが問題になります。'],
        sol: [[`$${y} \\times 235/19 = ${n((y * 235) / 19, 3)}$ months, a remainder of $${n(mod((y * 235) / 19, 1), 3)}$.`, `$${y} \\times 235/19 = ${n((y * 235) / 19, 3)}$ か月で、端数は $${n(mod((y * 235) / 19, 1), 3)}$ です。`], [`Times $29.53$: $${n(v, 1)}$ days. Only after 19 years is the remainder zero.`, `$29.53$ を掛けて $${n(v, 1)}$ 日です。端数がゼロになるのは 19 年後だけです。`]],
        set: { train: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const [p, q, en, ja] = r.pick([[235, 19, '235 months in 19 years', '19 年に 235 か月'], [254, 19, '254 circuits of the Moon in 19 years', '19 年に月が 254 周'], [223, 18, '223 months in about 18 years', '約 18 年に 223 か月'], [289, 462, '289 synodic cycles of Venus in 462 years', '462 年に金星の会合周期が 289 回'], [427, 442, '427 synodic cycles of Saturn in 442 years', '442 年に土星の会合周期が 427 回']]), f = primes(p), big = Math.max(...f);
        return {
          q: [`A train of gears is to show ${en}, exactly. What is the largest prime that must divide some tooth count because of the number $${p}$?`, `歯車列で「${ja}」を正確に表します。$${p}$ という数のために、どれかの歯数の約数でなければならない最大の素数は何ですか。`],
          a: { type: 'int', v: big },
          hint: [`Factor $${p}$.`, `$${p}$ を素因数分解します。`],
          sol: [[`$${p} = ${f.join(' \\times ')}$${f.length === 1 ? ', a prime' : ''}.`, `$${p} = ${f.join(' \\times ')}$ ${f.length === 1 ? 'で、素数です' : 'です'}。`], [`A product of tooth counts has the factor $${big}$ only if one of them has it. ${big > 100 ? 'So a wheel that large is unavoidable.' : 'Small prime factors like these keep the wheels small.'}`, `歯数の積が $${big}$ を約数にもつのは、どれかの歯数がそれをもつときだけです。${big > 100 ? 'したがって、これほど大きな歯車が避けられません。' : 'このように小さな素因数なら、歯車を小さくできます。'}`]],
          set: p === 223 ? { train: 2 } : p === 254 ? { train: 0 } : undefined,
        };
      }
      if (form === 1) {
        if (r.chance(0.5)) return {
          q: ['The Moon’s train is $\\frac{64}{38}\\cdot\\frac{48}{24}\\cdot\\frac{N}{32}$ and must give $254/19$ turns a year. Find $N$.', '月の歯車列は $\\frac{64}{38}\\cdot\\frac{48}{24}\\cdot\\frac{N}{32}$ で、1 年に $254/19$ 回転しなければなりません。$N$ を求めてください。'],
          a: { type: 'int', v: 127 }, hint: ['Cancel the common factors first.', '先に約分します。'],
          sol: [['$\\frac{64}{38}\\cdot 2\\cdot\\frac{N}{32} = \\frac{4N}{38} = \\frac{2N}{19}$.', '$\\frac{64}{38}\\cdot 2\\cdot\\frac{N}{32} = \\frac{4N}{38} = \\frac{2N}{19}$ です。'], ['Setting this equal to $254/19$ gives $N = 127$. The wheel survives.', 'これを $254/19$ とおくと $N = 127$ です。この歯車は現存しています。']], set: { train: 0 },
        };
        return {
          q: [`The calendar train is $\\frac{64}{38}\\cdot\\frac{53}{96}\\cdot\\frac{15}{N}$ and must give $5/19$ of a turn a year. The last wheel is lost. How many teeth did it have?`, `暦の歯車列は $\\frac{64}{38}\\cdot\\frac{53}{96}\\cdot\\frac{15}{N}$ で、1 年に $5/19$ 回転しなければなりません。最後の歯車は失われています。その歯数はいくつでしたか。`],
          a: { type: 'int', v: 53 }, hint: ['The odd factor 53 above has to disappear.', '分子の 53 という因数が消えなければなりません。'],
          sol: [['$\\frac{64}{38}\\cdot\\frac{53}{96} = \\frac{53}{57}$.', '$\\frac{64}{38}\\cdot\\frac{53}{96} = \\frac{53}{57}$ です。'], [`$\\frac{53}{57}\\cdot\\frac{15}{N} = \\frac{5}{19}$ gives $N = 53$: the lost wheel cancels the awkward factor of 53.`, '$\\frac{53}{57}\\cdot\\frac{15}{N} = \\frac{5}{19}$ から $N = 53$ です。失われた歯車は、余分な因数 53 を打ち消していました。']], set: { train: 1 },
        };
      }
      if (form === 2) {
        const yl = 365.2422, k = r.int(1, 5), err = k * Math.abs(235 * 29.530589 - 19 * yl) * 24;
        return {
          q: [`The machine takes 235 months to be exactly 19 years. With a month of 29.530589 days and a year of 365.2422 days, by how many hours do the two differ after $${19 * k}$ years? Give one decimal.`, `機械は 235 か月をちょうど 19 年とみなします。1 か月を 29.530589 日、1 年を 365.2422 日とすると、$${19 * k}$ 年後に両者は何時間ずれますか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v: err, tol: 0.15 },
          hint: ['Work out both lengths in days and subtract.', '両方を日数で計算して引きます。'],
          sol: [[`$235 \\times 29.530589 = 6939.6884$ and $19 \\times 365.2422 = 6939.6018$ days, a difference of $0.0866$ day.`, `$235 \\times 29.530589 = 6939.6884$ 日、$19 \\times 365.2422 = 6939.6018$ 日で、差は $0.0866$ 日です。`], [`In $${k}$ cycle${k === 1 ? '' : 's'}: $${k} \\times 0.0866 \\times 24 = ${n(err, 1)}$ hours.`, `$${k}$ 周期では $${k} \\times 0.0866 \\times 24 = ${n(err, 1)}$ 時間です。`]],
          set: { train: 1, n: Math.min(90, Math.round((19 * 223) / 48 * 200) / 200) },
        };
      }
      return {
        q: ['Write the number of times a year that the Moon’s pointer passes the Sun’s, if the Moon’s makes $a$ turns in $b$ years and the Sun’s makes one a year.', '月の針が $b$ 年に $a$ 回転し、太陽の針が 1 年に 1 回転するとき、月の針が太陽の針を 1 年に追い越す回数を式で書いてください。'],
        a: { type: 'expr', v: '(a-b)/b', vars: ['a', 'b'], dom: { a: [5, 20], b: [1, 4] } },
        hint: ['Count laps gained in $b$ years.', '$b$ 年の間に何周ぶん先に進むかを数えます。'],
        sol: [['In $b$ years the Moon makes $a$ laps and the Sun $b$, so it gains $a - b$.', '$b$ 年で月は $a$ 周、太陽は $b$ 周するので、$a - b$ 周ぶん先に進みます。'], ['Per year that is $(a - b)/b$. With $a = 254$ and $b = 19$ it is $235/19 = 12.368$ months a year.', '1 年では $(a - b)/b$ です。$a = 254$、$b = 19$ なら $235/19 = 12.368$ か月です。']],
      };
    },
  ];

  /* ---------------- ak-pin-slot ---------------- */
  Q['ak-pin-slot'] = [
    (r) => {
      const d = r.pick([0.5, 0.6, 0.8, 1, 1.1, 1.2, 1.4]), near = r.chance(0.5), form = r.int(0, 1), rp = 9.6, q = near ? rp - d : rp + d;
      if (form === 0) return {
        q: [`The pin is $9.6$ mm from the lower center, and the upper center is $${d}$ mm away from it. How far, in mm, is the pin from the upper center when it is ${near ? 'closest' : 'farthest'}?`, `ピンは下の中心から $9.6$ mm にあり、上の中心は下の中心から $${d}$ mm 離れています。ピンが上の中心に最も${near ? '近い' : '遠い'}とき、その距離は何 mm ですか。`],
        a: { type: 'num', v: q, tol: 0.02 }, hint: ['At that moment the two centers and the pin are in line.', 'そのとき、2 つの中心とピンは一直線に並びます。'],
        sol: [[`In line, the distances simply ${near ? 'subtract' : 'add'}: $9.6 ${near ? '-' : '+'} ${d} = ${n(q, 2)}$ mm.`, `一直線なので、距離を${near ? '引く' : '足す'}だけです。$9.6 ${near ? '-' : '+'} ${d} = ${n(q, 2)}$ mm です。`], [near ? 'This is where the Moon’s pointer runs fastest.' : 'This is where the Moon’s pointer runs slowest.', near ? 'ここで月の針は最も速く動きます。' : 'ここで月の針は最も遅く動きます。']],
        set: { off: d, day: near ? 0 : 13.8 },
      };
      return {
        q: [`The pin moves at a steady speed. When it is $${n(q, 2)}$ mm from the upper center and moving straight across the line to it, how many times faster does the upper wheel turn than the lower one? The pin is $9.6$ mm from the lower center. Give three significant figures.`, `ピンは一定の速さで動きます。上の中心から $${n(q, 2)}$ mm にあり、中心へ向かう線に直角に動いているとき、上の歯車は下の歯車の何倍の速さで回りますか。ピンは下の中心から $9.6$ mm です。有効数字 3 桁で答えてください。`],
        a: { type: 'num', v: rp / q, rel: 0.006 }, hint: ['Angular speed is speed divided by distance.', '角速度は速さを距離で割ったものです。'],
        sol: [['The pin has the same speed seen from both centers.', 'ピンの速さは、どちらの中心から見ても同じです。'], [`The ratio of the turning rates is $9.6 / ${n(q, 2)} = ${sig(rp / q, 3)}$.`, `回転の速さの比は $9.6 / ${n(q, 2)} = ${sig(rp / q, 3)}$ です。`]],
        set: { off: d, day: near ? 0 : 13.8 },
      };
    },
    (r) => {
      const form = r.int(0, 1), d = r.pick([0.4, 0.6, 0.8, 1, 1.1, 1.3, 1.5]);
      if (form === 0) {
        const v = Math.asin(d / 9.6) / DEG;
        return {
          q: [`With the pin at $r = 9.6$ mm and the centers $d = ${d}$ mm apart, what is the largest lead of the upper wheel, in degrees? Give two decimals.`, `ピンが $r = 9.6$ mm、中心間が $d = ${d}$ mm のとき、上の歯車の最大の進みは何度ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.03 }, hint: ['The lead is largest when the line from the upper center to the pin is at a right angle to the line of centers.', '進みが最大になるのは、上の中心からピンへの線が中心を結ぶ線に直角のときです。'],
          sol: [['Then $r$ is the hypotenuse of a right triangle whose short side is $d$.', 'このとき $r$ は、短い辺が $d$ の直角三角形の斜辺です。'], [`$\\arcsin(${d}/9.6) = ${n(v, 2)}^\\circ$. The Moon on its ellipse reaches $6.29^\\circ$.`, `$\\arcsin(${d}/9.6) = ${n(v, 2)}^\\circ$ です。楕円上の月では $6.29^\\circ$ です。`]],
          set: { off: d, day: 6.5 },
        };
      }
      const mean = 13.176, near = r.chance(0.5), v = 0.111 + (mean - 0.111) * (9.6 / (near ? 9.6 - d : 9.6 + d));
      return {
        q: [`The pair rides on a wheel that turns $0.111^\\circ$ a day, and relative to it the lower wheel turns $13.065^\\circ$ a day. With $r = 9.6$ mm and $d = ${d}$ mm, how many degrees a day does the Moon’s pointer move when it is ${near ? 'fastest' : 'slowest'}? Give two decimals.`, `この組は 1 日に $0.111^\\circ$ 回る歯車に乗っていて、それに対して下の歯車は 1 日 $13.065^\\circ$ 回ります。$r = 9.6$ mm、$d = ${d}$ mm のとき、月の針が最も${near ? '速い' : '遅い'}ときの速さは 1 日何度ですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.03 }, hint: [`Multiply the relative turn by $r/(r ${near ? '-' : '+'} d)$, then add the carrier.`, `相対的な回転に $r/(r ${near ? '-' : '+'} d)$ を掛け、土台の回転を足します。`],
        sol: [[`$9.6 / ${n(near ? 9.6 - d : 9.6 + d, 1)} = ${sig(9.6 / (near ? 9.6 - d : 9.6 + d), 4)}$.`, `$9.6 / ${n(near ? 9.6 - d : 9.6 + d, 1)} = ${sig(9.6 / (near ? 9.6 - d : 9.6 + d), 4)}$ です。`], [`$13.065 \\times ${sig(9.6 / (near ? 9.6 - d : 9.6 + d), 4)} + 0.111 = ${n(v, 2)}^\\circ$ a day.`, `$13.065 \\times ${sig(9.6 / (near ? 9.6 - d : 9.6 + d), 4)} + 0.111 = ${n(v, 2)}^\\circ$ です。`]],
        set: { off: d, day: near ? 0 : 13.8 },
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const L = r.pick([3, 4, 5, 6, 6.29, 7, 8]), rp = r.pick([8, 9, 9.6, 10, 12]), v = rp * Math.sin(L * DEG);
        return {
          q: [`You want a largest lead of $${L}^\\circ$ with the pin $${rp}$ mm from its center. How far apart, in mm, must the two centers be? Give two decimals.`, `ピンが中心から $${rp}$ mm にあるとき、最大の進みを $${L}^\\circ$ にするには、2 つの中心を何 mm 離せばよいですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.015 }, hint: ['$\\sin(\\text{lead}) = d/r$ at the largest.', '最大のとき $\\sin(\\text{進み}) = d/r$ です。'],
          sol: [[`$d = r \\sin ${L}^\\circ = ${rp} \\times ${sig(Math.sin(L * DEG), 4)}$.`, `$d = r \\sin ${L}^\\circ = ${rp} \\times ${sig(Math.sin(L * DEG), 4)}$ です。`], [`$d = ${n(v, 2)}$ mm. A tenth of a millimeter changes the lead by about half a degree.`, `$d = ${n(v, 2)}$ mm です。0.1 mm の違いで、進みは約 0.5 度変わります。`]],
        };
      }
      if (form === 1) return {
        q: ['Write the ratio of the fastest to the slowest turning of the upper wheel in terms of $r$ and $d$.', '上の歯車が最も速く回るときと最も遅く回るときの速さの比を、$r$ と $d$ で書いてください。'],
        a: { type: 'expr', v: '(r+d)/(r-d)', vars: ['r', 'd'], dom: { r: [5, 12], d: [0.2, 2] } }, hint: ['The rates are $r/(r-d)$ and $r/(r+d)$ times that of the lower wheel.', '速さは下の歯車の $r/(r-d)$ 倍と $r/(r+d)$ 倍です。'],
        sol: [['$\\frac{r}{r-d} \\div \\frac{r}{r+d} = \\frac{r+d}{r-d}$.', '$\\frac{r}{r-d} \\div \\frac{r}{r+d} = \\frac{r+d}{r-d}$ です。'], ['For $r = 9.6$ and $d = 1.1$ mm it is $10.7/8.5 = 1.26$. The Moon’s own ratio on an ellipse, $\\left(\\frac{1+e}{1-e}\\right)^2$, is $1.25$.', '$r = 9.6$、$d = 1.1$ mm では $10.7/8.5 = 1.26$ です。楕円上の月の比 $\\left(\\frac{1+e}{1-e}\\right)^2$ は $1.25$ です。']],
        set: { off: 1.1 },
      };
      if (form === 2) {
        const th = r.pick([30, 45, 60, 90, 120, 135, 150]), d = r.pick([0.8, 1.1, 1.4]), v = Math.atan2(d * Math.sin(th * DEG), 9.6 - d * Math.cos(th * DEG)) / DEG;
        return {
          q: [`The lower wheel has turned $${th}^\\circ$ since the pin was nearest the upper center. With $r = 9.6$ mm and $d = ${d}$ mm, how many degrees is the upper wheel ahead? Give two decimals.`, `ピンが上の中心に最も近い位置から、下の歯車が $${th}^\\circ$ 回りました。$r = 9.6$ mm、$d = ${d}$ mm のとき、上の歯車は何度先に進んでいますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.04 }, hint: ['Use $\\tan(\\text{lead}) = \\dfrac{d\\sin\\theta}{r - d\\cos\\theta}$.', '$\\tan(\\text{進み}) = \\dfrac{d\\sin\\theta}{r - d\\cos\\theta}$ を使います。'],
          sol: [[`$d\\sin\\theta = ${n(d * Math.sin(th * DEG), 3)}$ and $r - d\\cos\\theta = ${n(9.6 - d * Math.cos(th * DEG), 3)}$ mm.`, `$d\\sin\\theta = ${n(d * Math.sin(th * DEG), 3)}$ mm、$r - d\\cos\\theta = ${n(9.6 - d * Math.cos(th * DEG), 3)}$ mm です。`], [`The lead is $\\arctan(${sig((d * Math.sin(th * DEG)) / (9.6 - d * Math.cos(th * DEG)), 3)}) = ${n(v, 2)}^\\circ$.`, `進みは $\\arctan(${sig((d * Math.sin(th * DEG)) / (9.6 - d * Math.cos(th * DEG)), 3)}) = ${n(v, 2)}^\\circ$ です。`]],
          set: { off: d, day: Math.round((th / 360) * 27.55455 * 10) / 10 },
        };
      }
      const opts = [['Because the place where the Moon is fastest itself moves round the zodiac, once in 8.88 years.', '月が最も速くなる場所そのものが、8.88 年で黄道を 1 周するから。'], ['Because the pair is too heavy for the frame.', 'この組が重すぎて枠では支えられないから。'], ['Because the pin would otherwise stop at the end of the slot.', 'そうしないとピンが溝の端で止まってしまうから。'], ['Because it doubles the largest lead.', '最大の進みが 2 倍になるから。']];
      return {
        q: ['Why is the pin-and-slot pair carried on a slowly turning wheel instead of being fixed to the frame?', 'ピンと溝の組が枠に固定されず、ゆっくり回る歯車に乗っているのはなぜですか。'],
        a: { type: 'choice', opts, v: 0 }, hint: ['On a fixed frame the Moon would always be fastest in the same sign of the zodiac.', '枠に固定すると、月はいつも黄道の同じ宮で最も速くなります。'],
        sol: [['The Moon’s orbit is an ellipse whose long axis turns, once in about 8.85 years.', '月の軌道は楕円で、その長軸は約 8.85 年で 1 周します。'], ['Carrying the pair on a wheel that turns once in 8.88 years moves the fast point round the zodiac with it.', '8.88 年で 1 回転する歯車に乗せることで、最も速い点も一緒に黄道を回ります。']],
      };
    },
  ];

  /* ---------------- ak-eclipse ---------------- */
  const S = 360 * 242 / 223, dist = (N) => mod(N * S + 90, 180) - 90;
  Q['ak-eclipse'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const h = r.int(1, 23), k = r.int(1, 2), v = (h + 8 * k) % 24;
        return {
          q: [`An eclipse happens at hour $${h}$ of the day. One Saros is 6585 days and 8 hours. At what hour does it come back after $${k}$ Saros${k === 1 ? '' : ' periods'}? Use a 24-hour clock.`, `ある食が 1 日の $${h}$ 時に起こります。1 サロスは 6585 日と 8 時間です。$${k}$ サロス後には何時に起こりますか。24 時間制で答えてください。`],
          a: { type: 'int', v }, hint: ['Whole days do not change the hour.', '日数の整数部分は時刻を変えません。'],
          sol: [[`Add $${k} \\times 8 = ${8 * k}$ hours: $${h} + ${8 * k} = ${h + 8 * k}$.`, `$${k} \\times 8 = ${8 * k}$ 時間を足すと $${h} + ${8 * k} = ${h + 8 * k}$ です。`], [`On the clock that is hour $${v}$. The small dial inside the spiral gave exactly this correction.`, `時計では $${v}$ 時です。らせんの内側の小さな盤が示したのは、この補正です。`]],
          set: { cyc: k },
        };
      }
      if (form === 1) {
        const m = r.int(3, 220), t = m / 223 * 4;
        return {
          q: [`The pointer of the eclipse dial makes 4 turns in 223 months. How many turns has it made after $${m}$ months? Give two decimals.`, `食の盤の針は 223 か月で 4 回転します。$${m}$ か月後には何回転していますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: t, tol: 0.01 }, hint: ['Each month is $4/223$ of a turn.', '1 か月は $4/223$ 回転です。'],
          sol: [[`$${m} \\times 4/223 = ${n(t, 2)}$.`, `$${m} \\times 4/223 = ${n(t, 2)}$ です。`], [`So the pin rides in turn number $${Math.floor(t) + 1}$ of the spiral.`, `したがってピンはらせんの $${Math.floor(t) + 1}$ 周目にあります。`]], set: { m },
        };
      }
      const k = r.int(2, 9), v = k * 29.530589;
      return {
        q: [`How many days are there in $${k}$ months, from one new Moon to the $${k}$th after it? Use 29.53 days for a month and give one decimal.`, `新月からその $${k}$ 回後の新月まで何日ありますか。1 か月を 29.53 日とし、小数第 1 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.15 }, hint: ['Multiply.', '掛け算です。'],
        sol: [[`$${k} \\times 29.53 = ${n(v, 1)}$ days.`, `$${k} \\times 29.53 = ${n(v, 1)}$ 日です。`], ['Eclipses are often 6 months, about 177 days, apart.', '食は 6 か月、約 177 日おきに起こることがよくあります。']], set: { m: k },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const N = r.int(1, 12), v = N * S % 360;
        return {
          q: [`At a full Moon the Moon is exactly at a node. Its angle from the node grows by $390.67^\\circ$ from one full Moon to the next. What is the angle, between $0^\\circ$ and $360^\\circ$, $${N}$ full Moon${N === 1 ? '' : 's'} later? Give one decimal.`, `ある満月のとき、月はちょうど交点にいます。交点からの角度は、満月から次の満月までに $390.67^\\circ$ 増えます。$${N}$ 回後の満月での角度は、$0^\\circ$ から $360^\\circ$ の間で何度ですか。小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.25 }, hint: ['Full turns can be dropped, so each month adds $30.67^\\circ$.', '1 周ぶんは捨ててよいので、1 か月に $30.67^\\circ$ ずつ増えます。'],
          sol: [[`$${N} \\times 30.67^\\circ = ${n(N * (S - 360), 1)}^\\circ$.`, `$${N} \\times 30.67^\\circ = ${n(N * (S - 360), 1)}^\\circ$ です。`], [`The nearest node is $${n(Math.abs(dist(N)), 1)}^\\circ$ away, so ${Math.abs(dist(N)) < 15 ? 'an eclipse of the Moon is due.' : 'the shadow misses the Moon.'}`, `最も近い交点までは $${n(Math.abs(dist(N)), 1)}^\\circ$ なので、${Math.abs(dist(N)) < 15 ? '月食になります。' : '影は月を外れます。'}`]],
        };
      }
      const x = r.int(-14, 8), N = r.pick([5, 6, 11, 12]), y = mod(x + dist(N) + 90, 180) - 90, yes = Math.abs(y) < 15 ? 0 : 1;
      if (Math.abs(Math.abs(y) - 15) < 0.5) return Q['ak-eclipse'][1](r);
      return {
        q: [`At one full Moon the Moon is $${x}^\\circ$ past a node. In $${N}$ months its angle from a node changes by $${n(dist(N), 1)}^\\circ$, half turns left out. An eclipse of the Moon needs less than $15^\\circ$. Is there one $${N}$ months later?`, `ある満月で、月は交点を $${x}^\\circ$ 過ぎたところにいます。$${N}$ か月で交点からの角度は、半周ぶんを除いて $${n(dist(N), 1)}^\\circ$ 変わります。月食には $15^\\circ$ 未満であることが必要です。$${N}$ か月後に月食はありますか。`],
        a: { type: 'choice', opts: [['Yes', 'ある'], ['No', 'ない']], v: yes, fixed: true }, hint: ['Add the change to the starting angle.', '最初の角度に変化を足します。'],
        sol: [[`$${x}^\\circ ${dist(N) < 0 ? '-' : '+'} ${n(Math.abs(dist(N)), 1)}^\\circ = ${n(y, 1)}^\\circ$.`, `$${x}^\\circ ${dist(N) < 0 ? '-' : '+'} ${n(Math.abs(dist(N)), 1)}^\\circ = ${n(y, 1)}^\\circ$ です。`], [yes === 0 ? 'That is inside the band, so the Moon meets the shadow.' : 'That is outside the band, so the Moon passes clear of the shadow.', yes === 0 ? '帯の内側なので、月は影に出会います。' : '帯の外側なので、月は影を外れて通ります。']],
      };
    },
    (r) => {
      const form = r.int(0, 3);
      if (form === 0) {
        const N = r.pick([41, 47, 88, 135, 223]), v = Math.abs(dist(N));
        return {
          q: [`Candidates for an eclipse period are numbers of months after which the Moon is back at a node. If a full Moon starts exactly at a node, how many degrees from the nearest node is the full Moon $${N}$ months later? Use $360^\\circ \\times 242/223$ a month. Give one decimal.`, `食の周期の候補は、月が交点に戻ってくる月数です。ある満月がちょうど交点にあるとき、$${N}$ か月後の満月は最も近い交点から何度のところにありますか。1 か月に $360^\\circ \\times 242/223$ とし、小数第 1 位まで答えてください。`],
          a: { type: 'num', v, tol: 0.12 }, hint: [`Work out $${N} \\times 242/223$ and look at how far it is from a multiple of $\\tfrac12$.`, `$${N} \\times 242/223$ を求め、$\\tfrac12$ の倍数からどれだけずれているかを見ます。`],
          sol: [[`$${N} \\times 242/223 = ${n((N * 242) / 223, 4)}$ turns.`, `$${N} \\times 242/223 = ${n((N * 242) / 223, 4)}$ 回転です。`], [`That is $${n(v / 360, 4)}$ of a turn from a node, or $${n(v, 1)}^\\circ$.${N === 223 ? ' The Saros closes exactly in this model.' : ''}`, `交点から $${n(v / 360, 4)}$ 回転、つまり $${n(v, 1)}^\\circ$ です。${N === 223 ? 'この模型ではサロスがちょうど閉じます。' : ''}`]],
        };
      }
      if (form === 1) {
        const L = r.pick([12, 14, 15, 16, 18]), v = Math.floor((2 * L) / 4.0359) + 1;
        return {
          q: [`Every 6 months the full Moon moves $4.04^\\circ$ along the band around a node. If the first eclipse of a run is exactly at one edge, and the band reaches $${L}^\\circ$ on each side, how many eclipses, 6 months apart, are in the run?`, `6 か月ごとに、満月は交点のまわりの帯を $4.04^\\circ$ ずつ進みます。続きの最初の食がちょうど帯の端にあり、帯が両側に $${L}^\\circ$ ずつあるとき、6 か月おきの食は何回続きますか。`],
          a: { type: 'int', v }, hint: ['Count the first one too.', '最初の 1 回も数えます。'],
          sol: [[`The band is $${2 * L}^\\circ$ wide, and $${2 * L} / 4.04 = ${n((2 * L) / 4.0359, 2)}$ steps fit in it.`, `帯の幅は $${2 * L}^\\circ$ で、$${2 * L} / 4.04 = ${n((2 * L) / 4.0359, 2)}$ 歩入ります。`], [`So $${v - 1}$ steps after the first: $${v}$ eclipses. Then the run ends and a new one begins 5 months after the last.`, `最初の後に $${v - 1}$ 歩なので $${v}$ 回です。その後は途切れ、5 か月後に新しい続きが始まります。`]],
        };
      }
      if (form === 2) {
        const opts = [['The eight hours turn the Earth by a third, so the shadow falls on another part of it.', '8 時間で地球が 3 分の 1 回転するので、影は別の場所に落ちる。'], ['The Moon is no longer near a node.', '月がもう交点の近くにいない。'], ['The Sun’s shadow has moved to the other side of the Moon.', '太陽の影が月の反対側に移った。'], ['The period of 223 months works only for the Moon.', '223 か月の周期は月食にしか成り立たない。']];
        return { q: ['You saw an eclipse of the Sun from your town. Why will you probably not see the one that comes 223 months later?', '自分の町で日食を見ました。223 か月後の日食がおそらく見えないのはなぜですか。'], a: { type: 'choice', opts, v: 0 }, hint: ['The period is 6585 and one third days.', '周期は 6585 日と 3 分の 1 日です。'], sol: [['After 223 months the Sun, Moon and node are arranged as before, so the eclipse does happen.', '223 か月後、太陽と月と交点は前と同じ配置なので、日食は確かに起こります。'], ['But it happens 8 hours later in the day, $120^\\circ$ farther west. After three rounds, 54 years, it returns to about the same longitude.', 'ただし 8 時間遅く、$120^\\circ$ 西で起こります。3 周、54 年の後には、ほぼ同じ経度に戻ります。']], set: { cyc: 1 } };
      }
      const i = r.pick([3, 5, 5.15, 7]), F = r.int(4, 14), v = Math.asin(Math.sin(i * DEG) * Math.sin(F * DEG)) / DEG;
      return {
        q: [`The Moon’s orbit is tilted by $${i}^\\circ$. How many degrees above the Sun’s path is the Moon when it is $${F}^\\circ$ past the node along its orbit? Give two decimals.`, `月の軌道が $${i}^\\circ$ 傾いているとします。軌道に沿って交点から $${F}^\\circ$ 過ぎたところで、月は太陽の通り道から何度上にありますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v, tol: 0.03 }, hint: ['$\\sin\\beta = \\sin i\\,\\sin F$.', '$\\sin\\beta = \\sin i\\,\\sin F$ です。'],
        sol: [[`$\\sin\\beta = \\sin ${i}^\\circ \\sin ${F}^\\circ = ${sig(Math.sin(i * DEG) * Math.sin(F * DEG), 3)}$.`, `$\\sin\\beta = \\sin ${i}^\\circ \\sin ${F}^\\circ = ${sig(Math.sin(i * DEG) * Math.sin(F * DEG), 3)}$ です。`], [`$\\beta = ${n(v, 2)}^\\circ$. The shadow reaches about $0.7^\\circ$ from its axis and the Moon’s own radius is $0.26^\\circ$, so the two meet when $\\beta$ is below about $1^\\circ$.`, `$\\beta = ${n(v, 2)}^\\circ$ です。影の半径は約 $0.7^\\circ$、月の半径は $0.26^\\circ$ なので、$\\beta$ が約 $1^\\circ$ より小さいと両者は出会います。`]],
      };
    },
  ];
})();
