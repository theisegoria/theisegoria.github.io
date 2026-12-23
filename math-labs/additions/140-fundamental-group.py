# Addition by hand: the fundamental group and covering spaces (exec'd by build.py). Labs 2 and 3 are 3D.
add_expansion('fundamental-group','The fundamental group and covering spaces','基本群と被覆空間',r"""A loop in a space \(X\) is a path that starts and ends at a base point \(x_0\). Two loops are homotopic when one can be deformed into the other through loops at \(x_0\), and the homotopy classes form a group, the fundamental group \(\pi_1(X,x_0)\): the product runs one loop and then the other, the identity is the constant loop, and the inverse runs a loop backwards. It is the first algebraic invariant that tells apart shapes which no count of points or dimensions separates.

A disc and a sphere have trivial \(\pi_1\); the circle has \(\pi_1(S^1)\cong\mathbb Z\), counted by the winding number; the torus has \(\mathbb Z^2\); and the figure-eight, like the plane with two holes, has the free group \(F(a,b)\), in which \(ab\neq ba\).

The tool that computes these groups is the covering space. A map \(p:\tilde X\to X\) is a covering when every point of \(X\) has a neighborhood whose preimage is a disjoint union of copies of it, as a helix sits over a circle. Paths lift uniquely once the starting point is chosen, and homotopies lift too, so the endpoint of a lifted loop depends only on the class of the loop.

When \(\tilde X\) is simply connected, the universal cover, the fiber over \(x_0\) is in bijection with \(\pi_1(X,x_0)\): the line over the circle gives \(\mathbb Z\), the plane over the torus gives \(\mathbb Z^2\), and the tree with four edges at every vertex over the figure-eight gives the free group. Connected covers correspond to subgroups of \(\pi_1\), much as field extensions correspond to subgroups of a Galois group, and van Kampen's theorem computes \(\pi_1\) of a space from the pieces it is glued from: gluing a disc to the figure-eight along \(aba^{-1}b^{-1}\) makes the torus and makes \(a\) and \(b\) commute.

The experiments deform loops around two holes and read off their words, lift loops from the circle to the helix, and compare the torus with the figure-eight through their universal covers.""",r"""空間 \(X\) のループとは、基点 \(x_0\) から出発して \(x_0\) に戻る道のことです。一方を \(x_0\) を基点とするループのまま他方へ変形できるとき、二つのループはホモトピックであるといい、ホモトピー類の全体は群、つまり基本群 \(\pi_1(X,x_0)\) をなします。積は一方のループをたどってから他方をたどること、単位元は定値ループ、逆元はループを逆向きにたどることです。基本群は、点の数や次元を数えるだけでは区別できない形を見分ける、最初の代数的不変量です。

円板と球面の \(\pi_1\) は自明で、円周は回転数で数えられる \(\pi_1(S^1)\cong\mathbb Z\) をもち、トーラスは \(\mathbb Z^2\) をもちます。8 の字は、2 点を除いた平面と同じく自由群 \(F(a,b)\) をもち、そこでは \(ab\neq ba\) です。

これらの群を計算する道具が被覆空間です。写像 \(p:\tilde X\to X\) が被覆であるとは、\(X\) のどの点にも、逆像がその近傍の写しの互いに素な和集合になるような近傍があることで、螺旋が円の上に乗っている様子がその典型です。出発点を決めれば道はただ一つに持ち上がり、ホモトピーも持ち上がるので、持ち上げたループの終点はループの類だけで決まります。

\(\tilde X\) が単連結、つまり普遍被覆のときは、\(x_0\) の上のファイバーが \(\pi_1(X,x_0)\) と一対一に対応します。円の上の直線からは \(\mathbb Z\)、トーラスの上の平面からは \(\mathbb Z^2\)、8 の字の上の、どの頂点からも 4 本の辺が出る木からは自由群が得られます。連結な被覆は \(\pi_1\) の部分群と対応し、その様子は体の拡大とガロア群の部分群の対応によく似ています。ファン・カンペンの定理は、貼り合わせた部品から空間の \(\pi_1\) を計算します。8 の字に \(aba^{-1}b^{-1}\) に沿って円板を貼るとトーラスになり、\(a\) と \(b\) が可換になります。

ここでの実験では、2 つの穴のまわりのループを変形してその語を読み取ったり、円の上のループを螺旋へ持ち上げたり、トーラスと 8 の字を普遍被覆を通して比べたりできます。""",'geometry','Topological spaces, continuity, connectedness and quotient spaces; groups, homomorphisms and generators; complex numbers and the exponential function','位相空間、連続性、連結性と商空間、群、準同型と生成元、複素数と指数関数','A. Hatcher · Algebraic Topology, Chapter 1: The Fundamental Group (Cornell University)','https://pi.math.cornell.edu/~hatcher/AT/ATpage.html',[
L('fg-punctured-plane','1. Loops around two holes: the free group','1. 2 つの穴のまわりのループ：自由群',
 r"""The plane with two points removed, \(X=\mathbb R^2\setminus\{p,q\}\), is the simplest space whose fundamental group is not abelian. Let \(a\) be a loop at \(x_0\) that goes once counterclockwise around \(p\), and \(b\) one that goes around \(q\).

Try: Drag the handles.

Every loop is homotopic to a product of these and their inverses, and two products are homotopic exactly when they reduce to the same word after canceling adjacent pairs \(xx^{-1}\): \(\pi_1(X,x_0)\) is the free group \(F(a,b)\).

The figure shows how to read the word off a loop. Cut the plane along the upward rays from \(p\) and \(q\). What remains is simply connected, so a loop is determined up to homotopy by the order in which it crosses the cuts: right to left above \(p\) writes \(a\), left to right writes \(a^{-1}\), and the cut above \(q\) writes \(b^{\pm1}\) in the same way. As long as the loop does not pass through a hole, crossings can only appear or disappear in adjacent canceling pairs, so the reduced word never changes.

The graph beside it shows the angle at which each hole sees the moving point. Its net change is the winding number about that hole, and it equals the exponent sum of the corresponding letter. The winding numbers define a homomorphism \(F(a,b)\to\mathbb Z^2\), the abelianization, which forgets the order: \(ab\) and \(ba\) both map to \((1,1)\), and the commutator \(aba^{-1}b^{-1}\) maps to \((0,0)\) although it cannot be shrunk to a point.""",
 r"""平面から 2 点を除いた \(X=\mathbb R^2\setminus\{p,q\}\) は、基本群が可換でない最も簡単な空間です。\(x_0\) を基点として \(p\) のまわりを反時計回りに 1 周するループを \(a\)、\(q\) のまわりを 1 周するループを \(b\) とします。

試す：ハンドルをドラッグしてください。

どのループもこれらとその逆元の積にホモトピックで、二つの積がホモトピックになるのは、隣り合う \(xx^{-1}\) を消していったときに同じ語になる場合に限ります。つまり \(\pi_1(X,x_0)\) は自由群 \(F(a,b)\) です。

図はループから語を読み取る方法を示しています。平面を \(p\) と \(q\) から上へ伸びる半直線で切ります。残りは単連結なので、ループはホモトピーを除いて、切れ目を横切る順序で決まります。\(p\) の上を右から左へ横切ると \(a\)、左から右へ横切ると \(a^{-1}\) を書き、\(q\) の上の切れ目でも同じように \(b^{\pm1}\) を書きます。ループが穴を通らないかぎり、通過は隣り合って打ち消し合う組でしか現れたり消えたりしないので、簡約語は決して変わりません。

隣のグラフは、各穴から動く点を見る角度です。その正味の変化がその穴のまわりの回転数で、対応する文字の指数の和に等しくなります。回転数は準同型 \(F(a,b)\to\mathbb Z^2\)、つまりアーベル化を定め、これは順序を忘れます。\(ab\) と \(ba\) はどちらも \((1,1)\) に写り、交換子 \(aba^{-1}b^{-1}\) は 1 点に縮められないのに \((0,0)\) に写ります。""",
 [('Fundamental group','基本群',r"\pi_1(\mathbb R^2\setminus\{p,q\},x_0)\cong F(a,b)"),
  ('Winding number','回転数',r"n_p(\gamma)=\frac1{2\pi}\oint_\gamma d\theta_p"),
  ('Forgetting the order','順序を忘れる写像',r"F(a,b)\to\mathbb Z^2,\ w\mapsto(n_p,n_q)"),
  ('Number of reduced words','簡約語の個数',r"\#\{w\ \text{reduced}:|w|=n\}=4\cdot3^{n-1}")],
 r"A loop that crosses the cuts in the order \(a\,b\,b^{-1}a^{-1}b\) reduces to \(b\): the middle pair \(bb^{-1}\) is a detour across the cut above \(q\) and straight back, and once it is pulled away the pair \(aa^{-1}\) cancels too. Its winding numbers are \((0,1)\). The commutator \(aba^{-1}b^{-1}\) has no adjacent inverse pair, so it is already reduced and not trivial, yet its winding numbers are \((0,0)\).",
 r"切れ目を \(a\,b\,b^{-1}a^{-1}b\) の順に横切るループは \(b\) に簡約されます。真ん中の \(bb^{-1}\) は \(q\) の上の切れ目を横切ってすぐ戻る寄り道で、それを引き戻すと \(aa^{-1}\) も消えます。回転数は \((0,1)\) です。交換子 \(aba^{-1}b^{-1}\) には隣り合う逆元の組がないので、すでに簡約されていて自明ではありませんが、回転数は \((0,0)\) です。",
 r"The word depends on the choice of cuts and base point. Other cuts give the same group with other generators, related by an automorphism of \(F(a,b)\), and moving the base point along a path conjugates every class. Homotopies here keep \(x_0\) fixed. If the base point is allowed to move, loops are classified only up to conjugacy, and \(ab\) becomes freely homotopic to \(ba=a^{-1}(ab)a\).",
 r"語は切れ目と基点の選び方によります。別の切れ目を選ぶと、\(F(a,b)\) の自己同型で移り合う別の生成元で同じ群が得られ、基点を道に沿って動かすとすべての類が共役で移ります。ここでのホモトピーは \(x_0\) を固定します。基点が動くことを許すと、ループは共役を除いてしか分類されず、\(ab\) は \(ba=a^{-1}(ab)a\) と自由ホモトピックになります。",
 'Can the commutator aba^{-1}b^{-1} be shrunk to a point in the plane with two holes?','2 つの穴をもつ平面で、交換子 aba^{-1}b^{-1} は 1 点に縮められますか？',
 r"No. It is a non-empty reduced word in the free group \(F(a,b)=\pi_1(X,x_0)\), so it is not the identity, even though its winding numbers about \(p\) and \(q\) are both 0. A rubber band laid along it cannot be pulled free without crossing a hole.",
 r"縮められません。自由群 \(F(a,b)=\pi_1(X,x_0)\) の空でない簡約語なので単位元ではありません。\(p\) と \(q\) のまわりの回転数はどちらも 0 ですが、これに沿わせた輪ゴムは、穴を横切らずには外せません。",
 [c('w','Starting loop','最初のループ',0,5,1,4,[[r'\(e\)',r'\(e\)'],[r'\(a\)',r'\(a\)'],[r'\(ab\)',r'\(ab\)'],[r'\(ba\)',r'\(ba\)'],[r'\(aba^{-1}b^{-1}\)',r'\(aba^{-1}b^{-1}\)'],[r'\(a^2b^{-1}\)',r'\(a^2b^{-1}\)']])]),
L('fg-helix-cover','2. The helix over the circle: lifting loops','2. 円の上の螺旋：ループを持ち上げる',
 r"""The map \(p:\mathbb R\to S^1\), \(p(x)=e^{2\pi ix}\), wraps the line around the circle infinitely often. Drawn with \(x\) as height, the line becomes a helix over the circle and \(p\) becomes the vertical projection.

Try: Raise the homotopy parameter \(s\) and watch the loop straighten while the end of its lift stays put.

It is a covering map: a small arc of the circle has as its preimage a stack of disjoint arcs, one on each turn of the helix, each carried homeomorphically onto it. Covering maps lift paths. Given a path \(\gamma\) in \(S^1\) and a point \(\tilde x_0\) over its start, there is exactly one path \(\tilde\gamma\) in \(\mathbb R\) with \(p\circ\tilde\gamma=\gamma\) and \(\tilde\gamma(0)=\tilde x_0\), built arc by arc along the stacks.

A loop at \(1\) lifts from \(0\) to a path that ends at an integer, because its end lies over \(1\), and that integer \(\tilde\gamma(1)\) is the degree of the loop, its net number of turns. Homotopies lift as well, and during a homotopy of loops the endpoint of the lift moves continuously inside the discrete set \(\mathbb Z\), so it cannot move at all.

The degree is therefore a function on \(\pi_1(S^1,1)\). It is a homomorphism (lift the second loop from where the first one ended), it is onto (\(t\mapsto e^{2\pi int}\) has degree \(n\)), and it is one-to-one (if the lift ends at 0, the straight-line homotopy in \(\mathbb R\), pushed down by \(p\), shrinks the loop). Hence \(\pi_1(S^1)\cong\mathbb Z\).

The experiment uses the loop \(\gamma(t)=e^{2\pi i\varphi(t)}\) with \(\varphi(t)=nt+(1-s)A\sin4\pi t\): the amplitude \(A\) makes it double back, the homotopy parameter \(s\) straightens it, and the end of the lift stays at \(n\) throughout.""",
 r"""写像 \(p:\mathbb R\to S^1\)、\(p(x)=e^{2\pi ix}\) は、直線を円に無限回巻きつけます。\(x\) を高さとして描くと、直線は円の上の螺旋になり、\(p\) は真下への射影になります。

試す：ホモトピーのパラメータ \(s\) を大きくして、持ち上げの終点が動かないままループがまっすぐになる様子を見てください。

これは被覆写像です。円の小さな弧の逆像は、螺旋の各段に一つずつある互いに素な弧の積み重なりで、どの弧も元の弧へ同相に写ります。被覆写像は道を持ち上げます。\(S^1\) の道 \(\gamma\) とその始点の上の点 \(\tilde x_0\) を与えると、\(p\circ\tilde\gamma=\gamma\) かつ \(\tilde\gamma(0)=\tilde x_0\) を満たす \(\mathbb R\) の道 \(\tilde\gamma\) がちょうど一つあり、積み重なりに沿って弧ごとに組み立てられます。

\(1\) を基点とするループを \(0\) から持ち上げると、終点は \(1\) の上にあるので整数で終わり、その整数 \(\tilde\gamma(1)\) がループの次数、つまり正味の回転数です。ホモトピーも持ち上がり、ループのホモトピーのあいだ、持ち上げの終点は離散集合 \(\mathbb Z\) の中を連続的に動くので、まったく動けません。

したがって次数は \(\pi_1(S^1,1)\) 上の関数です。これは準同型であり（2 番目のループを 1 番目が終わった点から持ち上げます）、全射であり（\(t\mapsto e^{2\pi int}\) の次数は \(n\) です）、単射です（持ち上げが 0 で終われば、\(\mathbb R\) での直線ホモトピーを \(p\) で押し下げるとループが縮みます）。よって \(\pi_1(S^1)\cong\mathbb Z\) です。

実験では \(\varphi(t)=nt+(1-s)A\sin4\pi t\) として、ループ \(\gamma(t)=e^{2\pi i\varphi(t)}\) を使います。振幅 \(A\) はループを引き返させ、ホモトピーのパラメータ \(s\) はループをまっすぐにし、その間ずっと持ち上げの終点は \(n\) にとどまります。""",
 [('Covering map','被覆写像',r"p(x)=e^{2\pi ix}"),
  ('Lift of a loop','ループの持ち上げ',r"p\circ\tilde\gamma=\gamma,\quad \tilde\gamma(0)=0"),
  ('Degree','次数',r"\deg\gamma=\tilde\gamma(1)\in\mathbb Z"),
  ('Group of the circle','円の基本群',r"\begin{aligned}&\pi_1(S^1,1)\xrightarrow{\ \cong\ }\mathbb Z\\&[\gamma]\mapsto\tilde\gamma(1)\end{aligned}")],
 r"Take \(n=1\) and \(A=0.35\). Then \(\tilde\gamma'(t)=1+1.4\pi\cos4\pi t\) is negative near \(t=\tfrac14\) and \(t=\tfrac34\), so the point on the circle turns back twice: \(\tilde\gamma(\tfrac14)=0.25\) but \(\tilde\gamma(\tfrac38)=0.375-0.35=0.025\). Yet \(\tilde\gamma(1)=1\). The loop goes around once, and as \(s\) runs from 0 to 1 it is deformed into \(t\mapsto e^{2\pi it}\) with the end of the lift held at 1.",
 r"\(n=1\)、\(A=0.35\) とします。\(\tilde\gamma'(t)=1+1.4\pi\cos4\pi t\) は \(t=\tfrac14\) と \(t=\tfrac34\) の近くで負になるので、円の上の点は 2 回引き返します。\(\tilde\gamma(\tfrac14)=0.25\) ですが \(\tilde\gamma(\tfrac38)=0.375-0.35=0.025\) です。それでも \(\tilde\gamma(1)=1\) です。ループは 1 周し、\(s\) を 0 から 1 まで動かすと、持ち上げの終点を 1 に保ったまま \(t\mapsto e^{2\pi it}\) へ変形されます。",
 r"A lift is unique only once its starting point is fixed. Lifts of the same loop from different integers differ by an integer translation, a deck transformation of the cover, and each ends at its start plus the degree. In the figure both strips have a width that records the time \(t\), only so that passes back and forth can be told apart: the circle and its cover are curves. The helix rises 0.44 units per turn.",
 r"持ち上げが一意になるのは、出発点を固定したときだけです。同じループを別の整数から持ち上げたものは、整数の平行移動、つまり被覆変換だけ違い、どれも出発点に次数を足した点で終わります。図では、行きと帰りの通過を見分けるためだけに、どちらの帯にも時刻 \(t\) を表す幅をもたせています。円とその被覆は曲線です。螺旋は 1 周ごとに 0.44 だけ上がります。",
 'Why is the circle not simply connected?','円周が単連結でないのはなぜですか？',
 r"The loop \(t\mapsto e^{2\pi it}\) lifts from 0 to a path ending at 1. If it were homotopic to the constant loop, the homotopy would lift, and the endpoint of the lift would have to move continuously from 1 to 0 while staying in the discrete fiber \(\mathbb Z\), which is impossible.",
 r"ループ \(t\mapsto e^{2\pi it}\) を 0 から持ち上げると 1 で終わる道になります。もし定値ループとホモトピックなら、ホモトピーが持ち上がり、持ち上げの終点は離散的なファイバー \(\mathbb Z\) にとどまったまま 1 から 0 へ連続的に動かなければなりませんが、それは不可能です。",
 [p('n',r'Degree \(n\)',r'次数 \(n\)',-3,3,1,2),p('A',r'Amplitude \(A\)',r'振幅 \(A\)',0,0.6,0.01,0.3),p('s',r'Homotopy \(s\)',r'ホモトピー \(s\)',0,1,0.01,0),p('t',r'Time \(t\)',r'時刻 \(t\)',0,1,0.01,1)]),
L('fg-torus-eight','3. The torus and the figure-eight: when generators commute','3. トーラスと 8 の字：生成元が可換になるとき',
 r"""The torus \(T^2=\mathbb R^2/\mathbb Z^2\) and the figure-eight \(S^1\vee S^1\) both have two basic loops \(a\) and \(b\) through a base point. On the figure-eight they generate a free group; on the torus they commute.

Try: Compare the lifts of \(ab\), \(ba\) and \(aba^{-1}b^{-1}\) in the plane and in the tree, and see where each one ends.

The universal covers show why. The plane covers the torus by \((u,v)\mapsto(e^{2\pi iu},e^{2\pi iv})\): \(a\) lifts to a unit step to the right, \(b\) to a unit step up, and the fiber over \(x_0\) is the lattice \(\mathbb Z^2\). A loop lifts to a path from the origin to its exponent sums \((p,q)\).

Because the plane is convex, the straight-line homotopy \(H_s(t)=(1-s)\tilde\gamma(t)+s\,t\,(p,q)\) keeps both ends fixed and deforms the loop into the straight loop of class \((p,q)\). In particular \(ab\) and \(ba\) both end at \((1,1)\), and the commutator \(aba^{-1}b^{-1}\) lifts to the boundary of the unit square and shrinks across it.

The universal cover of the figure-eight is the tree in which every vertex has four edges, labeled \(a\), \(a^{-1}\), \(b\), \(b^{-1}\). A loop lifts to a walk in the tree, and a stretch that goes out along an edge and straight back can be pulled away. That is the only possible simplification, because a walk without backtracking in a tree never returns to a vertex. So the walk ends at the vertex of the reduced word, and two loops are homotopic exactly when their reduced words agree: \(\pi_1(S^1\vee S^1)=F(a,b)\).

The torus is the figure-eight with a disc glued along \(aba^{-1}b^{-1}\), and by van Kampen's theorem that disc is exactly what turns \(F(a,b)\) into \(\mathbb Z^2\).""",
 r"""トーラス \(T^2=\mathbb R^2/\mathbb Z^2\) と 8 の字 \(S^1\vee S^1\) は、どちらも基点を通る 2 つの基本的なループ \(a\) と \(b\) をもちます。8 の字ではこれらは自由群を生成し、トーラスでは可換です。

試す：\(ab\)、\(ba\)、\(aba^{-1}b^{-1}\) の持ち上げを平面と木で比べ、それぞれがどこで終わるかを確かめてください。

理由は普遍被覆からわかります。平面は \((u,v)\mapsto(e^{2\pi iu},e^{2\pi iv})\) によってトーラスを覆います。\(a\) は右への 1 歩、\(b\) は上への 1 歩に持ち上がり、\(x_0\) の上のファイバーは格子 \(\mathbb Z^2\) です。ループは原点から指数の和 \((p,q)\) への道に持ち上がります。

平面は凸なので、直線ホモトピー \(H_s(t)=(1-s)\tilde\gamma(t)+s\,t\,(p,q)\) は両端を固定したまま、ループを類 \((p,q)\) のまっすぐなループへ変形します。とくに \(ab\) と \(ba\) はどちらも \((1,1)\) で終わり、交換子 \(aba^{-1}b^{-1}\) は単位正方形の周に持ち上がって、正方形を横切って縮みます。

8 の字の普遍被覆は、どの頂点からも \(a\)、\(a^{-1}\)、\(b\)、\(b^{-1}\) の 4 本の辺が出る木です。ループは木の上の歩みに持ち上がり、辺に沿って出ていってそのまま戻る部分は引き戻せます。木の上で後戻りしない歩みは決して同じ頂点に戻らないので、できる簡約はそれだけです。したがって歩みは簡約語の頂点で終わり、二つのループがホモトピックになるのは簡約語が一致するときちょうどです。つまり \(\pi_1(S^1\vee S^1)=F(a,b)\) です。

トーラスは 8 の字に \(aba^{-1}b^{-1}\) に沿って円板を貼ったもので、ファン・カンペンの定理によれば、その円板こそが \(F(a,b)\) を \(\mathbb Z^2\) に変えるのです。""",
 [('Torus','トーラス',r"\pi_1(T^2)\cong\mathbb Z^2=\langle a,b\mid aba^{-1}b^{-1}\rangle"),
  ('Figure-eight','8 の字',r"\pi_1(S^1\vee S^1)\cong F(a,b)"),
  ('Straight-line homotopy','直線ホモトピー',r"H_s(t)=(1-s)\,\tilde\gamma(t)+s\,t\,(p,q)"),
  ('Growth of the tree','木の広がり',r"\#\{\text{vertices at distance }n\}=4\cdot3^{n-1}")],
 r"The word \(ab\,b^{-1}a\,b^{-1}\) lifts on the torus to a path from \((0,0)\) to \((2,-1)\), so there it is homotopic to \(a^2b^{-1}\) and to the straight loop \(t\mapsto(2t,-t)\). On the figure-eight the pair \(bb^{-1}\) retracts and leaves the reduced word \(a^2b^{-1}\), so it equals \(a^2b^{-1}\) there too. The conjugate \(bab^{-1}\) behaves differently: on the torus its lift ends at \((1,0)\), like that of \(a\), while on the tree it ends three edges from the start, at a different vertex from \(a\).",
 r"語 \(ab\,b^{-1}a\,b^{-1}\) はトーラスでは \((0,0)\) から \((2,-1)\) への道に持ち上がるので、そこでは \(a^2b^{-1}\) とも、まっすぐなループ \(t\mapsto(2t,-t)\) ともホモトピックです。8 の字では \(bb^{-1}\) の組が引き戻されて簡約語 \(a^2b^{-1}\) が残るので、そこでも \(a^2b^{-1}\) に等しくなります。共役 \(bab^{-1}\) は事情が違います。トーラスでは持ち上げが \(a\) と同じく \((1,0)\) で終わりますが、木の上では出発点から 3 本の辺だけ離れた、\(a\) とは別の頂点で終わります。",
 r"Only based homotopies count here: the base point stays fixed throughout. Without a base point, loops on the figure-eight are classified by conjugacy classes, and \(bab^{-1}\) becomes freely homotopic to \(a\). The tree is drawn with each level 0.47 times as long as the one before so that it fits on the page; in the true cover every edge has the same length. Successive passes of a loop are drawn slightly apart so that they can be seen.",
 r"ここで数えるのは基点つきのホモトピーだけで、基点はずっと固定されています。基点を決めなければ、8 の字のループは共役類で分類され、\(bab^{-1}\) は \(a\) と自由ホモトピックになります。木は紙面に収まるよう、各段を一つ前の 0.47 倍の長さで描いています。本当の被覆ではどの辺も同じ長さです。ループが何度も通る部分は、見えるよう少しずつ離して描いています。",
 'Is the commutator aba^{-1}b^{-1} trivial on the torus? On the figure-eight?','交換子 aba^{-1}b^{-1} はトーラスで自明ですか？ 8 の字ではどうですか？',
 r"On the torus, yes: its lift is the closed boundary of the unit square in \(\mathbb R^2\), and the straight-line homotopy shrinks it to the base point. On the figure-eight, no: it is a reduced word, its lift to the tree ends four edges from the start, and no homotopy can move that endpoint.",
 r"トーラスでは自明です。持ち上げは \(\mathbb R^2\) の単位正方形の閉じた周で、直線ホモトピーで基点まで縮みます。8 の字では自明ではありません。簡約語なので、木への持ち上げは出発点から 4 本の辺だけ離れた所で終わり、どんなホモトピーもその終点を動かせません。",
 [c('space','Space','空間',0,1,1,0,[['Torus','トーラス'],['Figure-eight','8 の字']]),c('w','Loop','ループ',0,5,1,2,[[r'\(ab\)',r'\(ab\)'],[r'\(ba\)',r'\(ba\)'],[r'\(aba^{-1}b^{-1}\)',r'\(aba^{-1}b^{-1}\)'],[r'\(bab^{-1}\)',r'\(bab^{-1}\)'],[r'\(abb^{-1}a^{-1}\)',r'\(abb^{-1}a^{-1}\)'],[r'\(abb^{-1}ab^{-1}\)',r'\(abb^{-1}ab^{-1}\)']]),p('s',r'Homotopy \(s\)',r'ホモトピー \(s\)',0,1,0.01,0.4),p('t',r'Point along the loop \(t\)',r'ループ上の点 \(t\)',0,1,0.01,1)])])
