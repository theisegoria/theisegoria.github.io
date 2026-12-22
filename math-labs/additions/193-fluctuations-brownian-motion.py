

# Addition by hand: fluctuations and Brownian motion (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('fluctuations-brownian-motion','Fluctuations and Brownian motion: Langevin and fluctuation–dissipation','揺らぎとブラウン運動：ランジュバン方程式と揺動散逸定理',r"""A pollen grain in water, a bead held in a laser focus and the electrons in a warm resistor all jiggle for the same reason: they are in contact with a bath of molecules at temperature \(T\), and the bath both pushes them at random and drags them when they move. Langevin wrote this as Newton's law with two extra forces, \(m\dot{\mathbf v}=-\gamma\mathbf v+\boldsymbol\xi(t)\), a friction \(-\gamma\mathbf v\) and a random force \(\boldsymbol\xi\) with zero mean and no memory, \(\langle\xi_i(t)\xi_j(t')\rangle=2\gamma k_BT\,\delta_{ij}\,\delta(t-t')\).

The strength of the noise is not free. Equipartition demands \(\tfrac12m\langle v_x^2\rangle=\tfrac12k_BT\) in equilibrium, and that fixes the noise strength in terms of the friction: the same molecular collisions cause both, so a system that dissipates energy must also fluctuate. This is the fluctuation–dissipation theorem in its simplest form.

Its first consequence is Einstein's relation \(D=k_BT/\gamma\) between the diffusion coefficient and the drag, which for a sphere of radius \(a\) in a fluid of viscosity \(\eta\) is the Stokes–Einstein formula \(D=k_BT/6\pi\eta a\); Perrin used it in 1908 to count molecules and measure Avogadro's number. Its second is that a particle held by a spring of stiffness \(\kappa\) wanders with variance \(k_BT/\kappa\), whatever its friction, which is how optical tweezers are calibrated.

Its third, found by Johnson and explained by Nyquist in 1928, is that any resistor \(R\) at temperature \(T\) carries a noise voltage of spectral density \(4k_BTR\), set by the same resistance that turns current into heat.

The experiments follow a bead diffusing in water and its mean squared displacement from the ballistic to the diffusive regime, read a trap's stiffness from the histogram of positions, and measure Boltzmann's constant from the hiss of a resistor.""",r"""水中の花粉の粒、レーザーの焦点に捕まったビーズ、温かい抵抗の中の電子は、どれも同じ理由で小刻みに揺れています。温度 \(T\) の分子の熱浴に触れていて、熱浴はそれらをでたらめに押すと同時に、動けば引きとめるからです。ランジュバンはこれを、ニュートンの法則に 2 つの力を加えた形 \(m\dot{\mathbf v}=-\gamma\mathbf v+\boldsymbol\xi(t)\) に書きました。摩擦 \(-\gamma\mathbf v\) と、平均が 0 で記憶のないランダムな力 \(\boldsymbol\xi\) で、\(\langle\xi_i(t)\xi_j(t')\rangle=2\gamma k_BT\,\delta_{ij}\,\delta(t-t')\) を満たします。

雑音の強さは自由には選べません。平衡では等分配則により \(\tfrac12m\langle v_x^2\rangle=\tfrac12k_BT\) でなければならず、これが雑音の強さを摩擦で決めます。同じ分子の衝突が両方を生むので、エネルギーを散逸する系は必ず揺らぎます。これが最も簡単な形の揺動散逸定理です。

第一の帰結は、拡散係数と抵抗を結ぶアインシュタインの関係 \(D=k_BT/\gamma\) で、粘度 \(\eta\) の流体中の半径 \(a\) の球ではストークス・アインシュタインの式 \(D=k_BT/6\pi\eta a\) になります。ペランは 1908 年にこれを使って分子を数え、アボガドロ数を測りました。第二の帰結は、ばね定数 \(\kappa\) のばねにつながれた粒子が、摩擦によらず分散 \(k_BT/\kappa\) でさまようことで、光ピンセットはこれで較正されます。

第三の帰結は、1928 年にジョンソンが見つけナイキストが説明したもので、温度 \(T\) のどんな抵抗 \(R\) にも、スペクトル密度 \(4k_BTR\) の雑音電圧があります。電流を熱に変えるのと同じ抵抗が、雑音の大きさを決めるのです。

