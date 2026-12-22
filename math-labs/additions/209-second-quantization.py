# Addition by hand: second quantization, Fock space and the quantized field (exec'd by build.py). Lab 3 is 3D.
add_expansion('second-quantization','Second quantization: Fock space and the quantized field','第二量子化：フォック空間と量子化された場',
 r"""Identical particles cannot be labeled, so it makes no sense to say which electron is where; what a state can say is how many particles occupy each single-particle state. Second quantization writes every many-body state in that language, as a list of occupation numbers, and builds all of them from the vacuum with two operators per mode: a creation operator that adds one quantum and an annihilation operator that removes one.

Their algebra carries the statistics. For bosons the factors \(\sqrt{n}\) and \(\sqrt{n+1}\) make crowded modes attract more quanta; for fermions an anticommutator forbids double occupation and a sign keeps track of the order of the particles. The electromagnetic field is the most important example: each mode of a cavity is a harmonic oscillator, its quanta are photons, and even the empty cavity keeps half a quantum of energy in every mode.

These experiments build occupation-number states by hand, compare the photon statistics of number, coherent and thermal light in phase space, and add up the zero-point energies between two mirrors to find the Casimir pressure.""",
 r"""同種粒子には名札が付けられないので、どの電子がどこにあるかを問うことに意味はありません。状態が言えるのは、各 1 粒子状態に粒子がいくつ入っているかです。第二量子化は、あらゆる多体状態をこの言葉、つまり占有数の並びで書き、各モードに 2 つの演算子を用いて、すべての状態を真空から組み立てます。量子を 1 つ加える生成演算子と、1 つ取り去る消滅演算子です。

統計性はその代数が担います。ボース粒子では \(\sqrt{n}\) と \(\sqrt{n+1}\) の因子によって、混み合ったモードほど量子を引き寄せます。フェルミ粒子では反交換関係が二重占有を禁じ、符号が粒子の並び順を記録します。最も重要な例は電磁場です。共振器の各モードは調和振動子で、その量子が光子です。空の共振器でさえ、すべてのモードに量子の半分のエネルギーが残ります。

ここでの実験では、占有数状態を手で組み立て、数状態・コヒーレント状態・熱的な光の光子統計を位相空間で比べ、2 枚の鏡の間の零点エネルギーを足し合わせてカシミール圧を求めます。""",
 'physics','Quantum harmonic oscillator, Dirac notation, identical particles, Fourier modes of a field','量子調和振動子、ディラックの記法、同種粒子、場のフーリエモード',
 'David Tong · Lectures on Quantum Field Theory (University of Cambridge)','https://www.damtp.cam.ac.uk/user/tong/qft.html',[
L('sq-fock-ladder','1. Creation and annihilation on occupation-number states','1. 占有数状態への生成と消滅',
 r"""Take four single-particle states, the modes \(k=1,\dots,4\), and describe a many-particle state only by the occupations \(|n_1,n_2,n_3,n_4\rangle\). The annihilation operator \(a_k\) lowers \(n_k\) by one and multiplies by \(\sqrt{n_k}\); the creation operator \(a_k^\dagger\) raises it and multiplies by \(\sqrt{n_k+1}\).

Try: Drag the top of a stack to change an occupation, choose the mode the operators act on, and switch the statistics.

These factors are not decoration. They are what makes \(a_k^\dagger a_k\) count, \(a_k^\dagger a_k|n_k\rangle=n_k|n_k\rangle\), and what makes \([a_k,a_k^\dagger]=1\), the same algebra as the ladder operators of one harmonic oscillator. The \(\sqrt{n+1}\) is also physics: the amplitude to add a boson to a mode that already holds \(n\) grows with \(n\), so the rate grows as \(n+1\), which is stimulated emission. Fermions follow anticommutators instead, \(\{c_k,c_l^\dagger\}=\delta_{kl}\) and \(c_k^{\dagger2}=0\), so no mode holds two, and moving an operator past each occupied mode before it costs a factor \(-1\).""",
 r"""4 つの 1 粒子状態、つまりモード \(k=1,\dots,4\) を考え、多粒子状態を占有数 \(|n_1,n_2,n_3,n_4\rangle\) だけで表します。消滅演算子 \(a_k\) は \(n_k\) を 1 つ下げて \(\sqrt{n_k}\) を掛け、生成演算子 \(a_k^\dagger\) は 1 つ上げて \(\sqrt{n_k+1}\) を掛けます。

試す：積み重ねの頂上をドラッグして占有数を変え、演算子が作用するモードを選び、統計を切り替えてください。

この因子は飾りではありません。これがあるから \(a_k^\dagger a_k\) が個数を数え、\(a_k^\dagger a_k|n_k\rangle=n_k|n_k\rangle\) となり、また \([a_k,a_k^\dagger]=1\) となります。これは 1 つの調和振動子の昇降演算子と同じ代数です。\(\sqrt{n+1}\) は物理でもあります。すでに \(n\) 個を含むモードにボース粒子を加える振幅は \(n\) とともに増えるので、その割合は \(n+1\) に比例して増えます。これが誘導放出です。フェルミ粒子は代わりに反交換関係 \(\{c_k,c_l^\dagger\}=\delta_{kl}\) と \(c_k^{\dagger2}=0\) に従うので、どのモードにも 2 つは入れず、演算子を手前の占有されたモードの前に動かすごとに因子 \(-1\) がかかります。""",
 [('Bosons: annihilation and creation','ボース粒子の消滅と生成',r"\begin{aligned}a_k|\dots n_k\dots\rangle&=\sqrt{n_k}\,|\dots n_k-1\dots\rangle\\a_k^\dagger|\dots n_k\dots\rangle&=\sqrt{n_k+1}\,|\dots n_k+1\dots\rangle\end{aligned}"),
  ('Commutator','交換関係',r"[a_k,a_l^\dagger]=\delta_{kl}"),
  ('Fermions: creation','フェルミ粒子の生成',r"\begin{aligned}&c_k^\dagger|\dots n_k\dots\rangle\\&\quad=(-1)^{\sum_{i<k}n_i}(1-n_k)\,|\dots n_k+1\dots\rangle\end{aligned}"),
  ('Anticommutator','反交換関係',r"\{c_k,c_l^\dagger\}=\delta_{kl}")],
 r'For bosons in \(|2,0,1,3\rangle\) acting on mode 1: \(a_1^\dagger|2,0,1,3\rangle=\sqrt3\,|3,0,1,3\rangle\) and \(a_1|2,0,1,3\rangle=\sqrt2\,|1,0,1,3\rangle\). Then \(a_1a_1^\dagger\) gives \(3\) times the state and \(a_1^\dagger a_1\) gives \(2\) times it, so the commutator gives exactly \(1\). The total number is \(N=6\). For fermions in \(|1,0,1,1\rangle\) acting on mode 3: \(c_3^\dagger\) gives zero, because the mode is full, and \(c_3|1,0,1,1\rangle=(-1)^{1+0}|1,0,0,1\rangle=-|1,0,0,1\rangle\), one sign for the occupied mode 1 standing in front.',
 r'ボース粒子の \(|2,0,1,3\rangle\) にモード 1 で作用させると、\(a_1^\dagger|2,0,1,3\rangle=\sqrt3\,|3,0,1,3\rangle\)、\(a_1|2,0,1,3\rangle=\sqrt2\,|1,0,1,3\rangle\) です。すると \(a_1a_1^\dagger\) は状態の \(3\) 倍、\(a_1^\dagger a_1\) は \(2\) 倍を与えるので、交換子はちょうど \(1\) です。全粒子数は \(N=6\) です。フェルミ粒子の \(|1,0,1,1\rangle\) にモード 3 で作用させると、モードが埋まっているので \(c_3^\dagger\) は 0 を与え、\(c_3|1,0,1,1\rangle=(-1)^{1+0}|1,0,0,1\rangle=-|1,0,0,1\rangle\) です。手前にある占有されたモード 1 の分だけ符号が 1 つ付きます。',
 r'The sign convention for fermions depends on the order chosen for the modes; a different order changes the signs of some basis states but no physical prediction. Occupations are limited to 6 here only to keep the picture readable. The truncated bosonic matrices obey \([a,a^\dagger]=1\) on every state except the highest one kept, an artifact of cutting off an infinite space.',
 r'フェルミ粒子の符号の取り決めは、モードに選んだ順序によります。順序を変えると一部の基底状態の符号が変わりますが、物理的な予言は変わりません。ここで占有数を 6 までにしているのは、図を読みやすくするためだけです。切り詰めたボース粒子の行列は、残した最も高い状態を除くすべての状態で \([a,a^\dagger]=1\) を満たします。これは無限次元の空間を切り落としたことによる見かけのずれです。',
 'Why can no two fermions occupy the same mode?','2 つのフェルミ粒子が同じモードに入れないのはなぜですか？',
 r'Because the creation operators anticommute: \(\{c_k^\dagger,c_k^\dagger\}=0\) means \(c_k^{\dagger2}=0\), so trying to add a second fermion to the same mode gives the zero vector.',
 r'生成演算子が反交換するからです。\(\{c_k^\dagger,c_k^\dagger\}=0\) は \(c_k^{\dagger2}=0\) を意味するので、同じモードに 2 つ目のフェルミ粒子を加えようとすると零ベクトルになります。',
 [p('n1',r'Occupation \(n_1\)',r'占有数 \(n_1\)',0,6,1,2),p('n2',r'Occupation \(n_2\)',r'占有数 \(n_2\)',0,6,1,0),p('n3',r'Occupation \(n_3\)',r'占有数 \(n_3\)',0,6,1,1),p('n4',r'Occupation \(n_4\)',r'占有数 \(n_4\)',0,6,1,3),p('j',r'Mode acted on \(k\)',r'作用させるモード \(k\)',1,4,1,1),c('stat','Statistics','統計',0,1,1,0,[['Bosons','ボース粒子'],['Fermions','フェルミ粒子']])]),
L('sq-photon-statistics','2. Number states, coherent states and thermal light','2. 数状態、コヒーレント状態、熱的な光',
 r"""Quantize one mode of the electromagnetic field and it becomes a harmonic oscillator, \(H=\hbar\omega(a^\dagger a+\tfrac12)\), whose two quadratures \(x=(a+a^\dagger)/\sqrt2\) and \(p=(a-a^\dagger)/i\sqrt2\) play the roles of the electric field and its quarter-period partner. Three kinds of light with the same mean photon number \(\bar n\) then look completely different.

Try: Press Play to let the field oscillate, drag the gold point to set the coherent amplitude, and compare the distributions.

A number state \(|n\rangle\) has exactly \(n\) photons and a field whose average is zero at every instant: in phase space it is a ring, and its Wigner function dips below zero, which no classical probability can do. A coherent state \(|\alpha\rangle\), the eigenstate of \(a\) and the light of a laser far above threshold, is a minimum-uncertainty blob that circles the origin like a classical oscillating field, and its photon counts are Poissonian. Thermal light, from a lamp or a star, is a broad Gaussian centered on the origin with a geometric photon distribution, so its counts are bunched.""",
 r"""電磁場の 1 つのモードを量子化すると、調和振動子 \(H=\hbar\omega(a^\dagger a+\tfrac12)\) になります。その 2 つの直交成分 \(x=(a+a^\dagger)/\sqrt2\) と \(p=(a-a^\dagger)/i\sqrt2\) は、電場と、それと 4 分の 1 周期ずれた相棒の役を担います。すると、平均光子数 \(\bar n\) が同じ 3 種類の光が、まったく違って見えます。

試す：Play を押して場を振動させ、金色の点をドラッグしてコヒーレント状態の振幅を決め、分布を比べてください。

数状態 \(|n\rangle\) はちょうど \(n\) 個の光子をもち、場の平均はどの瞬間にも 0 です。位相空間では輪になり、そのウィグナー関数は負の値をとります。これは古典的な確率には決してできないことです。コヒーレント状態 \(|\alpha\rangle\) は \(a\) の固有状態で、しきい値よりはるかに上で動作するレーザーの光です。最小不確定性の塊が、古典的に振動する場のように原点の周りを回り、光子の計数はポアソン分布に従います。電球や恒星からの熱的な光は、原点を中心とする幅の広いガウス分布で、光子の分布は幾何分布なので、計数は集群します。""",
 [('Coherent state','コヒーレント状態',r"|\alpha\rangle=e^{-|\alpha|^2/2}\sum_n\frac{\alpha^n}{\sqrt{n!}}|n\rangle"),
  ('Coherent light','コヒーレント光',r"P_{\rm coh}(n)=e^{-\bar n}\frac{\bar n^n}{n!}"),
  ('Thermal light','熱的な光',r"P_{\rm th}(n)=\frac{\bar n^n}{(\bar n+1)^{n+1}}"),
  ('Second-order coherence','二次のコヒーレンス',r"\begin{aligned}g^{(2)}(0)&=\frac{\langle a^{\dagger2}a^2\rangle}{\langle a^\dagger a\rangle^2}\\&=1-\tfrac1n,\ 1,\ 2\end{aligned}"),
  ('Wigner function','ウィグナー関数',r"W_n(x,p)=\frac{(-1)^n}{\pi}e^{-r^2}L_n(2r^2)")],
 r'With \(\bar n=4\): the number state \(|4\rangle\) has variance \(0\), Mandel \(Q=-1\) and \(g^{(2)}(0)=1-\tfrac14=0.75\); its Wigner function at the origin is \(+1/\pi\), and \(|3\rangle\) would give \(-1/\pi\). The coherent state with \(|\alpha|=2\) has \(P(4)=e^{-4}4^4/4!=0.195\), variance \(4\), \(Q=0\) and \(g^{(2)}(0)=1\), and its mean field swings with amplitude \(\sqrt2\,|\alpha|=2.83\) in units of the vacuum spread. Thermal light has \(P(0)=1/5=0.200\), the most likely single count, \(P(4)=4^4/5^5=0.082\), variance \(\bar n+\bar n^2=20\), \(Q=4\) and \(g^{(2)}(0)=2\): photons arrive in bunches.',
 r'\(\bar n=4\) のとき、数状態 \(|4\rangle\) の分散は \(0\)、マンデルの \(Q=-1\)、\(g^{(2)}(0)=1-\tfrac14=0.75\) です。原点でのウィグナー関数は \(+1/\pi\) で、\(|3\rangle\) なら \(-1/\pi\) になります。\(|\alpha|=2\) のコヒーレント状態では \(P(4)=e^{-4}4^4/4!=0.195\)、分散は \(4\)、\(Q=0\)、\(g^{(2)}(0)=1\) で、場の平均は真空の広がりを単位として振幅 \(\sqrt2\,|\alpha|=2.83\) で振れます。熱的な光では、最も起こりやすい計数である \(P(0)=1/5=0.200\)、\(P(4)=4^4/5^5=0.082\)、分散は \(\bar n+\bar n^2=20\)、\(Q=4\)、\(g^{(2)}(0)=2\) で、光子は群れをなして到着します。',
 r'The number state shown is \(|n\rangle\) with \(n\) the nearest integer to \(\bar n\). Phase space uses the dimensionless quadratures above, in which the vacuum is a Gaussian of variance \(\tfrac12\) in each direction; the field is drawn as one quadrature, without the factor \(\sqrt{\hbar\omega/2\varepsilon_0V}\) that converts it to volts per meter.',
 r'表示する数状態は、\(\bar n\) に最も近い整数 \(n\) の \(|n\rangle\) です。位相空間には上の無次元の直交成分を使い、真空は各方向に分散 \(\tfrac12\) のガウス分布です。場は 1 つの直交成分として描いていて、ボルト毎メートルに直す因子 \(\sqrt{\hbar\omega/2\varepsilon_0V}\) は省いています。',
 'Why is the average electric field of a number state zero even though it contains photons?','数状態は光子を含んでいるのに、電場の平均が 0 なのはなぜですか？',
 r'The field operator is a sum of \(a\) and \(a^\dagger\), and each changes the photon number by one, so \(\langle n|a|n\rangle=\langle n|a^\dagger|n\rangle=0\). A state with a definite number of photons has a completely undefined phase.',
 r'場の演算子は \(a\) と \(a^\dagger\) の和で、どちらも光子数を 1 だけ変えるので、\(\langle n|a|n\rangle=\langle n|a^\dagger|n\rangle=0\) です。光子数が確定した状態では、位相はまったく定まりません。',
 [p('nbar',r'Mean photon number \(\bar n\)',r'平均光子数 \(\bar n\)',0,12,0.5,4),p('phase',r'Coherent phase \(\arg\alpha\) (°)',r'コヒーレント状態の位相 \(\arg\alpha\)（°）',0,360,5,45),c('kind','Light','光',0,2,1,1,[['Number state','数状態'],['Coherent','コヒーレント'],['Thermal','熱的']])]),
L('sq-casimir','3. The Casimir effect: modes between two plates','3. カシミール効果：2 枚の板の間のモード',
 r"""Every mode of the quantized field keeps a zero-point energy \(\tfrac12\hbar\omega\) even with no photons in it, and there are infinitely many modes, so the vacuum energy of any region is infinite. Differences can still be finite. Put two parallel, perfectly conducting plates a distance \(a\) apart. Between them the field must vanish on both plates, so the component of the wave vector across the gap is restricted to \(k_z=n\pi/a\); outside, every \(k_z\) is allowed.

Try: Drag the gold handle on the top plate to change the gap.

Count the zero-point energy of the allowed modes inside, subtract what the same volume of empty space would hold, and the divergences cancel, leaving an energy per unit area \(-\pi^2\hbar c/720a^3\). It falls as the plates approach, so they attract, with a pressure \(\pi^2\hbar c/240a^4\) that depends only on \(\hbar\), \(c\) and the gap.

The one-dimensional sum shows how the cancellation works: \(\sum n\,e^{-\varepsilon n}\) diverges as \(1/\varepsilon^2\) as the cutoff is removed, but the divergent piece is the continuum, the same for every gap, and what remains is the finite \(-\tfrac1{12}\).""",
 r"""量子化された場の各モードは、光子が 1 つもなくても零点エネルギー \(\tfrac12\hbar\omega\) をもち、モードは無限にあるので、どの領域の真空エネルギーも無限大です。それでも差は有限になり得ます。完全導体の 2 枚の平行な板を間隔 \(a\) で置きます。板の間では場が両方の板の上で 0 にならなければならないので、すき間を横切る方向の波数ベクトル成分は \(k_z=n\pi/a\) に限られます。外側ではどの \(k_z\) も許されます。

試す：上の板の金色のハンドルをドラッグして、すき間を変えてください。

内側の許されるモードの零点エネルギーを数え、同じ体積の何もない空間がもつ分を引くと、発散は打ち消し合い、単位面積あたりのエネルギー \(-\pi^2\hbar c/720a^3\) が残ります。これは板が近づくほど下がるので、板は引き合い、その圧力 \(\pi^2\hbar c/240a^4\) は \(\hbar\)、\(c\)、すき間だけで決まります。

1 次元の和を見ると、打ち消し合いの仕組みがわかります。\(\sum n\,e^{-\varepsilon n}\) は切断を外すと \(1/\varepsilon^2\) のように発散しますが、発散する部分は連続体の寄与で、どのすき間でも同じです。残るのは有限の \(-\tfrac1{12}\) です。""",
 [('Allowed modes','許されるモード',r"k_z=\frac{n\pi}{a}"),
  ('Energy per unit area','単位面積あたりのエネルギー',r"\begin{aligned}\frac{E}{A}&=\frac{\hbar}{2}\sum_{n}\int\frac{d^2k_\parallel}{(2\pi)^2}\,c\sqrt{k_\parallel^2+\Bigl(\frac{n\pi}{a}\Bigr)^2}\\&\quad{}-(\text{free space})\\&=-\frac{\pi^2\hbar c}{720\,a^3}\end{aligned}"),
  ('Pressure','圧力',r"P=-\frac{\partial(E/A)}{\partial a}=-\frac{\pi^2\hbar c}{240\,a^4}"),
  ('Sum with a cutoff','切断を入れた和',r"\sum_{n\ge1}n\,e^{-\varepsilon n}=\frac1{\varepsilon^2}-\frac1{12}+O(\varepsilon^2)")],
 r'With \(\hbar c=3.1615\times10^{-26}\) J m, the constant is \(\pi^2\hbar c/240=1.300\times10^{-27}\) J m. At \(a=1\ \mu\)m the pressure is \(1.300\times10^{-27}/10^{-24}=1.30\times10^{-3}\) Pa, and on plates 10 mm square, \(10^{-4}\) m\(^2\), the force is \(1.30\times10^{-7}\) N, about the weight of a grain of fine sand. Halve the gap and the force grows sixteenfold. At \(a=100\) nm it is \(13.0\) Pa, and near \(a=10.6\) nm it would reach one atmosphere. The energy per area at \(1\ \mu\)m is \(-\pi^2\hbar c/720a^3=-4.33\times10^{-10}\) J/m\(^2\).',
 r'\(\hbar c=3.1615\times10^{-26}\) J m とすると、定数は \(\pi^2\hbar c/240=1.300\times10^{-27}\) J m です。\(a=1\ \mu\)m では圧力は \(1.300\times10^{-27}/10^{-24}=1.30\times10^{-3}\) Pa で、10 mm 角、つまり \(10^{-4}\) m\(^2\) の板にはたらく力は \(1.30\times10^{-7}\) N で、細かい砂粒 1 つの重さほどです。すき間を半分にすると力は 16 倍になります。\(a=100\) nm では \(13.0\) Pa で、\(a=10.6\) nm 付近では 1 気圧に達します。\(1\ \mu\)m での単位面積あたりのエネルギーは \(-\pi^2\hbar c/720a^3=-4.33\times10^{-10}\) J/m\(^2\) です。',
 r'The formula is for ideal conductors at zero temperature with plates much wider than the gap. Real metals become transparent above their plasma frequency, which weakens the force by tens of percent below about \(1\ \mu\)m, and finite temperature adds to it at gaps of several micrometers. In the 3D view the gap is drawn hugely enlarged relative to the plates, and only the first few standing waves are shown.',
 r'この式は、温度 0 の理想導体で、板がすき間よりずっと広い場合のものです。実際の金属はプラズマ振動数より上では透明になるので、約 \(1\ \mu\)m より狭いすき間では力が数十パーセント弱まり、数マイクロメートルのすき間では有限温度の効果が力を強めます。3D の図では、すき間を板に比べて非常に大きく描き、はじめのいくつかの定在波だけを示しています。',
 'Why does an infinite zero-point energy give a finite force?','無限大の零点エネルギーから有限の力が出るのはなぜですか？',
 r'The force depends only on how the energy changes with the gap. The divergent part of the mode sum grows in proportion to the volume, exactly as it would in empty space, so it is canceled by the field outside the plates; only the finite remainder depends on \(a\) in a nontrivial way.',
 r'力は、すき間に応じてエネルギーがどう変わるかだけで決まります。モードの和の発散する部分は、何もない空間とまったく同じく体積に比例して増えるので、板の外側の場によって打ち消されます。\(a\) に自明でない形でよるのは有限の残りだけです。',
 [p('a',r'Gap \(a\) (\(\mu\)m)',r'すき間 \(a\)（\(\mu\)m）',0.1,2,0.01,1),p('side','Plate side (mm)','板の一辺（mm）',1,20,1,10)])])
