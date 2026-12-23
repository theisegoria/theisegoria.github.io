# Addition by hand: topological matter (exec'd by build.py). Lab 1 is 3D.
add_expansion('topological-matter','Topological matter: Berry phase and the quantum Hall effect','トポロジカル物質：ベリー位相と量子ホール効果',r"""Some properties of matter are fixed not by the details of a material but by its topology, by integers that cannot change unless something drastic happens. In 1980 Klaus von Klitzing found that the Hall resistance of a thin sheet of electrons in a strong magnetic field sits on plateaus at \(h/(ie^2)\) with \(i\) an integer, reproducible to better than a part in a billion in samples full of impurities.

The explanation runs through a phase that a quantum state picks up when it is carried slowly round a loop, Berry’s geometric phase, which depends only on the shape of the loop. Integrated over a closed surface it gives an integer, a Chern number, and that integer is the Hall conductance in units of \(e^2/h\).

These experiments carry a spin round a cone to see the geometric phase, sweep the magnetic field through the Landau levels to watch the plateaus form, and open up the simplest topological insulator, a chain with two alternating bonds, to find the states that topology forces onto its ends.""",r"""物質の性質の中には、材料の細部ではなくトポロジーによって決まり、何か劇的なことが起こらない限り変えられない整数で表されるものがあります。1980 年にクラウス・フォン・クリッツィングは、強い磁場の中の薄い電子のシートのホール抵抗が、\(i\) を整数として \(h/(ie^2)\) のプラトーに乗り、不純物だらけの試料でも 10 億分の 1 より良い精度で再現することを見いだしました。

その説明は、量子状態をループに沿ってゆっくり運ぶと得られる位相、つまりループの形だけで決まるベリーの幾何学的位相を通ります。それを閉じた曲面全体で積分すると整数、チャーン数が得られ、その整数が \(e^2/h\) を単位としたホール伝導度です。

ここでの実験では、スピンを円錐に沿って運んで幾何学的位相を確かめ、磁場をランダウ準位に沿って掃引してプラトーができる様子を見て、最も簡単なトポロジカル絶縁体である 2 種類の結合が交互に並ぶ鎖を開いて、トポロジーが端に押しつける状態を見つけます。""",'physics','Quantum mechanics of spin and the Schrödinger equation, band theory of solids, line and surface integrals','スピンの量子力学とシュレーディンガー方程式、固体のバンド理論、線積分と面積分','David Tong · Lectures on the Quantum Hall Effect (University of Cambridge)','https://www.damtp.cam.ac.uk/user/tong/qhe.html',[
L('berry-phase-spin','1. The Berry phase of a spin following a field','1. 磁場に従うスピンのベリー位相',
 r"""A spin one half in a magnetic field has two states, along the field and against it. Turn the field slowly and the adiabatic theorem says the spin stays in the state along the field, so after the field has gone once round a closed loop and come back, the spin is back in the same physical state. The only thing that can differ is its phase.

Try: Compare a field that turns much more slowly than the spin precesses with one that turns at a similar rate.

Part of that phase is dynamical, the energy times the time elapsed, and depends on how long the trip took. The rest, found by Michael Berry in 1984, does not depend on the speed at all: for a spin one half it is minus one half of the solid angle \(\Omega\) that the field direction sweeps out on the unit sphere.

The phase is the flux of a fictitious magnetic field, the Berry curvature, through the loop; for the spin that curvature is the field of a monopole of strength one half sitting where the real field vanishes, and its total flux through any sphere around it is \(2\pi\) times an integer, the Chern number.

Here the field turns at rate \(\omega\) on a cone, the spin precesses about it at the Larmor frequency \(\omega_0\), and the exact motion is computed in the frame that turns with the field. When \(\omega\ll\omega_0\) the spin rides along the cone; when the two rates are comparable it lags and swings away, and the clean geometric phase is lost.""",
 r"""磁場の中のスピン 1/2 には、磁場に沿った状態と逆らう状態の 2 つがあります。磁場をゆっくり回すと、断熱定理により、スピンは磁場に沿った状態にとどまります。そのため、磁場が閉じたループを 1 周してもとに戻ると、スピンも物理的に同じ状態に戻ります。違いうるのは位相だけです。

試す：磁場がスピンの歳差運動よりずっとゆっくり回る場合と、同じくらいの速さで回る場合を比べてください。

その位相の一部は動的なもので、エネルギーに経過時間を掛けたものであり、1 周にかかった時間によります。残りは 1984 年にマイケル・ベリーが見いだしたもので、速さにはまったくよりません。スピン 1/2 では、磁場の向きが単位球面上で掃く立体角 \(\Omega\) の 2 分の 1 にマイナスをつけたものです。

この位相は、ベリー曲率という仮想的な磁場がループを貫く磁束です。スピンの場合、この曲率は、実際の磁場がゼロになる点に置かれた強さ 1/2 の単極子の場で、それを囲むどんな球面を貫く全磁束も \(2\pi\) の整数倍、つまりチャーン数を与えます。

ここでは磁場が円錐に沿って角速度 \(\omega\) で回り、スピンはラーモア周波数 \(\omega_0\) でその周りを歳差運動し、厳密な運動は磁場とともに回る座標系で計算しています。\(\omega\ll\omega_0\) ならスピンは円錐に沿って進み、2 つの速さが同じ程度になると遅れて大きく外れ、きれいな幾何学的位相は失われます。""",
 [('Berry phase','ベリー位相',r"\gamma=i\oint\langle n|\nabla_{\mathbf R}n\rangle\cdot d\mathbf R=-\tfrac12\Omega"),
  ('Solid angle of the cone','円錐の立体角',r"\Omega=2\pi(1-\cos\theta)"),
  ('Chern number','チャーン数',r"\frac1{2\pi}\oint_{S^2}\mathcal F\,dA\in\mathbb Z"),
  ('Largest departure from the field','磁場から外れる確率の最大',r"P_{\max}=\frac{\varepsilon^2\sin^2\theta}{1-2\varepsilon\cos\theta+\varepsilon^2}")],
 r'For a cone of half-angle \(60^\circ\) the field sweeps out \(\Omega=2\pi(1-\tfrac12)=\pi\) steradians, so the Berry phase is \(\gamma=-\pi/2\), a quarter turn of the spin’s phase whether the trip takes a microsecond or an hour. With the field turning at a tenth of the Larmor frequency, \(\varepsilon=0.1\), the spin makes \(\sqrt{1-0.1+0.01}/0.1=9.54\) precessions per turn and is never found reversed with probability above \(0.0082\). At \(\theta=90^\circ\) the loop is a great circle, \(\Omega=2\pi\) and \(\gamma=-\pi\): the state comes back with its sign flipped.',
 r'半頂角 \(60^\circ\) の円錐では、磁場が掃く立体角は \(\Omega=2\pi(1-\tfrac12)=\pi\) ステラジアンなので、ベリー位相は \(\gamma=-\pi/2\) です。1 周に 1 マイクロ秒かかっても 1 時間かかっても、スピンの位相は 4 分の 1 回転します。磁場がラーモア周波数の 10 分の 1 で回るとき、つまり \(\varepsilon=0.1\) のとき、スピンは 1 周の間に \(\sqrt{1-0.1+0.01}/0.1=9.54\) 回歳差運動し、反転して見つかる確率は \(0.0082\) を超えません。\(\theta=90^\circ\) ではループは大円で、\(\Omega=2\pi\)、\(\gamma=-\pi\) となり、状態は符号が反転して戻ってきます。',
 r'The precession is computed exactly for a field of fixed strength turning at a constant rate, with no relaxation. Only the geometric part of the phase is plotted; the dynamical phase, which is much larger, has been removed, as it is in experiments that compare two paths. The Berry phase is defined modulo \(2\pi\), so \(-\Omega/2\) and \(2\pi-\Omega/2\) describe the same state.',
 r'歳差運動は、強さが一定で一定の速さで回る磁場について緩和なしで厳密に計算しています。描いているのは位相の幾何学的な部分だけで、それよりはるかに大きい動的位相は、2 つの経路を比べる実験と同じように取り除いてあります。ベリー位相は \(2\pi\) を法として定まるので、\(-\Omega/2\) と \(2\pi-\Omega/2\) は同じ状態を表します。',
 'Why does the Berry phase not depend on how long the field takes to go round?','磁場が 1 周するのにかかる時間に、ベリー位相がよらないのはなぜですか？',
 r'It is the integral of \(i\langle n|\nabla n\rangle\) along the path in the space of field directions, which depends on the path and not on how fast it is traversed. Time enters only the dynamical phase.',
 r'それは、磁場の向きの空間での経路に沿った \(i\langle n|\nabla n\rangle\) の積分であり、経路には依存しますが、たどる速さには依存しないからです。時間が入るのは動的位相だけです。',
 [p('theta',r'Cone half-angle \(\theta\) (°)',r'円錐の半頂角 \(\theta\)（°）',5,175,1,60),p('eps',r'Turning rate over Larmor frequency \(\varepsilon=\omega/\omega_0\)',r'回転の速さとラーモア周波数の比 \(\varepsilon=\omega/\omega_0\)',0.02,1,0.01,0.1)]),
L('quantum-hall-plateaus','2. Landau levels and the Hall plateaus','2. ランダウ準位とホールのプラトー',
 r"""Electrons confined to a thin sheet, as at the interface of gallium arsenide and aluminum gallium arsenide, move in circles in a perpendicular magnetic field. Quantum mechanics allows only certain circular orbits, and the continuum of kinetic energies collapses into Landau levels \(E_n=(n+\tfrac12)\hbar\omega_c\), spaced by the cyclotron energy \(\hbar\omega_c=\hbar eB/m^*\).

Try: Follow the Hall resistance as the magnetic field rises, and look for the plateaus where it stays constant.

Each level holds the same enormous number of electrons, \(eB/h\) per unit area for each spin, so as the field rises every level holds more, fewer levels are needed, and the Fermi energy drops from one level to the next. The filling factor \(\nu=nh/(eB)\) counts the filled levels.

Disorder broadens each level into a band, and almost all of its states become localized around hills and valleys of the random potential; only a narrow core of each level carries current from one edge of the sample to the other. While the Fermi energy lies among localized states, the number of filled extended states cannot change, so the Hall conductance stays exactly an integer times \(e^2/h\), and the current flows without dissipation.

That integer is a Chern number of the filled bands, which is why impurities do not spoil it. The plateaus are now the standard of electrical resistance: the von Klitzing constant \(R_K=h/e^2\) is fixed in SI units.""",
 r"""ヒ化ガリウムとヒ化アルミニウムガリウムの界面のように、薄いシートに閉じ込められた電子は、垂直な磁場の中で円を描いて動きます。量子力学では特定の円軌道だけが許され、運動エネルギーの連続体はランダウ準位 \(E_n=(n+\tfrac12)\hbar\omega_c\) へとつぶれます。準位の間隔はサイクロトロンエネルギー \(\hbar\omega_c=\hbar eB/m^*\) です。

試す：磁場を強くしていくときのホール抵抗をたどり、値が一定になるプラトーを探してください。

どの準位も同じ膨大な数の電子、スピン 1 つにつき単位面積あたり \(eB/h\) 個を収めるので、磁場が強くなると各準位がより多くを収め、必要な準位の数が減り、フェルミエネルギーは準位から準位へと下がっていきます。占有率 \(\nu=nh/(eB)\) は、詰まった準位の数を数えます。

乱れは各準位を帯へと広げ、その状態のほとんどはでたらめなポテンシャルの山や谷の周りに局在します。試料の一方の端からもう一方の端へ電流を運ぶのは、各準位の狭い芯だけです。フェルミエネルギーが局在した状態の中にある間は、詰まった広がった状態の数は変われないので、ホール伝導度は \(e^2/h\) の正確に整数倍にとどまり、電流は散逸なしに流れます。

その整数は詰まったバンドのチャーン数であり、不純物がそれを損なわないのはそのためです。プラトーは今では電気抵抗の標準になっていて、フォン・クリッツィング定数 \(R_K=h/e^2\) は SI 単位系で定義値になっています。""",
 [('Landau levels','ランダウ準位',r"E_n=\bigl(n+\tfrac12\bigr)\hbar\omega_c"),
  ('Cyclotron frequency','サイクロトロン周波数',r"\omega_c=\frac{eB}{m^*}"),
  ('Filling factor','占有率',r"\nu=\frac{nh}{eB}"),
  ('Hall conductance','ホール伝導度',r"\sigma_{xy}=i\,\frac{e^2}{h}"),
  ('Hall resistance','ホール抵抗',r"R_{xy}=\frac{h}{ie^2}=\frac{25\,812.807\ \Omega}{i}")],
 r'Take \(n=3\times10^{15}\ \mathrm{m^{-2}}\) and \(m^*=0.067\,m_e\). At \(B=6\) T the cyclotron energy is \(1.728\times6=10.37\) meV, each spin-degenerate level holds \(2eB/h=2.90\times10^{15}\ \mathrm{m^{-2}}\), and \(\nu=2.07\): the lowest level is full and the Fermi energy, 15.09 meV, sits in the localized tail just above it. The Hall resistance is \(h/(2e^2)=12.906\) k\(\Omega\), while the classical formula \(B/(ne)\) would give 12.48 k\(\Omega\). Exactly at \(\nu=2\), \(B=6.20\) T, the two agree.',
 r'\(n=3\times10^{15}\ \mathrm{m^{-2}}\)、\(m^*=0.067\,m_e\) とします。\(B=6\) T ではサイクロトロンエネルギーは \(1.728\times6=10.37\) meV、スピン縮退した各準位は \(2eB/h=2.90\times10^{15}\ \mathrm{m^{-2}}\) を収め、\(\nu=2.07\) です。最低の準位が満たされ、フェルミエネルギー 15.09 meV はそのすぐ上の局在したすその中にあります。ホール抵抗は \(h/(2e^2)=12.906\) k\(\Omega\) で、古典的な式 \(B/(ne)\) なら 12.48 k\(\Omega\) になるところです。ちょうど \(\nu=2\) となる \(B=6.20\) T で、両者は一致します。',
 r'Each level is treated as spin degenerate, so plateaus appear only at even \(i\); in real samples the Zeeman and exchange splitting also open the odd ones at high field. The levels are Gaussians whose width is the same at every field, and the extended core is taken as a quarter of that width. The longitudinal curve is proportional to the extended density of states at the Fermi energy and is drawn on a relative scale; the plateau values, which are exact, do not depend on these choices.',
 r'各準位はスピン縮退として扱っているので、プラトーは偶数の \(i\) にだけ現れます。実際の試料では、強い磁場でゼーマン分裂と交換分裂によって奇数のプラトーも開きます。準位はどの磁場でも幅の同じガウス関数とし、広がった芯はその幅の 4 分の 1 としています。縦方向の曲線はフェルミエネルギーでの広がった状態の密度に比例し、相対的な目盛りで描いています。プラトーの値は厳密で、これらの選び方にはよりません。',
 'Why does disorder make the plateaus flat instead of washing them out?','乱れがプラトーをぼかすのではなく平らにするのはなぜですか？',
 r'Disorder localizes most states. As the field changes, the Fermi energy moves through localized states, which carry no current across the sample, so the number of filled current-carrying states, and with it the Hall conductance, stays fixed over a whole range of field.',
 r'乱れはほとんどの状態を局在させます。磁場が変わる間、フェルミエネルギーは試料を横切る電流を運ばない局在した状態の中を動くので、電流を運ぶ詰まった状態の数、したがってホール伝導度は、磁場のある範囲全体で一定のままです。',
 [p('B',r'Magnetic field \(B\) (T)',r'磁場 \(B\)（T）',0.5,14,0.05,6),p('n',r'Electron density \(n\) (\(10^{15}\ \mathrm{m^{-2}}\))',r'電子密度 \(n\)（\(10^{15}\ \mathrm{m^{-2}}\)）',1,6,0.1,3),p('G','Level broadening by disorder (meV)','乱れによる準位の広がり（meV）',0.05,0.8,0.01,0.25)]),
L('ssh-edge-states','3. The SSH chain: winding number and edge states','3. SSH 鎖：巻き数と端状態',
 r"""The Su, Schrieffer and Heeger model is a chain of sites with two kinds of bond that alternate, a hopping \(v\) inside each unit cell and \(w\) between neighboring cells, as in the alternating single and double bonds of polyacetylene. In momentum space the Hamiltonian of each cell is a two by two matrix with no diagonal part, \(H(k)=\mathbf d(k)\cdot\boldsymbol\sigma\), and its energies are \(\pm|\mathbf d(k)|\).

Try: Compare the loop for \(v<w\) with the loop for \(v>w\), and look for states at the ends of the chain.

Because the diagonal vanishes, a property called chiral or sublattice symmetry, the vector \(\mathbf d(k)\) is confined to a plane, and as \(k\) goes once round the Brillouin zone it traces a closed loop. Whether that loop goes round the origin is a topological fact: to change it the loop must pass through the origin, which means \(|\mathbf d|=0\) somewhere and the gap closes. So the two insulating phases, \(v>w\) and \(v<w\), cannot be deformed into each other while staying insulating.

The difference shows at the ends. Cut the chain open, and in the phase with winding number one a state appears at zero energy on each end, decaying into the bulk on one sublattice only. This bulk-boundary correspondence, an integer in the bulk forcing states onto the surface, is the same principle that puts conducting edge channels on a quantum Hall sample and on topological insulators.""",
 r"""スー、シュリーファー、ヒーガーの模型は、2 種類の結合が交互に並ぶサイトの鎖です。単位セルの中のホッピングを \(v\)、隣り合うセルの間のホッピングを \(w\) とします。ポリアセチレンの単結合と二重結合が交互に並ぶのと同じです。運動量空間では各セルのハミルトニアンは対角成分のない 2 行 2 列の行列 \(H(k)=\mathbf d(k)\cdot\boldsymbol\sigma\) で、エネルギーは \(\pm|\mathbf d(k)|\) です。

試す：\(v<w\) のときと \(v>w\) のときのループを比べ、鎖の端に現れる状態を探してください。

対角成分がない性質、カイラル対称性または副格子対称性のために、ベクトル \(\mathbf d(k)\) は平面の中に閉じ込められ、\(k\) がブリルアン域を 1 周すると閉じたループを描きます。そのループが原点を囲むかどうかはトポロジカルな事実です。それを変えるにはループが原点を通らなければならず、そのときどこかで \(|\mathbf d|=0\) となってギャップが閉じます。そのため、2 つの絶縁相 \(v>w\) と \(v<w\) は、絶縁体のままでは互いに変形できません。

違いは端に現れます。鎖を切って開くと、巻き数 1 の相では各端にゼロエネルギーの状態が 1 つ現れ、一方の副格子の上だけでバルクへ向かって減衰します。バルクの整数が表面に状態を押しつけるというこのバルク・エッジ対応は、量子ホール試料やトポロジカル絶縁体の端に伝導チャネルを生むのと同じ原理です。""",
 [('Hamiltonian','ハミルトニアン',r"H(k)=\begin{pmatrix}0&v+we^{-ik}\\v+we^{ik}&0\end{pmatrix}"),
  ('Energy bands','エネルギーバンド',r"E(k)=\pm\sqrt{v^2+w^2+2vw\cos k}"),
  ('Winding number','巻き数',r"\begin{aligned}W&=\frac1{2\pi}\oint d\arg\bigl(v+we^{ik}\bigr)\\&=\begin{cases}1,&v<w\\0,&v>w\end{cases}\end{aligned}"),
  ('Edge state','端状態',r"\psi_{A,j}\propto\Bigl(-\frac vw\Bigr)^{j}")],
 r'With \(v=0.5\,w\) the loop is a circle of radius \(w\) centered at \(0.5\,w\), so it encloses the origin and \(W=1\). The bulk gap is \(2|w-v|=w\). A chain of 10 cells then has two states at \(E=\pm7.3\times10^{-4}\,w\), essentially zero; they are the even and odd combinations of two end states whose amplitude falls by a factor \(v/w=0.5\) per cell, a decay length of \(1/\ln2=1.44\) cells. Their splitting shrinks like \((v/w)^N\) as the chain grows. At \(v=1.5\,w\) the smallest energy is \(\pm0.58\,w\): no state in the gap.',
 r'\(v=0.5\,w\) のとき、ループは中心 \(0.5\,w\)、半径 \(w\) の円なので原点を囲み、\(W=1\) です。バルクのギャップは \(2|w-v|=w\) です。このとき 10 セルの鎖には \(E=\pm7.3\times10^{-4}\,w\)、ほとんどゼロの状態が 2 つあります。これらは 2 つの端状態の偶と奇の組み合わせで、端状態の振幅は 1 セルごとに \(v/w=0.5\) 倍に減り、減衰長は \(1/\ln2=1.44\) セルです。2 つのエネルギーの差は、鎖が長くなるにつれて \((v/w)^N\) のように小さくなります。\(v=1.5\,w\) では最小のエネルギーは \(\pm0.58\,w\) で、ギャップの中に状態はありません。',
 r'Energies are in units of \(w\) and the on-site energies are zero, which is what gives the chiral symmetry; an on-site potential that differs between the two sublattices would break it and could move the end states away from zero. The winding number is computed for the infinite chain, the spectrum and states for an open chain of whole unit cells. Which phase counts as topological depends on how the unit cell is chosen; with the cell chosen here it is \(v<w\).',
 r'エネルギーは \(w\) を単位とし、サイト上のエネルギーはゼロとしています。これがカイラル対称性を与えます。2 つの副格子で異なるサイト上のポテンシャルはそれを壊し、端状態をゼロから動かすことがあります。巻き数は無限の鎖について、スペクトルと状態は単位セル全体からなる開いた鎖について計算しています。どちらの相をトポロジカルとみなすかは単位セルの選び方によります。ここでの選び方では \(v<w\) がトポロジカルです。',
 'Why must the gap close when the chain goes from winding number 0 to winding number 1?','鎖が巻き数 0 から巻き数 1 に移るとき、ギャップが閉じなければならないのはなぜですか？',
 r'The winding number counts how often the loop \(\mathbf d(k)\) goes round the origin. A continuous change of the loop can alter that count only by passing through the origin, where \(|\mathbf d(k)|=0\) and so the energy gap is zero.',
 r'巻き数は、ループ \(\mathbf d(k)\) が原点の周りを回る回数を数えます。ループを連続的に変えてその回数を変えるには原点を通るしかなく、そこでは \(|\mathbf d(k)|=0\) なのでエネルギーギャップがゼロになります。',
 [p('v',r'Intracell hopping \(v/w\)',r'セル内ホッピング \(v/w\)',0,2,0.01,0.5),p('N',r'Number of cells \(N\)',r'セルの数 \(N\)',4,40,1,10)])])