ここでの実験では、水中を拡散するビーズを追って平均二乗変位を弾道的な領域から拡散の領域まで調べ、位置のヒストグラムから光トラップのばね定数を読み取り、抵抗の雑音からボルツマン定数を測ります。""",'physics','Newtonian mechanics and Stokes drag; the Boltzmann distribution and equipartition; Gaussian random variables, variance and white noise; first-order linear differential equations','ニュートン力学とストークス抵抗、ボルツマン分布と等分配則、正規分布に従う確率変数・分散・白色雑音、1 階線形微分方程式','D. Tong · Lectures on Kinetic Theory, University of Cambridge (section on Brownian motion and the Langevin equation)','https://www.damtp.cam.ac.uk/user/tong/kinetic.html',[
L('fb-langevin-msd','1. A bead in water: mean squared displacement and the Einstein relation','1. 水中のビーズ：平均二乗変位とアインシュタインの関係',
 r"""A plastic sphere half a micrometer across, suspended in water, is struck by about \(10^{20}\) molecules per second, and under a microscope it wanders without ever settling. The Langevin equation \(m\dot{\mathbf v}=-\gamma\mathbf v+\boldsymbol\xi\) with Stokes drag \(\gamma=6\pi\eta a\) can be solved exactly.

Try: Drag the gold marker along the time axis to read off the displacement at any lag.

The velocity forgets its past on the momentum relaxation time \(\tau_p=m/\gamma\), which for this bead is about 15 nanoseconds, and the mean squared displacement in three dimensions is \(\langle|\Delta\mathbf r(t)|^2\rangle=6D\big[t-\tau_p(1-e^{-t/\tau_p})\big]\) with \(D=k_BT/\gamma\). For \(t\ll\tau_p\) this is \(3(k_BT/m)\,t^2\): the bead coasts in a straight line at the thermal speed \(\sqrt{k_BT/m}\), which is millimeters per second but lasts only a fraction of a nanometer. For \(t\gg\tau_p\) it is \(6Dt\), growing linearly in time, the signature of diffusion, and the bead's path becomes a continuous curve with no velocity at all, Brownian motion in the mathematical sense.

On the log-log plot the two regimes are straight lines of slope 2 and slope 1 meeting at \(\tau_p\). Einstein's 1905 argument predicted the slope-1 law and the value of \(D\) before atoms were accepted; Perrin measured \(D\) for resin beads of known size, and since \(D\,6\pi\eta a=k_BT=RT/N_A\), the displacements counted the molecules.

The 3D view shows ten seconds of a simulated path, sampled every 10 ms; the dots on the plot are its time-averaged mean squared displacement, which scatter round \(6Dt\) more at long lags because a single path contains fewer independent long intervals.""",
 r"""直径 0.5 マイクロメートルのプラスチックの球を水に浮かべると、毎秒およそ \(10^{20}\) 個の分子がぶつかり、顕微鏡の下で落ち着くことなくさまよい続けます。ストークス抵抗 \(\gamma=6\pi\eta a\) をもつランジュバン方程式 \(m\dot{\mathbf v}=-\gamma\mathbf v+\boldsymbol\xi\) は厳密に解けます。

試す：金色の目印を時間軸に沿ってドラッグすると、どの時間差での変位でも読み取れます。

速度は運動量緩和時間 \(\tau_p=m/\gamma\) で過去を忘れ、このビーズではそれは約 15 ナノ秒です。3 次元での平均二乗変位は、\(D=k_BT/\gamma\) として \(\langle|\Delta\mathbf r(t)|^2\rangle=6D\big[t-\tau_p(1-e^{-t/\tau_p})\big]\) です。\(t\ll\tau_p\) ではこれは \(3(k_BT/m)\,t^2\) で、ビーズは熱的な速さ \(\sqrt{k_BT/m}\) でまっすぐ惰性で進みます。速さは毎秒数ミリメートルですが、続くのは 1 ナノメートルにも満たない距離です。\(t\gg\tau_p\) では \(6Dt\) で、時間に比例して増えます。これが拡散のしるしで、ビーズの道筋は速度をまったくもたない連続曲線、数学的な意味でのブラウン運動になります。

両対数グラフでは、2 つの領域は傾き 2 と傾き 1 の直線で、\(\tau_p\) で出会います。アインシュタインの 1905 年の議論は、原子の存在が認められる前に傾き 1 の法則と \(D\) の値を予言しました。ペランは大きさのわかった樹脂のビーズで \(D\) を測りました。\(D\,6\pi\eta a=k_BT=RT/N_A\) なので、変位が分子の数を数えたことになります。

