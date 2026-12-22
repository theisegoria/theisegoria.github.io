'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const PI = Math.PI, DEG = PI / 180, G = 22;

  /* ---------------- thrust-line-arch ---------------- */
  Q['thrust-line-arch'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const t = r.pick([0.45, 0.6, 0.75, 0.9, 1.2, 1.5]);
        return {
          q: [`A voussoir arch is $${t}$ m thick. How far either side of the center line of a joint may the line of thrust pass if the whole joint is to stay in compression? In meters, three decimals.`, `厚さ $${t}$ m の迫石アーチがあります。目地全体を圧縮に保つには、推力線は目地の中心線の両側にどこまで寄ってよいですか。m で、小数第 3 位まで答えてください。`],
          a: { type: 'num', v: t / 6, tol: 0.0006, unit: ['m', 'm'] },
          hint: ['A compressive force on a rectangular joint keeps it all in compression while it stays inside the middle third.', '長方形の目地にかかる圧縮力は、中央 3 分の 1 の内側にある間、目地全体を圧縮に保ちます。'],
          sol: [[`The middle third extends $t/6$ either side of the center: $${t}/6$.`, `中央 3 分の 1 は中心の両側に $t/6$ ずつ広がるので、$${t}/6$ です。`], [`$${n(t / 6, 3)}$ m; beyond that the far edge of the joint would be in tension, which masonry cannot take, so a crack opens there.`, `$${n(t / 6, 3)}$ m です。それを超えると目地の反対側の縁が引張になり、石積みはそれに耐えられないので、そこに割れ目が開きます。`]],
          set: { tR: Math.min(0.3, Math.round((t / 5) / 0.005) * 0.005) },
        };
      }
      const R = r.pick([3, 4, 5, 6, 8]), t = r.pick([0.4, 0.5, 0.6, 0.75, 0.9]), d = r.pick([1, 1.5, 2, 3]), W = PI * R * t * d * G;
      return {
        q: [`A semicircular arch has center-line radius $${R}$ m, thickness $${t}$ m and depth $${d}$ m, in stone of $22\\ \\mathrm{kN/m^3}$. What does it weigh? In kN, to the nearest kilonewton.`, `中心線の半径 $${R}$ m、厚さ $${t}$ m、奥行き $${d}$ m の半円アーチを、$22\\ \\mathrm{kN/m^3}$ の石で造ります。重さはいくらですか。kN で、1 kN の位まで答えてください。`],
        a: { type: 'num', v: W, tol: 0.6, unit: ['kN', 'kN'] },
        hint: ['The volume is the center-line length $\\pi R$ times the cross-section $td$.', '体積は、中心線の長さ $\\pi R$ に断面積 $td$ を掛けたものです。'],
        sol: [[`Volume $= \\pi \\times ${R} \\times ${t} \\times ${d} = ${n(PI * R * t * d, 3)}\\ \\mathrm{m^3}$.`, `体積は $\\pi \\times ${R} \\times ${t} \\times ${d} = ${n(PI * R * t * d, 3)}\\ \\mathrm{m^3}$ です。`], [`$W = 22 \\times ${n(PI * R * t * d, 3)} = ${n(W, 0)}$ kN.`, `$W = 22 \\times ${n(PI * R * t * d, 3)} = ${n(W, 0)}$ kN です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const w = r.step(20, 120, 5), Lb = r.step(6, 30, 1), f = r.step(1.5, 8, 0.5), H = (w * Lb * Lb) / (8 * f);
        return {
          q: [`An arch of span $${Lb}$ m and rise $${f}$ m carries a load of $${w}$ kN per meter of span, spread evenly. If its line of thrust is the funicular parabola through the springings and the crown, what is the horizontal thrust? In kN, to the nearest kilonewton.`, `スパン $${Lb}$ m、ライズ $${f}$ m のアーチが、スパン 1 m あたり $${w}$ kN の等分布荷重を受けます。推力線が起拱点と頂部を通る放物線の連力図なら、水平推力はいくらですか。kN で、1 kN の位まで答えてください。`],
          a: { type: 'num', v: H, tol: 0.6, unit: ['kN', 'kN'] },
          hint: ['Take moments about the crown for one half: $H f = (wL/2)(L/2) - (wL/2)(L/4)$.', '半分について頂部まわりのモーメントをとります：$H f = (wL/2)(L/2) - (wL/2)(L/4)$。'],
          sol: [['Moments about the crown give $Hf = wL^2/8$.', '頂部まわりのモーメントから $Hf = wL^2/8$ です。'], [`$H = ${w} \\times ${Lb}^2/(8 \\times ${f}) = ${n(H, 0)}$ kN: halve the rise and the thrust doubles.`, `$H = ${w} \\times ${Lb}^2/(8 \\times ${f}) = ${n(H, 0)}$ kN です。ライズを半分にすると推力は 2 倍になります。`]],
        };
      }
      if (form === 1) {
        const t = r.pick([0.6, 0.75, 0.9, 1.2]), off = r.pick([0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35]) * t, sgn = r.sign(), e = (sgn * off) / (t / 2);
        return {
          q: [`At one joint of an arch $${t}$ m thick, the line of thrust passes $${n(off, 3)}$ m ${sgn > 0 ? 'above' : 'below'} the center of the joint (towards the ${sgn > 0 ? 'extrados' : 'intrados'}). What is $e/(t/2)$, with $+1$ at the extrados? Three decimals.`, `厚さ $${t}$ m のアーチのある目地で、推力線は目地の中心から${sgn > 0 ? '外輪' : '内輪'}の側へ $${n(off, 3)}$ m 寄ったところを通ります。外輪を $+1$ として、$e/(t/2)$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: e, tol: 0.0006 },
          hint: ['Divide the offset by half the thickness and give it a sign.', '寄りを厚さの半分で割り、符号をつけます。'],
          sol: [[`$e/(t/2) = ${sgn > 0 ? '' : '-'}${n(off, 3)}/${n(t / 2, 3)} = ${n(e, 3)}$.`, `$e/(t/2) = ${sgn > 0 ? '' : '-'}${n(off, 3)}/${n(t / 2, 3)} = ${n(e, 3)}$ です。`], [Math.abs(e) <= 1 / 3 + 1e-9 ? 'Inside the middle third, so the whole joint is compressed.' : 'Outside the middle third: part of the joint opens, though the arch is still safe as long as $|e| < 1$ everywhere.', Math.abs(e) <= 1 / 3 + 1e-9 ? '中央 3 分の 1 の内側なので、目地全体が圧縮されています。' : '中央 3 分の 1 の外側なので目地の一部が開きますが、どこでも $|e| < 1$ である限りアーチは安全です。']],
        };
      }
      const Lb = r.step(4, 20, 1), tm = 0.1075 * (Lb / 2);
      return {
        q: [`Milankovitch showed that a semicircular arch carrying only its own weight needs $t/R \\ge 0.1075$. How thick must a semicircular arch of span $${Lb}$ m be, at least? In meters, three decimals.`, `ミランコヴィッチは、自重だけを受ける半円アーチには $t/R \\ge 0.1075$ が必要であることを示しました。スパン $${Lb}$ m の半円アーチは、少なくともどれだけの厚さが必要ですか。m で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: tm, tol: 0.0006, unit: ['m', 'm'] },
        hint: ['$R$ is the center-line radius, half the span.', '$R$ は中心線の半径で、スパンの半分です。'],
        sol: [[`$R = ${Lb}/2 = ${n(Lb / 2, 1)}$ m, so $t \\ge 0.1075 \\times ${n(Lb / 2, 1)}$.`, `$R = ${Lb}/2 = ${n(Lb / 2, 1)}$ m なので $t \\ge 0.1075 \\times ${n(Lb / 2, 1)}$ です。`], [`$t = ${n(tm, 3)}$ m. Real arches are two or three times thicker: that ratio is Heyman's geometric factor of safety.`, `$t = ${n(tm, 3)}$ m です。実際のアーチは 2、3 倍厚く、その比がヘイマンの幾何学的安全率です。`]],
        set: { shape: 0, P: 0, tR: 0.11 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const L2 = r.step(8, 24, 2), f = r.step(2, 6, 0.5), c = (4 * f) / (L2 * L2);
        return {
          q: [`An arch of span $${L2}$ m and rise $${f}$ m carries a load spread evenly along its span. Write its funicular line of thrust $y(x)$, with $x$ measured from the crown and $y$ the height above the springings.`, `スパン $${L2}$ m、ライズ $${f}$ m のアーチが、スパンに沿った等分布荷重を受けます。頂部から測った $x$ と、起拱点からの高さ $y$ を使って、連力図の推力線 $y(x)$ を書いてください。`],
          a: { type: 'expr', v: `${f}*(1-4*x^2/${L2 * L2})`, vars: ['x'], dom: { x: [-L2 / 2 + 0.5, L2 / 2 - 0.5] }, lhs: ['$y =$', '$y =$'] },
          hint: ['$Hy\'\' = -w$ gives a parabola; fix it by $y(0) = f$ and $y(\\pm L/2) = 0$.', '$Hy\'\' = -w$ から放物線になります。$y(0) = f$、$y(\\pm L/2) = 0$ で決めます。'],
          sol: [['The parabola symmetric about the crown is $y = f - cx^2$.', '頂部について対称な放物線は $y = f - cx^2$ です。'], [`$y(${L2 / 2}) = 0$ gives $c = 4f/L^2 = ${n(c, 4)}$, so $y = ${f}\\,(1 - 4x^2/${L2 * L2})$.`, `$y(${L2 / 2}) = 0$ から $c = 4f/L^2 = ${n(c, 4)}$ で、$y = ${f}\\,(1 - 4x^2/${L2 * L2})$ です。`], ['A uniformly loaded chain hangs in exactly this curve upside down; under its own weight along its length it would be a catenary instead.', '等分布荷重を受ける鎖は、ちょうどこの曲線を上下逆にした形に垂れます。長さに沿った自重だけならカテナリーになります。']],
        };
      }
      if (form === 1) {
        const w = r.step(20, 100, 5), Lb = r.step(8, 24, 1), H = r.step(100, 900, 10), f = (w * Lb * Lb) / (8 * H);
        return {
          q: [`The abutments of an arch of span $${Lb}$ m can resist a horizontal thrust of at most $${H}$ kN. With $${w}$ kN per meter of span spread evenly, what is the least rise the arch needs? In meters, two decimals.`, `スパン $${Lb}$ m のアーチの橋台は、最大 $${H}$ kN の水平推力にしか耐えられません。スパン 1 m あたり $${w}$ kN の等分布荷重のとき、アーチに必要な最小のライズはいくらですか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: f, tol: 0.006, unit: ['m', 'm'] },
          hint: ['Invert $H = wL^2/8f$.', '$H = wL^2/8f$ を逆に解きます。'],
          sol: [[`$f = wL^2/(8H) = ${w} \\times ${Lb}^2/(8 \\times ${H})$.`, `$f = wL^2/(8H) = ${w} \\times ${Lb}^2/(8 \\times ${H})$ です。`], [`$f = ${n(f, 2)}$ m. Flat arches thrust hard: that is why a shallow bridge needs massive abutments.`, `$f = ${n(f, 2)}$ m です。平たいアーチは強く押すので、浅い橋には巨大な橋台が必要です。`]],
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k === 0 ? 'A point load near the haunch brings a voussoir arch down. How many hinges form, and where?' : 'A semicircular arch that is just too thin collapses under its own weight. What does its mechanism look like?', k === 0 ? '腰の近くの集中荷重で迫石アーチが崩れます。ヒンジはいくつ、どこにできますか。' : 'わずかに薄すぎる半円アーチが自重で崩れます。その機構はどのような形ですか。'],
        a: { type: 'choice', opts: k === 0 ? [['four, alternating between intrados and extrados', '4 つで、内輪と外輪に交互にできる'], ['two, both at the extrados', '2 つで、どちらも外輪にできる'], ['three, all at the intrados', '3 つで、すべて内輪にできる'], ['one, under the load', '荷重の真下に 1 つ']] : [['five hinges, symmetric: crown, both haunches and both springings, alternating', '左右対称な 5 つのヒンジ：頂部、両方の腰、両方の起拱点に交互にできる'], ['four hinges on one side only', '片側だけに 4 つのヒンジ'], ['a single crack at the crown', '頂部の 1 本の割れ目'], ['the stones crush at the springings', '起拱点で石が圧壊する']], v: 0 },
        hint: ['A chain of rigid blocks needs enough hinges to become a mechanism with one degree of freedom, and each hinge forms where the line of thrust touches an edge.', '剛体のブロックの連なりが 1 自由度の機構になるには、十分な数のヒンジが必要で、各ヒンジは推力線が縁に触れる場所にできます。'],
        sol: k === 0 ? [['An arch fixed at both springings needs four hinges to move as a four-bar linkage.', '両端の起拱点で固定されたアーチは、4 節リンクとして動くのに 4 つのヒンジを必要とします。'], ['The line of thrust swings from one face to the other between them, so they alternate between intrados and extrados.', '推力線はその間で一方の面から他方の面へ振れるので、ヒンジは内輪と外輪に交互にできます。']] : [['By symmetry the line touches the extrados at the crown, the intrados at both haunches about $54.5^\\circ$ from the crown, and the extrados at both springings.', '対称性から、推力線は頂部で外輪に、頂部から約 $54.5^\\circ$ の両方の腰で内輪に、両方の起拱点で外輪に触れます。'], ['Five hinges in a symmetric pattern let the two halves fold in together.', '対称な 5 つのヒンジによって、両半分が一緒に内側へ折れ込みます。']],
        set: k === 0 ? { shape: 0, tR: 0.15, P: 0.25, xp: -0.5 } : { shape: 0, P: 0, tR: 0.1 },
      };
    },
  ];

  /* ---------------- dome-hoops ---------------- */
  Q['dome-hoops'] = [
    (r) => {
      const form = r.int(0, 1), R = r.step(8, 30, 1), t = r.pick([0.6, 0.8, 1, 1.2, 1.5]), w = G * t;
      if (form === 0) {
        const at = r.int(0, 1), N = at ? -w * R : -w * R / 2;
        return {
          q: [`A hemispherical masonry dome of radius $${R}$ m is $${t}$ m thick ($22\\ \\mathrm{kN/m^3}$). What is the meridional force $N_\\varphi$ at the ${at ? 'base' : 'crown'}? In kN/m, negative for compression.`, `半径 $${R}$ m、厚さ $${t}$ m の半球形の石造ドーム（$22\\ \\mathrm{kN/m^3}$）があります。${at ? '基部' : '頂部'}での子午線方向の力 $N_\\varphi$ はいくらですか。kN/m で、圧縮を負として答えてください。`],
          a: { type: 'num', v: N, tol: 0.6, unit: ['kN/m', 'kN/m'] },
          hint: ['$N_\\varphi = -wR/(1 + \\cos\\varphi)$ with $w = \\gamma t$.', '$N_\\varphi = -wR/(1 + \\cos\\varphi)$ で、$w = \\gamma t$ です。'],
          sol: [[`$w = 22 \\times ${t} = ${n(w, 1)}\\ \\mathrm{kN/m^2}$.`, `$w = 22 \\times ${t} = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ です。`], [`At the ${at ? 'base' : 'crown'} $\\cos\\varphi = ${at ? 0 : 1}$, so $N_\\varphi = -${n(w, 1)} \\times ${R}/${at ? 1 : 2} = ${n(N, 1)}$ kN/m.`, `${at ? '基部' : '頂部'}では $\\cos\\varphi = ${at ? 0 : 1}$ なので、$N_\\varphi = -${n(w, 1)} \\times ${R}/${at ? 1 : 2} = ${n(N, 1)}$ kN/m です。`]],
        };
      }
      const s = (w * R) / t / 1000;
      return {
        q: [`At the base of a hemispherical dome of radius $${R}$ m and thickness $${t}$ m ($22\\ \\mathrm{kN/m^3}$), the hoop force is $N_\\theta = wR$. What tensile stress is that? In MPa, three decimals.`, `半径 $${R}$ m、厚さ $${t}$ m の半球ドーム（$22\\ \\mathrm{kN/m^3}$）の基部では、周方向の力は $N_\\theta = wR$ です。引張応力はいくらですか。MPa で、小数第 3 位まで答えてください。`],
        a: { type: 'num', v: s, tol: 0.0006, unit: ['MPa', 'MPa'] },
        hint: ['Stress is force per meter divided by the thickness; $w/t = \\gamma$.', '応力は 1 m あたりの力を厚さで割ったもので、$w/t = \\gamma$ です。'],
        sol: [[`$N_\\theta/t = \\gamma R = 22 \\times ${R} = ${22 * R}\\ \\mathrm{kN/m^2}$.`, `$N_\\theta/t = \\gamma R = 22 \\times ${R} = ${22 * R}\\ \\mathrm{kN/m^2}$ です。`], [`That is $${n(s, 3)}$ MPa, independent of the thickness, and more than lime mortar can hold: thickening a dome does not stop it cracking.`, `$${n(s, 3)}$ MPa で、厚さによらず、石灰モルタルが耐えられる値を超えています。ドームを厚くしてもひび割れは止まりません。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2), R = r.step(10, 25, 1), t = r.pick([0.8, 1, 1.2]), w = G * t;
      if (form === 0) {
        const ph = r.pick([20, 30, 40, 60, 70, 80]), c = Math.cos(ph * DEG), Nth = w * R * (1 / (1 + c) - c);
        return {
          q: [`In a hemispherical dome with $w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ and $R = ${R}$ m, what is the hoop force $N_\\theta$ at $${ph}^\\circ$ from the crown? In kN/m, positive for tension, to the nearest kN/m.`, `$w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$、$R = ${R}$ m の半球ドームで、頂部から $${ph}^\\circ$ での周方向の力 $N_\\theta$ はいくらですか。kN/m で、引張を正とし、1 kN/m の位まで答えてください。`],
          a: { type: 'num', v: Nth, tol: 0.6, unit: ['kN/m', 'kN/m'] },
          hint: ['$N_\\theta = wR\\,(1/(1 + \\cos\\varphi) - \\cos\\varphi)$.', '$N_\\theta = wR\\,(1/(1 + \\cos\\varphi) - \\cos\\varphi)$ です。'],
          sol: [[`$\\cos${ph}^\\circ = ${n(c, 4)}$, so the bracket is $${n(1 / (1 + c), 4)} - ${n(c, 4)} = ${n(1 / (1 + c) - c, 4)}$.`, `$\\cos${ph}^\\circ = ${n(c, 4)}$ なので、かっこの中は $${n(1 / (1 + c), 4)} - ${n(c, 4)} = ${n(1 / (1 + c) - c, 4)}$ です。`], [`$N_\\theta = ${n(w * R, 1)} \\times ${n(1 / (1 + c) - c, 4)} = ${n(Nth, 0)}$ kN/m, ${Nth > 0 ? 'tension: below 51.8 degrees the hoops are stretched' : 'compression: above 51.8 degrees the hoops are squeezed'}.`, `$N_\\theta = ${n(w * R, 1)} \\times ${n(1 / (1 + c) - c, 4)} = ${n(Nth, 0)}$ kN/m で、${Nth > 0 ? '引張です。51.8 度より下では輪は引き伸ばされます' : '圧縮です。51.8 度より上では輪は締めつけられます'}。`]],
          set: { phi0: 0, PL: 0, phiB: 90 },
        };
      }
      if (form === 1) {
        const pb = r.pick([40, 50, 60, 70, 80, 90]), W = 2 * PI * R * R * w * (1 - Math.cos(pb * DEG));
        return {
          q: [`A spherical dome of radius $${R}$ m with $w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ extends from the crown to $${pb}^\\circ$. What does it weigh? In MN, two decimals.`, `半径 $${R}$ m、$w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ の球形ドームが、頂部から $${pb}^\\circ$ まで広がっています。重さはいくらですか。MN で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: W / 1000, tol: 0.006, unit: ['MN', 'MN'] },
          hint: ['The area of a spherical cap is $2\\pi R^2(1 - \\cos\\varphi_b)$.', '球冠の面積は $2\\pi R^2(1 - \\cos\\varphi_b)$ です。'],
          sol: [[`Area $= 2\\pi \\times ${R}^2 \\times (1 - \\cos${pb}^\\circ) = ${n(2 * PI * R * R * (1 - Math.cos(pb * DEG)), 1)}\\ \\mathrm{m^2}$.`, `面積は $2\\pi \\times ${R}^2 \\times (1 - \\cos${pb}^\\circ) = ${n(2 * PI * R * R * (1 - Math.cos(pb * DEG)), 1)}\\ \\mathrm{m^2}$ です。`], [`$W = ${n(w, 1)} \\times$ area $= ${n(W / 1000, 2)}$ MN.`, `$W = ${n(w, 1)} \\times$ 面積 $= ${n(W / 1000, 2)}$ MN です。`]],
          set: pb >= 45 ? { phiB: pb, phi0: 0, PL: 0 } : undefined,
        };
      }
      const ph = r.pick([30, 40, 50, 60, 70]), c = Math.cos(ph * DEG), Nphi = -w * R / (1 + c), W = 2 * PI * R * R * w * (1 - c);
      return {
        q: [`Check the meridional force by equilibrium: the cap above $${ph}^\\circ$ of a dome with $R = ${R}$ m and $w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ weighs $${n(W, 0)}$ kN. What vertical force per meter must the ring at $${ph}^\\circ$ supply? In kN/m, to the nearest kN/m.`, `つり合いから子午線方向の力を確かめます。$R = ${R}$ m、$w = ${n(w, 1)}\\ \\mathrm{kN/m^2}$ のドームで、$${ph}^\\circ$ より上のキャップの重さは $${n(W, 0)}$ kN です。$${ph}^\\circ$ の輪は、1 m あたりどれだけの鉛直力を出さなければなりませんか。kN/m で、1 kN/m の位まで答えてください。`],
        a: { type: 'num', v: W / (2 * PI * R * Math.sin(ph * DEG)), tol: 0.6, unit: ['kN/m', 'kN/m'] },
        hint: ['Spread the weight round the ring, whose length is $2\\pi R\\sin\\varphi$.', '重さを、長さ $2\\pi R\\sin\\varphi$ の輪のまわりに分けます。'],
        sol: [[`Ring length $= 2\\pi \\times ${R} \\times \\sin${ph}^\\circ = ${n(2 * PI * R * Math.sin(ph * DEG), 2)}$ m.`, `輪の長さは $2\\pi \\times ${R} \\times \\sin${ph}^\\circ = ${n(2 * PI * R * Math.sin(ph * DEG), 2)}$ m です。`], [`$${n(W, 0)}/${n(2 * PI * R * Math.sin(ph * DEG), 2)} = ${n(W / (2 * PI * R * Math.sin(ph * DEG)), 0)}$ kN/m, which is $|N_\\varphi|\\sin\\varphi$ with $N_\\varphi = ${n(Nphi, 0)}$ kN/m.`, `$${n(W, 0)}/${n(2 * PI * R * Math.sin(ph * DEG), 2)} = ${n(W / (2 * PI * R * Math.sin(ph * DEG)), 0)}$ kN/m で、これは $N_\\varphi = ${n(Nphi, 0)}$ kN/m とした $|N_\\varphi|\\sin\\varphi$ です。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) return {
        q: ['For a hemispherical dome under its own weight, write $N_\\theta/(wR)$ as a function of $x = \\varphi$, the angle from the crown in radians.', '自重を受ける半球ドームについて、$N_\\theta/(wR)$ を、頂部からの角度 $x = \\varphi$（ラジアン）の関数として書いてください。'],
        a: { type: 'expr', v: '1/(1+cos(x)) - cos(x)', vars: ['x'], dom: { x: [0.1, 1.5] }, lhs: ['$N_\\theta/(wR) =$', '$N_\\theta/(wR) =$'] },
        hint: ['Use $N_\\varphi = -wR/(1 + \\cos\\varphi)$ and $N_\\varphi + N_\\theta = -wR\\cos\\varphi$.', '$N_\\varphi = -wR/(1 + \\cos\\varphi)$ と $N_\\varphi + N_\\theta = -wR\\cos\\varphi$ を使います。'],
        sol: [['$N_\\theta = -wR\\cos\\varphi - N_\\varphi = -wR\\cos\\varphi + wR/(1 + \\cos\\varphi)$.', '$N_\\theta = -wR\\cos\\varphi - N_\\varphi = -wR\\cos\\varphi + wR/(1 + \\cos\\varphi)$ です。'], ['So $N_\\theta/(wR) = 1/(1 + \\cos\\varphi) - \\cos\\varphi$, zero where $\\cos^2\\varphi + \\cos\\varphi = 1$, at $51.83^\\circ$.', 'したがって $N_\\theta/(wR) = 1/(1 + \\cos\\varphi) - \\cos\\varphi$ で、$\\cos^2\\varphi + \\cos\\varphi = 1$、つまり $51.83^\\circ$ で 0 になります。']],
        set: { phi0: 0, PL: 0, phiB: 90 },
      };
      if (form === 1) {
        const R = r.step(10, 25, 1), w = r.pick([17.6, 22, 26.4]), pb = r.pick([30, 35, 40, 45, 50]), c = Math.cos(pb * DEG), s = Math.sin(pb * DEG), Tr = (w * R * R * s * c) / (1 + c);
        return {
          q: [`A shallow dome ($R = ${R}$ m, $w = ${w}\\ \\mathrm{kN/m^2}$) stops at $${pb}^\\circ$ from the crown, above the tension zone. Its meridians arrive inclined and push outward; what tension must a ring round the base carry? In kN, to the nearest kilonewton.`, `浅いドーム（$R = ${R}$ m、$w = ${w}\\ \\mathrm{kN/m^2}$）が、引張域より上の頂部から $${pb}^\\circ$ で終わっています。子午線は傾いて到達し、外向きに押します。基部のまわりのリングはどれだけの引張力を受けなければなりませんか。kN で、1 kN の位まで答えてください。`],
          a: { type: 'num', v: Tr, tol: 0.6, unit: ['kN', 'kN'] },
          hint: ['The outward push per meter is $|N_\\varphi|\\cos\\varphi_b$, and a ring of radius $r$ under outward load $q$ carries $T = qr$.', '1 m あたりの外向きの押しは $|N_\\varphi|\\cos\\varphi_b$ で、外向きの荷重 $q$ を受ける半径 $r$ のリングは $T = qr$ を受けます。'],
          sol: [[`$|N_\\varphi| = wR/(1 + \\cos${pb}^\\circ) = ${n((w * R) / (1 + c), 1)}$ kN/m, whose horizontal part is $${n((w * R * c) / (1 + c), 1)}$ kN/m.`, `$|N_\\varphi| = wR/(1 + \\cos${pb}^\\circ) = ${n((w * R) / (1 + c), 1)}$ kN/m で、その水平成分は $${n((w * R * c) / (1 + c), 1)}$ kN/m です。`], [`The base ring has radius $R\\sin${pb}^\\circ = ${n(R * s, 2)}$ m, so $T = ${n(Tr, 0)}$ kN: the hoop tension the dome avoided is collected in the ring.`, `基部のリングの半径は $R\\sin${pb}^\\circ = ${n(R * s, 2)}$ m なので、$T = ${n(Tr, 0)}$ kN です。ドームが避けた周方向の引張は、リングに集められます。`]],
        };
      }
      const k = r.int(0, 1);
      return {
        q: [k === 0 ? 'Masonry has almost no tensile strength. What happens to a hemispherical masonry dome below about 52° from the crown?' : 'Why did builders put iron chains or rings round the bases of large domes?', k === 0 ? '石積みにはほとんど引張強度がありません。半球形の石造ドームの、頂部から約 52° より下では何が起こりますか。' : '建設者たちが大きなドームの基部に鉄の鎖やリングを回したのはなぜですか。'],
        a: { type: 'choice', opts: k === 0 ? [['it cracks along the meridians and stands as a ring of arches', '子午線に沿ってひび割れ、アーチの輪として立つ'], ['it crushes in the hoop direction', '周方向に圧壊する'], ['nothing: hoops are in compression everywhere', '何も起こらない。輪はどこでも圧縮されている'], ['it cracks along the hoops and slides', '輪に沿ってひび割れ、滑る']] : [['to carry the hoop tension that the lower courses cannot', '下部の段が受けられない周方向の引張を受けるため'], ['to stop the meridians buckling', '子午線の座屈を防ぐため'], ['to hold the lantern up', 'ランタンを支えるため'], ['for decoration only', '装飾のためだけ']], v: 0 },
        hint: ['Below $51.8^\\circ$ the hoop force of a membrane dome is tensile.', '$51.8^\\circ$ より下では、膜ドームの周方向の力は引張です。'],
        sol: [['The hoops would have to stretch, and mortar joints open instead, along the meridians.', '輪は引き伸ばされなければなりませんが、代わりに子午線に沿ってモルタルの目地が開きます。'], [k === 0 ? 'The slices between cracks act as independent arches leaning on the uncracked cap, which is how Poleni analyzed St Peter\'s in 1748.' : 'A chain round the base supplies the missing tension and keeps the lower dome from spreading; St Peter\'s in Rome needed new ones in 1743.', k === 0 ? 'ひび割れの間の房は、ひび割れていないキャップにもたれかかる独立したアーチとしてはたらきます。1748 年にポレーニはこのようにサン・ピエトロ大聖堂を解析しました。' : '基部の鎖が足りない引張を補い、ドームの下部が広がるのを防ぎます。ローマのサン・ピエトロ大聖堂は 1743 年に新しい鎖を必要としました。']],
        set: k === 0 ? { mode: 1, phi0: 0, PL: 0, phiB: 90 } : { mode: 0, phiB: 90 },
      };
    },
  ];

  /* ---------------- flying-buttress ---------------- */
  Q['flying-buttress'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Wv = r.step(300, 900, 50), s = r.step(8, 16, 1), f = r.step(3, 9, 0.5), H = (Wv * s) / (8 * f);
        return {
          q: [`A vault weighing $${Wv}$ kN per bay spans a $${s}$ m nave with a rise of $${f}$ m. Treating its section as a funicular arch, what horizontal thrust does it exert? In kN, to the nearest kilonewton.`, `ベイあたり $${Wv}$ kN のヴォールトが、ライズ $${f}$ m で $${s}$ m の身廊に架かっています。断面を連力図のアーチとみなすと、水平推力はいくらですか。kN で、1 kN の位まで答えてください。`],
          a: { type: 'num', v: H, tol: 0.6, unit: ['kN', 'kN'] },
          hint: ['$H = W_v s/(8f)$.', '$H = W_v s/(8f)$ です。'],
          sol: [[`$H = ${Wv} \\times ${s}/(8 \\times ${f})$.`, `$H = ${Wv} \\times ${s}/(8 \\times ${f})$ です。`], [`$H = ${n(H, 0)}$ kN.`, `$H = ${n(H, 0)}$ kN です。`]],
          set: s === 12 && Wv === 600 ? { f } : undefined,
        };
      }
      const a = r.pick([1, 1.2, 1.4, 1.6]), h = r.step(1, 12, 0.5), Wp = G * a * a * h;
      return {
        q: [`A stone pinnacle of square section $${a}$ m by $${a}$ m stands $${h}$ m tall ($22\\ \\mathrm{kN/m^3}$). What does it weigh? In kN, to the nearest kilonewton.`, `断面 $${a}$ m 角、高さ $${h}$ m の石のピナクル（$22\\ \\mathrm{kN/m^3}$）があります。重さはいくらですか。kN で、1 kN の位まで答えてください。`],
        a: { type: 'num', v: Wp, tol: 0.6, unit: ['kN', 'kN'] },
        hint: ['Volume times unit weight.', '体積に単位体積重量を掛けます。'],
        sol: [[`Volume $= ${a}^2 \\times ${h} = ${n(a * a * h, 3)}\\ \\mathrm{m^3}$.`, `体積は $${a}^2 \\times ${h} = ${n(a * a * h, 3)}\\ \\mathrm{m^3}$ です。`], [`$W_p = 22 \\times ${n(a * a * h, 3)} = ${n(Wp, 0)}$ kN.`, `$W_p = 22 \\times ${n(a * a * h, 3)} = ${n(Wp, 0)}$ kN です。`]],
        set: a === 1.4 && h <= 12 ? { hp: h } : undefined,
      };
    },
    (r) => {
      const form = r.int(0, 2), H = r.step(120, 260, 10), b = r.step(2.5, 4.5, 0.5), d = 2, h = 16, wz = G * b * d, hp = r.step(0, 8, 1), Wp = G * 1.96 * hp;
      if (form === 0) {
        const x = b / 2 + (H * h) / (Wp + wz * h);
        return {
          q: [`A pier $${b}$ m wide, $${d}$ m deep and $${h}$ m tall ($22\\ \\mathrm{kN/m^3}$) carries a pinnacle of $${n(Wp, 0)}$ kN and is pushed at its top by $H = ${H}$ kN. How far from its inner face does the resultant cross the base? In meters, two decimals.`, `幅 $${b}$ m、奥行き $${d}$ m、高さ $${h}$ m の控え壁（$22\\ \\mathrm{kN/m^3}$）が $${n(Wp, 0)}$ kN のピナクルを載せ、頂部を $H = ${H}$ kN で押されています。合力は内側の面からどれだけのところで基部を横切りますか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 0.006, unit: ['m', 'm'] },
          hint: ['$x = b/2 + Hh/V$, with $V$ the pier plus the pinnacle.', '$x = b/2 + Hh/V$ で、$V$ は控え壁とピナクルの重さの合計です。'],
          sol: [[`$V = 22 \\times ${b} \\times ${d} \\times ${h} + ${n(Wp, 0)} = ${n(Wp + wz * h, 0)}$ kN.`, `$V = 22 \\times ${b} \\times ${d} \\times ${h} + ${n(Wp, 0)} = ${n(Wp + wz * h, 0)}$ kN です。`], [`$x = ${n(b / 2, 2)} + ${H} \\times ${h}/${n(Wp + wz * h, 0)} = ${n(x, 2)}$ m, that is $${n(x / b, 3)}\\,b$: ${x > b ? 'outside the base, so the pier overturns' : x > (2 * b) / 3 ? 'inside the base but outside the middle third' : 'inside the middle third'}.`, `$x = ${n(b / 2, 2)} + ${H} \\times ${h}/${n(Wp + wz * h, 0)} = ${n(x, 2)}$ m で、$${n(x / b, 3)}\\,b$ です。${x > b ? '基部の外なので、控え壁は倒れます' : x > (2 * b) / 3 ? '基部の内側ですが、中央 3 分の 1 の外です' : '中央 3 分の 1 の内側です'}。`]],
          set: { b, hp },
        };
      }
      if (form === 1) {
        const ratio = H / (Wp + wz);
        return {
          q: [`The flyer pushes a pier ($${b}$ m by $${d}$ m section, $22\\ \\mathrm{kN/m^3}$) with $H = ${H}$ kN. On the bed $1$ m below, with a $${n(Wp, 0)}$ kN pinnacle on top, what is the ratio $H/V$? Three decimals.`, `フライング・バットレスが、断面 $${b}$ m × $${d}$ m の控え壁（$22\\ \\mathrm{kN/m^3}$）を $H = ${H}$ kN で押しています。上に $${n(Wp, 0)}$ kN のピナクルが載っているとき、1 m 下の目地での比 $H/V$ はいくらですか。小数第 3 位まで答えてください。`],
          a: { type: 'num', v: ratio, tol: 0.0006 },
          hint: ['$V$ is the pinnacle plus one meter of pier.', '$V$ はピナクルと控え壁 1 m 分の重さです。'],
          sol: [[`$V = ${n(Wp, 0)} + 22 \\times ${b} \\times ${d} \\times 1 = ${n(Wp + wz, 0)}$ kN.`, `$V = ${n(Wp, 0)} + 22 \\times ${b} \\times ${d} \\times 1 = ${n(Wp + wz, 0)}$ kN です。`], [`$H/V = ${H}/${n(Wp + wz, 0)} = ${n(ratio, 3)}$, ${ratio > 0.6 ? 'more than a friction coefficient of 0.6: the top courses would slide' : 'below 0.6, so friction holds'}.`, `$H/V = ${H}/${n(Wp + wz, 0)} = ${n(ratio, 3)}$ で、${ratio > 0.6 ? '摩擦係数 0.6 を超えるので、上の段は滑ります' : '0.6 より小さいので、摩擦が支えます'}。`]],
          set: H === 180 ? { b, hp } : undefined,
        };
      }
      const FS = ((Wp + wz * h) * (b / 2)) / (H * h);
      return {
        q: [`What is the factor of safety against overturning, $V\\,(b/2)/(Hh)$ about the outer toe, for a pier $${b}$ m wide, $${d}$ m deep and $${h}$ m tall ($22\\ \\mathrm{kN/m^3}$) with a $${n(Wp, 0)}$ kN pinnacle, pushed at the top by $${H}$ kN? Two decimals.`, `幅 $${b}$ m、奥行き $${d}$ m、高さ $${h}$ m の控え壁（$22\\ \\mathrm{kN/m^3}$）が $${n(Wp, 0)}$ kN のピナクルを載せ、頂部を $${H}$ kN で押されています。外側の端まわりの転倒に対する安全率 $V\\,(b/2)/(Hh)$ はいくらですか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: FS, tol: 0.006 },
        hint: ['Restoring moment: the whole weight acting at the middle of the base; overturning moment: the thrust times the height.', '復元モーメントは基部の中央に作用する全重量、転倒モーメントは推力に高さを掛けたものです。'],
        sol: [[`$V = ${n(Wp + wz * h, 0)}$ kN, restoring moment $${n((Wp + wz * h) * b / 2, 0)}$ kN m; overturning $${H} \\times ${h} = ${H * h}$ kN m.`, `$V = ${n(Wp + wz * h, 0)}$ kN、復元モーメントは $${n((Wp + wz * h) * b / 2, 0)}$ kN m、転倒モーメントは $${H} \\times ${h} = ${H * h}$ kN m です。`], [`Factor of safety $= ${n(FS, 2)}$.`, `安全率は $${n(FS, 2)}$ です。`]],
        set: { b, hp },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const H = r.step(120, 260, 10), b = r.step(2.5, 4.5, 0.5), wz = G * b * 2, mu = r.pick([0.5, 0.6, 0.7]), Wp = Math.max(0, H / mu - wz), hp = Wp / (G * 1.96);
        return {
          q: [`A pier $${b}$ m by $2$ m in section ($22\\ \\mathrm{kN/m^3}$) is pushed at its top by $${H}$ kN. With friction coefficient $${mu}$, how tall a pinnacle of $1.4$ m square section is needed so the bed $1$ m below the push does not slide? In meters, two decimals (0 if none is needed).`, `断面 $${b}$ m × $2$ m の控え壁（$22\\ \\mathrm{kN/m^3}$）が、頂部を $${H}$ kN で押されています。摩擦係数を $${mu}$ とすると、押される位置から 1 m 下の目地が滑らないためには、断面 $1.4$ m 角のピナクルの高さはいくら必要ですか。m で、小数第 2 位まで答えてください（不要なら 0）。`],
          a: { type: 'num', v: hp, tol: 0.006, unit: ['m', 'm'] },
          hint: ['Require $H \\le \\mu V$ with $V$ = pinnacle + one meter of pier.', '$V$ をピナクルと控え壁 1 m 分として、$H \\le \\mu V$ を要求します。'],
          sol: [[`$V \\ge H/\\mu = ${n(H / mu, 1)}$ kN, and one meter of pier gives $${n(wz, 0)}$ kN.`, `$V \\ge H/\\mu = ${n(H / mu, 1)}$ kN で、控え壁 1 m 分は $${n(wz, 0)}$ kN です。`], [`The pinnacle must supply $${n(Wp, 1)}$ kN, that is $${n(Wp, 1)}/(22 \\times 1.96) = ${n(hp, 2)}$ m of stone.`, `ピナクルは $${n(Wp, 1)}$ kN を補わなければならず、それは $${n(Wp, 1)}/(22 \\times 1.96) = ${n(hp, 2)}$ m の石です。`]],
          set: hp <= 12 && b <= 5 ? { b, hp: Math.round(hp * 4) / 4 } : undefined,
        };
      }
      if (form === 1) {
        const H = r.step(120, 260, 10), d = 2, bmin = Math.sqrt((6 * H) / (G * d));
        return {
          q: [`With no pinnacle, how wide must a pier $2$ m deep ($22\\ \\mathrm{kN/m^3}$) be for the resultant of a top thrust $H = ${H}$ kN and its own weight to stay inside the middle third of its base, whatever its height? In meters, two decimals.`, `ピナクルがないとき、奥行き $2$ m の控え壁（$22\\ \\mathrm{kN/m^3}$）は、頂部の推力 $H = ${H}$ kN と自重の合力が、高さによらず基部の中央 3 分の 1 の内側にとどまるには、どれだけの幅が必要ですか。m で、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: bmin, tol: 0.006, unit: ['m', 'm'] },
          hint: ['With weight $\\gamma b d h$, the offset $Hh/V$ does not depend on $h$; set it equal to $b/6$.', '重さが $\\gamma b d h$ なら、ずれ $Hh/V$ は $h$ によりません。それを $b/6$ に等しくおきます。'],
          sol: [[`$Hh/(\\gamma bdh) = H/(\\gamma bd) \\le b/6$ gives $b^2 \\ge 6H/(\\gamma d)$.`, `$Hh/(\\gamma bdh) = H/(\\gamma bd) \\le b/6$ から $b^2 \\ge 6H/(\\gamma d)$ です。`], [`$b \\ge \\sqrt{6 \\times ${H}/(22 \\times 2)} = ${n(bmin, 2)}$ m: a wide, deep pier, which is why buttresses project so far.`, `$b \\ge \\sqrt{6 \\times ${H}/(22 \\times 2)} = ${n(bmin, 2)}$ m です。広く奥行きのある控え壁が必要で、バットレスが大きく張り出すのはそのためです。`]],
          set: H === 180 ? { b: Math.round(bmin * 10) / 10, hp: 0 } : undefined,
        };
      }
      const H = r.step(120, 240, 20), b = r.pick([3, 3.5, 4]), Wp = r.step(100, 400, 50), wz = G * b * 2;
      return {
        q: [`A pier $${b}$ m wide and $2$ m deep ($22\\ \\mathrm{kN/m^3}$, so $${wz}$ kN per meter of height) carries a $${Wp}$ kN pinnacle and is pushed at its top by $${H}$ kN. Write the position $x$ (m, from the inner face) where the resultant crosses the bed at depth $z$ (m) below the push.`, `幅 $${b}$ m、奥行き $2$ m（$22\\ \\mathrm{kN/m^3}$ なので高さ 1 m あたり $${wz}$ kN）の控え壁が $${Wp}$ kN のピナクルを載せ、頂部を $${H}$ kN で押されています。押される位置から深さ $z$（m）の目地を合力が横切る位置 $x$（m、内側の面から）を書いてください。`],
        a: { type: 'expr', v: `${b / 2}+${H}*z/(${Wp}+${wz}*z)`, vars: ['z'], dom: { z: [0.5, 16] }, lhs: ['$x =$', '$x =$'] },
        hint: ['Moments about the bed: the weights act at the middle, the thrust $H$ at height $z$ above the bed.', '目地まわりのモーメントをとります。重さは中央に、推力 $H$ は目地から高さ $z$ のところに作用します。'],
        sol: [[`$V(z) = ${Wp} + ${wz}z$, and the thrust adds a moment $${H}z$ about the bed.`, `$V(z) = ${Wp} + ${wz}z$ で、推力は目地まわりに $${H}z$ のモーメントを加えます。`], [`$x = ${b / 2} + ${H}z/(${Wp} + ${wz}z)$, rising from the center at the top towards $${n(b / 2 + H / wz, 3)}$ m far down.`, `$x = ${b / 2} + ${H}z/(${Wp} + ${wz}z)$ で、頂部の中央から、深いところでは $${n(b / 2 + H / wz, 3)}$ m に向かって増えていきます。`]],
      };
    },
  ];
})();
