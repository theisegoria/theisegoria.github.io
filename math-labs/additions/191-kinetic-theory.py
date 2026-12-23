# Addition by hand: kinetic theory of gases, molecular speeds, mean free paths and transport (exec'd by build.py). Lab 1 is 3D.
add_expansion('kinetic-theory','Kinetic theory: molecular speeds, mean free paths and transport','気体分子運動論：分子の速さ・平均自由行程・輸送',r"""A liter of air holds about \(2.5\times10^{22}\) molecules flying in every direction at the speed of a rifle bullet, each colliding with its neighbors some seven billion times a second. Kinetic theory explains the large-scale behavior of a gas from that picture.

Pressure is the momentum the molecules deliver to a wall, and temperature measures their mean kinetic energy, \(\tfrac32kT\) per molecule. Collisions shuffle energy until the speeds settle into the Maxwell-Boltzmann distribution, whatever they were at the start.

Between collisions a molecule travels a mean free path set by how many molecules there are and how large a target each presents, about 70 nm in air at sea level but meters in a good vacuum. And because molecules carry momentum and energy from where they last collided to where they next collide, a gas resists shearing and conducts heat, with a viscosity that, as Maxwell found to his surprise, does not depend on the pressure.

These experiments let a box of hard spheres relax to Maxwell and Boltzmann's curve, follow one molecule through a crowd, and watch molecules carry momentum and heat between two plates.""",r"""1 リットルの空気には約 \(2.5\times10^{22}\) 個の分子があり、ライフルの弾丸ほどの速さであらゆる方向に飛び回り、それぞれが毎秒約 70 億回、隣の分子と衝突しています。気体分子運動論は、この描像から気体の大きなスケールでのふるまいを説明します。

圧力は分子が壁に渡す運動量で、温度は分子の平均運動エネルギー、分子 1 個あたり \(\tfrac32kT\) を測るものです。衝突はエネルギーをかき混ぜ、最初がどうであっても、速さはマクスウェル・ボルツマン分布に落ち着きます。

衝突と衝突の間に分子が進む平均自由行程は、分子の数と、各分子が標的としてどれだけ大きいかで決まり、海面の空気では約 70 nm ですが、よい真空では何メートルにもなります。そして分子は、運動量とエネルギーを最後に衝突した場所から次に衝突する場所へ運ぶので、気体はずれに抵抗し、熱を伝えます。マクスウェル自身が驚いたように、その粘性は圧力によりません。

ここでの実験では、剛体球の入った箱がマクスウェルとボルツマンの曲線に緩和するのを見、1 個の分子が混雑の中を進む様子を追い、2 枚の板の間で分子が運動量と熱を運ぶ様子を観察します。""",'physics','The ideal gas law, probability distributions and the Boltzmann factor, momentum and elastic collisions','理想気体の法則、確率分布とボルツマン因子、運動量と弾性衝突','M. Kardar · 8.333 Statistical Mechanics I: Statistical Mechanics of Particles (MIT OpenCourseWare, Fall 2013)','https://ocw.mit.edu/courses/8-333-statistical-mechanics-i-statistical-mechanics-of-particles-fall-2013/',[
L('mb-relaxation','1. Maxwell-Boltzmann speeds: a simulated gas relaxing to the distribution','1. マクスウェル・ボルツマンの速さ：シミュレーションの気体が分布へ緩和する',
 r"""Start three hundred hard spheres in a box all with the same speed, in random directions. The walls reflect them like mirrors and change no speed; only collisions between spheres do. In a head-on collision two equal spheres simply swap velocities, but in a glancing one the faster usually loses energy to the slower, or the reverse, depending on the angle.

Try: Push the piston down and watch the gas heat up, then pull it up and watch it cool.

Collision by collision the single speed spreads into a distribution, and after about five collisions per molecule it has settled into the shape Maxwell found in 1860 and Boltzmann derived from the dynamics: the probability of each velocity component is a Gaussian with variance \(kT/m\), and the speed, which collects all directions on a shell of area \(4\pi v^2\), has \(f(v)\propto v^2e^{-mv^2/2kT}\). Boltzmann's H-theorem says that collisions always push the distribution towards this one and never away.

The temperature is not put in by hand: it is read from the mean kinetic energy, \(\tfrac32kT=\tfrac12m\langle v^2\rangle\), and the pressure on the walls follows from the momentum they receive, \(pV=NkT\). The piston turns this into thermodynamics. Push it down and every sphere that hits the moving lid comes back faster, so the gas heats; pull it up and it cools. The flatness \(\langle v^4\rangle/\langle v^2\rangle^2\), 1 at the start and \(5/3\) for Maxwell-Boltzmann, tracks the relaxation.""",
 r"""箱の中に 300 個の剛体球を、すべて同じ速さで、向きだけばらばらにして入れます。壁は球を鏡のように跳ね返すだけで速さを変えず、速さを変えるのは球どうしの衝突だけです。正面衝突では、質量の等しい 2 つの球は速度を交換するだけですが、斜めの衝突では、角度に応じて速い方が遅い方へエネルギーを渡したり、その逆になったりします。

試す：ピストンを押し下げて気体が温まるのを見て、それから引き上げて冷えるのを見てください。

衝突を重ねるごとに 1 つだった速さは分布へと広がり、分子 1 個あたり約 5 回の衝突のあと、1860 年にマクスウェルが見いだし、ボルツマンが力学から導いた形に落ち着きます。速度の各成分の確率は分散 \(kT/m\) のガウス分布で、すべての向きを面積 \(4\pi v^2\) の球殻に集めた速さの分布は \(f(v)\propto v^2e^{-mv^2/2kT}\) です。ボルツマンの H 定理によれば、衝突は分布を常にこの分布へ近づけ、決して遠ざけません。

温度は手で与えるものではなく、平均運動エネルギー \(\tfrac32kT=\tfrac12m\langle v^2\rangle\) から読み取られ、壁にかかる圧力は壁が受け取る運動量から \(pV=NkT\) として決まります。ピストンはこれを熱力学に結びつけます。押し下げると、動くふたに当たった球はどれも速くなって戻ってくるので、気体は温まります。引き上げると冷えます。平坦度 \(\langle v^4\rangle/\langle v^2\rangle^2\) は、最初は 1、マクスウェル・ボルツマン分布では \(5/3\) で、緩和の様子を追跡します。""",
 [('Distribution of speeds','速さの分布',r"f(v)=4\pi\Bigl(\frac{m}{2\pi kT}\Bigr)^{3/2}v^2e^{-mv^2/2kT}"),
  ('Typical speeds','代表的な速さ',r"\begin{aligned}v_p&=\sqrt{\frac{2kT}{m}}\\\bar v&=\sqrt{\frac{8kT}{\pi m}}\\v_{\rm rms}&=\sqrt{\frac{3kT}{m}}\end{aligned}"),
  ('Temperature','温度',r"\tfrac12m\langle v^2\rangle=\tfrac32kT"),
  ('Pressure on the walls','壁にかかる圧力',r"pV=NkT")],
 r"Nitrogen at 300 K: \(m=28.01\) u \(=4.652\times10^{-26}\) kg, so \(v_p=\sqrt{2\times4.142\times10^{-21}/4.652\times10^{-26}}=422\) m/s, \(\bar v=476\) m/s and \(v_{\rm rms}=517\) m/s, in the ratio \(1:1.128:1.225\). The fraction faster than \(2v_p\) is \(\mathrm{erfc}\,2+(4/\sqrt\pi)e^{-4}=0.046\). Helium at the same temperature is \(\sqrt{28.01/4.003}=2.65\) times faster, \(\bar v=1260\) m/s. Halving the volume of a monatomic gas slowly and without heat flow multiplies \(T\) by \(2^{2/3}=1.587\): from 300 K to 476 K.",
 r"300 K の窒素では \(m=28.01\) u \(=4.652\times10^{-26}\) kg なので、\(v_p=\sqrt{2\times4.142\times10^{-21}/4.652\times10^{-26}}=422\) m/s、\(\bar v=476\) m/s、\(v_{\rm rms}=517\) m/s で、比は \(1:1.128:1.225\) です。\(2v_p\) より速い分子の割合は \(\mathrm{erfc}\,2+(4/\sqrt\pi)e^{-4}=0.046\) です。同じ温度のヘリウムは \(\sqrt{28.01/4.003}=2.65\) 倍速く、\(\bar v=1260\) m/s です。単原子気体の体積を、熱の出入りなしにゆっくり半分にすると、\(T\) は \(2^{2/3}=1.587\) 倍になり、300 K から 476 K になります。",
 r"The spheres are drawn, and simulated, at about 5% of the box width so that each collides a few times a second on screen; real molecules are a few hundred times smaller than their spacing. Being so large, they fill 2% of the box, so the measured wall pressure comes out a little above \(NkT/V\), as the van der Waals excluded volume predicts. The spheres have no rotation, so compression heats them like a monatomic gas whichever gas is chosen, and because the spheres themselves fill part of the box, halving its volume heats them a little more than the ideal-gas factor \(2^{2/3}\). The piston moves at up to 0.15 of the r.m.s. speed, slowly enough that compression is nearly reversible. With 300 molecules the histogram and the flatness fluctuate.",
 r"球は、画面上で毎秒数回衝突するように、箱の幅の約 5% の大きさで描き、シミュレーションしています。実際の分子は、その間隔より数百倍小さいものです。これだけ大きいと球は箱の 2% を占めるので、測った壁の圧力は、ファン・デル・ワールスの排除体積が予言するとおり、\(NkT/V\) より少し大きくなります。球は回転しないので、どの気体を選んでも単原子気体として圧縮で温まります。また球自身が箱の一部を占めるので、体積を半分にすると、理想気体の係数 \(2^{2/3}\) より少し強く温まります。ピストンの速さは 2 乗平均速さの 0.15 倍までで、圧縮はほぼ可逆です。分子が 300 個しかないので、ヒストグラムと平坦度はゆらぎます。",
 'Why does compressing a gas with a piston heat it?','ピストンで気体を圧縮すると温まるのはなぜですか？',
 r"A molecule bouncing off a wall that moves towards it comes back faster, by twice the wall's speed, like a ball hit by a bat. Every collision with the advancing piston adds kinetic energy, and the mean kinetic energy is the temperature.",
 r"自分に向かって動いてくる壁で跳ね返った分子は、バットで打たれたボールのように、壁の速さの 2 倍だけ速くなって戻ってきます。前進するピストンとの衝突のたびに運動エネルギーが加わり、平均運動エネルギーが温度だからです。",
 [c('gas','Gas','気体',0,3,1,1,[['Helium','ヘリウム'],['Nitrogen','窒素'],['Argon','アルゴン'],['Xenon','キセノン']]),p('T',r'Starting temperature \(T_0\) (K)',r'最初の温度 \(T_0\)（K）',100,1000,10,300),p('h','Piston height (fraction of full)','ピストンの高さ（最大に対する割合）',0.4,1,0.01,1)]),
L('mean-free-path','2. Mean free path and collision rate against pressure','2. 圧力に対する平均自由行程と衝突頻度',
 r"""A molecule of diameter \(d\) hits another whenever their centers come within \(d\), so as it moves it sweeps out a cylinder of cross-section \(\sigma=\pi d^2\), and it hits every molecule whose center lies inside. Traveling a distance \(x\) it sweeps a volume \(\sigma x\) containing on average \(n\sigma x\) centers, so collisions come at a rate of \(n\sigma\) per unit length.

Try: The left figure measures free paths by casting a ray through a field of fixed spheres; drag the pressure on the right.

If the others stood still, the mean free path would be \(1/n\sigma\), and because every stretch of path is equally likely to end in a collision, the free paths would be exponentially distributed. The others move too, and what matters is the relative speed, whose mean is \(\sqrt2\) times the mean speed for a Maxwell-Boltzmann gas, so the mean free path is \(\lambda=1/\sqrt2n\sigma=kT/\sqrt2\pi d^2p\). It is inversely proportional to the pressure.

Nitrogen at sea level has \(\lambda\approx67\) nm, about twenty times the spacing between molecules and two hundred times their diameter, so a gas is dilute; yet with a mean speed near 480 m/s each molecule still collides seven billion times a second. In a vacuum chamber at \(10^{-4}\) Pa the path is tens of meters, longer than the chamber, and molecules hit the walls far more often than each other: the flow is free-molecular, and pumps, gauges and leaks behave differently.""",
 r"""直径 \(d\) の分子は、中心どうしが \(d\) 以内に近づくと必ずほかの分子にぶつかるので、動きながら断面積 \(\sigma=\pi d^2\) の円柱を掃き、中心がその中にあるすべての分子にぶつかります。距離 \(x\) 進むと体積 \(\sigma x\) を掃き、その中には平均 \(n\sigma x\) 個の中心があるので、衝突は単位長さあたり \(n\sigma\) の割合で起こります。

試す：左の図は、固定した球の中に光線を投げて自由行程を測っています。右の図で圧力をドラッグしてください。

ほかの分子が止まっていれば平均自由行程は \(1/n\sigma\) で、道筋のどの区間も等しい確率で衝突で終わるので、自由行程は指数分布に従います。実際にはほかの分子も動いていて、効くのは相対速度です。マクスウェル・ボルツマン分布の気体では、その平均は平均の速さの \(\sqrt2\) 倍なので、平均自由行程は \(\lambda=1/\sqrt2n\sigma=kT/\sqrt2\pi d^2p\) です。これは圧力に反比例します。

海面の窒素では \(\lambda\approx67\) nm で、分子の間隔の約 20 倍、直径の 200 倍ほどなので、気体は希薄です。それでも平均の速さが 480 m/s 近いので、各分子は毎秒 70 億回衝突します。\(10^{-4}\) Pa の真空容器では行程は数十メートルになって容器より長く、分子どうしより壁にずっと頻繁にぶつかります。流れは自由分子流になり、ポンプ、真空計、漏れのふるまいも変わります。""",
 [('Mean free path','平均自由行程',r"\lambda=\frac{1}{\sqrt2\,n\sigma}=\frac{kT}{\sqrt2\,\pi d^2p}"),
  ('Collision rate','衝突頻度',r"z=\frac{\bar v}{\lambda}=\sqrt2\,n\sigma\bar v"),
  ('Distribution of free paths','自由行程の分布',r"P(\text{free path}>x)=e^{-x/\lambda}"),
  ('Knudsen number','クヌーセン数',r"\mathrm{Kn}=\frac{\lambda}{L}")],
 r"Nitrogen at 300 K and 101.3 kPa: \(n=p/kT=2.45\times10^{25}\ \mathrm{m^{-3}}\), and with \(d=0.370\) nm, \(\sigma=4.30\times10^{-19}\ \mathrm{m^2}\). Then \(\lambda=1/(\sqrt2\times2.45\times10^{25}\times4.30\times10^{-19})=67\) nm, and with \(\bar v=476\) m/s the collision rate is \(z=7.1\times10^9\ \mathrm{s^{-1}}\), one collision every 0.14 ns. The spacing \(n^{-1/3}=3.4\) nm is 9 diameters. At \(10^{-4}\) Pa the same gas has \(\lambda=68\) m.",
 r"300 K、101.3 kPa の窒素では \(n=p/kT=2.45\times10^{25}\ \mathrm{m^{-3}}\) で、\(d=0.370\) nm から \(\sigma=4.30\times10^{-19}\ \mathrm{m^2}\) です。すると \(\lambda=1/(\sqrt2\times2.45\times10^{25}\times4.30\times10^{-19})=67\) nm で、\(\bar v=476\) m/s から衝突頻度は \(z=7.1\times10^9\ \mathrm{s^{-1}}\)、0.14 ns に 1 回の衝突です。間隔 \(n^{-1/3}=3.4\) nm は直径の 9 倍です。\(10^{-4}\) Pa では、同じ気体の \(\lambda\) は 68 m です。",
 r"Molecules are treated as hard spheres with diameters chosen to reproduce each gas's viscosity at 300 K; real molecules attract at long range and soften at short range, so the effective diameter shrinks slowly as the temperature rises. The flight on the left moves through fixed targets, so its mean is \(1/n\sigma\), not \(\lambda\); it is drawn in units of that length, and the scattering after each collision is taken as isotropic, as it is for hard spheres off a fixed target. The vessel line assumes a 10 cm chamber.",
 r"分子は剛体球とし、直径は 300 K での各気体の粘性率を再現するように選んでいます。実際の分子は遠くでは引き合い、近くでは柔らかいので、実効的な直径は温度が上がるとゆっくり小さくなります。左の飛行は固定した標的の中を進むので、その平均は \(\lambda\) ではなく \(1/n\sigma\) で、図はその長さを単位として描いています。衝突後の散乱は、固定した標的に当たる剛体球と同じく等方的としています。容器の線は 10 cm の容器を仮定しています。",
 'Why is the mean free path shorter by a factor of the square root of 2 when the other molecules move?','ほかの分子も動いていると、平均自由行程が 2 の平方根分の 1 になるのはなぜですか？',
 r"The collision rate depends on how fast molecules approach each other, the relative speed. For two independent Maxwell-Boltzmann velocities the relative velocity is again Maxwellian with twice the variance, so its mean is \(\sqrt2\,\bar v\). More collisions per second at the same speed means a shorter path between them.",
 r"衝突頻度は、分子どうしが近づく速さ、つまり相対速度で決まります。独立な 2 つのマクスウェル・ボルツマン分布の速度の差は、分散が 2 倍のマクスウェル分布になるので、その平均は \(\sqrt2\,\bar v\) です。同じ速さで毎秒の衝突が増えれば、衝突の間の道のりは短くなります。",
 [c('gas','Gas','気体',0,3,1,1,[['Helium','ヘリウム'],['Nitrogen','窒素'],['Argon','アルゴン'],['Xenon','キセノン']]),p('lp',r'Pressure \(\log_{10}(p/\mathrm{Pa})\)',r'圧力 \(\log_{10}(p/\mathrm{Pa})\)',-5,5,0.05,5),p('T',r'Temperature \(T\) (K)',r'温度 \(T\)（K）',100,1000,10,300)]),
L('transport-layers','3. Viscosity and thermal conductivity: momentum and energy carried between layers','3. 粘性と熱伝導：層の間で運ばれる運動量とエネルギー',
 r"""Shear a gas between two plates, the top one sliding at speed \(U\), and a velocity profile forms across the gap. Molecules cross every layer in both directions at a rate of about \(\tfrac14n\bar v\) per unit area, and each brings the sideways momentum of the layer where it last collided, about one free path away.

Try: The molecules on the left carry their momentum or energy as arrows; drag the pressure on the right.

Those coming down bring more forward momentum than those going up take back, so momentum flows down the gap: that flow is the shear stress, \(\tau=\eta\,du/dy\), with \(\eta\approx\tfrac13n m\bar v\lambda\). Since \(\lambda\propto1/n\), the density cancels: halve the pressure and half as many molecules each carry momentum twice as far, and the viscosity stays the same. Maxwell predicted this in 1860, doubted it, and confirmed it with a pendulum swinging between discs.

The same argument with energy instead of momentum gives the thermal conductivity, \(\kappa\approx\tfrac13n c_v\bar v\lambda\), also independent of pressure. Following the velocity distribution properly (Chapman and Enskog) multiplies the viscosity by \(15\pi/32\) and the conductivity by a further \(5/2\), and Eucken's correction accounts for energy stored in rotation. The argument fails when \(\lambda\) is no longer small against the gap: the gas slips along the walls, and when \(\lambda\gg L\) molecules fly from wall to wall, the stress and heat flux fall in proportion to the pressure, and a vacuum flask insulates.""",
 r"""2 枚の板の間で気体をずらし、上の板を速さ \(U\) で滑らせると、すき間に速度分布ができます。分子はどの層も両方向に単位面積あたり約 \(\tfrac14n\bar v\) の割合で横切り、それぞれが、最後に衝突した層、つまり約 1 平均自由行程離れた層の横向きの運動量を運びます。

試す：左の分子は運ぶ運動量やエネルギーを矢印として持っています。右の図で圧力をドラッグしてください。

下りてくる分子は、上っていく分子が持ち帰るより多くの前向きの運動量を運ぶので、運動量はすき間を下向きに流れます。その流れがせん断応力 \(\tau=\eta\,du/dy\) で、\(\eta\approx\tfrac13n m\bar v\lambda\) です。\(\lambda\propto1/n\) なので密度は打ち消し合います。圧力を半分にすると、半分の数の分子がそれぞれ 2 倍遠くまで運動量を運ぶので、粘性率は変わりません。マクスウェルは 1860 年にこれを予言し、自分でも疑いましたが、円板の間で振れる振り子で確かめました。

運動量の代わりにエネルギーで同じ議論をすると熱伝導率 \(\kappa\approx\tfrac13n c_v\bar v\lambda\) が得られ、これも圧力によりません。速度分布をきちんと追う（チャップマンとエンスコグ）と、粘性率に \(15\pi/32\) が、熱伝導率にはさらに \(5/2\) が掛かり、オイケンの補正は回転にたくわえられるエネルギーを取り入れます。\(\lambda\) がすき間に比べて小さくなくなると、この議論は成り立ちません。気体は壁に沿って滑り、\(\lambda\gg L\) では分子は壁から壁へ飛ぶので、応力と熱流束は圧力に比例して下がり、魔法瓶が断熱できるのです。""",
 [('Viscosity, simple estimate','粘性率の簡単な見積もり',r"\eta\approx\tfrac13\rho\bar v\lambda"),
  ('Viscosity, Chapman–Enskog','チャップマン・エンスコグの粘性率',r"\begin{aligned}\eta_{\rm CE}&=\frac{5}{16}\frac{\sqrt{\pi mkT}}{\pi d^2}\\&=\frac{15\pi}{32}\cdot\tfrac13\rho\bar v\lambda\end{aligned}"),
  ('Thermal conductivity','熱伝導率',r"\kappa=\eta\Bigl(c_v+\frac{9}{4}\frac{R}{M}\Bigr)"),
  ('Stress with slip','滑りがあるときの応力',r"\begin{aligned}\tau&=\frac{\eta U}{L+2\zeta}\\\zeta&=\frac{2\eta}{\rho\bar v}\approx0.98\,\lambda\end{aligned}"),
  ('Thin gas limit','希薄な気体の極限',r"\tau\xrightarrow{L\ll\lambda}\tfrac14\rho\bar vU")],
 r"Nitrogen at 300 K: \(\eta=17.9\ \mu\)Pa s, while the elementary \(\tfrac13\rho\bar v\lambda\) gives \(12.2\ \mu\)Pa s, low by the factor \(15\pi/32=1.47\). Eucken's relation with \(c_v=\tfrac52R/M\) gives \(\kappa=17.9\times10^{-6}\times4.75\times296.8=25.2\) mW/(m K), against a measured 26. Between plates 1 mm apart at 31.6 Pa, \(\lambda=0.216\) mm and the slip length is \(\zeta=0.212\) mm, so \(\tau/\tau_{\rm continuum}=1/(1+0.424)=0.703\): at \(U=1\) m/s the drag is 12.6 mPa.",
 r"300 K の窒素では \(\eta=17.9\ \mu\)Pa s で、初等的な \(\tfrac13\rho\bar v\lambda\) は \(12.2\ \mu\)Pa s となり、係数 \(15\pi/32=1.47\) だけ小さく出ます。\(c_v=\tfrac52R/M\) としたオイケンの関係式からは \(\kappa=17.9\times10^{-6}\times4.75\times296.8=25.2\) mW/(m K) で、測定値は 26 です。1 mm 離れた板の間、31.6 Pa では \(\lambda=0.216\) mm、すべり長は \(\zeta=0.212\) mm なので、\(\tau/\tau_{\rm continuum}=1/(1+0.424)=0.703\) で、\(U=1\) m/s での抵抗は 12.6 mPa です。",
 r"The slip and temperature-jump lengths are chosen so that the formulas give the free-molecular values for walls that re-emit every molecule diffusely; in between they interpolate smoothly, a good approximation rather than an exact solution, and real surfaces accommodate less than fully, lengthening the slip. The molecules in the figure follow a simple relaxation model in which each collision gives a molecule a fresh thermal velocity and the local mean of what the molecules there carry; their arrows are not to scale.",
 r"すべり長と温度跳躍長は、すべての分子を拡散的に再放出する壁について、式が自由分子流の値を与えるように選んでいます。その中間では滑らかな内挿で、厳密解ではなくよい近似です。実際の表面は完全には適応しないので、すべりは長くなります。図の分子は単純な緩和モデルに従い、衝突のたびに新しい熱的速度と、その場所の分子が運ぶ量の平均を受け取ります。矢印の長さは縮尺どおりではありません。",
 'Why does a vacuum flask insulate, if the thermal conductivity of a gas does not depend on its pressure?','気体の熱伝導率が圧力によらないのに、魔法瓶が断熱できるのはなぜですか？',
 r"The conductivity is independent of pressure only while the mean free path is much smaller than the gap. In the flask's evacuated wall the path is far longer than the gap, molecules carry heat straight from wall to wall, and the heat flux is proportional to the few molecules left, so it is tiny.",
 r"熱伝導率が圧力によらないのは、平均自由行程がすき間よりずっと短い間だけです。魔法瓶の真空にした壁では行程がすき間よりはるかに長く、分子は熱を壁から壁へ直接運び、熱流束は残ったわずかな分子の数に比例するので、ごく小さくなります。",
 [c('mode','Quantity carried','運ばれる量',0,1,1,0,[['Momentum (viscosity)','運動量（粘性）'],['Energy (heat)','エネルギー（熱）']]),c('gas','Gas','気体',0,3,1,1,[['Helium','ヘリウム'],['Nitrogen','窒素'],['Argon','アルゴン'],['Xenon','キセノン']]),p('lp',r'Pressure \(\log_{10}(p/\mathrm{Pa})\)',r'圧力 \(\log_{10}(p/\mathrm{Pa})\)',-2,5,0.05,1.5),p('L',r'Gap \(L\) (mm)',r'すき間 \(L\)（mm）',0.1,10,0.1,1)])])
