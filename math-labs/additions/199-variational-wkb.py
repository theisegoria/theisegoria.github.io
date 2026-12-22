# Addition by hand: approximation methods, the variational principle and WKB (exec'd by build.py). Lab 1 is 3D.
add_expansion('variational-wkb','Approximation methods: the variational principle and WKB','近似法：変分原理とWKB',
 r"""Almost no Schrödinger equation can be solved exactly, so quantum mechanics lives on approximations, and two of the oldest are still the most useful because each comes with a guarantee of its own. The variational principle says that the energy of any trial state, \(\langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle\), is at least the true ground-state energy. Guess a family of wavefunctions, minimize over its parameters, and you have an upper bound that can only improve as the family grows; this is how the ground states of helium, of molecules and of solids are computed, from Hylleraas in 1929 to the quantum chemistry of today.

The WKB method, after Wentzel, Kramers and Brillouin in 1926, works from the other end: where the potential changes slowly over a wavelength, the wave is a plane wave whose local momentum \(p(x)=\sqrt{2m(E-V)}\) follows the classical one. Quantization becomes the old Bohr–Sommerfeld rule, \(\oint p\,dx=2\pi\hbar(n+\tfrac12)\), now with its correction derived, and in a forbidden region the same reasoning gives the exponential \(e^{-\int|p|\,dx/\hbar}\) behind every tunneling rate.

These experiments explore the energy landscape of a two-parameter trial function above its floor, compare Bohr–Sommerfeld levels with exact ones in a family of wells, and time a particle tunneling back and forth through the barrier of a double well.""",
 r"""厳密に解けるシュレーディンガー方程式はほとんどないので、量子力学は近似の上に成り立っています。その中で最も古い 2 つの方法が今も最も役に立つのは、それぞれが独自の保証を備えているからです。変分原理によれば、どんな試行状態のエネルギー \(\langle\psi|H|\psi\rangle/\langle\psi|\psi\rangle\) も、真の基底エネルギー以上です。波動関数の族を推測し、そのパラメーターについて最小化すれば上界が得られ、族を大きくすればそれは良くなる一方です。1929 年のヒレラースから現代の量子化学まで、ヘリウム、分子、固体の基底状態はこうして計算されています。

1926 年のヴェンツェル、クラマース、ブリルアンにちなむ WKB 法は反対側から攻めます。ポテンシャルが 1 波長の間にゆっくりとしか変わらないところでは、波は平面波で、その局所的な運動量 \(p(x)=\sqrt{2m(E-V)}\) は古典的な運動量に従います。量子化は昔のボーア・ゾンマーフェルトの規則 \(\oint p\,dx=2\pi\hbar(n+\tfrac12)\) になり、今度はその補正まで導かれます。そして禁止された領域では、同じ推論から、あらゆるトンネル率の背後にある指数関数 \(e^{-\int|p|\,dx/\hbar}\) が得られます。

ここでの実験では、2 パラメーターの試行関数のエネルギー地形を床の上で探り、ある族の井戸でボーア・ゾンマーフェルトの準位を厳密な準位と比べ、二重井戸の障壁を行き来してトンネルする粒子の時間を測ります。""",
 'physics','The Schrödinger equation in one dimension, the harmonic oscillator, expectation values, tunneling through a barrier','一次元のシュレーディンガー方程式、調和振動子、期待値、障壁のトンネル効果',
 'B. Zwiebach · Quantum Physics III (MIT OpenCourseWare 8.06, Spring 2018)','https://ocw.mit.edu/courses/8-06-quantum-physics-iii-spring-2018/',[
L('vwkb-variational','1. The variational principle: a landscape above a floor','1. 変分原理：床の上の地形',
 r"""Expand any normalized trial state in the eigenstates of the Hamiltonian, \(\psi=\sum c_n\psi_n\). Its energy is \(\sum|c_n|^2E_n\), an average of the eigenvalues with weights that add up to one, and an average can never lie below the smallest value it averages. So \(E[\psi]\ge E_0\), with equality only for the ground state itself.

Try: Drag the gold point over the surface and look for the lowest place you can reach.

That is the whole principle, and its power is that it turns a differential equation into a minimization. Here the Hamiltonian is \(H=\tfrac12p^2+V(x)\) in units \(\hbar=m=\omega=1\), with three potentials: the anharmonic oscillator \(\tfrac12x^2+\lambda x^4\), the pure quartic well \(x^4\) and the V-shaped well \(|x|\), none of which has an elementary exact solution. The trial function \(\psi=e^{-ax^2/2-bx^4/4}\) has two knobs: \(a\) sets the width, \(b\) lets the tails fall faster than a Gaussian, as they must in a quartic well.

The figure computes \(E(a,b)\) at every point of the parameter plane and draws it as a surface over a floor at the exact \(E_0\), found independently by diagonalizing the Hamiltonian on a fine grid. Drag the gold point over the surface: wherever you go, the surface stays above the floor, touching it only in the limit of a perfect guess.

Along the edge \(b=0\), the Gaussian family, the minimum is already within one or two percent; switching on the quartic term brings it within a few parts in \(10^5\). The panel beside it shows why the energy converges so fast: the trial density can be visibly wrong while its energy is nearly right, because an error of order \(\varepsilon\) in the wavefunction makes an error of order \(\varepsilon^2\) in the energy.""",
 r"""規格化したどんな試行状態も、ハミルトニアンの固有状態で \(\psi=\sum c_n\psi_n\) と展開できます。そのエネルギーは \(\sum|c_n|^2E_n\) で、重みの和が 1 の固有値の平均です。平均は、平均される値の最小値より下にはなりえません。したがって \(E[\psi]\ge E_0\) で、等号は基底状態そのもののときだけです。

試す：金色の点を曲面の上でドラッグし、たどり着ける最も低い場所を探してください。

原理はこれだけで、その力は、微分方程式を最小化の問題に変えることにあります。ここではハミルトニアンを \(\hbar=m=\omega=1\) の単位で \(H=\tfrac12p^2+V(x)\) とし、3 つのポテンシャルを使います。非調和振動子 \(\tfrac12x^2+\lambda x^4\)、純粋な 4 次の井戸 \(x^4\)、V 字形の井戸 \(|x|\) で、どれも初等的な厳密解をもちません。試行関数 \(\psi=e^{-ax^2/2-bx^4/4}\) には 2 つのつまみがあります。\(a\) は幅を決め、\(b\) は、4 次の井戸でそうあるべきように、裾をガウス関数より速く落とします。

図は、パラメーター平面のすべての点で \(E(a,b)\) を計算し、細かい格子の上でハミルトニアンを対角化して別に求めた厳密な \(E_0\) の床の上に曲面として描いています。金色の点を曲面の上でドラッグしてください。どこへ行っても曲面は床より上にあり、完璧な推測の極限でのみ床に接します。

ガウス関数の族である縁 \(b=0\) に沿っても、最小値はすでに 1、2% 以内にあります。4 次の項を加えると、\(10^5\) 分の数以内まで近づきます。横の図は、エネルギーがこれほど速く収束する理由を示しています。波動関数の \(\varepsilon\) 程度の誤差は、エネルギーには \(\varepsilon^2\) 程度の誤差しか生まないので、試行密度が目に見えて違っていても、そのエネルギーはほぼ正しいのです。""",
 [('Upper bound','上界',r"\begin{aligned}E[\psi]&=\frac{\langle\psi|H|\psi\rangle}{\langle\psi|\psi\rangle}\\&=\sum_n|c_n|^2E_n\ \ge\ E_0\end{aligned}"),
  ('Trial function','試行関数',r"\psi_{a,b}=e^{-ax^2/2-bx^4/4}"),
  ('Energy of a Gaussian','ガウス関数のエネルギー',r"E_{\rm Gauss}(a)=\frac a4+\frac1{4a}+\frac{3\lambda}{4a^2}")],
 r"For \(V=\tfrac12x^2+x^4\) (\(\lambda=1\)) the Gaussian energy is \(a/4+1/4a+3/4a^2\). Setting its derivative to zero gives \(\tfrac14-\tfrac1{4a^2}-\tfrac3{2a^3}=0\), solved by \(a=2\) exactly, and \(E=0.5+0.125+0.1875=0.8125\). The exact ground-state energy is \(0.80377\), so the bound is \(1.1\%\) high. Letting \(b\) vary as well, the minimum moves to \(a=1.637\), \(b=0.434\) with \(E=0.80380\), within \(0.004\%\). For the pure quartic \(x^4\), the best Gaussian has \(a^3=6\) and \(E=3a/8=0.6814\), \(2.0\%\) above the exact \(0.66799\).",
 r"\(V=\tfrac12x^2+x^4\)（\(\lambda=1\)）では、ガウス関数のエネルギーは \(a/4+1/4a+3/4a^2\) です。導関数を 0 とおくと \(\tfrac14-\tfrac1{4a^2}-\tfrac3{2a^3}=0\) となり、ちょうど \(a=2\) が解で、\(E=0.5+0.125+0.1875=0.8125\) です。厳密な基底エネルギーは \(0.80377\) なので、この上界は \(1.1\%\) 高くなっています。\(b\) も動かすと、最小は \(a=1.637\)、\(b=0.434\) に移り、\(E=0.80380\) で、\(0.004\%\) 以内です。純粋な 4 次の井戸 \(x^4\) では、最良のガウス関数は \(a^3=6\)、\(E=3a/8=0.6814\) で、厳密な \(0.66799\) より \(2.0\%\) 上です。",
 r"The exact energies come from a three-point finite-difference Hamiltonian on 1600 grid points, whose error (a few parts in a million) is far below anything the trial function resolves. The surface is computed by numerical quadrature at each grid point of the \((a,b)\) plane, and its height is clipped at \(1.6E_0\) so that the bowl around the minimum can be seen. The variational principle bounds only the lowest state of each symmetry; excited levels need trial functions orthogonal to those below.",
 r"厳密なエネルギーは、1600 個の格子点の上の 3 点差分のハミルトニアンから求めていて、その誤差（100 万分の数）は試行関数が区別できるどんな差よりもずっと小さくなっています。曲面は \((a,b)\) 平面の各格子点で数値積分により計算し、最小値のまわりのくぼみが見えるように、高さを \(1.6E_0\) で切っています。変分原理が上界を与えるのは各対称性の最低の状態だけで、励起準位には、下の状態と直交する試行関数が必要です。",
 'Why is the variational energy more accurate than the variational wavefunction?','変分エネルギーが変分波動関数より正確なのはなぜですか？',
 r"The energy is stationary at the true eigenstate: writing \(\psi=\psi_0+\varepsilon\chi\), the first-order change in \(E\) vanishes, so an error \(\varepsilon\) in the wavefunction shifts the energy only by order \(\varepsilon^2\).",
 r"エネルギーは真の固有状態で停留します。\(\psi=\psi_0+\varepsilon\chi\) と書くと \(E\) の 1 次の変化は 0 になるので、波動関数の誤差 \(\varepsilon\) は、エネルギーを \(\varepsilon^2\) の程度しかずらしません。",
 [c('mode','Potential','ポテンシャル',0,2,1,0,[['anharmonic','非調和'],['pure quartic','純粋な 4 次'],['V-shaped','V 字形']]),p('lam',r'Anharmonicity \(\lambda\)',r'非調和性 \(\lambda\)',0,2,0.05,1),p('a',r'Width parameter \(a\)',r'幅のパラメーター \(a\)',0.3,4,0.01,1),p('b',r'Quartic parameter \(b\)',r'4 次のパラメーター \(b\)',0,2,0.01,1)]),
L('vwkb-quantization','2. WKB quantization: Bohr–Sommerfeld levels against exact ones','2. WKB の量子化：ボーア・ゾンマーフェルトの準位と厳密な準位',
 r"""Write the wavefunction as \(\psi=e^{iS(x)/\hbar}\) and expand in powers of \(\hbar\). At leading order \(S'=\pm p(x)\) with \(p=\sqrt{2m(E-V)}\), the classical momentum, and at the next the amplitude goes as \(1/\sqrt{p}\), which is just the classical statement that a particle is found where it moves slowly.

Try: In the right panel, compare the WKB wave with the exact eigenfunction, first between the turning points and then close to them.

Between the turning points the solution oscillates like \(\cos\bigl(\int p\,dx/\hbar+\text{phase}\bigr)\); outside it decays. The approximation fails at the turning points themselves, where \(p=0\) and the local wavelength is infinite, and the cure is to solve the equation exactly there, where any smooth potential is a straight line and the solution an Airy function. Matching the Airy function onto the WKB waves on either side fixes the phase: each smooth turning point costs a phase of \(\pi/4\).

Requiring the waves from the two ends to agree in the middle gives \(\oint p\,dx=2\pi\hbar(n+\tfrac12)\): an orbit is allowed when the area it encloses in phase space is a half-odd multiple of Planck's constant. The figure applies this to the family \(V=|x|^\nu\), for which the area is a Beta function and the WKB energies have the closed form below, and compares them with the exact eigenvalues. For \(\nu=2\) the rule is exact at every level.

For other wells it is worst for the ground state, where the wavefunction is barely a wave, and improves like \(1/n^2\), so by \(n=9\) the error is a few parts in ten thousand. The right panel shows the WKB wave itself against the exact eigenfunction: they agree closely between the turning points and part company only near them.""",
 r"""波動関数を \(\psi=e^{iS(x)/\hbar}\) と書き、\(\hbar\) のべきで展開します。最低次では \(S'=\pm p(x)\) で、\(p=\sqrt{2m(E-V)}\) は古典的な運動量です。次の次数では振幅が \(1/\sqrt{p}\) のようにふるまいます。これは、粒子はゆっくり動くところで見つかりやすいという古典的な事実そのものです。

試す：右の図で WKB 波と厳密な固有関数を、まず折り返し点の間で、次に折り返し点の近くで比べてください。

折り返し点の間では解は \(\cos\bigl(\int p\,dx/\hbar+\text{位相}\bigr)\) のように振動し、その外側では減衰します。近似は折り返し点そのものでは破綻します。そこでは \(p=0\) で、局所的な波長が無限大になるからです。治療法は、そこで方程式を厳密に解くことです。なめらかなポテンシャルはそこでは直線とみなせ、解はエアリー関数になります。エアリー関数を両側の WKB 波につなぐと位相が決まり、なめらかな折り返し点のそれぞれが \(\pi/2\) の半分、つまり \(\pi/4\) を差し引きます。

両端からの波が中央で一致することを要求すると、\(\oint p\,dx=2\pi\hbar(n+\tfrac12)\) が得られます。位相空間で囲む面積がプランク定数の半奇数倍のとき、その軌道が許されるのです。図はこれを \(V=|x|^\nu\) の族に適用しています。この族では面積がベータ関数で表され、WKB のエネルギーは下の閉じた形になります。それを厳密な固有値と比べています。\(\nu=2\) では、規則はすべての準位で厳密です。

ほかの井戸では、波動関数がほとんど波になっていない基底状態で最も悪く、\(1/n^2\) のように良くなっていくので、\(n=9\) では誤差は 1 万分の数になります。右の図は、WKB 波そのものを厳密な固有関数と比べています。両者は折り返し点の間でよく一致し、その近くでだけ離れます。""",
 [('Bohr–Sommerfeld rule','ボーア・ゾンマーフェルトの規則',r"\oint p\,dx=2\pi\hbar\Bigl(n+\tfrac12\Bigr)"),
  ('WKB wave','WKB 波',r"\psi_{\rm WKB}=\frac{C}{\sqrt{p(x)}}\cos\Bigl(\frac1\hbar\int_{-x_t}^{x}p\,dx'-\frac\pi4\Bigr)"),
  ('WKB energies','WKB のエネルギー',r"\begin{aligned}E_n^{\rm WKB}&=\Bigl[\frac{\pi(n+\frac12)}{2\sqrt2\,I_\nu}\Bigr]^{2\nu/(\nu+2)}\\I_\nu&=\int_0^1\!\sqrt{1-u^\nu}\,du=\frac{B(\frac1\nu,\frac32)}{\nu}\end{aligned}")],
 r"For \(\nu=2\), \(I_2=\pi/4\) and the formula gives \(E_n=\sqrt2\,(n+\tfrac12)\), exactly the levels of \(H=\tfrac12p^2+x^2\), whose frequency is \(\sqrt2\). For the quartic well \(\nu=4\), \(I_4=0.87402\) and \(E_n^{\rm WKB}=\bigl[\pi(n+\tfrac12)/(2\sqrt2\times0.87402)\bigr]^{4/3}\): \(0.5463\), \(2.3636\), \(4.6705\) for \(n=0,1,2\), against the exact \(0.6680\), \(2.3936\), \(4.6967\). The errors are \(-18\%\), \(-1.3\%\), \(-0.56\%\), and by \(n=9\) only \(-0.034\%\). For the V-shaped well \(\nu=1\) the ground state comes out \(9.5\%\) too high.",
 r"\(\nu=2\) では \(I_2=\pi/4\) で、公式は \(E_n=\sqrt2\,(n+\tfrac12)\) を与えます。これは振動数が \(\sqrt2\) の \(H=\tfrac12p^2+x^2\) の準位そのものです。4 次の井戸 \(\nu=4\) では \(I_4=0.87402\) で、\(E_n^{\rm WKB}=\bigl[\pi(n+\tfrac12)/(2\sqrt2\times0.87402)\bigr]^{4/3}\) は \(n=0,1,2\) で \(0.5463\)、\(2.3636\)、\(4.6705\) となり、厳密な値は \(0.6680\)、\(2.3936\)、\(4.6967\) です。誤差は \(-18\%\)、\(-1.3\%\)、\(-0.56\%\) で、\(n=9\) では \(-0.034\%\) にすぎません。V 字形の井戸 \(\nu=1\) では、基底状態は \(9.5\%\) 高く出ます。",
 r"The quarter-cycle phase at each turning point assumes the potential is smooth there on the scale of a wavelength; at \(x=0\) the well \(|x|^\nu\) with \(\nu<2\) has a kink, but no turning point lies there, so the rule still applies. The WKB wave is normalized with the classical half-period, \(C=2/\sqrt{T_{\rm cl}}\), and drawn only between the turning points. Exact levels come from a finite-difference Hamiltonian on 2400 grid points.",
 r"各折り返し点での 4 分の 1 周期の位相は、そこでポテンシャルが波長の尺度でなめらかであることを仮定しています。\(\nu<2\) の井戸 \(|x|^\nu\) は \(x=0\) に折れ目をもちますが、そこには折り返し点がないので、規則はそのまま使えます。WKB 波は古典的な半周期で規格化し（\(C=2/\sqrt{T_{\rm cl}}\)）、折り返し点の間だけに描いています。厳密な準位は、2400 個の格子点の上の差分ハミルトニアンから求めています。",
 'Why is the WKB energy least accurate for the ground state?','WKB のエネルギーが基底状態で最も不正確なのはなぜですか？',
 r"WKB assumes the potential changes little over a wavelength. The ground state fits only half a wavelength into the well, so the whole wavefunction lies in the turning-point regions where the approximation breaks down; higher states have many wavelengths and the corrections fall like \(1/n^2\).",
 r"WKB は、1 波長の間にポテンシャルがあまり変わらないことを仮定しています。基底状態は井戸に半波長しか入らないので、波動関数全体が近似の破綻する折り返し点の領域にあります。高い状態には多くの波長が入り、補正は \(1/n^2\) のように小さくなります。",
 [p('nu',r'Exponent \(\nu\) of \(|x|^\nu\)',r'\(|x|^\nu\) の指数 \(\nu\)',1,8,0.5,4),p('n',r'Level \(n\)',r'準位 \(n\)',0,9,1,2)]),
L('vwkb-double-well','3. Tunneling in a double well','3. 二重井戸のトンネル効果',
 r"""Put two identical wells side by side, separated by a barrier higher than the ground-state energy. Classically a particle in the left well stays there forever.

Try: Press Play to watch the density drain through the barrier; the carpet beside it shows a whole period at once.

Quantum mechanically the stationary states must respect the mirror symmetry, so they come in pairs: an even combination of the two single-well ground states and an odd one. Where the wavefunction has to vanish in the middle, the odd state pays a little more kinetic energy, and the pair is split by \(\Delta E\).

A particle placed in the left well is the sum of the two, and since they evolve with slightly different phases, \(e^{-iE_0t/\hbar}\) and \(e^{-iE_1t/\hbar}\), the sum turns into their difference, the particle in the right well, after a time \(\pi\hbar/\Delta E\), and comes back after \(2\pi\hbar/\Delta E\).

The WKB treatment of the barrier gives the size of the splitting: the wave decays through the forbidden region as \(e^{-\int|p|\,dx/\hbar}\), and matching across it gives \(\Delta E\approx(\hbar\omega/\pi)e^{-S}\) with \(S=\int|p|\,dx/\hbar\) between the inner turning points. Because \(S\) grows with the barrier, the splitting shrinks exponentially: raise the barrier from 0.85 to 2.2 (in units of \(\hbar\omega\)) and the tunneling time grows by a factor of about 700.

The same mathematics describes the inversion of the ammonia molecule, whose nitrogen atom tunnels through the plane of the three hydrogens, and the energy splittings of coupled quantum dots and Josephson qubits.""",
 r"""同じ井戸を 2 つ並べ、基底エネルギーより高い障壁で隔てます。古典的には、左の井戸の粒子は永遠にそこにとどまります。

試す：再生を押すと、密度が障壁を通って流れ出す様子が見られます。横の図は、1 周期全体を一度に示しています。

量子力学では、定常状態は鏡映対称性を満たさなければならないので、対になって現れます。2 つの井戸それぞれの基底状態の偶の組み合わせと、奇の組み合わせです。波動関数が中央で 0 にならなければならない奇の状態は、運動エネルギーを少し多く払い、この対は \(\Delta E\) だけ分裂します。

左の井戸に置いた粒子は両者の和で、両者はわずかに異なる位相 \(e^{-iE_0t/\hbar}\) と \(e^{-iE_1t/\hbar}\) で時間発展するので、和は時間 \(\pi\hbar/\Delta E\) の後に差、つまり右の井戸にある粒子に変わり、\(2\pi\hbar/\Delta E\) の後に戻ってきます。

障壁を WKB で扱うと分裂の大きさがわかります。波は禁止された領域を通って \(e^{-\int|p|\,dx/\hbar}\) のように減衰し、それをまたいでつなぐと、内側の折り返し点の間で \(S=\int|p|\,dx/\hbar\) として \(\Delta E\approx(\hbar\omega/\pi)e^{-S}\) となります。\(S\) は障壁とともに大きくなるので、分裂は指数関数的に小さくなります。障壁を（\(\hbar\omega\) の単位で）0.85 から 2.2 に上げると、トンネルの時間はおよそ 700 倍になります。

同じ数学が、窒素原子が 3 つの水素の平面をトンネルして通り抜けるアンモニア分子の反転や、結合した量子ドットやジョセフソン量子ビットのエネルギー分裂を記述します。""",
 [('Double well','二重井戸',r"V(x)=\frac{(x^2-a^2)^2}{8a^2}"),
  ('Particle in one well','一方の井戸にある粒子',r"\begin{aligned}&\psi(x,t)\\&\quad=\frac{1}{\sqrt2}\Bigl(\psi_0e^{-iE_0t/\hbar}+\psi_1e^{-iE_1t/\hbar}\Bigr)\end{aligned}"),
  ('Density','確率密度',r"\begin{aligned}|\psi|^2=\tfrac12\bigl(&\psi_0^2+\psi_1^2\\&{}+2\psi_0\psi_1\cos\tfrac{\Delta E\,t}{\hbar}\bigr)\end{aligned}"),
  ('Splitting of the pair','対の分裂',r"\Delta E\approx\frac{\hbar\omega}{\pi}\,e^{-\int|p|\,dx/\hbar}")],
 r"With \(a=3\) the barrier is \(V_0=9/8=1.125\). The two lowest levels are \(E_0=0.46038\) and \(E_1=0.47393\), so \(\Delta E=0.013546\), and the particle crosses in \(\pi/\Delta E=232\) and returns after \(464\) units of \(1/\omega\), about 74 oscillations inside one well. Between the turning points at the mean energy the barrier action is \(S=3.134\), and the WKB estimate \(e^{-3.134}/\pi=0.013865\) is \(2.4\%\) above the exact splitting.",
 r"\(a=3\) のとき、障壁は \(V_0=9/8=1.125\) です。最も低い 2 つの準位は \(E_0=0.46038\)、\(E_1=0.47393\) なので \(\Delta E=0.013546\) で、粒子は \(\pi/\Delta E=232\) で渡り、\(1/\omega\) を単位として \(464\) の後に戻ります。これは一方の井戸の中での約 74 回の振動にあたります。平均エネルギーでの折り返し点の間の障壁の作用は \(S=3.134\) で、WKB の見積もり \(e^{-3.134}/\pi=0.013865\) は厳密な分裂より \(2.4\%\) 大きくなっています。",
 r"Units are \(\hbar=m=\omega=1\), with \(\omega\) the small-oscillation frequency at the bottom of each well. The WKB formula shown is the textbook one (Landau and Lifshitz, Quantum Mechanics, section 50), evaluated at the mean of the two levels; over this range it agrees with the exact splitting to within about ten percent, and more careful matching at the bottom of the wells changes its prefactor slightly. The density is drawn above the line \(E_0\) for clarity; it is not an energy.",
 r"単位は \(\hbar=m=\omega=1\) で、\(\omega\) は各井戸の底での微小振動の角振動数です。示している WKB の公式は教科書的なもの（ランダウ・リフシッツ『量子力学』第 50 節）で、2 つの準位の平均で評価しています。この範囲では厳密な分裂と約 10% 以内で一致し、井戸の底でより注意深くつなぐと、前因子がわずかに変わります。密度は見やすさのために線 \(E_0\) の上に描いていて、エネルギーではありません。",
 'Why does the odd state of a double well lie slightly above the even one?','二重井戸の奇の状態が偶の状態より少し上にあるのはなぜですか？',
 r"The odd state must change sign and so pass through zero inside the barrier, which bends the wavefunction more and costs kinetic energy; the even state can stay positive. The difference is set by how much the wavefunction overlaps the barrier, which is exponentially small.",
 r"奇の状態は符号を変えなければならず、障壁の中で 0 を通ります。そのため波動関数がより大きく曲がり、運動エネルギーがかかります。偶の状態は正のままでいられます。差は波動関数が障壁にどれだけかかるかで決まり、それは指数関数的に小さくなります。",
 [p('a',r'Well separation \(a\)',r'井戸の間隔 \(a\)',2.6,4.2,0.05,3)])])
