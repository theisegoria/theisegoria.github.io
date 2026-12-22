# Addition by hand: compact objects (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('compact-objects','Compact objects: white dwarfs, neutron stars and the Chandrasekhar limit','コンパクト天体：白色矮星・中性子星・チャンドラセカール限界',r"""When a star runs out of fuel, what holds up its remains is no longer heat but quantum mechanics and, for the densest of them, the curvature of spacetime. A white dwarf packs a solar mass into a ball the size of the Earth and is supported by electrons that the Pauli principle forbids from sharing a state; a neutron star packs one and a half solar masses into a city-sized sphere of nuclear matter.

Both kinds of support have a ceiling. Electrons that are squeezed until they move near the speed of light lose the argument with gravity, which is why white dwarfs cannot exceed about 1.4 solar masses, and general relativity makes pressure itself a source of gravity, which is why neutron stars collapse to black holes above roughly two solar masses.

These experiments rebuild Landau’s energy argument for the maximum mass from a Fermi sphere of electrons, integrate the Tolman–Oppenheimer–Volkoff equations for neutron stars and compare them with Newtonian stars made of the same matter, and spin up a pulsar to see how its tilted magnetic field becomes a lighthouse and how its slowing spin reveals the field’s strength and the star’s age.""",r"""星が燃料を使い果たすと、残骸を支えるのはもはや熱ではなく、量子力学と、最も密度の高い天体では時空の曲がりです。白色矮星は太陽ほどの質量を地球ほどの大きさの球に詰め込み、パウリの原理によって同じ状態を共有できない電子に支えられています。中性子星は太陽の 1.5 倍ほどの質量を、都市ほどの大きさの核物質の球に詰め込んでいます。

どちらの支え方にも上限があります。光速近くまで押し込まれた電子は重力との勝負に負けるので、白色矮星は太陽質量の約 1.4 倍を超えられません。また一般相対論では圧力そのものが重力の源になるので、中性子星は太陽質量のおよそ 2 倍を超えるとブラックホールに崩壊します。

ここでの実験では、電子のフェルミ球からランダウのエネルギーによる最大質量の議論を組み立て直し、中性子星についてトルマン・オッペンハイマー・ヴォルコフ方程式を積分して同じ物質でできたニュートン重力の星と比べ、パルサーを回して、傾いた磁場が灯台になるしくみと、自転が遅くなる割合から磁場の強さと星の年齢が分かるしくみを見ます。""",'physics',r'Fermi-Dirac statistics and degeneracy pressure, hydrostatic equilibrium of stars, the Schwarzschild metric',r'フェルミ・ディラック統計と縮退圧、星の静水圧平衡、シュワルツシルト計量','J. M. Lattimer and M. Prakash · The physics of neutron stars, Science 304, 536 (2004)','https://arxiv.org/abs/astro-ph/0405262',[
L('co-fermi-landau','1. Landau’s argument: a Fermi sphere against gravity','1. ランダウの議論：重力に抗うフェルミ球',
 r"""In 1932 Landau found the maximum mass of a dead star with nothing more than an energy estimate. Put \(N\) electrons in a sphere of radius \(R\). The Pauli principle allows one electron per state, two per spin pair, so they fill every momentum state up to the Fermi momentum \(p_F=\hbar(3\pi^2n)^{1/3}\), a sphere in momentum space whose radius grows as \(1/R\) when the star is squeezed.

Try: Compress the star and watch the orange sphere shrink inside the lattice of occupied states.

Write \(x=p_F/m_ec\). Each electron carries on average the kinetic energy \(\langle\varepsilon\rangle\) of the Fermi sphere, while gravity binds it by about \(\tfrac35GM\mu_em_u/R\), where \(\mu_e\) nucleons come with each electron and supply the mass. While the electrons are slow, \(\langle\varepsilon\rangle=\tfrac3{10}x^2m_ec^2\) grows as \(1/R^2\) and beats gravity’s \(1/R\) at small radius, so the energy has a minimum: that is the white dwarf. Heavier stars sit deeper in the well and at smaller radius, \(R\propto M^{-1/3}\).