3D 図は、10 ms ごとに記録した 10 秒間のシミュレーションの道筋です。グラフの点はその時間平均の平均二乗変位で、1 本の道筋には長い独立な区間が少ないため、長い時間差ほど \(6Dt\) のまわりで大きくばらつきます。""",
 [('Langevin equation','ランジュバン方程式',r"m\dot{\mathbf v}=-\gamma\mathbf v+\boldsymbol\xi"),
  ('Stokes drag','ストークス抵抗',r"\gamma=6\pi\eta a"),
  ('Einstein relation','アインシュタインの関係',r"D=\frac{k_BT}{\gamma}"),
  ('Mean squared displacement','平均二乗変位',r"\begin{aligned}&\langle|\Delta\mathbf r(t)|^2\rangle\\&\quad=6D\Big[t-\tau_p\big(1-e^{-t/\tau_p}\big)\Big]\\&\tau_p=\frac m\gamma\end{aligned}")],
 r"A polystyrene bead of radius \(0.5\ \mu\mathrm m\) in water at \(20^\circ\mathrm C\) (\(\eta=1.002\ \mathrm{mPa\,s}\)) has \(\gamma=9.44\times10^{-9}\ \mathrm{N\,s/m}\) and \(D=k_BT/\gamma=0.429\ \mu\mathrm m^2/\mathrm s\). In one second it moves \(\sqrt{6D}\approx1.6\ \mu\mathrm m\) in root mean square, three times its radius. Its mass is \(5.5\times10^{-16}\ \mathrm{kg}\), so \(\tau_p=58\ \mathrm{ns}\).",
 r"\(20^\circ\mathrm C\) の水（\(\eta=1.002\ \mathrm{mPa\,s}\)）中の半径 \(0.5\ \mu\mathrm m\) のポリスチレンビーズでは、\(\gamma=9.44\times10^{-9}\ \mathrm{N\,s/m}\)、\(D=k_BT/\gamma=0.429\ \mu\mathrm m^2/\mathrm s\) です。1 秒間に二乗平均平方根で \(\sqrt{6D}\approx1.6\ \mu\mathrm m\)、半径の 3 倍ほど動きます。質量は \(5.5\times10^{-16}\ \mathrm{kg}\) なので、\(\tau_p=58\ \mathrm{ns}\) です。",
 r"The Langevin model treats the water as instantly relaxing. Real fluid carries momentum away more slowly: the bead drags along an added mass of half the displaced water, and the vorticity it sheds gives the velocity correlations a long \(t^{-3/2}\) tail, so the measured crossover near \(\tau_p\) is broader than the curve drawn here (it has been resolved with optical traps since 2011). The diffusive regime and \(D\) are unaffected. The viscosity of water is taken from the Vogel equation, and the bead is assumed far from any wall, which would slow it.",
 r"ランジュバンのモデルは、水が瞬時に緩和するものとして扱います。実際の流体はもっとゆっくり運動量を運び去ります。ビーズは押しのけた水の半分の付加質量を引きずり、ビーズが放つ渦によって速度の相関には \(t^{-3/2}\) の長い裾が生じるため、\(\tau_p\) 付近の移り変わりは、ここに描いた曲線より幅広くなります（2011 年以降、光トラップで分解されています）。拡散の領域と \(D\) は影響を受けません。水の粘度はフォーゲルの式から取り、ビーズは壁から十分離れているとしています。壁の近くでは遅くなります。",
 'Why does doubling the radius of the bead halve its diffusion coefficient, although the random force on it grows?','ビーズの半径を 2 倍にすると、受けるランダムな力は大きくなるのに、拡散係数が半分になるのはなぜですか？',
 r"The noise strength is \(2\gamma k_BT\), so the force does grow with \(\gamma=6\pi\eta a\), but the drag grows equally, and the displacement depends on force over drag squared: \(D=2\gamma k_BT/2\gamma^2=k_BT/\gamma\). Fluctuation and dissipation come from the same collisions, and the larger bead is slowed more than it is pushed.",
 r"雑音の強さは \(2\gamma k_BT\) なので、力は確かに \(\gamma=6\pi\eta a\) とともに大きくなりますが、抵抗も同じだけ大きくなります。変位は力を抵抗の 2 乗で割ったものに比例し、\(D=2\gamma k_BT/2\gamma^2=k_BT/\gamma\) です。揺らぎと散逸は同じ衝突から生じ、大きなビーズは押される以上に引きとめられます。",
 [p('a',r'Bead radius \(a\) (\(\mu\)m)',r'ビーズの半径 \(a\)（\(\mu\)m）',0.1,2,0.05,0.5),p('tc',r'Water temperature \(T\) (°C)',r'水温 \(T\)（°C）',0,90,1,20),c('mat','Bead material','ビーズの材質',0,2,1,0,[['Polystyrene','ポリスチレン'],['Silica','シリカ'],['Gold','金']]),p('lg',r'Lag time \(\log_{10}(t/\mathrm s)\)',r'時間差 \(\log_{10}(t/\mathrm s)\)',-9,1,0.1,-1),p('seed','Random path','ランダムな道筋',1,30,1,1)]),
L('fb-optical-trap','2. Optical tweezers: the stiffness of a trap from equipartition','2. 光ピンセット：等分配則からトラップのばね定数を求める',
 r"""A near-infrared laser focused through a high numerical aperture objective pulls a dielectric bead towards the brightest point: near the focus the restoring force is linear, \(F=-\kappa x\), and the trap is a microscopic spring with a stiffness of order \(0.1\ \mathrm{pN/nm}\) at a hundred milliwatts. The bead still feels the water, so its position obeys the overdamped Langevin equation \(\gamma\dot x=-\kappa x+\xi\), an Ornstein–Uhlenbeck process.

