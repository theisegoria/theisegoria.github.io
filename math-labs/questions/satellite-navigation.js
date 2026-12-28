'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const C = 0.299792458, GM = 398600.4418, CK = 299792.458, PHI = 6.969290134e-10, f1 = (x) => n(x, 1), f2 = (x) => n(x, 2), f3 = (x) => n(x, 3), f4 = (x) => n(x, 4);
  const KM = ['km', 'km'], ME = ['m', 'm'], US = ['µs', 'µs'];
  const rad = (d) => (d * Math.PI) / 180;

  /* ---------------- 1. ranges ---------------- */
  Q['gn-ranging'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const t = r.int(67, 86), v = C * t * 1000; return {
        q: [`A signal from a satellite takes $${t}$ milliseconds to reach you. How far away is the satellite? Light covers $299.792$ km in a millisecond.`, `衛星からの信号が $${t}$ ミリ秒で届きました。衛星までの距離は何 km ですか。光は 1 ミリ秒で $299.792$ km 進みます。`],
        a: { type: 'num', v, unit: KM, tol: v * 0.001 }, hint: ['Distance is speed times time.', '距離は速さと時間の積です。'],
        sol: [[`$299.792\\cdot ${t} = ${n(v, 0)}$ km.`, `$299.792\\cdot ${t} = ${n(v, 0)}$ km です。`], [t < 72 ? 'The satellite stands high in the sky.' : 'The satellite is far from overhead: straight up it would be about $20{,}200$ km.', t < 72 ? '衛星は空の高いところにあります。' : '衛星は真上から離れています。真上なら約 $20{,}200$ km です。']],
        set: { dt: 0, n: 4 } }; }
      if (form === 1) { const d = r.pick([20200, 20500, 21000, 21500, 22000, 23000, 24000, 25000, 25500]), v = d / C / 1000; return {
        q: [`A satellite is $${d}$ km away. How many milliseconds does its signal need? Light covers $299.792$ km in a millisecond.`, `衛星まで $${d}$ km あります。信号が届くまで何ミリ秒かかりますか。光は 1 ミリ秒で $299.792$ km 進みます。`],
        a: { type: 'num', v, unit: ['ms', 'ms'], tol: 0.06 }, hint: ['Time is distance over speed.', '時間は距離を速さで割ったものです。'],
        sol: [[`$${d}/299.792 = ${f1(v)}$ ms.`, `$${d}/299.792 = ${f1(v)}$ ミリ秒です。`], ['That is less than a tenth of a second, but in this time the receiver must not lose a single microsecond.', '10 分の 1 秒もかかりませんが、その間 1 マイクロ秒の狂いも見逃せません。']],
        set: { dt: 0, n: 4 } }; }
      const qs = [
        [['Why does a receiver need at least four satellites?', '受信機に少なくとも 4 機の衛星が必要なのはなぜですか。'], [['Its own clock error is a fourth unknown beside the three coordinates', '自分の時計の誤差が、3 つの座標に加わる 4 つ目の未知数だから'], ['Four spheres are needed to meet in one point even with a perfect clock', '時計が完全でも、球面が 4 つないと 1 点に決まらないから'], ['One satellite is always hidden behind the Earth', '1 機はいつも地球の裏側にあるから'], ['The fourth satellite sends the map', '4 機目が地図を送るから']], ['Four unknowns need four equations. With a perfect clock, three spheres and common sense about the height would do.', '未知数が 4 つなので方程式も 4 つ必要です。時計が完全なら、3 つの球面と、高さについての常識で足ります。'], { n: 4 }],
        [['Your clock is wrong and you use four satellites. What do you notice?', '時計が狂ったまま 4 機の衛星を使うと、何に気づきますか。'], [['The four spheres have no common point', '4 つの球面が 1 点で交わらない'], ['The spheres meet in a wrong place without any warning', '何の警告もなく、違う場所で交わる'], ['Two of the spheres vanish', '球面が 2 つ消える'], ['Nothing at all', '何も気づかない']], ['All ranges are wrong by the same amount, and four spheres then fail to meet. That mismatch gives the clock away.', 'どの距離も同じだけずれるので、4 つの球面は 1 点で交わらなくなります。その食い違いから時計の狂いがわかります。'], { n: 4, dt: 80 }],
        [['Does the phone send anything to the satellites to find its place?', '位置を知るために、スマートフォンは衛星に何かを送っていますか。'], [['No, it only listens and compares times', 'いいえ。聞いて時刻を比べるだけ'], ['Yes, a short pulse that the satellites send back', 'はい。衛星が送り返す短いパルスを送る'], ['Yes, its number and the time', 'はい。自分の番号と時刻を送る'], ['Only when fewer than four satellites are visible', '見える衛星が 4 機に満たないときだけ']], ['The satellites do not know who is listening. That is why any number of people can use them at once.', '衛星は、誰が聞いているかを知りません。だから何人でも同時に使えます。'], { n: 4 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Count what the receiver does not know.', '受信機が知らないものを数えてください。'], sol: [why, ['Move the clock error in the figure to see it.', '図で時計の誤差を動かすと確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const t = r.pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 3, 5, 10]), v = 299.792458 * t; return {
        q: [`A satellite clock is wrong by $${t}$ microseconds. By how many meters is the range to that satellite wrong?`, `ある衛星の時計が $${t}$ マイクロ秒狂っています。その衛星までの距離は何メートルずれますか。`],
        a: { type: 'num', v, unit: ME, tol: v * 0.003 }, hint: ['Light covers $299.79$ m in a microsecond.', '光は 1 マイクロ秒で $299.79$ m 進みます。'],
        sol: [[`$299.79\\cdot ${t} = ${n(v, v < 10 ? 2 : 1)}$ m.`, `$299.79\\cdot ${t} = ${n(v, v < 10 ? 2 : 1)}$ m です。`], ['An error of one meter asks for clocks good to about three billionths of a second.', '誤差を 1 メートルにするには、約 10 億分の 3 秒まで正しい時計が必要です。']],
        set: { dt: Math.round(t), n: 4 } }; }
      const over = r.int(-60, 60) || 12, a = r.pick([20100, 20800, 21400, 22600, 23500]), v = over / C;
      return {
        q: [`You stand at a point you know exactly, $${a}$ km from a satellite. Your receiver measures $${a + over}$ km. By how many microseconds does its clock run ahead? A clock that is behind gives a negative number.`, `位置が正確にわかっている地点に立っています。衛星までは $${a}$ km ですが、受信機は $${a + over}$ km と測りました。受信機の時計は何マイクロ秒進んでいますか。遅れているときは負の数で答えてください。`],
        a: { type: 'num', v, unit: US, tol: Math.max(0.05, Math.abs(v) * 0.003) }, hint: ['A clock that is ahead makes every delay look too long.', '時計が進んでいると、どの遅れも長く見えます。'],
        sol: [[`The range is $${a + over}-${a} = ${over}$ km ${over > 0 ? 'too long' : 'off, that is, too short'}.`, `距離のずれは $${a + over}-${a} = ${over}$ km で、${over > 0 ? '長すぎます' : '短すぎます'}。`], [`Light needs $${Math.abs(over)}/0.299792 = ${f1(Math.abs(v))}$ microseconds for that, so $\\delta t = ${f1(v)}$ microseconds.`, `光がその距離を進むのに $${Math.abs(over)}/0.299792 = ${f1(Math.abs(v))}$ マイクロ秒かかるので、$\\delta t = ${f1(v)}$ マイクロ秒です。`]],
        set: { dt: Math.max(-200, Math.min(200, Math.round(v))), n: 4 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) { const L = r.pick([40000, 45000, 50000, 52000]), x = 100 * r.int(190, 230), b = r.pick([-30, -24, -12, -6, 6, 9, 12, 18, 24, 30, 45]), p1 = x + b, p2 = L - x + b; return {
        q: [`Two satellites sit on a line at $0$ and $${L}$ km, and you are between them. Your receiver measures $\\rho_1 = ${p1}$ km and $\\rho_2 = ${p2}$ km with a clock you do not trust. Where are you, and by how many kilometers is each range too long? Give (place, error).`, `一直線上の $0$ km と $${L}$ km に衛星があり、あなたはその間にいます。信用できない時計で $\\rho_1 = ${p1}$ km、$\\rho_2 = ${p2}$ km と測りました。あなたの位置と、それぞれの距離が何 km 長すぎるかを（位置, 誤差）の形で答えてください。`],
        a: { type: 'tuple', v: [x, b] }, hint: ['$\\rho_1 = x+b$ and $\\rho_2 = L-x+b$. Add them, then subtract them.', '$\\rho_1 = x+b$、$\\rho_2 = L-x+b$ です。足した式と引いた式を考えてください。'],
        sol: [[`The sum is $${p1 + p2} = ${L} + 2b$, so $b = ${b}$ km.`, `和は $${p1 + p2} = ${L} + 2b$ なので、$b = ${b}$ km です。`], [`Then $x = ${p1} - ${b < 0 ? `(${b})` : b} = ${x}$ km.`, `よって $x = ${p1} - ${b < 0 ? `(${b})` : b} = ${x}$ km です。`], [`The clock error is $${b}/0.299792 = ${f1(b / C)}$ microseconds. Two unknowns took two satellites; in space four unknowns take four.`, `時計の誤差は $${b}/0.299792 = ${f1(b / C)}$ マイクロ秒です。未知数が 2 つなら衛星は 2 機、空間では未知数が 4 つなので 4 機必要です。`]],
        set: { dt: Math.max(-200, Math.min(200, Math.round(b / C))), n: 4 } }; }
      const e = r.pick([10, 15, 20, 25, 30, 40, 45, 50, 60, 70]), R = 6371, A = 26560, s = Math.sin(rad(e)), v = -R * s + Math.sqrt(R * R * s * s + A * A - R * R);
      return {
        q: [`A satellite circles at $26{,}560$ km from the center of the Earth and stands $${e}^\\circ$ above your horizon. How far is it from you? The radius of the Earth is $6371$ km.`, `衛星は地球の中心から $26{,}560$ km のところを回っていて、地平線から $${e}^\\circ$ の高さに見えます。あなたからの距離は何 km ですか。地球の半径は $6371$ km です。`],
        a: { type: 'num', v, unit: KM, tol: 25 }, hint: ['In the triangle Earth center, you, satellite the angle at you is $90^\\circ$ plus the height.', '地球の中心、あなた、衛星の三角形で、あなたのところの角は $90^\\circ$ に高さの角を足したものです。'],
        sol: [[`The law of cosines gives $d^2 + 2\\cdot 6371\\,d\\sin ${e}^\\circ = 26{,}560^2 - 6371^2$.`, `余弦定理から $d^2 + 2\\cdot 6371\\,d\\sin ${e}^\\circ = 26{,}560^2 - 6371^2$ です。`], [`The positive solution is $d = ${n(v, 0)}$ km, against $20{,}189$ km straight overhead.`, `正の解は $d = ${n(v, 0)}$ km です。真上なら $20{,}189$ km です。`]],
        set: { dt: 0, n: 4 },
      };
    },
  ];

  /* ---------------- 2. geometry ---------------- */
  Q['gn-dop'] = [
    (r) => {
      const form = r.int(0, 1), s = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]), p = r.pick([1.2, 1.5, 1.6, 1.8, 2, 2.4, 3, 3.5, 4.2, 5, 7]);
      if (form === 0) return {
        q: [`The dilution of precision is $${p}$, and each range is good to $${s}$ m. How good is the position?`, `精度低下率が $${p}$、距離 1 つの誤差が $${s}$ m です。位置の誤差は何メートルですか。`],
        a: { type: 'num', v: s * p, unit: ME }, hint: ['Multiply the two.', '2 つの数を掛けます。'],
        sol: [[`$${s}\\cdot ${p} = ${f2(s * p)}$ m.`, `$${s}\\cdot ${p} = ${f2(s * p)}$ m です。`], [p > 5 ? 'More than half of that is the fault of a poor sky.' : 'This is the size of the gold cloud.', p > 5 ? 'その大半は、空の条件が悪いせいです。' : 'これが金色の雲の大きさです。']],
        set: { sig: s, mask: 5, place: 0 },
      };
      const w = r.pick([5, 8, 10, 12, 15, 20]);
      return {
        q: [`You need a position good to $${w}$ m, and each range is good to $${s}$ m. What is the largest dilution of precision you can accept?`, `位置を $${w}$ m の誤差で知りたいとします。距離 1 つの誤差は $${s}$ m です。精度低下率はいくつまで許せますか。`],
        a: { type: 'num', v: w / s }, hint: ['Position error is range error times the dilution.', '位置の誤差は、距離の誤差と精度低下率の積です。'],
        sol: [[`$${w}/${s} = ${f2(w / s)}$.`, `$${w}/${s} = ${f2(w / s)}$ です。`], [w / s < 1.2 ? 'Hardly any sky is that good, so better ranges are needed.' : 'If the sky gives more than that, wait or move to an open place.', w / s < 1.2 ? 'これほど良い空はめったにないので、距離をもっと正確に測る必要があります。' : '空の条件がそれより悪ければ、待つか、開けた場所に移ります。']],
        set: { sig: s, mask: 5, place: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const qs = [
          [['Which sky gives the better position?', '位置がより正確にわかるのはどの空ですか。'], [['One satellite overhead and three spread along the horizon', '真上に 1 機、地平線に沿って散らばった 3 機'], ['Four satellites close together overhead', '真上に固まった 4 機'], ['Four satellites in a row in the south', '南に一列に並んだ 4 機'], ['Three satellites, well spread', 'よく散らばった 3 機']], ['The first has a dilution of $1.63$. The crowded skies have large ones, and three satellites give no fix at all.', '1 つ目の精度低下率は $1.63$ です。固まった空では大きくなり、3 機では位置が決まりません。'], { place: 0, mask: 5 }],
          [['In a street that runs north and south, in which direction is the position worst?', '南北に走る街路では、位置の誤差はどの方向に最も大きくなりますか。'], [['East and west, across the street', '東西、道を横切る方向'], ['North and south, along the street', '南北、道に沿う方向'], ['It is the same all round', 'どの方向も同じ'], ['Toward the nearest satellite', '最も近い衛星の方向']], ['The walls hide the satellites in the east and west. The ones left lie along the street and say little about the direction across it.', '壁が東と西の衛星を隠します。残るのは道に沿った衛星で、道を横切る方向についてはほとんど教えてくれません。'], { place: 2, mask: 5 }],
          [['Why is height usually found less exactly than the place on the map?', '高さが、地図の上の位置よりも不正確になりやすいのはなぜですか。'], [['There are no satellites below you', '足の下に衛星がないから'], ['The Earth is not a perfect ball', '地球が完全な球ではないから'], ['The satellites move too fast', '衛星が速すぎるから'], ['Height is measured in other units', '高さの単位が違うから']], ['Sideways, satellites on opposite sides check each other. Upward there is no such partner, and the clock error looks almost like a change of height.', '横方向では反対側の衛星どうしが誤差を打ち消し合います。上下にはその相手がなく、時計の誤差が高さの変化とよく似て見えます。'], { place: 0, mask: 5 }],
          [['You raise the mask angle from $5^\\circ$ to $30^\\circ$ in an open field. What happens?', '開けた野原でマスク角を $5^\\circ$ から $30^\\circ$ に上げると、どうなりますか。'], [['The dilution of precision gets worse', '精度低下率が悪くなる'], ['The dilution of precision gets better', '精度低下率が良くなる'], ['Nothing changes', '何も変わらない'], ['More satellites come into use', '使える衛星が増える']], ['Low satellites are the ones that pin down height and clock apart. Without them only a cone around the point overhead is left.', '低い衛星は、高さと時計を区別するのに役立ちます。それを捨てると、真上のまわりの衛星しか残りません。'], { place: 0, mask: 30 }]];
        const [q, opts, why, set] = r.pick(qs);
        return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Try it: drag the satellites on the round map of the sky.', '丸い空の図の上で衛星を動かしてみてください。'], sol: [why, ['The shape of the gold cloud shows it.', '金色の雲の形を見るとわかります。']], set };
      }
      const [h, w] = r.pick([[1.2, 1.6], [0.9, 1.2], [1, 2.4], [1.5, 2], [0.8, 1.5], [2, 2.1], [1.2, 3.5], [2.4, 3.2]]), s = r.pick([1, 2, 3, 4, 5]), p = Math.hypot(h, w);
      return {
        q: [`For the map the dilution is $\\text{HDOP} = ${h}$, for the height it is $\\text{VDOP} = ${w}$. How far off is the whole position if each range is good to $${s}$ m?`, `水平方向の精度低下率が $\\text{HDOP} = ${h}$、高さ方向が $\\text{VDOP} = ${w}$ です。距離 1 つの誤差が $${s}$ m のとき、位置全体の誤差は何メートルですか。`],
        a: { type: 'num', v: s * p, unit: ME }, hint: ['Errors in directions at right angles add by their squares.', '直角な方向の誤差は、2 乗して足します。'],
        sol: [[`$\\text{PDOP} = \\sqrt{${h}^2+${w}^2} = ${f2(p)}$.`, `$\\text{PDOP} = \\sqrt{${h}^2+${w}^2} = ${f2(p)}$ です。`], [`The error is $${s}\\cdot ${f2(p)} = ${f2(s * p)}$ m.`, `誤差は $${s}\\cdot ${f2(p)} = ${f2(s * p)}$ m です。`]],
        set: { sig: s, place: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 1), s = r.pick([1, 2, 3, 4, 5]);
      if (form === 0) {
        const e = r.pick([0, 5, 10, 15, 20, 25, 30]), se = Math.sin(rad(e)), c2 = Math.cos(rad(e)) ** 2, m = r.int(3, 6), zz = 1 + m * se * se, zt = -(1 + m * se), tt = m + 1, D = zz * tt - zt * zt, v = Math.sqrt(tt / D);
        return {
          q: [`One satellite stands overhead and $${m}$ more stand evenly around you, all $${e}^\\circ$ above the horizon. For height and clock $G^TG = \\begin{pmatrix}${f4(zz)}&${f4(zt)}\\\\${f4(zt)}&${tt}\\end{pmatrix}$, with nothing mixed in from east and north. How large is VDOP?`, `真上に 1 機、まわりに等間隔で $${m}$ 機の衛星があり、どれも地平線から $${e}^\\circ$ の高さです。高さと時計については $G^TG = \\begin{pmatrix}${f4(zz)}&${f4(zt)}\\\\${f4(zt)}&${tt}\\end{pmatrix}$ で、東や北とは混ざりません。VDOP はいくつですか。`],
          a: { type: 'num', v, tol: 0.01 }, hint: ['The first entry of the inverse of a 2 by 2 matrix is the last entry divided by the determinant.', '2 次の行列の逆行列の左上の成分は、右下の成分を行列式で割ったものです。'],
          sol: [[`The determinant is $${f4(zz)}\\cdot ${tt} - ${f4(-zt)}^2 = ${f4(D)}$.`, `行列式は $${f4(zz)}\\cdot ${tt} - ${f4(-zt)}^2 = ${f4(D)}$ です。`], [`So $Q_{33} = ${tt}/${f4(D)} = ${f4(tt / D)}$ and $\\text{VDOP} = ${f3(v)}$. The higher the ring stands, the worse it gets.`, `よって $Q_{33} = ${tt}/${f4(D)} = ${f4(tt / D)}$、$\\text{VDOP} = ${f3(v)}$ です。輪が高くなるほど悪くなります。`]],
          set: { place: 0, mask: 5 * Math.round(e / 5) },
        };
      }
      const a = r.pick([0.4, 0.5, 0.6, 0.8, 0.9, 1.1]), b = r.pick([0.3, 0.45, 0.7, 0.85, 1.2]), c = r.pick([1.4, 1.8, 2.3, 2.9, 3.6]), t = r.pick([0.8, 1.1, 1.5]), up = r.int(0, 1), v = s * Math.sqrt(up ? c : a + b);
      return {
        q: [`The diagonal of $Q=(G^TG)^{-1}$ is $${a},\\ ${b},\\ ${c},\\ ${t}$ for east, north, up and clock. Each range is good to $${s}$ m. How large is the ${up ? 'error in height' : 'error on the map'}?`, `$Q=(G^TG)^{-1}$ の対角成分は、東、北、上、時計の順に $${a},\\ ${b},\\ ${c},\\ ${t}$ です。距離 1 つの誤差は $${s}$ m です。${up ? '高さの誤差' : '水平方向の誤差'}は何メートルですか。`],
        a: { type: 'num', v, unit: ME }, hint: [up ? 'Only the third entry counts.' : 'East and north count, each as a variance.', up ? '使うのは 3 番目の成分だけです。' : '東と北の成分を使います。どちらも分散です。'],
        sol: [up ? [`$\\text{VDOP} = \\sqrt{${c}} = ${f4(Math.sqrt(c))}$.`, `$\\text{VDOP} = \\sqrt{${c}} = ${f4(Math.sqrt(c))}$ です。`] : [`$\\text{HDOP} = \\sqrt{${a}+${b}} = ${f4(Math.sqrt(a + b))}$.`, `$\\text{HDOP} = \\sqrt{${a}+${b}} = ${f4(Math.sqrt(a + b))}$ です。`], [`Times $${s}$ m this is $${f2(v)}$ m.`, `$${s}$ m を掛けて $${f2(v)}$ m です。`]],
        set: { sig: s, place: 0 },
      };
    },
  ];

  /* ---------------- 3. clocks ---------------- */
  const net = (a) => PHI - (1.5 * GM) / (a * CK * CK), day = (f) => f * 86400e6;
  const ORB = [['GPS', 'GPS', 26560], ['Galileo', 'ガリレオ', 29600], ['GLONASS', 'グロナス', 25510], ['the space station', '宇宙ステーション', 6790], ['a geostationary satellite', '静止衛星', 42160], ['the Hubble telescope', 'ハッブル望遠鏡', 6880]];
  Q['gn-clocks'] = [
    (r) => {
      const form = r.int(0, 2), [en, ja, a] = r.pick(ORB);
      if (form === 0) { const v = Math.sqrt(GM / a); return {
        q: [`How fast does ${en === 'GPS' ? 'a GPS satellite' : en === 'Galileo' || en === 'GLONASS' ? `a ${en} satellite` : en} move on its orbit of radius $${a}$ km? Use $GM = 398{,}600\\ \\mathrm{km^3/s^2}$.`, `${ja}は半径 $${a}$ km の軌道を回っています。速さは秒速何 km ですか。$GM = 398{,}600\\ \\mathrm{km^3/s^2}$ とします。`],
        a: { type: 'num', v, unit: ['km/s', 'km/s'], tol: 0.006 }, hint: ['$v = \\sqrt{GM/a}$.', '$v = \\sqrt{GM/a}$ です。'],
        sol: [[`$398{,}600/${a} = ${f3(GM / a)}$.`, `$398{,}600/${a} = ${f3(GM / a)}$ です。`], [`The root is $v = ${f3(v)}$ km/s. The higher the orbit, the slower the satellite.`, `平方根をとって $v = ${f3(v)}$ km/s です。軌道が高いほど衛星は遅くなります。`]],
        set: { a: 10 * Math.round(a / 10) } }; }
      if (form === 1) { const u = r.pick([38.6, 10, 20, 5, 1, 2.5, 50, 47.4]), v = u * C; return {
        q: [`A clock has run $${u}$ microseconds ahead. How many kilometers does light go in that time?`, `時計が $${u}$ マイクロ秒進んでしまいました。その間に光は何 km 進みますか。`],
        a: { type: 'num', v, unit: KM, tol: v * 0.003 }, hint: ['Light covers $0.299792$ km in a microsecond.', '光は 1 マイクロ秒で $0.299792$ km 進みます。'],
        sol: [[`$0.299792\\cdot ${u} = ${f2(v)}$ km.`, `$0.299792\\cdot ${u} = ${f2(v)}$ km です。`], [u === 38.6 ? 'This is the gain of a GPS clock in one day if nobody corrects it.' : 'Every range measured with this clock is wrong by that much.', u === 38.6 ? 'これは、GPS 衛星の時計を直さなかったときの 1 日分のずれです。' : 'この時計で測った距離は、どれもこれだけずれます。']],
        set: { a: 26560, hrs: 24 } }; }
      const qs = [
        [['A clock is carried to a high mountain and left there. Compared with one at the beach, it runs', '時計を高い山の上に運んで置いておきました。海辺の時計と比べると、どうなりますか。'], [['faster', '速く進む'], ['slower', '遅く進む'], ['at the same rate', '同じ速さで進む'], ['faster by day, slower by night', '昼は速く、夜は遅く進む']], ['Gravity is weaker up there, and clocks run faster where the potential is higher.', '山の上では重力のポテンシャルが高く、そこでは時計が速く進みます。'], { a: 26560 }],
        [['Why do the clocks on a space station in a low orbit lose time?', '低い軌道の宇宙ステーションの時計が遅れるのはなぜですか。'], [['Speed slows them more than the small height speeds them up', '速さによる遅れが、わずかな高さによる進みより大きいから'], ['They are colder', '温度が低いから'], ['There is no gravity there', '重力がないから'], ['Radio signals from there take longer', '電波が届くのに時間がかかるから']], ['At $6790$ km the speed costs about $28$ microseconds a day, and the height gives back only about $4$.', '半径 $6790$ km では、速さで 1 日に約 $28$ マイクロ秒遅れ、高さで取り戻すのは約 $4$ マイクロ秒だけです。'], { a: 6790 }],
        [['How do engineers deal with the steady gain of the satellite clocks?', '衛星の時計が一定の割合で進んでしまうことに、技術者はどう対処していますか。'], [['They set the clocks to tick a little too slowly before launch', '打ち上げ前に、時計を少し遅く進むように調整する'], ['They launch the satellites lower', '衛星を低い軌道に打ち上げる'], ['They stop the clocks for a moment every day', '毎日少しの間、時計を止める'], ['They ignore it', '無視する']], ['The rate is lowered by $4.46$ parts in ten billion, so that in orbit it matches the ground.', '進み方を 100 億分の $4.46$ だけ遅くしておくと、軌道の上で地上と合います。'], { a: 26560 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Compare the blue and the orange curve.', '青い曲線とオレンジの曲線を比べてください。'], sol: [why, ['The figure shows both effects for this orbit.', '図で、この軌道での 2 つの効果を確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1), a = form ? r.pick([7000, 8000, 9000, 10000, 12000, 15000, 20000]) : r.pick([25510, 26560, 27900, 29600, 35000, 42160]), x = (GM / (a * CK * CK)) * 1e10, f = 6.9693 - 1.5 * x, v = f * 8.64;
      return {
        q: [`A satellite circles at the radius $${a}$ km. How many microseconds does its clock ${v > 0 ? 'gain' : 'gain (negative if it loses)'} in a day against the ground? Use $\\Phi_0 = 6.9693\\cdot10^{-10}$ and $\\dfrac{GM}{ac^2} = ${f4(x)}\\cdot10^{-10}$.`, `衛星が半径 $${a}$ km の軌道を回っています。時計は地上に対して 1 日に何マイクロ秒進みますか${v > 0 ? '' : '（遅れるときは負の数）'}。$\\Phi_0 = 6.9693\\cdot10^{-10}$、$\\dfrac{GM}{ac^2} = ${f4(x)}\\cdot10^{-10}$ とします。`],
        a: { type: 'num', v, unit: US, tol: 0.06 }, hint: ['The rate is $\\Phi_0 - \\tfrac32\\,\\tfrac{GM}{ac^2}$, and a day has $86{,}400$ seconds.', '進み方は $\\Phi_0 - \\tfrac32\\,\\tfrac{GM}{ac^2}$ で、1 日は $86{,}400$ 秒です。'],
        sol: [[`$6.9693 - 1.5\\cdot ${f4(x)} = ${f4(f)}$, in units of $10^{-10}$.`, `$10^{-10}$ を単位として $6.9693 - 1.5\\cdot ${f4(x)} = ${f4(f)}$ です。`], [`Times $86{,}400$ s this is $${f2(v)}$ microseconds a day.`, `$86{,}400$ 秒を掛けて、1 日に $${f2(v)}$ マイクロ秒です。`]],
        set: { a, hrs: 24 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const m = r.pick([1, 2, 5, 10, 15, 20, 30, 45, 90]), v = net(26560) * m * 60 * CK * 1000; return {
        q: [`The clock of a GPS satellite runs fast by $4.4646\\cdot10^{-10}$ and is not corrected. By how many meters is the range wrong after $${m}$ minute${m > 1 ? 's' : ''}?`, `GPS 衛星の時計は $4.4646\\cdot10^{-10}$ の割合で速く進みます。直さないまま $${m}$ 分たつと、距離は何メートルずれますか。`],
        a: { type: 'num', v, unit: ME, tol: v * 0.004 }, hint: ['First the gain in seconds, then times the speed of light, $299{,}792{,}458$ m/s.', 'まず進みを秒で求め、光の速さ $299{,}792{,}458$ m/s を掛けます。'],
        sol: [[`In $${m * 60}$ s the clock gains $4.4646\\cdot10^{-10}\\cdot ${m * 60} = ${n(4.4646e-10 * m * 60 * 1e9, 2)}$ billionths of a second.`, `$${m * 60}$ 秒で時計は $4.4646\\cdot10^{-10}\\cdot ${m * 60}$ 秒、つまり 10 億分の $${n(4.4646e-10 * m * 60 * 1e9, 2)}$ 秒進みます。`], [`Light covers $${f1(v)}$ m in that time.`, `その間に光は $${f1(v)}$ m 進みます。`]],
        set: { a: 26560, hrs: Math.round((m / 60) * 2) / 2 } }; }
      if (form === 1) { const e = r.pick([0.002, 0.004, 0.005, 0.008, 0.01, 0.012, 0.015, 0.02, 0.16]), a = e === 0.16 ? 27980 : 26560, v = (2 * e * Math.sqrt(GM * a) * 1e9) / (CK * CK), k = (2 * Math.sqrt(GM * a) * 1e9) / (CK * CK); return {
        q: [`A satellite on a slightly oval orbit with $a = ${a}$ km and eccentricity $e = ${e}$ is sometimes nearer and faster, sometimes farther and slower. Its clock wobbles by $\\dfrac{2e\\sqrt{GMa}}{c^2}$. How many nanoseconds is that? Use $\\dfrac{2\\sqrt{GMa}}{c^2} = ${f1(k)}$ ns.`, `長半径 $a = ${a}$ km、離心率 $e = ${e}$ の少しつぶれた軌道では、衛星は近くて速いときと、遠くて遅いときがあります。時計は $\\dfrac{2e\\sqrt{GMa}}{c^2}$ だけ揺れます。何ナノ秒ですか。$\\dfrac{2\\sqrt{GMa}}{c^2} = ${f1(k)}$ ns とします。`],
        a: { type: 'num', v, unit: ['ns', 'ns'], tol: v * 0.005 }, hint: ['Only the factor $e$ is left to multiply.', 'あとは $e$ を掛けるだけです。'],
        sol: [[`$${e}\\cdot ${f1(k)} = ${f2(v)}$ ns.`, `$${e}\\cdot ${f1(k)} = ${f2(v)}$ ns です。`], [`Light covers $${f1(v * 0.299792)}$ m in that time, so the receiver has to allow for it.`, `その間に光は $${f1(v * 0.299792)}$ m 進むので、受信機はこれを計算に入れなければなりません。`]],
        set: { a } }; }
      const [nm, nj, R] = r.pick([['Mars', '火星', 3390], ['the Moon', '月', 1737], ['Venus', '金星', 6052], ['a planet of the size of Neptune', '海王星と同じ大きさの惑星', 24600]]), v = 1.5 * R;
      return {
        q: [`Take ${nm}, radius $${R}$ km, and forget that it spins. At which orbit radius would a clock keep pace with one on the ground? There the speed effect $\\dfrac{GM}{2ac^2}$ equals the height effect $\\dfrac{GM}{c^2}\\left(\\dfrac1R-\\dfrac1a\\right)$.`, `${nj}（半径 $${R}$ km）について、自転は無視します。時計が地上の時計と同じ速さで進む軌道の半径は何 km ですか。そこでは速さの効果 $\\dfrac{GM}{2ac^2}$ と、高さの効果 $\\dfrac{GM}{c^2}\\left(\\dfrac1R-\\dfrac1a\\right)$ が等しくなります。`],
        a: { type: 'num', v, unit: KM, tol: 5 }, hint: ['Divide both sides by $GM/c^2$ and solve for $a$.', '両辺を $GM/c^2$ で割り、$a$ について解きます。'],
        sol: [['$\\dfrac1{2a} = \\dfrac1R-\\dfrac1a$ gives $\\dfrac3{2a} = \\dfrac1R$.', '$\\dfrac1{2a} = \\dfrac1R-\\dfrac1a$ から $\\dfrac3{2a} = \\dfrac1R$ です。'], [`So $a = \\tfrac32R = ${n(v, 1)}$ km, whatever the mass. For the Earth this gives $9557$ km, close to the exact $9545$ km.`, `よって質量に関係なく $a = \\tfrac32R = ${n(v, 1)}$ km です。地球なら $9557$ km で、正確な値 $9545$ km に近くなります。`]],
        set: { a: 9550 },
      };
    },
  ];
})();
