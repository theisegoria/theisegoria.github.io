
# Addition by hand: free groups and group presentations (exec'd by build.py). Lab 2 is 3D.
add_expansion('free-groups','Free groups and group presentations','自由群と群の表示',r"""The free group \(F(a,b)\) is the group of all words in the letters \(a,a^{-1},b,b^{-1}\), multiplied by writing one word after another and canceling adjacent pairs \(xx^{-1}\) and \(x^{-1}x\). Every word reduces to a unique reduced word, whatever order the cancellations are made in, and two words are equal in \(F(a,b)\) exactly when their reduced forms agree, so the elements are the reduced words and nothing else: no relation holds between \(a\) and \(b\) except the ones every group must satisfy.

Its Cayley graph, with an edge from \(g\) to \(ga\) and from \(g\) to \(gb\), is the tree in which every vertex has four edges, and the reduced word of \(g\) spells the unique path from \(1\) to \(g\). Freeness is a universal property: any choice of two elements in any group \(G\) extends to exactly one homomorphism \(F(a,b)\to G\).

Every group is therefore a quotient of a free group, and a presentation \(\langle S\mid R\rangle\) names a group as the free group on the generators \(S\) divided by the smallest normal subgroup containing the relators \(R\). The dihedral group of order \(2n\) is \(\langle s,r\mid s^2,r^n,(sr)^2\rangle\), the rotation group of the icosahedron is \(\langle s,t\mid s^2,t^3,(st)^5\rangle\), and every wallpaper group has a short presentation of the same kind.

A presentation is a compact description but a treacherous one: there is no algorithm that decides in general whether two words are equal in a finitely presented group (Novikov and Boone), nor whether the group is trivial (Adian and Rabin). For finite groups the Todd–Coxeter procedure always succeeds, enumerating the cosets of a subgroup until the table of how the generators permute them closes up.

The other half of the theory concerns subgroups. Every subgroup of a free group is free (Nielsen and Schreier), a subgroup of index \(n\) in a free group of rank \(k\) has rank \(1+n(k-1)\), and Stallings showed how to see all of this in a graph: fold the loops that spell a subgroup's generators until the labeling is deterministic, and the result decides membership, computes the rank and reveals the index. The experiments realize \(F(a,b)\) as hyperbolic isometries and prove it free by ping-pong, run coset enumeration on finite and infinite presentations and build their Cayley complexes in space, and fold subgroups of \(F(a,b)\) into their Stallings graphs.""",r"""自由群 \(F(a,b)\) は、文字 \(a,a^{-1},b,b^{-1}\) からなるすべての語の群です。積は語を並べて書き、隣り合う \(xx^{-1}\) や \(x^{-1}x\) を打ち消すことで定めます。どの語も、打ち消す順序によらずただ一つの既約語に簡約され、2 つの語が \(F(a,b)\) で等しいのは既約形が一致するときちょうどです。したがって元とは既約語そのもので、\(a\) と \(b\) の間には、どの群でも成り立つ関係以外の関係は何もありません。

\(g\) から \(ga\) と \(gb\) へ辺を引いたケイリーグラフは、どの頂点にも 4 本の辺がある木で、\(g\) の既約語は \(1\) から \(g\) へのただ一つの道をつづっています。自由性は普遍性として述べられます。任意の群 \(G\) の 2 つの元を選ぶと、それはちょうど一つの準同型 \(F(a,b)\to G\) に延びます。

したがってどの群も自由群の商であり、表示 \(\langle S\mid R\rangle\) は、生成元 \(S\) 上の自由群を、関係子 \(R\) を含む最小の正規部分群で割った群を指定します。位数 \(2n\) の二面体群は \(\langle s,r\mid s^2,r^n,(sr)^2\rangle\)、正二十面体の回転群は \(\langle s,t\mid s^2,t^3,(st)^5\rangle\) で、どの壁紙群にも同じような短い表示があります。

表示は簡潔な記述ですが、油断のならない記述でもあります。有限表示群で 2 つの語が等しいかどうかを一般に判定するアルゴリズムは存在せず（ノヴィコフとブーン）、群が自明かどうかを判定するアルゴリズムもありません（アジャンとラビン）。有限群に対しては、トッド・コクセターの方法が必ず成功します。部分群の剰余類を列挙し、生成元がそれらをどう置換するかの表が閉じるまで続けます。

理論のもう半分は部分群についてです。自由群の部分群はどれも自由群であり（ニールセンとシュライアー）、階数 \(k\) の自由群の指数 \(n\) の部分群は階数 \(1+n(k-1)\) をもちます。スターリングスは、これらすべてをグラフの上で見る方法を示しました。部分群の生成元をつづるループを、ラベルの付き方が決定的になるまで折りたたむと、その結果が所属を判定し、階数を計算し、指数を明らかにします。ここでの実験では、\(F(a,b)\) を双曲的等長変換として実現してピンポン論法で自由であることを証明し、有限と無限の表示に剰余類の列挙を走らせてそのケイリー複体を空間に組み立て、\(F(a,b)\) の部分群をスターリングスのグラフに折りたたみます。""",'foundations','Groups, subgroups, cosets and homomorphisms; group actions, orbits and stabilizers; graphs and trees; for the first experiment, the Poincaré disc model of the hyperbolic plane','群・部分群・剰余類・準同型、群作用・軌道・固定部分群、グラフと木、最初の実験には双曲平面のポアンカレ円板模型','C. Löh · Geometric Group Theory: An Introduction (Springer Universitext, 2017), Chapters 2 and 4','https://link.springer.com/book/10.1007/978-3-319-72254-2',[
L('fgp-pingpong',r'1. The Cayley tree of \(F(a,b)\) and the ping-pong lemma',r'1. \(F(a,b)\) のケイリー木とピンポン補題',
 r"""A word in \(a,a^{-1},b,b^{-1}\) is a walk in the Cayley graph of \(F(a,b)\): start at \(1\) and, for each letter \(x\), step from the current vertex \(g\) to \(gx\). Because the graph is a tree, a walk that steps along an edge and straight back has made no progress, and canceling that pair \(xx^{-1}\) removes the detour.

Try: Type a word with the keys or drag the gold endpoint along the edges; spurs that cancel are drawn dashed, and Play cancels them one pair at a time.

Canceling every such pair, in any order, leaves the reduced word, which is the one path without backtracking, the geodesic from \(1\) to the endpoint. That is the whole proof that reduced forms are unique, once one knows that the tree exists.

To see a tree one needs a group acting on something with room to spare, and the hyperbolic plane has plenty: its circles grow exponentially, as the tree's spheres do, with \(4\cdot3^{n-1}\) vertices at distance \(n\). Let \(a\) be the hyperbolic translation of the Poincaré disc by distance \(\ell\) along the horizontal diameter, \(a(z)=(z+t)/(1+tz)\) with \(t=\tanh(\ell/2)\), and \(b\) the same translation along the vertical diameter.

Each letter \(x\) has an isometric circle, and the four of them cut off caps \(U_a,U_{a^{-1}},U_b,U_{b^{-1}}\) at the ends of the two axes, with the property that \(x\) maps everything outside \(U_{x^{-1}}\) into \(U_x\). When the caps are disjoint, which happens exactly when \(\ell>2\ln(1+\sqrt2)\), the ping-pong lemma applies: for a reduced word \(w=x_1\cdots x_n\), the point \(w\cdot0\) is pushed into \(U_{x_n}\), then \(U_{x_{n-1}}\), and so on, ending in \(U_{x_1}\), so \(w\cdot0\neq0\) and \(w\) does not act as the identity.

Hence \(a\) and \(b\) generate a free group, and the orbit of \(0\) with geodesics between neighbors draws its Cayley tree, with each edge of hyperbolic length \(\ell\).""",
 r"""\(a,a^{-1},b,b^{-1}\) の語は、\(F(a,b)\) のケイリーグラフの上の歩みです。\(1\) から出発し、各文字 \(x\) について、いまの頂点 \(g\) から \(gx\) へ進みます。グラフが木なので、ある辺を進んでそのまま戻った歩みは何も進んでおらず、その組 \(xx^{-1}\) を打ち消すと回り道が消えます。

試す：キーで語を入力するか、金色の終点を辺に沿ってドラッグしてください。打ち消し合う枝は破線で描かれ、再生するとそれを 1 組ずつ打ち消します。

そのような組をどんな順序でもすべて打ち消すと既約語が残り、それは後戻りのないただ一つの道、つまり \(1\) から終点への測地線です。木が存在することさえわかれば、これが既約形の一意性の証明のすべてです。

木を見るには、余裕のある空間に作用する群が必要で、双曲平面には十分な余裕があります。その円周は、距離 \(n\) に \(4\cdot3^{n-1}\) 個の頂点がある木の球面と同じく、指数関数的に大きくなります。\(a\) を、ポアンカレ円板を水平な直径に沿って距離 \(\ell\) だけ動かす双曲的平行移動 \(a(z)=(z+t)/(1+tz)\)、\(t=\tanh(\ell/2)\) とし、\(b\) を垂直な直径に沿った同じ移動とします。

各文字 \(x\) には等長円があり、その 4 つが 2 本の軸の両端で領域 \(U_a,U_{a^{-1}},U_b,U_{b^{-1}}\) を切り取ります。\(x\) は \(U_{x^{-1}}\) の外側全体を \(U_x\) の中へ写すという性質があります。領域が互いに素なとき、それは \(\ell>2\ln(1+\sqrt2)\) のときちょうどですが、ピンポン補題が使えます。既約語 \(w=x_1\cdots x_n\) について、点 \(w\cdot0\) はまず \(U_{x_n}\)、次に \(U_{x_{n-1}}\) と押し込まれていき、最後に \(U_{x_1}\) に入るので、\(w\cdot0\neq0\) となり、\(w\) は恒等写像として作用しません。

したがって \(a\) と \(b\) は自由群を生成し、\(0\) の軌道を隣どうし測地線で結ぶと、その群のケイリー木が描けます。各辺の双曲的な長さは \(\ell\) です。""",
 [('Hyperbolic translation','双曲的平行移動',r"a(z)=\frac{z+t}{1+tz},\ \ t=\tanh\tfrac{\ell}{2}"),
  ('Ping-pong lemma','ピンポン補題',r"\begin{aligned}&x\big(\mathbb D\setminus U_{x^{-1}}\big)\subseteq U_x\\&\quad\Rightarrow\ x_1\cdots x_n\cdot 0\in U_{x_1}\ \ (\text{reduced})\end{aligned}"),
  ('Number of reduced words','既約語の個数',r"\#\{w:|w|=n\}=4\cdot 3^{\,n-1}")],
 r"The word \(ab\,b^{-1}a\,b\) cancels \(bb^{-1}\) and becomes \(a^2b\): the walk goes out along \(b\), comes straight back, and continues. With \(\ell=2.4\), \(t=\tanh1.2=0.834\), each cap meets the circle in an arc of half-angle \(\arccos0.834=33.5^\circ<45^\circ\), so the caps are disjoint, and \(a^2b\cdot0\) lies in \(U_a\), at hyperbolic distance at most \(3\ell=7.2\) from \(0\).",
 r"語 \(ab\,b^{-1}a\,b\) は \(bb^{-1}\) が打ち消し合って \(a^2b\) になります。歩みは \(b\) に沿って出ていき、そのまま戻ってきて先へ進みます。\(\ell=2.4\) では \(t=\tanh1.2=0.834\) で、各領域は半角 \(\arccos0.834=33.5^\circ<45^\circ\) の弧で円と交わるので、領域は互いに素です。\(a^2b\cdot0\) は \(U_a\) にあり、\(0\) からの双曲距離は \(3\ell=7.2\) 以下です。",
 r"The ping-pong lemma gives a sufficient condition, not a necessary one: for \(\ell\le2\ln(1+\sqrt2)\) the caps overlap and the picture proves nothing, though many such pairs still generate free groups. The disc picture is exact but shrinks edges near the rim, where the tree is drawn only to the chosen depth. The Cayley graph depends on the generating set: with generators \(a,b,ab\) the same group has a graph that is no longer a tree.",
 r"ピンポン補題は十分条件を与えるだけで、必要条件ではありません。\(\ell\le2\ln(1+\sqrt2)\) では領域が重なって図は何も証明しませんが、そのような組の多くもやはり自由群を生成します。円板の図は正確ですが、縁の近くでは辺が縮み、木は選んだ深さまでしか描いていません。ケイリーグラフは生成系に依存します。生成元を \(a,b,ab\) にすると、同じ群でもグラフはもう木ではありません。",
 'Why can the reduced word of an element never be shortened further by a different choice of cancellations?','元の既約語が、打ち消し方を変えてもそれ以上短くならないのはなぜですか？',
 r"A word is a walk in the Cayley tree from \(1\) to the element, and a reduced word is a walk with no immediate backtracking. In a tree there is exactly one such walk between two vertices, the geodesic, so every way of canceling ends with the same word, of length equal to the distance in the tree.",
 r"語はケイリー木の上で \(1\) からその元への歩みで、既約語はすぐに後戻りしない歩みです。木では 2 頂点の間にそのような歩みはちょうど 1 本、つまり測地線しかないので、どう打ち消しても同じ語に行き着き、その長さは木の上の距離に等しくなります。",
 [p('ell',r'Translation length \(\ell\)',r'平行移動の距離 \(\ell\)',1.2,3.6,0.02,1.9),p('depth','Depth of the tree drawn','描く木の深さ',2,6,1,5),c('w','Starting word','最初の語',0,5,1,1,[[r'\(aba^{-1}b^{-1}\)',r'\(aba^{-1}b^{-1}\)'],[r'\(abb^{-1}ab\)',r'\(abb^{-1}ab\)'],[r'\(aba^{-1}ab^{-1}a\)',r'\(aba^{-1}ab^{-1}a\)'],[r'\(a^2ba^{-2}b^{-1}\)',r'\(a^2ba^{-2}b^{-1}\)'],[r'\(ba^{-1}ab^{-2}b\)',r'\(ba^{-1}ab^{-2}b\)'],[r'\(ab^{-1}ba^{-1}bab\)',r'\(ab^{-1}ba^{-1}bab\)']])]),
L('fgp-todd-coxeter','2. Presentations: Todd–Coxeter enumeration and the Cayley complex','2. 群の表示：トッド・コクセター列挙とケイリー複体',
 r"""A presentation \(\langle S\mid R\rangle\) says what a group is without listing its elements, and the Todd–Coxeter procedure turns it back into a list. Its output is the coset table of a subgroup, here the trivial one: one row per element, recording for each generator \(x\) which row \(gx\) is.

Try: Scrub through the enumeration on the chart; drag the gold vertex to move \(p_0\) and watch the orbit collapse when it meets a rotation axis.

The procedure grows the table row by row. From each live row it traces every relator, which must lead back to where it started; where the trace runs into an empty entry it defines a new row, where only one entry is missing it fills it in (a deduction), and where the trace closes on the wrong row it has discovered that two rows are the same element and merges them (a coincidence), which can set off a cascade of further merges.

When every row has every entry and every relator closes at every row, the table is the regular permutation action of the group, and its number of rows is the order. For the dihedral presentation \(\langle s,r\mid s^2,r^n,(sr)^2\rangle\) this gives \(2n\), and for the triangle groups \(\langle s,t\mid s^2,t^3,(st)^k\rangle\) it gives \(6,12,24,60\) for \(k=2,3,4,5\), the dihedral group of order 6 and the rotation groups of the tetrahedron, the cube and the icosahedron, in agreement with \(2/(\tfrac12+\tfrac13+\tfrac1k-1)\).

The finished table is the Cayley graph, and filling each closed relator loop with a disc gives the Cayley complex, a simply connected space on which the group acts. These groups act on the sphere by rotations, so placing each element \(g\) at \(g\cdot p_0\) builds the complex as a polyhedron: triangles for \(t^3\), \(2k\)-gons for \((st)^k\), a sphere by Euler's formula. At \(k=6\) the angles of the triangle add up to \(\pi\), the group is the wallpaper group \(p6\), the complex is the Euclidean plane, and the enumeration never ends.

The third presentation, \(\langle x,y\mid xyx^{-1}y^{-2},\,yxy^{-1}x^{-2}\rangle\), looks as rich as the others, yet its table swells and then collapses to a single row.""",
 r"""表示 \(\langle S\mid R\rangle\) は、元を列挙せずに群が何であるかを述べます。トッド・コクセターの方法はそれを再び列挙に戻します。出力は部分群の剰余類表で、ここでは自明な部分群のものです。元ごとに 1 行あり、各生成元 \(x\) について \(gx\) がどの行かを記録します。

試す：グラフ上で列挙を前後にたどってください。金色の頂点をドラッグすると \(p_0\) が動き、回転軸に乗ると軌道がつぶれる様子が見えます。

この方法は表を 1 行ずつ育てます。生きている各行からすべての関係子をたどります。関係子は出発点に戻らなければなりません。たどる途中で空欄に当たれば新しい行を定義し、欠けている欄が 1 つだけならそれを埋め（推論）、違う行で閉じてしまえば 2 つの行が同じ元だとわかったので併合します（一致）。併合はさらに次々と併合を引き起こすことがあります。

すべての行のすべての欄が埋まり、すべての関係子がすべての行で閉じると、表は群の正則な置換作用になり、行の数が位数です。二面体群の表示 \(\langle s,r\mid s^2,r^n,(sr)^2\rangle\) では \(2n\) が得られ、三角群 \(\langle s,t\mid s^2,t^3,(st)^k\rangle\) では \(k=2,3,4,5\) に対して \(6,12,24,60\) が得られます。位数 6 の二面体群と、正四面体・立方体・正二十面体の回転群で、\(2/(\tfrac12+\tfrac13+\tfrac1k-1)\) と一致します。

完成した表はケイリーグラフで、閉じた関係子のループに円板を張るとケイリー複体になります。これは単連結な空間で、群はその上に作用します。これらの群は球面に回転として作用するので、各元 \(g\) を \(g\cdot p_0\) に置くと、複体が多面体として組み上がります。\(t^3\) からは三角形、\((st)^k\) からは \(2k\) 角形ができ、オイラーの公式から球面です。\(k=6\) では三角形の角の和が \(\pi\) になり、群は壁紙群 \(p6\)、複体はユークリッド平面で、列挙は終わりません。

3 つ目の表示 \(\langle x,y\mid xyx^{-1}y^{-2},\,yxy^{-1}x^{-2}\rangle\) はほかと同じくらい豊かに見えますが、表はふくらんだあとただ 1 行につぶれます。""",
 [('Order of a triangle group','三角群の位数',r"\begin{aligned}&\big|\langle s,t\mid s^2,t^3,(st)^k\rangle\big|\\&\quad=\frac{2}{\frac12+\frac13+\frac1k-1}=\frac{12k}{6-k}\ (k<6)\end{aligned}"),
  ("Euler's formula",'オイラーの公式',r"\begin{aligned}&V-E+F\\&\quad=|G|-\tfrac32|G|+\tfrac{|G|}{3}+\tfrac{|G|}{k}=2\end{aligned}"),
  ('Size of an orbit','軌道の大きさ',r"|G\cdot p_0|=\frac{|G|}{|\operatorname{Stab}p_0|}")],
 r"For \(k=5\): \(\tfrac12+\tfrac13+\tfrac15-1=\tfrac1{30}\), so \(|G|=60\). The complex has \(V=60\), \(E=30+60=90\) (thirty \(s\)-edges and sixty \(t\)-arrows), and \(F=20+12=32\) (twenty triangles and twelve decagons), so \(V-E+F=2\): it is a truncated dodecahedron. With \(p_0\) on a fivefold axis the 60 points collapse to the 12 vertices of an icosahedron.",
 r"\(k=5\) では \(\tfrac12+\tfrac13+\tfrac15-1=\tfrac1{30}\) なので \(|G|=60\) です。複体は \(V=60\)、\(E=30+60=90\)（\(s\) の辺 30 本と \(t\) の矢印 60 本）、\(F=20+12=32\)（三角形 20 枚と十角形 12 枚）で、\(V-E+F=2\) です。これは切頂十二面体です。\(p_0\) を 5 回軸の上に置くと、60 個の点は正二十面体の 12 個の頂点につぶれます。",
 r"Todd–Coxeter terminates exactly when the subgroup has finite index, but no bound on its running time or on the number of rows it needs can be computed from the presentation; the intermediate counts depend on the strategy used (here HLT, processing rows in order). The polyhedra are drawn with the base point placed so that all edges have equal length; the abstract complex does not depend on that choice.",
 r"トッド・コクセター法は部分群の指数が有限のときちょうど停止しますが、実行時間や必要な行数の上界を表示から計算することはできません。途中の個数は方針（ここでは行を順に処理する HLT 法）によって変わります。多面体は、すべての辺の長さが等しくなるように基点を置いて描いています。抽象的な複体はその選び方によりません。",
 r'Why does the presentation \(\langle s,t\mid s^2,t^3,(st)^6\rangle\) give an infinite group?',r'表示 \(\langle s,t\mid s^2,t^3,(st)^6\rangle\) が無限群を与えるのはなぜですか？',
 r"Its relators are satisfied by a half turn \(s\) and a third of a turn \(t\) of the Euclidean plane whose product is a sixth of a turn, and these generate the wallpaper group \(p6\), which contains translations of infinite order. Equivalently, \(\tfrac12+\tfrac13+\tfrac16=1\): the triangle with angles \(\pi/2,\pi/3,\pi/6\) is flat, and its reflections tile the plane rather than the sphere.",
 r"その関係子は、ユークリッド平面の半回転 \(s\) と 3 分の 1 回転 \(t\) で、積が 6 分の 1 回転になるものによって満たされ、これらは無限位数の平行移動を含む壁紙群 \(p6\) を生成します。言いかえると \(\tfrac12+\tfrac13+\tfrac16=1\) で、角 \(\pi/2,\pi/3,\pi/6\) の三角形は平らなので、その鏡映は球面ではなく平面を敷き詰めます。",
 [c('pres','Presentation','表示',0,2,1,1,[[r'Dihedral \(\langle s,r\rangle\)',r'二面体群 \(\langle s,r\rangle\)'],[r'Triangle \((2,3,k)\)',r'三角群 \((2,3,k)\)'],['Trivial in disguise','変装した自明群']]),p('n',r'Dihedral \(n\)',r'二面体群の \(n\)',3,12,1,6),p('k',r'Triangle \(k\)',r'三角群の \(k\)',2,6,1,5),p('prog','Enumeration progress (%)','列挙の進み具合（%）',0,100,1,100)]),
L('fgp-stallings','3. Subgroups of free groups: Stallings folding and Schreier\'s formula','3. 自由群の部分群：スターリングスの折りたたみとシュライアーの公式',
 r"""A subgroup of \(F(a,b)\) generated by finitely many words can be drawn as a graph. Start with the rose: one loop at a base vertex for each generator, spelled out with edges labeled \(a\) and \(b\), an inverse letter being an edge read backwards.

Try: Play the folding, compare the subgroups, and read a test word through each graph.

Every word in the generators is then a closed walk at the base, but the converse fails, because the labeling is not yet deterministic. Stallings' fold repairs this: whenever two edges with the same label leave the same vertex, or enter it, glue them and their far endpoints together. Each fold leaves unchanged the subgroup \(H\) spelled by the closed walks at the base, and when no fold is possible (after cutting off any hanging trees), the result \(\Gamma_H\) depends only on \(H\), not on the generators chosen.

Now membership is a walk: a word lies in \(H\) exactly when its reduced form can be read from the base along \(\Gamma_H\) and returns there, and determinism means there is only one walk to try. The rank of \(H\) is the number of independent loops, \(E-V+1\), and a spanning tree turns the remaining edges into a free basis, which proves the Nielsen–Schreier theorem for finitely generated subgroups: every subgroup of a free group is free.

The index is visible too. \(H\) has finite index \(n\) exactly when \(\Gamma_H\) is a covering of the rose, one \(a\)-edge and one \(b\)-edge entering and leaving every vertex, and then its \(n\) vertices are the cosets of \(H\), which gives Schreier's formula \(\operatorname{rank}H=2n-n+1=1+n\), and \(1+n(k-1)\) in rank \(k\). So a subgroup of finite index in \(F_2\) is free of larger rank, and the commutator subgroup, of infinite index, is not even finitely generated.""",
 r"""有限個の語で生成される \(F(a,b)\) の部分群は、グラフとして描けます。まず花束から始めます。生成元ごとに基点から 1 本ずつループを描き、ラベル \(a\) と \(b\) の辺でその語をつづります。逆元の文字は辺を逆向きに読むことです。

試す：折りたたみを再生し、部分群を比べ、試しの語を各グラフで読んでみてください。

すると生成元からなる語はどれも基点での閉じた歩みになりますが、逆は成り立ちません。ラベルの付き方がまだ決定的でないからです。スターリングスの折りたたみがこれを直します。同じラベルの 2 本の辺が同じ頂点から出ているか、同じ頂点に入っているときは、それらとその先の端点を貼り合わせます。折りたたみのたびに、閉じた歩みのラベルがなす部分群 \(H\) は変わらず、もう折りたためなくなったとき（垂れ下がった木を切り落としたあと）の結果 \(\Gamma_H\) は、選んだ生成元によらず \(H\) だけで決まります。

すると所属は歩みの問題になります。語が \(H\) に入るのは、その既約形を基点から \(\Gamma_H\) に沿って読めて、基点に戻るときちょうどで、決定性により試す歩みは 1 本しかありません。\(H\) の階数は独立なループの数 \(E-V+1\) で、全域木をとると残りの辺が自由基底になります。これで有限生成な部分群についてのニールセン・シュライアーの定理、つまり自由群の部分群はどれも自由群であることが証明されます。

指数も目に見えます。\(H\) の指数が有限の \(n\) になるのは \(\Gamma_H\) が花束の被覆、つまりどの頂点にも \(a\) の辺と \(b\) の辺が 1 本ずつ出入りしているときちょうどで、そのとき \(n\) 個の頂点が \(H\) の剰余類です。ここからシュライアーの公式 \(\operatorname{rank}H=2n-n+1=1+n\) が得られ、階数 \(k\) では \(1+n(k-1)\) になります。したがって \(F_2\) の指数有限な部分群はより大きい階数の自由群であり、指数無限の交換子部分群は有限生成ですらありません。""",
 [('Membership','所属の判定',r"\begin{aligned}&w\in H\iff \text{reduced } w\\&\quad\text{ reads a closed walk at the base of } \Gamma_H\end{aligned}"),
  ('Rank','階数',r"\operatorname{rank}H=E(\Gamma_H)-V(\Gamma_H)+1"),
  ("Schreier's formula",'シュライアーの公式',r"\begin{aligned}&[F_k:H]=n<\infty\\&\quad\Rightarrow\ \operatorname{rank}H=1+n(k-1)\end{aligned}")],
 r"For \(H=\langle a^3,\ b,\ aba^{-1},\ a^{-1}ba\rangle\) the four loops fold to a triangle of \(a\)-edges with a \(b\)-loop at each corner: \(V=3\), \(E=6\), rank \(6-3+1=4\), and the graph is a covering, so \([F_2:H]=3\) and Schreier's formula gives \(1+3=4\). The word \(a^3ba^{-3}\) walks once round the triangle, takes the \(b\)-loop at the base, and walks back, so it lies in \(H\); the word \(ab\) ends at another corner, so it does not.",
 r"\(H=\langle a^3,\ b,\ aba^{-1},\ a^{-1}ba\rangle\) では、4 つのループが、各頂点に \(b\) のループがある \(a\) の辺の三角形に折りたたまれます。\(V=3\)、\(E=6\)、階数 \(6-3+1=4\) で、グラフは被覆なので \([F_2:H]=3\) となり、シュライアーの公式も \(1+3=4\) を与えます。語 \(a^3ba^{-3}\) は三角形を 1 周し、基点で \(b\) のループを通り、また戻ってくるので \(H\) に入ります。語 \(ab\) は別の頂点で終わるので入りません。",
 r"Folding works for finitely generated subgroups; a subgroup such as the commutator subgroup of \(F_2\) is free but has infinite rank, and its graph (the square grid) is infinite. The rank of \(H\) can exceed the rank of \(F_2\), and it can also be smaller than the number of generators given, because folding detects redundant generators. The layout of the graph on the page is arbitrary; only its labeled edges carry information.",
 r"折りたたみは有限生成な部分群に対して働きます。\(F_2\) の交換子部分群のような部分群は自由群ですが階数は無限で、そのグラフ（正方格子）は無限です。\(H\) の階数は \(F_2\) の階数を超えることがあり、与えた生成元の数より小さくなることもあります。折りたたみが余分な生成元を見つけるからです。紙面上のグラフの配置は任意で、情報をもつのはラベル付きの辺だけです。",
 r'Why do the two words \(a^2b\) and \(a^3b\) generate the whole free group \(F(a,b)\)?',r'2 つの語 \(a^2b\) と \(a^3b\) が自由群 \(F(a,b)\) 全体を生成するのはなぜですか？',
 r"Folding the two loops glues the \(b\)-edges at the base, then the \(a\)-paths, and everything collapses to a single vertex with one \(a\)-loop and one \(b\)-loop: the rose itself, which is the graph of \(F_2\). Algebraically, \(a=(a^3b)(a^2b)^{-1}\) and then \(b=a^{-2}(a^2b)\).",
 r"2 つのループを折りたたむと、まず基点で \(b\) の辺が貼り合わされ、次に \(a\) の道が貼り合わされて、すべてが 1 つの頂点に \(a\) のループと \(b\) のループが 1 本ずつある図、つまり \(F_2\) のグラフである花束そのものにつぶれます。代数的には \(a=(a^3b)(a^2b)^{-1}\) で、さらに \(b=a^{-2}(a^2b)\) です。",
 [c('H',r'Subgroup \(H\)',r'部分群 \(H\)',0,5,1,1,[[r'\(\langle a^2,ab,ba\rangle\)',r'\(\langle a^2,ab,ba\rangle\)'],[r'\(\langle a^3,b,aba^{-1},a^{-1}ba\rangle\)',r'\(\langle a^3,b,aba^{-1},a^{-1}ba\rangle\)'],[r'\(\langle a^2,b^2,abab\rangle\)',r'\(\langle a^2,b^2,abab\rangle\)'],[r'\(\langle aba^{-1}b^{-1}\rangle\)',r'\(\langle aba^{-1}b^{-1}\rangle\)'],[r'\(\langle b,aba^{-1},a^2ba^{-2}\rangle\)',r'\(\langle b,aba^{-1},a^2ba^{-2}\rangle\)'],[r'\(\langle a^2b,a^3b\rangle\)',r'\(\langle a^2b,a^3b\rangle\)']]),c('test',r'Test word \(w\)',r'試しの語 \(w\)',0,4,1,3,[[r'\(a^2\)',r'\(a^2\)'],[r'\(ab\)',r'\(ab\)'],[r'\(aba^{-1}b^{-1}\)',r'\(aba^{-1}b^{-1}\)'],[r'\(a^3ba^{-3}\)',r'\(a^3ba^{-3}\)'],[r'\(ba^2b^{-1}\)',r'\(ba^2b^{-1}\)']])])])
