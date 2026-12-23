# Addition by hand: molecular physics (exec'd by build.py). Lab 1 is 3D.
add_expansion('molecular-physics','Molecular physics: bonding, rotation and vibration','分子物理：結合・回転・振動',r'A molecule holds together because electrons shared between nuclei lower the energy, and once it exists it vibrates in an anharmonic well and rotates as a quantized dumbbell, so that one infrared band records the bond length, the stiffness of the bond and the temperature of the gas.',r'分子がまとまっているのは、原子核の間で共有された電子がエネルギーを下げるからです。そしてひとたびできた分子は、非調和な井戸の中で振動し、量子化された亜鈴として回転するので、赤外線の吸収帯 1 本に、結合距離と結合の硬さと気体の温度が記録されます。','physics',r'Atomic orbitals of hydrogen, the harmonic oscillator and the rigid rotor in quantum mechanics, the Boltzmann distribution',r'水素の原子軌道、量子力学の調和振動子と剛体回転子、ボルツマン分布','R. W. Field · Physical Chemistry (MIT OpenCourseWare 5.61, Fall 2017)','https://ocw.mit.edu/courses/5-61-physical-chemistry-fall-2017/',[
L('mol-h2plus','1. One electron, two protons: the hydrogen molecular ion','1. 電子 1 個と陽子 2 個：水素分子イオン',
 r"""The simplest molecule is one electron shared by two protons. Near either proton the electron should look like a hydrogen 1s electron, so the natural guess is a combination of the two atomic orbitals, \(\psi_\pm=(\phi_A\pm\phi_B)/\sqrt{2(1\pm S)}\). The sum piles amplitude up between the nuclei, where the electron is attracted by both at once; the difference has a node half-way and pushes the electron to the outside.

Try: Drag a proton and watch the cloud, its sign and the two energies follow.

Three integrals decide the energies, and for 1s orbitals all three have closed forms: the overlap \(S\), the Coulomb integral \(J\), which is the attraction of one proton for the electron cloud of the other atom, and the resonance integral \(K\), which exists only because the electron can be on both atoms at once. Adding the repulsion \(1/R\) of the two protons gives one curve with a minimum, the bonding orbital, and one that rises at every separation, the antibonding orbital.""",
 r"""最も単純な分子は、2 つの陽子に共有された 1 個の電子です。どちらかの陽子の近くでは、電子は水素の 1s 電子のように見えるはずなので、自然な推測は 2 つの原子軌道の組み合わせ \(\psi_\pm=(\phi_A\pm\phi_B)/\sqrt{2(1\pm S)}\) です。和をとると、電子が両方の原子核に同時に引かれる核間の領域で振幅が積み上がります。差をとると中間に節ができ、電子は外側へ押し出されます。

試す：陽子をドラッグして、電子雲とその符号、2 つのエネルギーがついてくる様子を見てください。

エネルギーを決めるのは 3 つの積分で、1s 軌道ではどれも閉じた形で書けます。重なり積分 \(S\)、一方の陽子がもう一方の原子の電子雲を引きつけるクーロン積分 \(J\)、そして電子が同時に両方の原子にいられるからこそ現れる共鳴積分 \(K\) です。2 つの陽子の反発 \(1/R\) を加えると、最小点をもつ曲線（結合性軌道）と、どの距離でも上がっていく曲線（反結合性軌道）が得られます。""",
 [('Energy of the two orbitals','2 つの軌道のエネルギー',r"E_\pm-E_{1s}=\frac1R-\frac{J\pm K}{1\pm S}"),
  ('The three integrals','3 つの積分',r"\begin{aligned}S&=e^{-R}\Bigl(1+R+\frac{R^2}3\Bigr)\\[4pt]J&=\frac1R\bigl[1-(1+R)e^{-2R}\bigr]\\[4pt]K&=(1+R)e^{-R}\quad(\text{atomic units})\end{aligned}")],
 r'At \(R=2.5\,a_0\) the integrals are \(S=0.458\), \(J=0.391\) and \(K=0.287\,E_h\). The bonding energy is \(0.4-0.678/1.458=-0.0649\,E_h=-1.76\) eV below a hydrogen atom and a free proton; the antibonding energy is \(0.4-0.103/0.542=+0.209\,E_h=+5.70\) eV. The bonding curve bottoms out at \(R=2.49\,a_0=1.32\) Å with \(D_e=1.76\) eV. The exact answer for \(\mathrm{H_2^+}\) is \(2.00\,a_0\) and 2.79 eV: the two-orbital guess gets the bond, but too long and about two thirds as strong.',
 r'\(R=2.5\,a_0\) では、積分は \(S=0.458\)、\(J=0.391\)、\(K=0.287\,E_h\) です。結合性のエネルギーは \(0.4-0.678/1.458=-0.0649\,E_h=-1.76\) eV で、水素原子と自由な陽子の状態より低くなります。反結合性のエネルギーは \(0.4-0.103/0.542=+0.209\,E_h=+5.70\) eV です。結合性の曲線は \(R=2.49\,a_0=1.32\) Å で底になり、\(D_e=1.76\) eV です。\(\mathrm{H_2^+}\) の厳密な答えは \(2.00\,a_0\) と 2.79 eV です。2 つの軌道による推測で結合は得られますが、長すぎ、強さは約 3 分の 2 です。',
 r'The orbitals keep the exponent of the free hydrogen atom; letting the 1s orbitals shrink as the protons approach (a variational exponent near 1.24) brings the minimum to \(2.00\,a_0\) and 2.35 eV. The nuclei are held fixed (the Born–Oppenheimer approximation), and the cloud is a random sample of positions, not a picture of a moving electron.',
 r'軌道の指数は自由な水素原子のままにしています。陽子が近づくにつれて 1s 軌道が縮むようにすると（変分で決めた指数は約 1.24）、最小点は \(2.00\,a_0\)、2.35 eV になります。原子核は固定しています（ボルン＝オッペンハイマー近似）。電子雲は位置を無作為に抜き出した標本で、動いている電子の絵ではありません。',
 'Why does the antibonding orbital raise the energy more than the bonding orbital lowers it?','反結合性軌道がエネルギーを上げる量が、結合性軌道が下げる量より大きいのはなぜですか？',
 r'The normalization divides by \(1+S\) for the bonding orbital and by \(1-S\) for the antibonding one. With overlap, the antibonding combination has a smaller denominator, so its destabilization is larger. This is why two helium atoms, with both orbitals filled, do not bond.',
 r'規格化で、結合性軌道は \(1+S\) で、反結合性軌道は \(1-S\) で割ります。重なりがあると、反結合性の組み合わせの方が分母が小さいので、不安定化の方が大きくなります。両方の軌道が埋まる 2 つのヘリウム原子が結合しないのはこのためです。',
 [p('R',r'Separation \(R\) (\(a_0\))',r'核間距離 \(R\)（\(a_0\)）',0.6,7,0.05,2.5),c('orb','Orbital','軌道',0,1,1,0,[['Bonding','結合性'],['Antibonding','反結合性']])]),
L('mol-morse','2. The Morse oscillator: anharmonic vibration','2. モース振動子：非調和な振動',
 r"""A chemical bond is a spring only near the bottom of its well. Stretch it far enough and the force fades and the atoms come apart; squeeze it and the repulsion climbs steeply.

Try: Compare four real molecules, from the stiff, light hydrogen molecule to the soft, heavy iodine.

Morse captured both with one function, \(V(r)=D_e\bigl(1-e^{-a(r-r_e)}\bigr)^2\), whose Schrödinger equation can be solved exactly. Its levels are the harmonic ladder with one correction: the spacing shrinks steadily by \(2\omega_ex_e\) per step, so there are only finitely many bound levels, and the last one sits just under the dissociation limit. The two constants \(\omega_e\) and \(\omega_ex_e\) are what an infrared spectrometer measures, from the fundamental and its overtones; from them alone the Morse function predicts the depth of the well and the range \(a\).

The same function also has an exact classical motion, which shows why anharmonicity matters: at higher energy the atoms spend longer at the stretched end and the period lengthens, the classical face of the shrinking level spacing.""",
 r"""化学結合がばねなのは、井戸の底の近くだけです。十分に引き伸ばすと力は弱まり、原子は離れていきます。押し縮めると反発が急に強くなります。

試す：硬くて軽い水素分子から、柔らかくて重いヨウ素まで、4 つの実在の分子を比べてください。

モースはこの両方を 1 つの関数 \(V(r)=D_e\bigl(1-e^{-a(r-r_e)}\bigr)^2\) でとらえ、そのシュレーディンガー方程式は厳密に解けます。準位は調和振動子のはしごに 1 つ補正を加えたもので、間隔が 1 段ごとに \(2\omega_ex_e\) ずつ一定の割合で縮みます。そのため束縛準位は有限個しかなく、最後の準位は解離の限界のすぐ下にあります。2 つの定数 \(\omega_e\) と \(\omega_ex_e\) は、赤外分光計が基音と倍音から測る量で、モース関数はこれだけから井戸の深さと範囲 \(a\) を予言します。

同じ関数には厳密な古典的運動もあり、非調和性がなぜ重要かがわかります。エネルギーが高いほど原子は伸びた側に長くとどまり、周期が長くなります。これが、準位の間隔が縮むことの古典的な姿です。""",
 [('Morse potential','モースポテンシャル',r"V(r)=D_e\bigl(1-e^{-a(r-r_e)}\bigr)^2"),
  ('Vibrational levels','振動準位',r"G(v)=\omega_e\bigl(v+\tfrac12\bigr)-\omega_ex_e\bigl(v+\tfrac12\bigr)^2"),
  ('Depth of the well','井戸の深さ',r"D_e=\frac{\omega_e^2}{4\omega_ex_e}"),
  ('Range parameter','範囲のパラメータ',r"a=2\pi c\,\omega_e\sqrt{\frac{\mu}{2D_e}}"),
  ('Classical motion','古典的な運動',r"\begin{aligned}r(t)&=r_e+\frac1a\ln\frac{1-\sqrt{\lambda}\cos\bigl(\omega\sqrt{1-\lambda}\,t\bigr)}{1-\lambda}\\[4pt]\lambda&=\frac{E}{D_e}\end{aligned}")],
 r'For \(\mathrm{H^{35}Cl}\), \(\omega_e=2990.9\) and \(\omega_ex_e=52.82\ \mathrm{cm^{-1}}\). The Morse depth is \(2990.9^2/(4\times52.82)=42\,340\ \mathrm{cm^{-1}}=5.25\) eV and the range \(a=1.75\ \mathrm{\mathring A}^{-1}\). The fundamental lies at \(G(1)-G(0)=2885.3\ \mathrm{cm^{-1}}\) and the first overtone at \(5665.0\), less than twice as much. There are 28 bound levels, \(v=0\) to 27. At \(v=3\) the atoms swing between 1.050 and 1.650 Å, and a vibration takes 12.7 fs, against 11.4 fs at \(v=0\).',
 r'\(\mathrm{H^{35}Cl}\) では \(\omega_e=2990.9\)、\(\omega_ex_e=52.82\ \mathrm{cm^{-1}}\) です。モースの深さは \(2990.9^2/(4\times52.82)=42\,340\ \mathrm{cm^{-1}}=5.25\) eV、範囲は \(a=1.75\ \mathrm{\mathring A}^{-1}\) です。基音は \(G(1)-G(0)=2885.3\ \mathrm{cm^{-1}}\)、第 1 倍音は \(5665.0\) で、2 倍より小さくなります。束縛準位は \(v=0\) から 27 までの 28 個です。\(v=3\) では原子は 1.050 Å と 1.650 Å の間を往復し、1 回の振動に 12.7 fs かかります。\(v=0\) では 11.4 fs です。',
 r'Real potentials are not exactly Morse curves. Fitted to the two lowest constants, the Morse well is about 14% too deep for hydrogen chloride and half again too deep for iodine; spectroscopists add terms \(\omega_ey_e\) and beyond to follow the levels near the top. Rotation is ignored here (\(J=0\)).',
 r'実際のポテンシャルは、正確にはモース曲線ではありません。最も低い 2 つの定数に合わせると、モースの井戸は塩化水素では約 14%、ヨウ素では 1.5 倍ほど深すぎます。分光学者は、頂上付近の準位を追うために \(\omega_ey_e\) 以降の項を加えます。ここでは回転は無視しています（\(J=0\)）。',
 'Why does the first overtone of a molecule fall a little below twice its fundamental frequency?','分子の第 1 倍音が、基音の振動数のちょうど 2 倍より少し低くなるのはなぜですか？',
 r'Because the levels close up: \(G(2)-G(0)=2\omega_e-6\omega_ex_e\), while twice the fundamental is \(2\omega_e-4\omega_ex_e\). The difference, \(2\omega_ex_e\), is a direct measure of anharmonicity.',
 r'準位の間隔が詰まっていくからです。\(G(2)-G(0)=2\omega_e-6\omega_ex_e\) ですが、基音の 2 倍は \(2\omega_e-4\omega_ex_e\) です。その差 \(2\omega_ex_e\) が、非調和性を直接測る量になります。',
 [c('mol','Molecule','分子',0,3,1,1,[['Hydrogen','水素'],['Hydrogen chloride','塩化水素'],['Carbon monoxide','一酸化炭素'],['Iodine','ヨウ素']]),p('v',r'Vibrational level \(v\)',r'振動準位 \(v\)',0,80,1,3)]),
L('mol-rovib','3. A vibration-rotation band: P and R branches','3. 振動回転バンド：P 枝と R 枝',
 r"""A heteronuclear molecule absorbs infrared light when its vibrational quantum number goes up by one, and the same photon must change the rotation too: the selection rule is \(\Delta J=\pm1\). Lines with \(\Delta J=+1\) form the R branch above the band origin, lines with \(\Delta J=-1\) the P branch below it, and where \(\Delta J=0\) would be there is a conspicuous gap of about \(4B\).

Try: Change the molecule and the temperature, or drag the peak of the population.

The rotational constant \(B=h/8\pi^2c\mu r^2\) is a ruler: the spacing of the lines gives the bond length. Because the vibrating bond is a little longer on average in \(v=1\), \(B_1<B_0\), and the lines converge in R and spread out in P. The heights follow the populations of the starting rotational levels, a Boltzmann factor times the degeneracy \(2J+1\), so the envelope is a thermometer. In hydrogen chloride the two chlorine isotopes split every line into a doublet two wavenumbers apart.""",
 r"""異核二原子分子は、振動の量子数が 1 増えるときに赤外線を吸収します。同じ光子が回転も変えなければならず、選択則は \(\Delta J=\pm1\) です。\(\Delta J=+1\) の線はバンド原点より上で R 枝を、\(\Delta J=-1\) の線はその下で P 枝を作り、\(\Delta J=0\) にあたる所には、約 \(4B\) の目立つ隙間があります。

試す：分子と温度を変えるか、占有数のピークをドラッグしてください。

回転定数 \(B=h/8\pi^2c\mu r^2\) は物差しで、線の間隔から結合距離がわかります。振動する結合は \(v=1\) では平均して少し長いので \(B_1<B_0\) となり、線は R 枝で集まり、P 枝で広がります。線の高さは出発する回転準位の占有数、つまりボルツマン因子と縮退度 \(2J+1\) の積に従うので、包絡線は温度計になります。塩化水素では、2 つの塩素同位体のために、どの線も 2 波数ほど離れた二重線に分かれます。""",
 [('Line positions','線の位置',r"\begin{aligned}\tilde\nu_R(J)&=\nu_0+F_1(J+1)-F_0(J)\\\tilde\nu_P(J)&=\nu_0+F_1(J-1)-F_0(J)\end{aligned}"),
  ('Rotational levels','回転準位',r"\begin{aligned}F_v(J)&=B_vJ(J+1)-\bar DJ^2(J+1)^2\\B_v&=B_e-\alpha_e\bigl(v+\tfrac12\bigr)\end{aligned}"),
  ('Line strength','線の強さ',r"I\propto\{J+1,\,J\}\,e^{-hcF_0(J)/kT}")],
 r'For \(\mathrm{H^{35}Cl}\), \(B_0=10.440\) and \(B_1=10.133\ \mathrm{cm^{-1}}\) and the band origin is \(2885.3\ \mathrm{cm^{-1}}\). The first R line is at \(2885.3+2B_1=2905.6\) and the first P line at \(2885.3-2B_0=2864.4\), a gap of \(41.1\approx4B\). At 300 K the most populated level is \(J\approx\sqrt{kT/2hcB_0}-\tfrac12=2.7\), so R(2) at \(2944.2\) is the strongest line. The bond lengths are \(r_0=1.284\) Å and \(r_1=1.303\) Å, and \(\mathrm{H^{37}Cl}\) has its band origin 2.1 \(\mathrm{cm^{-1}}\) lower.',
 r'\(\mathrm{H^{35}Cl}\) では \(B_0=10.440\)、\(B_1=10.133\ \mathrm{cm^{-1}}\)、バンド原点は \(2885.3\ \mathrm{cm^{-1}}\) です。最初の R 線は \(2885.3+2B_1=2905.6\)、最初の P 線は \(2885.3-2B_0=2864.4\) にあり、隙間は \(41.1\approx4B\) です。300 K では最も占有数の多い準位は \(J\approx\sqrt{kT/2hcB_0}-\tfrac12=2.7\) なので、\(2944.2\) の R(2) が最も強い線です。結合距離は \(r_0=1.284\) Å、\(r_1=1.303\) Å で、\(\mathrm{H^{37}Cl}\) のバンド原点は 2.1 \(\mathrm{cm^{-1}}\) 低くなります。',
 r'The band origin uses only \(\omega_e\) and \(\omega_ex_e\), so the computed lines sit within about \(1\ \mathrm{cm^{-1}}\) of the measured ones. Intensities use the rigid-rotor Hönl–London factors and leave out the small dependence of the transition dipole on \(J\) (the Herman–Wallis effect). Lines are drawn as sticks; a real gas broadens each by collisions and the Doppler effect.',
 r'バンド原点には \(\omega_e\) と \(\omega_ex_e\) だけを使っているので、計算した線は実測値から約 \(1\ \mathrm{cm^{-1}}\) 以内にあります。強度には剛体回転子のヘンル＝ロンドン因子を使い、遷移双極子が \(J\) にわずかに依存すること（ハーマン＝ワリス効果）は省いています。線は棒で描いています。実際の気体では、衝突とドップラー効果で各線が広がります。',
 'Why does the infrared spectrum of hydrogen chloride have no line at its band origin?','塩化水素の赤外スペクトルで、バンド原点に線がないのはなぜですか？',
 r'A photon carries one unit of angular momentum, so a diatomic molecule with no electronic angular momentum must change \(J\) by exactly one when it absorbs. The transition with \(\Delta J=0\), which would fall at the origin, is forbidden.',
 r'光子は角運動量を 1 単位運ぶので、電子の角運動量をもたない二原子分子は、吸収するときに \(J\) をちょうど 1 だけ変えなければなりません。原点にくるはずの \(\Delta J=0\) の遷移は禁制です。',
 [c('mol','Molecule','分子',0,1,1,0,[['Hydrogen chloride','塩化水素'],['Carbon monoxide','一酸化炭素']]),p('T',r'Temperature \(T\) (K)',r'温度 \(T\)（K）',20,1500,10,300)])])
