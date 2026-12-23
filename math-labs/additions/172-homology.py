# Addition by hand: homology, chain complexes, exact sequences and Mayer-Vietoris (exec'd by build.py). Labs 1 and 3 are 3D.
add_expansion('homology','Homology: chain complexes, exact sequences and Mayer–Vietoris','ホモロジー：鎖複体、完全系列、マイヤー–ヴィートリス完全系列',r"""Homology turns a space into a sequence of abelian groups that count its holes in each dimension, and it does so by pure linear algebra. Cut the space into simplices, let \(C_k\) be the free abelian group on the oriented \(k\)-simplices, and let the boundary map \(\partial_k:C_k\to C_{k-1}\) send a simplex to the alternating sum of its faces.

The one identity \(\partial_{k-1}\partial_k=0\), that a boundary has no boundary, makes the cycles \(Z_k=\ker\partial_k\) contain the boundaries \(B_k=\operatorname{im}\partial_{k+1}\), and the homology group \(H_k=Z_k/B_k\) measures the cycles that bound nothing. Over the integers this quotient can have torsion: on a Klein bottle there is a loop that is not a boundary while twice it is, and the Smith normal form of the boundary matrices reads such factors off exactly.

The theory earns its keep through exact sequences. A pair \(A\subset X\) gives a long exact sequence linking \(H_*(A)\), \(H_*(X)\) and the relative groups \(H_*(X,A)\), joined by a connecting map that takes a relative cycle to its boundary; and a space covered by two open sets \(U\) and \(V\) gives the Mayer–Vietoris sequence, which computes \(H_*(U\cup V)\) from the pieces and their overlap. Homology is invariant under homotopy, so a finer triangulation never changes it, and the alternating sum of Betti numbers is the Euler characteristic \(V-E+F\).

The experiments build the torus, the Klein bottle, the projective plane and the Möbius band from a triangulated square and compute their integer homology, chase a relative cycle on an annulus through the long exact sequence, and cut a sphere, a torus and a double torus in two to assemble their homology from the pieces.""",r"""ホモロジーは、空間をアーベル群の列に変え、各次元の穴を数えます。しかも純粋に線形代数で行います。空間を単体に分け、向きをつけた \(k\) 単体で生成される自由アーベル群を \(C_k\) とし、境界写像 \(\partial_k:C_k\to C_{k-1}\) は単体をその面の交代和へ送ります。

ただ一つの恒等式 \(\partial_{k-1}\partial_k=0\)、つまり境界には境界がないという事実から、サイクル \(Z_k=\ker\partial_k\) は境界 \(B_k=\operatorname{im}\partial_{k+1}\) を含み、ホモロジー群 \(H_k=Z_k/B_k\) は何の境界にもならないサイクルを測ります。整数係数ではこの商にねじれが現れることがあります。クラインの壺には、それ自身は境界でないのに 2 倍すると境界になるループがあり、境界行列のスミス標準形はそうした因子を正確に読み取ります。

この理論が力を発揮するのは完全系列を通してです。対 \(A\subset X\) からは、\(H_*(A)\)、\(H_*(X)\) と相対ホモロジー群 \(H_*(X,A)\) を結ぶ長完全系列が得られ、それらは相対サイクルをその境界へ送る連結写像でつながります。2 つの開集合 \(U\) と \(V\) で覆われた空間からはマイヤー–ヴィートリス完全系列が得られ、部分とその重なりから \(H_*(U\cup V)\) を計算できます。ホモロジーはホモトピー不変なので、三角形分割を細かくしても変わらず、ベッチ数の交代和はオイラー標数 \(V-E+F\) です。

ここでの実験では、三角形分割した正方形からトーラス、クラインの壺、射影平面、メビウスの帯を作って整数係数のホモロジーを計算し、円環上の相対サイクルを長完全系列に沿って追跡し、球面、トーラス、種数 2 の曲面を 2 つに切って部分からホモロジーを組み立てます。""",'geometry','The fundamental group and the classification of surfaces; simplicial complexes and the Euler characteristic; abelian groups, quotients and finitely generated modules over the integers; linear algebra of integer matrices','基本群と曲面の分類、単体複体とオイラー標数、アーベル群・商・整数上の有限生成加群、整数行列の線形代数','MIT OpenCourseWare · 18.905 Algebraic Topology I (Haynes Miller, Fall 2016)','https://ocw.mit.edu/courses/18-905-algebraic-topology-i-fall-2016/',[
L('hm-smith','1. Homology over the integers: the Smith normal form','1. 整数係数のホモロジー：スミス標準形',
 r"""Glue the sides of a square in pairs and you get a closed surface: the torus if opposite sides are glued the same way round, the Klein bottle if one pair is glued with a flip, the projective plane if both are, and, gluing only one pair with a flip, the Möbius band.

Try: On the Klein bottle and the projective plane, look below the 3D view for the single entry 2 in the Smith form.

Cut the square into an \(n\times n\) grid of squares and each of those into two triangles, oriented counterclockwise. After gluing there are \(V\) vertices, \(E\) edges and \(F=2n^2\) triangles, and two integer matrices record how they fit: \(\partial_1\), whose column for an edge from \(a\) to \(b\) is \(b-a\), and \(\partial_2\), whose column for a triangle is the signed sum of its three edges. Homology is computed from these matrices alone.

By the Smith normal form theorem there are invertible integer matrices \(P\) and \(Q\) with \(P\,\partial_2\,Q=\operatorname{diag}(d_1,\dots,d_r,0,\dots,0)\) and \(d_1\mid d_2\mid\cdots\mid d_r\); the change of basis does not change the groups, and so \(H_2=\ker\partial_2\cong\mathbb Z^{F-r}\) and \(H_1=\ker\partial_1/\operatorname{im}\partial_2\cong\mathbb Z^{E-r_1-r}\oplus\bigoplus_i\mathbb Z/d_i\), where \(r_1=\operatorname{rank}\partial_1\). Every \(d_i\) equal to \(1\) contributes nothing; a \(d_i>1\) is torsion. On the Klein bottle and the projective plane exactly one invariant factor is \(2\).

The reason is visible on the square: adding up all the triangles cancels every interior edge, and on the torus the glued sides cancel too, giving a 2-cycle; on the Klein bottle the flipped pair adds up instead of canceling, so \(\partial(\text{all triangles})=2b\). No integer combination of triangles has boundary \(b\), yet one has boundary \(2b\). The 3D view shows the glued surface with its edges and the generating cycles, the lower panels the matrix \(\partial_2\) and its Smith form.""",
 r"""正方形の辺を 2 本ずつ貼り合わせると閉曲面ができます。向かい合う辺を同じ向きに貼ればトーラス、一方の組をひっくり返して貼ればクラインの壺、両方の組をひっくり返せば射影平面、そして一方の組だけをひっくり返して貼ればメビウスの帯です。

試す：クラインの壺と射影平面で、3D 図の下にあるスミス標準形の中に、ただ 1 つの成分 2 を探してください。

正方形を \(n\times n\) の小正方形に分け、それぞれを反時計回りに向きをつけた 2 つの三角形に分けます。貼り合わせた後には頂点が \(V\) 個、辺が \(E\) 本、三角形が \(F=2n^2\) 個あり、そのつながり方を 2 つの整数行列が記録します。\(a\) から \(b\) への辺の列が \(b-a\) である \(\partial_1\) と、三角形の列がその 3 辺の符号つきの和である \(\partial_2\) です。ホモロジーはこの行列だけから計算できます。

スミス標準形の定理により、整数上で可逆な行列 \(P,Q\) があって \(P\,\partial_2\,Q=\operatorname{diag}(d_1,\dots,d_r,0,\dots,0)\)、\(d_1\mid d_2\mid\cdots\mid d_r\) となります。基底の取り替えは群を変えないので、\(r_1=\operatorname{rank}\partial_1\) として \(H_2=\ker\partial_2\cong\mathbb Z^{F-r}\)、\(H_1=\ker\partial_1/\operatorname{im}\partial_2\cong\mathbb Z^{E-r_1-r}\oplus\bigoplus_i\mathbb Z/d_i\) です。\(1\) に等しい \(d_i\) は何も寄与せず、\(d_i>1\) はねじれです。クラインの壺と射影平面では、ちょうど 1 つの不変因子が \(2\) になります。

その理由は正方形の上で見えます。すべての三角形を足すと内部の辺はすべて打ち消し合い、トーラスでは貼り合わせた辺も打ち消し合って 2 サイクルになります。クラインの壺ではひっくり返した組が打ち消し合わずに足し合わさるので、\(\partial(\text{全三角形})=2b\) となります。三角形をどう整数係数で組み合わせても境界が \(b\) にはなりませんが、\(2b\) にはなります。3D 図は貼り合わせた曲面とその辺、生成するサイクルを示し、下の図は行列 \(\partial_2\) とそのスミス標準形を示します。""",
 [('Smith normal form','スミス標準形',r"P\,\partial_2\,Q=\operatorname{diag}(d_1,\dots,d_r,0,\dots)"),
  ('First homology group','1 次ホモロジー群',r"H_1\cong\mathbb Z^{E-r_1-r}\oplus\bigoplus_{d_i>1}\mathbb Z/d_i")],
 r"For the Klein bottle on a \(3\times3\) grid, \(V=9\), \(E=27\), \(F=18\). The ranks are \(r_1=8\) and \(r=18\), with invariant factors seventeen \(1\)s and one \(2\). So \(H_0=\mathbb Z\), \(H_1=\mathbb Z^{27-8-18}\oplus\mathbb Z/2=\mathbb Z\oplus\mathbb Z/2\) and \(H_2=\mathbb Z^{18-18}=0\), and \(1-1+0=0=9-27+18\).",
 r"\(3\times3\) の格子のクラインの壺では \(V=9\)、\(E=27\)、\(F=18\) です。階数は \(r_1=8\)、\(r=18\) で、不変因子は \(1\) が 17 個と \(2\) が 1 個です。よって \(H_0=\mathbb Z\)、\(H_1=\mathbb Z^{27-8-18}\oplus\mathbb Z/2=\mathbb Z\oplus\mathbb Z/2\)、\(H_2=\mathbb Z^{18-18}=0\) で、\(1-1+0=0=9-27+18\) です。",
 r"Torsion depends on the coefficients: with \(\mathbb Z/2\) coefficients the Klein bottle has \(H_1=(\mathbb Z/2)^2\) and \(H_2=\mathbb Z/2\), and with rational coefficients the torsion disappears. The Smith form is computed here by row and column operations on small integers; for large complexes the entries can grow, which is why practical software works modulo primes or with careful pivoting. The square with identified sides is a cell complex in which a triangle may meet the same glued edge twice, which is harmless for the computation.",
 r"ねじれは係数によります。\(\mathbb Z/2\) 係数ではクラインの壺は \(H_1=(\mathbb Z/2)^2\)、\(H_2=\mathbb Z/2\) となり、有理数係数ではねじれは消えます。ここではスミス標準形を小さな整数の行と列の基本変形で計算しています。大きな複体では成分が大きくなりうるので、実用的なソフトウェアは素数を法として計算したり、ピボットを慎重に選んだりします。辺を貼り合わせた正方形は、三角形が貼り合わせた同じ辺に 2 回出会うこともあるセル複体ですが、計算には差し支えありません。",
 'Why does the projective plane have no 2-dimensional homology over the integers?','射影平面に整数係数の 2 次元ホモロジーがないのはなぜですか？',
 r"A 2-cycle would be an integer combination of triangles with zero boundary. Neighboring triangles force equal coefficients across interior edges, so the only candidates are multiples of the sum of all triangles, and its boundary is \(2c\ne0\) because the glued sides add up instead of canceling. So \(\ker\partial_2=0\).",
 r"2 サイクルとは、境界が 0 になる三角形の整数係数の組み合わせです。隣り合う三角形は内部の辺をはさんで係数が等しくなければならないので、候補は全三角形の和の倍数だけです。その境界は、貼り合わせた辺が打ち消し合わずに足し合わさるので \(2c\ne0\) です。したがって \(\ker\partial_2=0\) です。",
 [c('surf','Surface','曲面',0,3,1,1,[['Torus','トーラス'],['Klein bottle','クラインの壺'],['Projective plane','射影平面'],['Möbius band','メビウスの帯']]),p('n',r'Grid size \(n\)',r'格子の大きさ \(n\)',3,6,1,3)]),
L('hm-pair','2. The long exact sequence of a pair: a diagram chase','2. 対の長完全系列：図式の追跡',
 r"""For a subcomplex \(A\subset X\) the relative chains \(C_k(X,A)=C_k(X)/C_k(A)\) ignore everything in \(A\). A relative cycle is a chain whose boundary lies in \(A\), not necessarily zero, and \(H_k(X,A)\) is relative cycles modulo boundaries plus chains in \(A\).

Try: Drag the endpoints and press Play to follow the chase.

The short exact sequence of chain complexes \(0\to C(A)\to C(X)\to C(X,A)\to0\) gives a long exact sequence \(\cdots\to H_k(A)\xrightarrow{i_*}H_k(X)\xrightarrow{j_*}H_k(X,A)\xrightarrow{\partial}H_{k-1}(A)\to\cdots\), where exactness means that at every group the image of the incoming map is the kernel of the outgoing one. The connecting map \(\partial\) is the heart of it, and it is defined by a diagram chase: take a relative cycle \(c\), regard it as a chain in \(X\), and take its boundary \(\partial c\), which lies in \(A\) and is a cycle there; its class is \(\partial[c]\).

Here \(X\) is an annulus. With \(A\) the two boundary circles, a chain from the inner circle to the outer one is a relative cycle, \(H_1(X,A)\cong\mathbb Z\) is generated by one such radial arc \(g\), and \(\partial[g]=O-I\), the outer point minus the inner one. How many times the chain winds round the hole does not matter, because a whole circle lies in \(A\). With \(A\) three points, \(H_1(X,A)\cong\mathbb Z^3\): a path between two of the points is a relative cycle, and so is a closed loop.

Exactness can be watched at each step: \(\partial[c]\) always has coefficients summing to zero, which is \(i_*\partial=0\); and when \(\partial[c]=0\) the class comes from \(H_1(X)\), as the winding number of a loop.""",
 r"""部分複体 \(A\subset X\) について、相対鎖 \(C_k(X,A)=C_k(X)/C_k(A)\) は \(A\) の中のものをすべて無視します。相対サイクルとは境界が 0 とは限らず \(A\) に入る鎖のことで、\(H_k(X,A)\) は相対サイクルを、境界と \(A\) の中の鎖の和を法として考えたものです。

試す：端点をドラッグし、再生を押して追跡をたどってください。

鎖複体の短完全系列 \(0\to C(A)\to C(X)\to C(X,A)\to0\) から長完全系列 \(\cdots\to H_k(A)\xrightarrow{i_*}H_k(X)\xrightarrow{j_*}H_k(X,A)\xrightarrow{\partial}H_{k-1}(A)\to\cdots\) が得られます。完全とは、どの群でも入ってくる写像の像が出ていく写像の核に等しいということです。その中心は連結写像 \(\partial\) で、図式の追跡で定義されます。相対サイクル \(c\) をとり、\(X\) の鎖とみてその境界 \(\partial c\) をとると、これは \(A\) に入り、そこでサイクルになります。その類が \(\partial[c]\) です。

ここでは \(X\) は円環です。\(A\) が 2 つの境界の円なら、内側の円から外側の円への鎖は相対サイクルで、\(H_1(X,A)\cong\mathbb Z\) はそうした動径の弧 \(g\) 1 本で生成され、\(\partial[g]=O-I\)、つまり外側の点から内側の点を引いたものです。鎖が穴のまわりを何回まわるかは関係ありません。円全体が \(A\) に入っているからです。\(A\) が 3 点なら \(H_1(X,A)\cong\mathbb Z^3\) です。2 点を結ぶ道は相対サイクルで、閉じたループもそうです。

完全性は各段階で見ることができます。\(\partial[c]\) の係数の和は常に 0 で、これが \(i_*\partial=0\) です。そして \(\partial[c]=0\) のとき、その類はループの回転数として \(H_1(X)\) から来ています。""",
 [('Exact sequence','完全系列',r"H_1(X)\xrightarrow{j_*}H_1(X,A)\xrightarrow{\partial}H_0(A)\xrightarrow{i_*}H_0(X)"),
  ('Connecting map','連結写像',r"\partial[c]=[\partial c]")],
 r"With \(A=\{a_1,a_2,a_3\}\), the path from \(a_1\) to \(a_3\) that goes once more round the hole than the reference arc has class \([c]=\ell+\gamma_{13}=(1,0,1)\) and \(\partial[c]=a_3-a_1=(-1,0,1)\), whose coefficients sum to \(0\). The ranks along the sequence are \(0,0,0,1,3,3,1,0\), and their alternating sum is \(0\).",
 r"\(A=\{a_1,a_2,a_3\}\) のとき、\(a_1\) から \(a_3\) への道で基準の弧より穴のまわりを 1 回多くまわるものは、類 \([c]=\ell+\gamma_{13}=(1,0,1)\) をもち、\(\partial[c]=a_3-a_1=(-1,0,1)\) で、係数の和は \(0\) です。系列に沿った階数は \(0,0,0,1,3,3,1,0\) で、交代和は \(0\) です。",
 r"A relative cycle is not a cycle: its boundary need only lie in \(A\). The class \([c]\) is computed here from where the endpoints lie and from the total turning of the path; that is exact for paths in the annulus, which retracts onto its middle circle. The alternating sum of ranks vanishes for an exact sequence of finitely generated free groups; with torsion it is the ranks, not the orders, that alternate to zero.",
 r"相対サイクルはサイクルではありません。境界が \(A\) に入りさえすればよいのです。ここでは類 \([c]\) を端点の位置と道の回転角の合計から計算しています。円環は中央の円に変形レトラクトするので、円環内の道についてはこれで正確です。有限生成自由群の完全系列では階数の交代和が 0 になります。ねじれがある場合に交代和が 0 になるのは階数であって、位数ではありません。",
 r'Why is a closed loop in the annulus zero in \(H_1(X,A)\) when \(A\) is the two boundary circles?',r'\(A\) が境界の 2 つの円のとき、円環内の閉じたループが \(H_1(X,A)\) で 0 になるのはなぜですか？',
 r"The loop is homologous in \(X\) to a multiple of the outer circle, which lies in \(A\), so \(j_*\) kills it. Equivalently, \(i_*:H_1(A)=\mathbb Z^2\to H_1(X)=\mathbb Z\) is onto, so by exactness its image, all of \(H_1(X)\), is the kernel of \(j_*\).",
 r"ループは \(X\) の中で外側の円の倍数とホモローグで、その円は \(A\) に入っているので、\(j_*\) で消えます。言い換えると \(i_*:H_1(A)=\mathbb Z^2\to H_1(X)=\mathbb Z\) は全射なので、完全性によりその像、つまり \(H_1(X)\) 全体が \(j_*\) の核です。",
 [c('mode',r'Subcomplex \(A\)',r'部分複体 \(A\)',0,1,1,0,[['The two boundary circles','境界の 2 つの円'],['Three points','3 点']]),p('pa',r'Start \(p\): angle (°)',r'始点 \(p\)：角度（°）',0,359,1,200),p('pr',r'Start \(p\): radius',r'始点 \(p\)：半径',1,2,0.01,1),p('qa',r'End \(q\): angle (°)',r'終点 \(q\)：角度（°）',0,359,1,30),p('qr',r'End \(q\): radius',r'終点 \(q\)：半径',1,2,0.01,2),p('w',r'Extra turns of \(c\) round the hole',r'\(c\) が穴のまわりを余分にまわる回数',-2,2,1,0)]),
L('hm-mayer-vietoris','3. Mayer–Vietoris: homology from two pieces','3. マイヤー–ヴィートリス完全系列：2 つの部分からホモロジーを組み立てる',
 r"""If \(X\) is the union of two open sets \(U\) and \(V\), every chain of \(X\) can be subdivided into a chain in \(U\) plus a chain in \(V\), and the short exact sequence \(0\to C(U\cap V)\to C(U)\oplus C(V)\to C(X)\to0\), with maps \(x\mapsto(x,-x)\) and \((u,v)\mapsto u+v\), gives the Mayer–Vietoris sequence \(\cdots\to H_k(U\cap V)\to H_k(U)\oplus H_k(V)\to H_k(X)\xrightarrow{\partial_*}H_{k-1}(U\cap V)\to\cdots\).

Try: Compare the two cuts of the torus, through its hole and through one side of the tube, and check that the homology is the same.

Its connecting map is a cut: a cycle \(z\) of \(X\) is written as \(u+v\) with \(u\) in \(U\) and \(v\) in \(V\), and since \(\partial u=-\partial v\) this common boundary lies in \(U\cap V\); its class is \(\partial_*[z]\). For the sphere cut by a plane, \(U\) and \(V\) are discs with no homology above degree \(0\) and \(U\cap V\) is an annulus, so exactness forces \(H_2(S^2)\cong H_1(U\cap V)=\mathbb Z\): the sphere is two discs glued along a circle, and the fundamental class is cut into two hemispheres whose common boundary is the equator.

For the torus cut through its hole, the pieces are two cylinders meeting in two circles; for a cut through one side of the tube, a disc and a punctured torus meeting in one circle. The sequence gives the same answer, \(H_1=\mathbb Z^2\), \(H_2=\mathbb Z\), from different pieces.

For the double torus cut at the waist, the pieces are two punctured tori and the overlap a single circle, which is a commutator in each piece and so dies in \(H_1(U)\oplus H_1(V)\); hence \(H_1=\mathbb Z^4\). The surfaces here are triangulated meshes of level sets, the Betti numbers of each piece are counted exactly from the mesh, and the ranks of the maps follow from exactness, read from both ends.""",
 r"""\(X\) が 2 つの開集合 \(U\) と \(V\) の和集合なら、\(X\) のどの鎖も細分して \(U\) の鎖と \(V\) の鎖の和にでき、写像 \(x\mapsto(x,-x)\) と \((u,v)\mapsto u+v\) による短完全系列 \(0\to C(U\cap V)\to C(U)\oplus C(V)\to C(X)\to0\) から、マイヤー–ヴィートリス完全系列 \(\cdots\to H_k(U\cap V)\to H_k(U)\oplus H_k(V)\to H_k(X)\xrightarrow{\partial_*}H_{k-1}(U\cap V)\to\cdots\) が得られます。

試す：トーラスの 2 通りの切り方、穴を通る切り方とチューブの片側だけの切り方を比べ、ホモロジーが同じになることを確かめてください。

その連結写像は切断です。\(X\) のサイクル \(z\) を \(U\) の \(u\) と \(V\) の \(v\) の和 \(u+v\) に書くと、\(\partial u=-\partial v\) なのでこの共通の境界は \(U\cap V\) に入り、その類が \(\partial_*[z]\) です。平面で切った球面では、\(U\) と \(V\) は 0 次より上にホモロジーをもたない円板で、\(U\cap V\) は円環なので、完全性から \(H_2(S^2)\cong H_1(U\cap V)=\mathbb Z\) が従います。球面は円に沿って貼り合わせた 2 枚の円板で、基本類は共通の境界が赤道である 2 つの半球に切り分けられます。

穴を通るように切ったトーラスでは、部分は 2 つの円で出会う 2 つの円柱です。チューブの片側だけを切ると、1 つの円で出会う円板と穴あきトーラスになります。系列はどちらでも同じ答え \(H_1=\mathbb Z^2\)、\(H_2=\mathbb Z\) を、異なる部分から与えます。

くびれで切った種数 2 の曲面では、部分は 2 つの穴あきトーラスで、重なりは 1 つの円です。その円は各部分で交換子なので \(H_1(U)\oplus H_1(V)\) で消え、\(H_1=\mathbb Z^4\) となります。ここでの曲面は等位面の三角形メッシュで、各部分のベッチ数はメッシュから正確に数え、写像の階数は完全性から両端より読み取っています。""",
 [r"\begin{aligned}&H_k(U\cap V)\to H_k(U)\oplus H_k(V)\\&\quad\to H_k(X)\xrightarrow{\partial_*}H_{k-1}(U\cap V)\end{aligned}"],
 r"Cut the torus through its hole: \(U\) and \(V\) are cylinders, \(\beta=(1,1,0)\) each, and \(U\cap V\) is two circles, \(\beta=(2,2,0)\). In degree \(0\) the map \(\mathbb Z^2\to\mathbb Z^2\) has rank \(1\), so \(\partial_*:H_1(T)\to H_0(U\cap V)\) has rank \(1\), and \(H_1(T)\) has rank \(1+1=2\). Then \(\mathbb Z^2\to\mathbb Z^2\) in degree \(1\) has rank \(1\), so \(H_2(T)\cong\ker=\mathbb Z\).",
 r"穴を通るようにトーラスを切ると、\(U\) と \(V\) は円柱で、どちらも \(\beta=(1,1,0)\)、\(U\cap V\) は 2 つの円で \(\beta=(2,2,0)\) です。0 次では写像 \(\mathbb Z^2\to\mathbb Z^2\) の階数は \(1\) なので、\(\partial_*:H_1(T)\to H_0(U\cap V)\) の階数は \(1\)、\(H_1(T)\) の階数は \(1+1=2\) です。次に 1 次の \(\mathbb Z^2\to\mathbb Z^2\) の階数は \(1\) なので、\(H_2(T)\cong\ker=\mathbb Z\) です。",
 r"The sets \(U\) and \(V\) must be open, or at least deformation retract onto neighborhoods, for the theorem to apply; the collar of half-width \(\delta\) plays that role here. Two cuts can give the same pieces up to homotopy but different maps between them, and it is the maps, not just the groups, that the sequence needs. The Betti numbers are computed for the triangulated mesh, which is a closed orientable surface, so there is no torsion to track.",
 r"定理を使うには \(U\) と \(V\) が開集合であるか、少なくとも近傍へ変形レトラクトできる必要があります。ここでは半幅 \(\delta\) の帯がその役を果たしています。2 つの切り方がホモトピーの意味で同じ部分を与えても、その間の写像は異なることがあり、系列が必要とするのは群だけでなく写像です。ベッチ数は三角形メッシュについて計算しています。メッシュは向きづけ可能な閉曲面なので、追跡すべきねじれはありません。",
 r'Use Mayer–Vietoris to explain why the sphere has \(H_1=0\).',r'マイヤー–ヴィートリス完全系列を使って、球面で \(H_1=0\) となる理由を説明してください。',
 r"With \(U,V\) discs and \(U\cap V\) an annulus, the sequence reads \(H_1(U)\oplus H_1(V)=0\to H_1(S^2)\to H_0(U\cap V)=\mathbb Z\to H_0(U)\oplus H_0(V)=\mathbb Z^2\). The last map is injective, since the annulus is connected and lands in both discs, so its kernel, the image of \(H_1(S^2)\), is \(0\), and the first map shows \(H_1(S^2)\) injects into that kernel: \(H_1(S^2)=0\).",
 r"\(U,V\) が円板で \(U\cap V\) が円環のとき、系列は \(H_1(U)\oplus H_1(V)=0\to H_1(S^2)\to H_0(U\cap V)=\mathbb Z\to H_0(U)\oplus H_0(V)=\mathbb Z^2\) です。円環は連結で両方の円板に入るので最後の写像は単射で、その核、つまり \(H_1(S^2)\) の像は \(0\) です。最初の写像から \(H_1(S^2)\) はその核へ単射で入るので、\(H_1(S^2)=0\) です。",
 [c('surf','Surface','曲面',0,2,1,2,[['Sphere','球面'],['Torus','トーラス'],['Double torus','種数 2 の曲面']]),p('c',r'Cut position \(c\)',r'切る位置 \(c\)',-2.45,2.45,0.05,0)])])
