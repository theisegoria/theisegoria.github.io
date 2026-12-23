

# Addition by hand: many-body quantum physics (exec'd by build.py). Lab 2 is 3D.
add_expansion('quantum-many-body','Many-body quantum physics: bosons, fermions, and condensates','量子多体系：ボース粒子・フェルミ粒子・凝縮',r"""Identical quantum particles cannot be told apart even in principle, and that single fact reorganizes the physics of every gas, metal, star and superfluid. Swapping two identical particles must leave every probability unchanged, so the wavefunction can only change by a sign: \(\Psi(x_2,x_1)=\pm\Psi(x_1,x_2)\). Particles with the plus sign are bosons (photons, helium-4, rubidium-87 atoms); particles with the minus sign are fermions (electrons, protons, neutrons, helium-3), and the spin-statistics theorem ties the choice to the spin: integer spin for bosons, half-integer for fermions.

For fermions the antisymmetry forbids two particles in the same state, which is Pauli's exclusion principle, and in a gas of independent particles in thermal equilibrium it makes the mean occupation of a state of energy \(\varepsilon\) equal to \(\bar n=1/(e^{(\varepsilon-\mu)/k_BT}+1)\), the Fermi–Dirac distribution. For bosons the symmetry rewards crowding, and \(\bar n=1/(e^{(\varepsilon-\mu)/k_BT}-1)\), the Bose–Einstein distribution.

Both reduce to Boltzmann's \(e^{-(\varepsilon-\mu)/k_BT}\) when every occupation is small, which happens when the thermal de Broglie wavelength \(\lambda_T=h/\sqrt{2\pi mk_BT}\) is short compared with the spacing between particles. When it is not, the two statistics part company completely.

A cold Fermi gas fills its states one by one up to the Fermi energy, which is why metals conduct and white dwarfs do not collapse. A cold Bose gas, as Einstein saw in 1925, runs out of room in its excited states and puts a macroscopic fraction of its particles into the single lowest state: a Bose–Einstein condensate, first made with rubidium atoms in 1995.

The experiments compare the three distributions at the same density and temperature, cool a trapped cloud of atoms through the condensation temperature, and show the symmetry of a two-particle wavefunction as bunching and a Pauli hole along the diagonal.""",r"""同種の量子的な粒子は原理的にも区別できません。このただ一つの事実が、あらゆる気体、金属、星、超流動体の物理をつくり変えます。2 つの同種粒子を入れ替えても確率はすべて変わってはならないので、波動関数は符号しか変われません。\(\Psi(x_2,x_1)=\pm\Psi(x_1,x_2)\) です。プラスの符号をもつ粒子がボース粒子（光子、ヘリウム 4、ルビジウム 87 原子）、マイナスの符号をもつ粒子がフェルミ粒子（電子、陽子、中性子、ヘリウム 3）で、スピンと統計の定理によって、整数スピンはボース粒子、半整数スピンはフェルミ粒子と決まっています。

フェルミ粒子では反対称性のために 2 つの粒子が同じ状態に入れません。これがパウリの排他原理で、熱平衡にある独立な粒子の気体では、エネルギー \(\varepsilon\) の状態の平均占有数はフェルミ・ディラック分布 \(\bar n=1/(e^{(\varepsilon-\mu)/k_BT}+1)\) になります。ボース粒子では対称性が密集を後押しし、ボース・アインシュタイン分布 \(\bar n=1/(e^{(\varepsilon-\mu)/k_BT}-1)\) になります。

どちらも、すべての占有数が小さいときにはボルツマンの \(e^{-(\varepsilon-\mu)/k_BT}\) に帰着します。それは熱的なド・ブロイ波長 \(\lambda_T=h/\sqrt{2\pi mk_BT}\) が粒子間の距離より短いときです。そうでなければ、2 つの統計はまったく別の道を行きます。

冷たいフェルミ気体は状態を 1 つずつフェルミエネルギーまで埋めていきます。金属が電気を通し、白色矮星がつぶれないのはこのためです。冷たいボース気体は、1925 年にアインシュタインが見抜いたように、励起状態に入りきらなくなり、粒子の巨視的な割合をただ 1 つの最低状態に入れます。これがボース・アインシュタイン凝縮で、1995 年にルビジウム原子で初めて実現しました。

ここでの実験では、同じ密度と温度で 3 つの分布を比べ、トラップに捕らえた原子の雲を凝縮温度より下まで冷やし、2 粒子の波動関数の対称性を、対角線に沿った集群とパウリの穴として見ます。""",'physics','Quantum mechanics: wavefunctions, the harmonic oscillator and spin; statistical mechanics: the Boltzmann distribution, the chemical potential and the density of states','量子力学（波動関数、調和振動子、スピン）、統計力学（ボルツマン分布、化学ポテンシャル、状態密度）','MIT OpenCourseWare · 8.333 Statistical Mechanics I: Statistical Mechanics of Particles (M. Kardar)','https://ocw.mit.edu/courses/8-333-statistical-mechanics-i-statistical-mechanics-of-particles-fall-2013/',[
L('qmb-occupation','1. Three ways to fill a level: Fermi–Dirac, Bose–Einstein and Boltzmann','1. 準位の 3 通りの埋め方：フェルミ・ディラック、ボース・アインシュタイン、ボルツマン',
 r"""Take one ideal gas of spinless particles in a box, with the three-dimensional density of states \(g(\varepsilon)\propto\sqrt\varepsilon\), and ask how it fills its states at temperature \(T\) under each statistics. The occupation \(\bar n(\varepsilon)\) depends on \(T\) and on the chemical potential \(\mu\), and \(\mu\) is not free: it is whatever makes the occupations add up to the number of particles, \(N=\int g(\varepsilon)\bar n(\varepsilon)\,d\varepsilon\).

Try: Drag the gold point along the temperature axis and compare the occupations, the energy distributions and the readout of \(\mu\) and of the energy per particle.

Energies are measured in units of the Fermi energy \(\varepsilon_F\) of the same density, the energy up to which the fermions would fill every state at \(T=0\). Fermions can never put more than one particle in a state, so at low temperature \(\bar n\) is a step that the temperature rounds over a width of a few \(k_BT\), and \(\mu\) starts at \(\varepsilon_F\) and falls slowly, as Sommerfeld's expansion \(\mu\approx\varepsilon_F(1-\pi^2(k_BT/\varepsilon_F)^2/12)\) says.

Bosons need \(\mu<0\), since otherwise the lowest state would have negative occupation, and as the gas cools \(\mu\) rises toward zero. It reaches zero at a finite temperature \(T_c\), and below it the excited states can hold only \(N(T/T_c)^{3/2}\) particles between them: the rest, a macroscopic number, occupy the single ground state. The classical Boltzmann gas has no such limit and its \(\mu\) simply follows the formula for a dilute gas, which becomes absurd at low temperature.""",
 r"""箱の中のスピンのない粒子からなる 1 つの理想気体を考えます。3 次元の状態密度は \(g(\varepsilon)\propto\sqrt\varepsilon\) です。温度 \(T\) で、それぞれの統計のもとでどのように状態が埋まるかを調べます。占有数 \(\bar n(\varepsilon)\) は \(T\) と化学ポテンシャル \(\mu\) で決まりますが、\(\mu\) は自由ではありません。占有数の合計が粒子数 \(N=\int g(\varepsilon)\bar n(\varepsilon)\,d\varepsilon\) に等しくなるように決まります。

試す：金色の点を温度の軸に沿ってドラッグし、占有数、エネルギー分布、読み取り欄の \(\mu\) と粒子あたりのエネルギーを比べてください。

エネルギーは同じ密度のフェルミエネルギー \(\varepsilon_F\) を単位に測ります。\(T=0\) でフェルミ粒子がすべての状態を埋めていくときの上限のエネルギーです。フェルミ粒子は 1 つの状態に 2 個以上入れないので、低温では \(\bar n\) は階段状で、温度がそれを \(k_BT\) の数倍の幅でなまらせます。\(\mu\) は \(\varepsilon_F\) から始まり、ゾンマーフェルト展開 \(\mu\approx\varepsilon_F(1-\pi^2(k_BT/\varepsilon_F)^2/12)\) のとおりゆっくり下がります。

ボース粒子では \(\mu<0\) でなければなりません。そうでないと最低状態の占有数が負になるからです。気体が冷えると \(\mu\) は 0 に向かって上がり、有限の温度 \(T_c\) で 0 に達します。それより下では、励起状態は全部合わせても \(N(T/T_c)^{3/2}\) 個の粒子しか収められず、残りの巨視的な数の粒子はただ 1 つの基底状態を占めます。古典的なボルツマン気体にはこのような限界がなく、\(\mu\) は希薄な気体の式に従うだけで、低温ではその式は意味を失います。""",
 [('Mean occupation','平均占有数',r"\bar n_{\pm}(\varepsilon)=\frac{1}{e^{(\varepsilon-\mu)/k_BT}\pm1}"),
  ('Number of particles','粒子数',r"N=\int_0^\infty g(\varepsilon)\,\bar n(\varepsilon)\,d\varepsilon"),
  ('Condensation temperature','凝縮温度',r"\begin{aligned}k_BT_c&=\Big(\frac{4}{3\sqrt\pi\,\zeta(3/2)}\Big)^{2/3}\varepsilon_F\\&\approx0.436\,\varepsilon_F\end{aligned}"),
  ('Condensate fraction','凝縮体の割合',r"\frac{N_0}{N}=1-\Big(\frac{T}{T_c}\Big)^{3/2}")],
 r"At \(k_BT=0.3\,\varepsilon_F\) the Fermi gas has \(\mu=0.915\,\varepsilon_F\) (Sommerfeld's two-term formula gives \(0.926\)) and an energy of \(0.787\,\varepsilon_F\) per particle, not far above the \(0.6\,\varepsilon_F\) it has at absolute zero. The Bose gas at the same density is below \(T_c=0.436\,\varepsilon_F/k_B\), so \(\mu=0\) and the condensate holds \(1-(0.3/0.436)^{3/2}=0.43\) of the particles, while its energy is only \(0.13\,\varepsilon_F\) per particle. The Boltzmann formula would give \(0.45\,\varepsilon_F\).",
 r"\(k_BT=0.3\,\varepsilon_F\) では、フェルミ気体は \(\mu=0.915\,\varepsilon_F\)（ゾンマーフェルトの 2 項の式では \(0.926\)）、粒子あたりのエネルギーは \(0.787\,\varepsilon_F\) で、絶対零度での \(0.6\,\varepsilon_F\) をあまり上回りません。同じ密度のボース気体は \(T_c=0.436\,\varepsilon_F/k_B\) より下にあるので \(\mu=0\) で、凝縮体は粒子の \(1-(0.3/0.436)^{3/2}=0.43\) を占め、エネルギーは粒子あたり \(0.13\,\varepsilon_F\) しかありません。ボルツマンの式なら \(0.45\,\varepsilon_F\) です。",
 r"The particles here have no spin; electrons, with two spin states, have twice the density of states and so a Fermi energy smaller by \(2^{2/3}\) at the same density. The condensation of an ideal gas in a box is a property of three dimensions: in two dimensions \(\int g\,\bar n\) has no finite limit as \(\mu\to0\), and an ideal uniform Bose gas does not condense at any nonzero temperature. Real condensates also interact, which changes the numbers but not the phenomenon.",
 r"ここでの粒子はスピンをもちません。2 つのスピン状態をもつ電子では状態密度が 2 倍になるので、同じ密度でのフェルミエネルギーは \(2^{2/3}\) だけ小さくなります。箱の中の理想気体の凝縮は 3 次元の性質です。2 次元では \(\mu\to0\) で \(\int g\,\bar n\) が有限の極限をもたず、一様な理想ボース気体は 0 でないどの温度でも凝縮しません。実際の凝縮体には相互作用もあり、数値は変わりますが、現象そのものは変わりません。",
 'Why must the chemical potential of an ideal Bose gas stay below the lowest energy level?','理想ボース気体の化学ポテンシャルが最低エネルギー準位より下にとどまらなければならないのはなぜですか？',
 r"The occupation \(1/(e^{(\varepsilon_0-\mu)/k_BT}-1)\) of the lowest level is positive only if \(\mu<\varepsilon_0\), and it grows without bound as \(\mu\to\varepsilon_0\). Below \(T_c\), \(\mu\) sits just below \(\varepsilon_0\) and that level holds a macroscopic number of particles.",
 r"最低準位の占有数 \(1/(e^{(\varepsilon_0-\mu)/k_BT}-1)\) は \(\mu<\varepsilon_0\) のときだけ正で、\(\mu\to\varepsilon_0\) で限りなく大きくなります。\(T_c\) より下では \(\mu\) は \(\varepsilon_0\) のすぐ下にあり、その準位が巨視的な数の粒子を収めます。",
 [p('t',r'Temperature \(k_BT/\varepsilon_F\)',r'温度 \(k_BT/\varepsilon_F\)',0.02,2,0.01,0.3)]),
L('qmb-bec-trap','2. Bose–Einstein condensation in a harmonic trap','2. 調和型トラップの中のボース・アインシュタイン凝縮',
 r"""The condensates of 1995 were clouds of a few thousand to a few million alkali atoms, held by magnetic or optical forces in an ultrahigh vacuum and cooled by laser cooling and then by evaporation, letting the most energetic atoms escape so that the rest rethermalize colder.

Try: Drag the gold handle at the edge of the cloud, or the point on the condensate curve, and press Play to watch evaporative cooling carry the cloud through \(T_c\).

The trap is harmonic, \(V=\tfrac12m\omega^2r^2\), so its single-particle levels are \(\hbar\omega(n_x+n_y+n_z+\tfrac32)\) and the number of levels below energy \(\varepsilon\) grows as \(\varepsilon^3\) rather than \(\varepsilon^{3/2}\). Summing the Bose distribution over the excited levels with \(\mu\) at the ground state gives at most \(N_{\rm th}=\zeta(3)(k_BT/\hbar\omega)^3\) atoms, so the gas condenses at \(k_BT_c=\hbar\omega(N/\zeta(3))^{1/3}\) and below it the condensate fraction is \(1-(T/T_c)^3\). For a real anisotropic trap \(\omega\) is the geometric mean of the three trap frequencies.

The two parts of the cloud look entirely different. The thermal atoms spread over a width \(\sigma=\sqrt{k_BT/m\omega^2}\) set by temperature, with density \(n=\lambda_T^{-3}g_{3/2}(e^{(\mu-V)/k_BT})\); below \(T_c\) the density at the center is pinned at \(\zeta(3/2)\lambda_T^{-3}\). The condensed atoms all share the ground-state wavefunction, of width \(a_{\rm ho}=\sqrt{\hbar/m\omega}\), independent of temperature and several times narrower than the thermal cloud at \(T_c\). An absorption image therefore shows a sharp peak rising out of a broad pedestal, the bimodal profile by which condensation was recognized.""",
 r"""1995 年の凝縮体は、数千から数百万個のアルカリ原子の雲で、超高真空中で磁気的または光学的な力で捕らえ、レーザー冷却に続いて蒸発冷却で冷やしたものでした。蒸発冷却では、最もエネルギーの高い原子を逃がし、残りが再び熱平衡になってより冷たくなります。

試す：雲の端にある金色のハンドルや、凝縮体の曲線上の点をドラッグしてください。再生すると、蒸発冷却で雲が \(T_c\) を越えていく様子が見られます。

トラップは調和型 \(V=\tfrac12m\omega^2r^2\) なので、1 粒子の準位は \(\hbar\omega(n_x+n_y+n_z+\tfrac32)\) で、エネルギー \(\varepsilon\) 以下の準位の数は \(\varepsilon^{3/2}\) ではなく \(\varepsilon^3\) のように増えます。\(\mu\) を基底状態においてボース分布を励起準位について足し合わせると、収められるのは最大でも \(N_{\rm th}=\zeta(3)(k_BT/\hbar\omega)^3\) 個です。そのため気体は \(k_BT_c=\hbar\omega(N/\zeta(3))^{1/3}\) で凝縮し、それより下では凝縮体の割合は \(1-(T/T_c)^3\) になります。実際の異方的なトラップでは、\(\omega\) は 3 つのトラップ周波数の幾何平均です。

雲の 2 つの部分はまったく違って見えます。熱的な原子は温度で決まる幅 \(\sigma=\sqrt{k_BT/m\omega^2}\) に広がり、密度は \(n=\lambda_T^{-3}g_{3/2}(e^{(\mu-V)/k_BT})\) です。\(T_c\) より下では中心の密度は \(\zeta(3/2)\lambda_T^{-3}\) に固定されます。凝縮した原子はすべて同じ基底状態の波動関数を共有し、その幅 \(a_{\rm ho}=\sqrt{\hbar/m\omega}\) は温度によらず、\(T_c\) での熱的な雲より何倍も細くなります。そのため吸収像には、幅の広い台からとがったピークが立ち上がる二山の形が現れ、これによって凝縮が確認されました。""",
 [('Condensation temperature','凝縮温度',r"k_BT_c=\hbar\omega\Big(\frac{N}{\zeta(3)}\Big)^{1/3}"),
  ('Condensate fraction','凝縮体の割合',r"\frac{N_0}{N}=1-\Big(\frac{T}{T_c}\Big)^3"),
  ('Thermal density','熱的な原子の密度',r"n_{\rm th}(\mathbf r)=\frac{1}{\lambda_T^3}\,g_{3/2}\big(e^{(\mu-V(\mathbf r))/k_BT}\big)"),
  ('Ground-state width','基底状態の幅',r"a_{\rm ho}=\sqrt{\frac{\hbar}{m\omega}}")],
 r"For \(N=10^5\) rubidium-87 atoms in a trap of mean frequency \(100\ \mathrm{Hz}\), \(\hbar\omega/k_B=4.80\ \mathrm{nK}\) and \((N/\zeta(3))^{1/3}=43.7\), so \(T_c=209.5\ \mathrm{nK}\). At \(150\ \mathrm{nK}\) the condensate holds \(1-(150/209.5)^3=0.633\) of the atoms, about 63,000, in a core of width \(a_{\rm ho}=1.08\ \mu\mathrm m\), while the thermal cloud is \(\sigma=6.0\ \mu\mathrm m\) wide.",
 r"平均周波数 \(100\ \mathrm{Hz}\) のトラップに \(N=10^5\) 個のルビジウム 87 原子があるとき、\(\hbar\omega/k_B=4.80\ \mathrm{nK}\)、\((N/\zeta(3))^{1/3}=43.7\) なので \(T_c=209.5\ \mathrm{nK}\) です。\(150\ \mathrm{nK}\) では凝縮体は原子の \(1-(150/209.5)^3=0.633\)、約 63,000 個を幅 \(a_{\rm ho}=1.08\ \mu\mathrm m\) の芯に収め、熱的な雲の幅は \(\sigma=6.0\ \mu\mathrm m\) です。",
 r"The gas here is ideal and the formula for \(T_c\) is the large-\(N\) limit. A finite number of atoms lowers \(T_c\) by about \(0.73\,N^{-1/3}\) of itself, and repulsive interactions both shift \(T_c\) slightly and spread the condensate far beyond \(a_{\rm ho}\) into a Thomas–Fermi profile. The isotropic trap stands for the geometric mean of a real trap's three frequencies.",
 r"ここでの気体は理想気体で、\(T_c\) の式は \(N\) が大きい極限です。原子の数が有限だと \(T_c\) は自身の約 \(0.73\,N^{-1/3}\) だけ下がります。また斥力の相互作用は \(T_c\) をわずかにずらし、凝縮体を \(a_{\rm ho}\) よりずっと広いトーマス・フェルミ分布に広げます。等方的なトラップは、実際のトラップの 3 つの周波数の幾何平均を表しています。",
 'Why does doubling the number of atoms raise the condensation temperature only by about 26%?','原子の数を 2 倍にしても、凝縮温度が約 26% しか上がらないのはなぜですか？',
 r"Because \(T_c\propto N^{1/3}\): the excited states can hold \(\zeta(3)(k_BT/\hbar\omega)^3\) atoms, and to hold twice as many the temperature must rise by \(2^{1/3}=1.26\).",
 r"\(T_c\propto N^{1/3}\) だからです。励起状態が収められる原子は \(\zeta(3)(k_BT/\hbar\omega)^3\) 個なので、2 倍の原子を収めるには温度が \(2^{1/3}=1.26\) 倍になる必要があります。",
 [p('lgN',r'Atom number \(\log_{10}N\)',r'原子数 \(\log_{10}N\)',3,7,0.1,5),p('T',r'Temperature \(T\) (nK)',r'温度 \(T\)（nK）',5,600,5,150),p('f',r'Trap frequency \(\bar f\) (Hz)',r'トラップ周波数 \(\bar f\)（Hz）',20,400,5,100)]),
L('qmb-exchange','3. Exchange symmetry: bunching and the Pauli hole','3. 交換対称性：集群とパウリの穴',
 r"""Put two particles in the same harmonic trap, one in a wave packet released from \(+x_0\) and one from \(-x_0\). Each packet is a coherent state: it keeps the ground-state shape and swings through the trap like a classical particle, \(q(t)=\pm x_0\cos\omega t\).

Try: Drag the release point; Play runs one period of the oscillation.

If the particles could be told apart, the two-particle wavefunction would be the product \(\psi_a(x_1)\psi_b(x_2)\). Identical particles do not allow that: with no way to say which is which, the state must be \(\Psi=(\psi_a(x_1)\psi_b(x_2)\pm\psi_b(x_1)\psi_a(x_2))/\sqrt{2(1\pm|\langle\psi_a|\psi_b\rangle|^2)}\), symmetric for bosons and antisymmetric for fermions.

On the diagonal \(x_1=x_2\) the two terms are equal, so the fermion amplitude vanishes there identically: two fermions are never found at the same place, whatever their wavefunctions. This is the Pauli hole, and it is a property of the symmetry, not of any force. For bosons the two terms add on the diagonal, and the density there can reach twice the product value: bosons bunch.

The square of the cross term, \(|\langle\psi_a|\psi_b\rangle|^2=e^{-2x_0^2}\) in trap units, measures how much the packets overlap; when it is negligible the exchange term matters only where the packets meet, and far apart identical particles behave as if distinguishable. The readout compares the mean square separation, computed in closed form from the coherent states, for the three kinds of pair. The same bunching makes photons arrive in pairs (Hanbury Brown and Twiss) and two photons leave a beam splitter together (Hong, Ou and Mandel).""",
 r"""同じ調和型トラップに 2 つの粒子を入れます。1 つは \(+x_0\) から、もう 1 つは \(-x_0\) から放した波束です。どちらの波束もコヒーレント状態で、基底状態の形を保ったまま古典的な粒子のように \(q(t)=\pm x_0\cos\omega t\) で往復します。

試す：放す位置をドラッグしてください。再生すると振動の 1 周期が動きます。

粒子が区別できるなら、2 粒子の波動関数は積 \(\psi_a(x_1)\psi_b(x_2)\) です。同種粒子ではそうはいきません。どちらがどちらかを言う方法がないので、状態は \(\Psi=(\psi_a(x_1)\psi_b(x_2)\pm\psi_b(x_1)\psi_a(x_2))/\sqrt{2(1\pm|\langle\psi_a|\psi_b\rangle|^2)}\) でなければならず、ボース粒子では対称、フェルミ粒子では反対称です。

対角線 \(x_1=x_2\) では 2 つの項が等しいので、フェルミ粒子の振幅はそこで恒等的に 0 になります。2 つのフェルミ粒子は、波動関数がどうであれ、同じ場所には決して見つかりません。これがパウリの穴で、何かの力ではなく対称性の性質です。ボース粒子では対角線上で 2 つの項が足し合わされ、密度は積の値の 2 倍に達することもあります。ボース粒子は集群するのです。

交差項の大きさ \(|\langle\psi_a|\psi_b\rangle|^2\) はトラップの単位で \(e^{-2x_0^2}\) で、波束がどれだけ重なっているかを測ります。これが無視できるとき、交換項が効くのは波束が出会うところだけで、遠く離れた同種粒子は区別できる粒子のようにふるまいます。読み取り欄では、コヒーレント状態から閉じた形で計算した平均二乗間隔を 3 種類の対で比べます。同じ集群によって、光子は対になって到着し（ハンブリー・ブラウンとトウィス）、2 つの光子はビームスプリッターから一緒に出ていきます（ホン、オウ、マンデル）。""",
 [('Two-particle wavefunction','2 粒子の波動関数',r"\begin{aligned}&\Psi_\pm(x_1,x_2)\\&\quad=\frac{\psi_a(x_1)\psi_b(x_2)\pm\psi_b(x_1)\psi_a(x_2)}{\sqrt{2\,(1\pm|\langle\psi_a|\psi_b\rangle|^2)}}\end{aligned}"),
  ('Pauli hole','パウリの穴',r"\Psi_-(x,x)=0"),
  ('Mean square separation','平均二乗間隔',r"\begin{aligned}\langle(x_1-x_2)^2\rangle_\pm={}&\langle(x_1-x_2)^2\rangle_{\rm dist}\\&{}\mp(\text{exchange term})\end{aligned}")],
 r"With \(x_0=1.2\) at \(\omega t=90^\circ\) the two packets sit on top of each other, moving in opposite directions, and their overlap is \(e^{-2.88}=0.056\). Distinguishable particles then have \(\langle(x_1-x_2)^2\rangle=1\) in trap units, bosons \(0.694\) and fermions \(1.343\). As \(x_0\to0\) the fermion pair is pushed into the two lowest levels, \(n=0\) and \(n=1\), and its mean square separation tends to \(\tfrac12+\tfrac32+2\cdot\tfrac12=3\), while bosons tend to \(1\).",
 r"\(x_0=1.2\)、\(\omega t=90^\circ\) では、2 つの波束は逆向きに動きながら重なり合い、重なりは \(e^{-2.88}=0.056\) です。このとき区別できる粒子ではトラップの単位で \(\langle(x_1-x_2)^2\rangle=1\)、ボース粒子では \(0.694\)、フェルミ粒子では \(1.343\) です。\(x_0\to0\) ではフェルミ粒子の対は最も低い 2 つの準位 \(n=0\) と \(n=1\) に押し込まれ、平均二乗間隔は \(\tfrac12+\tfrac32+2\cdot\tfrac12=3\) に近づきます。ボース粒子では \(1\) に近づきます。",
 r"The particles here are spinless, or have the same spin state. For electrons the full state, space and spin together, is antisymmetric, so a spin singlet has a symmetric spatial part and the electrons bunch in space; only parallel spins show the Pauli hole. The bunching and the hole come from symmetry alone: there is no force between the particles in this model.",
 r"ここでの粒子はスピンをもたないか、同じスピン状態にあります。電子では空間とスピンを合わせた全体の状態が反対称なので、スピン一重項の空間部分は対称で、電子は空間的に集群します。パウリの穴が現れるのはスピンが平行のときだけです。集群も穴も対称性だけから生じます。このモデルでは粒子の間に力ははたらいていません。",
 'Two fermions in different states never meet at the same point. Is that because they repel each other?','異なる状態にある 2 つのフェルミ粒子は同じ点で出会いません。互いに反発するからですか？',
 r"No. The antisymmetric wavefunction vanishes on \(x_1=x_2\) for any \(\psi_a,\psi_b\), with no interaction at all. The effect looks like a repulsion (it raises the energy of a gas and supports white dwarfs) but it is a consequence of the symmetry of \(\Psi\).",
 r"いいえ。反対称な波動関数は、どんな \(\psi_a,\psi_b\) についても、相互作用がまったくなくても \(x_1=x_2\) で 0 になります。この効果は反発のように見えます（気体のエネルギーを上げ、白色矮星を支えます）が、\(\Psi\) の対称性の帰結です。",
 [c('stat','Particles','粒子',0,2,1,2,[['Distinguishable','区別できる'],['Bosons','ボース粒子'],['Fermions','フェルミ粒子']]),p('x0',r'Release point \(x_0\)',r'放す位置 \(x_0\)',0.2,3,0.05,1.2),p('ph',r'Phase \(\omega t\) (°)',r'位相 \(\omega t\)（°）',0,360,1,90)])])
