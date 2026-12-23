# Addition by hand: nuclear reactors (exec'd by build.py). Lab 1 is 3D.
add_expansion('nuclear-reactors','Nuclear reactors: a chain reaction held at one','原子炉：連鎖反応を1に保つ',r'A power reactor keeps each generation of fission neutrons exactly as large as the last, and it can be held there by hand only because a fraction of a percent of those neutrons arrive seconds late, while water that thins as it heats pulls the chain reaction back by itself.',r'発電用の原子炉は、核分裂中性子の各世代を前の世代とちょうど同じ大きさに保ちます。それを人の手で保てるのは、その中性子のうち 1% に満たない一部が数秒遅れて現れるからで、さらに水は熱くなると薄くなり、連鎖反応をひとりでに引き戻します。','engineering',r'Fission and binding energy, exponential growth and linear differential equations, diffusion, the Boltzmann distribution',r'核分裂と結合エネルギー、指数関数的な増加と線形微分方程式、拡散、ボルツマン分布','Neutron Science and Reactor Physics (MIT OpenCourseWare 22.05, Fall 2009)','https://ocw.mit.edu/courses/22-05-neutron-science-and-reactor-physics-fall-2009/',[
L('pwr-core','1. Inside a pressurized-water reactor core','1. 加圧水型原子炉の炉心の内部',
 r"""The core of a large pressurized-water reactor is 193 square fuel assemblies, each a bundle of 264 zirconium tubes filled with uranium dioxide pellets, standing 3.66 m tall inside a steel vessel with walls 22 cm thick. Water at 15.5 MPa and about 300 °C flows up through them; it carries the heat away and also slows the neutrons, which is what lets them fission uranium-235.

Try: Move the rods with the handle, and watch \(k_{\rm eff}\) and the shape of the flux.

The state of the chain reaction is one number, the effective multiplication factor \(k_{\rm eff}\): the number of neutrons in one generation divided by the number in the generation before. At \(k_{\rm eff}=1\) the reactor is critical and its power stays where it is.

Two things hold it there. Boric acid dissolved in the water absorbs neutrons evenly throughout the core and is changed slowly, over the months of a fuel cycle, as the fuel burns. Control-rod clusters, fingers of silver-indium-cadmium alloy that slide into guide tubes in about a quarter of the assemblies, absorb neutrons where they are inserted and can be moved in seconds. A rod changes not only \(k_{\rm eff}\) but also the shape of the flux: neutrons are born where neutrons already are, so a bank inserted from the top pushes the flux, and the power, toward the bottom of the core. Move the rods with the handle and watch both.""",
 r"""大型の加圧水型原子炉の炉心は、193 体の四角い燃料集合体でできています。それぞれは、二酸化ウランのペレットを詰めたジルコニウムの管 264 本の束で、高さ 3.66 m、厚さ 22 cm の鋼の容器の中に立っています。15.5 MPa、約 300 °C の水がその中を下から上へ流れ、熱を運び去ると同時に中性子を減速させます。これが、中性子がウラン 235 を核分裂させられる理由です。

試す：ハンドルで制御棒を動かし、\(k_{\rm eff}\) と中性子束の形の変化を見てください。

連鎖反応の状態は、実効増倍率 \(k_{\rm eff}\) という一つの数で表されます。ある世代の中性子の数を、その前の世代の数で割ったものです。\(k_{\rm eff}=1\) のとき原子炉は臨界で、出力はそのまま保たれます。

それを保つ手段は 2 つあります。水に溶かしたホウ酸は炉心全体で一様に中性子を吸収し、燃料が燃えるのに合わせて、燃料サイクルの数か月をかけてゆっくり変えます。制御棒クラスタは、銀・インジウム・カドミウム合金の細い棒で、集合体の約 4 分の 1 にある案内管に差し込まれ、挿入された場所で中性子を吸収し、数秒で動かせます。制御棒は \(k_{\rm eff}\) だけでなく、中性子束の形も変えます。中性子はすでに中性子がある場所で生まれるので、上から挿入した制御棒群は、中性子束を、したがって出力を、炉心の下の方へ押しやります。ハンドルで制御棒を動かし、両方の変化を見てください。""",
 [('Flux along the core','炉心の軸方向の中性子束',r"\begin{aligned}&-D\,\phi''(z)+\bigl(DB_r^2+\Sigma_a(z)\bigr)\phi(z)\\&\quad=\frac{\nu\Sigma_f}{k_{\rm eff}}\,\phi(z)\end{aligned}"),
  ('Radial buckling','半径方向のバックリング',r"B_r=\frac{2.405}{R}"),
  ('Shape of the flux','中性子束の形',r"\phi(r,z)=J_0(B_rr)\,\phi(z)"),
  ('Reactivity','反応度',r"\rho=1-\frac1{k_{\rm eff}}")],
 r'With 1375 ppm of boron and the rods half inserted, \(k_{\rm eff}=1.0000\): the core is critical, with an axial peaking factor of 2.12, the flux crowded into the lower half. Withdrawing the rods completely adds 491 pcm of reactivity (1 pcm is \(10^{-5}\)), the flux returns to a cosine with peaking 1.56, and the power would grow with a period of 1.3 s. Inserting them fully instead takes away 1442 pcm. At this rod position each extra ppm of boron is worth about \(-10\) pcm, so the 491 pcm of the rods corresponds to about 49 ppm.',
 r'ホウ素 1375 ppm で制御棒を半分挿入すると \(k_{\rm eff}=1.0000\) で、炉心は臨界です。軸方向のピーキング係数は 2.12 で、中性子束は下半分に集まっています。制御棒を完全に引き抜くと 491 pcm の反応度が加わり（1 pcm は \(10^{-5}\)）、中性子束はピーキング 1.56 の余弦の形に戻り、出力は 1.3 s のペリオドで増えていきます。逆に完全に挿入すると 1442 pcm が取り除かれます。この制御棒位置では、ホウ素 1 ppm あたりの価値は約 \(-10\) pcm なので、制御棒の 491 pcm は約 49 ppm に相当します。',
 r'The core is a one-group diffusion model: a bare cylinder 3.66 m tall with an extrapolated radius of 1.8 m, a radial \(J_0\) shape, the rods smeared over the whole cross-section of the core and all banks moved together. Real cores are described with two or more energy groups and assembly-by-assembly detail, insert their banks in overlapping steps and keep them nearly withdrawn at power. The vessel and internals are drawn to the proportions of a four-loop plant, simplified: each rod cluster is drawn as one bar, and the flux on the cut faces is the model’s, not a measurement.',
 r'炉心は 1 群拡散モデルです。高さ 3.66 m、外挿半径 1.8 m の裸の円柱で、半径方向は \(J_0\) の形とし、制御棒は炉心の断面全体にならし、すべての制御棒群を一緒に動かしています。実際の炉心は 2 群以上のエネルギー群と集合体ごとの詳細で記述され、制御棒群は重なり合う段階で挿入し、出力運転中はほぼ引き抜いた状態に保ちます。容器と炉内構造物は 4 ループプラントの比率で、簡略化して描いています。各制御棒クラスタは 1 本の棒として描き、切断面の中性子束はモデルの値で、測定値ではありません。',
 'Why does inserting control rods from the top shift the power toward the bottom of the core?','上から制御棒を挿入すると、出力が炉心の下の方へ移るのはなぜですか？',
 r'Fission neutrons are born where fissions happen, which is where the flux already is. The rods absorb neutrons in the top of the core, fewer fissions there produce fewer new neutrons there, and the self-sustaining distribution settles with its weight in the unrodded bottom.',
 r'核分裂中性子は、核分裂が起こる場所、つまりすでに中性子束がある場所で生まれます。制御棒が炉心の上部で中性子を吸収すると、そこでの核分裂が減り、そこで生まれる新しい中性子も減るので、自己維持する分布は、制御棒のない下部に重心を移して落ち着きます。',
 [p('ins','Rod insertion (%)','制御棒挿入量（%）',0,100,1,50),p('ppm','Boron in the water (ppm)','水中のホウ素濃度（ppm）',1200,2000,5,1375)]),
L('point-kinetics','2. Point kinetics: why delayed neutrons make control possible','2. 一点炉動特性：遅発中性子が制御を可能にする理由',
 r"""A neutron in a light-water reactor lives about 20 microseconds from birth to the fission it causes. If every neutron were prompt, a reactivity of only 100 pcm would multiply the power by \(e^{0.001/0.00002}=e^{50}\) in a second, and no mechanism could hold a reactor.

Try: Play the step of reactivity and watch how the power responds.

What saves us is that 0.65% of the neutrons from uranium-235 are not emitted at fission at all: they come from the beta decay of fission products such as bromine-87, with half-lives from a fraction of a second to 55 seconds. Below prompt criticality, \(\rho<\beta\), the chain reaction cannot grow on prompt neutrons alone; it must wait for these delayed neutrons, and that slows everything to the pace of their precursors.

The equations are seven coupled linear ODEs, for the neutron population and six groups of precursors. For a step of reactivity their solution is a sum of seven exponentials, whose rates are the seven roots of the inhour equation. Six are negative and die away; the seventh is the stable period. The result is a prompt jump, in which the power rises at once by \(\beta/(\beta-\rho)\), followed by steady growth on a period of tens of seconds. Play the step to watch it happen.""",
 r"""軽水炉の中性子は、生まれてから核分裂を起こすまで約 20 マイクロ秒しか生きません。すべての中性子が即発なら、わずか 100 pcm の反応度で、出力は 1 秒に \(e^{0.001/0.00002}=e^{50}\) 倍になり、どんな機構でも原子炉を保てません。

試す：反応度の階段を再生して、出力がどう変わるかを見てください。

救いは、ウラン 235 の中性子のうち 0.65% が核分裂のときにはまったく放出されないことです。それらは臭素 87 のような核分裂生成物のベータ崩壊から生まれ、半減期は 1 秒未満から 55 秒までです。即発臨界より下、\(\rho<\beta\) では、連鎖反応は即発中性子だけでは増えられず、これらの遅発中性子を待たなければなりません。そのため、すべてが先行核の歩調まで遅くなります。

方程式は、中性子の数と 6 群の先行核についての、7 本の連立線形常微分方程式です。反応度の階段に対する解は 7 つの指数関数の和で、その指数はインアワー方程式の 7 つの根です。6 つは負で消えていき、7 つ目が安定ペリオドです。結果として、出力はまず即座に \(\beta/(\beta-\rho)\) 倍に上がり（即発跳躍）、そのあと数十秒のペリオドで着実に増えます。階段を再生して、その様子を見てください。""",
 [('Neutron population','中性子の数',r"\frac{dn}{dt}=\frac{\rho-\beta}{\Lambda}\,n+\sum_{i=1}^6\lambda_iC_i"),
  ('Precursors','先行核',r"\frac{dC_i}{dt}=\frac{\beta_i}{\Lambda}\,n-\lambda_iC_i"),
  ('Inhour equation','インアワー方程式',r"\rho=\omega\Lambda+\sum_{i=1}^6\frac{\beta_i\,\omega}{\omega+\lambda_i}")],
 r'A step of \(+100\) pcm (\(\rho=0.154\) dollars) with \(\Lambda=20\ \mu\)s: the power jumps at once to \(650/550=1.18\) times its starting value, then grows with a stable period of 54.9 s, reaching 1.62 times after 10 s and 4.29 after a minute, slowly enough for an operator or a control system to correct. With prompt neutrons alone the period would be \(\Lambda/\rho=0.02\) s. A step of \(-300\) pcm drops the power at once and leaves it decaying on a period of \(-89.6\) s, still 0.42 of the start after 10 s.',
 r'\(\Lambda=20\ \mu\)s で \(+100\) pcm（\(\rho=0.154\) ドル）の階段を加えると、出力はまず即座に最初の値の \(650/550=1.18\) 倍に跳び、そのあと 54.9 s の安定ペリオドで増え、10 s 後に 1.62 倍、1 分後に 4.29 倍になります。運転員や制御系が修正できるほどゆっくりです。即発中性子だけなら、ペリオドは \(\Lambda/\rho=0.02\) s です。\(-300\) pcm の階段では、出力は一度に下がり、そのあと \(-89.6\) s のペリオドで減衰し、10 s 後でもまだ最初の 0.42 倍あります。',
 r'The six group constants are Keepin’s for thermal fission of uranium-235; a real core mixes them with plutonium’s, whose delayed fraction is about a third as large, so \(\beta\) falls through a fuel cycle. The model has no temperature feedback, which in a real reactor would stop a positive step from growing for long. Point kinetics assumes the flux keeps its shape while its size changes.',
 r'6 群の定数は、ウラン 235 の熱中性子核分裂についてのキーピンの値です。実際の炉心では、遅発中性子割合が約 3 分の 1 のプルトニウムの値と混ざるので、\(\beta\) は燃料サイクルを通じて小さくなります。モデルには温度フィードバックがなく、実際の原子炉では、それが正の階段による増加を長くは続かせません。一点炉動特性は、中性子束がその大きさを変えても形を保つと仮定しています。',
 'What is the prompt jump after a reactivity step of half a dollar?','0.5 ドルの反応度の階段のあとの即発跳躍はいくらですか？',
 r'The power rises at once by \(\beta/(\beta-\rho)=1/(1-0.5)=2\), then grows on the stable period.',
 r'出力はまず \(\beta/(\beta-\rho)=1/(1-0.5)=2\) 倍に即座に上がり、そのあと安定ペリオドで増えます。',
 [p('rho',r'Reactivity step \(\rho\) (pcm)',r'反応度の階段 \(\rho\)（pcm）',-1000,800,10,100),p('Lam',r'Generation time \(\Lambda\) (μs)',r'世代時間 \(\Lambda\)（μs）',10,100,1,20)]),
L('moderation-feedback','3. Moderation and feedback: the six-factor formula','3. 減速とフィードバック：6 因子公式',
 r"""Neutrons are born at about 2 MeV and fission uranium-235 best at thermal energy, 0.025 eV, eight orders of magnitude lower. They lose the difference in collisions with the light nuclei of the moderator. Hydrogen, with the neutron’s own mass, can stop one dead in a head-on collision and on average halves its energy at every collision, so about 18 collisions suffice; carbon needs about 115.

Try: Look for the maximum of \(k_\infty\) as the water per uranium atom increases, and see on which side of it a PWR sits.

On the way down, the neutron must cross the resonances of uranium-238, narrow energies at which that nucleus absorbs it without fission. The six-factor formula follows a generation through these hazards: \(\eta\) neutrons per thermal absorption in fuel, \(\varepsilon\) for the few fast fissions, \(p\) for escaping the resonances, \(f\) for the share of thermal neutrons absorbed in fuel rather than water, and two non-leakage probabilities.

More water per uranium atom raises \(p\) and lowers \(f\), so \(k_\infty\) has a maximum. A PWR is built to the left of it, undermoderated. If the water heats, it expands, there is less hydrogen per uranium atom, and \(k\) falls: a negative moderator temperature coefficient. The fuel adds its own: hotter uranium-238 nuclei move faster, their resonances broaden (the Doppler effect) and capture more neutrons. A reactor built this way turns itself down when it overheats.""",
 r"""中性子は約 2 MeV で生まれ、8 桁低い熱エネルギー 0.025 eV で最もよくウラン 235 を核分裂させます。その差を、減速材の軽い原子核との衝突で失います。中性子と同じ質量の水素は、正面衝突なら中性子を一度で止められ、平均すると衝突のたびにエネルギーを半分にするので、約 18 回の衝突で足ります。炭素では約 115 回必要です。

試す：ウラン原子あたりの水を増やしたときの \(k_\infty\) の最大を探し、PWR がそのどちら側にあるかを確かめてください。

下っていく途中で、中性子はウラン 238 の共鳴を越えなければなりません。共鳴は、その原子核が核分裂せずに中性子を吸収してしまう狭いエネルギーです。6 因子公式は、1 世代をこれらの関門に沿って追います。燃料での熱中性子吸収 1 回あたりの中性子数 \(\eta\)、少しの高速核分裂の分 \(\varepsilon\)、共鳴を逃れる確率 \(p\)、熱中性子のうち水ではなく燃料に吸収される割合 \(f\)、そして 2 つの非漏れ確率です。

ウラン原子あたりの水を増やすと \(p\) は上がり \(f\) は下がるので、\(k_\infty\) には最大があります。PWR はその左側、減速不足の側に作られます。水が熱くなると膨張し、ウラン原子あたりの水素が減り、\(k\) が下がります。これが負の減速材温度係数です。燃料にも独自の効果があります。熱いウラン 238 の原子核は速く動き、共鳴が広がって（ドップラー効果）より多くの中性子を捕らえます。こう作られた原子炉は、熱くなりすぎるとひとりでに出力を下げます。""",
 [('Six-factor formula','6 因子公式',r"k_{\rm eff}=\eta\,\varepsilon\,p\,f\,P_{FNL}P_{TNL}"),
  ('Escaping the resonances','共鳴を逃れる確率',r"p=\exp\Bigl[-\frac{N_8V_F\,I_{\rm eff}(T_F)}{\xi\Sigma_sV_M}\Bigr]"),
  ('Share absorbed in fuel','燃料に吸収される割合',r"f=\frac{\Sigma_a^F}{\Sigma_a^F+\Sigma_a^M}"),
  ('Collisions to slow down','減速に要する衝突回数',r"\bar n_{\rm coll}=\frac{\ln(E_0/E_{\rm th})}{\xi},\quad \xi_{\rm H}=1")],
 r'Fuel of 4% uranium-235 in water at 300 °C and 15.5 MPa (density 727 kg/m³, 4.19 hydrogen atoms per uranium atom), with no boron and the fuel at 900 K: \(\eta=1.908\), \(\varepsilon=1.03\), \(p=0.753\), \(f=0.955\), so \(k_\infty=1.413\). The best ratio would be near 10 hydrogen atoms per uranium atom. The moderator temperature coefficient is \(-54\) pcm/K and the Doppler coefficient \(-2.6\) pcm/K. With 1000 ppm of boron at 305 °C, \(f\) drops to 0.881 and the moderator coefficient weakens to \(-47\) pcm/K.',
 r'ウラン 235 が 4% の燃料が、300 °C、15.5 MPa の水（密度 727 kg/m³、ウラン原子 1 個あたり水素原子 4.19 個）の中にあり、ホウ素はなく、燃料は 900 K とします。\(\eta=1.908\)、\(\varepsilon=1.03\)、\(p=0.753\)、\(f=0.955\) なので \(k_\infty=1.413\) です。最良の比は、ウラン原子あたり水素原子 10 個付近です。減速材温度係数は \(-54\) pcm/K、ドップラー係数は \(-2.6\) pcm/K です。305 °C でホウ素 1000 ppm のとき、\(f\) は 0.881 に下がり、減速材温度係数は \(-47\) pcm/K に弱まります。',
 r'This is a homogenized lattice of fresh fuel with 2200 m/s cross sections, a Wigner-type effective resonance integral of 22.7 b at 300 K, a moderator-to-fuel volume ratio of 2 and constant \(\varepsilon\); structural materials, xenon, burnable absorbers, control rods and spectral hardening are left out, so \(k\) is far above a real operating core’s and only the trends should be trusted. Water densities are from the NIST tables at 15.5 MPa. The collision histories are random samples with energy lost uniformly between \(\alpha E\) and \(E\), as for isotropic scattering in the center-of-mass frame.',
 r'これは、新燃料を均質化した格子で、2200 m/s での断面積、300 K で 22.7 b のウィグナー型実効共鳴積分、減速材と燃料の体積比 2、一定の \(\varepsilon\) を使っています。構造材、キセノン、可燃性吸収材、制御棒、スペクトルの硬化は省いているので、\(k\) は実際の運転中の炉心よりずっと大きく、信頼できるのは傾向だけです。水の密度は 15.5 MPa での NIST の表の値です。衝突の履歴は無作為な標本で、重心系での等方散乱と同じく、エネルギーは \(\alpha E\) と \(E\) の間に一様に失われます。',
 'Why is a PWR deliberately built undermoderated?','PWR がわざと減速不足に作られるのはなぜですか？',
 r'On the undermoderated side, \(k\) rises with the amount of water. If the water heats and expands, or boils, there is less of it per uranium atom and \(k\) falls, so any excursion in temperature or power is opposed automatically.',
 r'減速不足の側では、\(k\) は水の量とともに増えます。水が熱くなって膨張したり沸騰したりすると、ウラン原子あたりの水が減って \(k\) が下がるので、温度や出力のどんな逸脱も自動的に打ち消されます。',
 [p('Tm','Water temperature (°C)','水温（°C）',280,330,1,300),p('Tf','Fuel temperature (K)','燃料温度（K）',600,1500,10,900),p('ppm','Boron in the water (ppm)','水中のホウ素濃度（ppm）',0,2000,50,0)])])
