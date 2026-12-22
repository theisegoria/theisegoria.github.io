# Addition by hand: complex systems (exec'd by build.py after batch-six.py).
extra_sources['sandpile']=('Per Bak, Chao Tang and Kurt Wiesenfeld · Self-organized criticality: an explanation of 1/f noise, Phys. Rev. Lett. 59 (1987)','https://doi.org/10.1103/PhysRevLett.59.381')
extra_sources['percolation']=('Geoffrey Grimmett · Percolation, 2nd ed. (Springer, 1999)','https://doi.org/10.1007/978-3-662-03981-6')
extra_sources['vicsek']=('Tamás Vicsek et al. · Novel type of phase transition in a system of self-driven particles, Phys. Rev. Lett. 75 (1995)','https://doi.org/10.1103/PhysRevLett.75.1226')
add_expansion('complex-systems','Complex systems: order from many simple parts','複雑系：単純な多数の部品から生まれる秩序','Many identical units, each following a rule that mentions only its neighbors, and a whole that does something none of them does. Oscillators that synchronize past a critical coupling, a sandpile that tunes itself to the edge of an avalanche, a random lattice that suddenly connects, and self-propelled particles that flock. In each case an order parameter, a threshold, and a mechanism.','近くの相手しか参照しない規則に従う同一の多数の単位と、そのどれもしないことをする全体を扱います。臨界結合を超えると同期する振動子、雪崩の縁へと自らを調整する砂山、突然つながるランダムな格子、群れをなす自走粒子。それぞれに秩序変数と閾値と機構があります。','applications','Probability, dynamical systems, and statistical mechanics','確率、力学系、統計力学','Steven Strogatz · From Kuramoto to Crawford: exploring the onset of synchronization, Physica D 143 (2000)','https://doi.org/10.1016/S0167-2789(00)00094-4',[
L('kuramoto','1. Synchronization: the Kuramoto model','1. 同期：蔵本モデル',
 r"""N oscillators run round a circle, each at its own natural frequency ωᵢ, and each is pulled towards every other by a coupling K. The dots are the oscillators, colored by natural frequency; the arrow is the mean field r e^{iψ}, whose length r is the order parameter: 0 for phases spread uniformly, 1 for all in step.

Try: Raise K slowly and watch the arrow grow from nothing.

Kuramoto’s discovery is that for frequencies drawn from a Lorentzian of half-width γ the transition is exact: below K꜀ = 2γ the mean field dies away and r = 0; above it, r = √(1 − K꜀/K), and the oscillators with |ωᵢ| ≤ K r lock to the mean field while the rest drift.""",
 r"""N 個の振動子が円周上を回ります。それぞれ固有の自然振動数 ωᵢ をもち、結合 K によって他のすべての振動子に引き寄せられます。点が振動子で、色は自然振動数を表します。矢印は平均場 r e^{iψ} で、その長さ r が秩序変数です。位相が一様に散らばれば 0、すべてが揃えば 1 です。

試す：K をゆっくり上げて、矢印が無から育つのを見てください。

蔵本の発見は、半値幅 γ のローレンツ分布から振動数を取ると転移が厳密になることでした。K꜀ = 2γ より下では平均場は消えて r = 0 です。上では r = √(1 − K꜀/K) で、|ωᵢ| ≤ K r の振動子は平均場にロックし、残りは漂います。""",
 [('Kuramoto model','蔵本モデル',r"\begin{aligned}\dot\theta_i&=\omega_i+\frac{K}{N}\sum_{j}\sin(\theta_j-\theta_i)\\&=\omega_i+K r\sin(\psi-\theta_i)\end{aligned}"),
  ('Mean field','平均場',r"r e^{i\psi}=\frac1N\sum_j e^{i\theta_j}"),
  ('Threshold and order','閾値と秩序',r"\begin{aligned}K_c&=2\gamma\\r&=\sqrt{1-K_c/K}\end{aligned}")],
 r'With \(\gamma=1\) and \(K=3\), \(K_c=2\) and the locked-state order parameter is \(r=\sqrt{1-2/3}=0.577\). An oscillator locks when it has a fixed point, \(\omega_i=K r\sin(\theta_i-\psi)\) with a solution, that is \(|\omega_i|\le Kr=1.73\); for the Lorentzian that is the fraction \(\tfrac2\pi\arctan(1.73)=0.67\) of the population. At \(K=6\), \(r=0.816\) and 87% lock.',
 r'\(\gamma=1\)、\(K=3\) なら \(K_c=2\) で、ロック状態の秩序変数は \(r=\sqrt{1-2/3}=0.577\) です。振動子がロックするのは不動点をもつとき、すなわち \(\omega_i=K r\sin(\theta_i-\psi)\) に解があるときで、\(|\omega_i|\le Kr=1.73\) です。ローレンツ分布ではこれは全体の \(\tfrac2\pi\arctan(1.73)=0.67\) にあたります。\(K=6\) では \(r=0.816\) で、87% がロックします。',
 r'The formula is for \(N\to\infty\). With the \(N=120\) oscillators here, \(r\) fluctuates by about \(1/\sqrt N\approx0.09\) even below \(K_c\), so the measured curve on the right rounds off the sharp corner at \(K_c\) and never quite reaches zero. The frequencies are the quantiles of the Lorentzian rather than a random sample, which removes sampling noise but puts two very fast oscillators at the tails; they never lock and are the dots that keep spinning. The Lorentzian is special in giving a closed form; for a Gaussian the threshold is \(K_c=2/(\pi g(0))\) as well, but \(r(K)\) has no elementary expression.',
 r'この公式は \(N\to\infty\) の場合のものです。ここでの \(N=120\) 個の振動子では、\(K_c\) より下でも \(r\) はおよそ \(1/\sqrt N\approx0.09\) だけゆらぐので、右の測定曲線は \(K_c\) での鋭い角を丸め、決して完全には 0 になりません。振動数はランダムな標本ではなくローレンツ分布の分位点にしてあり、標本のノイズは消えますが、裾に非常に速い振動子が二つ置かれます。それらは決してロックせず、回り続ける点です。閉じた式が得られるのはローレンツ分布の特別さです。ガウス分布でも閾値は同じく \(K_c=2/(\pi g(0))\) ですが、\(r(K)\) に初等的な表現はありません。',
 'Why is the threshold K꜀ = 2/(π g(0)) set by the density of oscillators at the center frequency alone?','閾値 K꜀ = 2/(π g(0)) が中心振動数における振動子の密度だけで決まるのはなぜですか？',
 r'Just above threshold \(r\) is tiny, so only oscillators with \(|\omega|\le Kr\), a sliver around the center, can lock; the drifting ones contribute nothing to \(r\) on average by symmetry. The locked ones sit at \(\sin(\theta-\psi)=\omega/Kr\), and their contribution to \(r\) is \(\int_{-Kr}^{Kr}\cos\theta\,g(\omega)\,d\omega=Kr\int_{-\pi/2}^{\pi/2}\cos^2\theta\,g(Kr\sin\theta)\,d\theta\). Self-consistency \(r=\) this, with \(g(Kr\sin\theta)\to g(0)\) as \(r\to0\), gives \(1=K g(0)\pi/2\). Only \(g(0)\) survives the limit.',
 r'閾値のすぐ上では \(r\) は極めて小さいので、ロックできるのは \(|\omega|\le Kr\) という中心付近のごく薄い層の振動子だけです。漂う振動子は対称性により平均して \(r\) に何も寄与しません。ロックした振動子は \(\sin(\theta-\psi)=\omega/Kr\) に位置し、\(r\) への寄与は \(\int_{-Kr}^{Kr}\cos\theta\,g(\omega)\,d\omega=Kr\int_{-\pi/2}^{\pi/2}\cos^2\theta\,g(Kr\sin\theta)\,d\theta\) です。自己無撞着条件 \(r=\) この量で、\(r\to0\) のとき \(g(Kr\sin\theta)\to g(0)\) となるので、\(1=K g(0)\pi/2\) が得られます。極限で生き残るのは \(g(0)\) だけです。',
 [p('K','Coupling K','結合 K',0,6,0.1,3),p('gamma','Half-width γ of the frequency distribution','振動数分布の半値幅 γ',0.25,2,0.25,1)]),
L('sandpile','2. Self-organized criticality: the sandpile','2. 自己組織化臨界：砂山',
 r"""Drop grains one at a time onto a grid. A cell holding four grains topples, sending one grain to each neighbor; grains that fall off the edge are lost. Neighbors that reach four topple in turn, and the chain reaction is an avalanche whose size is the number of topplings.

Try: Drop at the center and the pile grows into the famous deterministic pattern; drop at random sites and read the avalanche histogram on the right.

Nobody tunes a parameter, yet the pile drives itself to a state in which avalanches of every size occur with a power-law distribution: that is self-organized criticality. The order of additions never matters: the final pile is the same, which is why the model is called abelian.""",
 r"""格子に砂粒を一つずつ落とします。四粒をもつセルは崩れ、各隣接セルに一粒ずつ送ります。端から落ちた砂粒は失われます。四粒に達した隣接セルも順に崩れ、この連鎖反応が雪崩で、その大きさは崩れの回数です。

試す：中央に落とせば砂山は有名な決定論的な模様に育ち、ランダムな場所に落とせば右の雪崩のヒストグラムが読めます。

誰もパラメータを調整していないのに、砂山はあらゆる大きさの雪崩がべき乗則の分布で起こる状態へと自らを駆り立てます。これが自己組織化臨界です。足す順序は決して問題になりません。最終的な砂山は同じで、だからこのモデルはアーベル的と呼ばれます。""",
 [('Toppling rule','崩れの規則',r"\begin{aligned}z_{ij}\ge4:\quad z_{ij}&\to z_{ij}-4\\z_{i\pm1,j}&\to z_{i\pm1,j}+1\\z_{i,j\pm1}&\to z_{i,j\pm1}+1\end{aligned}"),
  ('Avalanche sizes','雪崩の大きさ',r"P(s)\sim s^{-\tau},\ \tau\approx1.3\ \text{in two dimensions}")],
 r'Four grains on one cell of an empty grid: one toppling, the four neighbors hold one grain each, the center is empty, and no grain is lost. Add four more at the center: the center topples again, the neighbors reach two. After the third four, the neighbors hold three; the fourth four topples the center, then all four neighbors, and then the center once more as each neighbor hands a grain back: an avalanche of size 6, after which the diamond’s corners hold their first grains.',
 r'空の格子の一つのセルに四粒を置くと、崩れは一回で、四つの隣接セルが一粒ずつもち、中央は空になり、砂粒は失われません。中央にさらに四粒足すと中央は再び崩れ、隣接セルは二粒になります。三度目の四粒で隣接セルは三粒になり、四度目の四粒は中央を崩し、続いて四つの隣接セルすべてを崩し、各隣接セルが一粒ずつ返すので中央をもう一度崩します。大きさ 6 の雪崩で、そのあとひし形の角に初めて砂粒が置かれます。',
 r'A power law needs many decades to be seen, and a grid of 101 by 101 gives about three: the histogram bends down at the largest sizes, where avalanches reach the boundary and lose grains. The exponent \(\tau\) of the two-dimensional sandpile is not known exactly; numerical estimates cluster near 1.3 with logarithmic corrections, and the fitted slope here depends on the range of sizes used. The center-drop pile is not critical in the statistical sense at all: it is a single deterministic object whose pattern has a scaling limit described by a system of partial differential equations (Pegden and Smart, 2013), which is why it looks like a fractal rather than like noise.',
 r'べき乗則を見るには多くの桁が必要で、101 × 101 の格子ではおよそ三桁です。最大の大きさではヒストグラムは下に曲がります。雪崩が境界に達して砂粒を失うからです。二次元砂山の指数 \(\tau\) は厳密には知られておらず、数値的な推定値は対数補正つきで 1.3 の近くに集まり、ここでフィットした傾きは使う大きさの範囲に依存します。中央に落とす砂山は統計的な意味では臨界ではまったくありません。それは単一の決定論的な対象で、その模様は偏微分方程式系で記述されるスケーリング極限をもちます（ペグデンとスマート、2013 年）。だからノイズではなくフラクタルのように見えるのです。',
 'Why does the pile organize itself to the critical state instead of overshooting into a permanent avalanche or settling flat?','砂山はなぜ永続的な雪崩へ行き過ぎたり平らに落ち着いたりせずに、自ら臨界状態へ組織化するのですか？',
 r'Two opposite drives balance. Adding grains raises the average height, and a higher pile topples more readily, so avalanches grow larger. Larger avalanches reach the boundary more often and lose more grains, which lowers the pile. The only stationary state is the one where the mean loss per grain added is exactly one, and that forces avalanches to span every scale up to the system size: if they were all small, grains could not reach the edge and the pile would keep rising; if they were all system-wide, the pile would be draining faster than it fills. Criticality is the fixed point of this feedback, and it is reached from any start.',
 r'二つの逆向きの駆動がつり合います。砂粒を足すと平均の高さが上がり、高い砂山ほど崩れやすいので雪崩は大きくなります。大きな雪崩は境界に達することが多く、より多くの砂粒を失うので、砂山は低くなります。唯一の定常状態は、足した一粒あたりの平均損失がちょうど一粒になる状態で、そのためには雪崩が系の大きさまであらゆるスケールに及ぶ必要があります。すべてが小さければ砂粒は端に届かず砂山は上がり続け、すべてが系全体に及べば砂山は満たされるより速く排出されます。臨界性はこのフィードバックの不動点で、どんな初期状態からでも到達されます。',
 [c('mode','Where the grains fall','砂粒の落ちる場所',0,1,1,0,[['all at the center','すべて中央に'],['random sites','ランダムな場所に']]),p('n','Grains dropped','落とした砂粒',0,20000,250,10000)]),
L('percolation','3. Percolation: the lattice that suddenly connects','3. パーコレーション：突然つながる格子',
 r"""Each site of a square lattice is open with probability p, independently, and open neighbors join into clusters. For small p the clusters are tiny; for large p one giant cluster covers the lattice. The change is not gradual: in the infinite lattice there is a sharp threshold p꜀ ≈ 0.5927 below which no infinite cluster exists and above which exactly one does.

Try: Drag the gold point to change p; the same random numbers are reused, so raising p only ever adds sites and you can watch clusters merge.

The spanning cluster, the one that touches both top and bottom, is drawn in gold. The graph on the right is the probability that a spanning cluster exists, for two lattice sizes: the larger the lattice, the sharper the step.""",
 r"""正方格子の各サイトは独立に確率 p で開いていて、隣り合う開いたサイトはクラスターにまとまります。p が小さければクラスターは小さく、p が大きければ一つの巨大なクラスターが格子を覆います。この変化は緩やかではありません。無限格子には鋭い閾値 p꜀ ≈ 0.5927 があり、その下では無限クラスターは存在せず、上ではちょうど一つ存在します。

試す：金色の点をドラッグして p を変えてください。同じ乱数を使い回すので、p を上げるとサイトが増えるだけで、クラスターが合体していく様子が見えます。

上下の両方に触れる張り渡しクラスターは金色で描きます。右のグラフは二つの格子の大きさについて張り渡しクラスターが存在する確率で、格子が大きいほど段差は鋭くなります。""",
 [('Percolation probability','浸透確率',r"\theta(p)=P(0\leftrightarrow\infty)"),
  ('Threshold','閾値',r"\begin{aligned}p_c&=\inf\{p:\theta(p)>0\}\\&\approx0.592746\ \text{(site, square lattice)}\end{aligned}"),
  ('Growth above the threshold','閾値の上での増え方',r"\theta(p)\sim(p-p_c)^{5/36}")],
 r'At \(p=0.5\) on the 48 by 48 lattice the largest cluster holds about a tenth of the open sites and nothing spans; at \(p=0.65\) the largest cluster holds over 80% of them and spans in almost every sample. Between them the spanning probability rises from near 0 to near 1 over a width that shrinks like \(L^{-3/4}\) as the lattice grows, since the correlation-length exponent is \(\nu=4/3\).',
 r'48 × 48 の格子で \(p=0.5\) のとき、最大クラスターは開いたサイトのおよそ一割を含み、何も張り渡しません。\(p=0.65\) では最大クラスターは開いたサイトの 80% 以上を含み、ほとんどすべての標本で張り渡します。その間で張り渡し確率は 0 近くから 1 近くへ上がり、その幅は格子が大きくなるにつれて \(L^{-3/4}\) のように縮みます。相関長の指数が \(\nu=4/3\) だからです。',
 r'Site percolation on the square lattice has no exact threshold: 0.592746 is numerical, while bond percolation on the same lattice has \(p_c=1/2\) exactly (Kesten, 1980) and site percolation on the triangular lattice also has \(p_c=1/2\). The exponents such as \(5/36\) and \(4/3\) are universal, shared by every two-dimensional lattice, and proved for the triangular lattice through Smirnov’s conformal invariance. On a finite lattice “spanning” is a substitute for “infinite”: the spanning probability at \(p_c\) is neither 0 nor 1 but a definite number that depends on the shape of the box and not on the lattice.',
 r'正方格子のサイト・パーコレーションには厳密な閾値がありません。0.592746 は数値的な値です。一方、同じ格子のボンド・パーコレーションは \(p_c=1/2\) がちょうど成り立ち（ケステン、1980 年）、三角格子のサイト・パーコレーションも \(p_c=1/2\) です。\(5/36\) や \(4/3\) といった指数は普遍的で、すべての二次元格子に共通し、三角格子についてはスミルノフの共形不変性を通して証明されています。有限の格子では「張り渡し」が「無限」の代わりです。\(p_c\) での張り渡し確率は 0 でも 1 でもなく、箱の形に依存して格子には依存しない一定の数です。',
 'Why must there be a sharp threshold at all, rather than a spanning probability that rises smoothly with p?','張り渡し確率が p とともに滑らかに上がるのではなく、鋭い閾値が必ず存在するのはなぜですか？',
 r'Whether an infinite cluster exists does not depend on any finite set of sites: changing finitely many sites can shrink or extend a cluster but cannot create or destroy an infinite one. Kolmogorov’s zero–one law then says the event has probability 0 or 1 for each \(p\). Monotonicity, more open sites can only help, makes the set of \(p\) with probability 1 an interval \((p_c,1]\), and that is the threshold. The smooth curves on the right are finite-size effects: for a lattice of side \(L\) the step has width about \(L^{-1/\nu}\).',
 r'無限クラスターが存在するかどうかは、どの有限個のサイトの集合にも依存しません。有限個のサイトを変えればクラスターは縮んだり伸びたりしますが、無限クラスターを作ったり壊したりはできません。するとコルモゴロフの 0-1 法則により、この事象の確率は各 \(p\) について 0 か 1 です。開いたサイトが増えて損はしないという単調性から、確率 1 となる \(p\) の集合は区間 \((p_c,1]\) になり、それが閾値です。右の滑らかな曲線は有限サイズの効果で、一辺 \(L\) の格子では段差の幅はおよそ \(L^{-1/\nu}\) です。',
 [p('p','Occupation probability p','占有確率 p',0,1,0.01,0.55),c('L','Lattice','格子',0,1,1,1,[['24 × 24','24 × 24'],['48 × 48','48 × 48']]),p('seed','Random sample','乱数の標本',1,8,1,1)]),
L('vicsek','4. Flocking: the Vicsek model','4. 群れ：ヴィチェック模型',
 r"""Particles move at a fixed speed and, at every step, each one turns to the average heading of its neighbors within a radius, plus a random error of size η. There is no leader, no goal and no force, only imitation with noise.

Try: Change η and watch the flock form or dissolve; drag ρ to see that density helps.

At low noise the whole population ends up moving together: the polarization φ, the length of the mean velocity, is near 1. At high noise the headings decorrelate and φ falls to the 1/√N of a random crowd. Between them lies a phase transition, an ordered phase of self-propelled particles that no equilibrium system of the same dimension could have, since the Mermin–Wagner theorem forbids it.""",
 r"""粒子は一定の速さで動き、各ステップで半径内の隣人の平均の向きに、大きさ η のランダムな誤差を加えて向きを変えます。リーダーも目的も力もなく、ノイズを伴う模倣だけがあります。

試す：η を変えて群れができたり崩れたりする様子を見てください。ρ を動かすと密度が助けになることが分かります。

ノイズが小さいと全体が一緒に動くようになります。平均速度の長さである分極 φ は 1 に近づきます。ノイズが大きいと向きの相関は消え、φ はランダムな群衆の 1/√N まで落ちます。その間には相転移があり、自走粒子の秩序相が現れます。これは同じ次元の平衡系にはあり得ない相です。マーミン・ワグナーの定理が禁じているからです。""",
 [('Heading','向き',r"\begin{aligned}\theta_i(t+1)&=\operatorname{arg}\!\!\sum_{|\mathbf r_j-\mathbf r_i|<R}\!\!e^{i\theta_j(t)}+\eta\,\xi_i\\\xi_i&\sim U(-\tfrac12,\tfrac12)\end{aligned}"),
  ('Position','位置',r"\mathbf r_i(t+1)=\mathbf r_i(t)+v_0(\cos\theta_i,\sin\theta_i)"),
  ('Polarization','分極',r"\varphi=\frac1{N}\Big|\sum_i e^{i\theta_i}\Big|")],
 r'With \(N=300\), \(\rho=2\) and \(\eta=0.5\), the polarization climbs from about 0.06 at the random start to above 0.9 within a few hundred steps and stays there. At \(\eta=2\pi\) the new heading is uniformly random whatever the neighbors do, so \(\varphi\) fluctuates around \(1/\sqrt{300}=0.058\). The measured curve on the right crosses \(\varphi=0.5\) between \(\eta=2.5\) and \(3\) at this density.',
 r'\(N=300\)、\(\rho=2\)、\(\eta=0.5\) では、分極はランダムな初期状態でのおよそ 0.06 から数百ステップのうちに 0.9 以上へ上がり、そこにとどまります。\(\eta=2\pi\) では隣人が何をしていても新しい向きは一様にランダムなので、\(\varphi\) は \(1/\sqrt{300}=0.058\) のまわりでゆらぎます。右の測定曲線はこの密度では \(\eta=2.5\) と \(3\) の間で \(\varphi=0.5\) を横切ります。',
 r'The box is periodic, which is what lets a flock persist: on a wall-bounded field it would scatter at the boundary. With \(N=300\) the transition is smeared over a broad range of \(\eta\), and whether it is continuous, as Vicsek reported, or discontinuous with traveling density bands, as later large simulations found (Grégoire and Chaté, 2004), only shows up at sizes far beyond what runs in a browser. The averages on the right are over 150 steps after a transient of 150 at each \(\eta\), so the curve is a snapshot of a slow relaxation, not an equilibrium.',
 r'箱は周期的で、それが群れを持続させます。壁で囲まれた場では群れは境界で散ってしまいます。\(N=300\) では転移は広い \(\eta\) の範囲にぼやけ、ヴィチェックが報告したように連続なのか、後の大規模なシミュレーションが見つけたように進行する密度の帯を伴って不連続なのか（グレゴワールとシャテ、2004 年）は、ブラウザで動く規模をはるかに超えた大きさでしか現れません。右の平均は各 \(\eta\) について 150 ステップの過渡状態のあとの 150 ステップにわたるもので、曲線は遅い緩和のスナップショットであって平衡ではありません。',
 'Why can two-dimensional flocks be ordered when two-dimensional magnets with continuous spins cannot?','連続スピンをもつ二次元の磁石は秩序をもてないのに、二次元の群れは秩序をもてるのはなぜですか？',
 r'In an equilibrium XY magnet a long-wavelength twist of the spins costs energy proportional to the square of its wavenumber, and summing the thermal fluctuations of all such twists in two dimensions gives a logarithmically divergent integral: the spins cannot agree over infinite distances. Flocking particles are not in equilibrium: they move, so a particle carries its heading into new neighborhoods and the information about the mean direction is convected across the system rather than diffusing. Toner and Tu showed that this convective term makes the fluctuations converge, so true long-range order survives in two dimensions.',
 r'平衡状態の XY 磁石では、スピンの長波長のねじれは波数の二乗に比例するエネルギーを要し、二次元でそのようなねじれすべての熱ゆらぎを足し合わせると対数的に発散する積分になります。スピンは無限に遠くまで一致できないのです。群れをなす粒子は平衡状態にありません。動くので、粒子は自分の向きを新しい近傍へ運び、平均の向きの情報は拡散するのではなく系を横切って移流します。トナーとトゥーは、この移流項がゆらぎを収束させ、二次元でも真の長距離秩序が生き残ることを示しました。',
 [p('eta','Noise η','ノイズ η',0,6.3,0.1,1),p('rho','Density ρ = N/L²','密度 ρ = N/L²',0.5,4,0.5,2)])])