Squeeze far enough and \(x\) exceeds 1: the fastest electrons approach the speed of light, \(\langle\varepsilon\rangle\to\tfrac34xm_ec^2\), and kinetic and gravitational energy both scale as \(1/R\). Their ratio now depends only on the mass. Below a critical mass \(M_L\) the electrons still win and a minimum survives; above it gravity wins at every radius and the star collapses.

In the scene each dot is an occupied momentum state, drawn in units of \(p_F\) so that the lattice never changes; the orange sphere at \(p=m_ec\) shrinks inside it as you compress the star, and the states outside it are the relativistic electrons that soften the pressure.""",
 r"""1932 年、ランダウはエネルギーの見積もりだけで、燃え尽きた星の最大質量を求めました。半径 \(R\) の球に \(N\) 個の電子を入れます。パウリの原理により一つの状態には電子が一つ（スピンの対で二つ）しか入れないので、電子はフェルミ運動量 \(p_F=\hbar(3\pi^2n)^{1/3}\) までのすべての運動量状態を埋めます。これは運動量空間の球で、星を押し縮めると半径が \(1/R\) に比例して大きくなります。

試す：星を圧縮して、橙色の球が占有された状態の格子の中で縮んでいく様子を見てください。

\(x=p_F/m_ec\) と書きます。電子は平均してフェルミ球の運動エネルギー \(\langle\varepsilon\rangle\) をもち、一方で重力はおよそ \(\tfrac35GM\mu_em_u/R\) でそれを束縛します。ここで \(\mu_e\) は電子 1 個あたりの核子の数で、質量を担います。電子が遅いうちは \(\langle\varepsilon\rangle=\tfrac3{10}x^2m_ec^2\) が \(1/R^2\) で増え、小さな半径では重力の \(1/R\) に勝つので、エネルギーには最小値があります。それが白色矮星です。重い星ほど井戸の深く、小さな半径にあり、\(R\propto M^{-1/3}\) です。

十分に押し縮めると \(x\) は 1 を超え、最も速い電子は光速に近づき、\(\langle\varepsilon\rangle\to\tfrac34xm_ec^2\) となって、運動エネルギーと重力エネルギーはどちらも \(1/R\) に比例します。その比はもはや質量だけで決まります。臨界質量 \(M_L\) より軽ければ電子がまだ勝って最小値が残りますが、重ければどの半径でも重力が勝ち、星は崩壊します。

