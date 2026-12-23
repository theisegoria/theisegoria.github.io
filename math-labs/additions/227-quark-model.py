# Addition by hand: the quark model (exec'd by build.py). Lab 1 is 3D.
add_expansion('quark-model','The quark model: isospin, SU(3) and the eightfold way','クォーク模型：アイソスピン、SU(3)、八道説',r"""Hundreds of hadrons are built from a handful of quarks, and the rules for building them are the rules for multiplying representations of a symmetry group. Heisenberg noticed in 1932 that the proton and the neutron behave almost identically under the strong force and treated them as two states of one nucleon, related by a rotation in an abstract space, later called isospin.

Gell-Mann and Ne’eman widened the symmetry to SU(3) by adding strangeness, and the eightfold way followed: hadrons come in multiplets of 1, 8 and 10 because those are the pieces into which products of quark triplets split.

The symmetry is not only a way of filing particles. It fixes ratios of reaction rates before any dynamics is known, and the discrete symmetries that go with it, charge conjugation C and parity P, turn out to be broken by the weak force, CP included, in a way first seen in the decays of neutral kaons.

These experiments multiply quark triplets and count the states at each weight, use isospin to predict the pion-nucleon cross sections at the Δ(1232) resonance, and follow a beam of neutral kaons as it oscillates between particle and antiparticle and reveals CP violation.""",r"""数百種類のハドロンは数種類のクォークから作られ、その作り方の規則は、ある対称性の群の表現を掛け合わせる規則そのものです。1932 年、ハイゼンベルクは陽子と中性子が強い力に対してほとんど同じようにふるまうことに気づき、両者を一つの核子の二つの状態とみなしました。二つは、のちにアイソスピンと呼ばれる抽象的な空間での回転で結ばれます。

ゲルマンとネーマンはストレンジネスを加えて対称性を SU(3) に広げ、そこから八道説が生まれました。ハドロンが 1、8、10 個の多重項をなすのは、クォークの三重項の積がその大きさの部分に分かれるからです。

この対称性は粒子を整理するだけのものではありません。動力学が分かる前に反応率の比を決めます。また、それに伴う離散的な対称性、荷電共役 C とパリティ P は弱い力によって破れていて、CP も破れていることが、中性 K 中間子の崩壊で初めて見つかりました。

ここでの実験では、クォークの三重項を掛け合わせて各ウェイトの状態を数え、アイソスピンを使って Δ(1232) 共鳴でのパイ中間子と核子の散乱断面積を予言し、粒子と反粒子の間を振動しながら CP の破れを示す中性 K 中間子のビームを追いかけます。""",'physics',r'Lie groups and their representations, quantum mechanics of angular momentum, the particle content of the Standard Model',r'リー群とその表現、角運動量の量子力学、標準模型の粒子の構成','C. Amsler, T. DeGrand and B. Krusche (Particle Data Group) · Quark model, in Review of Particle Physics (2024)','https://pdg.lbl.gov/2024/reviews/rpp2024-rev-quark-model.pdf',[
L('qm-multiplets','1. Combining quark triplets into multiplets','1. クォークの三重項を組み合わせて多重項を作る',
 r"""Each light quark carries two additive labels, the third component of isospin \(I_3\) and the hypercharge \(Y\), so it sits at a point of a plane: \(u\) at \((\tfrac12,\tfrac13)\), \(d\) at \((-\tfrac12,\tfrac13)\) and \(s\) at \((0,-\tfrac23)\), the corners of a triangle called the weight diagram of the triplet \(\mathbf 3\). Antiquarks sit at the opposite points and form the \(\bar{\mathbf 3}\).

Try: Drag the gold ring to a weight to list its quark contents.

A state of several quarks has the sum of their weights, so multiplying triplets means adding every choice of corner: three quarks give \(3^3=27\) ordered states spread over ten weights, six of them on the central point \(uds\). The 27 states are not one multiplet. SU(3) acts on them, and they split into pieces that it cannot mix, the irreducible representations.

A representation is labeled by its highest weight \(p\,\omega_1+q\,\omega_2\), where \(\omega_1\) is the weight of \(u\) and \(\omega_2\) that of \(\bar s\), and its dimension is \(\tfrac12(p+1)(q+1)(p+q+2)\). The splitting can be read off by peeling: take the highest weight that is left, remove the whole multiplet it heads, and repeat.

For three quarks this gives \(\mathbf{10}\oplus\mathbf 8\oplus\mathbf 8\oplus\mathbf 1\): the decuplet of the \(\Delta\) and \(\Omega^-\), two octets, one of which holds the proton and neutron once spin is included, and a singlet. In the scene the states at each weight are stacked and colored by the multiplet they belong to.""",
 r"""軽いクォークはそれぞれ、加法的な二つのラベル、アイソスピンの第 3 成分 \(I_3\) とハイパーチャージ \(Y\) をもつので、平面上の点に置けます。\(u\) は \((\tfrac12,\tfrac13)\)、\(d\) は \((-\tfrac12,\tfrac13)\)、\(s\) は \((0,-\tfrac23)\) にあり、三重項 \(\mathbf 3\) のウェイト図と呼ばれる三角形の頂点をなします。反クォークは反対側の点にあり、\(\bar{\mathbf 3}\) をなします。

試す：金色の輪をウェイトまでドラッグすると、そのクォークの中身が表示されます。

複数のクォークからなる状態のウェイトは各クォークのウェイトの和なので、三重項を掛け合わせることは、頂点の選び方をすべて足し合わせることです。クォーク三つでは \(3^3=27\) 個の順序のついた状態が 10 個のウェイトに分布し、そのうち 6 個は中心の点 \(uds\) にあります。この 27 個の状態は一つの多重項ではありません。SU(3) はそれらに作用し、状態は SU(3) が混ぜることのできない部分、既約表現に分かれます。

表現は最高ウェイト \(p\,\omega_1+q\,\omega_2\) でラベルづけされます。ここで \(\omega_1\) は \(u\) のウェイト、\(\omega_2\) は \(\bar s\) のウェイトで、次元は \(\tfrac12(p+1)(q+1)(p+q+2)\) です。分解は皮をむくようにして読み取れます。残っている最高ウェイトを取り、それを先頭とする多重項をまるごと取り除き、これを繰り返します。

クォーク三つでは \(\mathbf{10}\oplus\mathbf 8\oplus\mathbf 8\oplus\mathbf 1\) になります。\(\Delta\) と \(\Omega^-\) の十重項、二つの八重項（スピンを含めると、そのうち一つに陽子と中性子が入ります）、そして一重項です。シーンでは、各ウェイトの状態を積み重ね、属する多重項で色分けしています。""",
 [('Charge','電荷',r"Q=I_3+\tfrac12Y"),
  ('Size of a multiplet','多重項の大きさ',r"\dim(p,q)=\tfrac12(p+1)(q+1)(p+q+2)"),
  ('Quark and antiquark','クォークと反クォーク',r"\mathbf 3\otimes\bar{\mathbf 3}=\mathbf 8\oplus\mathbf 1"),
  ('Two quarks','二つのクォーク',r"\mathbf 3\otimes\mathbf 3=\mathbf 6\oplus\bar{\mathbf 3}"),
  ('Three quarks','三つのクォーク',r"\mathbf 3\otimes\mathbf 3\otimes\mathbf 3=\mathbf{10}\oplus\mathbf 8\oplus\mathbf 8\oplus\mathbf 1")],
 r'The highest weight of three quarks is \(uuu\), at \(I_3=\tfrac32\), \(Y=1\), so \(p=3\), \(q=0\) and the multiplet it heads has \(\tfrac12\cdot4\cdot1\cdot5=10\) states. Removing them leaves 17, whose highest weight is \(uud\) at \((\tfrac12,1)\): \(p=1\), \(q=1\), dimension \(\tfrac12\cdot2\cdot2\cdot4=8\). Removing that leaves 9, again headed by \(uud\), a second octet, and the last state is the singlet at the center. Check at the center: the six orderings of \(uds\) are shared as \(1+2+2+1\) among the decuplet, the two octets and the singlet.',
 r'クォーク三つの最高ウェイトは \(uuu\) で、\(I_3=\tfrac32\)、\(Y=1\) にあります。したがって \(p=3\)、\(q=0\) で、これを先頭とする多重項は \(\tfrac12\cdot4\cdot1\cdot5=10\) 個の状態をもちます。それを取り除くと 17 個が残り、その最高ウェイトは \((\tfrac12,1)\) の \(uud\) です。\(p=1\)、\(q=1\) で、次元は \(\tfrac12\cdot2\cdot2\cdot4=8\) です。それを取り除くと 9 個が残り、再び \(uud\) を先頭とする二つ目の八重項があり、最後の状態は中心の一重項です。中心で確かめると、\(uds\) の 6 通りの並べ方が、十重項、二つの八重項、一重項に \(1+2+2+1\) と分けられています。',
 r'The stacks count states, not particles: the two octets of three quarks are mixed under exchange of quarks, and the physical baryon octet is a combination of them with the spin wavefunction. The flavor symmetry is only approximate, because the strange quark is heavier than the up and down quarks by about 90 MeV. Each multiplet is drawn as an outline in the plane of \(I_3\) and \(Y\), with the \(Y\) axis scaled by \(\sqrt3/2\) so that the triangles are equilateral.',
 r'積み重ねは状態の数を数えたもので、粒子の数ではありません。クォーク三つの二つの八重項は、クォークの入れ替えについて混合対称で、実際のバリオン八重項は、それらとスピンの波動関数との組み合わせです。ストレンジクォークはアップクォークやダウンクォークより約 90 MeV 重いので、フレーバー対称性は近似的なものにすぎません。各多重項は \(I_3\) と \(Y\) の平面上の輪郭として描き、三角形が正三角形になるように \(Y\) 軸を \(\sqrt3/2\) 倍しています。',
 r'Into which multiplets does a quark and an antiquark, \(\mathbf 3\otimes\bar{\mathbf 3}\), split?',r'クォークと反クォーク \(\mathbf 3\otimes\bar{\mathbf 3}\) は、どの多重項に分かれますか？',
 r'Into an octet and a singlet, \(\mathbf 8\oplus\mathbf 1\): the nine states have highest weight \(u\bar s\), which heads an octet, and the one state left at the center is a singlet.',
 r'八重項と一重項 \(\mathbf 8\oplus\mathbf 1\) に分かれます。9 個の状態の最高ウェイトは \(u\bar s\) で、これが八重項の先頭になり、中心に残る 1 個の状態が一重項です。',
 [c('prod','Product','積',0,3,1,2,[[r'\(\mathbf 3\otimes\bar{\mathbf 3}\)',r'\(\mathbf 3\otimes\bar{\mathbf 3}\)'],[r'\(\mathbf 3\otimes\mathbf 3\)',r'\(\mathbf 3\otimes\mathbf 3\)'],[r'\(\mathbf 3\otimes\mathbf 3\otimes\mathbf 3\)',r'\(\mathbf 3\otimes\mathbf 3\otimes\mathbf 3\)'],[r'\(\mathbf 3\otimes\mathbf 3\otimes\bar{\mathbf 3}\)',r'\(\mathbf 3\otimes\mathbf 3\otimes\bar{\mathbf 3}\)']]),p('a',r'Selected weight \(2I_3\)',r'選んだウェイト \(2I_3\)',-3,3,1,0),p('b',r'Selected weight \(3Y\)',r'選んだウェイト \(3Y\)',-6,6,1,0)]),
L('qm-isospin-delta','2. Isospin at work: pion-nucleon scattering and the Δ(1232)','2. アイソスピンのはたらき：パイ中間子と核子の散乱と Δ(1232)',
 r"""The pions form an isospin triplet and the nucleons a doublet, so a pion and a nucleon together carry total isospin \(\tfrac32\) or \(\tfrac12\). The strong force conserves isospin, so it scatters each of these two combinations with its own amplitude, \(f_{3/2}\) or \(f_{1/2}\), and cannot turn one into the other.

Try: Drag the gold point across the energy axis, and give the \(I=\tfrac12\) wave a phase shift to see how much the ratios depend on it.

Every charge channel is a fixed mixture of the two, with Clebsch-Gordan coefficients from the rules for adding angular momentum. \(\pi^+p\) has \(I_3=\tfrac32\) and is pure \(I=\tfrac32\). \(\pi^-p\) has \(I_3=-\tfrac12\) and is \(\sqrt{1/3}\) of \(I=\tfrac32\) and \(-\sqrt{2/3}\) of \(I=\tfrac12\); it can come out as \(\pi^-p\) again or as \(\pi^0n\).

Near a pion energy of 190 MeV in the laboratory the \(I=\tfrac32\) amplitude passes through a resonance, the \(\Delta(1232)\) with spin \(\tfrac32\), a p-wave state whose width grows as the cube of the pion momentum. At its peak the amplitude reaches the unitarity limit, \(f=i\), and the cross section is \(8\pi/k^2\). If the \(I=\tfrac12\) amplitude is small there, isospin alone predicts the three cross sections in the ratio \(9:1:2\) and the total \(\pi^+p\) cross section three times the total \(\pi^-p\) one, a ratio Fermi’s group measured in 1952 before anyone knew what the resonance was.""",
 r"""パイ中間子はアイソスピンの三重項、核子は二重項をなすので、パイ中間子と核子を合わせた全アイソスピンは \(\tfrac32\) か \(\tfrac12\) です。強い力はアイソスピンを保存するので、二つの組み合わせをそれぞれ固有の振幅 \(f_{3/2}\)、\(f_{1/2}\) で散乱させ、一方を他方に変えることはできません。

試す：金色の点をエネルギーの軸に沿ってドラッグし、\(I=\tfrac12\) の波に位相のずれを与えて、比がそれにどれだけよるかを見てください。

電荷の各チャンネルは二つの決まった混合で、その係数は角運動量の合成の規則によるクレブシュ・ゴルダン係数です。\(\pi^+p\) は \(I_3=\tfrac32\) なので純粋に \(I=\tfrac32\) です。\(\pi^-p\) は \(I_3=-\tfrac12\) で、\(I=\tfrac32\) を \(\sqrt{1/3}\)、\(I=\tfrac12\) を \(-\sqrt{2/3}\) 含み、再び \(\pi^-p\) として出てくることも、\(\pi^0n\) として出てくることもできます。

実験室系でパイ中間子のエネルギーが 190 MeV 付近のとき、\(I=\tfrac32\) の振幅は共鳴を通ります。スピン \(\tfrac32\) の \(\Delta(1232)\) で、幅がパイ中間子の運動量の 3 乗で増える p 波の状態です。そのピークで振幅はユニタリー性の限界 \(f=i\) に達し、断面積は \(8\pi/k^2\) になります。そこで \(I=\tfrac12\) の振幅が小さければ、アイソスピンだけから三つの断面積の比は \(9:1:2\) となり、\(\pi^+p\) の全断面積は \(\pi^-p\) の全断面積の 3 倍になると予言されます。フェルミのグループは、共鳴の正体が分かる前の 1952 年にこの比を測定しました。""",
 [('Amplitude of one isospin','各アイソスピンの振幅',r"f_I=e^{i\delta_I}\sin\delta_I"),
  ('Resonance phase','共鳴の位相',r"\tan\delta_{3/2}=\frac{\Gamma(W)/2}{M-W}"),
  ('Width of the resonance','共鳴の幅',r"\Gamma(W)=\Gamma_0\Bigl(\frac{k}{k_0}\Bigr)^3\frac MW"),
  ('Positive pion','正のパイ中間子',r"\sigma(\pi^+p)=\frac{8\pi}{k^2}|f_{3/2}|^2"),
  ('Negative pion, elastic','負のパイ中間子の弾性散乱',r"\sigma(\pi^-p\to\pi^-p)=\frac{8\pi}{k^2}\frac{|f_{3/2}+2f_{1/2}|^2}{9}"),
  ('Charge exchange','荷電交換',r"\sigma(\pi^-p\to\pi^0n)=\frac{8\pi}{k^2}\frac{2|f_{3/2}-f_{1/2}|^2}{9}")],
 r'At \(W=1232\) MeV the pion momentum in the center-of-mass frame is \(k=227.2\) MeV, so \(1/k=197.3/227.2=0.869\) fm. With \(f_{3/2}=i\) the \(\pi^+p\) cross section is \(8\pi\times0.869^2=18.96\ \mathrm{fm^2}=189.6\) mb. With \(f_{1/2}=0\) the \(\pi^-p\) channels get \(\tfrac19\) and \(\tfrac29\) of that: 21.1 mb elastic and 42.1 mb charge exchange, 63.2 mb in all, one third of the \(\pi^+p\) value. Because \(1/k^2\) falls with energy, the \(\pi^+p\) peak sits a little below the resonance mass, at 1221 MeV and 198.8 mb.',
 r'\(W=1232\) MeV では、重心系でのパイ中間子の運動量は \(k=227.2\) MeV なので、\(1/k=197.3/227.2=0.869\) fm です。\(f_{3/2}=i\) のとき、\(\pi^+p\) の断面積は \(8\pi\times0.869^2=18.96\ \mathrm{fm^2}=189.6\) mb です。\(f_{1/2}=0\) なら、\(\pi^-p\) のチャンネルはその \(\tfrac19\) と \(\tfrac29\)、つまり弾性散乱 21.1 mb と荷電交換 42.1 mb で、合わせて 63.2 mb となり、\(\pi^+p\) の値の 3 分の 1 です。\(1/k^2\) はエネルギーとともに小さくなるので、\(\pi^+p\) のピークは共鳴の質量より少し下の 1221 MeV、198.8 mb にあります。',
 r'Only the spin-\(\tfrac32\) p wave is kept, in both isospin channels, with the \(I=\tfrac12\) phase shift held constant. Real data also contain s waves and other partial waves that add a few millibarns away from the peak, and the inelastic channels that open above 1.3 GeV are left out. Masses are those of the charged pion and the proton; the small differences between the isospin partners are ignored.',
 r'両方のアイソスピンのチャンネルでスピン \(\tfrac32\) の p 波だけを残し、\(I=\tfrac12\) の位相のずれは一定としています。実際のデータには s 波や他の部分波も含まれ、ピークから離れたところで数ミリバーンを加えます。1.3 GeV より上で開く非弾性のチャンネルは省いています。質量は荷電パイ中間子と陽子のものを使い、アイソスピンの仲間どうしの小さな質量差は無視しています。',
 r'Why is \(\pi^+p\) scattering a pure \(I=\tfrac32\) process?',r'\(\pi^+p\) の散乱が純粋に \(I=\tfrac32\) の過程なのはなぜですか？',
 r'Its third component is \(I_3=1+\tfrac12=\tfrac32\), and a total isospin of \(\tfrac12\) cannot have a component that large, so only \(I=\tfrac32\) contributes.',
 r'第 3 成分が \(I_3=1+\tfrac12=\tfrac32\) で、全アイソスピン \(\tfrac12\) はそれほど大きな成分をもてないので、\(I=\tfrac32\) だけが寄与します。',
 [p('W',r'Center-of-mass energy \(W\) (MeV)',r'重心系のエネルギー \(W\)（MeV）',1100,1450,1,1232),p('d1',r'\(I=\tfrac12\) phase shift \(\delta_{1/2}\) (°)',r'\(I=\tfrac12\) の位相のずれ \(\delta_{1/2}\)（°）',-30,30,1,0)]),
L('qm-kaon-cp','3. C, P, CP and the neutral kaons','3. C、P、CP と中性 K 中間子',
 r"""Parity \(P\) reflects space and reverses momentum but not spin, so it turns a left-handed particle into a right-handed one. Charge conjugation \(C\) swaps every particle for its antiparticle. The strong and electromagnetic forces respect both, but the weak force does not: it acts only on left-handed neutrinos and right-handed antineutrinos.

Try: Press Play to run the beam.

\(P\) sends a left-handed neutrino to a right-handed neutrino, which the weak force ignores, and \(C\) sends it to a left-handed antineutrino, which it also ignores; only the combination \(CP\) gives a state the weak force sees, the right-handed antineutrino. For a while \(CP\) looked exact. The neutral kaons tested it.

\(K^0=d\bar s\) and \(\bar K^0=s\bar d\) have opposite strangeness, but the weak force connects them through virtual pairs of W bosons, so the states of definite mass and lifetime are combinations of the two. If \(CP\) held, these would be the \(CP\) eigenstates: \(K_1\), even, decaying quickly to two pions, and \(K_2\), odd, which must decay to three pions and lives 571 times longer. A kaon made by the strong force starts as a pure \(K^0\), a superposition of both, and its two parts beat at the mass difference \(\Delta m\): the beam oscillates into \(\bar K^0\) as it flies.

In 1964 Christenson, Cronin, Fitch and Turlay found that the long-lived kaon also decays to two pions, with an amplitude ratio \(|\eta_{+-}|=2.2\times10^{-3}\). Far down the beam, where the short-lived part has died away, its two-pion decays interfere with those of the remaining \(K_S\), and the interference has opposite sign for a beam that started as \(\bar K^0\).""",
 r"""パリティ \(P\) は空間を反転し、運動量を逆向きにしますがスピンは変えないので、左巻きの粒子を右巻きの粒子に変えます。荷電共役 \(C\) は、すべての粒子をその反粒子に入れ替えます。強い力と電磁気力はどちらも保ちますが、弱い力は保ちません。弱い力は左巻きのニュートリノと右巻きの反ニュートリノにしか作用しないのです。

試す：Play を押してビームを走らせてください。

\(P\) は左巻きのニュートリノを、弱い力が無視する右巻きのニュートリノに移し、\(C\) は、やはり無視される左巻きの反ニュートリノに移します。弱い力が見る状態、右巻きの反ニュートリノを与えるのは、組み合わせ \(CP\) だけです。しばらくの間、\(CP\) は厳密に成り立つように見えました。それを試したのが中性 K 中間子です。

\(K^0=d\bar s\) と \(\bar K^0=s\bar d\) はストレンジネスが逆ですが、弱い力は W ボソンの仮想的な対を通じて両者を結びつけるので、質量と寿命の決まった状態は二つの組み合わせになります。\(CP\) が成り立つなら、それらは \(CP\) の固有状態になるはずです。偶の \(K_1\) は二つのパイ中間子にすばやく崩壊し、奇の \(K_2\) は三つのパイ中間子に崩壊するしかなく、571 倍長く生きます。強い力で作られた K 中間子は純粋な \(K^0\) として出発し、これは両方の重ね合わせなので、二つの部分は質量差 \(\Delta m\) でうなりを起こします。ビームは飛びながら \(\bar K^0\) へと振動するのです。

1964 年、クリステンソン、クローニン、フィッチ、テュレーは、長寿命の K 中間子も二つのパイ中間子に崩壊し、振幅の比が \(|\eta_{+-}|=2.2\times10^{-3}\) であることを見いだしました。ビームのはるか下流、短寿命の部分が消えたあたりでは、その二つのパイ中間子への崩壊が、残っている \(K_S\) の崩壊と干渉します。この干渉は、\(\bar K^0\) として出発したビームでは符号が逆になります。""",
 [('Decays to two pions','二つのパイ中間子への崩壊',r"\begin{aligned}&R_{\pi\pi}(t)\propto e^{-\Gamma_St}+|\eta_{+-}|^2e^{-\Gamma_Lt}\\&\quad{}\pm2|\eta_{+-}|e^{-\frac12(\Gamma_S+\Gamma_L)t}\cos(\Delta m\,t-\phi_{+-})\end{aligned}"),
  ('Oscillation into the antiparticle','反粒子への振動',r"\begin{aligned}&P(K^0\to\bar K^0)=\tfrac14\bigl[e^{-\Gamma_St}+e^{-\Gamma_Lt}\\&\quad{}-2e^{-\frac12(\Gamma_S+\Gamma_L)t}\cos\Delta m\,t\bigr]\end{aligned}")],
 r'With \(\tau_S=0.8954\times10^{-10}\) s and \(\Delta m=0.5293\times10^{10}\ \hbar\,\mathrm s^{-1}\), the beam turns through \(\Delta m\,\tau_S=0.474\) radians per short lifetime. Starting from \(K^0\), the probability of finding \(\bar K^0\) peaks at 0.279 after \(4.74\,\tau_S\). The two-pion terms \(e^{-t/\tau_S}\) and \(|\eta_{+-}|^2e^{-t/\tau_L}\) are equal when \(t=-2\ln|\eta_{+-}|/(1-\tau_S/\tau_L)\), that is \(t=12.2\,\tau_S\), and there the interference swings the rate between nearly zero and twice their sum.',
 r'\(\tau_S=0.8954\times10^{-10}\) s、\(\Delta m=0.5293\times10^{10}\ \hbar\,\mathrm s^{-1}\) なので、ビームは短い寿命 1 つあたり \(\Delta m\,\tau_S=0.474\) ラジアン回ります。\(K^0\) から出発すると、\(\bar K^0\) を見いだす確率は \(4.74\,\tau_S\) 後に最大の 0.279 になります。二つのパイ中間子への崩壊の項 \(e^{-t/\tau_S}\) と \(|\eta_{+-}|^2e^{-t/\tau_L}\) は \(t=-2\ln|\eta_{+-}|/(1-\tau_S/\tau_L)\)、つまり \(t=12.2\,\tau_S\) で等しくなり、そこでは干渉によって崩壊率が、ほぼゼロと両者の和の 2 倍の間で揺れます。',
 r'Rates are per kaon produced, normalized to the \(K_S\) rate at \(t=0\), with time in units of the short lifetime. The small CP violation in the mixing itself, about \(3\times10^{-3}\) in the semileptonic asymmetry, is left out of the oscillation curves, and the three-pion decays of \(K_S\) are neglected. The neutrino panel is schematic.',
 r'崩壊率は生成された K 中間子 1 個あたりのもので、\(t=0\) での \(K_S\) の崩壊率で規格化し、時間は短い寿命を単位としています。混合そのものの小さな CP の破れ（セミレプトニック崩壊の非対称で約 \(3\times10^{-3}\)）は振動の曲線から省き、\(K_S\) の三つのパイ中間子への崩壊は無視しています。ニュートリノの図は模式図です。',
 r'Why does the observation of \(K_L\to\pi^+\pi^-\) prove that CP is violated?',r'\(K_L\to\pi^+\pi^-\) の観測が CP の破れを証明するのはなぜですか？',
 r'Two pions from a spinless kaon have \(CP=+1\), while the long-lived state would be the CP-odd \(K_2\) if CP were conserved. A CP-odd state cannot decay to a CP-even final state by a CP-conserving force, so the decay can only happen if CP is broken.',
 r'スピン 0 の K 中間子から出る二つのパイ中間子は \(CP=+1\) ですが、CP が保存するなら、長寿命の状態は CP が奇の \(K_2\) のはずです。CP を保存する力では、CP が奇の状態は CP が偶の終状態に崩壊できないので、この崩壊は CP が破れているときにしか起こりません。',
 [p('eta',r'\(|\eta_{+-}|\) (\(10^{-3}\))',r'\(|\eta_{+-}|\)（\(10^{-3}\)）',0,6,0.05,2.25),p('phi',r'Phase \(\phi_{+-}\) (°)',r'位相 \(\phi_{+-}\)（°）',0,180,1,43),c('view','Show','表示',0,1,1,0,[['decays to two pions','二つのパイ中間子への崩壊'],['strangeness oscillation','ストレンジネスの振動']])])])
