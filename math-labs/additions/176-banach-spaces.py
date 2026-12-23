# Addition by hand: Banach spaces, Baire category and the three big theorems (exec'd by build.py). Lab 3 is 3D.
add_expansion('banach-spaces','Banach spaces: Baire category and the three big theorems','バナッハ空間：ベールのカテゴリー定理と三大定理',r"""A Banach space is a vector space with a norm in which every Cauchy sequence converges: the continuous functions on \([0,1]\) with the sup norm, the sequence spaces \(\ell^p\), the integrable functions \(L^p\). Completeness looks like a technicality, but it is what makes infinite-dimensional analysis work, and it enters through one theorem about metric spaces.

Baire's category theorem says that in a complete metric space a countable union of closed sets with empty interior still has empty interior; equivalently, a countable intersection of dense open sets is dense. Its proof is a sequence of nested balls, each avoiding one more closed set, whose centers converge by completeness.

From it come the three pillars of functional analysis. The uniform boundedness principle (Banach–Steinhaus): a family of bounded operators that is bounded at every point is bounded in norm. The open mapping theorem: a bounded linear surjection between Banach spaces maps open sets to open sets, so a bounded bijection has a bounded inverse; with it comes the closed graph theorem, that a linear map with a closed graph is bounded.

Beside them stands the Hahn–Banach theorem, which needs no completeness but the axiom of choice: a bounded functional on a subspace extends to the whole space with the same norm, so there are enough functionals to separate points, and a convex set can be separated from a point outside it by a hyperplane.

The experiments approximate any continuous function by one that is far from differentiable to show that nowhere differentiable functions are generic, watch the norms of the Fourier partial-sum functionals grow like \(\tfrac{4}{\pi^2}\ln n\) so that some continuous function has a divergent Fourier series, and separate a point from the unit ball of \(\ell^p\) in three dimensions by a supporting plane.""",r"""バナッハ空間とは、ノルムをもち、すべてのコーシー列が収束するベクトル空間です。\([0,1]\) 上の連続関数に上限ノルムを入れたもの、数列空間 \(\ell^p\)、可積分関数の空間 \(L^p\) がその例です。完備性は技術的な条件に見えますが、無限次元の解析を成り立たせているのはこれで、それは距離空間についての一つの定理を通して効いてきます。

ベールのカテゴリー定理は、完備距離空間では内部が空な閉集合の可算個の和もやはり内部が空であること、言い換えれば稠密な開集合の可算個の共通部分は稠密であることを述べます。その証明は入れ子の球の列で、各球はもう一つの閉集合を避け、その中心は完備性により収束します。

ここから関数解析の 3 つの柱が生まれます。一様有界性原理（バナッハ–シュタインハウスの定理）は、各点で有界な有界作用素の族はノルムでも有界であると述べます。開写像定理は、バナッハ空間の間の有界線形全射は開集合を開集合へ写すと述べ、したがって有界な全単射には有界な逆写像があります。これと一緒に閉グラフ定理、つまりグラフが閉じた線形写像は有界であることが得られます。

その隣に立つのがハーン–バナッハの定理で、これは完備性ではなく選択公理を必要とします。部分空間上の有界な汎関数は、同じノルムのまま空間全体へ拡張でき、したがって点を分離するのに十分な汎関数があり、凸集合はその外の点から超平面で分離できます。

ここでの実験では、任意の連続関数を微分可能性からほど遠い関数で近似して、いたるところ微分不可能な関数が一般的であることを示し、フーリエ部分和の汎関数のノルムが \(\tfrac{4}{\pi^2}\ln n\) のように増えるのを見て、フーリエ級数が発散する連続関数があることを確かめ、3 次元の \(\ell^p\) の単位球と点を支持平面で分離します。""",'analysis','Metric spaces, completeness and Cauchy sequences; normed vector spaces and bounded linear maps; uniform convergence; Fourier series and the Dirichlet kernel','距離空間・完備性・コーシー列、ノルム空間と有界線形写像、一様収束、フーリエ級数とディリクレ核','T. Tao · 245B Notes 9: The Baire category theorem and its Banach space consequences','https://terrytao.wordpress.com/2009/02/01/245b-notes-9-the-baire-category-theorem-and-its-banach-space-consequences/',[
L('bs-baire','1. Baire category: nested balls and nowhere differentiable functions','1. ベールのカテゴリー：入れ子の球といたるところ微分不可能な関数',
 r"""A set is nowhere dense if its closure contains no ball, and meager if it is a countable union of nowhere dense sets. Baire's theorem says a complete metric space is not meager in itself, and the proof is the picture at the bottom of the experiment.

Try: Drag the knots of \(f\), shrink \(\varepsilon\) and raise \(n\): the teeth get smaller and finer, but there is always room.

Given closed nowhere dense sets \(F_1,F_2,\dots\), choose a closed ball \(B_1\) missing \(F_1\), which is possible because \(F_1\) contains no ball; inside it choose a smaller closed ball \(B_2\) missing \(F_2\), and so on, with radii going to zero. The centers form a Cauchy sequence, completeness gives a limit, and that limit lies in every \(B_k\), so in no \(F_k\). On \([0,1]\) with \(F_k\) the fractions of denominator at most \(2^k\), the limit is an irrational number, and the rationals, a countable union of points, are meager.

The same argument in \(C[0,1]\) with the sup norm proves that a typical continuous function is nowhere differentiable. Let \(E_n\) be the set of \(f\) for which some \(x\) has \(|f(x+h)-f(x)|\le n|h|\) for all \(h\). Each \(E_n\) is closed, by compactness of \([0,1]\), and every function differentiable at even one point lies in some \(E_n\).

The key step is that \(E_n\) has empty interior: within any distance \(\varepsilon\) of any \(f\) there is a \(g\) outside \(E_n\). Take a polygon \(p\) within \(\varepsilon/2\) of \(f\), with steepest slope \(L_p\), and add a triangle wave of amplitude \(A<\varepsilon/2\) and slope \(4A/P\ge2(n+L_p)\). On each tooth the slopes of \(g\) are at least \(4A/P-L_p>n\), so at every \(x\) some short step \(h\) gives \(|g(x+h)-g(x)|>n|h|\). Baire then says the functions differentiable somewhere form a meager set.""",
 r"""閉包が球を含まない集合をどこでも稠密でない（疎な）集合といい、疎な集合の可算個の和をやせた集合（第一類集合）といいます。ベールの定理は、完備距離空間はそれ自身の中でやせていないことを述べ、その証明が実験の下の図です。

試す：\(f\) の節点をドラッグし、\(\varepsilon\) を小さく、\(n\) を大きくしてみてください。歯は小さく細かくなりますが、常に余地があります。

どこでも稠密でない閉集合 \(F_1,F_2,\dots\) が与えられたら、\(F_1\) を避ける閉球 \(B_1\) を選びます。\(F_1\) は球を含まないので可能です。その中に \(F_2\) を避けるより小さな閉球 \(B_2\) を選び、以下同様に半径が 0 に近づくように続けます。中心はコーシー列をなし、完備性により極限をもち、その極限はすべての \(B_k\) に入るので、どの \(F_k\) にも入りません。\([0,1]\) 上で \(F_k\) を分母が \(2^k\) 以下の分数とすると、極限は無理数で、点の可算個の和である有理数はやせた集合です。

同じ議論を上限ノルムの \(C[0,1]\) で行うと、典型的な連続関数はいたるところ微分不可能であることが示されます。\(E_n\) を、ある \(x\) ですべての \(h\) について \(|f(x+h)-f(x)|\le n|h|\) となる \(f\) の集合とします。\([0,1]\) のコンパクト性により各 \(E_n\) は閉集合で、1 点でも微分可能な関数はどれかの \(E_n\) に入ります。

鍵となるのは \(E_n\) の内部が空であること、つまりどの \(f\) の距離 \(\varepsilon\) 以内にも \(E_n\) の外の \(g\) があることです。\(f\) から \(\varepsilon/2\) 以内の、最大の傾きが \(L_p\) の折れ線 \(p\) をとり、振幅 \(A<\varepsilon/2\)、傾き \(4A/P\ge2(n+L_p)\) の三角波を足します。各歯の上で \(g\) の傾きは \(4A/P-L_p>n\) 以上なので、どの \(x\) でも短い一歩 \(h\) で \(|g(x+h)-g(x)|>n|h|\) となります。するとベールの定理から、どこかで微分可能な関数はやせた集合をなすことがわかります。""",
 [('Slope at most n somewhere','どこかで傾きが n 以下',r"\begin{aligned}E_n=\{&f:\exists x\ \forall h,\\&|f(x+h)-f(x)|\le n|h|\}\end{aligned}"),
  ('Adding steep teeth','急な歯を足す',r"\begin{aligned}&g=p+\text{triangle wave}\\&\frac{4A}{P}-L_p>n\ \Rightarrow\ g\notin E_n\end{aligned}"),
  ('Conclusion','結論',r"\bigcup_n E_n\ \text{meager}")],
 r"For the starting \(f\), of slope at most \(2.49\), with \(\varepsilon=0.12\) and \(n=12\): a polygon on \(8\) pieces is within \(0.049\) of \(f\) and has \(L_p\approx2.14\). A triangle wave of amplitude \(A=0.054\) needs \(P\le2A/(n+L_p)\approx0.00764\), so \(131\) teeth and slope \(4A/P\approx28.3\); then \(\|g-f\|_\infty\approx0.101\) and the difference quotients of \(g\) stay above about \(26>12\).",
 r"最初の \(f\)（傾きは \(2.49\) 以下）で \(\varepsilon=0.12\)、\(n=12\) とします。\(8\) 区間の折れ線は \(f\) から \(0.049\) 以内にあり、\(L_p\approx2.14\) です。振幅 \(A=0.054\) の三角波には \(P\le2A/(n+L_p)\approx0.00764\)、つまり \(131\) 個の歯が必要で、傾きは \(4A/P\approx28.3\) です。このとき \(\|g-f\|_\infty\approx0.101\) で、\(g\) の差分商は約 \(26>12\) より上にとどまります。",
 r"Meager is a statement about topology, not size: the irrationals in the nested-interval picture are comeager and have full measure, but there are dense \(G_\delta\) sets of measure zero, and meager sets of full measure. Completeness cannot be dropped: the rationals with the usual metric are a countable union of points, each nowhere dense, so they are meager in themselves. The escape quotient is evaluated at one step size \(\delta=P/8\), which is enough because on one side of every \(x\) the triangle wave has no corner within \(\delta\).",
 r"やせているというのは大きさではなく位相についての主張です。入れ子の区間の図の無理数は補集合がやせていて、測度も全体ですが、測度 0 の稠密な \(G_\delta\) 集合や、測度が全体のやせた集合もあります。完備性は外せません。通常の距離での有理数は、それぞれどこでも稠密でない点の可算個の和なので、それ自身の中でやせています。脱出差分商は 1 つの刻み \(\delta=P/8\) で評価していますが、どの \(x\) でも片側には \(\delta\) 以内に三角波の角がないので、これで十分です。",
 r'Why is \(E_n\) closed in \(C[0,1]\)?',r'\(E_n\) が \(C[0,1]\) で閉集合なのはなぜですか？',
 r"If \(f_k\to f\) uniformly with \(f_k\in E_n\) witnessed at \(x_k\), pass to a subsequence with \(x_k\to x\) (compactness). For each \(h\), \(|f(x+h)-f(x)|=\lim|f_k(x_k+h)-f_k(x_k)|\le n|h|\), using uniform convergence and continuity of \(f\). So \(f\in E_n\).",
 r"\(f_k\in E_n\) が点 \(x_k\) で条件を満たし、\(f_k\to f\) が一様収束するとします。コンパクト性により部分列をとって \(x_k\to x\) とできます。各 \(h\) について、一様収束と \(f\) の連続性から \(|f(x+h)-f(x)|=\lim|f_k(x_k+h)-f_k(x_k)|\le n|h|\) です。よって \(f\in E_n\) です。",
 [p('n',r'Slope bound \(n\) of \(E_n\)',r'\(E_n\) の傾きの上限 \(n\)',1,60,1,12),p('eps',r'Radius \(\varepsilon\) of the ball',r'球の半径 \(\varepsilon\)',0.02,0.3,0.01,0.12)]),
L('bs-lebesgue','2. Uniform boundedness: Lebesgue constants and a divergent Fourier series','2. 一様有界性：ルベーグ定数と発散するフーリエ級数',
 r"""The \(n\)th partial sum of the Fourier series of a continuous \(2\pi\)-periodic \(f\), evaluated at \(0\), is \(S_nf(0)=\tfrac1{2\pi}\int_{-\pi}^{\pi}f(t)D_n(t)\,dt\) with the Dirichlet kernel \(D_n(t)=\sum_{|k|\le n}e^{ikt}=\sin((n+\tfrac12)t)/\sin(t/2)\).

Try: Drag the gold point along the curve of \(L_n\).

For each \(n\) this is a bounded linear functional on the Banach space \(C(\mathbb T)\), and its norm is the Lebesgue constant \(L_n=\tfrac1{2\pi}\int|D_n|\): the bound \(|S_nf(0)|\le L_n\|f\|_\infty\) is attained in the limit by continuous functions that follow the sign of \(D_n\), like the \(f_n\) drawn here, which ramps across each zero of \(D_n\) over a small width \(w\). The kernel oscillates with peaks that decay only like \(1/t\), and integrating \(|D_n|\) lobe by lobe gives \(L_n=\tfrac4{\pi^2}\ln n+O(1)\); the constant is about \(1.2703\).

So the norms are unbounded. The uniform boundedness principle now finishes the argument without constructing anything: if \(\sup_n|S_nf(0)|\) were finite for every continuous \(f\), Banach–Steinhaus would make \(\sup_nL_n\) finite, which it is not. Hence there is a continuous function whose Fourier series diverges at \(0\), the theorem du Bois-Reymond proved by an explicit construction in 1873.

Baire's theorem says more: the set of continuous \(f\) with \(\sup_n|S_nf(0)|=\infty\) is a dense \(G_\delta\), and running the argument over a countable dense set of points gives continuous functions whose Fourier series diverge on a dense set. Kolmogorov found an integrable function whose Fourier series diverges everywhere, while Carleson proved in 1966 that for continuous, indeed square-integrable, functions divergence happens only on a set of measure zero.""",
 r"""連続な \(2\pi\) 周期関数 \(f\) のフーリエ級数の第 \(n\) 部分和の \(0\) での値は、ディリクレ核 \(D_n(t)=\sum_{|k|\le n}e^{ikt}=\sin((n+\tfrac12)t)/\sin(t/2)\) を使って \(S_nf(0)=\tfrac1{2\pi}\int_{-\pi}^{\pi}f(t)D_n(t)\,dt\) と書けます。

試す：金色の点を \(L_n\) の曲線に沿ってドラッグしてください。

各 \(n\) についてこれはバナッハ空間 \(C(\mathbb T)\) 上の有界線形汎関数で、そのノルムはルベーグ定数 \(L_n=\tfrac1{2\pi}\int|D_n|\) です。上界 \(|S_nf(0)|\le L_n\|f\|_\infty\) は、\(D_n\) の符号に従う連続関数で極限として達成されます。ここに描いた \(f_n\) はその一例で、\(D_n\) の各零点を小さな幅 \(w\) で直線的に横切ります。核は \(1/t\) のようにしか減衰しない山をもって振動し、\(|D_n|\) を山ごとに積分すると \(L_n=\tfrac4{\pi^2}\ln n+O(1)\) が得られます。定数は約 \(1.2703\) です。

したがってノルムは有界ではありません。ここで一様有界性原理が、何も構成せずに議論を終わらせます。すべての連続関数 \(f\) で \(\sup_n|S_nf(0)|\) が有限なら、バナッハ–シュタインハウスの定理により \(\sup_nL_n\) も有限になりますが、そうではありません。したがって、フーリエ級数が \(0\) で発散する連続関数が存在します。これはデュ・ボワ＝レーモンが 1873 年に具体的な構成で証明した定理です。

ベールの定理はさらに多くを語ります。\(\sup_n|S_nf(0)|=\infty\) となる連続関数 \(f\) の集合は稠密な \(G_\delta\) 集合で、この議論を可算個の稠密な点について行えば、フーリエ級数が稠密な集合の上で発散する連続関数が得られます。コルモゴロフはフーリエ級数がいたるところで発散する可積分関数を見つけましたが、カールソンは 1966 年に、連続関数、さらには 2 乗可積分関数では発散は測度 0 の集合でしか起こらないことを証明しました。""",
 [('Partial sum at 0','0 での部分和',r"S_nf(0)=\frac1{2\pi}\int_{-\pi}^{\pi}f(t)\,D_n(t)\,dt"),
  ('Lebesgue constant','ルベーグ定数',r"\begin{aligned}\|S_n\|&=L_n=\frac1{2\pi}\int_{-\pi}^{\pi}|D_n(t)|\,dt\\&=\frac{4}{\pi^2}\ln n+O(1)\end{aligned}")],
 r"For \(n=1\), \(D_1=1+2\cos t\) is negative for \(|t|>2\pi/3\), and \(L_1=\tfrac1\pi\big(\int_0^{2\pi/3}(1+2\cos t)\,dt-\int_{2\pi/3}^\pi(1+2\cos t)\,dt\big)=\tfrac13+\tfrac{2\sqrt3}{\pi}\approx1.4360\). At \(n=100\), \(L_{100}\approx3.139\) while \(\tfrac4{\pi^2}\ln100+1.2703\approx3.137\).",
 r"\(n=1\) では \(D_1=1+2\cos t\) は \(|t|>2\pi/3\) で負なので、\(L_1=\tfrac1\pi\big(\int_0^{2\pi/3}(1+2\cos t)\,dt-\int_{2\pi/3}^\pi(1+2\cos t)\,dt\big)=\tfrac13+\tfrac{2\sqrt3}{\pi}\approx1.4360\) です。\(n=100\) では \(L_{100}\approx3.139\) で、\(\tfrac4{\pi^2}\ln100+1.2703\approx3.137\) です。",
 r"The growth is slow: \(L_n\) passes \(10\) only near \(n\approx10^{10}\), which is why a divergent Fourier series of a continuous function is never seen in a plot of partial sums. The uniform boundedness principle needs completeness: on the space of trigonometric polynomials, which is not complete, every \(S_nf(0)\) is eventually constant, so the family is pointwise bounded while the norms still grow. Fejér's averages of the partial sums have norm \(1\) and converge for every continuous function.",
 r"増え方はゆっくりです。\(L_n\) が \(10\) を超えるのは \(n\approx10^{10}\) あたりで、連続関数のフーリエ級数の発散が部分和のグラフで見えることはありません。一様有界性原理には完備性が必要です。完備でない三角多項式の空間では、各 \(S_nf(0)\) はいずれ一定になるので、族は各点で有界ですが、ノルムはやはり増大します。部分和のフェイエール平均のノルムは \(1\) で、すべての連続関数について収束します。",
 r'Why does the norm of \(f\mapsto S_nf(0)\) equal \(\tfrac1{2\pi}\int|D_n|\) rather than something smaller?',r'\(f\mapsto S_nf(0)\) のノルムが、より小さな値ではなく \(\tfrac1{2\pi}\int|D_n|\) に等しいのはなぜですか？',
 r"The bound \(|S_nf(0)|\le\tfrac1{2\pi}\int|f||D_n|\le\|f\|_\infty\tfrac1{2\pi}\int|D_n|\) holds for all \(f\), and continuous \(f\) with \(|f|\le1\) equal to \(\operatorname{sgn}D_n\) except near its finitely many zeros make \(S_nf(0)\) as close to \(\tfrac1{2\pi}\int|D_n|\) as desired.",
 r"上界 \(|S_nf(0)|\le\tfrac1{2\pi}\int|f||D_n|\le\|f\|_\infty\tfrac1{2\pi}\int|D_n|\) はすべての \(f\) で成り立ち、有限個の零点の近く以外で \(\operatorname{sgn}D_n\) に等しい \(|f|\le1\) の連続関数をとれば、\(S_nf(0)\) をいくらでも \(\tfrac1{2\pi}\int|D_n|\) に近づけられます。",
 [p('n',r'Degree \(n\)',r'次数 \(n\)',1,200,1,12),p('w',r'Ramp width \(w\) of \(f_n\)',r'\(f_n\) の傾斜の幅 \(w\)',0.002,0.2,0.002,0.04)]),
L('bs-hahn-banach','3. Hahn–Banach as a supporting plane; open mapping and closed graph','3. 支持平面としてのハーン–バナッハ：開写像と閉グラフ',
 r"""In its analytic form, Hahn–Banach says that a bounded linear functional on a subspace extends to the whole normed space without increasing its norm. Applied to the line through a vector \(x\), with \(tx\mapsto t\|x\|\), it gives a norming functional: \(f\) with \(\|f\|=1\) and \(f(x)=\|x\|\).

Try: Drag the point and change \(p\).

Geometrically, \(\{y:f(y)=1\}\) is a hyperplane that touches the closed unit ball at \(x/\|x\|\) and has the whole ball on one side, since \(f(y)\le\|f\|\|y\|\le1\) there; for \(\|x\|>1\) it separates the ball from \(x\).

In \(\ell^p(\mathbb R^3)\), with \(\|x\|_p=(\sum|x_i|^p)^{1/p}\), the dual norm is \(\ell^q\) with \(\tfrac1p+\tfrac1q=1\) and, for \(1<p<\infty\), the norming functional is \(f_i=\operatorname{sgn}(x_i)|x_i|^{p-1}/\|x\|_p^{p-1}\), the gradient of the norm; equality in Hölder's inequality forces it, so it is unique. For \(p=1\) and \(p=\infty\) the ball is an octahedron and a cube, with edges and corners, and at such a point many planes support the ball: the extension exists but is not unique.

The two other big theorems are about operators and need completeness. The open mapping theorem says a bounded linear surjection \(T:X\to Y\) between Banach spaces maps the unit ball onto a set containing a ball, so a bounded bijection has a bounded inverse. It fails without completeness: the identity from \((C[0,1],\|\cdot\|_\infty)\) to \((C[0,1],\|\cdot\|_1)\) is a bounded bijection onto a space that is not complete, and its inverse is unbounded, since a tall thin spike has small \(L^1\) norm and large sup norm.

The closed graph theorem says a linear map between Banach spaces whose graph is closed is bounded; differentiation \(f\mapsto f'\) on \(C^1[0,1]\subset C[0,1]\) has a closed graph and is unbounded, and that is possible only because \(C^1\) with the sup norm is not complete.""",
 r"""解析的な形では、ハーン–バナッハの定理は、部分空間上の有界線形汎関数をノルムを増やさずにノルム空間全体へ拡張できると述べます。ベクトル \(x\) を通る直線に \(tx\mapsto t\|x\|\) として適用すると、ノルム付け汎関数、つまり \(\|f\|=1\)、\(f(x)=\|x\|\) を満たす \(f\) が得られます。

試す：点をドラッグし、\(p\) を変えてみてください。

幾何的には、\(\{y:f(y)=1\}\) は閉単位球に \(x/\|x\|\) で接し、球全体を片側にもつ超平面です。球の上では \(f(y)\le\|f\|\|y\|\le1\) だからです。\(\|x\|>1\) ならこれは球と \(x\) を分離します。

\(\|x\|_p=(\sum|x_i|^p)^{1/p}\) の \(\ell^p(\mathbb R^3)\) では、双対ノルムは \(\tfrac1p+\tfrac1q=1\) の \(\ell^q\) で、\(1<p<\infty\) ならノルム付け汎関数は \(f_i=\operatorname{sgn}(x_i)|x_i|^{p-1}/\|x\|_p^{p-1}\)、つまりノルムの勾配です。ヘルダーの不等式の等号条件がこれを強制するので、一意です。\(p=1\) と \(p=\infty\) では球は正八面体と立方体で、稜と角があり、そうした点では多くの平面が球を支えます。拡張は存在しますが一意ではありません。

残る 2 つの大定理は作用素についてのもので、完備性が必要です。開写像定理は、バナッハ空間の間の有界線形全射 \(T:X\to Y\) は単位球を球を含む集合へ写すと述べ、したがって有界な全単射には有界な逆写像があります。完備性がないと成り立ちません。\((C[0,1],\|\cdot\|_\infty)\) から \((C[0,1],\|\cdot\|_1)\) への恒等写像は完備でない空間への有界な全単射で、その逆は有界ではありません。高く細いとがりは \(L^1\) ノルムが小さく上限ノルムが大きいからです。

閉グラフ定理は、グラフが閉じたバナッハ空間の間の線形写像は有界であると述べます。\(C^1[0,1]\subset C[0,1]\) 上の微分 \(f\mapsto f'\) はグラフが閉じていて有界ではありませんが、それが可能なのは上限ノルムの \(C^1\) が完備でないからです。""",
 [('Norming functional','ノルム付け汎関数',r"\begin{aligned}\|f\|&=1\\f(x)&=\|x\|\\f(y)&\le\|y\|\quad\forall y\end{aligned}"),
  ('Its coordinates','その成分',r"\ell^p:\ f_i=\frac{\operatorname{sgn}(x_i)|x_i|^{p-1}}{\|x\|_p^{p-1}}"),
  ('Dual norm','双対ノルム',r"\begin{aligned}\|f\|_q&=1\\\tfrac1p+\tfrac1q&=1\end{aligned}")],
 r"In \(\ell^2\) the norming functional of \(x=(1.2,0.6,0.9)\) is \(x/|x|=(0.743,0.371,0.557)\) with \(|x|=\sqrt{2.61}\approx1.616\). In \(\ell^1\) it is \((1,1,1)\), with \(\|x\|_1=2.7\); in \(\ell^\infty\) it is \((1,0,0)\), with \(\|x\|_\infty=1.2\). If instead \(x=(1.2,1.2,0.9)\) in \(\ell^\infty\), both \((1,0,0)\) and \((0,1,0)\) work, and so does every convex combination: an edge of the cube.",
 r"\(\ell^2\) では \(x=(1.2,0.6,0.9)\) のノルム付け汎関数は \(x/|x|=(0.743,0.371,0.557)\) で、\(|x|=\sqrt{2.61}\approx1.616\) です。\(\ell^1\) では \((1,1,1)\) で \(\|x\|_1=2.7\)、\(\ell^\infty\) では \((1,0,0)\) で \(\|x\|_\infty=1.2\) です。代わりに \(\ell^\infty\) で \(x=(1.2,1.2,0.9)\) とすると、\((1,0,0)\) も \((0,1,0)\) も、その凸結合もすべて条件を満たします。立方体の稜です。",
 r"In infinite dimensions Hahn–Banach is not constructive: for \(\ell^\infty\) it produces functionals that are not given by any sequence, such as Banach limits, and their existence depends on the axiom of choice. The 3D view shows \(p=\infty\) as a superellipsoid with exponent \(25\), visually a rounded cube; the computations use the exact max norm. The separating plane for a convex set that is not a ball comes from the geometric form of the theorem, applied to the Minkowski functional of the set.",
 r"無限次元ではハーン–バナッハの定理は構成的ではありません。\(\ell^\infty\) では、バナッハ極限のようにどんな数列でも表せない汎関数を生み出し、その存在は選択公理に依存します。3D 図では \(p=\infty\) を指数 \(25\) の超楕円体、見た目には角の丸い立方体として描いていますが、計算は正確な最大値ノルムで行っています。球でない凸集合を分離する平面は、その集合のミンコフスキー汎関数にこの定理の幾何的な形を適用して得られます。",
 'Why is the norming functional unique for the Euclidean norm but not for the max norm?','ユークリッドノルムではノルム付け汎関数が一意なのに、最大値ノルムではそうでないのはなぜですか？',
 r"The Euclidean ball is smooth: at each boundary point it has a single tangent plane, the one orthogonal to \(x\). The cube has edges and corners, where infinitely many planes touch it, and each gives a functional of norm \(1\) attaining \(\|x\|_\infty\) at \(x\).",
 r"ユークリッドの球は滑らかで、境界の各点で接平面はただ一つ、\(x\) に直交するものです。立方体には稜と角があり、そこでは無数の平面が接し、それぞれが \(x\) で \(\|x\|_\infty\) に達するノルム \(1\) の汎関数を与えます。",
 [c('pk',r'Norm \(\ell^p\)',r'ノルム \(\ell^p\)',0,5,1,3,[[r'\(p=1\)',r'\(p=1\)'],[r'\(p=1.5\)',r'\(p=1.5\)'],[r'\(p=2\)',r'\(p=2\)'],[r'\(p=3\)',r'\(p=3\)'],[r'\(p=4\)',r'\(p=4\)'],[r'\(p=\infty\)',r'\(p=\infty\)']]),p('x1',r'Point \(x\): \(x_1\)',r'点 \(x\)：\(x_1\)',-2,2,0.05,1.2),p('x2',r'Point \(x\): \(x_2\)',r'点 \(x\)：\(x_2\)',-2,2,0.05,0.6),p('x3',r'Point \(x\): \(x_3\)',r'点 \(x\)：\(x_3\)',-2,2,0.05,0.9)])])
