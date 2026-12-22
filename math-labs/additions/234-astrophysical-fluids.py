# Addition by hand: astrophysical fluids (exec'd by build.py). Lab 2 is 3D.
add_expansion('astrophysical-fluids','Astrophysical fluids: Jeans instability, accretion disks and shocks','天体流体：ジーンズ不安定・降着円盤・衝撃波',r"Most of the visible universe is gas obeying the ordinary equations of fluid dynamics with gravity added, and three of their solutions, the Jeans instability that decides which clouds collapse into stars, the thin accretion disk that turns orbital energy into light around white dwarfs and black holes, and the Sedov–Taylor blast wave of a supernova, account for a large part of what telescopes see.",r"目に見える宇宙の大部分は、重力を加えた通常の流体力学の方程式に従うガスです。その方程式の 3 つの解、すなわち、どの雲が収縮して星になるかを決めるジーンズ不安定、白色矮星やブラックホールの周りで公転のエネルギーを光に変える薄い降着円盤、そして超新星のセドフ・テイラー爆風が、望遠鏡で見えるものの大きな部分を説明します。",'physics',r"Fluid dynamics (continuity, Euler and energy equations), sound waves, Newtonian gravity and Kepler's laws, black-body radiation",r"流体力学（連続の式、オイラー方程式、エネルギー方程式）、音波、ニュートンの重力とケプラーの法則、黒体放射",r"G. I. Ogilvie · Lecture notes: Astrophysical fluid dynamics (Journal of Plasma Physics, 2016)",'https://arxiv.org/abs/1604.03835',[
L('af-jeans','1. Jeans instability: which clouds collapse','1. ジーンズ不安定：どの雲が収縮するか',
 r"""A cold interstellar cloud is held up by its pressure and pulled together by its own gravity, and the two forces scale differently with size. Squeeze a patch of gas of wavelength \(\lambda\): the extra pressure pushes back in the time a sound wave takes to cross it, \(\lambda/c_s\), while the extra gravity pulls in over the free-fall time, which depends only on the density.

Try: Drag the cloud across the density-temperature plane and watch the mode change from ringing to growth.

Linearize the continuity, Euler and Poisson equations about a uniform state and a plane disturbance \(e^{i(kx-\omega t)}\) obeys \(\omega^2=c_s^2k^2-4\pi G\rho_0\). Short waves are sound waves. Waves longer than the Jeans length \(\lambda_J=c_s\sqrt{\pi/G\rho_0}\) have \(\omega^2<0\): the frequency is imaginary and the disturbance grows exponentially.

The mass inside a sphere one Jeans length across, the Jeans mass, is the largest that pressure can support. It grows as \(T^{3/2}\) and falls as \(n^{-1/2}\), so cold, dense gas fragments into small pieces. (Jeans assumed a static infinite medium, the swindle that every derivation still uses; the answer is right to within factors of order one.)""",
 r"""冷たい星間雲は、自身の圧力で支えられ、自身の重力で引き寄せられています。この 2 つの力は、大きさに対して異なる比例のしかたをします。波長 \(\lambda\) の部分のガスを押し縮めると、余分な圧力は音波がそこを横切る時間 \(\lambda/c_s\) で押し返し、余分な重力は密度だけで決まる自由落下時間で引き込みます。

試す：雲を密度と温度の平面上でドラッグし、モードが振動から成長に変わる様子を見てください。

一様な状態のまわりで連続の式、オイラー方程式、ポアソン方程式を線形化すると、平面状の乱れ \(e^{i(kx-\omega t)}\) は \(\omega^2=c_s^2k^2-4\pi G\rho_0\) に従います。短い波は音波です。ジーンズ長 \(\lambda_J=c_s\sqrt{\pi/G\rho_0}\) より長い波では \(\omega^2<0\) となり、振動数が虚数になって乱れは指数関数的に成長します。

直径がジーンズ長の球に含まれる質量、つまりジーンズ質量が、圧力で支えられる最大の質量です。これは \(T^{3/2}\) に比例して増え、\(n^{-1/2}\) に比例して減るので、冷たく密なガスは小さな塊に分裂します。（ジーンズは静止した無限の媒質を仮定しました。この「ジーンズのごまかし」は今もすべての導出で使われていますが、答えは 1 程度の因子の範囲で正しいものです。）""",
 [('Dispersion relation','分散関係',r"\omega^2=c_s^2k^2-4\pi G\rho_0"),
  ('Speed of sound','音速',r"c_s=\sqrt{\frac{kT}{\mu m_{\rm H}}}"),
  ('Jeans length','ジーンズ長',r"\lambda_J=c_s\sqrt{\frac{\pi}{G\rho_0}}"),
  ('Jeans mass','ジーンズ質量',r"M_J=\frac{4\pi}{3}\rho_0\Bigl(\frac{\lambda_J}{2}\Bigr)^3\propto\frac{T^{3/2}}{\rho_0^{1/2}}"),
  ('Free-fall time','自由落下時間',r"t_{\rm ff}=\sqrt{\frac{3\pi}{32G\rho_0}}")],
 r"Molecular gas at \(n=10^3\) cm\(^{-3}\) and 15 K, with mean molecular mass \(\mu=2.33\), has density \(\rho_0=3.90\times10^{-18}\) kg/m\(^3\) and sound speed 230 m/s. The Jeans length is 0.82 pc and the Jeans mass \(16.7\,M_\odot\). A cloud of \(31.6\,M_\odot\) at that density is 1.02 pc across, so \(M/M_J=1.90\) and its wavenumber is \(k/k_J=0.81\): unstable. It grows by a factor \(e\) every 0.94 Myr, close to the free-fall time of 1.07 Myr.",
 r"\(n=10^3\) cm\(^{-3}\)、15 K、平均分子量 \(\mu=2.33\) の分子ガスは、密度 \(\rho_0=3.90\times10^{-18}\) kg/m\(^3\)、音速 230 m/s です。ジーンズ長は 0.82 pc、ジーンズ質量は \(16.7\,M_\odot\) です。この密度の \(31.6\,M_\odot\) の雲は直径 1.02 pc なので、\(M/M_J=1.90\)、波数は \(k/k_J=0.81\) で不安定です。0.94 Myr ごとに \(e\) 倍に成長し、これは自由落下時間 1.07 Myr に近い値です。",
 r"The cloud is treated as isothermal and uniform, and its own diameter is taken as the wavelength of the mode, which is the usual order-of-magnitude reading of the Jeans criterion. Real clouds are supported also by turbulence and magnetic fields, which raise the effective \(c_s\), and a collapsing cloud fragments further as it gets denser while staying cold. The growth curve is the linear solution only.",
 r"雲は等温で一様とみなし、雲自身の直径をモードの波長としています。これはジーンズの判定条件の、通常の桁の見積もりとしての読み方です。実際の雲は乱流と磁場にも支えられ、それらが実効的な \(c_s\) を大きくします。また、収縮する雲は冷たいまま密になるにつれて、さらに分裂します。成長曲線は線形解だけを示しています。",
 'Why does a colder cloud collapse more easily?','より冷たい雲ほど収縮しやすいのはなぜですか？',
 r"The pressure that resists gravity is set by the sound speed, \(c_s\propto\sqrt T\). A colder cloud has a slower sound speed, a shorter Jeans length and a Jeans mass smaller as \(T^{3/2}\), so a given mass is more likely to exceed it.",
 r"重力に抵抗する圧力は音速 \(c_s\propto\sqrt T\) で決まります。冷たい雲ほど音速が遅く、ジーンズ長が短く、ジーンズ質量は \(T^{3/2}\) に比例して小さくなるので、与えられた質量がそれを超えやすくなります。",
 [p('logn',r'Density \(\log_{10}n\) (cm\(^{-3}\))',r'密度 \(\log_{10}n\)（cm\(^{-3}\)）',1,6,0.05,3),p('T',r'Temperature \(T\) (K)',r'温度 \(T\)（K）',5,100,1,15),p('logM',r'Cloud mass \(\log_{10}(M/M_\odot)\)',r'雲の質量 \(\log_{10}(M/M_\odot)\)',0,4,0.05,1.5)]),
L('af-accretion-disk','2. Accretion disk: Keplerian rotation, temperature and spectrum','2. 降着円盤：ケプラー回転、温度、スペクトル',
 r"""Gas falling onto a compact star or a black hole almost never hits it directly: it carries angular momentum, so it settles into a disk and orbits. Each ring moves on a Kepler orbit, \(\Omega=\sqrt{GM/r^3}\), so neighboring rings slide past one another, and friction between them (in reality magnetized turbulence) moves angular momentum outward and lets mass spiral in.

Try: Drag the gold probe ring to see where in the spectrum each radius shines.

On the way down to radius \(r\) the gas turns half of the gravitational energy it has lost into heat, \(GM\dot M/2r\) per second, and a thin disk radiates it from its two faces at once. Balancing the torque with the energy released gives the Shakura–Sunyaev temperature profile, with no free parameter except the inner edge: \(T\) peaks at \(r=\tfrac{49}{36}r_{\rm in}\) and falls as \(r^{-3/4}\).

Every ring shines as a black body of its own temperature, so the spectrum is a stretched black body, rising as \(\nu^{4/3}\) in \(\nu L_\nu\) between the outer and inner rings. Because \(L\) at a fixed fraction of the Eddington limit grows as \(M\) while the area grows as \(M^2\), the hottest ring scales as \(M^{-1/4}\): X-rays for a stellar black hole, ultraviolet for a quasar.""",
 r"""コンパクト星やブラックホールに落ちるガスは、ほとんど直接ぶつかりません。角運動量をもっているので、円盤に落ち着いて公転します。各輪はケプラー軌道 \(\Omega=\sqrt{GM/r^3}\) で動くので、隣り合う輪は互いにずれて動き、その間の摩擦（実際には磁場を伴う乱流）が角運動量を外へ運び、質量をらせん状に内へ落とします。

試す：金色のプローブの輪をドラッグし、それぞれの半径がスペクトルのどこで輝くかを見てください。

半径 \(r\) まで落ちる途中で、ガスは失った重力エネルギーの半分を毎秒 \(GM\dot M/2r\) の熱に変え、薄い円盤はそれを 2 つの面から同時に放射します。トルクと解放されるエネルギーのつり合いから、シャクラ・スニヤエフの温度分布が得られます。内縁のほかに自由なパラメータはありません。\(T\) は \(r=\tfrac{49}{36}r_{\rm in}\) で最大になり、\(r^{-3/4}\) で下がります。

各輪はその温度の黒体として輝くので、スペクトルは引き伸ばされた黒体になり、外側と内側の輪の間では \(\nu L_\nu\) が \(\nu^{4/3}\) で増えます。エディントン限界の一定の割合での \(L\) は \(M\) に比例して増え、面積は \(M^2\) に比例して増えるので、最も熱い輪は \(M^{-1/4}\) に比例します。恒星質量ブラックホールなら X 線、クェーサーなら紫外線です。""",
 [('Orbital frequency','公転の角速度',r"\Omega=\sqrt{\frac{GM}{r^3}}"),
  ('Temperature profile','温度分布',r"\sigma T^4=\frac{3GM\dot M}{8\pi r^3}\Bigl(1-\sqrt{\frac{r_{\rm in}}{r}}\Bigr)"),
  ('Total luminosity','全光度',r"L=\frac{GM\dot M}{2r_{\rm in}}"),
  ('Spectrum','スペクトル',r"L_\nu=2\int_{r_{\rm in}}^{\infty}\pi B_\nu\bigl(T(r)\bigr)\,2\pi r\,dr"),
  ('Eddington limit','エディントン限界',r"L_{\rm Edd}=\frac{4\pi GMm_pc}{\sigma_T}")],
 r"A \(10\,M_\odot\) black hole has its innermost stable orbit at \(r_{\rm in}=6GM/c^2=88.6\) km. At a tenth of the Eddington luminosity, \(L=1.26\times10^{31}\) W, it swallows \(\dot M=1.68\times10^{15}\) kg/s, \(2.7\times10^{-8}\,M_\odot\) a year. The hottest ring reaches \(4.42\times10^6\) K, where photons of \(2.82\,kT\approx1.07\) keV come out: soft X-rays. At \(3\,r_{\rm in}\) the gas is at \(3.21\times10^6\) K and orbits in 23.6 ms at about a quarter of the speed of light.",
 r"\(10\,M_\odot\) のブラックホールでは、最も内側の安定な軌道が \(r_{\rm in}=6GM/c^2=88.6\) km にあります。エディントン光度の 10 分の 1、\(L=1.26\times10^{31}\) W のとき、毎秒 \(\dot M=1.68\times10^{15}\) kg、1 年に \(2.7\times10^{-8}\,M_\odot\) を飲み込みます。最も熱い輪は \(4.42\times10^6\) K に達し、そこからは \(2.82\,kT\approx1.07\) keV の光子、つまり軟 X 線が出ます。\(3\,r_{\rm in}\) ではガスは \(3.21\times10^6\) K で、23.6 ms で公転し、その速さは光速の約 4 分の 1 です。",
 r"The disk is Newtonian, geometrically thin, optically thick and steady, with zero torque at the inner edge, and every ring radiates as a perfect black body; near a black hole relativity, electron scattering and the hole's spin change the numbers by tens of percent. The white dwarf (0.8 solar masses, 7000 km) puts its inner edge at its surface, and the energy released in the boundary layer there is not included. Tracers are slowed for viewing but keep the true ratio of orbital rates.",
 r"円盤はニュートン力学に従い、幾何学的に薄く、光学的に厚く、定常で、内縁でトルクがゼロだとし、各輪は完全な黒体として放射するとしています。ブラックホールの近くでは、相対論、電子散乱、ブラックホールの自転が数値を数十 % 変えます。白色矮星（0.8 太陽質量、7000 km）では内縁を星の表面とし、そこの境界層で解放されるエネルギーは含めていません。トレーサーは見やすいように遅くしていますが、公転の速さの比は実際のとおりです。",
 'Why does a disk around a supermassive black hole shine at lower temperature than one around a stellar black hole?','超大質量ブラックホールの周りの円盤が、恒星質量ブラックホールの周りの円盤より低い温度で輝くのはなぜですか？',
 r"At the same Eddington fraction the luminosity grows as \(M\), but the inner radius grows as \(M\) too, so the radiating area grows as \(M^2\). Then \(\sigma T^4\propto L/r_{\rm in}^2\propto M^{-1}\) and \(T\propto M^{-1/4}\): ten million times the mass gives a disk about 56 times cooler.",
 r"同じエディントン比では光度は \(M\) に比例して増えますが、内縁の半径も \(M\) に比例して増えるので、放射する面積は \(M^2\) に比例します。すると \(\sigma T^4\propto L/r_{\rm in}^2\propto M^{-1}\) となり、\(T\propto M^{-1/4}\) です。質量が 1000 万倍なら、円盤は約 56 分の 1 の温度になります。",
 [c('obj','Central object','中心天体',0,2,1,1,[['White dwarf','白色矮星'],['Stellar black hole','恒星ブラックホール'],['Supermassive black hole','超大質量ブラックホール']]),p('logl',r'Luminosity \(\log_{10}(L/L_{\rm Edd})\)',r'光度 \(\log_{10}(L/L_{\rm Edd})\)',-4,0,0.1,-1),p('rp',r'Probe radius \(r/r_{\rm in}\)',r'プローブの半径 \(r/r_{\rm in}\)',1.1,20,0.1,3)]),
L('af-sedov-blast','3. Supernova blast wave: Sedov–Taylor expansion','3. 超新星の爆風：セドフ・テイラー膨張',
 r"""A supernova throws a few solar masses of debris into space with about \(10^{44}\) J of kinetic energy. Once the debris has swept up several times its own mass of interstellar gas, it no longer matters what exploded: the flow forgets everything except the energy \(E\) and the ambient density \(\rho_0\).

Try: Press Play to watch the remnant grow.

Dimensional analysis then fixes the answer. The only length that can be made from \(E\), \(\rho_0\) and the age \(t\) is \((Et^2/\rho_0)^{1/5}\), so the shock radius must be \(R=\xi_0(Et^2/\rho_0)^{1/5}\), growing as \(t^{2/5}\), and every profile behind it must keep the same shape as it grows.

Putting that self-similar form into the Euler equations turns them into ordinary differential equations in \(r/R\), started from the strong-shock jump conditions: the gas just behind the shock is compressed by \((\gamma+1)/(\gamma-1)\), four for a monatomic gas, and moves at three quarters of the shock speed. Integrating inward gives the profiles, and conservation of the total energy fixes the constant, \(\xi_0=1.152\) for \(\gamma=5/3\). G. I. Taylor used the same argument to read the yield of the first atomic bomb off photographs of its fireball.""",
 r"""超新星は、数太陽質量の破片を約 \(10^{44}\) J の運動エネルギーで宇宙空間へ放り出します。破片が自身の質量の数倍の星間ガスを掃き集めると、何が爆発したかはもう問題になりません。流れは、エネルギー \(E\) と周囲の密度 \(\rho_0\) 以外のすべてを忘れます。

試す：再生を押して、残骸が大きくなる様子を見てください。

すると次元解析が答えを決めます。\(E\)、\(\rho_0\)、年齢 \(t\) から作れる長さは \((Et^2/\rho_0)^{1/5}\) だけなので、衝撃波の半径は \(R=\xi_0(Et^2/\rho_0)^{1/5}\) で、\(t^{2/5}\) に比例して大きくなり、その後ろのすべての分布は成長しても同じ形を保つはずです。

この自己相似な形をオイラー方程式に入れると、\(r/R\) の常微分方程式になり、強い衝撃波の跳びの条件から出発できます。衝撃波のすぐ後ろのガスは \((\gamma+1)/(\gamma-1)\) 倍、単原子気体なら 4 倍に圧縮され、衝撃波の速さの 4 分の 3 で動きます。内側へ積分すると分布が得られ、全エネルギーの保存から定数 \(\xi_0=1.152\)（\(\gamma=5/3\)）が決まります。G. I. テイラーは同じ議論で、最初の原子爆弾の火球の写真からその威力を読み取りました。""",
 [('Shock radius','衝撃波の半径',r"R(t)=\xi_0\Bigl(\frac{Et^2}{\rho_0}\Bigr)^{1/5}"),
  ('Shock speed','衝撃波の速さ',r"\dot R=\frac{2R}{5t}"),
  ('Just behind the shock','衝撃波のすぐ後ろ',r"\begin{aligned}\frac{\rho_s}{\rho_0}&=\frac{\gamma+1}{\gamma-1}\\[4pt]u_s&=\frac{2\dot R}{\gamma+1}\\[4pt]p_s&=\frac{2\rho_0\dot R^2}{\gamma+1}\end{aligned}"),
  ('Temperature behind the shock','衝撃波の後ろの温度',r"kT_s=\frac{2(\gamma-1)}{(\gamma+1)^2}\,\mu m_{\rm H}\dot R^2")],
 r"For \(E=10^{44}\) J in gas of \(n=1\) cm\(^{-3}\) (\(\rho_0=1.4\,m_{\rm H}n=2.34\times10^{-21}\) kg/m\(^3\)) at an age of 5000 years, \(R=1.152\,(Et^2/\rho_0)^{1/5}=9.50\) pc. The shock moves at \(\dot R=2R/5t=741\) km/s, the gas behind it is at \(7.5\times10^6\) K (with \(\mu=0.6\)), hot enough to shine in X-rays, and the remnant has swept up \(124\,M_\odot\) of interstellar gas.",
 r"\(n=1\) cm\(^{-3}\)（\(\rho_0=1.4\,m_{\rm H}n=2.34\times10^{-21}\) kg/m\(^3\)）のガス中で \(E=10^{44}\) J、年齢 5000 年のとき、\(R=1.152\,(Et^2/\rho_0)^{1/5}=9.50\) pc です。衝撃波は \(\dot R=2R/5t=741\) km/s で進み、その後ろのガスは（\(\mu=0.6\) として）\(7.5\times10^6\) K で、X 線で輝くほど高温です。残骸は \(124\,M_\odot\) の星間ガスを掃き集めています。",
 r"The Sedov–Taylor solution holds between two limits: after the swept-up mass exceeds the ejecta (a few hundred years) and before the shocked gas cools by radiation (a few times \(10^4\) years), after which the remnant becomes a cold, momentum-driven shell. The ambient gas is taken as uniform and cold, and the profiles come from integrating the similarity equations numerically. A real remnant expands into a lumpy, magnetized medium.",
 r"セドフ・テイラー解が成り立つのは、2 つの限界の間です。掃き集めた質量が放出物を超えた後（数百年）から、衝撃波を受けたガスが放射で冷える前（\(10^4\) 年の数倍）までで、その後の残骸は冷たい、運動量で進む殻になります。周囲のガスは一様で冷たいとし、分布は相似方程式を数値積分して求めています。実際の残骸は、むらのある磁化した媒質の中へ膨張します。",
 'By what factor does a remnant grow between ages of 1000 and 32,000 years?','年齢 1000 年から 32,000 年までの間に、残骸は何倍に大きくなりますか？',
 r"\(R\propto t^{2/5}\), so the radius grows by \(32^{2/5}=4\), whatever the energy or the density.",
 r"\(R\propto t^{2/5}\) なので、エネルギーや密度によらず、半径は \(32^{2/5}=4\) 倍になります。",
 [p('logE',r'Energy \(\log_{10}(E/\mathrm{J})\)',r'エネルギー \(\log_{10}(E/\mathrm{J})\)',43,45,0.1,44),p('logn',r'Ambient density \(\log_{10}n\) (cm\(^{-3}\))',r'周囲の密度 \(\log_{10}n\)（cm\(^{-3}\)）',-2,1,0.1,0),p('age',r'Age \(\log_{10}(t/\mathrm{yr})\)',r'年齢 \(\log_{10}(t/\mathrm{yr})\)',2,4.5,0.05,3.7),c('gam',r'Adiabatic index \(\gamma\)',r'断熱指数 \(\gamma\)',0,1,1,0,[['5/3 (monatomic)','5/3（単原子）'],['7/5 (diatomic)','7/5（2 原子）']])])])
