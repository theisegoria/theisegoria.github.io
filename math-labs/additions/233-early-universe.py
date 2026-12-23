# Addition by hand: the early universe (exec'd by build.py). Lab 3 is 3D.
add_expansion('early-universe','The early universe: nucleosynthesis, recombination and the CMB','初期宇宙：元素合成・再結合・宇宙マイクロ波背景放射',r"""The first few hundred thousand years of the universe left two fossils that we can still measure: the light elements and the cosmic microwave background. A few minutes after the big bang the universe was a nuclear reactor that ran for about a quarter of an hour, and the helium it made, a quarter of all ordinary matter by mass, records how fast the universe expanded and how long a free neutron lives.

Some 380,000 years later the plasma cooled enough for electrons to join protons into hydrogen atoms, the universe became transparent, and the light released then reaches us today as a nearly perfect blackbody at 2.7 kelvin, imprinted with the sound waves that were ringing in the plasma at that moment. Both fossils are computed with ordinary physics: statistical mechanics for the equilibrium abundances, the weak and nuclear rates for when equilibrium fails, and the expansion rate from the Friedmann equation.

These experiments follow the neutron fraction through freeze-out and decay to the helium abundance, solve the Saha equation and Peebles’ three-level atom for recombination and the surface of last scattering, and place that surface around us in three dimensions to show how the size of its hot and cold spots measures the geometry of space.""",r"""宇宙の最初の数十万年は、今でも測ることのできる二つの化石を残しました。軽い元素と宇宙マイクロ波背景放射です。ビッグバンから数分後の宇宙は、約 15 分間だけ動いた原子炉で、そのときできたヘリウム（ふつうの物質の質量の 4 分の 1）は、宇宙がどれだけ速く膨張し、自由な中性子がどれだけ生きるかを記録しています。

約 38 万年後、プラズマが十分に冷えて電子が陽子と結びついて水素原子になると、宇宙は透明になりました。そのとき放たれた光は、ほぼ完全な 2.7 ケルビンの黒体として今日私たちに届き、その瞬間にプラズマの中で鳴っていた音波を刻んでいます。どちらの化石もふつうの物理で計算できます。平衡での存在量には統計力学を、平衡が破れる時期には弱い相互作用と原子核の反応率を、膨張率にはフリードマン方程式を使います。

ここでの実験では、中性子の割合を凍結と崩壊を通してヘリウムの存在量まで追い、再結合と最終散乱面についてサハの式とピーブルスの 3 準位原子を解き、その面を 3 次元で私たちのまわりに置いて、熱い点と冷たい点の大きさが空間の幾何をどう測るかを見ます。""",'physics',r'The Friedmann equation and the radiation era, Boltzmann statistics and chemical equilibrium, beta decay and nuclear binding',r'フリードマン方程式と放射優勢期、ボルツマン統計と化学平衡、ベータ崩壊と原子核の結合','B. D. Fields, P. Molaro and S. Sarkar (Particle Data Group) · Big-Bang nucleosynthesis, in Review of Particle Physics (2024)','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-bbang-nucleosynthesis.pdf',[
L('eu-bbn','1. Big Bang nucleosynthesis: helium from the neutron-proton freeze-out','1. ビッグバン元素合成：中性子と陽子の凍結からできるヘリウム',
 r"""One second after the big bang the universe was a soup of photons, electrons, positrons and neutrinos at about 1 MeV, with a trace of neutrons and protons, one baryon for every 1.6 billion photons. Weak reactions such as \(n+\nu_e\leftrightarrow p+e^-\) turned neutrons into protons and back, and while they were fast the ratio followed equilibrium, \(n/p=e^{-Q/T}\), with \(Q=1.293\) MeV the neutron-proton mass difference.

Try: Drag the cursor through the cooling universe.

The rates fall steeply with temperature, as \(T^5\), while the expansion rate falls only as \(T^2\), set by the energy density of the relativistic particles through \(g_*\). When the two cross, near 0.7 MeV, the reactions can no longer keep up and the ratio freezes at about one neutron for six protons. From then on free neutrons decay with lifetime \(\tau_n\).

Nuclei cannot yet form: deuterium is bound by only 2.22 MeV, and with over a billion photons per baryon there are always enough photons in the high-energy tail to break it apart. This deuterium bottleneck holds until the temperature falls to about 0.08 MeV, some three and a half minutes in. Then deuterium survives, and within moments almost every surviving neutron ends up in helium-4, the most tightly bound light nucleus.

Each helium nucleus holds two neutrons, so the helium mass fraction is twice the neutron fraction at that moment, \(Y_p=2X_n\). The result depends on physics we can vary: more neutrino species speed up the expansion, freeze-out happens earlier and hotter, and more helium is made, which is how helium counted the neutrino families before particle colliders did.""",
 r"""ビッグバンから 1 秒後、宇宙はおよそ 1 MeV の光子、電子、陽電子、ニュートリノのスープで、わずかな中性子と陽子が混ざっていました。光子 16 億個につきバリオン 1 個です。\(n+\nu_e\leftrightarrow p+e^-\) のような弱い相互作用の反応が中性子と陽子を互いに変え、反応が速いうちは比は平衡値 \(n/p=e^{-Q/T}\) に従いました。\(Q=1.293\) MeV は中性子と陽子の質量差です。

試す：冷えていく宇宙の中でカーソルをドラッグしてください。

反応率は温度とともに \(T^5\) で急に下がりますが、膨張率は \(T^2\) でしか下がりません。膨張率は相対論的な粒子のエネルギー密度によって \(g_*\) を通じて決まります。両者が交わる 0.7 MeV 付近で反応は追いつけなくなり、比は陽子 6 個に中性子 1 個ほどで凍結します。それ以降、自由な中性子は寿命 \(\tau_n\) で崩壊します。

原子核はまだできません。重水素の束縛エネルギーは 2.22 MeV しかなく、バリオン 1 個あたり 10 億個以上の光子があるので、高エネルギー側の裾にはそれを壊すのに十分な光子が常にあるからです。この重水素のボトルネックは、温度が約 0.08 MeV に下がる、およそ 3 分半後まで続きます。そこで重水素が生き残れるようになり、すぐに、生き残っていたほとんどすべての中性子が、最も強く束縛された軽い原子核であるヘリウム 4 に入ります。

ヘリウムの原子核には中性子が二つずつ入るので、ヘリウムの質量比はそのときの中性子の割合の 2 倍、\(Y_p=2X_n\) です。結果は変えることのできる物理に依存します。ニュートリノの種類が多いと膨張が速くなり、凍結がより早く高温で起こり、より多くのヘリウムができます。粒子加速器より先に、ヘリウムがニュートリノの世代の数を数えたのはこのためです。""",
 [('Neutron fraction','中性子の割合',r"\frac{dX_n}{dt}=\lambda_{pn}(1-X_n)-\lambda_{np}X_n"),
  ('Weak rates','弱い相互作用の反応率',r"\begin{aligned}\lambda_{np}&=\frac{255}{\tau_n}\,\frac{12+6q+q^2}{q^5}\\\lambda_{pn}&=\lambda_{np}e^{-q}\\q&=\frac QT\end{aligned}"),
  ('Expansion rate','膨張率',r"H=1.66\sqrt{g_*}\,\frac{T^2}{M_{\rm Pl}}"),
  ('Helium fraction','ヘリウムの割合',r"Y_p=2X_n(t_{\rm nuc})")],
 r'At \(T=1\) MeV equilibrium gives \(n/p=e^{-1.293}=0.274\), so \(X_n=0.274/1.274=0.215\). The reactions fall behind and the fraction freezes at \(X_n=0.148\). Deuterium takes over at \(T_{\rm nuc}=0.080\) MeV, which after electron-positron annihilation is \(t=1.32\ \mathrm s/0.080^2\), that is 207 s. By then free decay has reduced the neutrons by \(e^{-207/879.4}=0.790\), to \(X_n=0.117\), so \(Y_p=2\times0.117=0.234\).',
 r'\(T=1\) MeV では平衡から \(n/p=e^{-1.293}=0.274\) なので \(X_n=0.274/1.274=0.215\) です。反応は遅れをとり、割合は \(X_n=0.148\) で凍結します。重水素ができ始めるのは \(T_{\rm nuc}=0.080\) MeV で、電子と陽電子の対消滅の後では \(t=1.32\ \mathrm s/0.080^2\)、つまり 207 秒にあたります。そのときまでに自由崩壊で中性子は \(e^{-207/879.4}=0.790\) 倍に減り、\(X_n=0.117\) となるので、\(Y_p=2\times0.117=0.234\) です。',
 r'This is a two-step model: the weak rates are the high-temperature approximation of Bernstein, Brown and Feinberg, the bottleneck is placed where Saha equilibrium gives deuterium one percent of \(X_nX_p\), and all neutrons then go to helium at once. It lands about 0.01 below full reaction-network codes, which give 0.247 at the measured \(\eta=6.1\times10^{-10}\); the dependence on \(N_\nu\), \(\tau_n\) and \(\eta\) is right. Deuterium, helium-3 and lithium-7, which pin down \(\eta\), need the full network.',
 r'これは 2 段階のモデルです。弱い相互作用の反応率にはバーンスタイン、ブラウン、ファインバーグの高温近似を使い、ボトルネックはサハ平衡で重水素が \(X_nX_p\) の 1 パーセントになるところに置き、その後すべての中性子が一度にヘリウムになるとしています。結果は、測定された \(\eta=6.1\times10^{-10}\) で 0.247 を与える完全な反応ネットワークの計算より約 0.01 低くなりますが、\(N_\nu\)、\(\tau_n\)、\(\eta\) への依存は正しく出ます。\(\eta\) を決める重水素、ヘリウム 3、リチウム 7 には完全なネットワークが必要です。',
 r'Why does a fourth neutrino species increase the helium abundance?',r'4 種類目のニュートリノがあるとヘリウムの存在量が増えるのはなぜですか？',
 r'It adds to \(g_*\), so the universe expands faster at a given temperature; the weak reactions freeze out earlier, at a higher temperature where more neutrons remain, and less time passes before the bottleneck, so fewer decay.',
 r'\(g_*\) が増え、同じ温度で宇宙がより速く膨張するからです。弱い相互作用の反応は中性子がより多く残っている高い温度で早く凍結し、ボトルネックまでの時間も短くなって、崩壊する中性子も減ります。',
 [p('tau',r'Neutron lifetime \(\tau_n\) (s)',r'中性子の寿命 \(\tau_n\)（s）',700,1000,0.1,879.4),p('nu',r'Neutrino species \(N_\nu\)',r'ニュートリノの種類 \(N_\nu\)',1,6,0.1,3),p('leta',r'Baryons per photon \(\log_{10}\eta\)',r'光子あたりのバリオン \(\log_{10}\eta\)',-10,-8.7,0.01,-9.21),p('lt',r'Cursor \(\log_{10}(T/\mathrm{MeV})\)',r'カーソル \(\log_{10}(T/\mathrm{MeV})\)',-1.6,1,0.01,-1.3)]),
L('eu-saha','2. The Saha equation and recombination: when the universe turned transparent','2. サハの式と再結合：宇宙が透明になったとき',
 r"""Before recombination the universe was an ionized plasma, and photons scattered off free electrons so often that light could travel only a short way. Hydrogen holds its electron with 13.6 eV, yet the plasma became neutral only when the temperature fell to about 0.26 eV, around 3000 K. The reason is the enormous number of photons: \(1/\eta\approx1.6\times10^9\) per baryon.

Try: Drag the gold point to compare the two predictions at any redshift.

Even when the typical photon is far too weak, the few in the Wien tail above 13.6 eV outnumber the atoms and ionize them again. In chemical equilibrium the balance \(p+e^-\leftrightarrow\mathrm H+\gamma\) is the Saha equation, in which the factor \((m_ekT/2\pi\hbar^2)^{3/2}/n_H\), about \(10^{18}\) at recombination, measures how many quantum states are open to a free electron, and it must be beaten by \(e^{-13.6\,\mathrm{eV}/kT}\). Saha says the switch happens fast, near \(z=1370\).

Real recombination is slower, as Peebles showed in 1968. An electron captured directly to the ground state emits a photon that ionizes the next atom, and so does the Lyman-alpha photon from \(n=2\to1\), which is trapped by resonant scattering. Atoms reach the ground state only when that photon is redshifted out of the line or through the slow two-photon decay of the \(2s\) level, at 8.2 per second.

This bottleneck delays recombination to \(z\approx1270\) and leaves about three electrons per ten thousand atoms free forever. The visibility function, the probability that a photon last scattered at redshift \(z\), peaks near \(z_*\approx1090\): that is the surface of last scattering, the moment the CMB was released.""",
 r"""再結合の前、宇宙は電離したプラズマで、光子は自由電子にひんぱんに散乱され、光はわずかな距離しか進めませんでした。水素は 13.6 eV で電子を束縛していますが、プラズマが中性になったのは、温度が約 0.26 eV、およそ 3000 K に下がったときでした。理由は光子の数の多さで、バリオン 1 個あたり \(1/\eta\approx1.6\times10^9\) 個あります。

試す：金色の点をドラッグして、どの赤方偏移でも二つの予言を比べてください。

ふつうの光子のエネルギーがはるかに足りなくても、13.6 eV を超えるウィーン側の裾にある少数の光子が原子の数を上回り、原子を再び電離させます。化学平衡では、\(p+e^-\leftrightarrow\mathrm H+\gamma\) のつり合いはサハの式で表されます。再結合のころ約 \(10^{18}\) になる因子 \((m_ekT/2\pi\hbar^2)^{3/2}/n_H\) は、自由電子が入れる量子状態の多さを測り、\(e^{-13.6\,\mathrm{eV}/kT}\) がこれに打ち勝たなければなりません。サハの式は、切り替わりが \(z=1370\) 付近で急に起こると言います。

1968 年にピーブルスが示したように、実際の再結合はもっとゆっくりです。基底状態に直接捕まった電子は、次の原子を電離する光子を放ちます。\(n=2\to1\) のライマンα光子も同じで、共鳴散乱によって閉じ込められます。原子が基底状態に落ち着けるのは、その光子が赤方偏移で線から外れるか、毎秒 8.2 回というゆっくりした \(2s\) 準位の 2 光子崩壊を通るときだけです。

このボトルネックが再結合を \(z\approx1270\) まで遅らせ、原子 1 万個あたり約 3 個の電子を永久に自由なまま残します。光子が最後に散乱されたのが赤方偏移 \(z\) である確率を表す可視関数は \(z_*\approx1090\) 付近で最大になります。これが最終散乱面で、CMB が放たれた瞬間です。""",
 [('Saha equation','サハの式',r"\frac{x_e^2}{1-x_e}=\frac{1}{n_H}\Bigl(\frac{m_ekT}{2\pi\hbar^2}\Bigr)^{3/2}e^{-E_0/kT}"),
  ("Peebles' equation",'ピーブルスの式',r"\begin{aligned}\frac{dx_e}{dt}={}&C_r\Bigl[\beta(1-x_e)e^{-3E_0/4kT}\\&\quad{}-n_H\alpha_Bx_e^2\Bigr]\end{aligned}"),
  ('Chance of reaching the ground state','基底状態に落ち着く確率',r"C_r=\frac{\Lambda_{2s1s}+\Lambda_\alpha}{\Lambda_{2s1s}+\Lambda_\alpha+\beta}"),
  ('Visibility function','可視関数',r"g(z)=e^{-\tau}\frac{d\tau}{dz}")],
 r'At \(z=1100\) the radiation is at \(T=2.7255\times1101=3001\) K, so \(kT=0.259\) eV and \(e^{-13.6/0.259}=1.4\times10^{-23}\). The hydrogen density is \(n_H=1.9\times10^{-7}\times1101^3=253\ \mathrm{cm^{-3}}\) and the thermal factor is \(4.0\times10^{20}\ \mathrm{cm^{-3}}\). Saha therefore gives \(x_e^2/(1-x_e)=2.2\times10^{-5}\), that is \(x_e=0.0047\): almost fully neutral. The three-level atom still has \(x_e=0.145\) at that redshift, thirty times more, because the atoms cannot get rid of their Lyman-alpha photons fast enough.',
 r'\(z=1100\) では放射の温度は \(T=2.7255\times1101=3001\) K なので、\(kT=0.259\) eV、\(e^{-13.6/0.259}=1.4\times10^{-23}\) です。水素の密度は \(n_H=1.9\times10^{-7}\times1101^3=253\ \mathrm{cm^{-3}}\)、熱的な因子は \(4.0\times10^{20}\ \mathrm{cm^{-3}}\) です。したがってサハの式から \(x_e^2/(1-x_e)=2.2\times10^{-5}\)、つまり \(x_e=0.0047\) で、ほとんど完全に中性です。3 準位原子ではこの赤方偏移でもまだ \(x_e=0.145\) と 30 倍多く残ります。原子がライマンα光子を十分速く手放せないからです。',
 r'Helium is left out: it recombines earlier and adds a few percent to the free electrons above \(z\approx1600\). The case-B coefficient carries the factor 1.14 used in RECFAST to mimic a many-level atom; the result places last scattering about one percent below the \(z_*=1090\) of full codes. The universe is taken as flat with \(\Omega_mh^2=0.143\) and \(h=0.674\), and reionization by the first stars, near \(z\approx8\), is not included.',
 r'ヘリウムは省いています。ヘリウムはもっと早く再結合し、\(z\approx1600\) より上で自由電子を数パーセント増やします。B ケースの係数には、多準位の原子をまねるために RECFAST で使われる因子 1.14 をかけています。その結果、最終散乱は完全な計算の \(z_*=1090\) より約 1 パーセント低い位置になります。宇宙は \(\Omega_mh^2=0.143\)、\(h=0.674\) の平坦な宇宙とし、\(z\approx8\) 付近での最初の星による再電離は含めていません。',
 r'Why does hydrogen recombine at about 0.26 eV rather than at its binding energy of 13.6 eV?',r'水素が束縛エネルギーの 13.6 eV ではなく約 0.26 eV で再結合するのはなぜですか？',
 r'There are about \(1.6\times10^9\) photons per baryon, so until \(kT\) is a small fraction of 13.6 eV the photons in the high-energy tail of the Planck spectrum still outnumber the atoms and keep ionizing them.',
 r'バリオン 1 個あたり約 \(1.6\times10^9\) 個の光子があるので、\(kT\) が 13.6 eV のごく一部になるまでは、プランク分布の高エネルギー側の裾にある光子が原子の数を上回り、原子を電離し続けるからです。',
 [p('ombh2',r'Baryon density \(\Omega_bh^2\)',r'バリオン密度 \(\Omega_bh^2\)',0.01,0.04,0.0001,0.0224),p('z',r'Redshift \(z\)',r'赤方偏移 \(z\)',300,1800,5,1100)]),
L('eu-cmb','3. The cosmic microwave background: a blackbody and the size of the sound horizon','3. 宇宙マイクロ波背景放射：黒体と音響地平線の大きさ',
 r"""The light released at last scattering has been traveling ever since, stretched by a factor of 1091, and arrives as a blackbody at \(T_0=2.7255\) K whose spectrum the FIRAS instrument on COBE measured to better than 50 parts per million: the expansion redshifts a blackbody into a blackbody at a lower temperature. Its temperature is the same in every direction to one part in a hundred thousand, and the small differences are the imprint of sound.

Try: Drag the knob to move the surface and watch the peak.

Before recombination photons and baryons formed one fluid, with the photons giving it pressure and the baryons inertia, so that sound traveled at \(c_s=c/\sqrt{3(1+R)}\), where \(R=3\rho_b/4\rho_\gamma\). Every initial bump in density launched a spherical sound wave, and at recombination the waves froze where they were.

The distance a wave could travel by then, the sound horizon \(r_s\), is fixed by well-understood physics at about 144 Mpc today. Seen from 13.9 Gpc away it subtends about 0.6 degrees, and that angle sets the spacing of the peaks in the angular power spectrum, \(\ell_A=\pi D_M/r_s\approx302\), with the first peak shifted to \(\ell_1\approx220\) by the evolving gravitational potentials.

Here the last-scattering surface is drawn as a sphere around us, cut open to show the observer. If space were curved, light from the surface would be focused or spread on its way to us: in a closed universe the spots would look larger and the first peak would move to lower \(\ell\), in an open one smaller and higher. The measured \(\ell_1\) shows that space is flat to within a fraction of a percent.""",
 r"""最終散乱で放たれた光はそれ以来ずっと進み続け、1091 倍に引き伸ばされて、\(T_0=2.7255\) K の黒体として届きます。COBE 衛星の FIRAS はそのスペクトルを 50 ppm よりよい精度で測りました。膨張は黒体を、温度の低い黒体へと赤方偏移させるのです。温度はどの方向でも 10 万分の 1 の精度で同じで、そのわずかな違いが音の痕跡です。

試す：つまみをドラッグして面を動かし、ピークを見てください。

再結合の前、光子とバリオンは一つの流体をなし、光子が圧力を、バリオンが慣性を与えていたので、音は \(c_s=c/\sqrt{3(1+R)}\) の速さで伝わりました。ここで \(R=3\rho_b/4\rho_\gamma\) です。密度のはじめのこぶはそれぞれ球状の音波を送り出し、再結合のとき、波はそのときの位置で凍りつきました。

それまでに波が進めた距離、音響地平線 \(r_s\) は、よく理解された物理によって、今日の尺度で約 144 Mpc と決まります。13.9 Gpc 先から見ると、それは約 0.6 度に見え、この角度が角度パワースペクトルのピークの間隔 \(\ell_A=\pi D_M/r_s\approx302\) を決めます。第 1 ピークは、時間変化する重力ポテンシャルによって \(\ell_1\approx220\) にずれます。

ここでは最終散乱面を私たちのまわりの球として描き、切り開いて観測者を見せています。空間が曲がっていれば、面からの光は私たちに届くまでに集束したり広がったりします。閉じた宇宙では点が大きく見えて第 1 ピークは小さな \(\ell\) へ、開いた宇宙では点が小さく見えて大きな \(\ell\) へ移ります。測定された \(\ell_1\) は、空間が 1 パーセントよりよい精度で平坦であることを示しています。""",
 [('Blackbody spectrum','黒体のスペクトル',r"B_\nu=\frac{2h\nu^3}{c^2}\,\frac{1}{e^{h\nu/kT_0}-1}"),
  ('Sound horizon','音響地平線',r"\begin{aligned}r_s&=\int_0^{t_*}\frac{c_s\,dt}{a}\\[4pt]c_s&=\frac{c}{\sqrt{3(1+R)}}\end{aligned}"),
  ('Angle on the sky','空での角度',r"\theta_*=\frac{r_s}{D_M}"),
  ('Spacing of the peaks','ピークの間隔',r"\ell_A=\frac{\pi}{\theta_*}"),
  ('First peak','第 1 ピーク',r"\ell_1\approx(1-\phi_1)\,\ell_A")],
 r'With \(\Omega_bh^2=0.0224\) the baryons slow the sound to \(c/\sqrt{3(1+0.62)}=0.45c\) at recombination, and integrating gives \(r_s=144.3\) Mpc. In a flat universe the comoving distance to \(z_*=1090\) is \(D_M=13.86\) Gpc, so \(\theta_*=144.3/13860=0.01041\) rad, about \(0.60^\circ\). Then \(\ell_A=\pi/0.01041=302\), and with the phase shift \(\phi_1\approx0.27\) the first peak sits at \(\ell_1\approx0.73\times302=221\), where it is observed. The spectrum today peaks at 160.2 GHz, a wavelength of about 1.9 mm.',
 r'\(\Omega_bh^2=0.0224\) では、再結合のときバリオンが音速を \(c/\sqrt{3(1+0.62)}=0.45c\) に下げ、積分すると \(r_s=144.3\) Mpc になります。平坦な宇宙では \(z_*=1090\) までの共動距離は \(D_M=13.86\) Gpc なので、\(\theta_*=144.3/13860=0.01041\) rad、約 \(0.60^\circ\) です。すると \(\ell_A=\pi/0.01041=302\) で、位相のずれ \(\phi_1\approx0.27\) を入れると第 1 ピークは \(\ell_1\approx0.73\times302=221\) にあり、観測されるとおりです。今日のスペクトルは 160.2 GHz、波長約 1.9 mm で最大になります。',
 r'The hot and cold spots are a schematic random field with structure at the acoustic scales, drawn six times larger than true so that they can be seen; peak heights are not computed. The phase shift of the first peak is taken as the constant 0.267 of Doran and Lilley. Varying \(\Omega_k\) keeps \(\Omega_mh^2=0.143\) and \(h=0.674\) and adjusts \(\Omega_\Lambda\); the redshift of last scattering is held at 1090.',
 r'熱い点と冷たい点は、音響スケールに構造をもつ模式的な乱数の場で、見えるように実際の 6 倍の大きさで描いています。ピークの高さは計算していません。第 1 ピークの位相のずれは、ドーランとリリーによる一定値 0.267 としています。\(\Omega_k\) を変えるときは \(\Omega_mh^2=0.143\)、\(h=0.674\) を保ち、\(\Omega_\Lambda\) を調整しています。最終散乱の赤方偏移は 1090 に固定しています。',
 r'Why does the position of the first acoustic peak measure the curvature of space?',r'第 1 音響ピークの位置が空間の曲率を測るのはなぜですか？',
 r'The sound horizon \(r_s\) is a ruler of known length set by early-universe physics, and curvature changes the angle it subtends at a given distance, so \(\ell_1\propto D_M/r_s\) shifts with \(\Omega_k\).',
 r'音響地平線 \(r_s\) は初期宇宙の物理で決まる長さの分かったものさしで、曲率はそれが決まった距離で張る角度を変えるので、\(\ell_1\propto D_M/r_s\) が \(\Omega_k\) とともにずれるからです。',
 [p('omk',r'Curvature \(\Omega_k\)',r'曲率 \(\Omega_k\)',-0.1,0.1,0.002,0),p('ombh2',r'Baryon density \(\Omega_bh^2\)',r'バリオン密度 \(\Omega_bh^2\)',0.01,0.04,0.0001,0.0224)])])
