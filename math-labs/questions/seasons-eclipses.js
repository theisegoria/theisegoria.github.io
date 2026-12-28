'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, rad = (d) => (d * PI) / 180, deg = (x) => (x * 180) / PI, f1 = (x) => n(x, 1), f2 = (x) => n(x, 2), f3 = (x) => n(x, 3), f4 = (x) => n(x, 4), tan = (d) => Math.tan(rad(d));
  const DG = ['°', '°'], HR = ['h', '時間'], DAY = ['days', '日'], KKM = ['thousand km', '千 km'], EPS = 23.4;
  const TOWN = [['Melbourne', 'メルボルン', -37.8], ['Sydney', 'シドニー', -33.9], ['Tokyo', '東京', 35.7], ['London', 'ロンドン', 51.5], ['Reykjavik', 'レイキャビク', 64.1], ['Cairo', 'カイロ', 30], ['Oslo', 'オスロ', 59.9], ['Buenos Aires', 'ブエノスアイレス', -34.6], ['Nairobi', 'ナイロビ', -1.3], ['Sapporo', '札幌', 43.1]];
  // [name en, ja, day of the year, declination]
  const DATE = [['the June solstice', '6 月の至', 172, EPS], ['the December solstice', '12 月の至', 355, -EPS], ['the March equinox', '3 月の春分', 79, 0]];
  const lenOf = (p, d) => { const c = -tan(p) * tan(d); return { c, H: deg(Math.acos(c)), t: (24 / 180) * deg(Math.acos(c)) }; };
  const pn = (x) => (x < 0 ? `(${x})` : `${x}`);

  /* ---------------- 1. seasons ---------------- */
  Q['ec-seasons'] = [
    (r) => {
      const form = r.int(0, 2), [en, ja, lat] = r.pick(TOWN);
      if (form < 2) {
        const [de, dj, d, dl] = r.pick(DATE), v = 90 - Math.abs(lat - dl);
        return {
          q: [`How high does the Sun stand at noon in ${en} (latitude $${lat}^\\circ$) at ${de}, when its declination is $\\delta = ${dl}^\\circ$?`, `${ja}（緯度 $${lat}^\\circ$）で、${dj}（赤緯 $\\delta = ${dl}^\\circ$）の正午に、太陽の高さは何度ですか。`],
          a: { type: 'num', v, unit: DG, tol: 0.06 }, hint: ['The height at noon is $90^\\circ - |\\varphi-\\delta|$.', '正午の高さは $90^\\circ - |\\varphi-\\delta|$ です。'],
          sol: [[`The Sun stands overhead at latitude $${dl}^\\circ$, and the town is $|${lat}-${pn(dl)}| = ${f1(Math.abs(lat - dl))}^\\circ$ away from there.`, `太陽は緯度 $${dl}^\\circ$ で真上にあり、町はそこから $|${lat}-${pn(dl)}| = ${f1(Math.abs(lat - dl))}^\\circ$ 離れています。`], [`So the Sun stands $90^\\circ - ${f1(Math.abs(lat - dl))}^\\circ = ${f1(v)}^\\circ$ high.`, `よって高さは $90^\\circ - ${f1(Math.abs(lat - dl))}^\\circ = ${f1(v)}^\\circ$ です。`]],
          set: { d, lat, eps: EPS },
        };
      }
      const qs = [
        [['What would happen to the seasons if the axis of the Earth stood upright?', '地球の軸がまっすぐに立っていたら、季節はどうなりますか。'], [['They would almost vanish', 'ほとんどなくなる'], ['They would become stronger', '強くなる'], ['They would swap between north and south', '北と南で入れ替わる'], ['Nothing would change', '何も変わらない']], ['With $\\varepsilon = 0$ the declination is $0$ all year, so every day would be like an equinox. Only the small change of distance would be left.', '$\\varepsilon = 0$ なら赤緯は 1 年中 $0$ で、毎日が春分のようになります。残るのは距離のわずかな変化だけです。'], { eps: 0 }],
        [['The Earth is nearest to the Sun in early January. What does that tell you about the cause of the seasons?', '地球は 1 月の初めに太陽に最も近づきます。このことから、季節の原因について何がわかりますか。'], [['Distance is not the main cause, since that is the northern winter', 'そのころ北半球は冬なので、距離は主な原因ではない'], ['Distance is the main cause', '距離が主な原因である'], ['The axis must turn round once a year', '軸が 1 年に 1 回向きを変えている'], ['The southern half has no seasons', '南半球には季節がない']], ['North and south have opposite seasons at the same distance, so the distance cannot be the cause. The tilt is.', '北と南は同じ距離にありながら季節が逆なので、距離は原因ではありません。原因は傾きです。'], { d: 4 }],
        [['Which way does the axis of the Earth lean in June, compared with December?', '6 月の地球の軸は、12 月と比べてどちらに傾いていますか。'], [['The same way among the stars', '恒星に対して同じ向き'], ['The opposite way', '反対の向き'], ['It stands upright in June', '6 月はまっすぐに立つ'], ['Toward the Moon', '月の方向']], ['The axis keeps its direction all year. What changes is the direction of the Sun, as the Earth goes round it.', '軸の向きは 1 年中変わりません。変わるのは、地球が回るにつれて動く太陽の方向です。'], { d: 172, eps: EPS }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Play a year and watch the small sticks along the path.', '1 年を再生し、道に沿った小さな棒を見てください。'], sol: [why, ['The figure shows it if you move the Earth round its path.', '図で地球を道に沿って動かすと確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1), T0 = TOWN.filter((x) => Math.abs(x[2]) < 66), [en, ja, lat] = r.pick(T0);
      if (form === 0) {
        const [de, dj, d, dl] = r.pick(DATE.slice(0, 2)), o = lenOf(lat, dl);
        return {
          q: [`How many hours of daylight does ${en} (latitude $${lat}^\\circ$) have at ${de}, with $\\delta = ${dl}^\\circ$? Leave out the air and the size of the Sun.`, `${ja}（緯度 $${lat}^\\circ$）の、${dj}（$\\delta = ${dl}^\\circ$）の昼は何時間ですか。大気と太陽の大きさは無視します。`],
          a: { type: 'num', v: o.t, unit: HR, tol: 0.03 }, hint: ['$\\cos H = -\\tan\\varphi\\tan\\delta$, and the day has $24\\cdot H/180^\\circ$ hours.', '$\\cos H = -\\tan\\varphi\\tan\\delta$ で、昼は $24\\cdot H/180^\\circ$ 時間です。'],
          sol: [[`$\\cos H = -\\tan(${lat}^\\circ)\\tan(${dl}^\\circ) = ${f4(o.c)}$, so $H = ${f2(o.H)}^\\circ$.`, `$\\cos H = -\\tan(${lat}^\\circ)\\tan(${dl}^\\circ) = ${f4(o.c)}$ なので $H = ${f2(o.H)}^\\circ$ です。`], [`The day lasts $24\\cdot ${f2(o.H)}/180 = ${f2(o.t)}$ hours.`, `昼の長さは $24\\cdot ${f2(o.H)}/180 = ${f2(o.t)}$ 時間です。`]],
          set: { d, lat, eps: EPS },
        };
      }
      const e = r.int(5, 40), lam = r.pick([30, 45, 60, 90, 120, 135, 150, 210, 270, 300]), v = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(lam)))), day = { 30: 110, 45: 125, 60: 141, 90: 172, 120: 203, 135: 219, 150: 235, 210: 296, 270: 355, 300: 20 }[lam];
      return {
        q: [`A planet has an axis tilted by $\\varepsilon = ${e}^\\circ$. What is the declination of its sun when it has moved $\\lambda = ${lam}^\\circ$ along its yearly path from the spring equinox?`, `ある惑星の軸は $\\varepsilon = ${e}^\\circ$ 傾いています。太陽が春分点から 1 年の道に沿って $\\lambda = ${lam}^\\circ$ 進んだとき、赤緯 $\\delta$ は何度ですか。`],
        a: { type: 'num', v, unit: DG, tol: 0.06 }, hint: ['$\\sin\\delta = \\sin\\varepsilon\\sin\\lambda$.', '$\\sin\\delta = \\sin\\varepsilon\\sin\\lambda$ です。'],
        sol: [[`$\\sin\\delta = \\sin ${e}^\\circ\\cdot\\sin ${lam}^\\circ = ${f4(Math.sin(rad(e)) * Math.sin(rad(lam)))}$.`, `$\\sin\\delta = \\sin ${e}^\\circ\\cdot\\sin ${lam}^\\circ = ${f4(Math.sin(rad(e)) * Math.sin(rad(lam)))}$ です。`], [`So $\\delta = ${f2(v)}^\\circ$. It never gets past $\\pm ${e}^\\circ$.`, `よって $\\delta = ${f2(v)}^\\circ$ です。$\\pm ${e}^\\circ$ を超えることはありません。`]],
        set: { eps: e, d: day },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const dl = r.pick([8, 10, 12, 14, 15, 16, 18, 20, 21, 22]), day = { 8: 100, 10: 106, 12: 112, 14: 118, 15: 121, 16: 125, 18: 133, 20: 141, 21: 146, 22: 152 }[dl]; return {
        q: [`On a certain day the declination of the Sun is $\\delta = ${dl}^\\circ$. From which northern latitude on does the Sun stay up all day and night?`, `ある日の太陽の赤緯は $\\delta = ${dl}^\\circ$ です。北緯何度から先で、太陽が一日中沈まなくなりますか。`],
        a: { type: 'num', v: 90 - dl, unit: DG, tol: 0.06 }, hint: ['The Sun just touches the horizon at midnight when $\\cos H = -1$.', '真夜中に太陽がちょうど地平線に触れるのは $\\cos H = -1$ のときです。'],
        sol: [[`$-\\tan\\varphi\\tan\\delta = -1$ means $\\tan\\varphi = 1/\\tan ${dl}^\\circ = \\tan(90^\\circ-${dl}^\\circ)$.`, `$-\\tan\\varphi\\tan\\delta = -1$ から $\\tan\\varphi = 1/\\tan ${dl}^\\circ = \\tan(90^\\circ-${dl}^\\circ)$ です。`], [`So the limit is at $\\varphi = ${90 - dl}^\\circ$. At the solstice it reaches the polar circle at $66.6^\\circ$.`, `よって境目は $\\varphi = ${90 - dl}^\\circ$ です。至の日には $66.6^\\circ$ の極圏まで下がります。`]],
        set: { d: day, lat: 90 - dl, eps: EPS } }; }
      if (form === 1) { const h = r.int(20, 65), dl = r.pick([EPS, -EPS]), v = dl + 90 - h; return {
        q: [`At ${dl > 0 ? 'the June' : 'the December'} solstice ($\\delta = ${dl}^\\circ$) a sailor sees the noon Sun due south, $${h}^\\circ$ above the horizon. At what latitude is the ship?`, `${dl > 0 ? '6 月' : '12 月'}の至（$\\delta = ${dl}^\\circ$）の正午に、船乗りが真南に太陽を見ました。高さは $${h}^\\circ$ です。船の緯度は何度ですか。`],
        a: { type: 'num', v, unit: DG, tol: 0.06 }, hint: ['The ship is $90^\\circ-h$ north of the place where the Sun stands overhead.', '船は、太陽が真上にある場所から $90^\\circ-h$ だけ北にいます。'],
        sol: [[`The Sun is $90^\\circ-${h}^\\circ = ${90 - h}^\\circ$ from the point overhead, toward the south.`, `太陽は真上の点から南へ $90^\\circ-${h}^\\circ = ${90 - h}^\\circ$ 離れています。`], [`So $\\varphi = ${dl}^\\circ + ${90 - h}^\\circ = ${f1(v)}^\\circ$ north. Sailors found their latitude this way for centuries.`, `よって $\\varphi = ${dl}^\\circ + ${90 - h}^\\circ = ${f1(v)}^\\circ$（北緯）です。船乗りは何世紀もの間、この方法で緯度を求めました。`]],
        set: { d: dl > 0 ? 172 : 355, lat: Math.min(90, Math.round(v * 10) / 10), eps: EPS } }; }
      const t = r.pick([13, 13.5, 14, 14.5, 15, 15.5, 16, 17, 18]), H = (t / 24) * 180, v = deg(Math.atan(-Math.cos(rad(H)) / tan(EPS)));
      return {
        q: [`Somewhere north of the equator the longest day of the year has $${t}$ hours of sunlight ($\\delta = ${EPS}^\\circ$). What is the latitude?`, `赤道より北のある場所で、1 年で最も長い昼が $${t}$ 時間です（$\\delta = ${EPS}^\\circ$）。緯度は何度ですか。`],
        a: { type: 'num', v, unit: DG, tol: 0.1 }, hint: [`Half the day is the angle $H = 180^\\circ\\cdot ${t}/24$.`, `昼の半分は角度で $H = 180^\\circ\\cdot ${t}/24$ です。`],
        sol: [[`$H = ${f2(H)}^\\circ$ and $\\cos H = ${f4(Math.cos(rad(H)))}$.`, `$H = ${f2(H)}^\\circ$、$\\cos H = ${f4(Math.cos(rad(H)))}$ です。`], [`$\\tan\\varphi = -\\cos H/\\tan\\delta = ${f4(-Math.cos(rad(H)) / tan(EPS))}$, so $\\varphi = ${f1(v)}^\\circ$.`, `$\\tan\\varphi = -\\cos H/\\tan\\delta = ${f4(-Math.cos(rad(H)) / tan(EPS))}$ なので $\\varphi = ${f1(v)}^\\circ$ です。`]],
        set: { d: 172, lat: Math.round(v * 10) / 10, eps: EPS },
      };
    },
  ];

  /* ---------------- 2. phases ---------------- */
  const SYN = 29.5306, PH = [['New Moon', '新月', 0], ['First quarter', '上弦の月', 90], ['Full Moon', '満月', 180], ['Last quarter', '下弦の月', 270]];
  Q['ec-phases'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const i = r.int(0, 3), h = [['at noon, close to the Sun', '正午に、太陽のすぐ近くにあって'], ['at sunset', '日の入りのころに'], ['at midnight', '真夜中に'], ['at sunrise', '日の出のころに']][i];
        return {
          q: i === 0 ? ['At some date the Moon stands highest in the sky at noon, in the same direction as the Sun. Which phase is it?', 'ある日、月は正午に太陽と同じ方向で最も高くなります。月の形はどれですか。'] : [`On an evening or morning the Moon stands highest in the sky ${h[0]}. Which phase is it?`, `ある日、月が${h[1]}空で最も高くなります。月の形はどれですか。`],
          a: { type: 'choice', opts: PH.map((x) => [x[0], x[1]]), v: i }, hint: ['At sunset the Sun is in the west. How far from it is the point highest in the sky?', '日の入りのとき太陽は西にあります。空の最も高い点は、そこから何度離れていますか。'],
          sol: [[`The Moon is then $${PH[i][2]}^\\circ$ ahead of the Sun, counted eastward.`, `このとき月は太陽から東へ $${PH[i][2]}^\\circ$ の方向にあります。`], [`That is the phase called ${PH[i][0].toLowerCase()}.`, `この形が${PH[i][1]}です。`]],
          set: { day: Math.round((PH[i][2] / 360) * SYN * 10) / 10, view: 0 },
        };
      }
      if (form === 1) {
        const p = r.pick([30, 45, 60, 75, 90, 105, 120, 135, 150, 180]), v = (1 - Math.cos(rad(p))) / 2;
        return {
          q: [`The Moon stands $\\psi = ${p}^\\circ$ from the Sun in the sky. What share of its disc is lit?`, `月は空で太陽から $\\psi = ${p}^\\circ$ 離れています。円盤のどれだけの割合が照らされていますか。`],
          a: { type: 'num', v }, hint: ['$\\tfrac12(1-\\cos\\psi)$.', '$\\tfrac12(1-\\cos\\psi)$ です。'],
          sol: [[`$\\cos ${p}^\\circ = ${f4(Math.cos(rad(p)))}$.`, `$\\cos ${p}^\\circ = ${f4(Math.cos(rad(p)))}$ です。`], [`The lit share is $\\tfrac12(1-${pn(Math.round(1e4 * Math.cos(rad(p))) / 1e4)}) = ${f4(v)}$.`, `照らされた割合は $\\tfrac12(1-${pn(Math.round(1e4 * Math.cos(rad(p))) / 1e4)}) = ${f4(v)}$ です。`]],
          set: { day: Math.round((p / 360) * SYN * 10) / 10, view: 1 },
        };
      }
      const qs = [
        [['What makes the dark part of a half Moon dark?', '半月の暗い部分は、なぜ暗いのですか。'], [['It is the side turned away from the Sun', '太陽と反対を向いた側だから'], ['The shadow of the Earth falls on it', '地球の影が落ちているから'], ['Clouds hide it', '雲が隠しているから'], ['That side has darker rock', 'そちら側の岩が暗いから']], ['The Moon has its own day and night. The shadow of the Earth reaches it only during an eclipse of the Moon.', '月にも昼と夜があります。地球の影が月に届くのは月食のときだけです。'], { day: 7.4, view: 0 }],
        [['A sickle Moon hangs in the evening sky. What does the Earth look like from the Moon?', '夕方の空に細い月が見えます。このとき月から見た地球はどう見えますか。'], [['Almost full', 'ほとんど満ちている'], ['Also a sickle', '同じく細い'], ['Half lit', '半分だけ明るい'], ['Dark', '暗い']], ['The two phases always add up to a full disc. A thin Moon goes with a nearly full Earth, whose light makes the dark part of the Moon glow faintly.', '2 つの照らされた割合を足すと、いつも 1 になります。細い月のときの地球はほぼ満ちていて、その光で月の暗い部分がかすかに光ります。'], { day: 3, view: 2 }],
        [['Why is the month from new Moon to new Moon longer than one turn of the Moon against the stars?', '新月から新月までが、恒星に対する月の 1 周より長いのはなぜですか。'], [['The Earth has moved on, so the Sun is in a new direction', '地球が進み、太陽の方向が変わるから'], ['The Moon slows down at new Moon', '新月のとき月が遅くなるから'], ['The stars move', '恒星が動くから'], ['The Moon spins on its axis', '月が自転しているから']], ['In $27.3$ days the Sun moves on by $27^\\circ$ among the stars, and the Moon has to make up for that.', '$27.3$ 日の間に太陽は恒星の間を $27^\\circ$ 進み、月はその分も回らなければなりません。'], { day: 27.3, view: 0 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Look at the scene from outside, with the sunlight coming from one side.', '日光が一方から届く様子を、外から見てください。'], sol: [why, ['The figure shows this position.', '図でこの位置を確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.int(1, 28), p = (360 * t) / SYN, v = (1 - Math.cos(rad(p))) / 2;
        return {
          q: [`What share of the Moon is lit $${t}$ day${t > 1 ? 's' : ''} after new Moon? The cycle takes $29.53$ days.`, `新月から $${t}$ 日後、月の円盤のどれだけの割合が照らされていますか。周期は $29.53$ 日です。`],
          a: { type: 'num', v, tol: 0.003 }, hint: ['First find the angle $\\psi$ from the Sun.', 'まず太陽からの角度 $\\psi$ を求めます。'],
          sol: [[`$\\psi = 360^\\circ\\cdot ${t}/29.53 = ${f1(p)}^\\circ$.`, `$\\psi = 360^\\circ\\cdot ${t}/29.53 = ${f1(p)}^\\circ$ です。`], [`The lit share is $\\tfrac12(1-\\cos ${f1(p)}^\\circ) = ${f3(v)}$, ${p < 180 ? 'and growing' : 'and shrinking'}.`, `照らされた割合は $\\tfrac12(1-\\cos ${f1(p)}^\\circ) = ${f3(v)}$ で、${p < 180 ? '増えていくところ' : '減っていくところ'}です。`]],
          set: { day: t, view: 1 },
        };
      }
      const s = r.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9]), p = deg(Math.acos(1 - 2 * s)), v = (p / 360) * SYN;
      return {
        q: [`After new Moon, how many days pass until $${Math.round(100 * s)}\\%$ of the disc is lit for the first time? The cycle takes $29.53$ days.`, `新月のあと、円盤の $${Math.round(100 * s)}\\%$ が初めて照らされるまで何日かかりますか。周期は $29.53$ 日です。`],
        a: { type: 'num', v, unit: DAY, tol: 0.03 }, hint: ['Solve $\\tfrac12(1-\\cos\\psi) = s$ for $\\psi$.', '$\\tfrac12(1-\\cos\\psi) = s$ を $\\psi$ について解きます。'],
        sol: [[`$\\cos\\psi = 1-2\\cdot ${s} = ${f2(1 - 2 * s)}$, so $\\psi = ${f1(p)}^\\circ$.`, `$\\cos\\psi = 1-2\\cdot ${s} = ${f2(1 - 2 * s)}$ なので $\\psi = ${f1(p)}^\\circ$ です。`], [`The Moon needs $29.53\\cdot ${f1(p)}/360 = ${f2(v)}$ days for that.`, `月がそこまで進むのに $29.53\\cdot ${f1(p)}/360 = ${f2(v)}$ 日かかります。`]],
        set: { day: Math.round(v * 10) / 10, view: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const a = r.pick([5, 8, 10, 12, 15, 20, 25, 27.32, 30, 40]), b = r.pick([120, 180, 225, 300, 365.26, 400, 500, 687]), v = 1 / (1 / a - 1 / b); return {
        q: [`A moon circles its planet once in $${a}$ days, measured against the stars. The planet circles its star once in $${b}$ days, the same way round. How long is the month from new moon to new moon?`, `ある衛星は、恒星に対して $${a}$ 日で惑星を 1 周します。惑星は同じ向きに $${b}$ 日で中心の星を 1 周します。新月から次の新月まで何日ですか。`],
        a: { type: 'num', v, unit: DAY, tol: 0.02 }, hint: ['Subtract turns per day, not days.', '日数ではなく、1 日に回る割合を引き算します。'],
        sol: [[`The moon gains $\\tfrac1{${a}}-\\tfrac1{${b}} = ${n(1 / a - 1 / b, 5)}$ turns a day on its sun.`, `衛星は太陽に対して 1 日に $\\tfrac1{${a}}-\\tfrac1{${b}} = ${n(1 / a - 1 / b, 5)}$ 周ずつ進みます。`], [`One whole turn takes $1/${n(1 / a - 1 / b, 5)} = ${f2(v)}$ days.`, `1 周するには $1/${n(1 / a - 1 / b, 5)} = ${f2(v)}$ 日かかります。`]],
        set: { day: 29.5, view: 0 } }; }
      if (form === 1) { const t = r.pick([3, 5, 7.4, 10, 12, 14.8, 17, 20, 22.1, 25]), v = 6 + (24 * t) / SYN, w = v % 24; return {
        q: [`Near an equinox the Sun rises at 6:00. At what hour of the day (from $0$ to $24$) does the Moon rise $${t}$ days after new Moon? Take the cycle as $29.53$ days.`, `春分のころ、太陽は 6 時に昇ります。新月から $${t}$ 日後の月は何時に昇りますか（$0$ から $24$ で答えてください）。周期は $29.53$ 日とします。`],
        a: { type: 'num', v: w, unit: HR, tol: 0.06 }, hint: ['The sky turns by $15^\\circ$ an hour. The Moon follows the Sun by the angle $\\psi$.', '空は 1 時間に $15^\\circ$ 回ります。月は太陽より角度 $\\psi$ だけ遅れます。'],
        sol: [[`$\\psi = 360^\\circ\\cdot ${t}/29.53 = ${f1((360 * t) / SYN)}^\\circ$, a delay of $${f1((360 * t) / SYN)}/15 = ${f2((24 * t) / SYN)}$ hours.`, `$\\psi = 360^\\circ\\cdot ${t}/29.53 = ${f1((360 * t) / SYN)}^\\circ$ で、遅れは $${f1((360 * t) / SYN)}/15 = ${f2((24 * t) / SYN)}$ 時間です。`], [`The Moon rises at $6 + ${f2((24 * t) / SYN)} = ${f2(v)}$${v >= 24 ? `, that is $${f2(w)}$ after midnight` : ''}.`, `月の出は $6 + ${f2((24 * t) / SYN)} = ${f2(v)}$ 時${v >= 24 ? `、つまり翌日の $${f2(w)}$ 時` : ''}です。`]],
        set: { day: t, view: 0 } }; }
      const s1 = r.pick([116, 399, 584, 780, 378, 370]), E = 365.26, inner = s1 === 116 || s1 === 584, v = inner ? 1 / (1 / E + 1 / s1) : 1 / (1 / E - 1 / s1), nm = { 116: ['Mercury', '水星'], 584: ['Venus', '金星'], 780: ['Mars', '火星'], 399: ['Jupiter', '木星'], 378: ['Saturn', '土星'], 370: ['Uranus', '天王星'] }[s1];
      return {
        q: [`Seen from the Earth, ${nm[0]} returns to the same place beside the Sun every $${s1}$ days. ${inner ? 'It is nearer to the Sun and faster than we are.' : 'It is farther out and slower than we are.'} How long is its year? The year of the Earth has $365.26$ days.`, `地球から見ると、${nm[1]}は $${s1}$ 日ごとに太陽に対して同じ位置に戻ります。${inner ? '地球より内側にあり、速く回っています。' : '地球より外側にあり、遅く回っています。'}公転周期は何日ですか。地球の 1 年は $365.26$ 日です。`],
        a: { type: 'num', v, unit: DAY, tol: Math.max(0.1, v * 0.002) }, hint: ['It is the rule for the month again: rates subtract. Which of the two is faster?', '月の場合と同じく、回る割合の引き算です。どちらが速いでしょうか。'],
        sol: [[inner ? `The faster planet gains one turn in $${s1}$ days: $\\tfrac1T = \\tfrac1{365.26}+\\tfrac1{${s1}}$.` : `The Earth gains one turn in $${s1}$ days: $\\tfrac1T = \\tfrac1{365.26}-\\tfrac1{${s1}}$.`, inner ? `速い惑星が $${s1}$ 日で 1 周先に進むので、$\\tfrac1T = \\tfrac1{365.26}+\\tfrac1{${s1}}$ です。` : `地球が $${s1}$ 日で 1 周先に進むので、$\\tfrac1T = \\tfrac1{365.26}-\\tfrac1{${s1}}$ です。`], [`This gives $T = ${n(v, v > 1000 ? 0 : 1)}$ days.`, `よって $T = ${n(v, v > 1000 ? 0 : 1)}$ 日です。`]],
        set: { day: 27.3, view: 0 },
      };
    },
  ];

  /* ---------------- 3. eclipses ---------------- */
  const RM = 1.7374, RS = 695.7, AU = 149597.87, umb = (d) => (RM * (AU - d)) / (RS - RM);
  Q['ec-eclipse'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(357, 406), v = 2 * deg(Math.atan(RM / d));
        return {
          q: [`The Moon has the radius $1737$ km. How wide does it look, in degrees, from $${d}{,}000$ km away?`, `月の半径は $1737$ km です。$${d}{,}000$ km 離れた場所から見ると、何度の大きさに見えますか。`],
          a: { type: 'num', v, unit: DG, tol: 0.002 }, hint: ['For a small angle, width over distance gives the angle in radians.', '小さい角度では、幅を距離で割ると角度（ラジアン）になります。'],
          sol: [[`The width is $3474$ km, and $3474/${d}{,}000 = ${n(3.4748 / d, 5)}$ radians.`, `幅は $3474$ km で、$3474/${d}{,}000 = ${n(3.4748 / d, 5)}$ ラジアンです。`], [`Times $180/\\pi$ this is $${f3(v)}^\\circ$. The Sun looks about $0.533^\\circ$ wide.`, `$180/\\pi$ を掛けて $${f3(v)}^\\circ$ です。太陽は約 $0.533^\\circ$ の大きさに見えます。`]],
          set: { dist: d, view: 2 },
        };
      }
      if (form === 1) {
        const [pe, pj, R, D, u] = r.pick([['The Sun', '太陽', 695.7, 147100, 'in early January'], ['The Sun', '太陽', 695.7, 149600, 'on average'], ['The Sun', '太陽', 695.7, 152100, 'in early July']]), when = { 'in early January': '1 月の初め', 'on average': '平均', 'in early July': '7 月の初め' }[u], v = 2 * deg(Math.asin(R / D));
        return {
          q: [`${pe} has the radius $695{,}700$ km and stands $${n(D / 1000, 1)}$ million km away ${u}. How wide does it look in degrees?`, `${pj}の半径は $695{,}700$ km で、${when}の距離は $${n(D / 1000, 1)}$ 百万 km です。何度の大きさに見えますか。`],
          a: { type: 'num', v, unit: DG, tol: 0.002 }, hint: ['Divide the width by the distance and turn radians into degrees.', '幅を距離で割り、ラジアンを度に直します。'],
          sol: [[`$2\\cdot 0.6957/${n(D / 1000, 1)} = ${n((2 * R) / D, 5)}$ radians.`, `$2\\cdot 0.6957/${n(D / 1000, 1)} = ${n((2 * R) / D, 5)}$ ラジアンです。`], [`That is $${f3(v)}^\\circ$, almost the same as the Moon.`, `これは $${f3(v)}^\\circ$ で、月とほとんど同じです。`]],
          set: { view: 2, dist: 384 },
        };
      }
      const qs = [
        [['Why is there no eclipse of the Sun at most new Moons?', 'ほとんどの新月で日食が起こらないのはなぜですか。'], [['The path of the Moon is tilted, so the shadow passes above or below the Earth', '月の道が傾いていて、影が地球の上か下を通るから'], ['The Moon is too far away to have a shadow', '月が遠すぎて影ができないから'], ['The Moon is on the other side of the Earth', '月が地球の反対側にあるから'], ['The Earth turns too fast', '地球の自転が速すぎるから']], ['At the distance of the Moon a tilt of $5.1^\\circ$ is more than five Earth radii.', '月の距離では、$5.1^\\circ$ の傾きは地球の半径の 5 倍を超えます。'], { view: 0, inc: 5.15 }],
        [['At which phase can an eclipse of the Moon happen?', '月食が起こるのは、月がどの形のときですか。'], [['Full Moon', '満月'], ['New Moon', '新月'], ['First quarter', '上弦の月'], ['Any phase', 'どの形でも']], ['The Moon must be in the shadow of the Earth, on the side away from the Sun. There it is full.', '月が地球の影、つまり太陽と反対の側に入る必要があります。そこにある月は満月です。'], { view: 0 }],
        [['What would happen to eclipses if the path of the Moon had no tilt at all?', '月の道がまったく傾いていなかったら、食はどうなりますか。'], [['There would be one of the Sun at every new Moon', '新月のたびに日食が起こる'], ['There would be none', 'まったく起こらない'], ['There would be two a year', '1 年に 2 回起こる'], ['Every eclipse would be total', 'すべて皆既になる']], ['The three bodies would stand in line at every new Moon. Total or ring would still depend on the distance.', '新月のたびに 3 つの天体が一直線に並びます。皆既になるか輪になるかは、やはり距離で決まります。'], { inc: 0, view: 0 }]];
      const [q, opts, why, set] = r.pick(qs);
      return { q, a: { type: 'choice', opts, v: 0 }, hint: ['Change the tilt of the path and count the colored points.', '道の傾きを変えて、色のついた点を数えてください。'], sol: [why, ['Move the sliders to see it in the figure.', 'スライダーを動かすと図で確かめられます。']], set };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const d = r.pick([357, 360, 363, 366, 369, 372, 375, 384, 388, 392, 396, 400, 404, 406]), L0 = umb(d), g = d - 6.4, tot = L0 > g;
        return {
          q: [`The full shadow of the Moon is $${f1(L0)}$ thousand km long. The center of the Earth is $${d}$ thousand km from the Moon, and its radius is $6.4$ thousand km. What does someone right under the Moon see?`, `月の本影の長さは $${f1(L0)}$ 千 km です。月から地球の中心までは $${d}$ 千 km、地球の半径は $6.4$ 千 km です。月の真下にいる人には何が見えますか。`],
          a: { type: 'choice', opts: [['A total eclipse', '皆既日食'], ['A ring eclipse', '金環日食'], ['A partial eclipse', '部分日食'], ['No eclipse', '日食は見えない']], v: tot ? 0 : 1 }, hint: ['Does the tip of the shadow reach the ground?', '影の先端は地面に届きますか。'],
          sol: [[`The ground is $${d}-6.4 = ${f1(g)}$ thousand km from the Moon.`, `月から地面までは $${d}-6.4 = ${f1(g)}$ 千 km です。`], tot ? [`The shadow is longer, so it touches the ground and the Sun is covered completely.`, `影のほうが長いので地面に届き、太陽は完全に隠れます。`] : [`The shadow ends $${f1(g - L0)}$ thousand km before the ground, so the Moon looks smaller than the Sun and a ring is left.`, `影は地面の $${f1(g - L0)}$ 千 km 手前で終わります。月は太陽より小さく見え、輪が残ります。`]],
          set: { dist: d, view: 2 },
        };
      }
      const F = r.pick([3, 5, 8, 10, 12, 15, 18, 20, 25, 30, 40]), g = 5.2 * Math.sin(rad(F));
      return {
        q: [`At a new Moon the Moon is $F = ${F}^\\circ$ past its crossing point. How far from the center of the Earth does the axis of its shadow pass, in Earth radii? Use $\\gamma = 5.2\\sin F$.`, `ある新月のとき、月は交点から $F = ${F}^\\circ$ 進んでいます。影の軸は地球の中心からどれだけ離れて通りますか。地球の半径を単位として、$\\gamma = 5.2\\sin F$ で求めてください。`],
        a: { type: 'num', v: g, tol: 0.01 }, hint: ['Put the angle into the formula.', '角度を式に入れます。'],
        sol: [[`$\\gamma = 5.2\\cdot\\sin ${F}^\\circ = 5.2\\cdot ${f4(Math.sin(rad(F)))} = ${f2(g)}$.`, `$\\gamma = 5.2\\cdot\\sin ${F}^\\circ = 5.2\\cdot ${f4(Math.sin(rad(F)))} = ${f2(g)}$ です。`], g < 0.997 ? ['This is less than $1$: the axis meets the Earth, and somewhere the eclipse is total or a ring.', '$1$ より小さいので軸が地球に当たり、どこかで皆既か金環になります。'] : g < 1.54 ? ['This lies between $1$ and $1.54$: only the half-shadow touches the Earth, and the eclipse is partial.', '$1$ と $1.54$ の間なので、半影だけが地球に触れ、部分日食になります。'] : ['This is more than $1.54$: the whole shadow misses the Earth.', '$1.54$ より大きいので、影は地球を完全に外れます。']],
        set: { view: 0, inc: 5.15 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) { const N = r.pick([[223, 242, 'the saros', 'サロス'], [235, 255, 'the 19-year cycle', '19 年周期'], [135, 146.5, 'the tritos', 'トリトス'], [358, 388.5, 'the inex', 'イネックス']]), a = N[0] * 29.530589, b = N[1] * 27.212221, v = Math.abs((a - b) / 27.212221) * 360; return {
        q: [`In ${N[2]}, $${N[0]}$ months of $29.530589$ days are set against $${N[1]}$ turns of $27.212221$ days from crossing point to crossing point. By how many degrees has the Moon shifted along its path when the new Moon returns?`, `${N[3]}では、$29.530589$ 日の朔望月 $${N[0]}$ 回と、$27.212221$ 日の交点月 $${N[1]}$ 回を比べます。新月が戻ってきたとき、月は交点に対して道の上で何度ずれていますか（大きさ）。`],
        a: { type: 'num', v, unit: DG, tol: Math.max(0.01, v * 0.01) }, hint: ['Turn the difference in days into a part of $27.212221$ days, then into degrees.', '日数の差を $27.212221$ 日に対する割合に直し、それを角度にします。'],
        sol: [[`$${N[0]}\\cdot 29.530589 = ${n(a, 3)}$ and $${N[1]}\\cdot 27.212221 = ${n(b, 3)}$ days.`, `$${N[0]}\\cdot 29.530589 = ${n(a, 3)}$ 日、$${N[1]}\\cdot 27.212221 = ${n(b, 3)}$ 日です。`], [`The difference is $${n(Math.abs(a - b), 3)}$ days, and $360^\\circ\\cdot ${n(Math.abs(a - b), 3)}/27.212 = ${f2(v)}^\\circ$.`, `差は $${n(Math.abs(a - b), 3)}$ 日で、$360^\\circ\\cdot ${n(Math.abs(a - b), 3)}/27.212 = ${f2(v)}^\\circ$ です。`], N[1] % 1 ? ['The shift is tiny. The half turn means that the next eclipse happens at the other crossing point.', 'ずれはごくわずかです。半周の端数があるので、次の食はもう一方の交点で起こります。'] : v < 1 ? ['The shift is tiny, so the next eclipse looks much like the last.', 'ずれはごくわずかなので、次の食は前の食とよく似ています。'] : ['The shift is larger than for the saros, so such a series ends after a few eclipses.', 'サロスより大きなずれなので、この並びの食は数回で終わります。']],
        set: { view: 0, inc: 5.15 } }; }
      if (form === 1) { const a = r.pick([17, 18.6, 20, 25, 30, 12]), v = 365.256 / (1 + 1 / a) / 2; return {
        q: [`The crossing points of a moon’s path slide backward along the zodiac, once round in $${a}$ years. The year has $365.256$ days. How many days lie between two eclipse seasons?`, `ある衛星の道の交点は、黄道の上を逆向きに $${a}$ 年で 1 周します。1 年は $365.256$ 日です。食の季節から次の食の季節まで何日ですか。`],
        a: { type: 'num', v, unit: DAY, tol: 0.1 }, hint: ['The Sun and the crossing point move toward each other, so their rates add. There are two crossing points.', '太陽と交点は互いに近づくように動くので、速さを足します。交点は 2 つあります。'],
        sol: [[`In a year the Sun gains $1+\\tfrac1{${a}} = ${f4(1 + 1 / a)}$ turns on one crossing point, so it returns there after $${f1(2 * v)}$ days.`, `1 年で太陽は 1 つの交点に対して $1+\\tfrac1{${a}} = ${f4(1 + 1 / a)}$ 周進むので、$${f1(2 * v)}$ 日で同じ交点に戻ります。`], [`The other crossing point comes halfway: $${f1(2 * v)}/2 = ${f1(v)}$ days.${a === 18.6 ? ' This is the real Moon.' : ' For our Moon it is $18.6$ years and $173.3$ days.'}`, `もう 1 つの交点はその中間にあるので、$${f1(2 * v)}/2 = ${f1(v)}$ 日です。${a === 18.6 ? 'これが実際の月の値です。' : '実際の月では $18.6$ 年と $173.3$ 日です。'}`]],
        set: { view: 0 } }; }
      const x = r.pick([1.2, 1.5, 1.6, 1.8, 2, 2.4]), D = r.pick([140, 145, 149.6, 155, 160]), L0 = (x * D * 1000) / RS;
      return {
        q: [`A moon of radius $${x}$ thousand km circles a planet $${D}$ million km from a star like the Sun (radius $695.7$ thousand km). About how long is its full shadow? Take $L \\approx r D/R$.`, `半径 $${x}$ 千 km の衛星が、太陽のような星（半径 $695.7$ 千 km）から $${D}$ 百万 km 離れた惑星を回っています。本影の長さはおよそいくらですか。$L \\approx r D/R$ としてください。`],
        a: { type: 'num', v: L0, unit: KKM, tol: L0 * 0.004 }, hint: ['Similar triangles: the cone narrows from the star to the moon to the tip.', '相似な三角形を使います。円錐は星から衛星、そして先端へと細くなります。'],
        sol: [[`$L \\approx ${x}\\cdot ${n(D * 1000, 0)}/695.7 = ${f1(L0)}$ thousand km.`, `$L \\approx ${x}\\cdot ${n(D * 1000, 0)}/695.7 = ${f1(L0)}$ 千 km です。`], ['A total eclipse needs the moon to be closer to the ground than that. Our Moon only just manages it on some days.', '皆既日食になるには、衛星が地面からこれより近くになければなりません。実際の月は、日によってぎりぎり届くだけです。']],
        set: { view: 2 },
      };
    },
  ];
})();
