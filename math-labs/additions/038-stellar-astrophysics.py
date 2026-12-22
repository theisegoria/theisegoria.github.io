# Addition by hand: stellar astrophysics (exec'd by build.py after batch-six.py). All three labs have a 3D scene.
add_expansion('stellar-astrophysics','Stellar astrophysics: how stars shine and die','恒星天体物理：星の輝きと死','A star is a ball of gas held up against its own weight by pressure, and almost everything about it follows from that balance. Plot brightness against surface temperature and the stars fall on a diagonal band where mass alone sets color, size, luminosity and lifespan. Inside, one equation fixes the run of density, pressure and temperature from the center to the surface. When the fuel is gone, quantum mechanics takes over: a ball of electrons that cannot be squeezed closer holds up a white dwarf, and past a maximum mass of about 1.4 suns even that fails.','星は、自分の重さに対して圧力で支えられたガスの球で、星のほとんどの性質はこのつり合いから決まります。明るさを表面温度に対してプロットすると、星は斜めの帯に集まり、そこでは質量だけで色・大きさ・光度・寿命が決まります。内部では一本の方程式が中心から表面までの密度・圧力・温度の変化を決めます。燃料が尽きると量子力学が主役になります。これ以上詰められない電子の球が白色矮星を支え、太陽の約 1.4 倍の質量を超えるとそれすら支えきれなくなります。','physics','Thermodynamics and nuclear physics','熱力学と原子核物理','MIT OpenCourseWare · 8.901 Astrophysics I','https://ocw.mit.edu/courses/8-901-astrophysics-i-spring-2006/',[
L('star-hr','1. The Hertzsprung–Russell diagram','1. ヘルツシュプルング・ラッセル図',
 r"""Two numbers say most of what a star is: how much light it gives out (its luminosity L) and how hot its surface is (its effective temperature T). Plot one against the other and the stars do not scatter. Most fall on a diagonal band, the main sequence, where they fuse hydrogen in their cores and where mass alone fixes everything else: heavier stars are hotter, brighter, larger and shorter-lived.

Try: Drag the gold point along the main sequence and watch the star beside the Sun change color and size, while its spectrum slides to shorter wavelengths with Wien’s law.

The Stefan–Boltzmann law makes every point of the diagram a radius, so giants and white dwarfs separate themselves at once. Switch to “any star” to put a point anywhere and read off the radius it demands.""",
 r"""星の性質のほとんどは二つの数で表せます。放つ光の量（光度 L）と、表面の温度（有効温度 T）です。一方を他方に対してプロットすると、星はばらばらには散らばりません。大半は斜めの帯、主系列に乗ります。そこでは星は中心で水素を核融合していて、質量だけで他のすべてが決まります。重い星ほど高温で、明るく、大きく、寿命が短いのです。

試す：金色の点を主系列に沿ってドラッグすると、太陽と並んだ星の色と大きさが変わり、スペクトルはウィーンの法則に従って短い波長へ動きます。

ステファン・ボルツマンの法則により、図のどの点にも半径が決まるので、巨星と白色矮星はすぐに区別できます。「任意の星」に切り替えると、点を自由に置いて、その点が要求する半径を読み取れます。""",
 [('Stefan–Boltzmann law','ステファン・ボルツマンの法則',r"L=4\pi R^2\sigma T_{\rm eff}^4"),
  ("Wien's law",'ウィーンの法則',r"\lambda_{\max}T=2.898\ {\rm mm\,K}"),
  ('Planck spectrum','プランクのスペクトル',r"B_\lambda=\frac{2hc^2}{\lambda^5}\,\frac{1}{e^{hc/\lambda kT}-1}"),
  ('Main-sequence lifetime','主系列の寿命',r"t_{\rm MS}\approx 10\ {\rm Gyr}\,\frac{M/M_\odot}{L/L_\odot}")],
 r'A main-sequence star of 10 solar masses has \(L=1.4\,M^{3.5}=4400\,L_\odot\) and \(R=M^{0.6}=4.0\,R_\odot\), so \(T_{\rm eff}=5772\,{\rm K}\,(L/R^2)^{1/4}=23{,}600\) K, a blue-white B star whose spectrum peaks at \(\lambda_{\max}=2.898\times10^{-3}/23600=123\) nm in the ultraviolet. Its life is about \(10\ {\rm Gyr}\times10/4400=23\) Myr, four hundred times shorter than the Sun’s although it has ten times the fuel.',
 r'太陽の 10 倍の質量の主系列星では \(L=1.4\,M^{3.5}=4400\,L_\odot\)、\(R=M^{0.6}=4.0\,R_\odot\) なので、\(T_{\rm eff}=5772\,{\rm K}\,(L/R^2)^{1/4}=23{,}600\) K の青白い B 型星で、スペクトルのピークは \(\lambda_{\max}=2.898\times10^{-3}/23600=123\) nm の紫外線にあります。寿命はおよそ \(10\ {\rm Gyr}\times10/4400=23\) Myr で、燃料は 10 倍あるのに太陽の約 400 分の 1 です。',
 r'The mass–luminosity and mass–radius relations drawn here are empirical fits (\(L\propto M^{2.3}\), \(M^{4}\), \(M^{3.5}\) and \(M\) in four mass ranges, \(R\propto M^{0.9}\) below one solar mass and \(M^{0.6}\) above), good to a few tens of percent: real stars scatter with composition and age, and every star drifts up and to the right of its starting point as it ages. The catalogue stars are approximate. Colors are those of a black body, which real stellar spectra only roughly follow, and the lifetime assumes 10% of the hydrogen is burned at 0.7% efficiency.',
 r'ここに描いた質量光度関係と質量半径関係は経験的な近似です（四つの質量範囲で \(L\propto M^{2.3}\)、\(M^{4}\)、\(M^{3.5}\)、\(M\)、また \(R\) は太陽質量以下で \(M^{0.9}\)、以上で \(M^{0.6}\)）。精度は数十 % で、実際の星は組成と年齢によってばらつき、年を取るにつれて出発点から右上へずれていきます。図中の既知の星は概算値です。色は黒体の色で、実際の恒星のスペクトルはそれにおおよそしか従いません。寿命は水素の 10% が 0.7% の効率で燃えるものとして計算しています。',
 'Why does a star of ten solar masses live hundreds of times less long as the Sun, when it has only ten times the fuel?','太陽の 10 倍の質量の星は、燃料が 10 倍しかないのに、なぜ寿命が太陽の数百分の 1 なのですか？',
 r'Because it burns the fuel far faster: its luminosity is about 4400 times the Sun’s (\(L\propto M^{3.5}\)), so it spends its 10 times larger supply 440 times faster, and lasts about 1/440 as long, roughly 23 million years.',
 r'燃料をはるかに速く燃やすからです。光度は太陽の約 4400 倍（\(L\propto M^{3.5}\)）で、10 倍の燃料を 440 倍の速さで使い、寿命は約 1/440、およそ 2300 万年になります。',
 [c('mode','Star','星',0,1,1,0,[['Main sequence','主系列'],['Any star','任意の星']]),p('logM','Mass log₁₀(M/M☉), main sequence','質量 log₁₀(M/M☉)（主系列）',-1,1.75,0.01,0),p('logT','Temperature log₁₀(T/K), any star','温度 log₁₀(T/K)（任意の星）',3.4,4.8,0.01,3.76),p('logR','Radius log₁₀(R/R☉), any star','半径 log₁₀(R/R☉)（任意の星）',-2,3,0.05,0)]),
L('star-polytrope','2. Hydrostatic equilibrium and the polytrope','2. 流体静力学的平衡とポリトロープ',
 r"""Why does a star neither collapse nor blow apart? At every radius the pressure gradient must carry the weight of the gas above it, \(dP/dr=-Gm\rho/r^2\). If the pressure follows a power of the density, \(P=K\rho^{1+1/n}\), the equations of structure fold into one dimensionless equation, the Lane–Emden equation, and its solution θ(ξ) fixes the whole interior: density, pressure, temperature and enclosed mass.

Try: Drag the probe along the equator and read the local conditions.

The index n measures how soft the gas is. The star is cut open so that you can see the core. A larger n packs the same mass into a smaller, denser center, and the central temperature follows from the virial scaling \(T_c\propto\mu M/R\), which is why a star that contracts heats up.""",
 r"""星はなぜつぶれもせず、吹き飛びもしないのでしょうか。どの半径でも、圧力の勾配がその外側のガスの重さを支えなければなりません。\(dP/dr=-Gm\rho/r^2\) です。圧力が密度のべきに従うとき、\(P=K\rho^{1+1/n}\)、構造の方程式は一本の無次元の方程式、レーン・エムデン方程式にまとまり、その解 θ(ξ) が内部全体、つまり密度・圧力・温度・内側の質量を決めます。

試す：探針を赤道に沿ってドラッグして、その場の状態を読み取ってください。

指数 n はガスのやわらかさを表します。星を切り開いて、核が見えるようにしてあります。n が大きいほど同じ質量がより小さく密な中心に詰まり、中心温度はビリアル則 \(T_c\propto\mu M/R\) から決まります。収縮する星が熱くなる理由です。""",
 [('Lane–Emden equation','レーン・エムデン方程式',r"\frac{1}{\xi^2}\frac{d}{d\xi}\Big(\xi^2\frac{d\theta}{d\xi}\Big)=-\theta^n"),
  ('Interior of the star','星の内部',r"\begin{aligned}\rho&=\rho_c\theta^n\\\ P&=P_c\theta^{n+1}\\\frac{m}{M}&=\frac{\xi^2|\theta'|}{\xi_1^2|\theta_1'|}\end{aligned}"),
  ('Central concentration','中心への集中度',r"\frac{\rho_c}{\bar\rho}=\frac{\xi_1}{3|\theta_1'|}"),
  ('Gravitational energy','重力エネルギー',r"|\Omega|=\frac{3}{5-n}\frac{GM^2}{R}")],
 r'The Sun as an \(n=3\) polytrope (\(M=1\,M_\odot\), \(R=1\,R_\odot\), \(\mu=0.6\)): \(\xi_1=6.897\) and \(\rho_c/\bar\rho=54.18\), so \(\rho_c=54.18\times1.41=76\) g/cm³. The central pressure is \(P_c=11.05\,GM^2/R^4=1.2\times10^{16}\) Pa and the central temperature \(T_c=11.8\) MK. Half of the mass lies inside \(r=0.283\,R\), and the gravitational energy is \(|\Omega|=1.5\,GM^2/R\).',
 r'太陽を \(n=3\) のポリトロープとみなすと（\(M=1\,M_\odot\)、\(R=1\,R_\odot\)、\(\mu=0.6\)）、\(\xi_1=6.897\)、\(\rho_c/\bar\rho=54.18\) なので \(\rho_c=54.18\times1.41=76\) g/cm³ です。中心圧力は \(P_c=11.05\,GM^2/R^4=1.2\times10^{16}\) Pa、中心温度は \(T_c=11.8\) MK です。質量の半分は \(r=0.283\,R\) の内側にあり、重力エネルギーは \(|\Omega|=1.5\,GM^2/R\) です。',
 r'A polytrope is a model of the structure, not a calculation of it. The real Sun has \(\rho_c\approx150\) g/cm³ and \(T_c\approx15.7\) MK, because its composition and opacity change with radius, so no single n describes it. Here the gas is taken to be ideal with a constant mean molecular weight μ (0.6 for ionized solar material, 0.5 for pure hydrogen, 4/3 for pure helium), so that \(T\propto P/\rho=\theta\); radiation pressure and degeneracy are ignored. For n ≥ 5 the solution does not reach zero density at a finite radius, so n stops at 4.5.',
 r'ポリトロープは構造のモデルであって、構造の計算ではありません。実際の太陽の \(\rho_c\approx150\) g/cm³、\(T_c\approx15.7\) MK で、組成と不透明度が半径とともに変わるので、一つの n では表せません。ここではガスを一定の平均分子量 μ の理想気体とし（電離した太陽組成で 0.6、純水素で 0.5、純ヘリウムで 4/3）、\(T\propto P/\rho=\theta\) としています。放射圧と縮退は無視しています。n ≥ 5 では有限の半径で密度がゼロになる解がないので、n は 4.5 までにしています。',
 'What happens to the ratio of central to mean density as n increases from 0?','n を 0 から増やすと、中心密度と平均密度の比はどうなりますか？',
 r'It rises without bound: 1 for n = 0 (a uniform ball), 5.99 for n = 3/2, 54.2 for n = 3, because the same mass is packed ever more tightly towards the center.',
 r'限りなく増えます。n = 0（一様な球）で 1、n = 3/2 で 5.99、n = 3 で 54.2 と、同じ質量が中心へますます強く詰め込まれるからです。',
 [p('n','Polytropic index n','ポリトロープ指数 n',0,4.5,0.1,3),p('mass','Mass M (M☉)','質量 M（M☉）',0.1,20,0.1,1),p('rad','Radius R (R☉)','半径 R（R☉）',0.1,10,0.1,1),p('mu','Mean molecular weight μ','平均分子量 μ',0.5,1.3,0.01,0.6),p('s','Probe radius r/R','探針の半径 r/R',0.02,1,0.01,0.5)]),
L('star-degenerate','3. Degeneracy pressure and the Chandrasekhar limit','3. 縮退圧とチャンドラセカール限界',
 r"""A white dwarf is a star that has run out of fuel and is held up by something other than heat: electrons squeezed so close together that the Pauli principle forces them into ever higher momentum states, at any temperature. This degeneracy pressure depends on density alone.

Try: Drag the point along the mass–radius curve to watch the dwarf shrink beside the Earth, and its density profile move from the n = 3/2 polytrope towards the n = 3 one.

While the electrons are slow, \(P\propto\rho^{5/3}\), and a heavier dwarf is a smaller one. Squeeze further and the electrons approach the speed of light, the pressure softens to \(\rho^{4/3}\), and there is a largest mass that can be supported: the Chandrasekhar limit, about 1.46 solar masses for carbon and oxygen, fixed only by fundamental constants and the number of nucleons per electron.""",
 r"""白色矮星は燃料を使い果たし、熱以外のもので支えられている星です。電子がパウリの原理により、温度によらず、ますます高い運動量の状態へ押し込まれるほど密に詰められています。この縮退圧は密度だけで決まります。

試す：点を質量半径曲線に沿ってドラッグすると、地球と並んだ矮星が縮み、密度分布が n = 3/2 のポリトロープから n = 3 のものへ移っていきます。

電子が遅いうちは \(P\propto\rho^{5/3}\) で、重い矮星ほど小さくなります。さらに押しつぶすと電子は光速に近づき、圧力は \(\rho^{4/3}\) へやわらかくなって、支えられる質量に上限が生じます。これがチャンドラセカール限界で、炭素と酸素なら太陽質量の約 1.46 倍、基本定数と電子一個あたりの核子数だけで決まります。""",
 [('Degeneracy pressure','縮退圧',r"\begin{aligned}P={}&\frac{\pi m_e^4c^5}{3h^3}\Big[x(2x^2-3)\sqrt{1+x^2}\\&\quad{}+3\sinh^{-1}x\Big]\end{aligned}"),
  ('Density','密度',r"\rho=\frac{\mu_e m_u}{3\pi^2}\Big(\frac{m_ec}{\hbar}\Big)^3x^3"),
  ('Hydrostatic equilibrium','流体静力学的平衡',r"\frac{dP}{dr}=-\frac{Gm\rho}{r^2}"),
  ('Chandrasekhar limit','チャンドラセカール限界',r"M_{\rm Ch}=\frac{5.83}{\mu_e^2}\,M_\odot")],
 r'With \(\mu_e=2\) and a central density of \(10^6\) g/cm³, the electron momentum is \(x_c=p_F/m_ec=0.80\), only mildly relativistic. Integrating hydrostatic equilibrium outwards gives \(M=0.40\,M_\odot\) and \(R=1.72\,R_\oplus=11{,}000\) km. At \(3\times10^7\) g/cm³ the mass has reached \(1.0\,M_\odot\) and the radius has shrunk to \(0.88\,R_\oplus\), about that of Sirius B. The limit is \(M_{\rm Ch}=5.83/4=1.46\,M_\odot\) for carbon–oxygen, and \(1.26\,M_\odot\) for iron (\(\mu_e=2.15\)).',
 r'\(\mu_e=2\)、中心密度 \(10^6\) g/cm³ のとき、電子の運動量は \(x_c=p_F/m_ec=0.80\) で、相対論的になり始めた程度です。流体静力学的平衡を外側へ積分すると \(M=0.40\,M_\odot\)、\(R=1.72\,R_\oplus=11{,}000\) km になります。\(3\times10^7\) g/cm³ では質量が \(1.0\,M_\odot\) に達し、半径は \(0.88\,R_\oplus\) まで縮み、シリウス B とほぼ同じです。限界は炭素・酸素で \(M_{\rm Ch}=5.83/4=1.46\,M_\odot\)、鉄（\(\mu_e=2.15\)）で \(1.26\,M_\odot\) です。',
 r'This is the cold, non-rotating, Newtonian star of Chandrasekhar (1935) with non-interacting electrons. Real white dwarfs are slightly larger because they are warm (the observed Sirius B is about 5% above the curve, and the point is drawn from approximate catalogue values), and Coulomb attraction, general relativity and inverse beta decay (which begin to matter near 10⁹ to 10¹⁰ g/cm³) make real stars unstable before the curve reaches M_Ch. The right-hand end of the curve is therefore the idealized limit, not a state a real star reaches. Pure hydrogen (μₑ = 1) is a thought experiment.',
 r'これは冷たく、自転せず、ニュートン重力で、電子が相互作用しない、チャンドラセカール（1935）の星です。実際の白色矮星は温かいのでわずかに大きく（観測されるシリウス B は曲線より約 5% 大きく、点は概算の観測値で描いています）、さらにクーロン引力、一般相対性理論、逆ベータ崩壊（10⁹ から 10¹⁰ g/cm³ 付近で効き始めます）により、曲線が M_Ch に届く前に実際の星は不安定になります。したがって曲線の右端は理想化した極限で、実際の星が到達する状態ではありません。純水素（μₑ = 1）は思考実験です。',
 'Why does adding mass to a white dwarf make it smaller?','白色矮星に質量を加えると、なぜ小さくなるのですか？',
 r'More mass means more weight to carry, so the central pressure must rise. Degeneracy pressure rises only with density (\(P\propto\rho^{5/3}\)), so the star must be squeezed denser, and since the mass is larger the radius ends up smaller: \(R\propto M^{-1/3}\).',
 r'質量が増えると支える重さが増えるので、中心圧力が上がらなければなりません。縮退圧は密度でしか上がらない（\(P\propto\rho^{5/3}\)）ので、星はより密に押しつぶされ、質量が大きいのに半径は小さくなります。\(R\propto M^{-1/3}\) です。',
 [p('logrho','Central density log₁₀ ρ_c (g/cm³)','中心密度 log₁₀ ρ_c（g/cm³）',5,11,0.05,6.5),c('mue','Composition','組成',0,2,1,0,[['μₑ = 2 (He, C, O)','μₑ = 2（He・C・O）'],['μₑ = 2.15 (Fe)','μₑ = 2.15（Fe）'],['μₑ = 1 (pure H)','μₑ = 1（純水素）']])])])
