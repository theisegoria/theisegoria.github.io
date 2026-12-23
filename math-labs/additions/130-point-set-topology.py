# Addition by hand: point-set topology (exec'd by build.py). Lab 3 is 3D.
add_expansion('point-set-topology','Topology: open sets, compactness and connectedness','位相空間論：開集合・コンパクト性・連結性',r"""Topology keeps only what survives continuous deformation, and its basic vocabulary is the open set. A topology on a set \(X\) is a family \(\mathcal T\) of subsets, called open, that contains \(\varnothing\) and \(X\) and is closed under arbitrary unions and finite intersections; a set is closed when its complement is open.

In a metric space the open sets are the unions of open balls \(B(x,r)=\{y:d(x,y)<r\}\), and two metrics that produce the same open sets, such as the Euclidean distance and the maximum of the coordinate differences in \(\mathbb R^2\), are indistinguishable to topology. A map \(f:X\to Y\) is continuous exactly when the preimage of every open set is open, and a homeomorphism is a continuous bijection whose inverse is continuous. Everything that follows is phrased in these terms, which is why it works for spaces with no distance at all.

Two properties carry most of the weight. A space is compact when every open cover, every family of open sets whose union is the whole space, has a finite subfamily that still covers. In \(\mathbb R^n\) the Heine–Borel theorem identifies the compact sets as the closed and bounded ones, and compactness is what makes a continuous real function attain its maximum, makes a continuous function on a closed interval uniformly continuous, and supplies the Lebesgue number of a cover.

A space is connected when it cannot be split into two disjoint non-empty open sets, and path connected when any two points are joined by a continuous path \(\gamma:[0,1]\to X\). Path connected spaces are connected, because \([0,1]\) is connected and continuous images of connected sets are connected, but the converse fails. Finally, new spaces are built by gluing: if \(\sim\) is an equivalence relation on \(X\), the quotient \(X/{\sim}\) gets the topology in which a set is open exactly when its preimage in \(X\) is open. Gluing the edges of a square in different patterns gives the cylinder, the Möbius band, the torus and the Klein bottle.

The experiments extract a finite subcover from an open cover of \([0,1]\) and watch the same construction fail on \((0,1)\), take apart the topologist's sine curve, which is connected but not path connected, and glue a square in three dimensions while a small disc around a point is carried across the seam.""",r"""位相幾何学は、連続的な変形で変わらないものだけを扱います。その基本の語彙が開集合です。集合 \(X\) 上の位相とは、開集合と呼ぶ部分集合の族 \(\mathcal T\) で、\(\varnothing\) と \(X\) を含み、任意個の和集合と有限個の共通部分について閉じているもののことです。補集合が開集合である集合を閉集合といいます。

距離空間では、開集合とは開球 \(B(x,r)=\{y:d(x,y)<r\}\) の和集合のことです。\(\mathbb R^2\) のユークリッド距離と、座標の差の最大値による距離のように、同じ開集合を生む二つの距離は、位相の立場からは区別できません。写像 \(f:X\to Y\) が連続であるのは、どの開集合の逆像も開集合であるとき、かつそのときに限ります。同相写像とは、連続な全単射で逆写像も連続なもののことです。以下の話はすべてこの言葉で述べられるので、距離をまったくもたない空間にも通用します。

とくに重要なのは二つの性質です。空間がコンパクトであるとは、どの開被覆、つまり和集合が空間全体になる開集合のどの族も、なお全体を覆う有限個の部分族をもつことです。\(\mathbb R^n\) では、ハイネ・ボレルの定理により、コンパクト集合とは有界閉集合のことです。コンパクト性があるからこそ、連続な実数値関数は最大値をとり、閉区間上の連続関数は一様連続になり、被覆にはルベーグ数が存在します。

空間が連結であるとは、交わらない空でない二つの開集合に分けられないことで、弧状連結であるとは、どの 2 点も連続な道 \(\gamma:[0,1]\to X\) で結べることです。\([0,1]\) は連結で、連結集合の連続像は連結なので、弧状連結な空間は連結ですが、逆は成り立ちません。最後に、新しい空間は貼り合わせで作られます。\(\sim\) が \(X\) 上の同値関係なら、商空間 \(X/{\sim}\) には、\(X\) での逆像が開集合であるような集合をちょうど開集合とする位相を入れます。正方形の辺をさまざまな仕方で貼り合わせると、円柱面、メビウスの帯、トーラス、クラインの壺が得られます。

ここでの実験では、\([0,1]\) の開被覆から有限部分被覆を取り出し、同じ手順が \((0,1)\) では失敗する様子を見ます。次に、連結だが弧状連結ではない位相幾何学者の正弦曲線を分解し、最後に、正方形を 3 次元で貼り合わせながら、点のまわりの小さな円板が継ぎ目を越えていく様子を追います。""",'geometry','Sets and functions, sequences and their limits, open and closed intervals, distance in the plane (metric spaces help but are not required)','集合と写像、数列とその極限、開区間と閉区間、平面の距離（距離空間を知っていると役に立ちますが、必須ではありません）','MIT OpenCourseWare · 18.901 Introduction to Topology','https://ocw.mit.edu/courses/18-901-introduction-to-topology-fall-2004/',[
L('top-heine-borel','1. Compactness: finite subcovers and Heine–Borel','1. コンパクト性：有限部分被覆とハイネ・ボレルの定理',
 r"""Give every point \(x\) of the set an open interval \(U_x=(x-\delta(x),\,x+\delta(x))\) with radius \(\delta(x)=sx+\varepsilon\). These intervals form an open cover, and the question is whether finitely many of them already cover.

Try: Press Build the cover to watch the members arrive one by one.

The figure finds out by walking from the right end toward 0: each new member is the one centered as far left as possible while still containing the left end \(L_k\) of the previous member, with an overlap of a fifth of that member's radius, \(R_{k+1}=L_k+\delta_k/5\). The centers then obey \(x_{k+1}=\rho x_k-\tfrac{9\varepsilon}{5(1+s)}\) with \(\rho=\tfrac{1-0.8s}{1+s}<1\).

For \([0,1]\) with \(\varepsilon>0\) the walk stops after finitely many steps, because the member around 0 has positive radius. With \(\varepsilon=0\) the centers shrink geometrically, \(x_k=x_0\rho^k\), and never reach 0. On \((0,1)\) that is an open cover with no finite subcover, which is exactly why \((0,1)\) is not compact; on \([0,1]\) it is not a cover at all, because \(U_0\) is empty. The right-hand panel shows the members on a logarithmic scale, where the failure is a staircase that never ends.""",
 r"""集合の各点 \(x\) に、半径 \(\delta(x)=sx+\varepsilon\) の開区間 \(U_x=(x-\delta(x),\,x+\delta(x))\) を割り当てます。これらの区間は開被覆をなし、問題は、そのうち有限個ですでに覆えるかどうかです。

試す：「被覆を組み立てる」を押すと、開集合が一つずつ加わる様子を見られます。

図は右端から 0 に向かって進みながらそれを確かめます。新しい開集合としては、直前の開集合の左端 \(L_k\) を含みながら、中心ができるだけ左にあるものを選び、重なりをその開集合の半径の 5 分の 1 とします。つまり \(R_{k+1}=L_k+\delta_k/5\) です。このとき中心は \(x_{k+1}=\rho x_k-\tfrac{9\varepsilon}{5(1+s)}\)、\(\rho=\tfrac{1-0.8s}{1+s}<1\) に従います。

\([0,1]\) で \(\varepsilon>0\) なら、0 のまわりの開集合が正の半径をもつので、有限回の手順で止まります。\(\varepsilon=0\) では中心は \(x_k=x_0\rho^k\) と等比的に縮み、決して 0 に届きません。\((0,1)\) ではこれは有限部分被覆をもたない開被覆で、まさにこれが \((0,1)\) がコンパクトでない理由です。\([0,1]\) では \(U_0\) が空なので、そもそも被覆になっていません。右の図は開集合を対数目盛りで描いたもので、失敗は終わりのない階段として見えます。""",
 [('Compactness','コンパクト性',r"\begin{aligned}K\ \text{compact}\iff{}&\text{every open cover of }K\\&\text{ has a finite subcover}\end{aligned}"),
  ('Heine–Borel theorem','ハイネ・ボレルの定理',r"\begin{aligned}&K\subset\mathbb R^n\ \text{compact}\\&\quad\iff K\ \text{closed and bounded}\end{aligned}"),
  ('Cover by intervals','区間による被覆',r"\begin{aligned}U_x&=(x-\delta(x),\,x+\delta(x))\\\delta(x)&=sx+\varepsilon\end{aligned}"),
  ('Centers of the members','開集合の中心',r"\begin{aligned}x_{k+1}&=\rho x_k-\frac{9\varepsilon}{5(1+s)}\\\rho&=\frac{1-0.8s}{1+s}\end{aligned}")],
 r"Take \(s=0.3\), \(\varepsilon=0\) on \((0,1)\). Then \(U_x=(0.7x,\,1.3x)\), and every point \(y\in(0,1)\) lies in its own \(U_y\), so the family is an open cover. Any finitely many members \(U_{x_1},\dots,U_{x_n}\) have left ends \(0.7x_i\ge0.7m\), where \(m=\min x_i>0\), so the points of \((0,0.7m]\) are missed: no finite subcover exists. Now take \(\varepsilon=0.01\) on \([0,1]\): the walk gives \(\rho=\tfrac{0.76}{1.3}\approx0.585\), and it stops after 7 members, the last one containing 0.",
 r"\((0,1)\) 上で \(s=0.3\)、\(\varepsilon=0\) とします。すると \(U_x=(0.7x,\,1.3x)\) で、\((0,1)\) のどの点 \(y\) も自分の \(U_y\) に入るので、この族は開被覆です。有限個の \(U_{x_1},\dots,U_{x_n}\) の左端は、\(m=\min x_i>0\) として \(0.7x_i\ge0.7m\) なので、\((0,0.7m]\) の点を取りこぼします。有限部分被覆は存在しません。次に \([0,1]\) 上で \(\varepsilon=0.01\) とすると、手順は \(\rho=\tfrac{0.76}{1.3}\approx0.585\) となり、7 個目の開集合で止まります。最後の開集合が 0 を含みます。",
 r"The walk is one way of choosing a finite subcover, not the smallest one, and the count it reports depends on the overlap rule. Heine–Borel is a theorem about \(\mathbb R^n\): in a general metric space closed and bounded sets need not be compact (the closed unit ball of an infinite-dimensional Hilbert space is not), and compactness is then equivalent to being complete and totally bounded. Compactness is about every open cover; one cover with a finite subcover proves nothing.",
 r"この手順は有限部分被覆の選び方の一つにすぎず、最小のものではありません。表示する個数は重なりの決め方によります。ハイネ・ボレルの定理は \(\mathbb R^n\) についての定理です。一般の距離空間では有界閉集合がコンパクトとは限らず（無限次元ヒルベルト空間の閉単位球はコンパクトではありません）、コンパクト性は完備かつ全有界であることと同値になります。コンパクト性はすべての開被覆についての条件で、有限部分被覆をもつ被覆が一つあっても何も証明できません。",
 'Why does every open cover of \\([0,1]\\) need a member that contains an interval \\([0,r)\\)?','\\([0,1]\\) のどの開被覆にも、区間 \\([0,r)\\) を含む開集合が必要なのはなぜですか？',
 r"Some member must contain the point 0, and that member is open in \([0,1]\), so it contains all points within some distance \(r>0\) of 0, that is \([0,r)\). After that, the rest \([r/2,1]\) is covered with a positive minimum radius to spare, and finitely many members suffice.",
 r"どれかの開集合が点 0 を含まなければならず、その開集合は \([0,1]\) で開いているので、0 から距離 \(r>0\) 以内の点、つまり \([0,r)\) をすべて含みます。そのあとの残り \([r/2,1]\) は正の最小半径の余裕をもって覆えるので、有限個で足ります。",
 [c('cl','Set','集合',0,1,1,0,[[r'Closed \([0,1]\)',r'閉区間 \([0,1]\)'],[r'Open \((0,1)\)',r'開区間 \((0,1)\)']]),p('s',r'Relative radius \(s\)',r'相対半径 \(s\)',0.1,0.6,0.05,0.3),p('eps',r'Floor \(\varepsilon\) of the radius',r'半径の下限 \(\varepsilon\)',0,0.1,0.0005,0.01)]),
L('top-sine-curve','2. Connected but not path connected: the topologist\'s sine curve','2. 連結だが弧状連結でない：位相幾何学者の正弦曲線',
 r"""Let \(G=\{(x,\sin\frac1x):0<x\le1\}\) and \(S=G\cup(\{0\}\times[-1,1])\). The graph \(G\) is connected, as the continuous image of the interval \((0,1]\). Every point \((0,y_0)\) of the bar is a limit of points of \(G\): the equation \(\sin\theta=y_0\) has solutions \(\theta_m\to\infty\), so the points \((1/\theta_m,\,y_0)\) of \(G\) converge to \((0,y_0)\). Hence \(S\) is the closure of \(G\), and since any set lying between a connected set and its closure is connected, \(S\) is connected.

Try: Drag the gold tip of the path toward the bar and watch the peaks pile up; drag the orange point on the bar and shrink the square neighborhood around it, and the zoom keeps finding arcs of \(G\) inside.

Yet no path in \(S\) joins a point of \(G\) to the bar. Such a path would have to make its \(x\) coordinate tend to 0 at some moment \(t^*\), and then its height \(\sin(1/x(t))\) would sweep between \(+1\) and \(-1\) infinitely often as \(t\to t^*\), so it would have no limit and the path could not be continuous. The strip below plots the height of the path against time with the band it would need to stay in.""",
 r"""\(G=\{(x,\sin\frac1x):0<x\le1\}\)、\(S=G\cup(\{0\}\times[-1,1])\) とします。グラフ \(G\) は区間 \((0,1]\) の連続像なので連結です。棒のどの点 \((0,y_0)\) も \(G\) の点の極限です。方程式 \(\sin\theta=y_0\) には \(\theta_m\to\infty\) となる解があるので、\(G\) の点 \((1/\theta_m,\,y_0)\) は \((0,y_0)\) に収束します。したがって \(S\) は \(G\) の閉包で、連結集合とその閉包のあいだにある集合は連結なので、\(S\) は連結です。

試す：道の金色の先端を棒に向かってドラッグし、山が積み重なる様子を見てください。棒の上のオレンジの点をドラッグし、そのまわりの正方形の近傍を小さくしても、拡大図の中には必ず \(G\) の弧が見つかります。

それでも、\(G\) の点と棒を結ぶ道は \(S\) の中にありません。そのような道があれば、ある時刻 \(t^*\) で \(x\) 座標が 0 に近づき、そのとき高さ \(\sin(1/x(t))\) は \(t\to t^*\) で \(+1\) と \(-1\) のあいだを無限回往復するので、極限をもたず、道は連続になりえません。下の帯状の図は、道の高さを時間に対して描き、とどまるべき帯と並べたものです。""",
 [('Curve and bar','曲線と棒',r"\begin{aligned}S&=\overline G=G\cup\bigl(\{0\}\times[-1,1]\bigr)\\G&=\Bigl\{\bigl(x,\sin\tfrac1x\bigr):0<x\le1\Bigr\}\end{aligned}"),
  ('Closure stays connected','閉包も連結',r"\begin{aligned}&A\subset B\subset\overline A,\ A\ \text{connected}\\&\quad\Rightarrow\ B\ \text{connected}\end{aligned}"),
  ('Path toward the bar','棒へ向かう道',r"\gamma(t)=\Bigl(1-t,\ \sin\frac1{1-t}\Bigr)"),
  ('Peaks and troughs','山と谷',r"\sin\tfrac1x=\pm1\iff \tfrac1x=\tfrac\pi2+\pi m")],
 r"Take the bar point \((0,0)\) and the square neighborhood \(|x|<0.1\), \(|y|<0.1\). The graph crosses \(y=0\) where \(1/x=m\pi\), and the largest such \(x\) below \(0.1\) comes from the smallest \(m\pi>10\), which is \(4\pi\approx12.566\): the point \((0.0796,\,0)\) of \(G\) is inside the square. For a path, \(\gamma(t)=(1-t,\sin\frac1{1-t})\) reaches \(y=1\) at \(\frac1{1-t}=\frac\pi2+2\pi m\); the first such time after \(t=0.9\) has \(\frac\pi2+2\pi m>10\), so \(m=2\), \(\frac1{1-t}=14.137\) and \(t=0.9293\), already outside the band \(|y|<0.1\).",
 r"棒の点 \((0,0)\) と正方形の近傍 \(|x|<0.1\)、\(|y|<0.1\) をとります。グラフが \(y=0\) を横切るのは \(1/x=m\pi\) のときで、\(0.1\) より小さい最大の \(x\) は \(10\) より大きい最小の \(m\pi\)、つまり \(4\pi\approx12.566\) から得られます。\(G\) の点 \((0.0796,\,0)\) が正方形の中にあります。道については、\(\gamma(t)=(1-t,\sin\frac1{1-t})\) が \(y=1\) に達するのは \(\frac1{1-t}=\frac\pi2+2\pi m\) のときです。\(t=0.9\) のあとで最初のものは \(\frac\pi2+2\pi m>10\) から \(m=2\) で、\(\frac1{1-t}=14.137\)、\(t=0.9293\) です。これはすでに帯 \(|y|<0.1\) の外です。",
 r"Connectedness of \(S\) uses the bar: \(G\) alone is connected and path connected, and so is the bar alone; it is their union that is connected without being path connected. The argument needs the oscillation, not just the approach: the graph of \(x\sin\frac1x\) together with the origin is path connected. The square neighborhoods in the figure are balls of the maximum metric; they generate the same topology as round discs. The oscillations below \(x=1/700\) in the main view, and the innermost ones in the zoom, are too fine to draw and are shown as a shaded strip.",
 r"\(S\) の連結性には棒が必要です。\(G\) だけなら連結かつ弧状連結で、棒だけでも同じです。連結なのに弧状連結でないのは、その和集合です。この議論に必要なのは近づくことではなく振動です。\(x\sin\frac1x\) のグラフに原点を加えたものは弧状連結です。図の正方形の近傍は最大値距離の球で、丸い円板と同じ位相を生みます。主図の \(x=1/700\) より左の振動と、拡大図のいちばん内側の振動は細かすぎて描けないので、陰をつけた帯で示しています。",
 'Why is the bar contained in the closure of the graph?','棒がグラフの閉包に含まれるのはなぜですか？',
 r"For any \(y_0\in[-1,1]\) the equation \(\sin\theta=y_0\) has solutions \(\theta\) as large as we like, so \(G\) contains points \((1/\theta,\,y_0)\) with \(1/\theta\) as small as we like. Every neighborhood of \((0,y_0)\) therefore meets \(G\).",
 r"どの \(y_0\in[-1,1]\) についても、方程式 \(\sin\theta=y_0\) にはいくらでも大きな解 \(\theta\) があるので、\(G\) は \(1/\theta\) がいくらでも小さい点 \((1/\theta,\,y_0)\) を含みます。したがって \((0,y_0)\) のどの近傍も \(G\) と交わります。",
 [p('y0',r'Bar point \(y_0\)',r'棒の点 \(y_0\)',-1,1,0.01,0.4),p('r',r'Neighborhood half-width \(r\)',r'近傍の半幅 \(r\)',0.02,0.5,0.01,0.12),p('t',r'Path time \(t\)',r'道の時刻 \(t\)',0,0.995,0.001,0.85)]),
L('top-quotient-gluing','3. Quotient spaces: gluing a square','3. 商空間：正方形を貼り合わせる',
 r"""Start with the square \([0,1]^2\) and declare some points of its boundary equal. Gluing the left edge to the right edge straight, \((0,v)\sim(1,v)\), gives a cylinder; gluing it with a flip, \((0,v)\sim(1,1-v)\), gives a Möbius band. Gluing the bottom edge to the top as well, \((u,0)\sim(u,1)\), turns the cylinder into a torus and the Möbius band into a Klein bottle.

Try: Press Glue the square to watch the edges close up in three dimensions; drag the gold point across a seam, in the square or on the surface, and watch its disc split and rejoin.

The quotient topology makes this precise: a set of glued points is open when the set of all its representatives is open in the square. So a small open set around a point of a seam consists of two half-discs, one at each glued edge, and in the quotient they fit together into a single disc.

The pattern is recorded as a word read around the boundary, with a letter for each glued pair of edges and an exponent \(-1\) where the edge runs against the reading direction. From the word come the invariants: the corners fall into \(V\) classes, the \(E\) letters are the edges and there is \(F=1\) face, giving the Euler characteristic \(\chi=V-E+F\); the surface is orientable exactly when every glued letter appears once with each exponent.""",
 r"""正方形 \([0,1]^2\) から始め、境界のいくつかの点を同じとみなします。左の辺と右の辺をまっすぐ \((0,v)\sim(1,v)\) と貼ると円柱面になり、反転して \((0,v)\sim(1,1-v)\) と貼るとメビウスの帯になります。さらに下の辺と上の辺も \((u,0)\sim(u,1)\) と貼ると、円柱面はトーラスに、メビウスの帯はクラインの壺になります。

試す：「正方形を貼り合わせる」を押すと、辺が 3 次元で閉じていく様子を見られます。金色の点を、正方形の中でも曲面の上でも継ぎ目の向こうへドラッグし、そのまわりの円板が分かれてはつながる様子を見てください。

これを正確にするのが商位相です。貼り合わせた点の集合は、その代表元全体の集合が正方形の中で開いているとき開集合とします。したがって継ぎ目の点のまわりの小さな開集合は、貼り合わせる二つの辺にそれぞれある二つの半円板からなり、商空間ではそれらがつながって一枚の円板になります。

貼り合わせ方は、境界をたどって読む語として記録します。貼り合わせる辺の組ごとに文字を一つ割り当て、読む向きと逆向きの辺には指数 \(-1\) をつけます。語から不変量が得られます。角は \(V\) 個の類に分かれ、\(E\) 個の文字が辺で、面は \(F=1\) 枚なので、オイラー標数は \(\chi=V-E+F\) です。曲面が向き付け可能であるのは、貼り合わせるどの文字も指数 \(+1\) と \(-1\) で 1 回ずつ現れるとき、かつそのときに限ります。""",
 [('Quotient topology','商位相',r"\begin{aligned}X/{\sim}:{}&\ U\ \text{open}\\&\iff q^{-1}(U)\ \text{open in}\ [0,1]^2\end{aligned}"),
  ('Boundary words','境界の語',r"\begin{aligned}&\text{cylinder } c\,a\,d\,a^{-1}\\&\text{Möbius } c\,a\,d\,a\\&\text{torus } b\,a\,b^{-1}a^{-1}\\&\text{Klein } b\,a\,b^{-1}a\end{aligned}"),
  ('Euler characteristic','オイラー標数',r"\chi=V-E+F")],
 r"The torus word \(b\,a\,b^{-1}a^{-1}\): label the corners \(0=(0,0)\), \(1=(1,0)\), \(2=(1,1)\), \(3=(0,1)\). The two \(b\) edges both run from left to right, so corner 0 is glued to 3 and 1 to 2; the two \(a\) edges both run upward, so 1 is glued to 0 and 2 to 3. All four corners become one point: \(V=1\), \(E=2\), \(F=1\) and \(\chi=0\). For the Klein bottle \(b\,a\,b^{-1}a\) the same count gives \(\chi=0\), but \(a\) appears twice with exponent \(+1\), so it is not orientable: the torus and the Klein bottle have the same Euler characteristic and are told apart by orientability.",
 r"トーラスの語 \(b\,a\,b^{-1}a^{-1}\) について、角に \(0=(0,0)\)、\(1=(1,0)\)、\(2=(1,1)\)、\(3=(0,1)\) と番号をつけます。二つの辺 \(b\) はどちらも左から右へ向かうので、角 0 は 3 と、1 は 2 と貼られます。二つの辺 \(a\) はどちらも上向きなので、1 は 0 と、2 は 3 と貼られます。4 つの角はすべて 1 点になり、\(V=1\)、\(E=2\)、\(F=1\)、\(\chi=0\) です。クラインの壺 \(b\,a\,b^{-1}a\) でも同じ数え方で \(\chi=0\) ですが、\(a\) が指数 \(+1\) で 2 回現れるので向き付け不可能です。トーラスとクラインの壺はオイラー標数が同じで、向き付け可能性で区別されます。",
 r"The 3D pictures are not the quotient spaces themselves but maps of them into space, and the square is stretched to make room: topology does not see lengths. The Klein bottle cannot be embedded in \(\mathbb R^3\) at all; the figure-eight picture passes through itself along a circle, and points that look equal there are different points of the Klein bottle. A quotient of a nice space need not be nice: collapsing a non-closed set, or gluing along a dense set, can give a topology that is not Hausdorff.",
 r"3D の図は商空間そのものではなく、それを空間へ写した像です。場所を空けるために正方形は伸ばしてあります。位相幾何学は長さを見ません。クラインの壺は \(\mathbb R^3\) にまったく埋め込めず、8 の字型の図は一つの円に沿って自分自身を通り抜けます。そこで同じに見える点は、クラインの壺では別々の点です。よい空間の商空間がよい空間とは限りません。閉じていない集合をつぶしたり、稠密な集合に沿って貼り合わせたりすると、ハウスドルフでない位相になることがあります。",
 'Why do the torus and the Klein bottle have the same Euler characteristic yet differ?','トーラスとクラインの壺は、オイラー標数が同じなのに異なるのはなぜですか？',
 r"Both words have four edges in two pairs with all corners glued to one point, so \(\chi=1-2+1=0\) for both. They differ in orientability: in \(b\,a\,b^{-1}a\) the letter \(a\) appears twice with the same exponent, so crossing that seam reverses orientation.",
 r"どちらの語も 4 本の辺が 2 組に分かれ、すべての角が 1 点に貼られるので、どちらも \(\chi=1-2+1=0\) です。違いは向き付け可能性です。\(b\,a\,b^{-1}a\) では文字 \(a\) が同じ指数で 2 回現れるので、その継ぎ目を越えると向きが反転します。",
 [c('surf','Surface','曲面',0,3,1,1,[['Cylinder','円柱面'],['Möbius band','メビウスの帯'],['Torus','トーラス'],['Klein bottle','クラインの壺']]),p('g','Gluing progress','貼り合わせの進み具合',0,1,0.01,1),p('pu',r'Point \(u\)',r'点の \(u\)',0,1,0.01,0.06),p('pv',r'Point \(v\)',r'点の \(v\)',0,1,0.01,0.3)])])
