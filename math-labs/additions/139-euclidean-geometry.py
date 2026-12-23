
# Addition by hand: Euclidean geometry, triangles, circles and isometries (exec'd by build.py). All three labs are 2D: plane geometry is flat by nature.
add_expansion('euclidean-geometry','Euclidean geometry: triangles, circles and isometries','ユークリッド幾何：三角形・円・等長変換',r"""Euclidean geometry is the geometry of the flat plane, where lengths and angles are measured in the familiar way, two points determine a line, and through a point off a line there is exactly one parallel. It is the oldest systematic mathematics, and still the place where a single picture can hold a surprising theorem. This topic follows three of its threads.

The first is the triangle. Its three medians meet at one point, the centroid \(G\); so do its three perpendicular bisectors, at the circumcenter \(O\), the center of the circle through the vertices; its three altitudes, at the orthocenter \(H\); and its three angle bisectors, at the incenter \(I\), the center of the inscribed circle.

Euler showed in the 1760s that \(O\), \(G\) and \(H\) always lie on one line with \(|GH|=2|OG|\), and in the nineteenth century the nine-point circle appeared: the midpoints of the sides, the feet of the altitudes and the midpoints of \(AH\), \(BH\), \(CH\) all lie on one circle of radius \(R/2\), centered halfway between \(O\) and \(H\). Feuerbach proved that this circle touches the incircle and all three excircles. Each of these facts has a short proof once the right transformation is found, usually a homothety.

The second thread is inversion in a circle, \(P\mapsto P'\) on the ray \(OP\) with \(|OP|\,|OP'|=k^2\). It is not an isometry, but it maps circles and lines to circles and lines and preserves angles, so a hard configuration of tangent circles can be inverted into an easy one, solved there and inverted back. Ptolemy's theorem on cyclic quadrilaterals and Steiner's porism on chains of tangent circles are the classic examples.

The third thread is the symmetry of the plane itself. The isometries, the maps that preserve distance, form a group, and every isometry is a composition of at most three reflections. Two reflections make a rotation or a translation, three make a reflection or a glide reflection, and these four kinds (with the identity) are all there is. In coordinates an isometry is \(x\mapsto Ax+b\) with \(A\) orthogonal, and the sign of \(\det A\) says whether it preserves orientation. The experiments let you drag a triangle and watch its centers line up, invert circles and roll a Steiner chain, and compose reflections in mirrors you can move and turn.""",r"""ユークリッド幾何は平らな平面の幾何です。長さと角はなじみのある方法で測り、2 点は 1 本の直線を決め、直線外の点を通る平行線はちょうど 1 本です。最も古い体系的な数学であり、今も 1 枚の図に意外な定理が収まる場所です。このトピックでは三つの流れを追います。

一つ目は三角形です。3 本の中線は 1 点、重心 \(G\) で交わります。3 本の垂直二等分線も外心 \(O\)、つまり頂点を通る円の中心で交わり、3 本の垂線は垂心 \(H\) で、3 本の角の二等分線は内心 \(I\)、つまり内接円の中心で交わります。

オイラーは 1760 年代に、\(O\)、\(G\)、\(H\) がつねに一直線上にあり \(|GH|=2|OG|\) となることを見つけました。19 世紀には九点円が現れます。辺の中点、垂線の足、\(AH\)、\(BH\)、\(CH\) の中点はすべて、\(O\) と \(H\) の中点を中心とする半径 \(R/2\) の一つの円の上にあります。フォイエルバッハは、この円が内接円と三つの傍接円のすべてに接することを証明しました。どの事実も、適切な変換、たいていは相似拡大が見つかれば短く証明できます。

二つ目の流れは円に関する反転 \(P\mapsto P'\) です。\(P'\) は半直線 \(OP\) 上にあり \(|OP|\,|OP'|=k^2\) を満たします。反転は等長変換ではありませんが、円と直線を円と直線へ移し、角を保つので、接する円の難しい配置を簡単な配置へ反転し、そこで解いてから戻すことができます。円に内接する四角形についてのトレミーの定理や、接する円の鎖についてのシュタイナーのポリズムが古典的な例です。

三つ目の流れは平面そのものの対称性です。距離を保つ写像である等長変換は群をなし、どの等長変換も高々 3 個の鏡映の合成です。鏡映 2 個で回転か平行移動が、3 個で鏡映か映進ができ、この 4 種類（と恒等変換）ですべてです。座標では等長変換は \(x\mapsto Ax+b\)（\(A\) は直交行列）と書け、\(\det A\) の符号で向きを保つかどうかがわかります。実験では、三角形をドラッグして中心が一列に並ぶのを見たり、円を反転してシュタイナーの円鎖を転がしたり、動かして回せる鏡で鏡映を合成したりできます。""",'geometry','Coordinates and vectors in the plane, similar triangles and the Pythagorean theorem; for the last experiment, matrices and the idea of a group','平面の座標とベクトル、相似な三角形と三平方の定理、最後の実験では行列と群の考え方','E. Chen · Euclidean Geometry in Mathematical Olympiads (MAA Press)','https://web.evanchen.cc/geombook.html',[
L('eg-triangle-centers','1. Triangle centers, the Euler line and the nine-point circle','1. 三角形の中心、オイラー線と九点円',
 r"""Four families of three lines in a triangle each meet in a single point, and each concurrence has a one-line reason. The perpendicular bisector of \(AB\) is the set of points equidistant from \(A\) and \(B\), so the point where two bisectors cross is equidistant from all three vertices and lies on the third: that is the circumcenter \(O\), and the common distance is the circumradius \(R\).

Try: Drag the vertices.

The angle bisectors meet at the incenter \(I\) for the same reason, with distances to the sides in place of distances to the vertices; the common distance is the inradius \(r\), and area \(=rs\) with \(s\) the semiperimeter. The medians meet at the centroid \(G=\tfrac13(A+B+C)\), which lies two thirds of the way along each median. The altitudes meet at the orthocenter \(H\), because the lines through each vertex parallel to the opposite side form a triangle twice as large whose perpendicular bisectors are exactly the altitudes of \(ABC\).

The surprise is that these points are related. The homothety with center \(G\) and ratio \(-\tfrac12\) maps each vertex to the midpoint of the opposite side, so it maps each altitude to the perpendicular bisector of that side, and therefore \(H\) to \(O\): the points \(O\), \(G\), \(H\) lie on one line, the Euler line, with \(|GH|=2|OG|\). With \(O\) as origin this reads \(H=A+B+C\).

Halving from \(H\) maps the circumcircle to a circle of radius \(R/2\) centered at the midpoint \(N\) of \(OH\), passing through the midpoints of \(AH\), \(BH\), \(CH\); since \(N\) is also the midpoint of each segment joining such a point to the midpoint of the opposite side, these are diameters, and Thales puts the feet of the altitudes on the same circle. That is the nine-point circle.

The second view redraws the triangle in coordinates attached to its Euler line, with \(O\) at 0 and \(H\) at 1: \(G\) never leaves \(\tfrac13\) and \(N\) never leaves \(\tfrac12\). In the third mode the nine-point circle touches the incircle and the three excircles at the gold Feuerbach points.""",
 r"""三角形の中の 3 本ずつの直線の組が四つあり、どれも 1 点で交わります。それぞれの理由は一言で言えます。\(AB\) の垂直二等分線は \(A\) と \(B\) から等距離にある点の集合なので、2 本の二等分線の交点は 3 頂点すべてから等距離で、3 本目の上にもあります。これが外心 \(O\) で、共通の距離が外接円の半径 \(R\) です。

試す：頂点をドラッグしてください。

角の二等分線が内心 \(I\) で交わるのも同じ理由で、頂点までの距離の代わりに辺までの距離を使います。共通の距離が内接円の半径 \(r\) で、\(s\) を周の半分として面積 \(=rs\) です。中線は重心 \(G=\tfrac13(A+B+C)\) で交わり、重心は各中線を頂点から 3 分の 2 の位置にあります。垂線は垂心 \(H\) で交わります。各頂点を通り対辺に平行な直線は 2 倍の大きさの三角形をつくり、その垂直二等分線がちょうど \(ABC\) の垂線だからです。

驚くべきことに、これらの点は互いに関係しています。\(G\) を中心とする比 \(-\tfrac12\) の相似拡大は各頂点を対辺の中点へ送るので、各垂線をその辺の垂直二等分線へ、したがって \(H\) を \(O\) へ送ります。つまり \(O\)、\(G\)、\(H\) は一直線、オイラー線の上にあり、\(|GH|=2|OG|\) です。\(O\) を原点にとると、これは \(H=A+B+C\) と書けます。

\(H\) から半分に縮めると、外接円は \(OH\) の中点 \(N\) を中心とする半径 \(R/2\) の円へ移り、この円は \(AH\)、\(BH\)、\(CH\) の中点を通ります。\(N\) はそのような点と対辺の中点を結ぶ線分の中点でもあるので、これらは直径であり、ターレスの定理によって垂線の足も同じ円の上にあります。これが九点円です。

右の図は三角形を、オイラー線に固定した座標（\(O\) が 0、\(H\) が 1）で描き直したもので、\(G\) は \(\tfrac13\)、\(N\) は \(\tfrac12\) から決して動きません。三つ目のモードでは、九点円が内接円と三つの傍接円に金色のフォイエルバッハ点で接します。""",
 [('Centroid','重心',r"G=\tfrac13(A+B+C)"),
  ('Orthocenter','垂心',r"H-O=(A-O)+(B-O)+(C-O)"),
  ('Euler line','オイラー線',r"\vec{OH}=3\,\vec{OG}"),
  ('Nine-point circle','九点円',r"N=\tfrac12(O+H),\ \rho_9=\tfrac R2"),
  ('Distances to the incenter','内心までの距離',r"\begin{aligned}|OI|^2&=R(R-2r)\\|NI|&=\tfrac R2-r\end{aligned}")],
 r"Take \(A=(0,0)\), \(B=(14,0)\), \(C=(5,12)\), the triangle with sides \(13,14,15\) and area 84. Then \(G=(\tfrac{19}3,4)\), the perpendicular bisectors meet at \(O=(7,\tfrac{33}8)\), and \(H=A+B+C-2O=(5,\tfrac{15}4)\), which is indeed on the altitude \(x=5\) from \(C\). Check \(\vec{OH}=(-2,-\tfrac38)=3\,\vec{OG}\). Here \(R=\tfrac{65}8\), \(r=84/21=4\) and \(I=(6,4)\), so \(|OI|^2=1+\tfrac1{64}=\tfrac{65}{64}\), which equals \(R(R-2r)=\tfrac{65}8\cdot\tfrac18\).",
 r"取り上げるのは \(A=(0,0)\)、\(B=(14,0)\)、\(C=(5,12)\)、3 辺が \(13,14,15\) で面積 84 の三角形です。\(G=(\tfrac{19}3,4)\) で、垂直二等分線は \(O=(7,\tfrac{33}8)\) で交わり、\(H=A+B+C-2O=(5,\tfrac{15}4)\) です。確かに \(C\) からの垂線 \(x=5\) の上にあります。\(\vec{OH}=(-2,-\tfrac38)=3\,\vec{OG}\) も確かめられます。ここで \(R=\tfrac{65}8\)、\(r=84/21=4\)、\(I=(6,4)\) なので \(|OI|^2=1+\tfrac1{64}=\tfrac{65}{64}\) で、これは \(R(R-2r)=\tfrac{65}8\cdot\tfrac18\) に等しくなります。",
 r"For an obtuse triangle \(O\) and \(H\) lie outside it, and for a right triangle \(H\) is the right-angle vertex and \(O\) the midpoint of the hypotenuse. For an equilateral triangle all the centers coincide and there is no Euler line. The incenter is on the Euler line only when the triangle is isosceles. The nine-point circle does not in general pass through \(I\): it touches the incircle, at one point. The figure's coordinates are exact; only the drawing is rounded.",
 r"鈍角三角形では \(O\) と \(H\) は三角形の外にあり、直角三角形では \(H\) は直角の頂点、\(O\) は斜辺の中点です。正三角形ではすべての中心が一致し、オイラー線はありません。内心がオイラー線上にあるのは二等辺三角形のときだけです。九点円は一般に \(I\) を通りません。内接円とは 1 点で接します。図の座標は正確で、丸めているのは描画だけです。",
 'Why is the radius of the nine-point circle exactly half the circumradius?','九点円の半径がちょうど外接円の半径の半分になるのはなぜですか？',
 r"The homothety with center \(H\) and ratio \(\tfrac12\) maps the circumcircle onto the nine-point circle: it sends each vertex \(A\) to the midpoint of \(AH\), and those midpoints lie on the nine-point circle. A homothety of ratio \(\tfrac12\) halves every length, so the radius becomes \(R/2\) and the center \(O\) goes to the midpoint \(N\) of \(OH\).",
 r"\(H\) を中心とする比 \(\tfrac12\) の相似拡大は外接円を九点円へ移します。各頂点 \(A\) を \(AH\) の中点へ送り、その中点は九点円の上にあるからです。比 \(\tfrac12\) の相似拡大はあらゆる長さを半分にするので、半径は \(R/2\) になり、中心 \(O\) は \(OH\) の中点 \(N\) へ移ります。",
 [c('mode','Show','表示',0,2,1,0,[['Euler line','オイラー線'],['Nine-point circle','九点円'],['Feuerbach','フォイエルバッハ']]),p('ax',r'\(A\): \(x\)',r'\(A\)：\(x\)',-4,4,0.1,-3.4),p('ay',r'\(A\): \(y\)',r'\(A\)：\(y\)',-4,4,0.1,-1.8),p('bx',r'\(B\): \(x\)',r'\(B\)：\(x\)',-4,4,0.1,3.4),p('by',r'\(B\): \(y\)',r'\(B\)：\(y\)',-4,4,0.1,-1.8),p('cx',r'\(C\): \(x\)',r'\(C\)：\(x\)',-4,4,0.1,-1.6),p('cy',r'\(C\): \(y\)',r'\(C\)：\(y\)',-4,4,0.1,2.4)]),
L('eg-inversion','2. Inversion in a circle and Steiner chains','2. 円に関する反転とシュタイナーの円鎖',
 r"""Inversion in the circle of center \(O\) and radius \(k\) sends a point \(P\neq O\) to the point \(P'\) on the ray \(OP\) with \(|OP|\,|OP'|=k^2\). Points of the circle stay put, inside and outside trade places, applying it twice gives back \(P\), and \(O\) is exchanged with a single point at infinity added to the plane.

Try: On the left, drag the blue circle and the teal line. Their images are the dashed curves of the same colors, and the angle at the crossing \(X\) is measured again, independently, at its image \(X'\).

Everything follows from one pair of similar triangles: if \(Q'\) is the image of \(Q\), then \(|OP|\,|OP'|=|OQ|\,|OQ'|\) makes the triangles \(OPQ\) and \(OQ'P'\) similar, so \(|P'Q'|=k^2|PQ|/(|OP|\,|OQ|)\) and the angles at \(P\) and \(Q'\) are equal. Take a line not through \(O\), with foot of the perpendicular \(F\): for every \(P\) on it the angle \(OP'F'\) equals the right angle \(OFP\), so \(P'\) lies on the circle with diameter \(OF'\).

Lines not through \(O\) become circles through \(O\) and back; circles not through \(O\) become circles not through \(O\); lines through \(O\) stay where they are. The angle between two curves where they cross is unchanged, though its sense is reversed. This is what makes inversion a tool: a figure of circles tangent at a point becomes, after inverting at that point, a figure of parallel lines.

On the right is Steiner's porism. Between two circles, one inside the other, place a circle touching both, then a second touching both and the first, and so on round the ring. Whether the chain closes up after \(n\) steps does not depend on where it starts. Inversion explains why: an inversion centered at a suitable point inside the small circle makes the two circles concentric, where the chain is a ring of equal circles that obviously turns. Drag the gold handle or roll the chain.""",
 r"""中心 \(O\)、半径 \(k\) の円に関する反転は、点 \(P\neq O\) を半直線 \(OP\) 上の \(|OP|\,|OP'|=k^2\) を満たす点 \(P'\) へ送ります。円周上の点は動かず、内側と外側が入れ替わり、2 回行うと \(P\) に戻ります。\(O\) は、平面に付け加えたただ一つの無限遠点と入れ替わります。

試す：左の図では、青い円とティールの直線をドラッグしてください。それぞれの像は同じ色の破線で、交点 \(X\) での角を、その像 \(X'\) で改めて独立に測っています。

すべては一組の相似な三角形から従います。\(Q'\) を \(Q\) の像とすると、\(|OP|\,|OP'|=|OQ|\,|OQ'|\) から三角形 \(OPQ\) と \(OQ'P'\) は相似になり、\(|P'Q'|=k^2|PQ|/(|OP|\,|OQ|)\) で、\(P\) と \(Q'\) での角が等しくなります。\(O\) を通らない直線をとり、垂線の足を \(F\) とします。直線上のどの \(P\) についても角 \(OP'F'\) は直角 \(OFP\) に等しいので、\(P'\) は \(OF'\) を直径とする円の上にあります。

\(O\) を通らない直線は \(O\) を通る円になり、その逆も成り立ちます。\(O\) を通らない円は \(O\) を通らない円になり、\(O\) を通る直線は動きません。二つの曲線が交わる角は、向きは逆になりますが大きさは変わりません。これが反転を道具にしている性質です。1 点で接する円の図は、その点で反転すると平行線の図になります。

右の図はシュタイナーのポリズムです。一方が他方の内部にある二つの円の間に、両方に接する円を置き、次に両方と最初の円に接する円を置き、と輪に沿って続けます。鎖が \(n\) 段で閉じるかどうかは、どこから始めたかによりません。理由は反転で説明できます。小さい円の内部の適切な点を中心に反転すると、二つの円は同心円になり、そこでは鎖は等しい円の輪で、回せることが明らかだからです。金色のハンドルをドラッグするか、鎖を転がしてください。""",
 [('Inversion','反転',r"\begin{aligned}&P'=O+\frac{k^2}{|P-O|^2}(P-O)\\&|OP|\,|OP'|=k^2\end{aligned}"),
  ('Distance between images','像の間の距離',r"|P'Q'|=\frac{k^2\,|PQ|}{|OP|\,|OQ|}"),
  ('Image of a circle','円の像',r"(h,\rho)\mapsto\Bigl(\frac{k^2h}{h^2-\rho^2},\frac{k^2\rho}{|h^2-\rho^2|}\Bigr)"),
  ('Closed Steiner chain','閉じるシュタイナーの円鎖',r"(R-r)^2-d^2=4Rr\tan^2\frac{\pi}{n}")],
 r"Invert the circle with center \((2,0)\) and radius 1 in the unit circle. Its diameter on the \(x\)-axis runs from 1 to 3, and \(x\mapsto1/x\) sends these to 1 and \(\tfrac13\), so the image is the circle with center \(\tfrac23\) and radius \(\tfrac13\), as the formula gives with \(h=2\), \(\rho=1\), \(k=1\). The image of the center \((2,0)\) is \((\tfrac12,0)\), which is not the new center. Ptolemy: invert four points \(A,B,C,D\) about \(A\); the triangle inequality \(|B'C'|+|C'D'|\ge|B'D'|\) becomes \(|AB|\,|CD|+|BC|\,|AD|\ge|AC|\,|BD|\), with equality exactly when \(B',C',D'\) are collinear in that order, that is, when \(ABCD\) is a cyclic quadrilateral.",
 r"中心 \((2,0)\)、半径 1 の円を単位円に関して反転します。\(x\) 軸上の直径は 1 から 3 までで、\(x\mapsto1/x\) によってそれぞれ 1 と \(\tfrac13\) へ移るので、像は中心 \(\tfrac23\)、半径 \(\tfrac13\) の円です。公式で \(h=2\)、\(\rho=1\)、\(k=1\) としたものと一致します。中心 \((2,0)\) の像は \((\tfrac12,0)\) で、新しい中心ではありません。トレミーの定理：4 点 \(A,B,C,D\) を \(A\) を中心に反転すると、三角不等式 \(|B'C'|+|C'D'|\ge|B'D'|\) は \(|AB|\,|CD|+|BC|\,|AD|\ge|AC|\,|BD|\) になります。等号が成り立つのは \(B',C',D'\) がこの順に一直線上にあるとき、つまり \(ABCD\) が円に内接する四角形のときです。",
 r"The center of the image circle is not the image of the center. Inversion is undefined at \(O\) unless a point at infinity is added, and it is not an isometry: it distorts lengths by the factor \(k^2/(|OP|\,|OQ|)\). It preserves the size of angles but reverses their sense. The chains drawn here wind once around; Steiner's condition with \(\tan^2(m\pi/n)\) gives chains that wind \(m\) times. The two gray circles are rescaled so the outer one has radius 1.",
 r"像の円の中心は、中心の像ではありません。反転は無限遠点を付け加えないかぎり \(O\) で定義されず、等長変換でもありません。長さを \(k^2/(|OP|\,|OQ|)\) 倍にゆがめます。角の大きさは保ちますが、向きは逆にします。ここで描く鎖は 1 周だけ巻きます。シュタイナーの条件で \(\tan^2(m\pi/n)\) を使うと、\(m\) 周巻く鎖が得られます。二つの灰色の円は、外側の円の半径が 1 になるように拡大縮小しています。",
 'Why is a circle that meets the circle of inversion at right angles mapped to itself?','反転の円と直角に交わる円が自分自身へ移るのはなぜですか？',
 r"Let the circle meet the circle of inversion at \(T\). Meeting at right angles means \(OT\) is tangent to it, so the power of \(O\) with respect to it is \(|OT|^2=k^2\). Any line through \(O\) that cuts it at \(P\) and \(Q\) therefore has \(|OP|\,|OQ|=k^2\), with \(P\) and \(Q\) on the same side of \(O\): \(Q\) is the image of \(P\), and the circle is mapped onto itself.",
 r"その円が反転の円と \(T\) で交わるとします。直角に交わるとは \(OT\) がその円に接することなので、その円に関する \(O\) の方べきは \(|OT|^2=k^2\) です。したがって \(O\) を通りその円と \(P\)、\(Q\) で交わる直線では \(|OP|\,|OQ|=k^2\) で、\(P\) と \(Q\) は \(O\) の同じ側にあります。つまり \(Q\) は \(P\) の像で、円は自分自身へ移ります。",
 [p('k',r'Radius of inversion \(k\)',r'反転の半径 \(k\)',0.5,2,0.05,1.6),p('ox',r'Circle center \(x\)',r'円の中心 \(x\)',-3,3,0.05,1.3),p('oy',r'Circle center \(y\)',r'円の中心 \(y\)',-3,3,0.05,0.8),p('rr',r'Circle radius \(\rho\)',r'円の半径 \(\rho\)',0.2,2.5,0.05,1),p('phi',r'Line: normal angle \(\theta\) (degrees)',r'直線：法線の角 \(\theta\)（度）',0,359,1,330),p('d',r'Line: \(x\cos\theta+y\sin\theta=d\)',r'直線：\(x\cos\theta+y\sin\theta=d\)',-3,3,0.05,1.2),p('n',r'Circles in the chain \(n\)',r'鎖の円の数 \(n\)',3,12,1,7),p('e',r'Offset of the inner circle',r'内側の円のずれ',0,0.9,0.01,0.6),p('th',r'Start of the chain (degrees)',r'鎖の始まり（度）',0,359,1,0)]),
L('eg-reflections','3. Composing reflections: the four isometries of the plane','3. 鏡映の合成：平面の四つの等長変換',
 r"""An isometry of the plane is a map that preserves distances. It is determined by where it sends three points not on a line, because a point is fixed by its distances to those three.

Try: Move and turn the mirrors with their handles, change their number, and press Play to watch the flag fold over each mirror in turn.

Reflections generate everything: given an isometry \(f\), a reflection (or nothing) carries \(f(A)\) back to \(A\); a second reflection, in a mirror through \(A\), fixes \(A\) and carries the image of \(B\) back to \(B\); a third, in the line \(AB\), fixes both and carries the image of \(C\) back to \(C\) if needed. So every isometry is a composition of at most three reflections.

The reflection in the line \(x\cos\theta+y\sin\theta=d\), with unit normal \(n\), is \(x\mapsto x-2(x\cdot n-d)\,n\). Composing two reflections preserves orientation. If the mirrors cross at \(P\) and the angle from the first to the second is \(\alpha\), the result is the rotation about \(P\) by \(2\alpha\); if they are parallel at distance \(\delta\), it is the translation by \(2\delta\) at right angles to them. Only the angle or the distance matters, so the pair of mirrors may be turned about \(P\) or slid together without changing the composite, and this freedom is what simplifies three reflections.

Three reflections reverse orientation. By turning or sliding pairs of neighboring mirrors, the three can always be rearranged into one mirror followed by two mirrors at right angles to it, which make a translation along it: the result is a glide reflection, or a plain reflection when the translation is zero. Hence Chasles's classification: every isometry of the plane is a rotation, a translation, a reflection or a glide reflection.

The rows of the table on the right are the two signs of \(\det A\) in \(x\mapsto Ax+b\); the columns say whether there is a fixed point.""",
 r"""平面の等長変換とは、距離を保つ写像です。一直線上にない 3 点の行き先で決まります。点はその 3 点からの距離で決まるからです。

試す：ハンドルで鏡を動かしたり回したり、枚数を変えたりして、再生ボタンで旗が鏡ごとに折り返される様子を見てください。

すべては鏡映から作れます。等長変換 \(f\) が与えられたとき、鏡映を一つ使えば（必要なら）\(f(A)\) を \(A\) に戻せます。次に \(A\) を通る鏡での鏡映で、\(A\) を動かさずに \(B\) の像を \(B\) に戻し、さらに直線 \(AB\) での鏡映で、両方を動かさずに必要なら \(C\) の像を \(C\) に戻します。したがって、どの等長変換も高々 3 個の鏡映の合成です。

単位法線 \(n\) をもつ直線 \(x\cos\theta+y\sin\theta=d\) に関する鏡映は \(x\mapsto x-2(x\cdot n-d)\,n\) です。二つの鏡映の合成は向きを保ちます。鏡が \(P\) で交わり、1 枚目から 2 枚目への角が \(\alpha\) なら、結果は \(P\) のまわりの \(2\alpha\) の回転です。鏡が距離 \(\delta\) で平行なら、鏡に垂直な \(2\delta\) の平行移動です。効くのは角か距離だけなので、二つの鏡を一緒に \(P\) のまわりに回したり、一緒にずらしたりしても合成は変わりません。この自由度が 3 個の鏡映を簡単にします。

3 個の鏡映は向きを反転します。隣り合う鏡の組を回したりずらしたりすると、三つの鏡はいつでも、1 枚の鏡とそれに垂直な 2 枚の鏡に並べ替えられます。後の 2 枚はその鏡に沿った平行移動になるので、結果は映進で、平行移動が 0 なら単なる鏡映です。こうしてシャールの分類が得られます。平面の等長変換は、回転、平行移動、鏡映、映進のどれかです。

右の表の行は \(x\mapsto Ax+b\) の \(\det A\) の二つの符号、列は不動点の有無です。""",
 [('Reflection in a line','直線に関する鏡映',r"\sigma_\ell(x)=x-2(x\cdot n-d)\,n"),
  ('Two reflections','二つの鏡映',r"\begin{aligned}\sigma_{\ell_2}\sigma_{\ell_1}={}&\mathrm{Rot}(P,2\alpha)\\&\text{or}\ \mathrm{Trans}(2\delta\,n)\end{aligned}"),
  ('Isometry in coordinates','座標での等長変換',r"f(x)=Ax+b,\ A^{\mathsf T}A=I"),
  ('Orientation','向き',r"\det A=(-1)^{\#\text{reflections}}")],
 r"Reflect in \(y=0\), then in \(x=1\), then in \(x=3\). The last two are parallel mirrors 2 apart, so together they translate by \((4,0)\), along the first mirror. The composite is \((x,y)\mapsto(x+4,-y)\): a glide reflection with axis \(y=0\) and glide 4. It has no fixed point, and applying it twice gives the translation by \((8,0)\). Reflecting in \(y=x\) and then \(y=-x\) instead gives \((x,y)\mapsto(-x,-y)\), the half turn about the origin, since the mirrors meet there at \(90^\circ\).",
 r"\(y=0\)、続いて \(x=1\)、さらに \(x=3\) で折り返します。後の二つは間隔 2 の平行な鏡なので、合わせて 1 枚目の鏡に沿った \((4,0)\) の平行移動になります。合成は \((x,y)\mapsto(x+4,-y)\) で、軸 \(y=0\)、ずれ 4 の映進です。不動点はなく、2 回行うと \((8,0)\) の平行移動になります。一方、\(y=x\)、続いて \(y=-x\) で折り返すと、鏡は原点で \(90^\circ\) をなして交わるので \((x,y)\mapsto(-x,-y)\)、つまり原点のまわりの半回転になります。",
 r"Order matters: \(\sigma_{\ell_1}\) then \(\sigma_{\ell_2}\) is the rotation by \(2\alpha\), and the reverse order gives \(-2\alpha\). The angle \(\alpha\) between lines is defined modulo \(180^\circ\), so \(2\alpha\) is defined modulo \(360^\circ\). The axis of a glide reflection is usually none of the three mirrors. The flag is drawn small, and the fold in the animation shows the reflection as a half turn of the plane about the mirror, seen from above.",
 r"順序が大切です。\(\sigma_{\ell_1}\)、続いて \(\sigma_{\ell_2}\) は \(2\alpha\) の回転で、逆の順序では \(-2\alpha\) になります。直線のなす角 \(\alpha\) は \(180^\circ\) を法として決まるので、\(2\alpha\) は \(360^\circ\) を法として決まります。映進の軸は、たいていどの鏡とも一致しません。旗は小さく描いています。アニメーションの折り返しは、鏡映を、鏡を軸とする平面の半回転を上から見たものとして表しています。",
 'Why can a composition of two reflections never be a reflection?','二つの鏡映の合成が決して鏡映にならないのはなぜですか？',
 r"Each reflection reverses orientation (its linear part has determinant \(-1\)), so a composition of two preserves it (determinant \(+1\)), while a reflection reverses it. The same parity argument shows that a glide reflection needs an odd number of reflections, and a rotation or a translation an even number.",
 r"鏡映はどれも向きを反転する（線形部分の行列式が \(-1\)）ので、二つの合成は向きを保ちます（行列式 \(+1\)）。一方、鏡映は向きを反転します。同じ偶奇の議論から、映進には奇数個、回転や平行移動には偶数個の鏡映が必要だとわかります。",
 [c('m','Number of mirrors','鏡の数',1,3,1,3,[['One','1 枚'],['Two','2 枚'],['Three','3 枚']]),p('a1',r'\(\ell_1\): normal angle \(\theta_1\) (degrees)',r'\(\ell_1\)：法線の角 \(\theta_1\)（度）',0,359,1,0),p('d1',r'\(\ell_1\): offset \(d_1\)',r'\(\ell_1\)：ずれ \(d_1\)',-3,3,0.05,-2),p('a2',r'\(\ell_2\): normal angle \(\theta_2\) (degrees)',r'\(\ell_2\)：法線の角 \(\theta_2\)（度）',0,359,1,15),p('d2',r'\(\ell_2\): offset \(d_2\)',r'\(\ell_2\)：ずれ \(d_2\)',-3,3,0.05,0.6),p('a3',r'\(\ell_3\): normal angle \(\theta_3\) (degrees)',r'\(\ell_3\)：法線の角 \(\theta_3\)（度）',0,359,1,90),p('d3',r'\(\ell_3\): offset \(d_3\)',r'\(\ell_3\)：ずれ \(d_3\)',-3,3,0.05,-0.2)])])
