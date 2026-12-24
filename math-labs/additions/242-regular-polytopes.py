# Addition by hand: regular polytopes (exec'd by build.py). All three labs are 3D.
add_expansion('regular-polytopes','Regular polytopes: Platonic solids in three and four dimensions','正多胞体：3次元と4次元のプラトン立体',r"""A regular solid looks the same from every corner: every face is the same regular polygon, and the same number of faces meets at every vertex. Write \(\{p,q\}\) for the solid whose faces are regular \(p\)-gons, \(q\) round each corner. Euclid's Elements ends by proving that there are exactly five of them, and the reason fits in one line: the angles at a corner must add up to less than a full turn, or the corner cannot fold up into space.

The same idea works one dimension higher. In four dimensions a regular polytope \(\{p,q,r\}\) is bounded by solid cells \(\{p,q\}\), with \(r\) of them round every edge, and now it is the dihedral angles that must leave a gap. Ludwig Schläfli found around 1850 that six triples pass the test. Five of them continue the Platonic solids. The sixth, the 24-cell, has no relative in three dimensions. In five dimensions and above only three families survive: simplex, cube and cross-polytope.

Nobody can look at a 4-dimensional solid, but there are two honest ways to study one from here. A lamp casts its shadow into our space, just as a wire cube casts a flat shadow on a wall; and as the solid moves through our space, we can look at the slice that is here now. Both are ordinary 3-dimensional objects, exact and computable.

The experiments fold polygons round a corner until the wedge closes into a solid, turn the shadow of a 4-polytope in two planes at once while one painted cell goes inside out, and sink a polytope through our space while its section grows, changes shape and vanishes.""",r"""正多面体は、どの頂点から見ても同じ姿をしています。面はすべて同じ正多角形で、どの頂点にも同じ枚数の面が集まります。正 \(p\) 角形の面が各頂点に \(q\) 枚ずつ集まる立体を \(\{p,q\}\) と書きます。ユークリッドの『原論』は、それがちょうど 5 つしかないことの証明で終わります。理由は 1 行で言えます。頂点に集まる角の和が一周より小さくなければ、頂点は空間の中へ折り上がれません。

同じ考えは 1 つ上の次元でも働きます。4 次元の正多胞体 \(\{p,q,r\}\) は立体の胞 \(\{p,q\}\) で囲まれ、どの辺のまわりにも \(r\) 個の胞が集まります。今度は二面角がすき間を残さなければなりません。シュレーフリは 1850 年ごろ、この条件を満たす組が 6 つあることを見つけました。5 つはプラトン立体の続きです。6 つ目の正二十四胞体には、3 次元に仲間がいません。5 次元以上では単体・立方体・正軸体の 3 系列だけが残ります。

4 次元の立体を直接見ることは誰にもできませんが、ここから調べる正しい方法が 2 つあります。針金の立方体が壁に平らな影を落とすように、ランプで私たちの空間に影を落とすことができます。また、立体が私たちの空間を通り抜けるとき、いまここにある切り口を見ることができます。どちらもふつうの 3 次元の図形で、正確に計算できます。

実験では、くさびが閉じて立体になるまで頂点のまわりの多角形を折り、4 次元の正多胞体の影を 2 つの平面で同時に回して、塗った胞が裏返る様子を見ます。最後に、正多胞体を私たちの空間に沈め、断面が育ち、形を変え、消えていくのを追います。""",'geometry','Euclidean geometry: angles, polygons and circles; vectors and the dot product; group actions help with symmetry but are not required','ユークリッド幾何（角・多角形・円）、ベクトルと内積。群作用を知っていると対称性が見えやすくなりますが、必須ではありません','E. W. Weisstein · Regular Polychoron (Wolfram MathWorld)','https://mathworld.wolfram.com/RegularPolychoron.html',[
L('rp-schlafli','1. Folding polygons round a corner: why there are five','1. 頂点のまわりに多角形を折る：なぜ 5 つなのか',
 r"""Lay \(q\) regular \(p\)-gons on a table so that they share a corner and are hinged along their common edges. If their angles add up to less than a full turn, a wedge is left open. Swing the faces down until the two free edges meet, and the corner has to rise off the table.

Try: Drag the gold tip to close the wedge, then move the marker on the map to another pair.

Each face contributes \((p-2)\,180^\circ/p\), so the wedge, called the angle defect, is \(\delta=360^\circ-q(p-2)\,180^\circ/p\). It is positive exactly when \((p-2)(q-2)<4\), and with \(p,q\ge3\) only five pairs manage that. When the product is 4 the faces lie flat for ever, as squares, triangles and hexagons do on a floor. When it is larger there is too much paper, and the corner can only ruffle.

The wedge even counts the corners. Descartes found that the defects of any convex solid add up to \(720^\circ\), so a solid whose corners are all alike has \(720^\circ/\delta\) of them. Three pentagons leave \(36^\circ\), and the dodecahedron has \(720/36=20\) corners. The smaller the wedge, the bigger and rounder the solid.

The same count settles four dimensions. Now \(r\) solid cells stand round an edge, and their dihedral angles \(\theta\) must satisfy \(r\theta<360^\circ\). Tetrahedra, with \(\theta\approx70.5^\circ\), allow \(r=3,4,5\); cubes, octahedra and dodecahedra allow only \(r=3\); icosahedra, at \(138.2^\circ\), allow none. That makes six.""",
 r"""正 \(p\) 角形を \(q\) 枚、1 つの頂点を共有するように机に並べ、隣り合う辺をちょうつがいでつなぎます。角の和が一周より小さければ、くさび形のすき間が残ります。2 本の自由な辺が出会うまで面を下へ折ると、頂点は机から持ち上がるしかありません。

試す：金色の先端をドラッグしてくさびを閉じ、次に地図の印を別の組へ動かしてください。

1 枚の面は \((p-2)\,180^\circ/p\) を占めるので、残るくさび（不足角）は \(\delta=360^\circ-q(p-2)\,180^\circ/p\) です。これが正になるのは \((p-2)(q-2)<4\) のときに限り、\(p,q\ge3\) では 5 組しかありません。積が 4 なら、床の正方形・正三角形・正六角形のように面はいつまでも平らなままです。4 より大きいと紙が余り、頂点は波打つしかありません。

くさびは頂点の数まで教えてくれます。デカルトは、凸な立体の不足角の合計が必ず \(720^\circ\) になることを見つけました。頂点がすべて同じ立体なら、頂点の数は \(720^\circ/\delta\) です。五角形 3 枚は \(36^\circ\) を残すので、正十二面体の頂点は \(720/36=20\) 個です。くさびが小さいほど、立体は大きく丸くなります。

同じ数え方で 4 次元も決着します。今度は 1 本の辺のまわりに \(r\) 個の胞が並び、二面角 \(\theta\) が \(r\theta<360^\circ\) を満たさなければなりません。\(\theta\approx70.5^\circ\) の正四面体なら \(r=3,4,5\)、立方体・正八面体・正十二面体なら \(r=3\) だけ、\(138.2^\circ\) の正二十面体では 1 つもありません。合わせて 6 つです。""",
 [('Angle defect','不足角',r"\delta=360^\circ-q\,\frac{(p-2)\,180^\circ}{p}"),
  ('Closes into a solid','立体に閉じる条件',r"(p-2)(q-2)<4"),
  ('Corners (Descartes)','頂点の数（デカルト）',r"V=\frac{720^\circ}{\delta}=\frac{4p}{4-(p-2)(q-2)}"),
  ('Angle between faces','二面角',r"\sin\frac{\theta}{2}=\frac{\cos(\pi/q)}{\sin(\pi/p)}")],
 r"For \(\{3,5\}\) five triangles use \(300^\circ\), so \(\delta=60^\circ\) and \(V=720/60=12\). Then \(E=qV/2=30\), \(F=2E/p=20\), and \(12-30+20=2\). The faces meet at \(\sin(\theta/2)=\cos36^\circ/\sin60^\circ\approx0.934\), so \(\theta\approx138.2^\circ\) and every hinge turns by \(41.8^\circ\).",
 r"\(\{3,5\}\) では正三角形 5 枚で \(300^\circ\) を使うので \(\delta=60^\circ\)、\(V=720/60=12\) です。すると \(E=qV/2=30\)、\(F=2E/p=20\) で、\(12-30+20=2\) になります。面どうしは \(\sin(\theta/2)=\cos36^\circ/\sin60^\circ\approx0.934\) を満たす角で出会うので \(\theta\approx138.2^\circ\)、どのちょうつがいも \(41.8^\circ\) 回ります。",
 r"The angle condition only says which corners can exist. That each of the five really closes up into a finished solid has to be checked separately, and here it is done by folding a net with every hinge turned by the same angle. The wave shown for an overfull corner is one of many: such a corner is floppy and has no preferred shape.",
 r"角の条件が示すのは、どの頂点がありうるかだけです。5 つのそれぞれが本当に立体として閉じることは別に確かめる必要があり、ここではすべてのちょうつがいを同じ角だけ回して展開図を折ることで示しています。角が余る頂点の波は、数ある形の 1 つにすぎません。そのような頂点はやわらかく、決まった形をもちません。",
 r'A convex solid has the same angle defect of \(90^\circ\) at every corner. How many corners does it have, and which regular solid is it?',r'ある凸な立体は、どの頂点の不足角も \(90^\circ\) です。頂点はいくつで、どの正多面体ですか？',
 r"\(V=720^\circ/90^\circ=8\). Three squares use \(270^\circ\) and leave \(90^\circ\), so it is the cube \(\{4,3\}\).",
 r"\(V=720^\circ/90^\circ=8\) です。正方形 3 枚は \(270^\circ\) を使い \(90^\circ\) を残すので、立方体 \(\{4,3\}\) です。",
 [p('p',r'Sides of each face \(p\)',r'面の辺の数 \(p\)',3,6,1,5),p('q',r'Faces round a corner \(q\)',r'頂点に集まる面の数 \(q\)',3,6,1,3),p('fold','Fold (%)','折り具合（%）',0,100,1,60),c('show','Show','表示',0,1,1,1,[['Corner only','頂点だけ'],['Whole solid','立体全体']])]),
L('rp-rotate4d','2. The shadow of a turning 4-polytope','2. 回転する 4 次元立体の影',
 r"""Hold a wire cube near a lamp and its shadow on the wall is a small square inside a large one: the far face and the near face. A 4-dimensional solid lit by a lamp in the fourth direction casts a shadow that fills space in the same way, small cells nested in large ones. The nesting is only perspective, and every cell has the same true size.

Try: Drag the blue wheel through half a turn and watch the painted cell pass through itself and come out inside out.

In four dimensions a rotation turns planes, not axes. The \(zw\) plane and the \(xy\) plane share only the origin, so a solid can turn in both at once, at unrelated speeds, and neither motion disturbs the other. Turning in \(xy\) spins the shadow like any object on a turntable. Turning in \(zw\) trades height for closeness to the lamp, and the shadow seems to pour through itself.

The painted cell keeps its shape all the while. What changes is the side of it that the lamp sees. Its own 3-space lies at distance \(h\) from the center, and the lamp at distance \(d\) crosses that space when \(\cos\alpha=h/d\). At that instant the shadow of the cell is flat. Afterwards it is a mirror image, with the violet inside turned outward.

This is the 4-dimensional version of something familiar. As a cube turns, the shadow of its front face narrows to a line and opens again with left and right exchanged. No one says that the face was turned inside out. We watched it go round.""",
 r"""針金の立方体をランプに近づけると、壁の影は大きな正方形の中に小さな正方形が入った形になります。近い面と遠い面です。4 つ目の方向に置いたランプで照らすと、4 次元の立体も同じように、空間を満たす影を落とします。小さな胞が大きな胞の中に入れ子になりますが、これは遠近のせいで、胞の本当の大きさはすべて同じです。

試す：青い車輪を半周ドラッグし、塗った胞が自分自身を通り抜けて裏返る様子を見てください。

4 次元の回転は、軸のまわりではなく平面の中で起こります。\(zw\) 平面と \(xy\) 平面は原点だけを共有するので、立体は両方の平面で同時に、別々の速さで回ることができ、互いに邪魔をしません。\(xy\) の回転では、影は回転台の上の物のように回ります。\(zw\) の回転では高さとランプへの近さが入れ替わり、影が自分自身を通って流れるように見えます。

塗った胞はその間ずっと形を保っています。変わるのは、ランプから見える側です。胞の属する 3 次元空間は中心から距離 \(h\) にあり、距離 \(d\) のランプは \(\cos\alpha=h/d\) のときその空間を横切ります。その瞬間、胞の影は平らになります。そのあとの影は鏡像で、紫の内側が外を向きます。

これは見慣れたことの 4 次元版です。立方体が回ると、前の面の影は細くなって線になり、左右が入れ替わってまた開きます。面が裏返しにされたとは誰も言いません。回っていくのを見ていたからです。""",
 [('Two independent turns','独立な 2 つの回転',r"\begin{aligned}z'&=z\cos\alpha-w\sin\alpha\\w'&=z\sin\alpha+w\cos\alpha\\x'&=x\cos\beta-y\sin\beta\\y'&=x\sin\beta+y\cos\beta\end{aligned}"),
  ('Shadow in our space','私たちの空間の影',r"(X,Y,Z)=\frac{d}{d-w'}\,(x',y',z')"),
  ('Cell seen edge-on','胞の影が平らになる角',r"\cos\alpha=\frac{h}{d}"),
  ('Euler count in 4D','4 次元のオイラーの式',r"V-E+F-C=0")],
 r"Take the tesseract with circumradius 1, so \(h=\tfrac12\), and a lamp at \(d=2\). At \(\alpha=0\) the painted cube is nearest the lamp and is enlarged by \(d/(d-h)=\tfrac43\) in every direction, \(\left(\tfrac43\right)^3\approx2.37\) times in volume. It goes flat at \(\cos\alpha=\tfrac14\), \(\alpha\approx75.5^\circ\). At \(180^\circ\) it is the small inner cube, \(\left(\tfrac45\right)^3\approx0.51\) of its true volume and mirror-reversed.",
 r"外接球の半径が 1 の正八胞体では \(h=\tfrac12\) です。ランプを \(d=2\) に置きます。\(\alpha=0\) では塗った立方体がランプに最も近く、各方向に \(d/(d-h)=\tfrac43\) 倍、体積では \(\left(\tfrac43\right)^3\approx2.37\) 倍に広がります。\(\cos\alpha=\tfrac14\)、\(\alpha\approx75.5^\circ\) で平らになります。\(180^\circ\) では内側の小さな立方体になり、体積は本当の \(\left(\tfrac45\right)^3\approx0.51\) 倍で、鏡のように反転しています。",
 r"The cells that seem to lie inside one another do not overlap: they lie at different depths in the fourth direction, which the shadow throws away. The rods are drawn with a thickness of our choosing, scaled by the same perspective as the solid, and the shadow is resized with \(d\) so that it stays in the frame.",
 r"入れ子に見える胞どうしは重なっていません。4 つ目の方向の深さが違い、影ではその情報が失われるだけです。棒の太さは見やすいように決めたもので、立体と同じ遠近の比で拡大しています。影全体は、画面に収まるように \(d\) に応じて縮尺を変えています。",
 'Why can a solid in four dimensions turn in two planes at once without having an axis?','4 次元の立体が、軸をもたずに 2 つの平面で同時に回れるのはなぜですか？',
 r"The \(xy\) and \(zw\) planes meet only at the origin and together span the whole space. A turn in each moves every vector except zero, so nothing is left fixed to serve as an axis. In three dimensions two planes always share a line, and there is no room for a second independent turn.",
 r"\(xy\) 平面と \(zw\) 平面は原点でしか交わらず、合わせて空間全体を張ります。両方で回すと零ベクトル以外はすべて動くので、軸になる動かない方向が残りません。3 次元では 2 つの平面は必ず直線を共有するため、2 つ目の独立な回転の余地がありません。",
 [c('poly','Polytope','正多胞体',0,5,1,1,[['5-cell','五胞体'],['Tesseract','八胞体'],['16-cell','十六胞体'],['24-cell','二十四胞体'],['120-cell','百二十胞体'],['600-cell','六百胞体']]),p('a',r'Turn in the \(zw\) plane \(\alpha\) (°)',r'\(zw\) 平面の回転 \(\alpha\)（°）',0,360,1,28),p('b',r'Turn in the \(xy\) plane \(\beta\) (°)',r'\(xy\) 平面の回転 \(\beta\)（°）',0,360,1,20),p('d',r'Distance of the lamp \(d\)',r'ランプまでの距離 \(d\)',1.4,5,0.1,2)]),
L('rp-slices','3. A 4-dimensional solid passing through our space','3. 私たちの空間を通り抜ける 4 次元立体',
 r"""A ball that falls through a pond's surface is, to the surface, a dot that grows into a disc, shrinks and vanishes. Something 4-dimensional crossing our space would look like that to us: a solid out of nowhere, changing shape as it goes, and then gone.

Try: Drag the gold point along the volume curve, first corner first and then cell first.

A section is cut by the condition \(w=h\). Each cell that the cut crosses contributes one flat face of the section, and each edge that it crosses contributes one corner. So the section is always an ordinary convex polyhedron, and the cage around it, the straight shadow of the whole polytope, shows the tracks along which its corners slide.

A tesseract entering corner first begins as a tiny tetrahedron, because four edges leave each corner. After half an edge length the cut reaches the next layer of corners and the tetrahedron starts to lose its tips. Halfway down it is a perfect regular octahedron. A cube sinking corner first through a plane does the same one dimension lower: triangle, hexagon, triangle.

Cavalieri's principle still holds. Adding up the volumes of all the slices gives the 4-dimensional volume, just as adding areas gives a volume. For edge length 1 the tesseract gives 1 and the 24-cell gives exactly 2, whichever way they fall, although the two curves look quite different.""",
 r"""池の水面を通り抜けて落ちる球は、水面にとっては、点が円板に育ち、縮んで消えていくものです。4 次元のものが私たちの空間を横切ると、私たちにも同じように見えるはずです。どこからともなく立体が現れ、形を変えながら進み、消えてしまいます。

試す：金色の点を体積の曲線に沿ってドラッグしてください。まず頂点から、次に胞から沈めてみます。

断面は \(w=h\) という条件で切り取られます。切り口が横切る胞ごとに断面の平らな面が 1 つ、横切る辺ごとに頂点が 1 つできます。だから断面はいつもふつうの凸多面体です。まわりの籠は正多胞体全体をまっすぐ落とした影で、断面の頂点が滑る道筋を示しています。

頂点から入る正八胞体は、小さな正四面体として始まります。1 つの頂点から 4 本の辺が出ているからです。辺の長さの半分だけ進むと切り口は次の層の頂点に届き、四面体の角が落ちはじめます。真ん中では完全な正八面体になります。平面に頂点から沈む立方体も、1 つ下の次元で同じことをします。三角形、六角形、三角形です。

カヴァリエリの原理はここでも成り立ちます。面積を足し合わせると体積になるように、断面の体積をすべて足し合わせると 4 次元の体積になります。辺の長さが 1 なら、どちら向きに沈めても、正八胞体は 1、正二十四胞体はちょうど 2 です。2 つの曲線の形はまったく違います。""",
 [('Section at height h','高さ h の断面',r"S(h)=\{x\in P:\ w(x)=h\}"),
  ('4-volume from slices','断面から 4 次元体積',r"\mathrm{Vol}_4(P)=\int \mathrm{Vol}_3\,S(h)\,dh"),
  ('Tesseract, middle slice','正八胞体の中央の断面',r"\mathrm{Vol}_3\,S=\tfrac{\sqrt2}{3}\,(\sqrt2)^3=\tfrac43"),
  ('Every section','どの断面でも',r"V-E+F=2")],
 r"The 16-cell entering corner first is a cone over a regular octahedron, so its section is an octahedron whose size grows in proportion to the depth \(t\). With edge 1 the middle section has edge 1 and volume \(\sqrt2/3\approx0.471\) at depth \(1/\sqrt2\). The two halves give \(2\cdot\tfrac14\cdot\tfrac{\sqrt2}{3}\cdot\tfrac1{\sqrt2}=\tfrac16\), the 4-volume in the readout.",
 r"頂点から入る正十六胞体は正八面体を底とする錐なので、断面は深さ \(t\) に比例して大きくなる正八面体です。辺の長さが 1 なら、深さ \(1/\sqrt2\) の中央の断面は辺の長さ 1、体積 \(\sqrt2/3\approx0.471\) です。2 つの半分を合わせると \(2\cdot\tfrac14\cdot\tfrac{\sqrt2}{3}\cdot\tfrac1{\sqrt2}=\tfrac16\) となり、読み取り欄の 4 次元体積と一致します。",
 r"The sections belong to a solid that moves straight along \(w\) without turning. Tilt it and the sections are different polyhedra, though the 4-volume does not change. At the depths of the dotted lines the cut passes exactly through a layer of corners, so several corners of the section merge there.",
 r"ここに示す断面は、向きを変えずに \(w\) 方向へまっすぐ動く立体のものです。傾ければ断面は別の多面体になりますが、4 次元体積は変わりません。点線の深さでは切り口がちょうど頂点の層を通るので、断面のいくつかの頂点が 1 つに重なります。",
 'A tesseract sinks cell first. What does its section look like, and what is the volume curve?','正八胞体が胞を先にして沈みます。断面はどう見え、体積の曲線はどうなりますか？',
 r"The cut is always parallel to the entering cube, so the section is the same unit cube the whole way down. It appears at once, stays for a depth of one edge and vanishes at once: the curve is a box of height 1 and width 1, with area 1.",
 r"切り口はいつも先頭の立方体と平行なので、断面は最初から最後まで同じ単位立方体です。突然現れ、辺 1 本分の深さの間とどまり、突然消えます。曲線は高さ 1、幅 1 の長方形で、面積は 1 です。",
 [c('poly','Polytope','正多胞体',0,5,1,1,[['5-cell','五胞体'],['Tesseract','八胞体'],['16-cell','十六胞体'],['24-cell','二十四胞体'],['120-cell','百二十胞体'],['600-cell','六百胞体']]),c('dir','Enters','入り方',0,1,1,0,[['Corner first','頂点から'],['Cell first','胞から']]),p('s','Depth (% of the way through)','深さ（通り抜けの %）',0,100,0.5,36)])])
