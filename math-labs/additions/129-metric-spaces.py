# Addition by hand: metric spaces (exec'd by build.py). Lab 1 is 3D (unit balls of l^p in R^3 beside the planar slice).
add_expansion('metric-spaces','Metric spaces: distance in general','距離空間：一般化された距離',r"""A metric space is a set together with a rule \(d(x,y)\) for the distance between any two of its points, subject to three demands: distances are never negative and vanish only between a point and itself, the distance from \(x\) to \(y\) equals the distance back, and a detour through a third point is never shorter, \(d(x,z)\le d(x,y)+d(y,z)\). Those three lines are all that limits, continuity and convergence need, so one theory covers the plane, spaces of functions, strings of symbols and the integers measured by divisibility.

The same set can carry very different metrics. In the plane the taxicab, Euclidean and maximum distances have unit balls shaped like a diamond, a disc and a square, yet they agree about which sequences converge; on the rational numbers the usual distance and the 3-adic distance disagree completely.

The idea that does the most work is completeness: every Cauchy sequence, one whose terms eventually crowd together, has a limit in the space. The rationals are not complete, which is why the real numbers are built, and completeness is what makes Banach’s fixed-point theorem work, turning any distance-shrinking map into an algorithm with a guaranteed error.

These experiments reshape the unit ball as the exponent \(p\) changes and watch the triangle inequality break when the ball stops being convex, iterate contractions of the plane until every start lands on the same point, and measure one sequence of rationals with three metrics to see where its limit is, or is missing.""",r"""距離空間とは、集合と、その任意の 2 点の間の距離を与える規則 \(d(x,y)\) の組で、規則には 3 つの条件が課されます。距離は負にならず、0 になるのは点とそれ自身の間だけであること、\(x\) から \(y\) への距離と戻りの距離が等しいこと、そして 3 つ目の点を経由する回り道が決して近道にならないこと、つまり \(d(x,z)\le d(x,y)+d(y,z)\) です。極限、連続性、収束に必要なのはこの 3 行だけなので、一つの理論で平面も、関数の空間も、記号の列も、割り切れ方で測った整数も扱えます。

同じ集合にまったく異なる距離を入れることもできます。平面では、タクシー距離、ユークリッド距離、最大値距離の単位球はそれぞれひし形、円板、正方形の形をしていますが、どの点列が収束するかについては一致します。一方、有理数の上の通常の距離と 3 進距離は、まったく一致しません。

最も多くの仕事をする考え方は完備性です。項がいずれ互いに寄り集まる点列、つまりコーシー列がすべて、その空間の中に極限をもつことです。有理数は完備でなく、そのために実数が構成されます。また完備性があるからこそ、バナッハの不動点定理が成り立ち、距離を縮める写像はどれも、誤差が保証されたアルゴリズムになります。

ここでの実験では、指数 \(p\) を変えて単位球の形を変え、球が凸でなくなると三角不等式が破れる様子を見ます。平面の縮小写像を反復して、どの出発点も同じ点に行き着くのを確かめ、一つの有理数列を 3 つの距離で測って、極限がどこにあるか、あるいはどこにもないかを調べます。""",'analysis','Sequences and limits, sets and functions, the real numbers','数列と極限、集合と関数、実数','Jiří Lebl · Basic Analysis I: Introduction to Real Analysis, Chapter 7 (Metric Spaces)','https://www.jirka.org/ra/',[
L('ms-balls','1. Unit balls: the shapes of distance','1. 単位球：距離のかたち',
 r"""A norm measures the length of a vector, and \(d(x,y)=\lVert x-y\rVert\) turns it into a metric. The \(\ell^p\) norms are \(\lVert x\rVert_p=\bigl(\sum_i|x_i|^p\bigr)^{1/p}\), with \(\lVert x\rVert_\infty=\max_i|x_i|\) as the limit \(p\to\infty\).

Try: Lower \(p\) step by step, and below 1 watch the ball stop being convex.

The clearest picture of a norm is its unit ball, the set of points at distance at most 1 from the origin: a diamond for \(p=1\), a disc for \(p=2\), a square for \(p=\infty\), and in space an octahedron, a sphere and a cube. As \(p\) grows the ball swells from the octahedron towards the cube, so \(\lVert x\rVert_\infty\le\lVert x\rVert_p\le\lVert x\rVert_1\).

Drag the two vectors \(a\) and \(b\): the triangle inequality is the statement that \(a+b\) stays inside the ball of radius \(\lVert a\rVert_p+\lVert b\rVert_p\). It holds for every \(p\ge1\), and it fails below 1, exactly when the ball stops being convex.""",
 r"""ノルムはベクトルの長さを測り、\(d(x,y)=\lVert x-y\rVert\) とすれば距離関数になります。\(\ell^p\) ノルムは \(\lVert x\rVert_p=\bigl(\sum_i|x_i|^p\bigr)^{1/p}\) で、その \(p\to\infty\) の極限が \(\lVert x\rVert_\infty=\max_i|x_i|\) です。

試す：\(p\) を少しずつ小さくし、1 を下回ると球が凸でなくなる様子を見てください。

ノルムを最もよく表すのは単位球、つまり原点からの距離が 1 以下の点の集合です。平面では \(p=1\) でひし形、\(p=2\) で円板、\(p=\infty\) で正方形になり、空間では正八面体、球、立方体になります。\(p\) が大きくなるにつれて、球は正八面体から立方体へとふくらむので、\(\lVert x\rVert_\infty\le\lVert x\rVert_p\le\lVert x\rVert_1\) です。

2 つのベクトル \(a\) と \(b\) をドラッグしてください。三角不等式とは、\(a+b\) が半径 \(\lVert a\rVert_p+\lVert b\rVert_p\) の球の中にとどまるという主張です。これはすべての \(p\ge1\) で成り立ち、1 を下回ると破れます。それはちょうど球が凸でなくなるときです。""",
 [('Norms','ノルム',r"\begin{aligned}\lVert x\rVert_p&=\Bigl(\sum_{i=1}^n|x_i|^p\Bigr)^{1/p}\\\lVert x\rVert_\infty&=\max_i|x_i|\end{aligned}"),
  ('Triangle inequality','三角不等式',r"\lVert a+b\rVert_p\le\lVert a\rVert_p+\lVert b\rVert_p\ (p\ge1)"),
  ('Volume of the unit ball','単位球の体積',r"\operatorname{vol}B_p^3=\frac{8\,\Gamma(1+1/p)^3}{\Gamma(1+3/p)}")],
 r'With \(p=3\), \(a=(0.9,0.25)\) and \(b=(0.3,0.8)\): \(\lVert a\rVert_3=0.906\), \(\lVert b\rVert_3=0.814\) and \(\lVert a+b\rVert_3=\lVert(1.2,1.05)\rVert_3=1.424\le1.720\). The planar ball has area \(3.533\), between \(\pi\) and 4, and the ball in space has volume \(5.697\), between \(4\pi/3=4.189\) and 8. Along the diagonal of \(\mathbb R^3\) its surface lies at Euclidean distance \(3^{1/2-1/3}=1.201\). At \(p=1/2\) the pair \(a=(1,0)\), \(b=(0,1)\) gives \(\lVert a+b\rVert_{1/2}=4>2\).',
 r'\(p=3\)、\(a=(0.9,0.25)\)、\(b=(0.3,0.8)\) のとき、\(\lVert a\rVert_3=0.906\)、\(\lVert b\rVert_3=0.814\)、\(\lVert a+b\rVert_3=\lVert(1.2,1.05)\rVert_3=1.424\le1.720\) です。平面の球の面積は \(3.533\) で \(\pi\) と 4 の間にあり、空間の球の体積は \(5.697\) で \(4\pi/3=4.189\) と 8 の間にあります。\(\mathbb R^3\) の対角線の方向では、球面はユークリッド距離 \(3^{1/2-1/3}=1.201\) のところにあります。\(p=1/2\) では、\(a=(1,0)\)、\(b=(0,1)\) に対して \(\lVert a+b\rVert_{1/2}=4>2\) となります。',
 r'For \(0<p<1\) the formula still defines a function, but it is not a norm and \(\lVert x-y\rVert_p\) is not a metric. The quantity \(\sum_i|x_i-y_i|^p\) without the root is a metric for those \(p\), though it is not homogeneous. In finite dimensions all norms are equivalent, so the choice of \(p\) changes distances but not which sequences converge; in infinite dimensions the spaces \(\ell^p\) are genuinely different.',
 r'\(0<p<1\) でも式は関数を定めますが、ノルムではなく、\(\lVert x-y\rVert_p\) は距離関数になりません。根号をとらない \(\sum_i|x_i-y_i|^p\) は、こうした \(p\) でも距離関数になりますが、斉次性はありません。有限次元ではすべてのノルムが同値なので、\(p\) の選び方は距離を変えても、どの点列が収束するかは変えません。無限次元では、空間 \(\ell^p\) は本当に異なるものになります。',
 r'Why does the triangle inequality fail for \(\lVert x\rVert_p\) when \(p<1\)?',r'\(p<1\) のとき、\(\lVert x\rVert_p\) で三角不等式が破れるのはなぜですか？',
 r'Its unit ball is not convex. For a homogeneous length function, the triangle inequality is equivalent to convexity of the unit ball: the midpoint of two unit vectors must have length at most 1. For \(p<1\), \((1,0)\) and \((0,1)\) have length 1 but their sum has length \(2^{1/p}>2\).',
 r'単位球が凸でないからです。斉次な長さの関数では、三角不等式は単位球が凸であることと同値で、2 つの単位ベクトルの中点の長さは 1 以下でなければなりません。\(p<1\) では \((1,0)\) と \((0,1)\) の長さは 1 ですが、その和の長さは \(2^{1/p}>2\) です。',
 [p('p',r'Exponent \(p\)',r'指数 \(p\)',0.5,10,0.1,3),p('ax',r'\(a_1\)',r'\(a_1\)',-1.2,1.2,0.01,0.9),p('ay',r'\(a_2\)',r'\(a_2\)',-1.2,1.2,0.01,0.25),p('bx',r'\(b_1\)',r'\(b_1\)',-1.2,1.2,0.01,0.3),p('by',r'\(b_2\)',r'\(b_2\)',-1.2,1.2,0.01,0.8)]),
L('ms-contraction','2. Banach’s fixed-point theorem: shrinking maps','2. バナッハの不動点定理：縮める写像',
 r"""A map \(f\) of a metric space into itself is a contraction if there is one factor \(q<1\) with \(d(f(x),f(y))\le q\,d(x,y)\) for every pair of points. Banach’s theorem says that on a complete space such a map has exactly one fixed point \(x^*\), and that iterating \(x_{k+1}=f(x_k)\) from any start reaches it.

Try: Drag the start anywhere, change the shrinking factor and the turning angle, and switch to a nonlinear map whose Jacobian has norm at most \(q\).

The proof is a calculation you can watch: consecutive steps shrink geometrically, \(d(x_k,x_{k+1})\le q^kd(x_0,x_1)\), so by summing the geometric series the orbit is a Cauchy sequence, and completeness supplies its limit. The same sum gives an error bound you can compute before you know the answer. Push \(q\) to 1 or beyond and the guarantee disappears.""",
 r"""距離空間からそれ自身への写像 \(f\) が縮小写像であるとは、ある一つの倍率 \(q<1\) があって、すべての 2 点について \(d(f(x),f(y))\le q\,d(x,y)\) が成り立つことです。バナッハの定理によれば、完備な空間ではこのような写像の不動点 \(x^*\) はちょうど一つで、どの出発点から \(x_{k+1}=f(x_k)\) を反復してもそこへ到達します。

試す：出発点を好きな場所へドラッグし、縮める倍率と回転の角度を変え、ヤコビ行列のノルムが \(q\) 以下の非線形な写像にも切り替えてみてください。

証明は、目で追える計算です。連続するステップの長さは \(d(x_k,x_{k+1})\le q^kd(x_0,x_1)\) と幾何級数的に縮むので、等比級数を足すと軌道はコーシー列になり、完備性がその極限を与えます。同じ和から、答えを知る前に計算できる誤差の上界も得られます。\(q\) を 1 以上にすると、保証は消えます。""",
 [('Fixed-point theorem','不動点定理',r"\begin{aligned}&d(f(x),f(y))\le q\,d(x,y),\ q<1\\&\quad\Longrightarrow\ \exists!\,x^*=f(x^*)\end{aligned}"),
  ('Convergence','収束',r"d(x_k,x^*)\le q^k\,d(x_0,x^*)"),
  ('Computable error bound','計算できる誤差評価',r"d(x_k,x^*)\le\frac{q^k}{1-q}\,d(x_0,x_1)")],
 r'The default map turns the plane by \(35^\circ\) about \(c=(0.35,-0.25)\) and shrinks by \(q=0.8\). From \(x_0=(1.8,1.4)\) the first step has length \(d(x_0,x_1)=1.261\) and the start is \(d(x_0,x^*)=2.197\) from the fixed point \(x^*=c\). After 25 steps \(d(x_{25},x^*)=0.8^{25}\times2.197=0.0083\), while the bound that does not need \(x^*\) gives \(0.8^{25}\times1.261/0.2=0.0238\). To guarantee an error below \(10^{-6}\) the bound asks for 71 steps. The nonlinear map with \(q=0.8\) has its fixed point at \((1.2199,0.4513)\).',
 r'既定の写像は、平面を \(c=(0.35,-0.25)\) のまわりに \(35^\circ\) 回し、\(q=0.8\) 倍に縮めます。\(x_0=(1.8,1.4)\) から始めると、最初のステップの長さは \(d(x_0,x_1)=1.261\) で、出発点と不動点 \(x^*=c\) の距離は \(d(x_0,x^*)=2.197\) です。25 ステップ後には \(d(x_{25},x^*)=0.8^{25}\times2.197=0.0083\) で、\(x^*\) を使わない上界は \(0.8^{25}\times1.261/0.2=0.0238\) です。誤差 \(10^{-6}\) 未満を保証するには、上界から 71 ステップが必要です。\(q=0.8\) の非線形な写像の不動点は \((1.2199,0.4513)\) です。',
 r'Both hypotheses matter. A map with \(d(f(x),f(y))<d(x,y)\) for all \(x\ne y\) but no uniform \(q<1\) can fail to have a fixed point: \(f(x)=x+1/x\) on \([1,\infty)\). And on an incomplete space the limit can be missing: \(f(x)=x/2\) on \((0,1]\). The fixed point of the nonlinear map is found by Newton’s method for display; the orbit itself is computed exactly as written.',
 r'2 つの仮定はどちらも欠かせません。すべての \(x\ne y\) で \(d(f(x),f(y))<d(x,y)\) でも、一様な \(q<1\) がなければ、不動点がないことがあります。例えば \([1,\infty)\) 上の \(f(x)=x+1/x\) です。また完備でない空間では極限が欠けることがあります。例えば \((0,1]\) 上の \(f(x)=x/2\) です。非線形な写像の不動点は表示のためにニュートン法で求めていますが、軌道そのものは式のとおりに計算しています。',
 r'Why can the error bound \(\frac{q^k}{1-q}d(x_0,x_1)\) be computed before the fixed point is known?',r'誤差の上界 \(\frac{q^k}{1-q}d(x_0,x_1)\) を、不動点を知る前に計算できるのはなぜですか？',
 r'It uses only \(q\) and the first step. The distance from \(x_k\) to \(x^*\) is at most the sum of all later steps, \(q^kd(x_0,x_1)+q^{k+1}d(x_0,x_1)+\cdots\), a geometric series whose sum is \(\frac{q^k}{1-q}d(x_0,x_1)\).',
 r'使うのは \(q\) と最初のステップだけだからです。\(x_k\) から \(x^*\) までの距離は、その後のすべてのステップの和 \(q^kd(x_0,x_1)+q^{k+1}d(x_0,x_1)+\cdots\) 以下で、この等比級数の和が \(\frac{q^k}{1-q}d(x_0,x_1)\) です。',
 [c('map','Map','写像',0,1,1,0,[['Rotate and shrink','回して縮める'],['Nonlinear','非線形']]),p('q',r'Lipschitz constant \(q\)',r'リプシッツ定数 \(q\)',0.1,1.1,0.01,0.8),p('theta',r'Turn \(\theta\) (degrees)',r'回転角 \(\theta\)（度）',0,180,1,35),p('x0',r'Start \(x_0\), first coordinate',r'出発点 \(x_0\) の第 1 座標',-2.2,2.2,0.01,1.8),p('y0',r'Start \(x_0\), second coordinate',r'出発点 \(x_0\) の第 2 座標',-2.2,2.2,0.01,1.4),p('n',r'Steps \(n\)',r'ステップ数 \(n\)',5,40,1,25)]),
L('ms-completeness','3. Completeness: one sequence, three metrics','3. 完備性：一つの数列と 3 つの距離',
 r"""A sequence is Cauchy if its terms eventually crowd together: for every \(\varepsilon>0\) there is an \(N\) with \(d(a_m,a_n)<\varepsilon\) whenever \(m,n\ge N\). Every convergent sequence is Cauchy; a space in which every Cauchy sequence converges is complete.

Try: Measure the sums \(1+3+9+\cdots\) with the usual distance and with the 3-adic distance, and see which one makes them crowd together.

The rationals with the usual distance are not: the fractions \(1,\ \tfrac32,\ \tfrac75,\ \tfrac{17}{12},\ \tfrac{41}{29},\dots\), the continued-fraction convergents of \(\sqrt2\), are Cauchy, yet no rational number is their limit, and the real numbers are made precisely to fill such holes.

Whether a sequence is Cauchy depends on the metric, not just on the numbers. Measure the same rationals with the 3-adic distance \(|x-y|_3=3^{-k}\), where \(3^k\) is the power of 3 in \(x-y\), and the sums \(1+3+9+\cdots\), which run off to infinity on the real line, converge to \(-\tfrac12\). In the discrete metric, where distinct points are always 1 apart, only sequences that are eventually constant are Cauchy. Each square below shows all the distances \(d(a_m,a_n)\) at once.""",
 r"""数列がコーシー列であるとは、項がいずれ互いに寄り集まること、つまりどんな \(\varepsilon>0\) に対しても、\(m,n\ge N\) なら \(d(a_m,a_n)<\varepsilon\) となる \(N\) があることです。収束する数列はすべてコーシー列で、すべてのコーシー列が収束する空間を完備といいます。

試す：和 \(1+3+9+\cdots\) を通常の距離と 3 進距離で測り、どちらで項が互いに寄り集まるかを確かめてください。

通常の距離をもつ有理数は完備ではありません。\(\sqrt2\) の連分数の近似分数 \(1,\ \tfrac32,\ \tfrac75,\ \tfrac{17}{12},\ \tfrac{41}{29},\dots\) はコーシー列ですが、その極限になる有理数はなく、実数はまさにこうした穴を埋めるために作られます。

コーシー列かどうかは、数だけでなく距離によって決まります。同じ有理数を 3 進距離 \(|x-y|_3=3^{-k}\)（\(3^k\) は \(x-y\) に含まれる 3 のべき）で測ると、実数直線では無限大へ発散する和 \(1+3+9+\cdots\) が \(-\tfrac12\) に収束します。異なる点がいつも距離 1 にある離散距離では、いずれ一定になる数列だけがコーシー列です。下の各正方形は、すべての距離 \(d(a_m,a_n)\) を一度に表示します。""",
 [('Cauchy sequence','コーシー列',r"\begin{aligned}&\forall\varepsilon>0\ \exists N:\\&\quad\ m,n\ge N\Rightarrow d(a_m,a_n)<\varepsilon\end{aligned}"),
  ('3-adic size','3 進の大きさ',r"|x|_3=3^{-v_3(x)}"),
  ('Strong triangle inequality','強い三角不等式',r"|x-z|_3\le\max\bigl(|x-y|_3,|y-z|_3\bigr)"),
  ('Distance to the 3-adic limit','3 進の極限との差',r"\sum_{k=0}^{n}3^k-\bigl(-\tfrac12\bigr)=\frac{3^{n+1}}{2}")],
 r'For the convergents \(a_n=p_n/q_n\) of \(\sqrt2\), neighbors differ by exactly \(1/(q_nq_{n+1})\) and the terms alternate around \(\sqrt2\), so the tail from \(a_N\) on has diameter \(1/(q_Nq_{N+1})\). With \(\varepsilon=0.01\) the usual distance gives \(N=3\): \(1/(12\times29)=0.0029\), while \(1/(5\times12)=0.0167\) is too big. In the 3-adic metric the same gaps \(1/(q_nq_{n+1})\) have size \(3^{v_3(q_nq_{n+1})}\ge1\), so the terms never settle. For \(a_n=\sum_{k\le n}3^k\), \(|a_n+\tfrac12|_3=3^{-(n+1)}\), so \(N=4\) already works for \(\varepsilon=0.01\), because \(3^{-5}=0.0041\).',
 r'\(\sqrt2\) の近似分数 \(a_n=p_n/q_n\) では、隣り合う項の差はちょうど \(1/(q_nq_{n+1})\) で、項は \(\sqrt2\) の両側に交互に現れます。そのため \(a_N\) から先の尾部の直径は \(1/(q_Nq_{N+1})\) です。\(\varepsilon=0.01\) では通常の距離で \(N=3\) となります。\(1/(12\times29)=0.0029\) ですが、\(1/(5\times12)=0.0167\) では大きすぎるからです。3 進距離では同じ差 \(1/(q_nq_{n+1})\) の大きさが \(3^{v_3(q_nq_{n+1})}\ge1\) なので、項はいつまでも落ち着きません。\(a_n=\sum_{k\le n}3^k\) では \(|a_n+\tfrac12|_3=3^{-(n+1)}\) なので、\(\varepsilon=0.01\) に対して \(3^{-5}=0.0041\) より \(N=4\) で十分です。',
 r'The figure can show only finitely many terms, and no finite picture proves a sequence Cauchy: the gold corner is computed from the terms shown, and the statements about limits come from the proofs, not from the picture. The 3-adic absolute value satisfies the strong (ultrametric) triangle inequality, so a 3-adic sequence is Cauchy as soon as consecutive differences tend to 0, which is false for the usual distance (the harmonic partial sums are a counterexample).',
 r'図に表示できるのは有限個の項だけで、有限の図ではコーシー列であることは証明できません。金色の角は表示した項から計算したもので、極限についての記述は図ではなく証明に基づいています。3 進絶対値は強い三角不等式（超距離不等式）を満たすので、3 進の数列は隣り合う項の差が 0 に近づけばそれだけでコーシー列になります。通常の距離ではこれは成り立ちません（調和級数の部分和が反例です）。',
 r'Is every Cauchy sequence of rationals convergent in \(\mathbb Q\) with the usual metric?',r'通常の距離の \(\mathbb Q\) で、有理数のコーシー列はすべて収束しますか？',
 r'No. The convergents \(1,\tfrac32,\tfrac75,\dots\) of \(\sqrt2\) are Cauchy, but their only possible limit is \(\sqrt2\), which is irrational, so \(\mathbb Q\) is not complete. The real numbers are its completion: every Cauchy sequence of rationals converges in \(\mathbb R\).',
 r'いいえ。\(\sqrt2\) の近似分数 \(1,\tfrac32,\tfrac75,\dots\) はコーシー列ですが、極限になりうるのは無理数の \(\sqrt2\) だけなので、\(\mathbb Q\) は完備ではありません。実数はその完備化で、有理数のコーシー列はすべて \(\mathbb R\) で収束します。',
 [c('seq','Sequence','数列',0,3,1,0,[[r'Convergents of \(\sqrt2\)',r'\(\sqrt2\) の近似分数'],[r'Leibniz sums for \(\pi\)',r'\(\pi\) のライプニッツ和'],[r'\(1+3+9+\cdots\)',r'\(1+3+9+\cdots\)'],['Eventually constant','いずれ一定']]),p('n',r'Terms shown \(N\)',r'表示する項数 \(N\)',6,24,1,16),p('e',r'Tolerance \(\log_{10}\varepsilon\)',r'許容誤差 \(\log_{10}\varepsilon\)',-6,0,0.5,-2)])])
