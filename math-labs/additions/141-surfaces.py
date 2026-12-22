
# Addition by hand: surfaces (exec'd by build.py). Labs 2 and 3 are 3D.
add_expansion('surfaces','Surfaces: Euler characteristic and the classification theorem','曲面：オイラー標数と分類定理',r"""A surface is a space that looks like the plane near every point, and the compact ones without boundary, the closed surfaces, have been completely classified. Every closed surface can be cut into triangles, and then into a single polygon whose edges are glued in pairs. Reading the boundary of the polygon counterclockwise gives a word in which every letter appears twice, with exponent \(-1\) where the edge points against the reading direction: \(aba^{-1}b^{-1}\) is the torus, \(aa\) the projective plane, \(abab^{-1}\) the Klein bottle.

From the word come the two invariants that decide everything. The corners fall into \(V\) classes that are glued to single points, each pair of letters is one edge and there is one face, so the Euler characteristic is \(\chi=V-E+F\). It is the same for every way of cutting the surface into polygons, because subdividing an edge or a face adds as many vertices or faces as edges. The surface is orientable exactly when every letter appears once with each exponent; a letter that appears twice the same way is a strip glued with a half twist, a Möbius band.

The classification theorem says that these two invariants are complete: a closed surface is homeomorphic to the sphere \(S^2\) (\(\chi=2\)), to the genus-\(g\) surface \(\Sigma_g\), the connected sum of \(g\) tori (\(\chi=2-2g\)), or to \(N_k\), the connected sum of \(k\) projective planes (\(\chi=2-k\)). The connected sum \(M\#N\) removes a small disc from each surface and glues the two boundary circles, so \(\chi(M\#N)=\chi(M)+\chi(N)-2\), and its word is the two words written one after the other.

The proof is an algorithm: cut along a diagonal of the polygon, glue the piece back along another edge, and repeat until the word is \(aa^{-1}\), \(a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\) or \(a_1a_1\cdots a_ka_k\). Two surprises fall out: a handle next to a cross-cap can be traded for two more cross-caps, so \(T^2\#\mathbb{RP}^2\cong N_3\), and the Klein bottle is two Möbius bands sewn together, \(\mathbb{RP}^2\#\mathbb{RP}^2\).

The experiments run the cut-and-paste algorithm on any word you type, count \(V-E+F\) on a polyhedral surface of genus \(g\) while it is subdivided into a smooth one, and form connected sums in three dimensions, counting the Euler characteristic on the mesh itself.""",r"""曲面とは、どの点の近くでも平面のように見える空間のことで、境界のないコンパクトな曲面、つまり閉曲面は完全に分類されています。どの閉曲面も三角形に切り分けられ、さらに、辺を 2 本ずつ貼り合わせた 1 枚の多角形にまとめられます。多角形の境界を反時計回りに読むと、どの文字もちょうど 2 回現れる語が得られます。読む向きと逆向きの辺には指数 \(-1\) をつけます。\(aba^{-1}b^{-1}\) はトーラス、\(aa\) は射影平面、\(abab^{-1}\) はクラインの壺です。

語から、すべてを決める二つの不変量が得られます。角は \(V\) 個の類に分かれてそれぞれ 1 点に貼られ、文字の組 1 つが辺 1 本で、面は 1 枚なので、オイラー標数は \(\chi=V-E+F\) です。辺や面を細分すると辺と同じ数だけ頂点や面が増えるので、曲面を多角形にどう切り分けても \(\chi\) は同じです。曲面が向き付け可能であるのは、どの文字も指数 \(+1\) と \(-1\) で 1 回ずつ現れるとき、かつそのときに限ります。同じ向きで 2 回現れる文字は、半ひねりして貼った帯、つまりメビウスの帯です。

分類定理は、この二つの不変量で十分だと述べます。閉曲面は、球面 \(S^2\)（\(\chi=2\)）、\(g\) 個のトーラスの連結和である種数 \(g\) の曲面 \(\Sigma_g\)（\(\chi=2-2g\)）、\(k\) 個の射影平面の連結和 \(N_k\)（\(\chi=2-k\)）のどれかと同相です。連結和 \(M\#N\) は、それぞれの曲面から小さな円板を取り除き、二つの境界の円を貼り合わせたものなので、\(\chi(M\#N)=\chi(M)+\chi(N)-2\) で、その語は二つの語を続けて書いたものです。

証明はアルゴリズムになっています。多角形の対角線に沿って切り、切った部分を別の辺に沿って貼り直し、語が \(aa^{-1}\)、\(a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\)、\(a_1a_1\cdots a_ka_k\) のどれかになるまで繰り返します。そこから二つの意外な事実が出てきます。クロスキャップの隣にあるハンドルはクロスキャップ 2 個と交換できるので \(T^2\#\mathbb{RP}^2\cong N_3\) であり、クラインの壺は 2 本のメビウスの帯を縫い合わせたもの、\(\mathbb{RP}^2\#\mathbb{RP}^2\) です。

ここでの実験では、入力した任意の語に切り貼りのアルゴリズムを実行し、種数 \(g\) の多面体曲面を滑らかになるまで細分しながら \(V-E+F\) を数え、3 次元で連結和を作ってメッシュそのものからオイラー標数を数えます。""",'geometry','Open sets and continuity, quotient spaces (gluing the edges of a square), and counting vertices, edges and faces of a polyhedron','開集合と連続性、商空間（正方形の辺の貼り合わせ）、多面体の頂点・辺・面の数え方','Andrew Putman · The classification of surfaces (lecture notes, University of Notre Dame)','https://www3.nd.edu/~andyp/notes/ClassificationSurfaces.pdf',[
L('sf-word','1. Polygon words: cutting and pasting to the normal form','1. 多角形の語：切り貼りで標準形へ',
 r"""A closed surface is a polygon whose edges are glued in pairs, recorded as a word read counterclockwise. The figure reduces any such word to its normal form by the moves of the classification proof, one at a time.

Try: Pick a word, step through the moves with the numbered list, press Cut and paste to watch a move, or type your own word, with ' for an inverse.

Each move except a fold is the same operation: cut the polygon along a diagonal (gold), carry the cut-off piece (teal) across, and glue it back along the other copy of one of its letters (orange), with the arrows matching. The diagonal becomes a new edge and takes over the name of the letter that was glued away. A fold zips together two neighboring edges \(x\,x^{-1}\).

The moves come in a fixed order: fold where possible, then remove corner classes one by one until every corner is the same point, then gather each letter that appears twice the same way into a cross-cap \(x\,x\), then gather the interleaved pairs \(a\cdots b\cdots a^{-1}\cdots b^{-1}\) into handles \(a\,b\,a^{-1}b^{-1}\), and finally trade any handle next to a cross-cap for two more cross-caps.

Where the two copies of the glued letter run the same way around their pieces, the piece must be turned over before it fits, and the animation shows the flip: that is non-orientability made visible. Corners of the same class share a color, so \(V\) can be read off, and the readout shows that \(\chi=V-E+F\) never changes.""",
 r"""閉曲面は、辺を 2 本ずつ貼り合わせる多角形で表され、反時計回りに読んだ語として記録されます。図は、分類定理の証明の手順を一つずつ使って、そのような語を標準形まで簡約します。

試す：語を選び、番号つきの一覧で手順を進め、「切って貼る」で手順の動きを見てください。自分の語を入力することもできます。逆向きには ' をつけます。

折りたたみ以外の手順はどれも同じ操作です。多角形を対角線（金色）に沿って切り、切り取った部分（青緑）を運んで、その文字の一つのもう一方の写し（オレンジ）に沿って、矢印がそろうように貼り直します。対角線は新しい辺になり、貼り合わせて消えた文字の名前を受け継ぎます。折りたたみは、隣り合う辺 \(x\,x^{-1}\) を閉じ合わせます。

手順の順番は決まっています。折りたためるところは折りたたみ、次に角の類を一つずつ消してすべての角を同じ 1 点にし、同じ向きで 2 回現れる文字をクロスキャップ \(x\,x\) に集め、交互に並ぶ組 \(a\cdots b\cdots a^{-1}\cdots b^{-1}\) をハンドル \(a\,b\,a^{-1}b^{-1}\) に集め、最後にクロスキャップの隣にあるハンドルをクロスキャップ 2 個と交換します。

貼り合わせる文字の二つの写しがそれぞれの部分を同じ向きに回っているときは、部分を裏返さないとはまりません。アニメーションはその裏返しを見せます。向き付け不可能性が目に見える形になったものです。同じ類の角は同じ色なので \(V\) を読み取れ、読み取り欄には \(\chi=V-E+F\) が変わらない様子が表示されます。""",
 [('Euler characteristic','オイラー標数',r"\chi=V-E+F"),
  ('Orientable normal form','向き付け可能な標準形',r"a_1b_1a_1^{-1}b_1^{-1}\cdots a_gb_ga_g^{-1}b_g^{-1}\ \ (\chi=2-2g)"),
  ('Non-orientable normal form','向き付け不可能な標準形',r"a_1a_1\cdots a_ka_k\ \ (\chi=2-k)"),
  ('Making a cross-cap','クロスキャップを作る手順',r"x\,X\,x\,Y\ \longrightarrow\ x\,x\,Y\,X^{-1}")],
 r"Take the Klein bottle word \(abab^{-1}\). Edge \(a\) glues corner 0 to corner 2 and corner 1 to corner 3; edge \(b\) runs from 1 to 2 and, reversed, from 0 to 3, so it glues 1 to 0 and 2 to 3. All four corners become one point: \(V=1\), \(E=2\), \(F=1\), \(\chi=0\). The letter \(a\) appears twice with exponent \(+1\), so the surface is not orientable. The cross-cap move with \(X=b\), \(Y=b^{-1}\) gives \(a\,a\,b^{-1}b^{-1}\): two cross-caps, so the Klein bottle is \(\mathbb{RP}^2\#\mathbb{RP}^2\).",
 r"クラインの壺の語 \(abab^{-1}\) をとります。辺 \(a\) は角 0 と角 2、角 1 と角 3 を貼ります。辺 \(b\) は 1 から 2 へ、逆向きで 0 から 3 へ向かうので、1 と 0、2 と 3 を貼ります。4 つの角はすべて 1 点になり、\(V=1\)、\(E=2\)、\(F=1\)、\(\chi=0\) です。文字 \(a\) が指数 \(+1\) で 2 回現れるので、向き付け不可能です。\(X=b\)、\(Y=b^{-1}\) としてクロスキャップの手順を使うと \(a\,a\,b^{-1}b^{-1}\)、つまりクロスキャップ 2 個になるので、クラインの壺は \(\mathbb{RP}^2\#\mathbb{RP}^2\) です。",
 r"The moves shown are one way to reach the normal form; other choices of diagonals give other intermediate words, but the normal form is always the same, because \(\chi\) and orientability are invariants. The theorem needs a closed surface, compact and without boundary, and uses the fact that every such surface can be triangulated (Radó). Surfaces with boundary are classified too, with the number of boundary circles as a third invariant, and words with letters used only once describe them. The polygon is drawn regular for clarity; only the gluing pattern matters.",
 r"示した手順は標準形にたどり着く一つの方法にすぎません。対角線の選び方が違えば途中の語も変わりますが、\(\chi\) と向き付け可能性は不変量なので、標準形はいつも同じです。定理には、コンパクトで境界のない閉曲面であることが必要で、そのような曲面がどれも三角形分割できるという事実（ラドーの定理）を使います。境界のある曲面も、境界の円の個数を三つ目の不変量として分類され、1 回しか使わない文字を含む語で表されます。多角形はわかりやすさのために正多角形で描いていますが、意味があるのは貼り合わせ方だけです。",
 'Why does cutting and pasting never change \\(\\chi\\)?','切り貼りで \\(\\chi\\) が決して変わらないのはなぜですか？',
 r"The cut adds one edge and splits the face in two, which leaves \(V-E+F\) alone. Gluing back along a letter removes that pair as an edge and joins the two faces into one, which again changes \(E\) and \(F\) by one each. No corner class is created or destroyed by the pair of steps taken together, so \(\chi\) is unchanged.",
 r"切ると辺が 1 本増え、面が 2 枚に分かれるので、\(V-E+F\) は変わりません。文字に沿って貼り直すと、その組は辺でなくなり、2 枚の面が 1 枚になるので、ここでも \(E\) と \(F\) が 1 ずつ変わります。二つの段階を合わせても角の類は生まれも消えもしないので、\(\chi\) は変わりません。",
 [c('w','Word','語',0,5,1,0,[[r'\(aba^{-1}b^{-1}cc\)',r'\(aba^{-1}b^{-1}cc\)'],[r'\(abca^{-1}b^{-1}c^{-1}\)',r'\(abca^{-1}b^{-1}c^{-1}\)'],[r'\(abab^{-1}\)',r'\(abab^{-1}\)'],[r'\(abcda^{-1}b^{-1}c^{-1}d^{-1}\)',r'\(abcda^{-1}b^{-1}c^{-1}d^{-1}\)'],[r'\(abcabc\)',r'\(abcabc\)'],[r'\(abcda^{-1}bc^{-1}d\)',r'\(abcda^{-1}bc^{-1}d\)']]),p('k','Step','手順',0,30,1,1)]),
L('sf-euler-mesh','2. The Euler characteristic under subdivision','2. 細分とオイラー標数',
 r"""The surface in the figure starts as the boundary of a slab of unit cubes with \(g\) square holes, a polyhedron of genus \(g\) made of squares (for \(g=0\) a single cube). Its counts are exact: for \(g=2\) it has \(V=48\) vertices, \(E=100\) edges and \(F=50\) squares, and \(48-100+50=-2\).

Try: Drag the gold point to any corner to read how many edges meet there and its angle sum.

Each round of Catmull–Clark subdivision puts a new point on every face and every edge, moves the old vertices to a weighted average of their neighbors, and splits every square into four. That gives \(V'=V+E+F\), \(E'=2E+4F\), \(F'=4F\), so \(V'-E'+F'=V-E+F\) exactly, while the polyhedron turns into a smooth surface. Cutting each square into two triangles adds one edge and one face per square and changes nothing either.

The right-hand panel plots the three counts against the level on a logarithmic scale: they grow about fourfold per round, and their alternating sum, printed along the top, never moves. Color shows the angle defect \(2\pi-\sum\theta\) at each corner of the triangulation, divided by the area around it, a discrete Gaussian curvature: warm on the outside where the surface closes up like a cone, cool around the holes where corners are saddles. Descartes' theorem says the defects add up to \(2\pi\chi\), however the surface is bent, and the readout checks it.""",
 r"""図の曲面は、\(g\) 個の正方形の穴がある単位立方体の板の表面、つまり正方形でできた種数 \(g\) の多面体から始まります（\(g=0\) では立方体 1 個です）。個数は正確に数えられます。\(g=2\) では頂点が \(V=48\) 個、辺が \(E=100\) 本、正方形が \(F=50\) 枚で、\(48-100+50=-2\) です。

試す：金色の点を好きな角までドラッグすると、そこに集まる辺の数と角度の和が読めます。

カトマル・クラーク細分を 1 回行うと、各面と各辺に新しい点を置き、古い頂点を近くの点の重み付き平均へ動かし、各正方形を 4 枚に分けます。すると \(V'=V+E+F\)、\(E'=2E+4F\)、\(F'=4F\) なので、多面体が滑らかな曲面に変わっていくあいだも \(V'-E'+F'=V-E+F\) が正確に成り立ちます。各正方形を三角形 2 枚に分けても、正方形ごとに辺と面が 1 つずつ増えるだけで、やはり何も変わりません。

右の図は 3 つの個数を段階に対して対数目盛りで描いたものです。1 回ごとに約 4 倍に増えますが、上に書いた交代和は動きません。色は三角形分割の各角での角度不足 \(2\pi-\sum\theta\) をまわりの面積で割ったもの、つまり離散版のガウス曲率です。曲面が円錐のように閉じる外側は暖色、角が鞍点になる穴のまわりは寒色です。デカルトの定理によれば、曲面をどう曲げても角度不足の総和は \(2\pi\chi\) で、読み取り欄でそれを確かめています。""",
 [('One round of subdivision','1 回の細分',r"\begin{aligned}&V'=V+E+F\\&E'=2E+4F\\&F'=4F\\&\quad\Longrightarrow\ V'-E'+F'=V-E+F\end{aligned}"),
  ('Surface of genus g','種数 g の曲面',r"\chi(\Sigma_g)=2-2g"),
  ("Descartes' theorem",'デカルトの定理',r"\sum_{v}\Bigl(2\pi-\sum_{\text{angles at }v}\theta\Bigr)=2\pi\chi")],
 r"For \(g=2\) the slab has \(V=48\), \(E=100\), \(F=50\), so \(\chi=-2\) and \(g=1-\chi/2=2\). One subdivision gives \(V'=48+100+50=198\), \(E'=200+200=400\), \(F'=200\), and \(198-400+200=-2\). Triangulated, the same mesh has \(E=400+200=600\) and \(F=400\), and \(198-600+400=-2\). The angle defects of that triangulation add up to \(2\pi\cdot(-2)=-4\pi\), that is \(-720^\circ\).",
 r"\(g=2\) の板は \(V=48\)、\(E=100\)、\(F=50\) なので、\(\chi=-2\)、\(g=1-\chi/2=2\) です。1 回細分すると \(V'=48+100+50=198\)、\(E'=200+200=400\)、\(F'=200\) で、\(198-400+200=-2\) です。三角形分割すると同じメッシュで \(E=400+200=600\)、\(F=400\) となり、\(198-600+400=-2\) です。その三角形分割の角度不足の総和は \(2\pi\cdot(-2)=-4\pi\)、つまり \(-720^\circ\) です。",
 r"The count only means something for a genuine closed surface: every edge must lie on exactly two faces and the faces around each vertex must form a single fan. A mesh with a boundary, or two surfaces touching at a vertex, gives other numbers. After subdivision the squares are no longer flat, so the angle defects are measured on the triangulation, whose faces are flat triangles; Descartes' theorem holds exactly for any closed surface made of flat polygons. The counts in the right-hand panel come from the formulas and agree with the meshes drawn.",
 r"この数え方が意味をもつのは、本当に閉曲面になっている場合だけです。どの辺もちょうど 2 枚の面にのり、各頂点のまわりの面が一つの扇形をなす必要があります。境界のあるメッシュや、2 つの曲面が頂点で触れ合っているものでは別の数になります。細分したあとの正方形はもう平らではないので、角度不足は平らな三角形からなる三角形分割で測っています。デカルトの定理は、平らな多角形でできたどの閉曲面でも正確に成り立ちます。右の図の個数は公式から求めたもので、描いたメッシュと一致しています。",
 'Why does putting a new vertex inside one triangle and joining it to the three corners leave \\(\\chi\\) unchanged?','三角形の内部に新しい頂点を置いて 3 つの角と結んでも \\(\\chi\\) が変わらないのはなぜですか？',
 r"It adds one vertex, three edges and two faces (one triangle becomes three), and \(1-3+2=0\). Every subdivision is built from steps like this one and from splitting an edge (one vertex, one edge), so none of them changes \(V-E+F\).",
 r"頂点が 1 個、辺が 3 本、面が 2 枚（三角形 1 枚が 3 枚になる）増え、\(1-3+2=0\) だからです。どの細分も、この操作と辺を分ける操作（頂点 1 個、辺 1 本）の組み合わせなので、どれも \(V-E+F\) を変えません。",
 [p('g',r'Genus \(g\)',r'種数 \(g\)',0,3,1,2),p('s','Subdivision level','細分の段階',0,3,1,2),c('tri','Faces','面',0,1,1,1,[['Squares','正方形'],['Triangles','三角形']]),c('col','Color','色',0,1,1,1,[['Plain','単色'],['Angle defect','角度不足']])]),
L('sf-connected-sum','3. Connected sums in three dimensions','3. 3 次元での連結和',
 r"""The connected sum \(M\#N\) removes a small disc from each surface and glues the two boundary circles together. Removing a disc lowers \(\chi\) by one, and the circle along which they are glued has \(\chi=0\), so \(\chi(M\#N)=\chi(M)+\chi(N)-2\).

Try: Press Join them to watch the sum form.

In the figure two solids \(F_A<0\) and \(F_B<0\), two tori or a sphere and a torus, are blended into the solid \(F_A\,F_B<k\). Far apart its boundary is two separate surfaces; drag them together and, below a critical distance, a neck opens between them, which is a connected sum made by a tube. The surface is extracted as a triangle mesh, and \(V-E+F\) is counted on that mesh, so the jump from \(0+0\) to \(-2\) for two tori, the genus-2 surface, is measured, not assumed.

For two projective planes the picture changes: \(\mathbb{RP}^2\) with a disc removed is a Möbius band, and two Möbius bands glued along their boundary circles give the Klein bottle. The figure shows the classical bottle cut along its plane of symmetry into its two Möbius bands; drag the top one down and they close up. The panel beside it shows the same thing with polygons: removing a disc adds an edge \(e\) to each word, and gluing along \(e\) writes the two words one after the other, \(aba^{-1}b^{-1}\,cdc^{-1}d^{-1}\) or \(aabb\).""",
 r"""連結和 \(M\#N\) は、それぞれの曲面から小さな円板を取り除き、二つの境界の円を貼り合わせたものです。円板を取り除くと \(\chi\) は 1 減り、貼り合わせる円は \(\chi=0\) なので、\(\chi(M\#N)=\chi(M)+\chi(N)-2\) です。

試す：「つなぐ」を押すと連結和ができる様子を見られます。

図では、二つの立体 \(F_A<0\) と \(F_B<0\)（二つのトーラス、または球面とトーラス）を混ぜ合わせて立体 \(F_A\,F_B<k\) を作ります。離れているあいだ、その境界は別々の 2 枚の曲面です。ドラッグして近づけると、ある距離より近くで二つのあいだに首ができます。これが管による連結和です。曲面は三角形のメッシュとして取り出し、\(V-E+F\) はそのメッシュで数えているので、二つのトーラスで \(0+0\) から \(-2\)、つまり種数 2 の曲面への跳びは、仮定ではなく測った値です。

二つの射影平面では様子が変わります。円板を取り除いた \(\mathbb{RP}^2\) はメビウスの帯で、2 本のメビウスの帯を境界の円で貼り合わせるとクラインの壺になります。図はおなじみの壺の形を対称面で切って 2 本のメビウスの帯にしたもので、上の帯を下へドラッグすると閉じます。横の図は同じことを多角形で示しています。円板を取り除くと各語に辺 \(e\) が加わり、\(e\) に沿って貼ると二つの語が続けて書かれ、\(aba^{-1}b^{-1}\,cdc^{-1}d^{-1}\) や \(aabb\) になります。""",
 [('Euler characteristic of a sum','連結和のオイラー標数',r"\chi(M\#N)=\chi(M)+\chi(N)-2"),
  ('Adding genus and cross-caps','種数とクロスキャップの加法',r"\begin{aligned}\Sigma_g\#\Sigma_h&\cong\Sigma_{g+h}\\N_j\#N_k&\cong N_{j+k}\end{aligned}"),
  ('Handle next to a cross-cap','クロスキャップの隣のハンドル',r"T^2\#\mathbb{RP}^2\cong N_3"),
  ('Sphere changes nothing','球面は何も変えない',r"S^2\#M\cong M")],
 r"Two tori: \(\chi=0+0-2=-2\), orientable, so \(T^2\#T^2\cong\Sigma_2\), with word \(aba^{-1}b^{-1}cdc^{-1}d^{-1}\). Two projective planes: \(\chi=1+1-2=0\), non-orientable, so the sum is the Klein bottle, word \(aabb\). A torus and a projective plane: \(\chi=0+1-2=-1\), non-orientable, so \(T^2\#\mathbb{RP}^2\cong N_3=\mathbb{RP}^2\#\mathbb{RP}^2\#\mathbb{RP}^2\); the first experiment turns \(aba^{-1}b^{-1}cc\) into three cross-caps.",
 r"二つのトーラスでは \(\chi=0+0-2=-2\) で向き付け可能なので、\(T^2\#T^2\cong\Sigma_2\) で、語は \(aba^{-1}b^{-1}cdc^{-1}d^{-1}\) です。二つの射影平面では \(\chi=1+1-2=0\) で向き付け不可能なので、和はクラインの壺で、語は \(aabb\) です。トーラスと射影平面では \(\chi=0+1-2=-1\) で向き付け不可能なので、\(T^2\#\mathbb{RP}^2\cong N_3=\mathbb{RP}^2\#\mathbb{RP}^2\#\mathbb{RP}^2\) です。最初の実験は \(aba^{-1}b^{-1}cc\) をクロスキャップ 3 個に変えます。",
 r"No closed non-orientable surface fits in \(\mathbb R^3\) without crossing itself: the bottle passes through its own wall, and each Möbius band of the figure crosses itself along part of that circle, so points that look equal there are different points of the surface. The blended surface is one particular tube; the connected sum of two connected surfaces does not depend, up to homeomorphism, on where the discs are taken. The mesh count is reliable as long as the grid resolves the neck; at the critical distance itself the neck is thinner than the grid, and the count can show the other side of the change for a moment.",
 r"向き付け不可能な閉曲面は、自分自身と交わらずに \(\mathbb R^3\) に収まることはありません。壺は自分の壁を通り抜け、図の各メビウスの帯もその円の一部で自分自身と交わっているので、そこで同じに見える点は曲面上では別の点です。混ぜ合わせた曲面は管の一つの選び方にすぎません。連結な二つの曲面の連結和は、同相の違いを除いて、円板をどこから取るかによりません。メッシュでの数え方は、格子が首を解像できるかぎり信頼できます。ちょうど臨界の距離では首が格子より細くなり、一瞬だけ変化の反対側の値を示すことがあります。",
 'Why is the sphere the identity for the connected sum?','球面が連結和の単位元になるのはなぜですか？',
 r"A sphere with a disc removed is a disc. Gluing a disc into the hole left in \(M\) just fills the hole back in, so \(S^2\#M\cong M\); the Euler characteristics agree, \(2+\chi(M)-2=\chi(M)\).",
 r"円板を取り除いた球面は円板です。\(M\) にあけた穴に円板を貼ると穴が埋まるだけなので、\(S^2\#M\cong M\) です。オイラー標数も \(2+\chi(M)-2=\chi(M)\) で一致します。",
 [c('pair','Summands','成分',0,2,1,0,[[r'\(T^2\#T^2\)',r'\(T^2\#T^2\)'],[r'\(S^2\#T^2\)',r'\(S^2\#T^2\)'],[r'\(\mathbb{RP}^2\#\mathbb{RP}^2\)',r'\(\mathbb{RP}^2\#\mathbb{RP}^2\)']]),p('d','Distance apart','離れ具合',0,1,0.01,0.05)])])