シーンの点は一つひとつが占有された運動量状態で、\(p_F\) を単位に描いているので格子は変わりません。星を圧縮すると、\(p=m_ec\) の橙色の球がその内側に縮み、球の外にある状態が、圧力を弱める相対論的な電子です。""",
 [('Kinetic energy per electron','電子 1 個の運動エネルギー',r"\langle\varepsilon\rangle=\frac{3m_ec^2}{x^3}\int_0^x\bigl(\sqrt{1+t^2}-1\bigr)t^2\,dt"),
  ('Radius of the star','星の半径',r"R=\frac{\hbar}{m_ecx}\Bigl(\frac{9\pi N}{4}\Bigr)^{1/3}"),
  ('Total energy per electron','電子 1 個あたりの全エネルギー',r"\frac EN=\langle\varepsilon\rangle-\frac35\frac{GM\mu_em_u}{R}"),
  ("Landau's maximum mass",'ランダウの最大質量',r"\begin{aligned}M_L&=\Bigl(\frac54\Bigr)^{3/2}\frac{3\sqrt\pi}{2}\frac{(\hbar c/G)^{3/2}}{(\mu_em_u)^2}\\&=\frac{6.99}{\mu_e^2}\,M_\odot\end{aligned}")],
 r'Take one solar mass of carbon and oxygen, \(\mu_e=2\). It holds \(N=M_\odot/2m_u=5.99\times10^{56}\) electrons, so \(R=6250\ \mathrm{km}/x\). Gravity per electron is \(-g\,x\,m_ec^2\) with \(g=\tfrac34(M/M_L)^{2/3}\). Here \(M_L=6.99/4=1.75\,M_\odot\), so \(g=0.517\). The minimum lies where \(d\langle\varepsilon\rangle/dx=g\), at \(x=1.23\). There the fastest electrons move at \(x/\sqrt{1+x^2}=0.78\,c\), the radius is \(R=5080\) km, and each electron is bound by \(0.26\,m_ec^2\), about 134 keV. The full calculation with a realistic density profile gives 5700 km, so the uniform sphere is within about 11 percent.',
 r'炭素と酸素からなる 1 太陽質量の星をとり、\(\mu_e=2\) とします。電子の数は \(N=M_\odot/2m_u=5.99\times10^{56}\) なので、\(R=6250\ \mathrm{km}/x\) です。電子 1 個あたりの重力エネルギーは \(-g\,x\,m_ec^2\) で、\(g=\tfrac34(M/M_L)^{2/3}\) です。ここで \(M_L=6.99/4=1.75\,M_\odot\) なので、\(g=0.517\) です。最小値は \(d\langle\varepsilon\rangle/dx=g\) となる \(x=1.23\) にあります。そこでは最も速い電子の速さが \(x/\sqrt{1+x^2}=0.78\,c\)、半径は \(R=5080\) km で、電子 1 個は \(0.26\,m_ec^2\)、約 134 keV で束縛されています。現実的な密度分布を使った完全な計算では 5700 km なので、一様な球の見積もりは約 11 パーセント以内に入っています。',
 r'The star is treated as a sphere of uniform density, so \(M_L\approx1.75\,M_\odot\) overshoots Chandrasekhar’s exact \(5.83/\mu_e^2=1.46\,M_\odot\), which comes from solving hydrostatic equilibrium with the full degenerate pressure. The scaling with \(\mu_e^{-2}\) and with \((\hbar c/G)^{3/2}\) is exact. The lattice of states is schematic: a real star has about \(10^{57}\) of them, not a thousand.',
 r'星を一様な密度の球として扱っているので、\(M_L\approx1.75\,M_\odot\) は、縮退圧をそのまま使って静水圧平衡を解いたチャンドラセカールの厳密な値 \(5.83/\mu_e^2=1.46\,M_\odot\) より大きくなります。\(\mu_e^{-2}\) と \((\hbar c/G)^{3/2}\) への依存のしかたは厳密です。状態の格子は模式的なもので、実際の星には千個ではなく約 \(10^{57}\) 個の状態があります。',
 r'Why does the energy minimum disappear above \(M_L\)?',r'\(M_L\) を超えるとエネルギーの最小値が消えるのはなぜですか？',
 r'Once the electrons are ultra-relativistic their kinetic energy scales as \(1/R\), the same as gravity, so the sign of the total is fixed by the mass alone; above \(M_L\) it is negative and keeps falling as \(R\) shrinks.',
 r'電子が超相対論的になると運動エネルギーは重力と同じく \(1/R\) に比例するので、全エネルギーの符号は質量だけで決まります。\(M_L\) を超えると負になり、\(R\) が小さくなるほど下がり続けます。',
 [p('M',r'Mass \(M\) (\(M_\odot\))',r'質量 \(M\)（\(M_\odot\)）',0.1,2.2,0.01,1),p('lx',r'Compression \(\log_{10}x\), \(x=p_F/m_ec\)',r'圧縮 \(\log_{10}x\)、\(x=p_F/m_ec\)',-1.3,1.7,0.01,0.09),c('mue','Composition','組成',0,1,1,0,[[r'\(\mu_e=2\) (He, C, O)',r'\(\mu_e=2\)（He・C・O）'],[r'\(\mu_e=2.15\) (Fe)',r'\(\mu_e=2.15\)（Fe）']])]),
L('co-tov','2. Neutron stars: the Tolman–Oppenheimer–Volkoff equations and the maximum mass','2. 中性子星：トルマン・オッペンハイマー・ヴォルコフ方程式と最大質量',
 r"""A neutron star is a single nucleus of about \(10^{57}\) neutrons, with a sprinkling of protons and electrons, held together by gravity. Its structure follows from the same balance as any star: at each radius the pressure gradient carries the weight of the layers above. In Newton’s theory that weight is \(Gm\rho/r^2\).

