# Addition by hand: electrons in metals (exec'd by build.py). Lab 2 is 3D.
add_expansion('electrons-in-metals','Electrons in metals: Drude, Sommerfeld and the Fermi surface','金属中の電子：ドルーデ、ゾンマーフェルト、フェルミ面',r'A metal conducts because its outer electrons roam free, and treating them first as a classical gas that keeps colliding and then as quantum particles stacked by the Pauli principle into a Fermi sphere explains Ohm’s law, the Hall effect and why the electrons add almost nothing to the heat capacity.',r'金属が電気を通すのは、外側の電子が自由に動き回るからです。その電子を、まず衝突を繰り返す古典的な気体として、次にパウリの原理によってフェルミ球に積み上げられた量子的な粒子として扱うと、オームの法則、ホール効果、そして電子が比熱にほとんど寄与しない理由がわかります。','physics',r'Newton’s laws with friction, the Lorentz force, the particle in a box, the Pauli principle and the Fermi–Dirac distribution',r'摩擦のあるニュートンの法則、ローレンツ力、箱の中の粒子、パウリの原理とフェルミ・ディラック分布','Physics of Solids I (MIT OpenCourseWare 8.231, Fall 2006)','https://ocw.mit.edu/courses/8-231-physics-of-solids-i-fall-2006/',[
L('drude-hall','1. The Drude model: drift, conductivity and the Hall effect','1. ドルーデ模型：ドリフト、伝導率、ホール効果',
 r"""In 1900, three years after the electron was discovered, Paul Drude treated the conduction electrons of a metal as a gas of free particles that move in straight lines and are knocked in random directions at random times, on average once every relaxation time \(\tau\).

Try: Run the electrons to watch the random walk drift.

An electric field accelerates each electron between collisions, and each collision wipes its memory, so on average the electrons gain a drift velocity \(v_d=eE\tau/m\) opposite to the field. With \(n\) electrons per unit volume the current density is \(j=nev_d=(ne^2\tau/m)E\): Ohm’s law, with conductivity \(\sigma=ne^2\tau/m\). Measuring \(\sigma\) therefore gives \(\tau\), about \(10^{-14}\) s in a good metal.

A magnetic field across the current curves the electrons sideways until charge piles up on one edge of the strip and builds a transverse Hall field that exactly cancels the sideways push. That Hall field is \(E_H=R_HjB\) with \(R_H=-1/ne\): it counts the carriers and reveals their sign, and for sodium it gives one electron per atom, as it should, and for copper about 1.4.""",
 r"""電子の発見から 3 年後の 1900 年、パウル・ドルーデは、金属の伝導電子を、直線上を動き、でたらめな時刻に、平均すると緩和時間 \(\tau\) ごとに 1 回、でたらめな向きにはね飛ばされる自由粒子の気体として扱いました。

試す：電子を走らせて、ランダムウォークがドリフトしていく様子を見てください。

電場は衝突の間に各電子を加速し、各衝突がその記憶を消すので、平均すると電子は電場と逆向きのドリフト速度 \(v_d=eE\tau/m\) を得ます。単位体積に \(n\) 個の電子があると、電流密度は \(j=nev_d=(ne^2\tau/m)E\) で、伝導率 \(\sigma=ne^2\tau/m\) のオームの法則です。したがって \(\sigma\) を測ると \(\tau\) がわかり、よい金属では約 \(10^{-14}\) s です。

電流を横切る磁場は電子を横に曲げ、帯の一方の端に電荷がたまって横向きのホール電場ができ、横向きの力をちょうど打ち消します。そのホール電場は \(R_H=-1/ne\) として \(E_H=R_HjB\) で、キャリアを数え、その符号を明らかにします。ナトリウムでは、あるべきとおり原子 1 個あたり電子 1 個、銅では約 1.4 個という値になります。""",
 [('Average motion','平均の運動',r"\begin{aligned}m\frac{d\langle\mathbf v\rangle}{dt}={}&-e(\mathbf E+\langle\mathbf v\rangle\times\mathbf B)\\&{}-\frac{m\langle\mathbf v\rangle}{\tau}\end{aligned}"),
  ('Conductivity','伝導率',r"\sigma=\frac{ne^2\tau}{m}"),
  ('Drift velocity','ドリフト速度',r"v_d=\frac{eE\tau}{m}"),
  ('Hall coefficient','ホール係数',r"R_H=\frac{E_H}{jB}=-\frac1{ne}")],
 r'Copper has \(n=8.47\times10^{28}\) m\(^{-3}\) and resistivity \(1.68\times10^{-8}\ \Omega\) m, so \(\tau=2.50\times10^{-14}\) s. A field of 0.1 V/m drives \(j=5.96\times10^6\) A/m² (6 A in each square millimeter) with a drift of only 0.44 mm/s, a mobility of 43.9 cm²/(V s). In a field of 1 T the Hall coefficient \(-7.37\times10^{-11}\) m³/C gives a Hall field of 0.44 mV/m, equal to \(v_dB\), and \(\omega_c\tau=0.0044\): each electron is barely bent between collisions.',
 r'銅は \(n=8.47\times10^{28}\) m\(^{-3}\)、抵抗率 \(1.68\times10^{-8}\ \Omega\) m なので、\(\tau=2.50\times10^{-14}\) s です。0.1 V/m の電場は \(j=5.96\times10^6\) A/m²（1 平方ミリメートルあたり 6 A）を流しますが、ドリフトはわずか 0.44 mm/s で、移動度は 43.9 cm²/(V s) です。1 T の磁場では、ホール係数 \(-7.37\times10^{-11}\) m³/C からホール電場は 0.44 mV/m となり、\(v_dB\) に等しく、\(\omega_c\tau=0.0044\) です。各電子は、衝突の間にほとんど曲がりません。',
 r'Drude took the electrons’ random speed from classical thermal motion; in fact it is the Fermi velocity, about 1.6 million m/s in copper, which gives a mean free path near 40 nm. The model knows nothing of bands: aluminum’s measured Hall coefficient is positive at high field, and divalent and trivalent metals often disagree with \(-1/ne\). The paths in the figure are drawn in units where \(\tau=1\), with drift and curvature magnified many orders of magnitude.',
 r'ドルーデは電子のでたらめな速さを古典的な熱運動から求めましたが、実際にはそれはフェルミ速度で、銅では毎秒約 160 万 m です。そこから平均自由行程は約 40 nm になります。この模型はバンドを知りません。アルミニウムの測定されたホール係数は強磁場で正で、2 価や 3 価の金属は \(-1/ne\) と合わないことがよくあります。図の軌跡は \(\tau=1\) となる単位で描き、ドリフトと曲がりは何桁も拡大しています。',
 'Why does the Hall coefficient tell you the sign of the charge carriers?','ホール係数から電荷キャリアの符号がわかるのはなぜですか？',
 r'For a given current direction, positive carriers move with the current and negative carriers against it, but the magnetic force \(q\mathbf v\times\mathbf B\) pushes both to the same edge. So the charge that piles up there, and the sign of the Hall voltage, is the carriers’ own sign.',
 r'電流の向きが決まっていると、正のキャリアは電流と同じ向きに、負のキャリアは逆向きに動きますが、磁気力 \(q\mathbf v\times\mathbf B\) はどちらも同じ端へ押します。そのため、そこにたまる電荷、つまりホール電圧の符号は、キャリア自身の符号になります。',
 [c('mat','Metal','金属',0,5,1,2,[['Sodium','ナトリウム'],['Potassium','カリウム'],['Copper','銅'],['Silver','銀'],['Gold','金'],['Aluminum','アルミニウム']]),p('Ef',r'Electric field \(E\) (V/m)',r'電場 \(E\)（V/m）',0.01,1,0.01,0.1),p('B',r'Magnetic field \(B\) (T)',r'磁場 \(B\)（T）',0,2,0.05,1)]),
L('fermi-sphere','2. The Fermi sphere','2. フェルミ球',
 r"""Sommerfeld kept Drude’s free electrons but made them quantum. In a cube of side \(L\) with periodic boundaries an electron’s wavefunction is a plane wave whose wavevector must fit a whole number of wavelengths into the cube, \(\mathbf k=(2\pi/L)(n_x,n_y,n_z)\): the allowed states form a lattice in \(k\)-space, one point per \((2\pi/L)^3\).

Try: Look at the lattice of allowed states, and see how the filled ones form a sphere around the origin.

Each point holds two electrons, one of each spin, and no more, by the Pauli principle. At zero temperature the \(N\) electrons fill the lowest energies \(\hbar^2k^2/2m\), which means the points nearest the origin: a sphere of radius \(k_F\). Counting gives \(2\cdot\frac{4}{3}\pi k_F^3/(2\pi/L)^3=N\), so \(k_F=(3\pi^2n)^{1/3}\) depends only on the density.

For a real metal the numbers are startling. The top of the sphere, the Fermi energy, is several electronvolts, a Fermi temperature of tens of thousands of kelvin, and the electrons there move at more than a million meters per second even at absolute zero. Only the electrons on the surface of the sphere, the Fermi surface, can change state, so it is the Fermi surface that decides how a metal conducts, absorbs heat and responds to fields.""",
 r"""ゾンマーフェルトは、ドルーデの自由電子をそのままに、量子的にしました。周期境界条件をもつ一辺 \(L\) の立方体の中では、電子の波動関数は平面波で、その波数ベクトルは立方体に整数個の波長が収まるもの、\(\mathbf k=(2\pi/L)(n_x,n_y,n_z)\) でなければなりません。許される状態は \(k\) 空間の格子をつくり、\((2\pi/L)^3\) ごとに 1 点です。

試す：許される状態の格子を見て、電子で埋まった状態が原点のまわりに球をつくることを確かめてください。

パウリの原理により、各点には上向きと下向きのスピンの電子が 1 個ずつ、計 2 個までしか入れません。絶対零度では、\(N\) 個の電子はエネルギー \(\hbar^2k^2/2m\) の低い状態、つまり原点に近い点から埋めていき、半径 \(k_F\) の球になります。数えると \(2\cdot\frac{4}{3}\pi k_F^3/(2\pi/L)^3=N\) なので、\(k_F=(3\pi^2n)^{1/3}\) は密度だけで決まります。

実際の金属では、その数字は驚くべきものです。球のてっぺん、フェルミエネルギーは数電子ボルトで、フェルミ温度にすると数万ケルビンになり、そこの電子は絶対零度でも毎秒 100 万メートル以上で動いています。状態を変えられるのは球の表面、フェルミ面の電子だけなので、金属の伝導、熱の吸収、場への応答を決めるのはフェルミ面です。""",
 [('Allowed states','許される状態',r"\mathbf k=\frac{2\pi}{L}(n_x,n_y,n_z)"),
  ('Counting the states','状態を数える',r"\begin{aligned}&N=2\cdot\frac{\tfrac43\pi k_F^3}{(2\pi/L)^3}\\&\ \Rightarrow\ k_F=(3\pi^2n)^{1/3}\end{aligned}"),
  ('Fermi energy','フェルミエネルギー',r"E_F=\frac{\hbar^2k_F^2}{2m}"),
  ('Fermi velocity','フェルミ速度',r"v_F=\frac{\hbar k_F}{m}"),
  ('Fermi temperature','フェルミ温度',r"T_F=\frac{E_F}{k_B}")],
 r'A sphere of radius 4 lattice spacings contains 257 points, room for 514 electrons, against \(\tfrac43\pi\cdot4^3=268.1\) from the volume formula, a ratio of 0.959 that tends to 1 as the sphere grows. Copper, with one conduction electron per atom and \(n=8.47\times10^{28}\) m\(^{-3}\), has \(k_F=1.36\ \text{Å}^{-1}\), \(E_F=7.03\) eV, \(v_F=1.57\times10^6\) m/s and \(T_F=81\,600\) K.',
 r'半径が格子間隔の 4 倍の球には 257 個の点があり、514 個の電子が入れます。体積の式では \(\tfrac43\pi\cdot4^3=268.1\) で、比は 0.959 です。この比は球が大きくなると 1 に近づきます。原子 1 個あたり伝導電子 1 個で \(n=8.47\times10^{28}\) m\(^{-3}\) の銅では、\(k_F=1.36\ \text{Å}^{-1}\)、\(E_F=7.03\) eV、\(v_F=1.57\times10^6\) m/s、\(T_F=81\,600\) K です。',
 r'Free electrons ignore the ions, which in a real crystal distort the sphere where it nears the faces of the Brillouin zone; copper’s Fermi surface bulges into necks along the body diagonals, while the alkali metals’ are almost perfect spheres. The 3D view shows a small sphere so that individual states are visible, with one octant of filled points removed to show the inside.',
 r'自由電子はイオンを無視していますが、実際の結晶では、球がブリルアンゾーンの面に近づくところでイオンがそれをゆがめます。銅のフェルミ面は体対角線の方向にくびれた首をつくりますが、アルカリ金属のフェルミ面はほぼ完全な球です。3D 表示は、個々の状態が見えるように小さな球を示し、内側が見えるように、埋まった点の 8 分の 1 を取り除いています。',
 'If the electron density doubles, by what factor does the Fermi energy change?','電子密度が 2 倍になると、フェルミエネルギーは何倍になりますか？',
 r'\(E_F\propto k_F^2\propto n^{2/3}\), so it grows by \(2^{2/3}=1.59\).',
 r'\(E_F\propto k_F^2\propto n^{2/3}\) なので、\(2^{2/3}=1.59\) 倍になります。',
 [c('mat','Metal','金属',0,5,1,2,[['Sodium','ナトリウム'],['Potassium','カリウム'],['Copper','銅'],['Silver','銀'],['Gold','金'],['Aluminum','アルミニウム']]),p('R',r'Fermi radius \(k_F\) (units of \(2\pi/L\))',r'フェルミ半径 \(k_F\)（\(2\pi/L\) 単位）',1,5.5,0.1,4)]),
L('electron-heat','3. The electronic heat capacity: linear in T and small','3. 電子比熱：T に比例し、小さい',
 r"""Drude’s classical gas had a famous failure. Each free electron should carry \(\tfrac32k_BT\) of thermal energy, adding \(\tfrac32R\) per mole to the heat capacity of a metal, half again as much as the lattice; no such contribution is seen.

Try: Find the temperature below which the electrons hold more heat capacity than the lattice, and read \(\gamma\) from the intercept of the straight line.

Sommerfeld’s picture explains why. Heating a metal to temperature \(T\) can only move an electron into an empty state, and all states more than a few \(k_BT\) below the Fermi energy have their neighbors full. Only the electrons in a shell about \(k_BT\) thick at the Fermi surface, a fraction near \(T/T_F\) of the total, can be excited, each gaining about \(k_BT\). The thermal energy therefore grows as \(T^2\) and the heat capacity as \(T\), with a coefficient \(\gamma=\tfrac{\pi^2}{2}zR/T_F\) per mole. At room temperature \(T/T_F\) is less than 1%, which is why the electrons hide.

They reappear in the cold. The lattice heat capacity falls as \(T^3\), faster than the electrons’ \(T\), so below a few kelvin the electrons win. Plotting \(C/T\) against \(T^2\) separates the two: a straight line whose intercept is \(\gamma\) and whose slope is the Debye \(\beta\). The measured \(\gamma\) is usually somewhat larger than the free-electron value, a direct measure of the electrons’ thermal effective mass.""",
 r"""ドルーデの古典的な気体には、有名な失敗がありました。各自由電子は \(\tfrac32k_BT\) の熱エネルギーをもち、金属の比熱にモルあたり \(\tfrac32R\)、格子の半分もの寄与を加えるはずですが、そのような寄与は見られません。

試す：電子の比熱が格子の比熱を上回る温度を探し、直線の切片から \(\gamma\) を読み取ってください。

ゾンマーフェルトの描像がその理由を説明します。金属を温度 \(T\) に温めても、電子は空いた状態にしか移れず、フェルミエネルギーより数 \(k_BT\) 以上深い状態では、隣の状態がすべて埋まっています。励起できるのは、フェルミ面の厚さ約 \(k_BT\) の殻の中の電子、全体の \(T/T_F\) 程度の割合だけで、それぞれが約 \(k_BT\) を得ます。したがって熱エネルギーは \(T^2\) で、比熱は \(T\) で増え、その係数はモルあたり \(\gamma=\tfrac{\pi^2}{2}zR/T_F\) です。室温では \(T/T_F\) は 1% 未満で、これが電子が隠れている理由です。

電子は低温で再び現れます。格子比熱は \(T^3\) で、電子の \(T\) より速く下がるので、数ケルビン以下では電子が勝ちます。\(C/T\) を \(T^2\) に対して描くと 2 つが分かれます。切片が \(\gamma\)、傾きがデバイの \(\beta\) の直線です。測定された \(\gamma\) はふつう自由電子の値より少し大きく、電子の熱的有効質量を直接測るものになります。""",
 [('Heat capacity at low temperature','低温での比熱',r"C=\gamma T+\beta T^3"),
  ('Electron term','電子の項',r"\gamma=\frac{\pi^2}{2}\,\frac{zR}{T_F}"),
  ('Lattice term','格子の項',r"\beta=\frac{12\pi^4}{5}\,\frac{R}{\theta_D^3}"),
  ('Straight-line plot','直線になるグラフ',r"\frac{C}{T}=\gamma+\beta T^2")],
 r'For copper the free-electron value is \(\gamma=0.503\) mJ/(mol K²) while the measured one is 0.695, a ratio of 1.38. With \(\theta_D=343\) K the lattice gives \(\beta=0.0482\) mJ/(mol K⁴), and the two contributions are equal at \(\sqrt{\gamma/\beta}=3.80\) K. At room temperature \(T/T_F=0.0037\), and the electrons add about 0.21 J/(mol K) against the lattice’s 24.9.',
 r'銅の自由電子の値は \(\gamma=0.503\) mJ/(mol K²) で、測定値は 0.695、比は 1.38 です。\(\theta_D=343\) K から格子は \(\beta=0.0482\) mJ/(mol K⁴) を与え、2 つの寄与は \(\sqrt{\gamma/\beta}=3.80\) K で等しくなります。室温では \(T/T_F=0.0037\) で、電子の寄与は約 0.21 J/(mol K)、格子の 24.9 に比べてわずかです。',
 r'Measured \(\gamma\) values are from Kittel’s table; the ratio to the free-electron value folds together the band structure and the electron-phonon interaction. The occupation plot uses the free-electron density of states \(g\propto\sqrt E\) and the Fermi energy at zero temperature; the chemical potential shifts by a negligible amount at these temperatures. Temperatures in the occupation plot above the melting point are shown only to widen the thermal shell.',
 r'測定された \(\gamma\) の値はキッテルの表によるもので、自由電子の値との比には、バンド構造と電子・フォノン相互作用がまとめて含まれています。占有の図は、自由電子の状態密度 \(g\propto\sqrt E\) と絶対零度のフェルミエネルギーを使っています。化学ポテンシャルのずれは、これらの温度では無視できます。占有の図で融点を超える温度は、熱的な殻を広げて見せるためだけのものです。',
 'Why is the electronic heat capacity of a metal proportional to temperature?','金属の電子比熱が温度に比例するのはなぜですか？',
 r'Only a fraction about \(T/T_F\) of the electrons, those within \(k_BT\) of the Fermi energy, can be excited, and each gains about \(k_BT\). The thermal energy goes as \(T^2\), so its derivative, the heat capacity, goes as \(T\).',
 r'励起できるのは、フェルミエネルギーから \(k_BT\) 以内にある、全体の約 \(T/T_F\) の割合の電子だけで、それぞれが約 \(k_BT\) を得ます。熱エネルギーは \(T^2\) に比例するので、その微分である比熱は \(T\) に比例します。',
 [c('mat','Metal','金属',0,5,1,2,[['Sodium','ナトリウム'],['Potassium','カリウム'],['Copper','銅'],['Silver','銀'],['Gold','金'],['Aluminum','アルミニウム']]),p('Th','Temperature for the occupation plot (K)','占有の図の温度（K）',50,3000,10,1000),p('T',r'Low temperature \(T\) (K)',r'低温 \(T\)（K）',0.2,5,0.05,2)])])
