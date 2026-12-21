'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n, sig } = P.util;
  const PI = Math.PI, DEG = PI / 180, EPS0 = 8.8541878128e-12, MU0 = 1.25663706212e-6;
  const r1 = (x) => Math.round(x * 10) / 10;

  /* ---------------- fim-slab ---------------- */
  Q['fim-slab'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const er = r.pick([2, 2.5, 3, 4, 5, 6, 8, 10]), C0 = r.pick([5, 8.85, 10, 20, 47]);
        return {
          q: [`An empty parallel-plate capacitor has $C_0 = ${C0}$ pF. A dielectric with $\\varepsilon_r = ${er}$ is slid in until it fills the gap completely. What is the new capacitance, in pF?`, `空の平行板コンデンサーの容量は $C_0 = ${C0}$ pF です。比誘電率 $\\varepsilon_r = ${er}$ の誘電体を、すき間を完全に満たすまで差し込みます。新しい容量は何 pF ですか。`],
          a: { type: 'num', v: er * C0, unit: ['pF', 'pF'] },
          hint: ['Filling the gap multiplies the capacitance by $\\varepsilon_r$.', 'すき間を満たすと容量は $\\varepsilon_r$ 倍になります。'],
          sol: [[`With the gap full, $C = \\varepsilon_r\\varepsilon_0A/d = \\varepsilon_rC_0 = ${er}\\times${C0}$ pF.`, `すき間が満たされると $C = \\varepsilon_r\\varepsilon_0A/d = \\varepsilon_rC_0 = ${er}\\times${C0}$ pF です。`], [`$C = ${n(er * C0, 3)}$ pF: the bound charge cancels all but $1/\\varepsilon_r$ of the field, so the same voltage holds $\\varepsilon_r$ times the charge.`, `$C = ${n(er * C0, 3)}$ pF です。分極電荷が場の $1/\\varepsilon_r$ 以外を打ち消すので、同じ電圧で $\\varepsilon_r$ 倍の電荷を蓄えます。`]],
          set: { ins: 1, er, t: 1 },
        };
      }
      if (form === 1) {
        const er = r.pick([2, 3, 4, 5, 8, 10]), sf = r.pick([50, 100, 120, 200, 400, 885]);
        const sb = sf * (1 - 1 / er);
        return {
          q: [`The free charge on a capacitor plate is $\\sigma_f = ${sf}\\ \\mathrm{nC/m^2}$, and a dielectric with $\\varepsilon_r = ${er}$ lies against it. What is the bound surface charge $\\sigma_b$ on the dielectric's face, in $\\mathrm{nC/m^2}$ (its size)?`, `コンデンサーの極板の自由電荷は $\\sigma_f = ${sf}\\ \\mathrm{nC/m^2}$ で、比誘電率 $\\varepsilon_r = ${er}$ の誘電体がそれに接しています。誘電体の面の分極電荷 $\\sigma_b$ の大きさは何 $\\mathrm{nC/m^2}$ ですか。`],
          a: { type: 'num', v: sb, unit: ['nC/m²', 'nC/m²'] },
          hint: ['$\\sigma_b = P = \\varepsilon_0(\\varepsilon_r - 1)E$ with $E = \\sigma_f/\\varepsilon_r\\varepsilon_0$.', '$\\sigma_b = P = \\varepsilon_0(\\varepsilon_r - 1)E$、ここで $E = \\sigma_f/\\varepsilon_r\\varepsilon_0$ です。'],
          sol: [[`$\\sigma_b = \\sigma_f(1 - 1/\\varepsilon_r) = ${sf}\\times(1 - 1/${er})$.`, `$\\sigma_b = \\sigma_f(1 - 1/\\varepsilon_r) = ${sf}\\times(1 - 1/${er})$ です。`], [`$\\sigma_b = ${n(sb, 2)}\\ \\mathrm{nC/m^2}$, of opposite sign to the plate's charge, leaving the net $\\sigma_f/\\varepsilon_r$ to make the field.`, `$\\sigma_b = ${n(sb, 2)}\\ \\mathrm{nC/m^2}$ で、極板の電荷と逆符号です。残った正味の $\\sigma_f/\\varepsilon_r$ が場をつくります。`]],
        };
      }
      const which = r.int(0, 1);
      return {
        q: [which ? 'A dielectric slab lies in a charged capacitor with an air layer above it. Which field is the same in the air and inside the slab?' : 'Across the surface of a dielectric slab in a capacitor, where there is no free charge, which quantity is continuous in its normal component?', which ? '帯電したコンデンサーの中に誘電体の板があり、その上に空気の層があります。空気中と誘電体の中で同じになる場はどれですか。' : 'コンデンサーの中の誘電体の板の表面には自由電荷がありません。そこで法線成分が連続になる量はどれですか。'],
        a: { type: 'choice', opts: [['$D$, the displacement', '電束密度 $D$'], ['$E$, the electric field', '電場 $E$'], ['$P$, the polarization', '分極 $P$'], ['None of them', 'どれでもない']], v: 0 },
        hint: ['Which field has only free charge as its source?', '自由電荷だけを源とする場はどれですか。'],
        sol: [['$\\nabla\\cdot\\mathbf D = \\rho_f$, and a pillbox across the surface holds no free charge, so $D_n$ cannot change.', '$\\nabla\\cdot\\mathbf D = \\rho_f$ で、表面をまたぐ薄い円筒は自由電荷を含まないので、$D_n$ は変われません。'], ['$E$ drops by $\\varepsilon_r$ inside because of the bound charge, and $P$ is zero in the air: only $D$ is the same.', '分極電荷のために $E$ は内部で $\\varepsilon_r$ 分の 1 になり、$P$ は空気中で 0 です。同じなのは $D$ だけです。']],
        set: { ins: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      const er = r.pick([2, 3, 4, 5, 6, 8]), t = r.pick([0.2, 0.4, 0.5, 0.6, 0.8]), deff = 1 - t + t / er;
      if (form === 0) {
        return {
          q: [`A slab of thickness $${t}d$ and $\\varepsilon_r = ${er}$ is pushed fully into a parallel-plate capacitor of gap $d$, lying on one plate. By what factor $C/C_0$ does the capacitance rise?`, `厚さ $${t}d$、$\\varepsilon_r = ${er}$ の誘電体を、間隔 $d$ の平行板コンデンサーに奥まで差し込み、一方の極板の上に置きます。容量は何倍 $C/C_0$ になりますか。`],
          a: { type: 'num', v: 1 / deff },
          hint: ['The air layer and the slab are in series: add their "electrical thicknesses" $d - t$ and $t/\\varepsilon_r$.', '空気の層と誘電体は直列です。「電気的な厚さ」$d - t$ と $t/\\varepsilon_r$ を足します。'],
          sol: [[`$d_{\\rm eff} = (1 - ${t})d + ${t}d/${er} = ${n(deff, 4)}\\,d$.`, `$d_{\\rm eff} = (1 - ${t})d + ${t}d/${er} = ${n(deff, 4)}\\,d$ です。`], [`$C/C_0 = d/d_{\\rm eff} = ${n(1 / deff, 4)}$, less than $\\varepsilon_r$ because the remaining air layer keeps most of the voltage.`, `$C/C_0 = d/d_{\\rm eff} = ${n(1 / deff, 4)}$ です。残った空気の層が電圧の大部分を担うので、$\\varepsilon_r$ より小さくなります。`]],
          set: { ins: 1, er, t },
        };
      }
      if (form === 1) {
        const Es = 100 / (0.01 * deff * er) / 1000, inAir = r.chance(0.5), Ea = Es * er;
        return {
          q: [`Plates 1 cm apart are held at 100 V. A slab of thickness $${t}$ cm with $\\varepsilon_r = ${er}$ lies on the lower plate, filling it in area. Find the field ${inAir ? 'in the air above the slab' : 'inside the slab'}, in kV/m.`, `間隔 1 cm の極板に 100 V をかけます。厚さ $${t}$ cm、$\\varepsilon_r = ${er}$ の誘電体が下の極板の全面に置かれています。${inAir ? '誘電体の上の空気中' : '誘電体の中'}の場を kV/m で求めてください。`],
          a: { type: 'num', v: inAir ? Ea : Es, unit: ['kV/m', 'kV/m'] },
          hint: ['$D$ is the same in both layers, and the two voltage drops add to 100 V.', '$D$ は両方の層で同じで、二つの電圧降下の和が 100 V です。'],
          sol: [[`$E_{\\rm air} = \\varepsilon_rE_{\\rm slab}$ and $E_{\\rm air}(1 - ${t})\\,\\mathrm{cm} + E_{\\rm slab}\\,${t}\\,\\mathrm{cm} = 100$ V, so $E_{\\rm slab} = 100/(0.01\\times${n(deff * er, 4)})$ V/m.`, `$E_{\\rm air} = \\varepsilon_rE_{\\rm slab}$、$E_{\\rm air}(1 - ${t})\\,\\mathrm{cm} + E_{\\rm slab}\\,${t}\\,\\mathrm{cm} = 100$ V より、$E_{\\rm slab} = 100/(0.01\\times${n(deff * er, 4)})$ V/m です。`], [`$E_{\\rm slab} = ${n(Es, 3)}$ kV/m and $E_{\\rm air} = ${n(Ea, 3)}$ kV/m: the air takes the larger share of the voltage.`, `$E_{\\rm slab} = ${n(Es, 3)}$ kV/m、$E_{\\rm air} = ${n(Ea, 3)}$ kV/m です。電圧の大きな部分を空気が担います。`]],
          set: { mode: 0, ins: 1, er, t },
        };
      }
      const V0 = r.pick([50, 100, 150, 200]), Vn = V0 * deff;
      return {
        q: [`A capacitor with a 1 cm gap is charged to $${V0}$ V and disconnected. A slab of thickness $${t}$ cm, $\\varepsilon_r = ${er}$, is then pushed fully in on the lower plate. What is the voltage now, in volts?`, `間隔 1 cm のコンデンサーを $${V0}$ V に充電して切り離します。そのあと厚さ $${t}$ cm、$\\varepsilon_r = ${er}$ の誘電体を下の極板の上に奥まで差し込みます。電圧は何ボルトになりますか。`],
        a: { type: 'num', v: Vn, unit: ['V', 'V'] },
        hint: ['The charge is fixed, so $V = Q/C$ falls as $C$ rises.', '電荷が一定なので、$C$ が増えると $V = Q/C$ は下がります。'],
        sol: [[`$C/C_0 = 1/(1 - ${t} + ${t}/${er}) = ${n(1 / deff, 4)}$.`, `$C/C_0 = 1/(1 - ${t} + ${t}/${er}) = ${n(1 / deff, 4)}$ です。`], [`$V = V_0C_0/C = ${V0}\\times${n(deff, 4)} = ${n(Vn, 2)}$ V; the field energy $Q^2/2C$ fell by the same factor, which is the work the slab did as it was pulled in.`, `$V = V_0C_0/C = ${V0}\\times${n(deff, 4)} = ${n(Vn, 2)}$ V です。場のエネルギー $Q^2/2C$ も同じ割合で減り、それが引き込まれる誘電体にした仕事です。`]],
        set: { mode: 1, ins: 1, er, t },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const er = r.pick([2, 3, 4, 5, 8]), t = r.pick([0.5, 1]), k = 1 / (1 - t + t / er);
        return {
          q: [`A slab of thickness $${t === 1 ? 'd' : '0.5d'}$ with $\\varepsilon_r = ${er}$ is pushed a fraction $f$ of the way into a capacitor with empty capacitance $C_0$. Write $C/C_0$ as a function of $f$.`, `厚さ $${t === 1 ? 'd' : '0.5d'}$、$\\varepsilon_r = ${er}$ の誘電体を、空のときの容量が $C_0$ のコンデンサーに割合 $f$ だけ差し込みます。$C/C_0$ を $f$ の関数として書いてください。`],
          a: { type: 'expr', v: `1+(${n(k, 8)}-1)*f`, vars: ['f'], dom: { f: [0.05, 0.95] }, lhs: ['$C/C_0 =$', '$C/C_0 =$'] },
          hint: ['The covered and uncovered parts are two capacitors in parallel.', '覆われた部分と覆われていない部分は、並列につないだ二つのコンデンサーです。'],
          sol: [[`Covered part: $fC_0\\,d/d_{\\rm eff}$ with $d/d_{\\rm eff} = ${n(k, 4)}$; uncovered: $(1 - f)C_0$.`, `覆われた部分は $fC_0\\,d/d_{\\rm eff}$ で $d/d_{\\rm eff} = ${n(k, 4)}$、覆われていない部分は $(1 - f)C_0$ です。`], [`$C/C_0 = 1 + ${n(k - 1, 4)}f$: linear in $f$, so the force $\\tfrac12V^2\\,dC/dx$ is the same at every position.`, `$C/C_0 = 1 + ${n(k - 1, 4)}f$ で $f$ について線形です。そのため力 $\\tfrac12V^2\\,dC/dx$ はどの位置でも同じです。`]],
          set: { ins: 0.5, er, t },
        };
      }
      if (form === 1) {
        const er = r.pick([2, 2.5, 3, 4, 5, 6, 8]), t = r.pick([0.5, 0.6, 0.75, 0.8]), k = 1 / (1 - t + t / er);
        return {
          q: [`A slab of thickness $${t}d$, pushed fully into a capacitor of gap $d$, raises its capacitance by the factor $${n(k, 4)}$. What is the slab's relative permittivity?`, `厚さ $${t}d$ の誘電体を間隔 $d$ のコンデンサーに奥まで差し込むと、容量が $${n(k, 4)}$ 倍になります。誘電体の比誘電率はいくつですか。`],
          a: { type: 'num', v: er, rel: 0.01 },
          hint: ['Solve $1/(1 - t + t/\\varepsilon_r) = k$ for $\\varepsilon_r$.', '$1/(1 - t + t/\\varepsilon_r) = k$ を $\\varepsilon_r$ について解きます。'],
          sol: [[`$t/\\varepsilon_r = 1/k - 1 + t = ${n(1 / k, 5)} - 1 + ${t} = ${n(1 / k - 1 + t, 5)}$.`, `$t/\\varepsilon_r = 1/k - 1 + t = ${n(1 / k, 5)} - 1 + ${t} = ${n(1 / k - 1 + t, 5)}$ です。`], [`$\\varepsilon_r = ${t}/${n(1 / k - 1 + t, 5)} = ${n(er, 3)}$. A thin air layer limits the gain: no slab of thickness $${t}d$ can raise $C$ beyond $1/(1 - ${t}) = ${n(1 / (1 - t), 3)}$ times.`, `$\\varepsilon_r = ${t}/${n(1 / k - 1 + t, 5)} = ${n(er, 3)}$ です。薄い空気の層が増加を制限します。厚さ $${t}d$ の誘電体では、$C$ は $1/(1 - ${t}) = ${n(1 / (1 - t), 3)}$ 倍を超えられません。`]],
          set: { ins: 1, er, t },
        };
      }
      const er = r.pick([2, 3, 4, 5, 6]), t = r.pick([0.5, 0.7, 1]), V = r.pick([100, 200, 300, 500]), d = 0.01, W = 0.1;
      const deff = d * (1 - t + t / er), F = 0.5 * V * V * EPS0 * W * (1 / deff - 1 / d);
      return {
        q: [`Square plates 10 cm wide and 1 cm apart are kept at $${V}$ V. A slab of thickness $${t}$ cm and $\\varepsilon_r = ${er}$ is part of the way in. With what force is it pulled in, in $\\mu$N? Ignore the fringing field.`, `幅 10 cm の正方形の極板が間隔 1 cm で $${V}$ V に保たれています。厚さ $${t}$ cm、$\\varepsilon_r = ${er}$ の誘電体が途中まで入っています。引き込む力は何 $\\mu$N ですか。周辺の場は無視します。`],
        a: { type: 'num', v: F * 1e6, rel: 0.01, unit: ['μN', 'μN'] },
        hint: ['$F = \\tfrac12V^2\\,dC/dx$, and $dC/dx = \\varepsilon_0W(1/d_{\\rm eff} - 1/d)$.', '$F = \\tfrac12V^2\\,dC/dx$、$dC/dx = \\varepsilon_0W(1/d_{\\rm eff} - 1/d)$ です。'],
        sol: [[`$d_{\\rm eff} = ${n(deff * 100, 4)}$ cm, so $dC/dx = 8.854\\times10^{-12}\\times0.1\\times(1/${n(deff, 6)} - 1/0.01) = ${sig(EPS0 * W * (1 / deff - 1 / d), 4)}$ F/m.`, `$d_{\\rm eff} = ${n(deff * 100, 4)}$ cm なので、$dC/dx = 8.854\\times10^{-12}\\times0.1\\times(1/${n(deff, 6)} - 1/0.01) = ${sig(EPS0 * W * (1 / deff - 1 / d), 4)}$ F/m です。`], [`$F = \\tfrac12(${V})^2\\times${sig(EPS0 * W * (1 / deff - 1 / d), 4)} = ${sig(F * 1e6, 4)}\\ \\mu$N, independent of how far the slab is in.`, `$F = \\tfrac12(${V})^2\\times${sig(EPS0 * W * (1 / deff - 1 / d), 4)} = ${sig(F * 1e6, 4)}\\ \\mu$N で、差し込んだ量によりません。`]],
        ...(V === 100 ? { set: { mode: 0, er, t } } : {}),
      };
    },
  ];

  /* ---------------- fim-refraction ---------------- */
  const th2of = (e1, e2, a) => Math.atan((e2 / e1) * Math.tan(a * DEG)) / DEG;
  Q['fim-refraction'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Et = r.pick([1.5, 2, 3, 4.2, 5, 7.5]), e2 = r.pick([2, 3, 4, 6]);
        return {
          q: [`At a boundary with no free charge, the field just above it has a component along the boundary $E_{1t} = ${Et}$ kV/m. The material below has $\\varepsilon_r = ${e2}$. What is $E_{2t}$ just below, in kV/m?`, `自由電荷のない境界のすぐ上で、場の境界に沿った成分は $E_{1t} = ${Et}$ kV/m です。下の物質は $\\varepsilon_r = ${e2}$ です。すぐ下での $E_{2t}$ は何 kV/m ですか。`],
          a: { type: 'num', v: Et, unit: ['kV/m', 'kV/m'] },
          hint: ['Take the circulation of $\\mathbf E$ round a thin loop across the boundary.', '境界をまたぐ細いループに沿って $\\mathbf E$ の周回積分をとります。'],
          sol: [['$\\oint\\mathbf E\\cdot d\\boldsymbol\\ell = 0$ for an electrostatic field, and the short sides of the loop contribute nothing as it flattens.', '静電場では $\\oint\\mathbf E\\cdot d\\boldsymbol\\ell = 0$ で、ループを平たくすると短い辺の寄与は消えます。'], [`So $E_{2t} = E_{1t} = ${Et}$ kV/m, whatever the permittivities.`, `よって誘電率によらず $E_{2t} = E_{1t} = ${Et}$ kV/m です。`]],
        };
      }
      if (form === 1) {
        const e1 = r.pick([1, 2, 3]), e2 = r.pick([4, 5, 6, 8, 10]), En = r.pick([2, 3, 6, 8, 12]);
        return {
          q: [`The field just above a boundary has normal component $E_{1n} = ${En}$ kV/m in a medium with $\\varepsilon_1 = ${e1}$. Below is $\\varepsilon_2 = ${e2}$, and there is no free charge on the boundary. Find $E_{2n}$ in kV/m.`, `境界のすぐ上、$\\varepsilon_1 = ${e1}$ の媒質で、場の法線成分は $E_{1n} = ${En}$ kV/m です。下は $\\varepsilon_2 = ${e2}$ で、境界に自由電荷はありません。$E_{2n}$ を kV/m で求めてください。`],
          a: { type: 'num', v: (e1 * En) / e2, unit: ['kV/m', 'kV/m'] },
          hint: ['$D_n = \\varepsilon E_n$ is continuous.', '$D_n = \\varepsilon E_n$ が連続です。'],
          sol: [[`$\\varepsilon_1E_{1n} = \\varepsilon_2E_{2n}$, so $E_{2n} = ${e1}\\times${En}/${e2}$.`, `$\\varepsilon_1E_{1n} = \\varepsilon_2E_{2n}$ より $E_{2n} = ${e1}\\times${En}/${e2}$ です。`], [`$E_{2n} = ${n((e1 * En) / e2, 4)}$ kV/m: the bound charge on the boundary cancels part of the normal field.`, `$E_{2n} = ${n((e1 * En) / e2, 4)}$ kV/m です。境界の分極電荷が法線方向の場の一部を打ち消します。`]],
        };
      }
      return {
        q: ['A field line meets a dielectric boundary along the normal ($\\theta_1 = 0$). What happens to it?', '力線が誘電体の境界に法線方向（$\\theta_1 = 0$）から入ります。どうなりますか。'],
        a: { type: 'choice', opts: [['It goes straight on, along the normal', '法線に沿ってまっすぐ進む'], ['It bends toward the boundary', '境界の方へ曲がる'], ['It is reflected', '反射される'], ['It stops on the boundary', '境界で止まる']], v: 0 },
        hint: ['What is $E_t$ on the incident side?', '入射側の $E_t$ はいくつですか。'],
        sol: [['$E_{1t} = 0$, and $E_t$ is continuous, so $E_{2t} = 0$ too.', '$E_{1t} = 0$ で $E_t$ は連続なので、$E_{2t} = 0$ でもあります。'], ['The line continues along the normal; only its strength changes, $E_2 = (\\varepsilon_1/\\varepsilon_2)E_1$.', '力線は法線に沿って進み、強さだけが $E_2 = (\\varepsilon_1/\\varepsilon_2)E_1$ と変わります。']],
        set: { mode: 0, th: 0 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const e1 = r.pick([1, 1, 2]), e2 = r.pick([2, 3, 4, 5, 6.5, 8]), a = r.pick([10, 20, 25, 30, 40, 50, 60]), b = th2of(e1, e2, a);
        return {
          q: [`A field makes $\\theta_1 = ${a}^\\circ$ with the normal in a medium with $\\varepsilon_1 = ${e1}$ and crosses into $\\varepsilon_2 = ${e2}$. Find $\\theta_2$ in degrees.`, `$\\varepsilon_1 = ${e1}$ の媒質で法線と $\\theta_1 = ${a}^\\circ$ をなす場が、$\\varepsilon_2 = ${e2}$ の媒質に入ります。$\\theta_2$ を度で求めてください。`],
          a: { type: 'num', v: b, tol: 0.1, unit: ['°', '°'] },
          hint: ['$\\tan\\theta_2/\\tan\\theta_1 = \\varepsilon_2/\\varepsilon_1$.', '$\\tan\\theta_2/\\tan\\theta_1 = \\varepsilon_2/\\varepsilon_1$ です。'],
          sol: [[`$\\tan\\theta_2 = (${e2}/${e1})\\tan${a}^\\circ = ${n((e2 / e1) * Math.tan(a * DEG), 4)}$.`, `$\\tan\\theta_2 = (${e2}/${e1})\\tan${a}^\\circ = ${n((e2 / e1) * Math.tan(a * DEG), 4)}$ です。`], [`$\\theta_2 = ${n(b, 2)}^\\circ$: the line bends away from the normal on entering the higher permittivity.`, `$\\theta_2 = ${n(b, 2)}^\\circ$ です。誘電率の大きい側に入ると、力線は法線から離れる向きに曲がります。`]],
          set: { mode: 0, e1, e2, th: a },
        };
      }
      if (form === 1) {
        const e2 = r.pick([2, 3, 4, 5, 8]), a = r.pick([20, 30, 45, 60]), ratio = Math.hypot(Math.sin(a * DEG), Math.cos(a * DEG) / e2);
        return {
          q: [`A uniform field $E_1$ in air meets a dielectric with $\\varepsilon_r = ${e2}$ at $${a}^\\circ$ from the normal. What is $|\\mathbf E_2|/|\\mathbf E_1|$ inside?`, `空気中の一様な場 $E_1$ が、法線から $${a}^\\circ$ の角度で $\\varepsilon_r = ${e2}$ の誘電体に入ります。内部での $|\\mathbf E_2|/|\\mathbf E_1|$ はいくつですか。`],
          a: { type: 'num', v: ratio },
          hint: ['Keep $E_t = \\sin\\theta_1$ and divide $E_n = \\cos\\theta_1$ by $\\varepsilon_r$.', '$E_t = \\sin\\theta_1$ はそのままで、$E_n = \\cos\\theta_1$ を $\\varepsilon_r$ で割ります。'],
          sol: [[`$E_{2t} = \\sin${a}^\\circ = ${n(Math.sin(a * DEG), 4)}$, $E_{2n} = \\cos${a}^\\circ/${e2} = ${n(Math.cos(a * DEG) / e2, 4)}$.`, `$E_{2t} = \\sin${a}^\\circ = ${n(Math.sin(a * DEG), 4)}$、$E_{2n} = \\cos${a}^\\circ/${e2} = ${n(Math.cos(a * DEG) / e2, 4)}$ です。`], [`$|\\mathbf E_2|/|\\mathbf E_1| = \\sqrt{E_{2t}^2 + E_{2n}^2} = ${n(ratio, 4)}$, never below $\\sin\\theta_1$: the tangential part survives.`, `$|\\mathbf E_2|/|\\mathbf E_1| = \\sqrt{E_{2t}^2 + E_{2n}^2} = ${n(ratio, 4)}$ です。接線成分が残るので、$\\sin\\theta_1$ より小さくはなりません。`]],
          set: { mode: 0, e1: 1, e2, th: a },
        };
      }
      const e1 = r.pick([1, 1, 2]), e2 = r.pick([2, 3, 4, 5, 6, 8, 10]), Ein = (2 * e1) / (e1 + e2);
      return {
        q: [`A long rod with $\\varepsilon_2 = ${e2}$ lies across a uniform field $E_0$ in a medium with $\\varepsilon_1 = ${e1}$. What is the field inside the rod, as a multiple of $E_0$?`, `$\\varepsilon_1 = ${e1}$ の媒質中の一様な場 $E_0$ に垂直に、$\\varepsilon_2 = ${e2}$ の長い棒を置きます。棒の中の場は $E_0$ の何倍ですか。`],
        a: { type: 'num', v: Ein },
        hint: ['Inside the field is uniform: $E_{\\rm in} = 2\\varepsilon_1E_0/(\\varepsilon_1 + \\varepsilon_2)$.', '内部の場は一様で、$E_{\\rm in} = 2\\varepsilon_1E_0/(\\varepsilon_1 + \\varepsilon_2)$ です。'],
        sol: [[`Matching $V$ and $D_r$ at the surface fixes $E_{\\rm in} = 2\\times${e1}/(${e1} + ${e2})\\,E_0$.`, `表面で $V$ と $D_r$ をつなぐと、$E_{\\rm in} = 2\\times${e1}/(${e1} + ${e2})\\,E_0$ と決まります。`], [`$E_{\\rm in} = ${n(Ein, 4)}\\,E_0$, uniform and parallel to $\\mathbf E_0$; the rod's bound charge screens part of the field.`, `$E_{\\rm in} = ${n(Ein, 4)}\\,E_0$ で、一様で $\\mathbf E_0$ に平行です。棒の分極電荷が場の一部を遮ります。`]],
        set: { mode: 1, e1, e2 },
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const e2 = r.pick([2, 2.5, 3, 4, 5, 6]), a = r.pick([20, 30, 40, 50]), b = th2of(1, e2, a);
        const bs = Math.round(b * 10) / 10, e2back = Math.tan(bs * DEG) / Math.tan(a * DEG);
        return {
          q: [`A field in air at $${a}^\\circ$ from the normal is seen inside a dielectric at $${bs}^\\circ$ from the normal. Estimate the dielectric's relative permittivity.`, `空気中で法線から $${a}^\\circ$ の場が、誘電体の中では法線から $${bs}^\\circ$ になっています。誘電体の比誘電率を見積もってください。`],
          a: { type: 'num', v: e2back, rel: 0.01 },
          hint: ['Invert the refraction law: $\\varepsilon_2 = \\varepsilon_1\\tan\\theta_2/\\tan\\theta_1$.', '屈折の法則を逆に使います。$\\varepsilon_2 = \\varepsilon_1\\tan\\theta_2/\\tan\\theta_1$ です。'],
          sol: [[`$\\varepsilon_r = \\tan${bs}^\\circ/\\tan${a}^\\circ = ${n(Math.tan(bs * DEG), 4)}/${n(Math.tan(a * DEG), 4)}$.`, `$\\varepsilon_r = \\tan${bs}^\\circ/\\tan${a}^\\circ = ${n(Math.tan(bs * DEG), 4)}/${n(Math.tan(a * DEG), 4)}$ です。`], [`$\\varepsilon_r \\approx ${n(e2back, 3)}$. Near $90^\\circ$ the tangent is steep, so small errors in $\\theta_2$ change the estimate a lot.`, `$\\varepsilon_r \\approx ${n(e2back, 3)}$ です。$90^\\circ$ 近くでは正接が急なので、$\\theta_2$ のわずかな誤差で見積もりが大きく変わります。`]],
          set: { mode: 0, e1: 1, e2: r1(e2back) <= 10 ? r1(e2back) : 10, th: a },
        };
      }
      if (form === 1) {
        const e1 = r.pick([1, 2]), e2 = r.pick([3, 4, 5, 6, 8, 10]), k = (e2 - e1) / (e2 + e1);
        return {
          q: [`A long rod with $\\varepsilon_2 = ${e2}$ sits in a uniform field $E_0$ in a medium with $\\varepsilon_1 = ${e1}$. Write the bound surface charge $\\sigma_b/\\varepsilon_0E_0$ on the rod as a function of the angle $b$ measured from the direction of $\\mathbf E_0$.`, `$\\varepsilon_1 = ${e1}$ の媒質中の一様な場 $E_0$ の中に、$\\varepsilon_2 = ${e2}$ の長い棒があります。棒の表面の分極電荷 $\\sigma_b/\\varepsilon_0E_0$ を、$\\mathbf E_0$ の向きから測った角 $b$ の関数として書いてください。`],
          a: { type: 'expr', v: `${n(2 * k, 8)}*cos(b)`, vars: ['b'], dom: { b: [0, 6.2] }, lhs: ['$\\sigma_b/\\varepsilon_0E_0 =$', '$\\sigma_b/\\varepsilon_0E_0 =$'] },
          hint: ['$\\sigma_b/\\varepsilon_0$ is the jump in $E_r$; outside $E_r = E_0(1 + k)\\cos b$, inside $E_0(1 - k)\\cos b$ with $k = (\\varepsilon_2 - \\varepsilon_1)/(\\varepsilon_2 + \\varepsilon_1)$.', '$\\sigma_b/\\varepsilon_0$ は $E_r$ の跳びです。外側で $E_r = E_0(1 + k)\\cos b$、内側で $E_0(1 - k)\\cos b$、$k = (\\varepsilon_2 - \\varepsilon_1)/(\\varepsilon_2 + \\varepsilon_1)$ です。'],
          sol: [[`$k = (${e2} - ${e1})/(${e2} + ${e1}) = ${n(k, 4)}$, and the jump is $E_0\\cos b\\,[(1 + k) - (1 - k)] = 2kE_0\\cos b$.`, `$k = (${e2} - ${e1})/(${e2} + ${e1}) = ${n(k, 4)}$ で、跳びは $E_0\\cos b\\,[(1 + k) - (1 - k)] = 2kE_0\\cos b$ です。`], [`$\\sigma_b/\\varepsilon_0E_0 = ${n(2 * k, 4)}\\cos b$: positive where the field leaves the rod, negative where it enters, the charge of a line dipole.`, `$\\sigma_b/\\varepsilon_0E_0 = ${n(2 * k, 4)}\\cos b$ です。場が棒から出るところで正、入るところで負で、線双極子の電荷です。`]],
          set: { mode: 1, e1, e2 },
        };
      }
      const into = r.chance(0.5);
      return {
        q: [into ? 'A field passes from air into glass across a flat boundary with no free charge. What is the sign of the surface charge on the boundary?' : 'A field passes from glass into air across a flat boundary with no free charge, pointing from the glass to the air. What is the sign of the surface charge on the boundary?', into ? '電場が自由電荷のない平らな境界を通って空気からガラスに入ります。境界の表面電荷の符号はどうなりますか。' : '電場が自由電荷のない平らな境界を通って、ガラスから空気へ向かって出ていきます。境界の表面電荷の符号はどうなりますか。'],
        a: { type: 'choice', opts: [['Negative', '負'], ['Positive', '正'], ['Zero, since there is no free charge', '自由電荷がないので 0']], v: into ? 0 : 1, fixed: true },
        hint: ['The total surface charge is $\\varepsilon_0$ times the jump in $E_n$, and $E_n$ is smaller on the glass side.', '全表面電荷は $E_n$ の跳びの $\\varepsilon_0$ 倍で、$E_n$ はガラス側で小さくなります。'],
        sol: [[into ? 'Lines of $E$ end where $E_n$ drops on entering the glass: field lines end on negative charge.' : 'Lines of $E$ begin where $E_n$ grows on leaving the glass: field lines begin on positive charge.', into ? 'ガラスに入ると $E_n$ が下がるので、$E$ の線の一部がそこで終わります。力線は負の電荷で終わります。' : 'ガラスを出ると $E_n$ が増えるので、$E$ の線がそこから始まります。力線は正の電荷から始まります。'], [`It is bound charge, the end of the glass's polarization; with no free charge, $D_n$ is still continuous.`, 'これはガラスの分極の端にできる分極電荷です。自由電荷がないので、$D_n$ はやはり連続です。']],
      };
    },
  ];

  /* ---------------- fim-hysteresis ---------------- */
  Q['fim-hysteresis'] = [
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const N = r.pick([100, 200, 300, 500, 1000]), I = r.pick([0.2, 0.5, 1, 1.5, 2, 3]), Rc = r.pick([3, 4, 5, 8, 10]), H = (N * I) / (2 * PI * Rc / 100);
        return {
          q: [`A ring of mean radius $${Rc}$ cm is wound with $${N}$ turns carrying $${I}$ A. What is $H$ inside it, in A/m?`, `平均半径 $${Rc}$ cm の環に $${N}$ 回巻いた導線に $${I}$ A が流れています。内部の $H$ は何 A/m ですか。`],
          a: { type: 'num', v: H, unit: ['A/m', 'A/m'] },
          hint: ['Ampère for $H$ round the ring: $H\\cdot2\\pi R = NI$.', '環に沿って $H$ にアンペールの法則を使います。$H\\cdot2\\pi R = NI$ です。'],
          sol: [[`$H = NI/2\\pi R = ${N}\\times${I}/(2\\pi\\times${Rc / 100})$.`, `$H = NI/2\\pi R = ${N}\\times${I}/(2\\pi\\times${Rc / 100})$ です。`], [`$H = ${sig(H, 4)}$ A/m, set by the free current alone, whatever the core is made of.`, `$H = ${sig(H, 4)}$ A/m です。芯の材料によらず、自由電流だけで決まります。`]],
        };
      }
      if (form === 1) {
        const H = r.pick([100, 250, 500, 1000, 2000]), M = r.pick([0.2, 0.5, 0.8, 1.1, 1.3]) * 1e6, B = MU0 * (H + M);
        return {
          q: [`Inside a steel core $H = ${H}$ A/m and $M = ${sig(M / 1e6, 3)}\\times10^6$ A/m. Find $B$ in tesla.`, `鋼の芯の中で $H = ${H}$ A/m、$M = ${sig(M / 1e6, 3)}\\times10^6$ A/m です。$B$ をテスラで求めてください。`],
          a: { type: 'num', v: B, unit: ['T', 'T'] },
          hint: ['$B = \\mu_0(H + M)$, with $\\mu_0 = 4\\pi\\times10^{-7}$ T m/A.', '$B = \\mu_0(H + M)$、$\\mu_0 = 4\\pi\\times10^{-7}$ T m/A です。'],
          sol: [[`$B = 4\\pi\\times10^{-7}\\times(${H} + ${sig(M, 4)})$.`, `$B = 4\\pi\\times10^{-7}\\times(${H} + ${sig(M, 4)})$ です。`], [`$B = ${n(B, 4)}$ T; the magnetization supplies almost all of it.`, `$B = ${n(B, 4)}$ T です。そのほとんどを磁化が担っています。`]],
        };
      }
      const asked = r.int(0, 1);
      return {
        q: [asked ? 'On a hysteresis loop, what is the coercivity $H_c$?' : 'On a hysteresis loop, what is the remanence $B_r$?', asked ? 'ヒステリシスループで、保磁力 $H_c$ とは何ですか。' : 'ヒステリシスループで、残留磁束密度 $B_r$ とは何ですか。'],
        a: { type: 'choice', opts: asked
          ? [['The reverse $H$ that brings $B$ back to zero', '$B$ を 0 に戻す逆向きの $H$'], ['The $H$ at which the steel saturates', '鋼が飽和する $H$'], ['The $B$ left when $H$ returns to zero', '$H$ を 0 に戻したときに残る $B$'], ['The largest $H$ on the loop', 'ループ上の最大の $H$']]
          : [['The $B$ left when $H$ returns to zero', '$H$ を 0 に戻したときに残る $B$'], ['The reverse $H$ that brings $B$ back to zero', '$B$ を 0 に戻す逆向きの $H$'], ['The largest $B$ on the loop', 'ループ上の最大の $B$'], ['$\\mu_0 M_s$', '$\\mu_0 M_s$']], v: 0 },
        hint: ['Look where the loop crosses the axes.', 'ループが軸を横切るところを見ます。'],
        sol: [[asked ? '$H_c$ is where the descending branch crosses $B = 0$.' : '$B_r$ is where the descending branch crosses $H = 0$.', asked ? '$H_c$ は、下りの枝が $B = 0$ を横切る点です。' : '$B_r$ は、下りの枝が $H = 0$ を横切る点です。'], [asked ? 'A large $H_c$ means the steel resists demagnetization: a hard magnet.' : 'A ring left at $B_r$ is magnetized with no current at all.', asked ? '$H_c$ が大きいと鋼は消磁されにくく、硬い磁石になります。' : '$B_r$ にある環は、電流がまったくなくても磁化しています。']],
        ...(asked ? {} : { set: { ph: 90 } }),
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Hc = r.pick([50, 120, 316, 800, 2000, 10000]), N = r.pick([100, 200, 400]), Rc = r.pick([4, 5, 6]), I = (Hc * 2 * PI * (Rc / 100)) / N;
        return {
          q: [`A steel ring with coercivity $H_c = ${Hc}$ A/m has mean radius $${Rc}$ cm and $${N}$ turns. What reverse current brings $B$ to zero after saturation, in amperes?`, `保磁力 $H_c = ${Hc}$ A/m の鋼の環は、平均半径 $${Rc}$ cm で $${N}$ 回巻いてあります。飽和させたあと $B$ を 0 にする逆向きの電流は何アンペアですか。`],
          a: { type: 'num', v: I, unit: ['A', 'A'] },
          hint: ['Set $H = H_c$ in $H = NI/2\\pi R$.', '$H = NI/2\\pi R$ に $H = H_c$ を入れます。'],
          sol: [[`$I = H_c\\,2\\pi R/N = ${Hc}\\times2\\pi\\times${Rc / 100}/${N}$.`, `$I = H_c\\,2\\pi R/N = ${Hc}\\times2\\pi\\times${Rc / 100}/${N}$ です。`], [`$I = ${sig(I, 4)}$ A. Below it, the ring keeps a field pointing the old way.`, `$I = ${sig(I, 4)}$ A です。これより小さければ、環は前の向きの磁束を保ちます。`]],
        };
      }
      if (form === 1) {
        const w = r.pick([0.3, 0.5, 1, 2.3, 4]), f = r.pick([50, 60, 400]), vol = r.pick([0.5, 1, 2, 5]), Pw = w * 1000 * f * (vol / 1000);
        return {
          q: [`A core's hysteresis loop encloses $${w}\\ \\mathrm{kJ/m^3}$. The core has volume $${vol}$ litres and runs at $${f}$ Hz. What power is lost to hysteresis, in watts?`, `鉄心のヒステリシスループの面積は $${w}\\ \\mathrm{kJ/m^3}$ です。鉄心の体積は $${vol}$ リットルで、$${f}$ Hz で動作します。ヒステリシスによる損失は何ワットですか。`],
          a: { type: 'num', v: Pw, unit: ['W', 'W'] },
          hint: ['Loss per cycle per volume is the loop area; multiply by volume and by cycles per second.', '体積あたり 1 周期あたりの損失がループの面積です。体積と毎秒の周期数をかけます。'],
          sol: [[`$P = (\\oint H\\,dB)\\,f\\,V = ${w * 1000}\\times${f}\\times${vol / 1000}$.`, `$P = (\\oint H\\,dB)\\,f\\,V = ${w * 1000}\\times${f}\\times${vol / 1000}$ です。`], [`$P = ${sig(Pw, 4)}$ W, all turned to heat in the core every second.`, `$P = ${sig(Pw, 4)}$ W で、毎秒すべて鉄心の熱になります。`]],
        };
      }
      const H = r.pick([100, 200, 400, 800]), B = r.pick([0.6, 0.9, 1.2, 1.5]), mur = B / (MU0 * H);
      return {
        q: [`At a point on its magnetization curve a steel has $B = ${B}$ T at $H = ${H}$ A/m. What is its relative permeability $B/\\mu_0H$ there?`, `磁化曲線上のある点で、鋼は $H = ${H}$ A/m のとき $B = ${B}$ T です。そこでの比透磁率 $B/\\mu_0H$ はいくつですか。`],
        a: { type: 'num', v: mur, rel: 0.01 },
        hint: ['$\\mu_r = B/(\\mu_0H)$.', '$\\mu_r = B/(\\mu_0H)$ です。'],
        sol: [[`$\\mu_r = ${B}/(4\\pi\\times10^{-7}\\times${H})$.`, `$\\mu_r = ${B}/(4\\pi\\times10^{-7}\\times${H})$ です。`], [`$\\mu_r \\approx ${sig(mur, 4)}$. It is not a constant of the material: it depends on $H$ and on the history.`, `$\\mu_r \\approx ${sig(mur, 4)}$ です。これは材料の定数ではなく、$H$ と履歴に依存します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const Ms = r.pick([1.2, 1.6, 1.7]) * 1e6, a = r.pick([500, 1000, 1100, 2000]), al = r.pick([0, 5e-4, 1e-3]), chi = Ms / (3 * a - al * Ms);
        return {
          q: [`In the Jiles–Atherton model, $M_{\\rm an} = M_s\\mathcal L((H + \\alpha M)/a)$ with $\\mathcal L(x) \\approx x/3$ for small $x$. With $M_s = ${sig(Ms / 1e6, 3)}\\times10^6$ A/m, $a = ${a}$ A/m and $\\alpha = ${sig(al, 2)}$, what is the initial susceptibility $dM_{\\rm an}/dH$ at $H = 0$?`, `ジャイルズ・アサートン模型では $M_{\\rm an} = M_s\\mathcal L((H + \\alpha M)/a)$ で、$x$ が小さいとき $\\mathcal L(x) \\approx x/3$ です。$M_s = ${sig(Ms / 1e6, 3)}\\times10^6$ A/m、$a = ${a}$ A/m、$\\alpha = ${sig(al, 2)}$ のとき、$H = 0$ での初期磁化率 $dM_{\\rm an}/dH$ はいくつですか。`],
          a: { type: 'num', v: chi, rel: 0.01 },
          hint: ['Linearize: $M = M_s(H + \\alpha M)/3a$ and solve for $M/H$.', '線形化して $M = M_s(H + \\alpha M)/3a$ とし、$M/H$ について解きます。'],
          sol: [[`$M(1 - \\alpha M_s/3a) = M_sH/3a$, so $\\chi = M_s/(3a - \\alpha M_s) = ${sig(Ms, 3)}/(${3 * a} - ${sig(al * Ms, 4)})$.`, `$M(1 - \\alpha M_s/3a) = M_sH/3a$ より $\\chi = M_s/(3a - \\alpha M_s) = ${sig(Ms, 3)}/(${3 * a} - ${sig(al * Ms, 4)})$ です。`], [`$\\chi = ${sig(chi, 4)}$: the coupling $\\alpha$ between domains raises it, and it would diverge at $\\alpha M_s = 3a$.`, `$\\chi = ${sig(chi, 4)}$ です。磁区どうしの結合 $\\alpha$ がこれを大きくし、$\\alpha M_s = 3a$ で発散します。`]],
        };
      }
      if (form === 1) {
        const Ms = r.pick([1.2, 1.6, 1.7]), a = r.pick([500, 1000, 2000, 4000]), cf = Ms * 1e6 / (3 * a);
        return {
          q: [`With $\\alpha = 0$, write the anhysteretic magnetization $M_{\\rm an}(H)$ in A/m for small $H$ (in A/m), for $M_s = ${Ms}\\times10^6$ A/m and $a = ${a}$ A/m. Keep only the leading term.`, `$\\alpha = 0$ のとき、$M_s = ${Ms}\\times10^6$ A/m、$a = ${a}$ A/m について、$H$ が小さいときの無履歴磁化 $M_{\\rm an}(H)$ を A/m で書いてください（$H$ も A/m）。最初の項だけ残します。`],
          a: { type: 'expr', v: `${n(cf, 8)}*H`, vars: ['H'], dom: { H: [1, 50] }, lhs: ['$M_{\\rm an} =$', '$M_{\\rm an} =$'] },
          hint: ['$\\coth x - 1/x = x/3 - x^3/45 + \\cdots$', '$\\coth x - 1/x = x/3 - x^3/45 + \\cdots$ です。'],
          sol: [[`$M_{\\rm an} = M_s\\mathcal L(H/a) \\approx M_sH/3a = ${Ms}\\times10^6\\,H/${3 * a}$.`, `$M_{\\rm an} = M_s\\mathcal L(H/a) \\approx M_sH/3a = ${Ms}\\times10^6\\,H/${3 * a}$ です。`], [`$M_{\\rm an} \\approx ${n(cf, 2)}\\,H$: linear, with no hysteresis, until $H$ approaches $a$.`, `$M_{\\rm an} \\approx ${n(cf, 2)}\\,H$ です。$H$ が $a$ に近づくまでは線形で、履歴はありません。`]],
        };
      }
      const Hs = r.pick([2000, 5000, 8000, 20000]), I = r.pick([1, 2, 5, 10]), Rc = r.pick([4, 5, 8]), N = Math.ceil((Hs * 2 * PI * (Rc / 100)) / I);
      return {
        q: [`To drive a ring of mean radius $${Rc}$ cm to $H = ${Hs}$ A/m with a supply limited to $${I}$ A, how many turns are needed at least?`, `平均半径 $${Rc}$ cm の環を、最大 $${I}$ A の電源で $H = ${Hs}$ A/m まで駆動するには、少なくとも何回巻けばよいですか。`],
        a: { type: 'int', v: N },
        hint: ['$N = H\\,2\\pi R/I$, rounded up.', '$N = H\\,2\\pi R/I$ を切り上げます。'],
        sol: [[`$N = ${Hs}\\times2\\pi\\times${Rc / 100}/${I} = ${n((Hs * 2 * PI * (Rc / 100)) / I, 2)}$.`, `$N = ${Hs}\\times2\\pi\\times${Rc / 100}/${I} = ${n((Hs * 2 * PI * (Rc / 100)) / I, 2)}$ です。`], [`At least $${N}$ turns: hard magnet steels need many more ampere-turns than soft cores to saturate.`, `少なくとも $${N}$ 回です。硬い磁石鋼を飽和させるには、軟らかい芯よりずっと多くのアンペア回数が必要です。`]],
      };
    },
  ];
})();