Try: Drag the gold star along the curve and watch the Newtonian twin of the same central density run away.

In general relativity three things change, and all of them strengthen gravity. The energy density \(\varepsilon\), not only the rest mass, attracts; pressure attracts too, through the terms \(P/c^2\) and \(4\pi r^3P/c^2\); and the factor \(1/(1-2Gm/rc^2)\) grows as the star approaches its own Schwarzschild radius. These are the Tolman–Oppenheimer–Volkoff equations.

Integrate outward from a chosen central density until the pressure vanishes, and the radius and mass of one star come out. Repeating for every central density traces the mass-radius curve. The fatal feature is the pressure term: to hold up a heavier star the matter must push harder, but a harder push is itself extra weight. Beyond some central density the extra pressure costs more than it supports, the mass turns over, and stars past the peak are unstable to collapse into a black hole.

For an ideal gas of free neutrons Oppenheimer and Volkoff found the peak in 1939 at only 0.71 solar masses, below the measured masses of real neutron stars. The strong repulsion between nucleons at short range makes nuclear matter much stiffer: the SLy equation of state, a fit to nuclear many-body calculations, reaches about 2.05 solar masses, enough for the heaviest pulsar measured, \(2.08\pm0.07\,M_\odot\). Newton’s theory with the same matter has no such peak at all.""",
 r"""中性子星は、約 \(10^{57}\) 個の中性子にわずかな陽子と電子が混ざった、重力でまとまった一つの巨大な原子核です。その構造は、ふつうの星と同じつり合いから決まります。各半径で、圧力の勾配がその上にある層の重さを支えます。ニュートンの理論では、その重さは \(Gm\rho/r^2\) です。

試す：金色の星を曲線に沿ってドラッグし、同じ中心密度のニュートン重力の双子が暴走するようすを見てください。

一般相対論では三つのことが変わり、どれも重力を強めます。静止質量だけでなくエネルギー密度 \(\varepsilon\) が引力を生みます。圧力も \(P/c^2\) と \(4\pi r^3P/c^2\) の項を通じて引力を生みます。そして因子 \(1/(1-2Gm/rc^2)\) は、星が自分自身のシュワルツシルト半径に近づくにつれて大きくなります。これがトルマン・オッペンハイマー・ヴォルコフ方程式です。

選んだ中心密度から外向きに、圧力が消えるところまで積分すると、一つの星の半径と質量が得られます。あらゆる中心密度でこれを繰り返すと、質量半径曲線が描けます。致命的なのは圧力の項です。重い星を支えるには物質がより強く押し返さなければなりませんが、その押し返しそのものが余分な重さになります。ある中心密度を超えると、増えた圧力は支える以上の重さを生み、質量は折り返し、ピークを越えた星はブラックホールへの崩壊に対して不安定になります。