Try: In the 3D view the gold bead can be dragged away from the focus: the arrow is the restoring force, and the histogram shows how rarely thermal motion alone carries the bead that far.

In equilibrium the positions follow the Boltzmann distribution \(p(x)\propto e^{-\kappa x^2/2k_BT}\), a Gaussian of variance \(\langle x^2\rangle=k_BT/\kappa\). This is equipartition, \(\tfrac12\kappa\langle x^2\rangle=\tfrac12k_BT\), and it needs nothing about the bead, the fluid or the friction: record the positions, compute their variance, and the stiffness follows.

The friction only sets how fast the bead explores the well, through the relaxation time \(\tau=\gamma/\kappa\) or the corner frequency \(f_c=\kappa/2\pi\gamma\) of its power spectrum, which gives an independent check. Turning the histogram upside down with \(U(x)=-k_BT\ln p(x)\) reconstructs the potential itself, which is how nonlinear and double-well potentials are mapped.

Once calibrated, the trap is a force sensor: a displacement of a few nanometers from its center measures piconewton forces, which is how the steps of kinesin along a microtubule and the unfolding of single proteins were measured. The positions are sampled every 0.1 ms, so consecutive samples are correlated and the estimate of \(\kappa\) converges more slowly than the sample count suggests.""",
 r"""近赤外のレーザーを開口数の大きい対物レンズで絞ると、誘電体のビーズは最も明るい点へ引き寄せられます。焦点の近くでは復元力は線形で \(F=-\kappa x\) となり、トラップは微小なばねになります。ばね定数は 100 ミリワットでおよそ \(0.1\ \mathrm{pN/nm}\) です。ビーズは水も感じるので、その位置は過減衰のランジュバン方程式 \(\gamma\dot x=-\kappa x+\xi\)、つまりオルンシュタイン・ウーレンベック過程に従います。

試す：3D 図では金色のビーズを焦点からドラッグして引き離せます。矢印は復元力で、ヒストグラムは熱運動だけでビーズがそこまで運ばれることがどれほどまれかを示します。

平衡では位置はボルツマン分布 \(p(x)\propto e^{-\kappa x^2/2k_BT}\) に従い、これは分散 \(\langle x^2\rangle=k_BT/\kappa\) の正規分布です。これは等分配則 \(\tfrac12\kappa\langle x^2\rangle=\tfrac12k_BT\) であり、ビーズや流体や摩擦について何も知る必要がありません。位置を記録して分散を計算すれば、ばね定数がわかります。

摩擦が決めるのは、ビーズが井戸を探る速さだけで、緩和時間 \(\tau=\gamma/\kappa\)、あるいはパワースペクトルのコーナー周波数 \(f_c=\kappa/2\pi\gamma\) を通じて独立な確認を与えます。\(U(x)=-k_BT\ln p(x)\) でヒストグラムを逆さにすると、ポテンシャルそのものが再構成されます。非線形のポテンシャルや二重井戸はこうして描き出されます。

