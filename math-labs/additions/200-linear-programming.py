
# Addition by hand: linear programming and network flows (exec'd by build.py). Lab 1 is 3D.
add_expansion('linear-programming','Linear programming and network flows: simplex, duality and max-flow min-cut','線形計画法とネットワークフロー：単体法、双対性、最大流最小カット',r"""A linear program asks for the largest value of a linear function \(c^{\mathsf T}x\) over the points that satisfy finitely many linear inequalities \(Ax\le b\), \(x\ge0\). The feasible set is a convex polyhedron, an intersection of half-spaces, and the level sets of the objective are parallel hyperplanes, so the optimum, when there is one, is attained at a vertex: slide the hyperplane in the direction \(c\) until it is about to leave the polyhedron.

Dantzig's simplex method of 1947 turns that picture into an algorithm. It moves from vertex to adjacent vertex along edges, each step raising the objective, and stops at a vertex with no uphill edge, which convexity makes a global optimum. Algebraically a vertex is a basic feasible solution, the edges are pivots that swap one basic variable for another, and the test for optimality is the sign of the reduced costs.

Every linear program has a dual, obtained by pricing the constraints: the dual of \(\max\{c^{\mathsf T}x: Ax\le b,\ x\ge0\}\) is \(\min\{b^{\mathsf T}y: A^{\mathsf T}y\ge c,\ y\ge0\}\). Any feasible \(y\) bounds every feasible \(x\), \(c^{\mathsf T}x\le b^{\mathsf T}y\) (weak duality), the two optima are equal (strong duality, von Neumann and Gale, Kuhn and Tucker), and at the optimum a constraint with slack has price zero (complementary slackness). The optimal dual variables are shadow prices: the rate at which the optimum grows per unit of each resource.

Network flows are linear programs with a special structure. The maximum flow from a source to a sink in a capacitated network equals the minimum capacity of a cut separating them (Ford and Fulkerson, 1956), which is strong duality for that program, and because the constraint matrix is totally unimodular, integer capacities give an integer optimal flow. Matching theorems follow at once: Hall's marriage theorem, König's theorem and Menger's theorem are all max-flow min-cut in disguise.

The simplex method is fast in practice but can take exponentially many steps, as the Klee–Minty cube shows; Khachiyan's ellipsoid method (1979) and Karmarkar's interior-point method (1984) proved that linear programming can be solved in polynomial time. The experiments walk the simplex method round a polytope in space, set a production problem beside its dual, and push flow along augmenting paths until a saturated cut appears.""",r"""線形計画問題とは、有限個の線形不等式 \(Ax\le b\)、\(x\ge0\) を満たす点のうちで、線形関数 \(c^{\mathsf T}x\) の最大値を求める問題です。実行可能集合は半空間の共通部分である凸多面体で、目的関数の等高面は平行な超平面なので、最適値が存在するなら頂点で達成されます。超平面を \(c\) の向きに、多面体から離れる直前まで滑らせればよいのです。

1947 年のダンツィクの単体法は、この描像をアルゴリズムにしたものです。辺に沿って頂点から隣の頂点へ、一歩ごとに目的関数を増やしながら進み、上り坂の辺がない頂点で止まります。凸性により、そこが大域的な最適点です。代数的には、頂点は基底実行可能解であり、辺はある基底変数を別の変数と入れ替えるピボットであり、最適性の判定は簡約費用の符号です。

どの線形計画問題にも、制約に価格をつけて得られる双対問題があります。\(\max\{c^{\mathsf T}x: Ax\le b,\ x\ge0\}\) の双対は \(\min\{b^{\mathsf T}y: A^{\mathsf T}y\ge c,\ y\ge0\}\) です。実行可能な \(y\) はどれも実行可能な \(x\) すべてを上から抑え、\(c^{\mathsf T}x\le b^{\mathsf T}y\) となり（弱双対性）、二つの最適値は等しく（強双対性、フォン・ノイマン、ゲール、クーン、タッカー）、最適点では余りのある制約の価格は 0 です（相補性）。最適な双対変数は潜在価格で、資源を 1 単位増やしたときに最適値が増える割合です。

ネットワークフローは特別な構造をもつ線形計画問題です。容量つきネットワークで源点から終点への最大流は、両者を分けるカットの最小容量に等しく（フォードとファルカーソン、1956 年）、これはこの問題の強双対性です。制約行列が完全単模なので、容量が整数なら整数の最適な流れがあります。マッチングの定理がすぐに従います。ホールの結婚定理、ケーニヒの定理、メンガーの定理は、どれも姿を変えた最大流最小カット定理です。

単体法は実際には速いのですが、クレー・ミンティの立方体が示すように指数回のステップがかかることがあります。カチヤンの楕円体法（1979 年）とカーマーカーの内点法（1984 年）は、線形計画問題が多項式時間で解けることを示しました。ここでの実験では、空間の多面体の上で単体法を歩ませ、生産計画の問題をその双対と並べ、飽和したカットが現れるまで増加道に沿って流れを押し込みます。""",'applications',r"Linear algebra: matrices, linear systems and row reduction; convex sets and half-spaces; graphs, paths and directed networks; inequalities and the idea of an optimum",r"線形代数（行列、連立一次方程式、行基本変形）、凸集合と半空間、グラフ・道・有向ネットワーク、不等式と最適値の考え方",'D. Bertsimas · Introduction to Mathematical Programming (MIT OpenCourseWare 6.251J)','https://ocw.mit.edu/courses/6-251j-introduction-to-mathematical-programming-fall-2009/',[
L('lp-simplex','1. The simplex method: a walk on a polytope','1. 単体法：多面体の上の歩み',
 r"""Each inequality \(a_i^{\mathsf T}x\le b_i\) cuts space in half, and the feasible set \(P=\{x: Ax\le b,\ x\ge0\}\) is what survives all the cuts: a convex polytope whose faces lie on the constraint planes. The objective \(c^{\mathsf T}x\) is constant on planes perpendicular to \(c\), so maximizing it means pushing such a plane as far along \(c\) as it can go while still touching \(P\).

Try: Drag the tip of \(c\) to turn the objective, and press Play to watch the walk.

The last contact is a vertex, or a whole edge or face when \(c\) is perpendicular to one, so it is enough to search the vertices. In \(n\) variables a vertex is where \(n\) independent constraints hold with equality. Adding a slack \(s_i=b_i-a_i^{\mathsf T}x\ge0\) to each inequality turns the system into \(Ax+s=b\) with \(m\) equations in \(n+m\) unknowns; a vertex is a basic feasible solution, in which \(n\) of the unknowns (the nonbasic ones) are zero and the other \(m\) are determined. The origin, with every slack basic, is the starting vertex.

The objective row of the tableau holds the reduced costs \(\bar c_j\), the rate at which \(z\) changes as nonbasic variable \(j\) is raised from zero along its edge. If some \(\bar c_j\) is favorable, that variable enters the basis; the ratio test \(\min_i b_i/a_{ij}\) over rows with \(a_{ij}>0\) finds how far the edge can be followed before another variable hits zero and leaves. One such exchange is a pivot, and geometrically it is one step along an edge to a neighboring vertex. When no reduced cost is favorable the current vertex is optimal, and the same row then contains the dual solution.

Which favorable variable to choose is the pivot rule. Dantzig's rule takes the steepest rate; Bland's takes the smallest index and is guaranteed never to cycle at degenerate vertices. Both can be slow: on the Klee–Minty cube, a squashed \(n\)-cube, Dantzig's rule visits all \(2^n\) vertices. In practice the number of pivots is usually a small multiple of the number of constraints, which is why the method has solved industrial problems for seventy years.""",
 r"""不等式 \(a_i^{\mathsf T}x\le b_i\) はそれぞれ空間を半分に切り、実行可能集合 \(P=\{x: Ax\le b,\ x\ge0\}\) はすべての切断のあとに残る部分です。面が制約平面の上にある凸多面体です。目的関数 \(c^{\mathsf T}x\) は \(c\) に垂直な平面の上で一定なので、最大化とは、そのような平面を \(P\) に触れたまま \(c\) の向きにできるだけ押し出すことです。

試す：\(c\) の先端をドラッグして目的関数の向きを変え、再生を押して歩みを見てください。

最後に触れるのは頂点で、\(c\) が辺や面に垂直なときは辺全体や面全体です。ですから頂点を探せば十分です。\(n\) 変数では、頂点は独立な \(n\) 個の制約が等号で成り立つ点です。各不等式にスラック変数 \(s_i=b_i-a_i^{\mathsf T}x\ge0\) を加えると、系は \(n+m\) 個の未知数についての \(m\) 本の方程式 \(Ax+s=b\) になります。頂点は基底実行可能解で、未知数のうち \(n\) 個（非基底変数）が 0 で、残りの \(m\) 個が決まります。スラック変数がすべて基底である原点が出発の頂点です。

タブローの目的関数の行には簡約費用 \(\bar c_j\) が並びます。非基底変数 \(j\) を 0 からその辺に沿って増やしたときに \(z\) が変わる割合です。有利な \(\bar c_j\) があれば、その変数が基底に入ります。\(a_{ij}>0\) の行についての比の判定 \(\min_i b_i/a_{ij}\) で、ほかの変数が 0 になって基底から出るまで辺をどこまでたどれるかがわかります。この一回の交換がピボットで、幾何的には辺に沿って隣の頂点へ一歩進むことです。有利な簡約費用がなくなれば現在の頂点が最適で、そのとき同じ行に双対解が並んでいます。

有利な変数のどれを選ぶかがピボット規則です。ダンツィクの規則は最も急な割合を選び、ブランドの規則は最小の添字を選び、退化した頂点でも巡回しないことが保証されています。どちらも遅いことがあります。つぶれた \(n\) 次元立方体であるクレー・ミンティの立方体では、ダンツィクの規則は \(2^n\) 個の頂点をすべて訪れます。実際にはピボットの回数はふつう制約の数の数倍で、そのためこの方法は 70 年にわたって産業の問題を解いてきました。""",
 [('Linear program','線形計画問題',r"\begin{aligned}&\max\ c^{\mathsf T}x\\&\text{ s.t. }\ Ax+s=b,\ x,s\ge0\end{aligned}"),
  ('Reduced cost','簡約費用',r"\bar c_j=c_j-c_B^{\mathsf T}B^{-1}A_j"),
  ('Ratio test','比の判定',r"t^*=\min_{i:\,\hat a_{ij}>0}\frac{\hat b_i}{\hat a_{ij}}"),
  ('Optimality test','最適性の判定',r"\bar c\le0\ \Rightarrow\ \text{optimal}")],
 r"With \(c=(3,2,4)\) on the product-mix polytope, the steepest rate is \(4\), so \(x_3\) enters first. The ratio test over \(x_1+x_2+x_3\le8\), \(x_2+2x_3\le10\) and \(x_1+x_3\le6\) gives \(\min(8,5,6)=5\), so the walk moves to \((0,0,5)\) with \(z=20\). Two more pivots reach \((1,0,5)\) with \(z=23\) and \((2,2,4)\) with \(z=26\), where every reduced cost is unfavorable. The final objective row gives the dual \(y=(1.5,0,0.5,1.5)\), and indeed \(b^{\mathsf T}y=12+0+5+9=26\).",
 r"生産計画の多面体で \(c=(3,2,4)\) とすると、最も急な割合は \(4\) なので、まず \(x_3\) が入ります。\(x_1+x_2+x_3\le8\)、\(x_2+2x_3\le10\)、\(x_1+x_3\le6\) についての比の判定は \(\min(8,5,6)=5\) を与え、歩みは \(z=20\) の \((0,0,5)\) へ進みます。さらに 2 回のピボットで \(z=23\) の \((1,0,5)\)、\(z=26\) の \((2,2,4)\) に着き、そこではどの簡約費用も有利ではありません。最後の目的関数の行から双対解 \(y=(1.5,0,0.5,1.5)\) が得られ、確かに \(b^{\mathsf T}y=12+0+5+9=26\) です。",
 r"The method shown starts at the origin, which is feasible because \(b\ge0\); otherwise a first phase must find a starting vertex. A vertex where more than \(n\) constraints are tight is degenerate, and a pivot there can change the basis without moving, which is why an anti-cycling rule such as Bland's matters. The Klee–Minty picture uses different scales on the three axes so that the cube fits.",
 r"ここで示す方法は原点から出発します。\(b\ge0\) なので原点は実行可能ですが、そうでなければ最初の段階で出発の頂点を見つけなければなりません。\(n\) 個より多い制約が等号で成り立つ頂点は退化していて、そこではピボットが動かずに基底だけを変えることがあります。ブランドの規則のような巡回を防ぐ規則が大切なのはそのためです。クレー・ミンティの図は、立方体が収まるように三つの軸で縮尺を変えています。",
 'Why is a vertex with no improving edge a global maximum, not just a local one?','改善する辺がない頂点が、局所的なだけでなく大域的な最大点でもあるのはなぜですか？',
 r"The polytope is convex and the objective linear. If some feasible point \(x'\) did better than the vertex \(v\), every point of the segment from \(v\) to \(x'\) would be feasible and the objective would increase along it, so some direction out of \(v\) into the polytope would be improving. Every such direction is a nonnegative combination of the edge directions at \(v\), so at least one edge would be improving.",
 r"多面体は凸で、目的関数は線形です。もしある実行可能な点 \(x'\) が頂点 \(v\) より良ければ、\(v\) から \(x'\) への線分上の点はすべて実行可能で、その上で目的関数は増えるので、\(v\) から多面体に入るある向きが改善の向きになります。そのような向きはどれも \(v\) での辺の向きの非負結合なので、少なくとも一本の辺が改善の向きになります。",
 [c('poly','Polytope','多面体',0,1,1,0,[['Product mix','生産計画'],['Klee–Minty cube','クレー・ミンティの立方体']]),c('rule','Pivot rule','ピボット規則',0,1,1,0,[['Largest coefficient (Dantzig)','最大係数（ダンツィク）'],['Smallest index (Bland)','最小添字（ブランド）']]),p('cx',r'Objective weight \(c_1\)',r'目的関数の係数 \(c_1\)',-4,4,0.1,3),p('cy',r'Objective weight \(c_2\)',r'目的関数の係数 \(c_2\)',-4,4,0.1,2),p('cz',r'Objective weight \(c_3\)',r'目的関数の係数 \(c_3\)',-4,4,0.1,4)]),
L('lp-duality','2. Duality: the problem and its prices','2. 双対性：問題とその価格',
 r"""A workshop makes tables and chairs. A table earns \(c_1\) and uses 3 board feet of wood and 1 hour of labor; a chair earns 3 and uses 2 board feet and 2 hours; there are \(b_1\) board feet and \(b_2\) hours. The best plan solves the primal \(\max\{c^{\mathsf T}x: Ax\le b,\ x\ge0\}\).

Try: Drag the gold plan and the gold prices: the gap \(b^{\mathsf T}y-c^{\mathsf T}x\) never goes negative, and it closes exactly at the two optima.

Now imagine a buyer who wants to acquire the whole stock of wood and labor and must offer prices \(y_1,y_2\ge0\) attractive enough that the workshop would rather sell than produce: the inputs of a table must be worth at least its profit, \(3y_1+y_2\ge c_1\), and likewise for a chair, \(2y_1+2y_2\ge3\). The buyer minimizes the payment \(b^{\mathsf T}y\). That is the dual, \(\min\{b^{\mathsf T}y: A^{\mathsf T}y\ge c,\ y\ge0\}\).

Weak duality is one line: for any feasible pair, \(c^{\mathsf T}x\le(A^{\mathsf T}y)^{\mathsf T}x=y^{\mathsf T}Ax\le y^{\mathsf T}b\). So every feasible price vector certifies an upper bound on every plan, and if the two values ever meet, both are optimal. Strong duality says they always meet when either problem has an optimum, which can be proved from Farkas' lemma, the separating hyperplane theorem for polyhedral cones, or read off the final simplex tableau.

Equality in the two inequalities of the one-line proof gives complementary slackness: \(y_i^*(b_i-a_i^{\mathsf T}x^*)=0\) for each resource and \(x_j^*\big((A^{\mathsf T}y^*)_j-c_j\big)=0\) for each product. A resource left over is free; a product worth less than its inputs is not made. The optimal \(y^*\) are the shadow prices: as long as the same constraints stay tight, raising \(b_i\) by \(\delta\) raises the optimum by \(y_i^*\delta\), which is what a manager should be willing to pay for one more unit. The same pair of problems is the minimax theorem for zero-sum games, the max-flow min-cut theorem, and the Lagrangian duality of convex optimization.""",
 r"""工房がテーブルと椅子を作ります。テーブルは利益 \(c_1\) で、木材 3 ボードフィートと労働 1 時間を使います。椅子は利益 3 で、2 ボードフィートと 2 時間を使います。木材は \(b_1\) ボードフィート、労働は \(b_2\) 時間あります。最良の計画は主問題 \(\max\{c^{\mathsf T}x: Ax\le b,\ x\ge0\}\) の解です。

試す：金色の計画と金色の価格をドラッグしてください。すき間 \(b^{\mathsf T}y-c^{\mathsf T}x\) は決して負にならず、二つの最適点でちょうど 0 になります。

ここで、木材と労働の在庫をすべて手に入れたい買い手を考えます。買い手は、工房が生産するより売るほうを選ぶほど魅力的な価格 \(y_1,y_2\ge0\) を提示しなければなりません。テーブルの材料の価値はその利益以上 \(3y_1+y_2\ge c_1\) で、椅子も同様に \(2y_1+2y_2\ge3\) です。買い手は支払い \(b^{\mathsf T}y\) を最小にします。これが双対問題 \(\min\{b^{\mathsf T}y: A^{\mathsf T}y\ge c,\ y\ge0\}\) です。

弱双対性は一行で示せます。実行可能な組ならどれでも \(c^{\mathsf T}x\le(A^{\mathsf T}y)^{\mathsf T}x=y^{\mathsf T}Ax\le y^{\mathsf T}b\) です。ですから実行可能な価格ベクトルはどれも、すべての計画の上界を保証し、二つの値が一致すれば両方とも最適です。強双対性は、どちらかの問題に最適解があれば値は必ず一致するという主張で、ファルカスの補題（多面錐についての分離超平面定理）から証明でき、単体法の最後のタブローからも読み取れます。

一行の証明の二つの不等式で等号が成り立つことが相補性です。各資源について \(y_i^*(b_i-a_i^{\mathsf T}x^*)=0\)、各製品について \(x_j^*\big((A^{\mathsf T}y^*)_j-c_j\big)=0\) です。余った資源の価格は 0 で、材料より価値の低い製品は作られません。最適な \(y^*\) は潜在価格です。同じ制約が等号のままである限り、\(b_i\) を \(\delta\) 増やすと最適値は \(y_i^*\delta\) 増えます。これが、もう 1 単位に経営者が払ってよい額です。同じ一対の問題は、ゼロ和ゲームのミニマックス定理、最大流最小カット定理、凸最適化のラグランジュ双対性でもあります。""",
 [('Strong duality','強双対性',r"\begin{aligned}&\max\{c^{\mathsf T}x: Ax\le b,\ x\ge0\}\\&\quad{}=\min\{b^{\mathsf T}y: A^{\mathsf T}y\ge c,\ y\ge0\}\end{aligned}"),
  ('Complementary slackness','相補性',r"\begin{aligned}y_i^*\,(b-Ax^*)_i&=0\\x_j^*\,(A^{\mathsf T}y^*-c)_j&=0\end{aligned}"),
  ('Shadow price','潜在価格',r"\frac{\partial z^*}{\partial b_i}=y_i^*")],
 r"With \(b=(18,10)\) and \(c=(4,3)\) both constraints are tight at the optimum: \(3x_1+2x_2=18\) and \(x_1+2x_2=10\) give \(x^*=(4,3)\) and \(z^*=25\). Complementary slackness makes both dual constraints tight too: \(3y_1+y_2=4\) and \(2y_1+2y_2=3\) give \(y^*=(1.25,0.25)\), and \(b^{\mathsf T}y^*=22.5+2.5=25\). One more board foot of wood, \(b_1=19\), moves the optimum to \((4.5,2.75)\) with profit \(26.25\), exactly \(y_1^*=1.25\) more.",
 r"\(b=(18,10)\)、\(c=(4,3)\) では最適点で両方の制約が等号です。\(3x_1+2x_2=18\) と \(x_1+2x_2=10\) から \(x^*=(4,3)\)、\(z^*=25\) です。相補性により双対の制約も両方とも等号になり、\(3y_1+y_2=4\) と \(2y_1+2y_2=3\) から \(y^*=(1.25,0.25)\)、\(b^{\mathsf T}y^*=22.5+2.5=25\) です。木材をもう 1 ボードフィート増やして \(b_1=19\) にすると、最適点は \((4.5,2.75)\) に移り、利益は \(26.25\)、ちょうど \(y_1^*=1.25\) だけ増えます。",
 r"Shadow prices are marginal values, valid only while the same constraints stay tight; past a breakpoint the optimal vertex changes and so do the prices. When the optimum is degenerate the dual solution need not be unique, and the left and right derivatives of \(z^*\) in \(b_i\) differ. The pictures are two-dimensional because the example has two products and two resources; the theorems hold in any dimension.",
 r"潜在価格は限界的な値で、同じ制約が等号のままのあいだだけ有効です。折れ点を越えると最適な頂点が変わり、価格も変わります。最適解が退化しているときは双対解は一意とは限らず、\(z^*\) の \(b_i\) についての左右の微分は異なります。図が 2 次元なのは例の製品と資源が二つずつだからで、定理はどの次元でも成り立ちます。",
 'Labor hours are plentiful (\\(b_2=24\\)) while wood is \\(b_1=18\\). What is the shadow price of labor, and why?','労働時間が十分にあり（\\(b_2=24\\)）、木材が \\(b_1=18\\) のとき、労働の潜在価格はいくらで、それはなぜですか？',
 r"Zero. With \(c=(4,3)\) the best plan is to spend all the wood on tables or chairs, whichever earns more per board foot: \(4/3\) per foot for tables against \(3/2\) for chairs, so \(x^*=(0,9)\) using only 18 of 24 hours. Labor has slack, so by complementary slackness \(y_2^*=0\): an extra hour would change nothing.",
 r"0 です。\(c=(4,3)\) では、最良の計画は木材をすべて、ボードフィートあたりの利益が大きい方に使うことです。テーブルは 1 フィートあたり \(4/3\)、椅子は \(3/2\) なので \(x^*=(0,9)\) で、24 時間のうち 18 時間しか使いません。労働に余りがあるので、相補性により \(y_2^*=0\) です。もう 1 時間あっても何も変わりません。",
 [p('b1',r'Wood \(b_1\) (board feet)',r'木材 \(b_1\)（ボードフィート）',6,30,1,18),p('b2',r'Labor \(b_2\) (hours)',r'労働 \(b_2\)（時間）',4,24,1,10),p('c1',r'Profit per table \(c_1\)',r'テーブル 1 台の利益 \(c_1\)',1,8,0.5,4)]),
L('lp-maxflow','3. Max-flow min-cut: augmenting paths and Hall\u2019s theorem','3. 最大流最小カット：増加道とホールの定理',
 r"""A network is a directed graph with a source \(s\), a sink \(t\) and a capacity \(c(u,v)\ge0\) on each edge. A flow assigns \(0\le f(u,v)\le c(u,v)\) to each edge so that at every node other than \(s\) and \(t\) as much enters as leaves; its value \(|f|\) is the net amount leaving \(s\).

Try: Press Play to watch the augmentations, and change the capacity of \(c\to t\) to move the bottleneck.

A cut is a partition of the nodes into a set \(S\) containing \(s\) and its complement containing \(t\), and its capacity is the total capacity of the edges from \(S\) to the complement. Every unit of flow must cross every cut, so \(|f|\le c(S,\bar S)\) for every flow and every cut: this is weak duality. Ford and Fulkerson's method finds a flow that meets the bound.

Given a flow, the residual network has an edge \(u\to v\) wherever more can be sent forward, \(f(u,v)<c(u,v)\), or flow can be cancelled, \(f(v,u)>0\). An augmenting path is an \(s\)-to-\(t\) path in the residual network, and pushing its bottleneck along it raises \(|f|\). When no augmenting path is left, let \(S\) be the nodes still reachable from \(s\). Every edge leaving \(S\) is saturated and every edge entering it is empty, otherwise its far end would be reachable, so \(|f|=c(S,\bar S)\): the flow is maximum and the cut is minimum. Choosing a shortest augmenting path by breadth-first search (Edmonds and Karp, 1972) bounds the work by \(O(VE^2)\) whatever the capacities.

With integer capacities every augmentation adds an integer, so there is an integer maximum flow, and that turns the theorem into combinatorics. Put workers on one side and jobs on the other, join a worker to the jobs they can do, and give every edge capacity 1: an integer flow is a matching. If a set \(X\) of workers can do only \(|N(X)|<|X|\) jobs between them, no matching covers \(X\); Hall's theorem says this obstruction is the only one, and the minimum cut finds it. König's theorem, that the largest matching in a bipartite graph equals the smallest vertex cover, and Menger's theorem on disjoint paths are the same argument.""",
 r"""ネットワークとは、源点 \(s\)、終点 \(t\)、各辺の容量 \(c(u,v)\ge0\) をもつ有向グラフです。流れとは、各辺に \(0\le f(u,v)\le c(u,v)\) を割り当て、\(s\) と \(t\) 以外のどの頂点でも入る量と出る量が等しくなるようにしたものです。その値 \(|f|\) は \(s\) から出る正味の量です。

試す：再生を押して増加の様子を見て、\(c\to t\) の容量を変えてボトルネックを動かしてください。

カットとは、頂点を \(s\) を含む集合 \(S\) と \(t\) を含むその補集合に分けることで、その容量は \(S\) から補集合へ向かう辺の容量の合計です。流れのどの 1 単位もどのカットも横切らなければならないので、すべての流れとすべてのカットについて \(|f|\le c(S,\bar S)\) です。これが弱双対性です。フォードとファルカーソンの方法は、この上界に達する流れを見つけます。

流れが与えられたとき、残余ネットワークは、さらに前へ送れるところ \(f(u,v)<c(u,v)\)、または流れを打ち消せるところ \(f(v,u)>0\) に辺 \(u\to v\) をもちます。増加道とは残余ネットワークの \(s\) から \(t\) への道で、そのボトルネックの量を流すと \(|f|\) が増えます。増加道がなくなったら、\(s\) からまだ到達できる頂点の集合を \(S\) とします。\(S\) から出る辺はすべて飽和し、\(S\) に入る辺はすべて空です。そうでなければ反対側の端に到達できるからです。よって \(|f|=c(S,\bar S)\) で、流れは最大、カットは最小です。最短の増加道を幅優先探索で選ぶと（エドモンズとカープ、1972 年）、容量によらず手間は \(O(VE^2)\) で抑えられます。

容量が整数なら一回の増加で整数が加わるので、整数の最大流があり、これが定理を組合せ論に変えます。作業者を一方に、仕事を他方に置き、作業者をこなせる仕事と結び、どの辺も容量 1 にすると、整数の流れはマッチングです。作業者の集合 \(X\) が合わせて \(|N(X)|<|X|\) 個の仕事しかこなせなければ、\(X\) 全員を割り当てるマッチングはありません。ホールの定理は、障害はこれだけであると述べ、最小カットがそれを見つけます。二部グラフの最大マッチングが最小頂点被覆に等しいというケーニヒの定理も、互いに素な道についてのメンガーの定理も、同じ議論です。""",
 [('Weak duality','弱双対性',r"|f|\le c(S,\bar S)\ \text{for every flow and cut}"),
  ('Max-flow min-cut','最大流最小カット',r"\max_f|f|=\min_{S\ni s,\ t\notin S}\ \sum_{u\in S,\,v\notin S}c(u,v)"),
  ("Hall's theorem",'ホールの定理',r"|N(X)|\ge|X|\ \ \forall X")],
 r"With \(c(c,t)=9\), Edmonds–Karp finds four augmenting paths: \(s\,a\,c\,t\) carrying 6, \(s\,b\,d\,t\) carrying 7, \(s\,a\,e\,c\,t\) carrying 3 and \(s\,a\,e\,d\,t\) carrying 1, a total of 17. The nodes then reachable from \(s\) are \(S=\{s,a,b,e,d\}\), and the cut edges \(a\to c\), \(e\to c\), \(d\to t\) have capacities \(6+3+8=17\). The cut \(\{c\to t,\ d\to t\}\) also has capacity \(9+8=17\), so there are two minimum cuts. Lowering \(c(c,t)\) to 5 makes that second cut the only bottleneck, and the maximum flow drops to 13.",
 r"\(c(c,t)=9\) のとき、エドモンズ・カープ法は四本の増加道を見つけます。6 を運ぶ \(s\,a\,c\,t\)、7 を運ぶ \(s\,b\,d\,t\)、3 を運ぶ \(s\,a\,e\,c\,t\)、1 を運ぶ \(s\,a\,e\,d\,t\) で、合計 17 です。そのとき \(s\) から到達できる頂点は \(S=\{s,a,b,e,d\}\) で、カットの辺 \(a\to c\)、\(e\to c\)、\(d\to t\) の容量は \(6+3+8=17\) です。カット \(\{c\to t,\ d\to t\}\) の容量も \(9+8=17\) なので、最小カットは二つあります。\(c(c,t)\) を 5 に下げると二つ目のカットだけがボトルネックになり、最大流は 13 に下がります。",
 r"With irrational capacities Ford and Fulkerson's method, if it chooses paths badly, can run forever and converge to the wrong value; shortest paths avoid this. The minimum cut need not be unique, and the one found is the one closest to the source. The matching networks are drawn with unit capacities on every edge, so their labels are left off.",
 r"容量が無理数のとき、フォード・ファルカーソンの方法は道の選び方が悪いと終わらず、誤った値に収束することがあります。最短の道を選べばこれは起こりません。最小カットは一意とは限らず、見つかるのは源点に最も近いものです。マッチングのネットワークはどの辺も容量 1 なので、ラベルを省いています。",
 'Why can a flow never exceed the capacity of any cut?','流れがどのカットの容量も超えられないのはなぜですか？',
 r"Sum the conservation law over the nodes of \(S\): the net flow out of \(S\) equals the flow out of \(s\), which is \(|f|\). That net flow is the flow on edges leaving \(S\) minus the flow on edges entering it, at most the capacity of the edges leaving \(S\), which is \(c(S,\bar S)\).",
 r"保存則を \(S\) の頂点について足し合わせると、\(S\) から出る正味の流れは \(s\) から出る流れ \(|f|\) に等しくなります。その正味の流れは \(S\) から出る辺の流れから \(S\) に入る辺の流れを引いたもので、\(S\) から出る辺の容量、つまり \(c(S,\bar S)\) 以下です。",
 [c('net','Network','ネットワーク',0,2,1,0,[['Pipes','管のネットワーク'],['Matching: Hall holds','マッチング：ホールの条件が成立'],['Matching: Hall fails','マッチング：ホールの条件が不成立']]),p('cap',r'Capacity of \(c\to t\) (pipes)',r'\(c\to t\) の容量（管）',1,14,1,9)])])