自由中性子の理想気体について、オッペンハイマーとヴォルコフは 1939 年に、ピークがわずか太陽質量の 0.71 倍にあることを見いだしました。これは実際の中性子星の測定質量より小さい値です。核子どうしの近距離での強い斥力によって核物質ははるかに硬くなります。核多体計算に合わせた SLy 状態方程式は約 2.05 太陽質量に達し、測定された最も重いパルサー \(2.08\pm0.07\,M_\odot\) に届きます。同じ物質でもニュートンの理論にはこのようなピークがまったくありません。""",
 [('Pressure in general relativity','一般相対論での圧力',r"\frac{dP}{dr}=-\frac{G}{r^2}\,\frac{\varepsilon+P}{c^2}\,\frac{m+4\pi r^3P/c^2}{1-2Gm/rc^2}"),
  ('Mass inside the radius','半径の内側の質量',r"\frac{dm}{dr}=\frac{4\pi r^2\varepsilon}{c^2}"),
  ("Pressure in Newton's theory",'ニュートンの理論での圧力',r"\frac{dP}{dr}=-\frac{Gm\rho}{r^2}"),
  ('Redshift at the surface','表面の赤方偏移',r"1+z=\Bigl(1-\frac{2GM}{Rc^2}\Bigr)^{-1/2}")],
 r'With SLy matter and a central density of \(10^{15}\ \mathrm{g\,cm^{-3}}\), four times nuclear density, the equations give \(M=1.58\,M_\odot\) and \(R=11.4\) km. The compactness is \(GM/Rc^2=1.477\times1.58/11.4=0.205\), so light leaving the surface is redshifted by \(1+z=(1-0.410)^{-1/2}=1.302\). A Newtonian star with the same center weighs \(4.8\,M_\odot\) at 16.5 km: it is three times heavier because neither its energy nor its pressure adds to gravity. Raising the central density to \(2\times10^{15}\ \mathrm{g\,cm^{-3}}\) reaches the maximum, \(2.06\,M_\odot\) at 9.9 km.',
 r'SLy の物質で中心密度を核密度の 4 倍の \(10^{15}\ \mathrm{g\,cm^{-3}}\) とすると、方程式から \(M=1.58\,M_\odot\)、\(R=11.4\) km が得られます。コンパクトさは \(GM/Rc^2=1.477\times1.58/11.4=0.205\) なので、表面を出る光の赤方偏移は \(1+z=(1-0.410)^{-1/2}=1.302\) です。同じ中心をもつニュートン重力の星は 16.5 km で \(4.8\,M_\odot\) になります。エネルギーも圧力も重力に加わらないので、3 倍重いのです。中心密度を \(2\times10^{15}\ \mathrm{g\,cm^{-3}}\) まで上げると最大値の \(2.06\,M_\odot\)（9.9 km）に達します。',
 r'The SLy matter is the piecewise polytrope of Read and collaborators with a single crust piece, which shifts radii by about 0.1 km and the maximum mass by under one percent from the published fit. Newtonian stars use the rest-mass density as the source of gravity. Real neutron stars rotate and may contain exotic phases at their centers; the true maximum mass is still being measured.',
 r'SLy の物質には、リードらの区分的ポリトロープを外殻一つで使っています。そのため半径は公表された近似より約 0.1 km、最大質量は 1 パーセント未満ずれます。ニュートン重力の星では、静止質量密度を重力の源としています。実際の中性子星は自転し、中心に特異な相を含むかもしれません。本当の最大質量は今も測定が続いています。',
 r'Why does a free neutron gas give a maximum of only 0.71 solar masses?',r'自由中性子気体の最大質量が太陽質量の 0.71 倍にしかならないのはなぜですか？',
 r'Without nuclear repulsion the gas is soft, and as the neutrons turn relativistic its pressure grows only as fast as its energy density, so in general relativity the added pressure adds more weight than support well before the star can reach observed masses.',
 r'核力の斥力がないと気体は柔らかく、中性子が相対論的になると圧力はエネルギー密度と同じ速さでしか増えません。そのため一般相対論では、観測される質量に届くずっと前に、圧力の増加が支えより多くの重さを生んでしまいます。',
 [p('lrc',r'Central density \(\log_{10}\rho_c\) (\(\mathrm{g\,cm^{-3}}\))',r'中心密度 \(\log_{10}\rho_c\)（\(\mathrm{g\,cm^{-3}}\)）',14.3,16.2,0.01,15),c('eos','Matter','物質',0,1,1,0,[['nuclear matter (SLy)','核物質（SLy）'],['free neutron gas','自由中性子気体']])]),
L('co-pulsar','3. Pulsars: a magnetic lighthouse and its spin-down','3. パルサー：磁気の灯台と自転の減速',
 r"""In 1967 Jocelyn Bell found a radio source that ticked every 1.337 seconds. Only a neutron star could spin that fast without flying apart, and the pulses are its beam sweeping past us. The star’s magnetic field is close to a dipole whose axis is tilted by an angle \(\alpha\) from the spin axis.

Try: Press Play to spin the star, drag the pole to change \(\alpha\), and drag the gold pulsar through the diagram.