較正が済めば、トラップは力のセンサーになります。中心から数ナノメートルずれると数ピコニュートンの力がわかり、微小管の上を歩くキネシンの一歩や、1 個のタンパク質がほどける様子はこうして測られました。位置は 0.1 ms ごとに記録しているので、続く標本どうしは相関をもち、\(\kappa\) の推定は標本数から期待されるよりゆっくり収束します。""",
 [('Motion in the trap','トラップの中の運動',r"\gamma\dot x=-\kappa x+\xi(t)"),
  ('Distribution of positions','位置の分布',r"p(x)=\frac{e^{-\kappa x^2/2k_BT}}{\sqrt{2\pi k_BT/\kappa}}"),
  ('Stiffness','ばね定数',r"\kappa=\frac{k_BT}{\langle x^2\rangle}"),
  ('Corner frequency','コーナー周波数',r"f_c=\frac{\kappa}{2\pi\gamma}"),
  ('Potential','ポテンシャル',r"U(x)=-k_BT\ln p(x)")],
 r"At \(100\ \mathrm{mW}\) the trap here has \(\kappa=0.1\ \mathrm{pN/nm}=10^{-4}\ \mathrm{N/m}\). At \(20^\circ\mathrm C\), \(k_BT=4.05\ \mathrm{pN\,nm}\), so the bead's position has standard deviation \(\sqrt{k_BT/\kappa}=6.4\ \mathrm{nm}\). For a bead of radius \(0.5\ \mu\mathrm m\), \(\gamma=9.44\times10^{-9}\ \mathrm{N\,s/m}\), the relaxation time is \(\gamma/\kappa=94\ \mu\mathrm s\) and the corner frequency \(1.69\ \mathrm{kHz}\).",
 r"\(100\ \mathrm{mW}\) のとき、ここでのトラップは \(\kappa=0.1\ \mathrm{pN/nm}=10^{-4}\ \mathrm{N/m}\) です。\(20^\circ\mathrm C\) では \(k_BT=4.05\ \mathrm{pN\,nm}\) なので、ビーズの位置の標準偏差は \(\sqrt{k_BT/\kappa}=6.4\ \mathrm{nm}\) です。半径 \(0.5\ \mu\mathrm m\) のビーズでは \(\gamma=9.44\times10^{-9}\ \mathrm{N\,s/m}\) で、緩和時間は \(\gamma/\kappa=94\ \mu\mathrm s\)、コーナー周波数は \(1.69\ \mathrm{kHz}\) です。",
 r"The stiffness per milliwatt used here, \(10^{-3}\ \mathrm{pN/nm}\) per mW at the sample, is representative of a micrometer polystyrene bead in a water-immersion trap; it depends on the bead, the wavelength and the optics, which is exactly why each trap is calibrated. Real detectors also have finite bandwidth, which narrows the measured histogram and overestimates \(\kappa\). In the 3D view the objective and the beam are not to scale, and displacements of the bead are magnified thirty times.",
 r"ここで使っている 1 ミリワットあたりのばね定数、試料面で mW あたり \(10^{-3}\ \mathrm{pN/nm}\) は、水浸のトラップでのマイクロメートルのポリスチレンビーズの典型的な値です。ビーズ、波長、光学系によって変わるので、トラップは一つずつ較正されます。実際の検出器は帯域が有限なので、測ったヒストグラムが細くなり、\(\kappa\) を大きく見積もります。3D 図では対物レンズとビームは縮尺どおりではなく、ビーズの変位は 30 倍に拡大しています。",
 'Doubling the laser power doubles the stiffness. What happens to the width of the position histogram?','レーザーの出力を 2 倍にすると、ばね定数は 2 倍になります。位置のヒストグラムの幅はどうなりますか？',
 r"The variance \(k_BT/\kappa\) halves, so the standard deviation shrinks by \(\sqrt2\), from \(6.4\) to \(4.5\ \mathrm{nm}\) at \(100\) to \(200\ \mathrm{mW}\). The bead also relaxes twice as fast.",
 r"分散 \(k_BT/\kappa\) が半分になるので、標準偏差は \(\sqrt2\) 分の 1 になり、\(100\) から \(200\ \mathrm{mW}\) で \(6.4\) から \(4.5\ \mathrm{nm}\) になります。ビーズの緩和も 2 倍速くなります。",
 [p('pw',r'Laser power \(P\) (mW)',r'レーザー出力 \(P\)（mW）',5,300,5,100),p('tc',r'Temperature \(T\) (°C)',r'温度 \(T\)（°C）',0,60,1,20),p('nlog',r'Samples \(\log_{10}N\)',r'標本数 \(\log_{10}N\)',2,5,0.1,4),p('x0',r'Bead pulled to \(x\) (nm)',r'ビーズを引いた位置 \(x\)（nm）',-40,40,0.5,12),p('seed','Random record','ランダムな記録',1,30,1,1)]),
L('fb-johnson-noise','3. Johnson noise: the hiss of a warm resistor','3. ジョンソン雑音：温かい抵抗のざわめき',
 r"""Connect a resistor to nothing but a sensitive voltmeter and it still shows a voltage: a random signal with zero mean whose mean square grows with temperature. J. B. Johnson measured it at Bell Labs in 1927 and found \(\langle V^2\rangle\) proportional to \(R\), to \(T\) and to the bandwidth \(\Delta f\) of his amplifier, the same for carbon, metal films and electrolytes.

