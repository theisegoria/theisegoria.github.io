'use strict';
(() => {
  const Q = (typeof window !== 'undefined' ? window : globalThis).LabQuestions ||= {};
  const P = (typeof window !== 'undefined' && window.Practice) || globalThis.Practice;
  const { fmtNum: n } = P.util;
  const DEG = Math.PI / 180, HC = 12398.4198, QE = 1.602176634e-19, CL = 2.99792458e8, MEC2 = 510998.95, LC = HC / MEC2, HOE = 6.62607015e-34 / QE;
  const LINES = [5461, 4339, 4047, 3650, 3125, 2535], SLOPE = 4.128e-15, NU0 = 43.9e13, EA = 4.886;
  const v0 = (lam) => SLOPE * (CL / (lam * 1e-10) - NU0);
  const METALS = [['cesium', 'セシウム', 2.1], ['potassium', 'カリウム', 2.3], ['sodium', 'ナトリウム', 2.36], ['calcium', 'カルシウム', 2.9], ['zinc', '亜鉛', 4.3]];
  const SRC = [1.542, 0.708, 0.209];

  /* ---------------- le-photoelectric ---------------- */
  Q['le-photoelectric'] = [
    (r) => {
      const k = r.int(0, 5), lam = LINES[k], form = r.int(0, 1);
      if (form === 0) {
        const E = HC / lam;
        return {
          q: [`Millikan illuminated sodium with the mercury line at $\\lambda = ${lam}$ Å. What is the energy $E = hc/\\lambda$ of one photon, in eV? Use $hc = 12398$ eV Å. Two decimals.`, `ミリカンはナトリウムに $\\lambda = ${lam}$ Å の水銀線を当てました。光子 1 個のエネルギー $E = hc/\\lambda$ は何 eV ですか。$hc = 12398$ eV Å を使い、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: E, tol: 0.006, unit: ['eV', 'eV'] },
          hint: ['Divide 12398 by the wavelength in ångströms.', '12398 を Å 単位の波長で割ります。'],
          sol: [[`$E = 12398/${lam} = ${n(E, 3)}$ eV.`, `$E = 12398/${lam} = ${n(E, 3)}$ eV です。`], ['Shorter wavelengths carry more energy per photon, which is why the ultraviolet lines need the largest stopping voltage.', '波長が短いほど光子 1 個のエネルギーは大きいので、紫外の線ほど大きな遮断電圧が必要になります。']],
          set: { line: k },
        };
      }
      const V = v0(lam), K = V * QE;
      return {
        q: [`For the ${lam} Å line the photocurrent from sodium stops at $V_0 = ${n(V, 3)}$ V. What is the largest kinetic energy of the photoelectrons, in units of $10^{-19}$ J? Three decimals.`, `${lam} Å の線では、ナトリウムからの光電流は $V_0 = ${n(V, 3)}$ V で止まります。光電子の最大運動エネルギーは何 $10^{-19}$ J ですか。小数第 3 位まで答えてください。`],
        a: { type: 'num', v: K * 1e19, tol: 0.0012 },
        hint: ['The fastest electron just fails to climb the potential: $K_{\\max} = eV_0$.', '最も速い電子がちょうど電位を登りきれません。$K_{\\max} = eV_0$ です。'],
        sol: [[`$K_{\\max} = eV_0 = 1.602\\times10^{-19} \\times ${n(V, 3)} = ${n(K * 1e19, 4)}\\times10^{-19}$ J.`, `$K_{\\max} = eV_0 = 1.602\\times10^{-19} \\times ${n(V, 3)} = ${n(K * 1e19, 4)}\\times10^{-19}$ J です。`], [`That is ${n(V, 3)} eV: in electronvolts the stopping voltage is the kinetic energy.`, `これは ${n(V, 3)} eV です。電子ボルトで表すと、遮断電圧がそのまま運動エネルギーになります。`]],
        set: { line: k },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [nm, nj, phi] = r.pick(METALS), lamNm = r.step(200, Math.floor(HC / 10 / (phi + 0.3) / 5) * 5, 5), V = HC / (lamNm * 10) - phi;
        return {
          q: [`Light of wavelength ${lamNm} nm falls on ${nm}, whose work function is ${n(phi, 2)} eV. What stopping voltage $V_0$ is needed? Use $hc = 1239.8$ eV nm. Two decimals.`, `波長 ${lamNm} nm の光を、仕事関数 ${n(phi, 2)} eV の${nj}に当てます。必要な遮断電圧 $V_0$ はいくらですか。$hc = 1239.8$ eV nm を使い、小数第 2 位まで答えてください。`],
          a: { type: 'num', v: V, tol: 0.006, unit: ['V', 'V'] },
          hint: ['Einstein: $eV_0 = hc/\\lambda - e\\phi$.', 'アインシュタインの式 $eV_0 = hc/\\lambda - e\\phi$ を使います。'],
          sol: [[`The photon energy is $1239.8/${lamNm} = ${n(HC / (lamNm * 10), 3)}$ eV.`, `光子のエネルギーは $1239.8/${lamNm} = ${n(HC / (lamNm * 10), 3)}$ eV です。`], [`Subtract the work function: $V_0 = ${n(HC / (lamNm * 10), 3)} - ${n(phi, 2)} = ${n(V, 3)}$ V. ${V > 0 ? 'The electron leaves with this much energy to spare.' : 'A negative value means no photoelectrons at all: the light is below threshold.'}`, `仕事関数を引くと $V_0 = ${n(HC / (lamNm * 10), 3)} - ${n(phi, 2)} = ${n(V, 3)}$ V です。${V > 0 ? '電子はこれだけのエネルギーの余りをもって飛び出します。' : '負の値は光電子がまったく出ないこと、つまり光がしきい値より下であることを意味します。'}`]],
        };
      }
      const [i, j] = r.sample([0, 1, 2, 3, 4, 5], 2).sort((a, b) => a - b), la = LINES[i], lb = LINES[j];
      const Va = Number(v0(la).toFixed(3)), Vb = Number(v0(lb).toFixed(3)), na = CL / (la * 1e-10), nb = CL / (lb * 1e-10), h = (QE * (Vb - Va)) / (nb - na);
      return {
        q: [`On sodium Millikan's line gives $V_0 = ${n(Va, 3)}$ V at ${la} Å and $V_0 = ${n(Vb, 3)}$ V at ${lb} Å. What value of Planck's constant follows, in units of $10^{-34}$ J s? Two decimals.`, `ナトリウムについて、ミリカンの直線は ${la} Å で $V_0 = ${n(Va, 3)}$ V、${lb} Å で $V_0 = ${n(Vb, 3)}$ V を与えます。プランク定数は何 $10^{-34}$ J s になりますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: h * 1e34, tol: 0.012 },
        hint: ['$h = e\\,\\Delta V_0/\\Delta\\nu$ with $\\nu = c/\\lambda$; the work function cancels.', '$\\nu = c/\\lambda$ として $h = e\\,\\Delta V_0/\\Delta\\nu$ です。仕事関数は打ち消し合います。'],
        sol: [[`$\\nu = c/\\lambda$ gives $${n(na / 1e14, 4)}\\times10^{14}$ Hz and $${n(nb / 1e14, 4)}\\times10^{14}$ Hz.`, `$\\nu = c/\\lambda$ から $${n(na / 1e14, 4)}\\times10^{14}$ Hz と $${n(nb / 1e14, 4)}\\times10^{14}$ Hz です。`], [`The slope is $${n(Vb - Va, 3)}/(${n((nb - na) / 1e14, 4)}\\times10^{14}) = ${n((Vb - Va) / (nb - na) * 1e15, 4)}\\times10^{-15}$ V s.`, `傾きは $${n(Vb - Va, 3)}/(${n((nb - na) / 1e14, 4)}\\times10^{14}) = ${n((Vb - Va) / (nb - na) * 1e15, 4)}\\times10^{-15}$ V s です。`], [`Times $e$: $h = ${n(h * 1e34, 3)}\\times10^{-34}$ J s, within a fraction of a percent of the modern 6.626.`, `$e$ を掛けると $h = ${n(h * 1e34, 3)}\\times10^{-34}$ J s で、現代の値 6.626 と 1% 未満の差です。`]],
        set: { line: j, fit: 1 },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const phi = r.step(1.8, 4.6, 0.05), la = r.step(200, 300, 10), lb = r.step(320, 420, 10), Va = HC / (la * 10) - phi, Vb = HC / (lb * 10) - phi;
        const lam0 = 1239.84198 / phi;
        return {
          q: [`A metal gives stopping voltages $${n(Va, 3)}$ V at ${la} nm and $${n(Vb, 3)}$ V at ${lb} nm. What is its threshold wavelength, in nm? Use $hc = 1239.8$ eV nm. Nearest nm.`, `ある金属で、${la} nm では遮断電圧 $${n(Va, 3)}$ V、${lb} nm では $${n(Vb, 3)}$ V でした。しきい波長は何 nm ですか。$hc = 1239.8$ eV nm を使い、1 nm 単位で答えてください。`],
          a: { type: 'num', v: lam0, tol: 1.2, unit: ['nm', 'nm'] },
          hint: ['First find the work function from either point, then $\\lambda_0 = hc/e\\phi$.', 'まずどちらかの点から仕事関数を求め、$\\lambda_0 = hc/e\\phi$ とします。'],
          sol: [[`At ${la} nm the photon carries $1239.8/${la} = ${n(HC / (la * 10), 3)}$ eV, so $e\\phi = ${n(HC / (la * 10), 3)} - ${n(Va, 3)} = ${n(phi, 3)}$ eV. The other point gives the same.`, `${la} nm の光子は $1239.8/${la} = ${n(HC / (la * 10), 3)}$ eV をもつので、$e\\phi = ${n(HC / (la * 10), 3)} - ${n(Va, 3)} = ${n(phi, 3)}$ eV です。もう一方の点からも同じ値が出ます。`], [`$\\lambda_0 = 1239.8/${n(phi, 3)} = ${n(lam0, 1)}$ nm: longer waves, however bright, release no electrons.`, `$\\lambda_0 = 1239.8/${n(phi, 3)} = ${n(lam0, 1)}$ nm です。それより長い波長の光は、どれほど明るくても電子を放出させません。`]],
        };
      }
      const kind = r.int(0, 2);
      const qs = [['The light on the sodium is made four times brighter at the same wavelength. What happens to the stopping voltage?', '同じ波長のまま、ナトリウムに当てる光を 4 倍明るくします。遮断電圧はどうなりますか。'],
        ['The same experiment is repeated with a zinc surface (larger work function) and the same six lines. What happens to the slope of $V_0$ against $\\nu$?', '同じ六本の線で、仕事関数のより大きい亜鉛の表面に替えて実験をくり返します。$\\nu$ に対する $V_0$ の傾きはどうなりますか。'],
        ['The light on the sodium is made four times brighter at the same wavelength. What happens to the saturated photocurrent?', '同じ波長のまま、ナトリウムに当てる光を 4 倍明るくします。飽和光電流はどうなりますか。']][kind];
      const opts = [[['It does not change', '変わらない'], ['It doubles', '2 倍になる'], ['It grows four times', '4 倍になる'], ['It falls', '小さくなる']],
        [['It does not change', '変わらない'], ['It becomes steeper', '急になる'], ['It becomes shallower', 'ゆるやかになる'], ['It becomes curved', '曲がる']],
        [['It grows four times', '4 倍になる'], ['It does not change', '変わらない'], ['It doubles', '2 倍になる'], ['It falls to zero', '0 になる']]][kind];
      const why = [['Brighter light means more photons, not more energetic ones; $eV_0 = h\\nu - e\\phi$ contains no intensity.', '明るい光は光子が多いだけで、1 個ずつのエネルギーは同じです。$eV_0 = h\\nu - e\\phi$ には強度が入っていません。'],
        ['The slope is $h/e$, a property of light and charge, not of the metal; only the intercept moves.', '傾きは $h/e$ で、金属ではなく光と電荷の性質です。動くのは切片だけです。'],
        ['Each photon frees at most one electron, so four times the photons give four times the current.', '光子 1 個は最大で電子 1 個しか放出しないので、光子が 4 倍なら電流も 4 倍になります。']][kind];
      return {
        q: qs, a: { type: 'choice', opts, v: 0 },
        hint: ['Ask what each photon does, and what changes when there are more of them.', '光子 1 個が何をするのか、そして光子が増えると何が変わるのかを考えます。'],
        sol: [why, ['This is the observation a wave theory of light could not explain: the energy of each electron depends on the color, not the brightness.', 'これは光の波動論では説明できなかった観測です。電子 1 個のエネルギーは光の明るさではなく色で決まります。']],
        set: { inten: kind === 1 ? 1 : 0.25 },
      };
    },
  ];

  /* ---------------- le-franck-hertz ---------------- */
  const GASES = [['mercury', '水銀', 4.886, ['This is in the ultraviolet: the 253.7 nm line Franck and Hertz saw appear once the electrons passed 4.9 eV.', 'これは紫外線で、電子が 4.9 eV を超えたときにフランクとヘルツが現れるのを見た 253.7 nm の線です。']], ['sodium vapor', 'ナトリウム蒸気', 2.104, ['This is the yellow sodium D line of street lamps.', 'これは街灯でおなじみの、ナトリウムの黄色い D 線です。']], ['potassium vapor', 'カリウム蒸気', 1.617, ['This is the deep red potassium line at the edge of the visible.', 'これは可視光の端にある、カリウムの深い赤の線です。']]];
  Q['le-franck-hertz'] = [
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const [gn, gj, Ea, note] = r.pick(GASES), lam = HC / Ea / 10;
        return {
          q: [`In ${gn} the current maxima of a Franck–Hertz tube are ${n(Ea, 3)} V apart. What wavelength of light do the excited atoms emit, in nm? Use $hc = 1239.8$ eV nm. One decimal.`, `${gj}を入れたフランク・ヘルツ管では、電流の極大が ${n(Ea, 3)} V 間隔で現れます。励起された原子が出す光の波長は何 nm ですか。$hc = 1239.8$ eV nm を使い、小数第 1 位まで答えてください。`],
          a: { type: 'num', v: lam, tol: 0.12, unit: ['nm', 'nm'] },
          hint: ['The energy each atom absorbs is given back as one photon: $\\lambda = hc/E_1$.', '各原子が吸収したエネルギーは光子 1 個として戻されます。$\\lambda = hc/E_1$ です。'],
          sol: [[`$\\lambda = 1239.8/${n(Ea, 3)} = ${n(lam, 2)}$ nm.`, `$\\lambda = 1239.8/${n(Ea, 3)} = ${n(lam, 2)}$ nm です。`], note],
        };
      }
      const Uc = r.step(0.5, 3, 0.1), k = r.int(1, 4), U1 = Uc + k * EA + r.step(-0.3, 0, 0.05), U2 = U1 + EA;
      return {
        q: [`A mercury tube shows current maxima at $U = ${n(U1, 2)}$ V and the next one at $U = ${n(U2, 2)}$ V. What excitation energy of mercury does this measure, in eV? Two decimals.`, `水銀を入れた管で、電流の極大が $U = ${n(U1, 2)}$ V に、次の極大が $U = ${n(U2, 2)}$ V に現れました。これは水銀の励起エネルギーを何 eV と測ったことになりますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: U2 - U1, tol: 0.006, unit: ['eV', 'eV'] },
        hint: ['The contact potential shifts every maximum equally; take the difference.', '接触電位はどの極大も同じだけずらします。差をとります。'],
        sol: [[`$\\Delta U = ${n(U2, 2)} - ${n(U1, 2)} = ${n(U2 - U1, 2)}$ V.`, `$\\Delta U = ${n(U2, 2)} - ${n(U1, 2)} = ${n(U2 - U1, 2)}$ V です。`], ['Each extra maximum means one more inelastic collision, so the spacing in volts is the excitation energy in electronvolts.', '極大が一つ増えるごとに非弾性衝突が一回増えるので、ボルトで測った間隔がそのまま電子ボルトで表した励起エネルギーです。']],
        set: { Uc, U: Math.min(30, Number(U2.toFixed(1))) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const Uc = r.step(0.5, 3, 0.1), Ur = r.step(0.5, 2.5, 0.1), U = r.step(Uc + 3, 30, 0.1), E = U - Uc, k = Math.floor(E / EA), rr = E - k * EA;
        return {
          q: [`Mercury vapor, excitation energy 4.886 eV. The accelerating voltage is $U = ${n(U, 1)}$ V and the contact potential $U_c = ${n(Uc, 1)}$ V. If every electron loses 4.886 eV the moment it reaches that energy, how much kinetic energy does it have at the grid, in eV? Two decimals.`, `水銀蒸気の励起エネルギーは 4.886 eV です。加速電圧は $U = ${n(U, 1)}$ V、接触電位は $U_c = ${n(Uc, 1)}$ V です。電子がそのエネルギーに達した瞬間に必ず 4.886 eV を失うとすると、格子での運動エネルギーは何 eV ですか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: rr, tol: 0.006, unit: ['eV', 'eV'] },
          hint: ['Find the energy $e(U - U_c)$, then remove as many whole 4.886 eV steps as fit.', 'エネルギー $e(U - U_c)$ を求め、4.886 eV のかたまりを入るだけ取り除きます。'],
          sol: [[`$e(U - U_c) = ${n(E, 2)}$ eV, which holds ${k} whole steps of 4.886 eV.`, `$e(U - U_c) = ${n(E, 2)}$ eV で、4.886 eV のかたまりがちょうど ${k} 個入ります。`], [`What is left is $${n(E, 2)} - ${k}\\times4.886 = ${n(rr, 3)}$ eV. ${rr > Ur ? `It exceeds $eU_r = ${n(Ur, 1)}$ eV, so the electron reaches the anode.` : `It is less than $eU_r = ${n(Ur, 1)}$ eV, so the electron is turned back.`}`, `残りは $${n(E, 2)} - ${k}\\times4.886 = ${n(rr, 3)}$ eV です。${rr > Ur ? `$eU_r = ${n(Ur, 1)}$ eV を上回るので、電子は陽極に届きます。` : `$eU_r = ${n(Ur, 1)}$ eV より小さいので、電子は押し戻されます。`}`]],
          set: { U, Uc, Ur },
        };
      }
      const Uc = r.step(0.5, 3, 0.1), k = r.int(1, 5), U = Uc + k * EA;
      return {
        q: [`In the ideal model (an electron loses 4.886 eV as soon as it has it), at what accelerating voltage does the current begin its fall number ${k}, if the contact potential is $U_c = ${n(Uc, 1)}$ V? Two decimals.`, `理想的なモデル（電子は 4.886 eV をもった瞬間にそれを失う）で、接触電位が $U_c = ${n(Uc, 1)}$ V のとき、${k} 番目の電流の落ち込みはどの加速電圧で始まりますか。小数第 2 位まで答えてください。`],
        a: { type: 'num', v: U, tol: 0.006, unit: ['V', 'V'] },
        hint: [`The fall starts when the ${k}th collision happens right at the grid.`, `${k} 回目の衝突がちょうど格子の位置で起こるとき、落ち込みが始まります。`],
        sol: [[`The electron reaches the grid with $e(U - U_c)$; the ${k}th collision sits at the grid when this equals $${k}\\times4.886 = ${n(k * EA, 3)}$ eV.`, `電子は $e(U - U_c)$ で格子に着きます。これが $${k}\\times4.886 = ${n(k * EA, 3)}$ eV に等しいとき、${k} 回目の衝突が格子の位置で起こります。`], [`$U = ${n(Uc, 1)} + ${n(k * EA, 3)} = ${n(U, 3)}$ V. Just above it the electrons arrive with almost nothing left and cannot climb $U_r$.`, `$U = ${n(Uc, 1)} + ${n(k * EA, 3)} = ${n(U, 3)}$ V です。それをわずかに超えると、電子はほとんどエネルギーを残さずに着き、$U_r$ を登れません。`]],
        set: { Uc, U: Math.min(30, Number(U.toFixed(1))) },
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const dmm = r.step(4, 12, 1), E = r.step(10.5, 28, 0.5), m = r.int(1, Math.floor(E / EA)), x = (m * EA * dmm) / E;
        return {
          q: [`Electrons cross a gap of $d = ${dmm}$ mm in a uniform field and arrive at the grid with ${n(E, 1)} eV, ignoring losses. In mercury, where does the excitation layer number ${m} sit, measured from the cathode, in mm? Two decimals.`, `電子が一様な電場の中で $d = ${dmm}$ mm のすきまを横切り、損失を無視すれば ${n(E, 1)} eV で格子に着くとします。水銀の中で、${m} 番目の励起層は陰極から何 mm の位置にありますか。小数第 2 位まで答えてください。`],
          a: { type: 'num', v: x, tol: 0.006, unit: ['mm', 'mm'] },
          hint: ['In a uniform field the energy gained grows in proportion to distance; each collision starts the gain again from zero.', '一様な電場では、得るエネルギーは距離に比例して増えます。衝突のたびに 0 からやり直します。'],
          sol: [[`The electron gains $${n(E, 1)}/${dmm} = ${n(E / dmm, 3)}$ eV per mm, so it needs $4.886/${n(E / dmm, 3)} = ${n((EA * dmm) / E, 3)}$ mm to reach 4.886 eV.`, `電子は 1 mm あたり $${n(E, 1)}/${dmm} = ${n(E / dmm, 3)}$ eV を得るので、4.886 eV に達するには $4.886/${n(E / dmm, 3)} = ${n((EA * dmm) / E, 3)}$ mm が必要です。`], [`Layer ${m} is at $${m}\\times${n((EA * dmm) / E, 3)} = ${n(x, 3)}$ mm. In a neon tube such layers glow as separate orange bands.`, `${m} 番目の層は $${m}\\times${n((EA * dmm) / E, 3)} = ${n(x, 3)}$ mm にあります。ネオン管では、このような層が別々のオレンジ色の帯として光ります。`]],
          set: { U: Math.min(30, E + 2), Uc: 2 },
        };
      }
      return {
        q: ['Why does the Franck–Hertz current fall at regular intervals instead of simply rising more slowly as collisions increase?', 'フランク・ヘルツ管の電流が、衝突が増えるにつれて単にゆるやかに増えるのではなく、一定の間隔で落ちるのはなぜですか。'],
        a: { type: 'choice', opts: [['Atoms accept energy only in one fixed amount, so electrons lose it in whole steps and arrive at the grid with too little left to climb the retarding voltage', '原子は決まった量のエネルギーしか受け取らないので、電子はそれを丸ごと失い、阻止電圧を登るには足りないエネルギーで格子に着くから'], ['Mercury atoms are ionized, and the ions block the electrons', '水銀原子が電離し、そのイオンが電子をさえぎるから'], ['Elastic collisions with heavy atoms slow the electrons a little at each step', '重い原子との弾性衝突で、電子が一段ごとに少し遅くなるから'], ['The grid voltage oscillates at a fixed frequency', '格子の電圧が一定の周波数で振動するから']], v: 0 },
        hint: ['Think about how much energy one electron can give one atom.', '電子 1 個が原子 1 個にどれだけのエネルギーを渡せるかを考えます。'],
        sol: [['Below 4.89 eV a collision with a mercury atom is elastic and costs the electron almost nothing (the atom is about 366 000 times heavier); at 4.89 eV the atom can be excited and takes exactly that energy.', '4.89 eV より下では、水銀原子との衝突は弾性的で、電子はほとんどエネルギーを失いません（原子は 約 36.6 万倍重いのです）。4.89 eV で原子は励起でき、ちょうどその量を受け取ります。'], ['Electrons that have just given up 4.89 eV near the grid cannot climb the retarding voltage, so the current falls each time a further collision fits into the tube: discrete energy levels, measured with a voltmeter.', '格子の近くで 4.89 eV を手放したばかりの電子は阻止電圧を登れないので、管の中にもう一回の衝突が収まるたびに電流が落ちます。電圧計で測った、とびとびのエネルギー準位です。']],
      };
    },
  ];

  /* ---------------- le-compton ---------------- */
  const setFor = (lam0, d) => { const i = SRC.indexOf(lam0); return i >= 0 && d >= 20 && d <= 150 ? { src: i, th: d } : undefined; };
  Q['le-compton'] = [
    (r) => {
      const d = r.pick([30, 45, 60, 75, 90, 105, 120, 135, 150]), form = r.int(0, 1), dl = LC * (1 - Math.cos(d * DEG));
      if (form === 0) {
        return {
          q: [`By how much does the wavelength of an X-ray photon increase when it is scattered by a free electron through $\\theta = ${d}^\\circ$? Use $h/m_ec = 0.02426$ Å. In Å, four decimals.`, `X 線の光子が自由電子に $\\theta = ${d}^\\circ$ だけ散乱されると、波長はどれだけ長くなりますか。$h/m_ec = 0.02426$ Å を使い、Å 単位で小数第 4 位まで答えてください。`],
          a: { type: 'num', v: dl, tol: 0.00006, unit: ['Å', 'Å'] },
          hint: ['$\\Delta\\lambda = (h/m_ec)(1 - \\cos\\theta)$.', '$\\Delta\\lambda = (h/m_ec)(1 - \\cos\\theta)$ です。'],
          sol: [[`$\\cos ${d}^\\circ = ${n(Math.cos(d * DEG), 4)}$, so $\\Delta\\lambda = 0.02426 \\times ${n(1 - Math.cos(d * DEG), 4)} = ${n(dl, 5)}$ Å.`, `$\\cos ${d}^\\circ = ${n(Math.cos(d * DEG), 4)}$ なので $\\Delta\\lambda = 0.02426 \\times ${n(1 - Math.cos(d * DEG), 4)} = ${n(dl, 5)}$ Å です。`], ['The same shift for every wavelength: it is the photon, not the wave, that recoils off the electron.', 'ずれはどの波長でも同じです。電子とはね返り合うのは、波ではなく光子なのです。']],
          set: { th: d, src: 1 },
        };
      }
      const lam0 = r.pick(SRC), l1 = lam0 + dl;
      return {
        q: [`X-rays of wavelength $\\lambda_0 = ${lam0}$ Å are scattered by graphite through $\\theta = ${d}^\\circ$. At what wavelength $\\lambda'$ is the modified line? In Å, four decimals.`, `波長 $\\lambda_0 = ${lam0}$ Å の X 線がグラファイトで $\\theta = ${d}^\\circ$ 散乱されます。変化した線の波長 $\\lambda'$ は何 Å ですか。小数第 4 位まで答えてください。`],
        a: { type: 'num', v: l1, tol: 0.00006, unit: ['Å', 'Å'] },
        hint: ['Add the Compton shift $0.02426(1 - \\cos\\theta)$ Å to the incident wavelength.', '入射波長にコンプトンのずれ $0.02426(1 - \\cos\\theta)$ Å を加えます。'],
        sol: [[`$\\Delta\\lambda = 0.02426(1 - \\cos ${d}^\\circ) = ${n(dl, 5)}$ Å.`, `$\\Delta\\lambda = 0.02426(1 - \\cos ${d}^\\circ) = ${n(dl, 5)}$ Å です。`], [`$\\lambda' = ${lam0} + ${n(dl, 5)} = ${n(l1, 5)}$ Å. The unmodified line stays at ${lam0} Å, from electrons bound so tightly that the whole atom recoils.`, `$\\lambda' = ${lam0} + ${n(dl, 5)} = ${n(l1, 5)}$ Å です。変化しない線は ${lam0} Å にとどまり、原子全体が反跳するほど強く束縛された電子によるものです。`]],
        set: setFor(lam0, d),
      };
    },
    (r) => {
      const form = r.int(0, 1);
      if (form === 0) {
        const lam0 = r.pick(SRC), d = r.step(30, 150, 15), l1 = lam0 + LC * (1 - Math.cos(d * DEG)), E0 = HC / lam0, E1 = HC / l1, K = E0 - E1;
        return {
          q: [`A ${lam0} Å X-ray photon is scattered by a free electron through $${d}^\\circ$. What kinetic energy does the electron carry away, in eV? Use $hc = 12398$ eV Å. Nearest eV.`, `${lam0} Å の X 線の光子が自由電子に $${d}^\\circ$ 散乱されます。電子が持ち去る運動エネルギーは何 eV ですか。$hc = 12398$ eV Å を使い、1 eV 単位で答えてください。`],
          a: { type: 'num', v: K, rel: 0.01, unit: ['eV', 'eV'] },
          hint: ['Find $\\lambda\'$, then $K = hc/\\lambda_0 - hc/\\lambda\'$.', '$\\lambda\'$ を求め、$K = hc/\\lambda_0 - hc/\\lambda\'$ とします。'],
          sol: [[`$\\lambda' = ${lam0} + 0.02426(1 - \\cos ${d}^\\circ) = ${n(l1, 5)}$ Å.`, `$\\lambda' = ${lam0} + 0.02426(1 - \\cos ${d}^\\circ) = ${n(l1, 5)}$ Å です。`], [`$E_0 = ${n(E0, 1)}$ eV and $E' = ${n(E1, 1)}$ eV.`, `$E_0 = ${n(E0, 1)}$ eV、$E' = ${n(E1, 1)}$ eV です。`], [`$K = ${n(K, 1)}$ eV: a small slice of the photon's energy, which is why the shift is only a few percent at X-ray wavelengths.`, `$K = ${n(K, 1)}$ eV です。光子のエネルギーのごく一部で、そのため X 線の波長ではずれが数パーセントにとどまります。`]],
          set: setFor(lam0, d),
        };
      }
      const E0 = r.pick([122, 279, 511, 662, 835, 1173, 1332]), d = r.step(30, 180, 15), E1 = E0 / (1 + (E0 / 510.999) * (1 - Math.cos(d * DEG)));
      return {
        q: [`A gamma ray of ${E0} keV is Compton scattered through $${d}^\\circ$. What is the energy of the scattered photon, in keV? Use $m_ec^2 = 511$ keV. One decimal.`, `${E0} keV のガンマ線が $${d}^\\circ$ だけコンプトン散乱されます。散乱された光子のエネルギーは何 keV ですか。$m_ec^2 = 511$ keV を使い、小数第 1 位まで答えてください。`],
        a: { type: 'num', v: E1, tol: 0.15, unit: ['keV', 'keV'] },
        hint: ["Divide the shift formula by $hc$: $1/E' - 1/E = (1 - \\cos\\theta)/m_ec^2$.", "ずれの式を $hc$ で割ると $1/E' - 1/E = (1 - \\cos\\theta)/m_ec^2$ です。"],
        sol: [[`$E' = E/[1 + (E/m_ec^2)(1 - \\cos\\theta)]$ with $E/m_ec^2 = ${n(E0 / 511, 4)}$ and $1 - \\cos\\theta = ${n(1 - Math.cos(d * DEG), 4)}$.`, `$E' = E/[1 + (E/m_ec^2)(1 - \\cos\\theta)]$ で、$E/m_ec^2 = ${n(E0 / 511, 4)}$、$1 - \\cos\\theta = ${n(1 - Math.cos(d * DEG), 4)}$ です。`], [`$E' = ${E0}/${n(1 + (E0 / 510.999) * (1 - Math.cos(d * DEG)), 4)} = ${n(E1, 2)}$ keV. For gamma rays, as in Compton's Table I, the photon gives up a large share of its energy.`, `$E' = ${E0}/${n(1 + (E0 / 510.999) * (1 - Math.cos(d * DEG)), 4)} = ${n(E1, 2)}$ keV です。コンプトンの表 I のようにガンマ線では、光子はエネルギーの大きな割合を手放します。`]],
      };
    },
    (r) => {
      const form = r.int(0, 2);
      if (form === 0) {
        const d = r.int(25, 150), dl = Number((LC * (1 - Math.cos(d * DEG))).toFixed(5)), th = Math.acos(1 - dl / LC) / DEG;
        return {
          q: [`A Compton spectrometer finds the modified line shifted by $\\Delta\\lambda = ${n(dl, 5)}$ Å. Through what angle were the X-rays scattered? Use $h/m_ec = 0.024263$ Å. In degrees, one decimal.`, `コンプトン分光器で、変化した線が $\\Delta\\lambda = ${n(dl, 5)}$ Å ずれていることがわかりました。X 線は何度散乱されましたか。$h/m_ec = 0.024263$ Å を使い、度で小数第 1 位まで答えてください。`],
          a: { type: 'num', v: th, tol: 0.15, unit: ['°', '°'] },
          hint: ['Solve $\\cos\\theta = 1 - \\Delta\\lambda/(h/m_ec)$.', '$\\cos\\theta = 1 - \\Delta\\lambda/(h/m_ec)$ を解きます。'],
          sol: [[`$\\cos\\theta = 1 - ${n(dl, 5)}/0.024263 = ${n(1 - dl / LC, 4)}$.`, `$\\cos\\theta = 1 - ${n(dl, 5)}/0.024263 = ${n(1 - dl / LC, 4)}$ です。`], [`$\\theta = ${n(th, 2)}^\\circ$. The shift never exceeds $2h/m_ec = 0.0485$ Å, reached in backscattering.`, `$\\theta = ${n(th, 2)}^\\circ$ です。ずれは後方散乱で達する $2h/m_ec = 0.0485$ Å を超えることはありません。`]],
          set: { th: d, src: 1 },
        };
      }
      if (form === 1) {
        const d = r.pick([60, 90, 120, 180]), k = 1 - Math.cos(d * DEG);
        return {
          q: [`Write the energy $E'$ (in keV) of a photon scattered through $${d}^\\circ$ as a function of its incident energy $x$ (in keV). Use $m_ec^2 = 511$ keV.`, `$${d}^\\circ$ 散乱された光子のエネルギー $E'$（keV）を、入射エネルギー $x$（keV）の関数として書いてください。$m_ec^2 = 511$ keV とします。`],
          a: { type: 'expr', v: `x/(1+${n(k, 6)}*x/511)`, vars: ['x'], dom: { x: [10, 2000] }, lhs: ["$E' =$", "$E' =$"] },
          hint: ['Start from $\\lambda\' - \\lambda = (h/m_ec)(1 - \\cos\\theta)$ and use $\\lambda = hc/E$.', '$\\lambda\' - \\lambda = (h/m_ec)(1 - \\cos\\theta)$ から始め、$\\lambda = hc/E$ を使います。'],
          sol: [[`Multiplying the shift formula by $1/hc$: $1/E' = 1/x + (1 - \\cos ${d}^\\circ)/511 = 1/x + ${n(k, 4)}/511$.`, `ずれの式に $1/hc$ を掛けると $1/E' = 1/x + (1 - \\cos ${d}^\\circ)/511 = 1/x + ${n(k, 4)}/511$ です。`], [`So $E' = x/(1 + ${n(k, 4)}x/511)$. For small $x$ the photon barely loses energy; for $x \\gg 511$ keV, $E'$ approaches $511/${n(k, 4)} = ${n(511 / k, 1)}$ keV whatever the incident energy.`, `したがって $E' = x/(1 + ${n(k, 4)}x/511)$ です。$x$ が小さいと光子はほとんどエネルギーを失わず、$x \\gg 511$ keV では入射エネルギーによらず $E'$ は $511/${n(k, 4)} = ${n(511 / k, 1)}$ keV に近づきます。`]],
        };
      }
      const E0 = r.pick([122, 279, 511, 662, 835, 1173, 1332]), q = (2 * E0) / 510.999, K = (E0 * q) / (1 + q);
      return {
        q: [`A detector sees gamma rays of ${E0} keV. What is the largest energy a single Compton scattering can give an electron (the Compton edge), in keV? One decimal.`, `検出器に ${E0} keV のガンマ線が入ります。1 回のコンプトン散乱で電子が受け取れる最大のエネルギー（コンプトン端）は何 keV ですか。小数第 1 位まで答えてください。`],
        a: { type: 'num', v: K, tol: 0.15, unit: ['keV', 'keV'] },
        hint: ['The electron gets the most when the photon is scattered straight back, $\\theta = 180^\\circ$.', '光子が真後ろ（$\\theta = 180^\\circ$）に散乱されるとき、電子は最も多くのエネルギーを得ます。'],
        sol: [[`At $180^\\circ$, $E' = E/(1 + 2E/m_ec^2) = ${E0}/${n(1 + q, 4)} = ${n(E0 / (1 + q), 2)}$ keV.`, `$180^\\circ$ では $E' = E/(1 + 2E/m_ec^2) = ${E0}/${n(1 + q, 4)} = ${n(E0 / (1 + q), 2)}$ keV です。`], [`The electron takes $K = ${E0} - ${n(E0 / (1 + q), 2)} = ${n(K, 2)}$ keV, the edge seen in every gamma-ray spectrum.`, `電子は $K = ${E0} - ${n(E0 / (1 + q), 2)} = ${n(K, 2)}$ keV を受け取ります。これがどのガンマ線スペクトルにも見える端です。`]],
      };
    },
  ];
})();