Charged particles torn off the surface stream out along the open field lines above the magnetic poles and radiate in a narrow cone around each pole. The field lines that close inside the light cylinder, where corotation would reach the speed of light, \(R_{LC}=cP/2\pi\), trap the plasma; those that reach it stay open, and the cone of open lines widens with the emission height, so the beam half-angle is about \(\rho\approx1.5\sqrt{r_{\rm em}/R_{LC}}\).

We sit at an angle \(\zeta\) from the spin axis. As the star turns through phase \(\phi\), the angle \(\psi\) between our line of sight and the pole follows spherical trigonometry, and we see a pulse whenever \(\psi<\rho\). If \(|\alpha-\zeta|>\rho\) the beam never reaches us, which is why most pulsars in the Galaxy are invisible from the Earth. If the far pole also passes within \(\rho\), an interpulse appears half a turn later.

The rotating magnet also radiates energy at the expense of its spin, so the period lengthens at the rate \(\dot P\). Equating magnetic dipole radiation to the loss of rotational energy gives the surface field and a characteristic age from \(P\) and \(\dot P\) alone. On the \(P\)–\(\dot P\) diagram young pulsars sit at the top left, magnetars at the top right, and the old recycled millisecond pulsars at the bottom left.""",
 r"""1967 年、ジョスリン・ベルは 1.337 秒ごとに時を刻む電波源を見つけました。それほど速く回ってばらばらにならないのは中性子星だけで、パルスはそのビームが私たちの前を横切るものです。星の磁場は双極子に近く、その軸は自転軸から角度 \(\alpha\) だけ傾いています。

試す：Play を押して星を回し、磁極をドラッグして \(\alpha\) を変え、金色のパルサーを図の中でドラッグしてください。

表面から引きはがされた荷電粒子は、磁極の上の開いた磁力線に沿って流れ出し、各極のまわりの狭い円錐に放射します。共回転の速さが光速に達する光円柱 \(R_{LC}=cP/2\pi\) の内側で閉じる磁力線はプラズマを閉じ込め、そこに届く磁力線は開いたままです。開いた磁力線の円錐は放射の高さとともに広がるので、ビームの半開き角はおよそ \(\rho\approx1.5\sqrt{r_{\rm em}/R_{LC}}\) です。

私たちは自転軸から角度 \(\zeta\) の方向にいます。星が位相 \(\phi\) だけ回るとき、視線と磁極のなす角 \(\psi\) は球面三角法に従い、\(\psi<\rho\) となるたびにパルスが見えます。\(|\alpha-\zeta|>\rho\) ならビームは私たちに届きません。銀河系のパルサーの大部分が地球から見えないのはこのためです。遠い方の極も \(\rho\) 以内を通れば、半回転後にインターパルスが現れます。

