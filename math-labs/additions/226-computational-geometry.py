# Addition by hand: computational geometry (exec'd by build.py). Lab 2 is 3D.
add_expansion('computational-geometry','Computational geometry: convex hulls, Voronoi diagrams and Delaunay triangulations','計算幾何学：凸包、ボロノイ図、ドロネー三角形分割',r"Computational geometry turns questions about points in the plane, which are extreme, which are close and where the empty spaces lie, into algorithms that answer them in about \(n\log n\) steps, and its three central structures, the convex hull, the Voronoi diagram and the Delaunay triangulation, turn out to be one object seen from a dimension higher.",r"計算幾何学は、平面上の点についての問い、つまりどれが端にあり、どれが近く、空いた場所はどこかという問いを、およそ \(n\log n\) 手で答えるアルゴリズムに変えます。その中心にある三つの構造、凸包、ボロノイ図、ドロネー三角形分割は、一つ上の次元から見ると一つの対象であることがわかります。",'geometry',r"Vectors and determinants, convex sets, graphs and Euler's formula \(V-E+F=2\), sorting and big-O notation",r"ベクトルと行列式、凸集合、グラフとオイラーの公式 \(V-E+F=2\)、整列と O 記法",'D. M. Mount · CMSC 754 Computational Geometry, lecture notes (University of Maryland, 2020)','https://www.cs.umd.edu/class/spring2020/cmsc754/Lects/cmsc754-spring2020-lects.pdf',[
L('cg-hull','1. Convex hulls: gift wrapping, Graham scan and the sorting bound','1. 凸包：ギフト包装法、グラハムの走査、整列による下界',
 r"""The convex hull of a finite set of points is the smallest convex polygon containing them all, the shape a rubber band takes when it snaps around nails driven at the points. Its corners are some of the points, and computing them is the first problem of computational geometry. Everything rests on one primitive, the orientation test: for points \(a,b,c\) the sign of \((b-a)\times(c-a)\) \(=(b_x-a_x)(c_y-a_y)\) \(-(b_y-a_y)(c_x-a_x)\) says whether the turn \(a\to b\to c\) is to the left, to the right, or straight.

Try: Drag any point to change the hull, and press Play to watch the algorithm work.

Gift wrapping (Jarvis, 1973) starts at the leftmost point, which must be on the hull, and wraps a string around the set: from the current corner it tests every other point against the current candidate edge and keeps whichever lies furthest clockwise, so that all points end up on the left. Each corner costs about \(n\) tests, so the total is about \(nh\) for \(h\) hull vertices. That is excellent when \(h\) is small, as for random points in a disc, where \(h\) grows only like \(n^{1/3}\), but quadratic when every point is on the hull.

The Graham scan (1972) first sorts the points by angle around the lowest point, then walks through them keeping the hull so far on a stack; whenever the last three points make a right turn the middle one cannot be a corner and is popped. Each point is pushed once and popped at most once, so after the \(O(n\log n)\) sort the scan takes linear time, whatever \(h\) is.

No algorithm can do better in general, by a reduction from sorting: put the numbers \(x_1,\dots,x_n\) on the parabola as \((x_i,x_i^2)\). Every one is a hull vertex, and walking round the hull from the leftmost lists them in increasing order, so a hull algorithm faster than \(n\log n\) would sort faster than the \(\log_2 n!\) comparisons any comparison sort needs. Chan's algorithm (1996) reaches the output-sensitive optimum \(O(n\log h)\).""",
 r"""有限個の点の凸包とは、それらをすべて含む最小の凸多角形で、点に打った釘のまわりで輪ゴムがはじけたときの形です。その角は点のいくつかで、それを求めることが計算幾何学の最初の問題です。すべては一つの基本操作、向きの判定に基づきます。点 \(a,b,c\) について \((b-a)\times(c-a)\) \(=(b_x-a_x)(c_y-a_y)\) \(-(b_y-a_y)(c_x-a_x)\) の符号が、\(a\to b\to c\) の曲がり方が左か右かまっすぐかを教えます。

試す：どの点もドラッグして凸包を変えられます。再生を押すとアルゴリズムの動きを見られます。

ギフト包装法（ジャービス、1973 年）は、凸包に必ず含まれる最も左の点から始め、点の集合のまわりにひもを巻きつけます。現在の角から、ほかのすべての点を現在の候補の辺と比べ、最も時計回りにある点を残すので、最後にはすべての点が左側にきます。角一つにおよそ \(n\) 回の判定がかかるので、凸包の頂点が \(h\) 個なら合計はおよそ \(nh\) です。円板内の無作為な点のように \(h\) が \(n^{1/3}\) 程度でしか増えないときにはとても速いのですが、すべての点が凸包上にあると 2 乗になります。

グラハムの走査（1972 年）は、まず最も下の点のまわりの角度で点を整列し、それまでの凸包をスタックに保ちながら順にたどります。最後の三点が右に曲がるたびに、真ん中の点は角になりえないので取り除きます。どの点も一度だけ積まれ、高々一度だけ取り除かれるので、\(O(n\log n)\) の整列のあとの走査は \(h\) によらず線形時間です。

一般にはこれより速いアルゴリズムはありません。整列からの帰着があるからです。数 \(x_1,\dots,x_n\) を放物線上の点 \((x_i,x_i^2)\) として置くと、どれも凸包の頂点で、最も左の点から凸包を一周すると小さい順に並びます。ですから \(n\log n\) より速い凸包のアルゴリズムがあれば、どの比較ソートにも必要な \(\log_2 n!\) 回の比較より速く整列できてしまいます。チャンのアルゴリズム（1996 年）は出力に応じた最適な \(O(n\log h)\) に達します。""",
 [('Orientation test','向きの判定',r"\begin{aligned}&\operatorname{orient}(a,b,c)\\&\quad=\det\begin{pmatrix}b_x-a_x&c_x-a_x\\ b_y-a_y&c_y-a_y\end{pmatrix}\end{aligned}"),
  ('Running times','計算時間',r"\begin{aligned}T_{\text{wrap}}&=O(nh)\\T_{\text{Graham}}&=O(n\log n)\end{aligned}"),
  ('Sorting bound','整列による下界',r"\log_2 n!=n\log_2 n-O(n)")],
 r"For \(a=(0,0)\), \(b=(2,1)\), \(c=(1,3)\) the orientation is \(2\cdot3-1\cdot1=5>0\), a left turn, so \(b\) can sit on a counterclockwise hull between \(a\) and \(c\). With \(16\) random points in a disc of which \(h=7\) are hull vertices, gift wrapping makes \(7\cdot14=98\) orientation tests, about the same as Graham's \(16\log_2 16=64\) plus its scan. With \(16\) points on a circle every point is a vertex and gift wrapping needs \(16\cdot14=224\) tests.",
 r"\(a=(0,0)\)、\(b=(2,1)\)、\(c=(1,3)\) では向きは \(2\cdot3-1\cdot1=5>0\) で左に曲がるので、\(b\) は反時計回りの凸包上で \(a\) と \(c\) の間に来られます。円板内の無作為な \(16\) 点で凸包の頂点が \(h=7\) 個なら、ギフト包装法の向きの判定は \(7\cdot14=98\) 回で、グラハムの \(16\log_2 16=64\) に走査を加えたものとほぼ同じです。円周上の \(16\) 点ではどの点も頂点で、ギフト包装法には \(16\cdot14=224\) 回の判定が必要です。",
 r"The orientation test must be computed exactly, or with care, for nearly collinear points: rounding errors can make a hull algorithm produce a nonconvex polygon or loop forever. Collinear points on a hull edge are dropped here. The lower bound holds for algorithms that compare and test signs of polynomials (algebraic decision trees), the model in which sorting needs \(\Omega(n\log n)\).",
 r"ほぼ一直線上の点については、向きの判定を正確に、あるいは注意して計算しなければなりません。丸め誤差によって凸包のアルゴリズムが凸でない多角形を返したり、終わらなくなったりすることがあります。ここでは凸包の辺上の一直線上の点は省きます。下界は、比較と多項式の符号の判定を行うアルゴリズム（代数的決定木）についてのもので、そのモデルでは整列に \(\Omega(n\log n)\) が必要です。",
 'Why must the leftmost point be a vertex of the convex hull?','最も左の点が凸包の頂点でなければならないのはなぜですか？',
 r"A vertical line through it has every other point on its right (or on it, above or below). The line is a supporting line of the set, so the point is extreme: it cannot be a convex combination of other points, all of which have larger \(x\) (ties broken by the lowest \(y\)).",
 r"その点を通る鉛直線に対して、ほかの点はすべて右側（またはその線上の上か下）にあります。この線は集合の支持線なので、その点は端点です。ほかの点はすべて \(x\) が大きい（等しければ \(y\) が小さい方を選ぶ）ので、それらの凸結合にはなりえません。",
 [c('alg','Algorithm','アルゴリズム',0,1,1,0,[['Gift wrapping','ギフト包装法'],['Graham scan','グラハムの走査']]),c('set','Point set','点集合',0,2,1,0,[['Random in a disc','円板内に無作為'],['On a circle','円周上'],['On a parabola','放物線上']]),p('n',r'Points \(n\)',r'点の数 \(n\)',5,40,1,16),p('seed','Random seed','乱数の種',1,30,1,1)]),
L('cg-delaunay','2. Voronoi and Delaunay as duals, and the lift to a paraboloid','2. 双対としてのボロノイ図とドロネー三角形分割、放物面への持ち上げ',
 r"""Given sites \(p_1,\dots,p_n\) in the plane, the Voronoi cell of \(p_i\) is the set of points closer to \(p_i\) than to any other site: an intersection of half-planes bounded by perpendicular bisectors, so a convex polygon. The cells tile the plane, and the Voronoi diagram is the network of their edges.

Try: Drag the sites in the flat view, and drag the gold probe to choose a triangle whose plane and circle are shown.

Three cells meet at each Voronoi vertex, which is equidistant from three sites and so is the center of a circle through them that contains no site inside: an empty circle. Joining two sites whenever their cells share an edge gives the dual graph, the Delaunay triangulation (Delaunay, 1934). Its triangles are exactly those whose circumcircles are empty.

Euler's formula fixes its size: with \(h\) sites on the convex hull there are \(2n-2-h\) triangles and \(3n-3-h\) edges, so both structures have linear size. Among all triangulations of the sites, the Delaunay one maximizes the smallest angle, which is why it is the standard mesh for finite elements and for interpolating scattered data.

The cleanest way to see all of this is to lift each site to the paraboloid \(z=x^2+y^2\). A non-vertical plane \(z=\alpha x+\beta y+\gamma\) meets the paraboloid in a curve whose shadow on the plane is the circle \(x^2+y^2=\alpha x+\beta y+\gamma\), and a site lies inside that circle exactly when its lift lies below the plane. So a triangle has an empty circumcircle exactly when the plane through its three lifted vertices has all other lifted points above it, that is, when it is a face of the lower convex hull of the lifted points.

The Delaunay triangulation is the shadow of a convex hull in three dimensions, and any three-dimensional hull algorithm computes it in \(O(n\log n)\) time; Fortune's sweep line computes the Voronoi diagram directly in the same time.""",
 r"""平面上の点 \(p_1,\dots,p_n\) が与えられたとき、\(p_i\) のボロノイ領域とは、ほかのどの点よりも \(p_i\) に近い点の集合です。垂直二等分線を境界とする半平面の共通部分なので、凸多角形です。領域は平面を敷き詰め、ボロノイ図はそれらの辺の網目です。

試す：平らな図で点をドラッグし、金色の探り針をドラッグして、平面と円を表示する三角形を選んでください。

ボロノイ図の各頂点では三つの領域が出会い、そこは三つの点から等距離なので、それらを通り内部に点を含まない円、つまり空の円の中心です。二つの点の領域が辺を共有するたびにそれらを結ぶと双対グラフが得られ、それがドロネー三角形分割（ドロネー、1934 年）です。その三角形は、外接円が空であるような三角形とちょうど一致します。

大きさはオイラーの公式で決まります。凸包上に \(h\) 個の点があれば、三角形は \(2n-2-h\) 個、辺は \(3n-3-h\) 本で、どちらの構造も大きさは線形です。点のあらゆる三角形分割の中で、ドロネー三角形分割は最小の角を最大にします。有限要素法や散らばったデータの補間で標準の網目として使われるのはそのためです。

これらすべてを最もすっきり見る方法は、各点を放物面 \(z=x^2+y^2\) の上に持ち上げることです。鉛直でない平面 \(z=\alpha x+\beta y+\gamma\) は放物面と曲線で交わり、その平面への影は円 \(x^2+y^2=\alpha x+\beta y+\gamma\) です。点がその円の内部にあるのは、持ち上げた点が平面より下にあるときちょうどです。ですから三角形の外接円が空であるのは、持ち上げた三頂点を通る平面がほかの持ち上げた点をすべて上に見るとき、つまりその三角形が持ち上げた点の下側凸包の面であるときちょうどです。

ドロネー三角形分割は 3 次元の凸包の影であり、3 次元の凸包のアルゴリズムなら何でも \(O(n\log n)\) の時間でそれを計算できます。フォーチュンの掃引線法はボロノイ図を同じ時間で直接計算します。""",
 [('Voronoi cell','ボロノイ領域',r"\mathrm{Vor}(p_i)=\{x:\ |x-p_i|\le|x-p_j|\ \forall j\}"),
  ('Lift to the paraboloid','放物面への持ち上げ',r"(x,y)\mapsto(x,y,x^2+y^2)"),
  ('Inside a circle','円の内部の判定',r"\begin{aligned}&x^2+y^2<\alpha x+\beta y+\gamma\\&\quad\iff \text{lift below the plane}\end{aligned}"),
  ('Number of triangles','三角形の個数',r"\#\triangle=2n-2-h")],
 r"The sites \((0,0)\), \((2,0)\), \((0,2)\) lift to heights \(0\), \(4\), \(4\). The plane through the lifts is \(z=2x+2y\), so \(\alpha=\beta=2\) and \(\gamma=0\): the circle has center \((1,1)\) and radius \(\sqrt{0+1+1}=\sqrt2\), which is indeed the circumcircle. The site \((1.5,1.5)\) lifts to \(4.5\), below the plane's \(6\), so it lies inside the circle and the triangle is not Delaunay once that site is added.",
 r"点 \((0,0)\)、\((2,0)\)、\((0,2)\) は高さ \(0\)、\(4\)、\(4\) に持ち上がります。持ち上げた点を通る平面は \(z=2x+2y\) なので \(\alpha=\beta=2\)、\(\gamma=0\) で、円の中心は \((1,1)\)、半径は \(\sqrt{0+1+1}=\sqrt2\) となり、確かに外接円です。点 \((1.5,1.5)\) は \(4.5\) に持ち上がり、平面の高さ \(6\) より下なので円の内部にあり、この点を加えるとこの三角形はドロネー三角形ではなくなります。",
 r"When four or more sites lie on one empty circle the Delaunay triangulation is not unique (the lifted points then share a face that is not a triangle), and any triangulation of that face is valid. The paraboloid is drawn raised above the plane of the sites and scaled vertically; heights are only compared, so this changes nothing. Voronoi edges of hull sites are rays and are cut off at the frame.",
 r"四つ以上の点が一つの空の円の上にあると、ドロネー三角形分割は一意ではありません（そのとき持ち上げた点は三角形でない面を共有し）、その面のどの三角形分割も正しいものです。放物面は点の平面より上に浮かせ、縦に縮尺を変えて描いています。高さは比べるだけなので、これで何も変わりません。凸包上の点のボロノイ図の辺は半直線で、枠で切っています。",
 'Why is every vertex of the Voronoi diagram the center of an empty circle?','ボロノイ図のどの頂点も空の円の中心であるのはなぜですか？',
 r"A Voronoi vertex lies on the boundary of three cells, so it is at the same distance \(r\) from three sites and no site is closer, since otherwise the vertex would belong to that site's cell. The circle of radius \(r\) around it passes through the three sites and has no site inside.",
 r"ボロノイ図の頂点は三つの領域の境界上にあるので、三つの点から同じ距離 \(r\) にあり、それより近い点はありません。もしあれば、その頂点はその点の領域に属してしまいます。頂点のまわりの半径 \(r\) の円は三つの点を通り、内部に点を含みません。",
 [p('n',r'Sites \(n\)',r'点の数 \(n\)',4,24,1,12),p('seed','Random seed','乱数の種',1,30,1,3),c('view','Show','表示',0,2,1,0,[['Both','両方'],['Delaunay','ドロネー'],['Voronoi','ボロノイ']])]),
L('cg-nearest','3. Nearest neighbors and point location from the Voronoi diagram','3. ボロノイ図による最近傍探索と点の位置決定',
 r"""The Voronoi diagram is the answer to every nearest-neighbor question asked in advance. To find the site nearest a query point \(q\), the post office closest to a house or the cell tower that should carry a call, it is enough to know which Voronoi cell contains \(q\): a point-location problem in a planar subdivision with \(O(n)\) edges.

Try: Drag the query point and watch the shaded cell and the walk, or switch to the empty-circle question.

A brute-force search computes \(n\) distances per query. With the diagram preprocessed into a search structure, Kirkpatrick's hierarchy of coarser triangulations (1983) or a randomized trapezoidal map, each query takes \(O(\log n)\) time after \(O(n\log n)\) preparation and \(O(n)\) space.

A simpler method shows why the Delaunay graph is the right graph for this. Start at any site and repeatedly move to the neighbor closest to \(q\), stopping when no neighbor is closer. On an arbitrary graph such a greedy walk can get stuck at a local minimum, but on the Delaunay graph it cannot: if the current site \(p\) is not the nearest, the segment from \(p\) toward \(q\) leaves \(p\)'s Voronoi cell through an edge shared with a neighbor that is strictly closer to \(q\). The walk therefore always ends at the true nearest site, and for random sites it takes about \(\sqrt n\) steps.

The same diagram answers questions about empty space. The largest empty circle among the sites, centered inside their convex hull, is the best place for a new shop far from all competitors or the safest point in a minefield. Its center must be a Voronoi vertex (or a point where a Voronoi edge crosses the hull), because a circle that touches fewer than three sites can be moved to grow, so only the \(2n-2-h\) vertices need to be checked. Every cell has on average fewer than six neighbors, since the Delaunay graph has fewer than \(3n\) edges.""",
 r"""ボロノイ図は、あらかじめ問われるすべての最近傍の問いへの答えです。問い合わせ点 \(q\) に最も近い点、たとえば家に最も近い郵便局や、通話を受けもつべき基地局を見つけるには、\(q\) を含むボロノイ領域がわかれば十分です。これは \(O(n)\) 本の辺をもつ平面分割の中の点位置決定問題です。

試す：問い合わせ点をドラッグして網掛けの領域と歩みを見てください。空の円の問いに切り替えることもできます。

総当たりの探索では問い合わせごとに \(n\) 個の距離を計算します。ボロノイ図を探索構造、たとえばカークパトリックの粗い三角形分割の階層（1983 年）や無作為な台形分割に前処理しておけば、\(O(n\log n)\) の準備と \(O(n)\) の記憶量のあと、各問い合わせは \(O(\log n)\) の時間で済みます。

もっと簡単な方法から、なぜドロネーのグラフがこの目的にふさわしいかがわかります。どの点から始めてもよく、\(q\) に最も近い隣の点へ繰り返し移り、それより近い隣がなくなったら止まります。一般のグラフではこのような貪欲な歩みは局所的な最小で行き詰まることがありますが、ドロネーのグラフではそうなりません。現在の点 \(p\) が最も近い点でなければ、\(p\) から \(q\) に向かう線分は \(p\) のボロノイ領域を、\(q\) により近い隣と共有する辺を通って出ていくからです。ですから歩みは必ず本当に最も近い点で終わり、無作為な点ではおよそ \(\sqrt n\) 歩かかります。

同じ図は空いた場所についての問いにも答えます。点の凸包の内部に中心をもつ最大の空の円は、すべての競合から離れた新しい店の場所や、地雷原で最も安全な点にあたります。三つより少ない点にしか触れない円は動かして大きくできるので、その中心はボロノイ図の頂点（またはボロノイ図の辺が凸包と交わる点）でなければならず、\(2n-2-h\) 個の頂点だけを調べれば十分です。ドロネーのグラフの辺は \(3n\) 本より少ないので、各領域の隣の数は平均して六つより少なくなります。""",
 [('Nearest site','最も近い点',r"\mathrm{NN}(q)=p_i\iff q\in\mathrm{Vor}(p_i)"),
  ('Step of the walk','歩みの一歩',r"p\to\arg\min_{p'\in N(p)}|p'-q|"),
  ('Cost with preprocessing','前処理をしたときの費用',r"\text{query } O(\log n),\ \text{space } O(n)"),
  ('Average number of neighbors','隣の数の平均',r"\bar d=\frac{2(3n-3-h)}{n}<6")],
 r"With \(n=30\) random sites and \(h=8\) on the hull, the Delaunay graph has \(3\cdot30-3-8=79\) edges, so the average site has \(2\cdot79/30\approx5.3\) neighbors. A greedy walk from a corner of the cloud to a query in the opposite corner typically takes \(4\) to \(6\) steps and computes about \(30\) distances, no fewer than brute force at this size; its advantage appears for large \(n\), where it costs about \(\sqrt n\) steps of constant work each.",
 r"\(n=30\) 個の無作為な点のうち \(h=8\) 個が凸包上にあれば、ドロネーのグラフの辺は \(3\cdot30-3-8=79\) 本なので、点の隣の数は平均 \(2\cdot79/30\approx5.3\) です。点の集まりの一つの隅から反対側の隅にある問い合わせ点への貪欲な歩みは、ふつう \(4\) から \(6\) 歩で、約 \(30\) 個の距離を計算します。この大きさでは総当たりより少なくはなりませんが、\(n\) が大きいと利点が現れ、一歩あたり定数の手間でおよそ \(\sqrt n\) 歩で済みます。",
 r"The greedy walk is guaranteed only on the Delaunay graph; on a different triangulation it can stop at a site that is not the nearest. Its \(\sqrt n\) step count is an average for random sites, not a worst-case bound. The empty-circle search here checks Voronoi vertices inside the hull and ignores the rarer case of a center on the hull boundary.",
 r"貪欲な歩みが保証されるのはドロネーのグラフの上だけで、別の三角形分割では最も近くない点で止まることがあります。\(\sqrt n\) という歩数は無作為な点についての平均で、最悪の場合の上界ではありません。ここでの空の円の探索は凸包の内部にあるボロノイ図の頂点を調べ、中心が凸包の境界上にあるまれな場合は無視しています。",
 'Why can the greedy walk on the Delaunay graph never stop at the wrong site?','ドロネーのグラフ上の貪欲な歩みが、間違った点で止まることがないのはなぜですか？',
 r"If \(q\) is not in the Voronoi cell of the current site \(p\), the segment from \(p\) to \(q\) leaves that cell through an edge shared with some site \(p'\). Points beyond that edge are closer to \(p'\) than to \(p\), and \(q\) is beyond it, so \(|p'-q|<|p-q|\). Since \(p'\) is a Delaunay neighbor of \(p\), the walk can always improve until it reaches the cell containing \(q\).",
 r"\(q\) が現在の点 \(p\) のボロノイ領域に含まれなければ、\(p\) から \(q\) への線分はある点 \(p'\) と共有する辺を通ってその領域を出ます。その辺の向こうの点は \(p\) より \(p'\) に近く、\(q\) はその向こうにあるので \(|p'-q|<|p-q|\) です。\(p'\) は \(p\) のドロネーの隣なので、歩みは \(q\) を含む領域に着くまで必ず改善できます。",
 [p('n',r'Sites \(n\)',r'点の数 \(n\)',5,50,1,30),p('seed','Random seed','乱数の種',1,30,1,1),c('mode','Question','問い',0,1,1,0,[['Nearest site to the query','問い合わせ点に最も近い点'],['Largest empty circle','最大の空の円']])])])