Try: Drag the gold point to change the temperature.

Nyquist explained it the following year with an argument that needs only thermodynamics. Join two equal resistors at the same temperature by a long lossless transmission line. Each sends noise power down the line and absorbs what arrives from the other, and the line's modes, in equilibrium, each carry \(k_BT\) by equipartition; counting the modes in a band \(\Delta f\) gives an available noise power \(k_BT\Delta f\) from each resistor.

For a resistor that is a Thévenin source of open-circuit noise voltage with \(\langle V^2\rangle=4k_BTR\,\Delta f\), a flat (white) spectral density \(S_V=4k_BTR\). The resistance appears in the noise because it is the same coupling to the electrons' heat bath that turns current into heat: Nyquist's formula is the fluctuation–dissipation theorem for circuits, and it sets a floor no amplifier can beat, about \(4\ \mathrm{nV}/\sqrt{\mathrm{Hz}}\) for a kilohm at room temperature.

Quantum mechanics bends the spectrum only above \(f\sim k_BT/h\), about \(6\) terahertz at room temperature, where \(k_BT\) is replaced by \(hf/(e^{hf/k_BT}-1)\). The oscilloscope shows a simulated record with the bandwidth chosen; the right panel plots the mean square voltage against temperature, as Johnson did, with points measured by averaging for a tenth of a second at each temperature, and their slope recovers Boltzmann's constant.""",
 r"""抵抗を高感度の電圧計だけにつないでも、電圧が表示されます。平均が 0 のランダムな信号で、その二乗平均は温度とともに大きくなります。J. B. ジョンソンは 1927 年にベル研究所でこれを測り、\(\langle V^2\rangle\) が \(R\)、\(T\)、増幅器の帯域幅 \(\Delta f\) に比例し、炭素でも金属膜でも電解液でも同じであることを見つけました。

試す：金色の点をドラッグすると温度が変わります。

翌年ナイキストが、熱力学だけを使う議論でこれを説明しました。同じ温度の 2 つの等しい抵抗を、損失のない長い伝送線でつなぎます。それぞれが線路に雑音電力を送り出し、相手から届く分を吸収します。平衡では線路の各モードは等分配則により \(k_BT\) をもち、帯域 \(\Delta f\) のモードを数えると、各抵抗から取り出せる雑音電力は \(k_BT\Delta f\) になります。

抵抗にとってこれは、開放端の雑音電圧が \(\langle V^2\rangle=4k_BTR\,\Delta f\) のテブナン電源、つまり平らな（白色の）スペクトル密度 \(S_V=4k_BTR\) を意味します。雑音に抵抗が現れるのは、電流を熱に変えるのと同じ、電子の熱浴への結合だからです。ナイキストの式は回路の揺動散逸定理であり、どんな増幅器も下回れない下限を決めます。室温の 1 キロオームでは約 \(4\ \mathrm{nV}/\sqrt{\mathrm{Hz}}\) です。

量子力学がスペクトルを曲げるのは \(f\sim k_BT/h\) より上だけで、室温では約 \(6\) テラヘルツです。そこでは \(k_BT\) が \(hf/(e^{hf/k_BT}-1)\) に置き換わります。オシロスコープには、選んだ帯域幅でシミュレーションした記録を示します。右の図はジョンソンと同じように二乗平均電圧を温度に対して描いたもので、点は各温度で 0.1 秒間平均して測った値です。その傾きからボルツマン定数が求まります。""",
 [('Mean square voltage','二乗平均電圧',r"\langle V^2\rangle=4k_BTR\,\Delta f"),
  ('Noise spectrum','雑音のスペクトル',r"\begin{aligned}S_V(f)&=4R\,\frac{hf}{e^{hf/k_BT}-1}\\&\xrightarrow{\ hf\ll k_BT\ }\ 4k_BTR\end{aligned}"),
  ('Available power','取り出せる電力',r"P_{\text{avail}}=k_BT\,\Delta f")],
 r"A \(1\ \mathrm{k\Omega}\) resistor at \(300\ \mathrm K\) has noise density \(\sqrt{4k_BTR}=4.07\ \mathrm{nV}/\sqrt{\mathrm{Hz}}\); in a \(10\ \mathrm{kHz}\) band the rms voltage is \(0.407\ \mu\mathrm V\). The available power \(k_BT\Delta f=4.1\times10^{-17}\ \mathrm W\) is \(-134\ \mathrm{dBm}\), the familiar \(-174\ \mathrm{dBm/Hz}\) plus \(40\ \mathrm{dB}\) for the bandwidth.",
 r"\(300\ \mathrm K\) の \(1\ \mathrm{k\Omega}\) の抵抗の雑音密度は \(\sqrt{4k_BTR}=4.07\ \mathrm{nV}/\sqrt{\mathrm{Hz}}\) で、帯域 \(10\ \mathrm{kHz}\) での実効電圧は \(0.407\ \mu\mathrm V\) です。取り出せる電力 \(k_BT\Delta f=4.1\times10^{-17}\ \mathrm W\) は \(-134\ \mathrm{dBm}\) で、おなじみの \(-174\ \mathrm{dBm/Hz}\) に帯域幅の分の \(40\ \mathrm{dB}\) を足した値です。",
 r"Johnson noise is the equilibrium noise of a resistor. A resistor carrying a current also shows excess noise with a \(1/f\) spectrum that depends on its construction, and devices with a potential barrier, such as diodes, add shot noise \(2qI\Delta f\). The bandwidth here is an ideal rectangular band; a real filter is described by its equivalent noise bandwidth. The scatter of the measured points comes from averaging a finite record, with relative error \(1/\sqrt{\Delta f\,\tau}\).",
 r"ジョンソン雑音は抵抗の平衡状態での雑音です。電流を流した抵抗には、作り方によって決まる \(1/f\) スペクトルの過剰雑音も現れ、ダイオードのように電位障壁をもつ素子にはショット雑音 \(2qI\Delta f\) が加わります。ここでの帯域は理想的な長方形の帯域で、実際のフィルターは等価雑音帯域幅で表します。測定点のばらつきは有限の記録を平均することから生じ、相対誤差は \(1/\sqrt{\Delta f\,\tau}\) です。",
 'Two resistors at the same temperature are connected in series. Is the noise of the pair the noise of a single resistor of the summed resistance?','同じ温度の 2 つの抵抗を直列につなぎます。この組の雑音は、抵抗値を足した 1 つの抵抗の雑音と同じですか？',
 r"Yes. Independent noise voltages add in mean square, \(4k_BTR_1\Delta f+4k_BTR_2\Delta f=4k_BT(R_1+R_2)\Delta f\), which is Nyquist's formula for \(R_1+R_2\). This consistency is required: thermodynamics cannot tell the pair from one resistor.",
 r"同じです。独立な雑音電圧は二乗平均で足し合わされ、\(4k_BTR_1\Delta f+4k_BTR_2\Delta f=4k_BT(R_1+R_2)\Delta f\) となり、これは \(R_1+R_2\) についてのナイキストの式です。この整合性は必要なものです。熱力学には、この組と 1 つの抵抗を区別できないからです。",
 [p('lgR',r'Resistance \(\log_{10}(R/\Omega)\)',r'抵抗 \(\log_{10}(R/\Omega)\)',1,7,0.1,3),p('bw',r'Bandwidth \(\Delta f\) (kHz)',r'帯域幅 \(\Delta f\)（kHz）',1,100,1,10),p('T',r'Temperature \(T\) (K)',r'温度 \(T\)（K）',4,400,1,300),p('seed','Random record','ランダムな記録',1,30,1,1)])])