回転する磁石は自転を犠牲にしてエネルギーも放射するので、周期は \(\dot P\) の割合で長くなります。磁気双極子放射を回転エネルギーの損失と等しいとおくと、\(P\) と \(\dot P\) だけから表面磁場と特性年齢が得られます。\(P\)–\(\dot P\) 図では、若いパルサーは左上、マグネターは右上、再加速された古いミリ秒パルサーは左下にあります。""",
 [('Angle to the magnetic pole','磁極との角度',r"\cos\psi=\cos\alpha\cos\zeta+\sin\alpha\sin\zeta\cos\phi"),
  ('Width of the pulse','パルスの幅',r"\cos\rho=\cos\alpha\cos\zeta+\sin\alpha\sin\zeta\cos\tfrac W2"),
  ('Surface field','表面の磁場',r"B=3.2\times10^{19}\sqrt{P\dot P}\ \mathrm G"),
  ('Characteristic age','特性年齢',r"\tau=\frac{P}{2\dot P}"),
  ('Spin-down power','自転の減速による出力',r"\dot E=\frac{4\pi^2I\dot P}{P^3}")],
 r'The Crab pulsar has \(P=0.0334\) s and \(\dot P=4.21\times10^{-13}\). Its field is \(B=3.2\times10^{19}\sqrt{1.41\times10^{-14}}\) \(=3.8\times10^{12}\) G, its characteristic age \(\tau=0.0334/(8.42\times10^{-13})\ \mathrm s\) \(=1260\) yr, close to the 970 years since the supernova of 1054, and with \(I=10^{45}\ \mathrm{g\,cm^2}\) it loses \(\dot E=4.5\times10^{38}\ \mathrm{erg\,s^{-1}}\), the power that lights the Crab Nebula. Its light cylinder is at 1590 km, so \(\rho=1.5\sqrt{300/1590}=0.65\) rad, \(37^\circ\). Seen at \(\zeta=60^\circ\) with \(\alpha=45^\circ\), the pulse lasts \(W=2\arccos\frac{0.796-0.354}{0.612}=87.6^\circ\) of each turn.',
 r'かにパルサーは \(P=0.0334\) s、\(\dot P=4.21\times10^{-13}\) です。磁場は \(B=3.2\times10^{19}\sqrt{1.41\times10^{-14}}\) \(=3.8\times10^{12}\) G、特性年齢は \(\tau=0.0334/(8.42\times10^{-13})\ \mathrm s\) \(=1260\) 年で、1054 年の超新星からの 970 年に近い値です。\(I=10^{45}\ \mathrm{g\,cm^2}\) とすると、\(\dot E=4.5\times10^{38}\ \mathrm{erg\,s^{-1}}\) を失っていて、これがかに星雲を輝かせる力です。光円柱は 1590 km にあるので、\(\rho=1.5\sqrt{300/1590}=0.65\) rad、\(37^\circ\) です。\(\alpha=45^\circ\) の星を \(\zeta=60^\circ\) から見ると、パルスは各回転のうち \(W=2\arccos\frac{0.796-0.354}{0.612}=87.6^\circ\) の間続きます。',
 r'The beam assumes emission at a height of 300 km, or a fifth of the light cylinder when that is closer, and an intensity that falls to a tenth at the beam edge; real profiles have cores, cones and many components. The field formula takes \(R=10\) km and \(I=10^{45}\ \mathrm{g\,cm^2}\), and the age assumes a braking index of 3 and a birth period much shorter than today’s. In the scene the field lines and beams are drawn far smaller than the light cylinder.',
 r'ビームは高さ 300 km（光円柱の 5 分の 1 の方が近ければその高さ）からの放射を仮定し、強度はビームの縁で 10 分の 1 に下がるとしています。実際のパルス形状には中心成分や円錐成分など多くの成分があります。磁場の式は \(R=10\) km、\(I=10^{45}\ \mathrm{g\,cm^2}\) を使い、年齢は制動指数 3 と、今よりずっと短い誕生時の周期を仮定しています。シーンの磁力線とビームは、光円柱よりはるかに小さく描いています。',
 r'Why does a pulsar with \(\alpha=20^\circ\) seen from \(\zeta=70^\circ\) and \(\rho=15^\circ\) show no pulses?',r'\(\alpha=20^\circ\) のパルサーを \(\zeta=70^\circ\) から見ると、\(\rho=15^\circ\) のときパルスが見えないのはなぜですか？',
 r'The closest the magnetic pole ever comes to the line of sight is \(|\alpha-\zeta|=50^\circ\), larger than \(\rho\), and the far pole stays at least \(90^\circ\) away, so neither beam crosses the Earth.',
 r'磁極が視線に最も近づくときでも \(|\alpha-\zeta|=50^\circ\) で \(\rho\) より大きく、遠い方の極は少なくとも \(90^\circ\) 離れているので、どちらのビームも地球を横切りません。',
 [p('alpha',r'Magnetic inclination \(\alpha\) (°)',r'磁軸の傾き \(\alpha\)（°）',0,90,1,45),p('zeta',r'Line of sight \(\zeta\) (°)',r'視線の角度 \(\zeta\)（°）',0,180,1,60),p('lp',r'Period \(\log_{10}P\) (s)',r'周期 \(\log_{10}P\)（s）',-2.8,1.2,0.01,-1.48),p('lpd',r'Spin-down \(\log_{10}\dot P\)',r'周期の増加率 \(\log_{10}\dot P\)',-21,-11,0.01,-12.38)])])
