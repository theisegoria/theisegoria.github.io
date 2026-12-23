# Scheduled addition: hyperbolic geometry (exec'd by build.py after batch-six.py).
add_expansion('hyperbolic-geometry','Hyperbolic geometry: where parallels multiply','双曲幾何：平行線が増える世界',r"""Hyperbolic geometry keeps all of Euclid's axioms but one. Through a point off a line there is not one parallel but infinitely many, and from that single change everything else follows: the angles of a triangle add up to less than \(\pi\), the shortfall is exactly its area, similar triangles are congruent, and the circumference of a circle grows exponentially with its radius.

It is the geometry of a surface whose curvature is \(-1\) at every point. No flat map can show it without distortion, so it is studied through several models at once. The Poincaré disk and the upper half-plane show angles truly and draw lines as circular arcs; the Klein disk draws lines straight and distorts angles; the hyperboloid in Minkowski space makes the isometries linear.

The isometries of the half-plane are the Möbius maps of \(PSL(2,\mathbb R)\), and the trace of the matrix tells turns, limit rotations and slides apart. The experiments measure distance in the disk, compare angle sums with areas, tile the plane with heptagons, move a flag by an isometry, cut the glass hyperboloid along a line, and wrap a strip of the half-plane around a horn.""",r"""双曲幾何は、ユークリッドの公理を一つだけ除いてすべて保ちます。直線外の一点を通る平行線は1本ではなく無数にあり、このただ一つの変更からほかのすべてが従います。三角形の角の和は \(\pi\) より小さく、その不足分はちょうど面積に等しく、相似な三角形は合同で、円周は半径とともに指数的に伸びます。

これは、どの点でも曲率が \(-1\) である曲面の幾何です。どんな平らな地図もゆがみなしには描けないので、いくつものモデルを並べて調べます。ポアンカレ円板と上半平面は角度を正しく表し、直線を円弧で描きます。クライン円板は直線をまっすぐに描き、角度をゆがめます。ミンコフスキー空間の双曲面では、等長変換が線形になります。

上半平面の等長変換は \(PSL(2,\mathbb R)\) のメビウス変換で、行列のトレースが回転、極限回転、平行移動を見分けます。実験では、円板で距離を測り、角の和と面積を比べ、七角形で平面を敷き詰め、旗を等長変換で動かし、ガラスの双曲面を直線に沿って切り、半平面の帯をホルンに巻きつけます。""",'geometry','Complex numbers and differential geometry','複素数と微分幾何','Cannon, Floyd, Kenyon, Parry · Hyperbolic Geometry (Flavors of Geometry, MSRI)','https://library.slmath.org/books/Book31/files/cannon.pdf',[
L('poincare-distance','1. Distance, lines, and many parallels','1. 距離と直線、そしてたくさんの平行線',
 r"""The Poincaré disk squeezes the whole hyperbolic plane into the inside of a circle. A step \(dz\) at the point \(z\) has length \(2\lvert dz\rvert/(1-\lvert z\rvert^2)\), so a ruler carried toward the rim looks ever shorter, and the rim itself is infinitely far away.

Try: Drag \(P\) and \(Q\) to move the line, then pull \(R\) away from it and watch the angle \(\Pi\) shrink.

The shortest paths, which are the lines of this geometry, are the arcs of circles that meet the rim at right angles, together with the diameters: bending toward the center, where lengths are cheaper, pays off. Drag \(P\) and \(Q\). The dots are equally spaced in hyperbolic length and crowd toward the edge.

Then drag \(R\) off the line. Two lines through \(R\) meet the line \(PQ\) only at infinity, on the rim; they are the limiting parallels. Every line through \(R\) that leaves between them, on the far side, misses \(PQ\) altogether, so Euclid's parallel postulate fails.

The angle \(\Pi\) between the perpendicular and a limiting parallel depends only on the distance \(d\) from \(R\) to the line, and the graph on the right shows how. Near the line it is almost \(90^\circ\), as in Euclid; far away it tends to \(0\). An angle that fixes a length has no counterpart in flat geometry, where figures can be enlarged at will.""",
 r"""ポアンカレ円板は、双曲平面全体を円の内側に押し込めたものです。点 \(z\) での小さな一歩 \(dz\) の長さは \(2\lvert dz\rvert/(1-\lvert z\rvert^2)\) なので、縁へ運んだ物差しはどんどん短く見え、縁そのものは無限に遠くにあります。

試す：\(P\) と \(Q\) をドラッグして直線を動かし、次に \(R\) を直線から遠ざけて、角 \(\Pi\) が小さくなる様子を見てください。

最短の経路、つまりこの幾何の直線は、縁と直角に交わる円弧と直径です。長さが安くつく中心の側へ曲がるほうが得だからです。\(P\) と \(Q\) をドラッグしてください。点は双曲的な長さで等間隔に並び、縁に向かって詰まっていきます。

次に \(R\) を直線の外へドラッグしてください。\(R\) を通る2本の直線は、直線 \(PQ\) と無限遠、つまり縁の上でだけ出会います。これが極限平行線です。その2本の間を反対側へ出ていく \(R\) を通る直線は、どれも \(PQ\) とまったく交わりません。ユークリッドの平行線公準は成り立たないのです。

垂線と極限平行線のなす角 \(\Pi\) は、\(R\) から直線までの距離 \(d\) だけで決まり、右のグラフがその関係を示します。直線の近くではユークリッドと同じくほぼ \(90^\circ\) で、遠ざかると \(0\) に近づきます。角度が長さを決めるというこの性質は、図形を好きなだけ拡大できる平面の幾何にはありません。""",
 [('Distance','距離',r"d(z,w)=\operatorname{arcosh}\Bigl(1+\frac{2|z-w|^2}{(1-|z|^2)(1-|w|^2)}\Bigr)"),
  ('Angle of parallelism','平行線角',r"\Pi(d)=2\arctan e^{-d}")],
 r"From the center, a point at Euclidean radius \(r\) lies at hyperbolic distance \(\ln\frac{1+r}{1-r}\). At \(r=0.9\) that is \(\ln19\approx2.94\), and at \(r=0.99\) it is \(\ln199\approx5.29\). The angle of parallelism at distance \(d=1\) is \(2\arctan e^{-1}\approx40.4^\circ\).",
 r"中心から見て、ユークリッド半径 \(r\) の点までの双曲距離は \(\ln\frac{1+r}{1-r}\) です。\(r=0.9\) では \(\ln19\approx2.94\)、\(r=0.99\) では \(\ln199\approx5.29\) です。距離 \(d=1\) での平行角は \(2\arctan e^{-1}\approx40.4^\circ\) です。",
 r'The disk shows angles faithfully but not lengths: arcs near the rim look short but are long. Because the model is conformal, the angle \(\Pi\) can be read straight off the picture.',
 r'この円板は角度を正しく表しますが、長さは表しません。縁の近くの弧は短く見えても実際は長いのです。モデルが等角的なので、角 \(\Pi\) は図からそのまま読み取れます。',
 r'What happens to \(\Pi(d)\) when \(R\) is very close to the line?',r'\(R\) が直線にごく近いとき、\(\Pi(d)\) はどうなりますか？',
 r'It tends to \(90^\circ\), and the two limiting parallels merge into the single Euclidean parallel. Small regions of the hyperbolic plane look Euclidean.',
 r'\(90^\circ\) に近づき、2本の極限平行線はユークリッドのただ1本の平行線に重なります。双曲平面の小さな領域はユークリッド的に見えます。',
 [p('px',r'\(P\): horizontal',r'\(P\)：横',-0.9,0.9,0.01,-0.55),p('py',r'\(P\): vertical',r'\(P\)：縦',-0.9,0.9,0.01,-0.3),p('qx',r'\(Q\): horizontal',r'\(Q\)：横',-0.9,0.9,0.01,0.6),p('qy',r'\(Q\): vertical',r'\(Q\)：縦',-0.9,0.9,0.01,-0.25),p('rx',r'\(R\): horizontal',r'\(R\)：横',-0.9,0.9,0.01,0.05),p('ry',r'\(R\): vertical',r'\(R\)：縦',-0.9,0.9,0.01,0.45)]),
L('hyperbolic-triangle','2. Triangles: the angle sum falls short','2. 三角形：角の和が足りない',
 r"""Join three points by geodesics and measure the angles. In the hyperbolic plane they always add up to less than \(\pi\), and the shortfall is exactly the area of the triangle. This is the Gauss–Bonnet theorem for constant curvature \(-1\): walk once around the triangle, and the total turning of your direction differs from a full turn by the curvature enclosed.

Try: Drag the vertices, or press Play to grow the triangle from a point.

The readout computes both sides independently, the defect from the three angles and the area by integrating the metric over the triangle. A tiny triangle is almost Euclidean, because its area is almost zero; the defect appears only as it gets large. Since the defect is less than \(\pi\), no triangle has an area greater than \(\pi\), however long its sides.

The figure on the right shows the same triangle on the hyperboloid \(t^2-x^2-y^2=1\), the hyperbolic counterpart of a sphere. There each side is the cut of the sheet by a plane through the origin, just as great circles are cuts of a sphere, and projecting from the south point \((0,0,-1)\) onto the plane \(t=0\) gives back the disk on the left.""",
 r"""3点を測地線で結び、角を測ります。双曲平面では角の和はいつも \(\pi\) より小さく、その不足分はちょうど三角形の面積に等しくなります。これは曲率が一定値 \(-1\) のときのガウス・ボネの定理です。三角形を一周すると、向きの変化の合計は、囲んだ曲率の分だけ1回転からずれます。

試す：頂点をドラッグするか、再生を押して三角形を点から成長させてください。

読み取り欄は両辺を独立に計算します。欠損は3つの角から、面積は計量を三角形の上で積分して求めています。ごく小さな三角形は面積がほとんど0なのでほぼユークリッド的で、欠損は大きくなって初めて現れます。欠損は \(\pi\) より小さいので、辺がどれだけ長くても、面積が \(\pi\) を超える三角形はありません。

右の図は、同じ三角形を双曲面 \(t^2-x^2-y^2=1\) の上に描いたものです。これは双曲幾何で球面に当たる曲面です。大円が球面の切り口であるのと同じように、各辺は原点を通る平面による曲面の切り口で、南の点 \((0,0,-1)\) から平面 \(t=0\) へ射影すると左の円板に戻ります。""",
 [('Angle sum','角の和',r"\alpha+\beta+\gamma=\pi-\operatorname{Area}(\triangle)"),
  ('Area element','面積要素',r"dA=\frac{4\,dx\,dy}{(1-x^2-y^2)^2}")],
 r"A triangle whose three vertices sit on the rim (an ideal triangle) has three zero angles, so its area is exactly \(\pi\), the largest any hyperbolic triangle can have. A triangle with angles \(\tfrac\pi2,\tfrac\pi3,\tfrac\pi7\) has area \(\pi\bigl(1-\tfrac12-\tfrac13-\tfrac17\bigr)=\tfrac\pi{42}\approx0.075\).",
 r"3つの頂点がすべて縁にある三角形（理想三角形）は3つの角がすべて0なので、面積はちょうど \(\pi\) です。これはどの双曲三角形の面積よりも大きな値です。角が \(\tfrac\pi2,\tfrac\pi3,\tfrac\pi7\) の三角形の面積は \(\pi\bigl(1-\tfrac12-\tfrac13-\tfrac17\bigr)=\tfrac\pi{42}\approx0.075\) です。",
 r'Area means hyperbolic area, not the Euclidean area of the shaded region on the screen. With curvature \(-K\) the rule becomes \(\alpha+\beta+\gamma=\pi-K\cdot\operatorname{Area}\).',
 r'ここでの面積は双曲的な面積で、画面上の塗られた部分のユークリッド面積ではありません。曲率が \(-K\) なら、規則は \(\alpha+\beta+\gamma=\pi-K\cdot\operatorname{Area}\) になります。',
 'Can two hyperbolic triangles have the same angles but different sizes?','角が同じで大きさの違う双曲三角形はありますか？',
 r'No. The angles fix the area, and in fact fix the triangle up to an isometry: there are no similar triangles of different sizes.',
 r'ありません。角が面積を決め、さらに三角形を等長変換を除いて決めてしまいます。大きさだけが違う相似な三角形は存在しません。',
 [p('ax',r'\(A\): horizontal',r'\(A\)：横',-0.9,0.9,0.01,-0.62),p('ay',r'\(A\): vertical',r'\(A\)：縦',-0.9,0.9,0.01,-0.4),p('bx',r'\(B\): horizontal',r'\(B\)：横',-0.9,0.9,0.01,0.7),p('by',r'\(B\): vertical',r'\(B\)：縦',-0.9,0.9,0.01,-0.3),p('cx',r'\(C\): horizontal',r'\(C\)：横',-0.9,0.9,0.01,0.0),p('cy',r'\(C\): vertical',r'\(C\)：縦',-0.9,0.9,0.01,0.72)]),
L('hyperbolic-tiling','3. Regular tilings','3. 正則タイリング',
 r"""The tiling \(\{p,q\}\) is made of regular \(p\)-gons with \(q\) of them meeting at every corner, so each corner angle must be \(2\pi/q\). In the flat plane the angles of a regular \(p\)-gon are fixed at \((p-2)\pi/p\), and only \(\{3,6\}\), \(\{4,4\}\) and \(\{6,3\}\) fit.

Try: Drag the gold center: an isometry of the disk slides the whole pattern, and tiles that were tiny near the rim grow to full size in the middle. They were never small, only far away.

In the hyperbolic plane a regular polygon can be drawn at any size, and its corners shrink as it grows, from the Euclidean angle down to \(0\). So whenever the Euclidean corners are too wide, which happens exactly when \(\tfrac1p+\tfrac1q<\tfrac12\), one size makes them fit perfectly, and the tiles fill the plane without gaps.

The picture is computed by folding: every point is reflected again and again in the sides of one triangle with angles \(\pi/p\), \(\pi/2\) and \(\pi/q\) until it lands inside, and the number of reflections, even or odd, picks its tone. Reflections in the three sides generate the symmetry group of the tiling.""",
 r"""タイリング \(\{p,q\}\) は正 \(p\) 角形を使い、どの頂点にも \(q\) 枚が集まるので、頂点の角は \(2\pi/q\) でなければなりません。平面では正 \(p\) 角形の角は \((p-2)\pi/p\) に決まっているので、合うのは \(\{3,6\}\)、\(\{4,4\}\)、\(\{6,3\}\) だけです。

試す：金色の中心をドラッグすると、円板の等長変換で模様全体が動き、縁の近くで小さかったタイルが中央では本来の大きさになります。小さかったのではなく、遠くにあっただけなのです。

双曲平面では正多角形をどんな大きさにも描くことができ、大きくするほど角はユークリッドの値から \(0\) へ向かって小さくなります。そのため、ユークリッドの角では広すぎるとき、つまりちょうど \(\tfrac1p+\tfrac1q<\tfrac12\) のとき、ぴったり合う大きさが一つあり、タイルはすき間なく平面を埋めます。

図は折り返しで計算しています。どの点も、角が \(\pi/p\)、\(\pi/2\)、\(\pi/q\) の一つの三角形の辺で、内側に入るまで何度も鏡映し、その回数の偶奇で濃淡を決めます。3つの辺での鏡映が、タイリングの対称性の群を生成します。""",
 [('Condition for a tiling','タイリングの条件',r"\frac1p+\frac1q<\frac12"),
  ('Area of one tile','タイル1枚の面積',r"\operatorname{Area}(p\text{-gon})=(p-2)\pi-\frac{2\pi p}{q}"),
  ('Isometry of the disk','円板の等長変換',r"z\mapsto\frac{z+a}{1+\bar a z}")],
 r"For \(\{7,3\}\), heptagons with \(120^\circ\) corners meet three at each vertex. Each has area \(5\pi-\tfrac{14\pi}{3}=\tfrac{\pi}{3}\), and since \(\tfrac17+\tfrac13=\tfrac{10}{21}<\tfrac12\), the condition holds with little to spare.",
 r"\(\{7,3\}\) では、角が \(120^\circ\) の七角形が各頂点に3枚集まります。1枚の面積は \(5\pi-\tfrac{14\pi}{3}=\tfrac{\pi}{3}\) です。\(\tfrac17+\tfrac13=\tfrac{10}{21}<\tfrac12\) なので、条件はわずかな差で満たされています。",
 r'The two tones mark mirror-image triangles, not separate tiles: each tile is made of \(2p\) of them. Near the rim the tiles blur together because they are smaller than a pixel in this picture, not because they change.',
 r'二つの濃淡は鏡像の三角形を示すもので、別々のタイルではありません。1枚のタイルは \(2p\) 個の三角形からできています。縁の近くでタイルがぼやけるのは、この図で一画素より小さくなるからで、タイル自体が変わるからではありません。',
 r'Why can’t \(\{7,3\}\) tile the flat plane?',r'\(\{7,3\}\) が平面を敷き詰められないのはなぜですか？',
 r'A flat regular heptagon has corners of \(900^\circ/7\approx128.6^\circ\), and three of them add up to more than \(360^\circ\). Only negative curvature lets a polygon’s corners shrink to \(120^\circ\).',
 r'平面の正七角形の角は \(900^\circ/7\approx128.6^\circ\) で、3つ合わせると \(360^\circ\) を超えます。多角形の角を \(120^\circ\) まで小さくできるのは負の曲率だけです。',
 [p('p',r'Polygon sides \(p\)',r'多角形の辺の数 \(p\)',3,10,1,7),p('q',r'Tiles at each corner \(q\)',r'各頂点のタイル数 \(q\)',3,10,1,3),p('ax','Center: horizontal','中心：横',-0.9,0.9,0.01,0),p('ay','Center: vertical','中心：縦',-0.9,0.9,0.01,0)]),
L('hyp-half-plane','4. The upper half-plane and its isometries','4. 上半平面とその等長変換',
 r"""In the upper half-plane model the points are \(z=x+iy\) with \(y>0\), and a small step \(dz\) has length \(\lvert dz\rvert/y\): the closer to the axis \(y=0\), the longer the same step on the screen. Lines are the half-circles centered on the axis and the vertical rays.

Try: Choose a type, change the amount \(t\), and drag the flag or the fixed point.

A real matrix with determinant \(1\) acts by \(z\mapsto\frac{az+b}{cz+d}\), and this map preserves every distance and every angle. The matrices \(M\) and \(-M\) give the same map, so the group of motions is \(PSL(2,\mathbb R)\).

The trace sorts them. If \(\lvert\operatorname{tr}M\rvert<2\) the map is elliptic: it fixes one point and turns the plane around it. If \(\lvert\operatorname{tr}M\rvert>2\) it is hyperbolic: it fixes no point inside, but slides everything along one line, its axis, by a fixed distance. In between, at exactly \(2\), it is parabolic: its one fixed point has moved out to the boundary, and points travel along horocycles, circles that touch the boundary there.

The figure flies a flag through the powers of \(M\). All the flags are congruent, and the disk on the right shows the same flags through a Möbius map that carries \(i\) to the center.""",
 r"""上半平面モデルでは、点は \(y>0\) の \(z=x+iy\) で、小さな一歩 \(dz\) の長さは \(\lvert dz\rvert/y\) です。軸 \(y=0\) に近いほど、画面上の同じ一歩が長くなります。直線は、軸の上に中心をもつ半円と、垂直な半直線です。

試す：型を選び、量 \(t\) を変え、旗や不動点をドラッグしてください。

行列式 \(1\) の実行列は \(z\mapsto\frac{az+b}{cz+d}\) と作用し、この写像はどの距離もどの角度も保ちます。\(M\) と \(-M\) は同じ写像を与えるので、運動の群は \(PSL(2,\mathbb R)\) です。

トレースがそれらを分類します。\(\lvert\operatorname{tr}M\rvert<2\) なら楕円型で、一点を固定し、そのまわりに平面を回します。\(\lvert\operatorname{tr}M\rvert>2\) なら双曲型で、内部に不動点はなく、軸と呼ばれる1本の直線に沿ってすべてを一定の距離だけ動かします。その境目、ちょうど \(2\) のときは放物型で、ただ一つの不動点は境界まで出ていき、点はそこで境界に接する円、ホロサイクルに沿って進みます。

図では旗を \(M\) のべきで飛ばしています。旗はすべて合同で、右の円板は、\(i\) を中心に移すメビウス変換で同じ旗を写したものです。""",
 [('Isometry','等長変換',r"z\mapsto\frac{az+b}{cz+d},\quad ad-bc=1"),
  ('Distance','距離',r"\cosh d(z,w)=1+\frac{\lvert z-w\rvert^2}{2\operatorname{Im}z\operatorname{Im}w}")],
 r"The matrix \(\begin{pmatrix}2&0\\0&\frac12\end{pmatrix}\) acts by \(z\mapsto4z\). Its trace is \(2.5>2\), so it is hyperbolic, with the imaginary axis as its axis, and it moves \(i\) to \(4i\), a distance \(\ln4\approx1.39\). The shift \(z\mapsto z+1\) has trace \(2\): it moves \(i\) by \(\operatorname{arcosh}1.5\approx0.96\) but \(10i\) by only about \(0.10\).",
 r"行列 \(\begin{pmatrix}2&0\\0&\frac12\end{pmatrix}\) は \(z\mapsto4z\) と作用します。トレースは \(2.5>2\) なので双曲型で、軸は虚軸です。\(i\) は \(4i\) に移り、その距離は \(\ln4\approx1.39\) です。平行移動 \(z\mapsto z+1\) のトレースは \(2\) で、\(i\) は \(\operatorname{arcosh}1.5\approx0.96\) 動きますが、\(10i\) はおよそ \(0.10\) しか動きません。",
 r'These are the motions that keep orientation. Reflections such as \(z\mapsto-\bar z\) preserve distance too, but they turn the flag into its mirror image and are not in \(PSL(2,\mathbb R)\).',
 r'ここで扱うのは向きを保つ運動です。\(z\mapsto-\bar z\) のような鏡映も距離を保ちますが、旗を鏡像に変えるので \(PSL(2,\mathbb R)\) には含まれません。',
 r'Which type is \(z\mapsto-1/z\), and what does it do?',r'\(z\mapsto-1/z\) はどの型で、どんな運動ですか？',
 r'Its matrix \(\begin{pmatrix}0&-1\\1&0\end{pmatrix}\) has trace \(0\), so it is elliptic: a half turn about \(i\). Doing it twice gives \(-I\), which is the identity map.',
 r'行列 \(\begin{pmatrix}0&-1\\1&0\end{pmatrix}\) のトレースは \(0\) なので楕円型で、\(i\) のまわりの半回転です。2回行うと \(-I\)、つまり恒等変換になります。',
 [c('kind','Type of motion','運動の型',0,2,1,2,[['elliptic','楕円型'],['parabolic','放物型'],['hyperbolic','双曲型']]),p('t',r'Amount \(t\)',r'量 \(t\)',-3,3,0.05,0.9),p('m',r'Position \(m\) on the axis',r'軸上の位置 \(m\)',-3,3,0.05,0),p('r',r'Size \(r\)',r'大きさ \(r\)',0.3,3,0.05,1.5)]),
L('hyp-hyperboloid','5. One line in three models: the hyperboloid','5. 3つのモデルで見る1本の直線：双曲面',
 r"""A sphere is the set of points at a fixed distance from the origin. Change one sign in the distance, to \(x^2+y^2-t^2\), and the points where it equals \(-1\) with \(t>0\) form one sheet of a hyperboloid.

Try: Drag the gold bead \(X\) along the line, or drag the line itself in the flat picture.

Measured with the same form, that sheet has curvature \(-1\) everywhere: it is the hyperbolic plane, and its isometries are linear, the Lorentz transformations of special relativity. Its lines are the cuts by planes through the origin \(O\).

The two disk models are two photographs of the sheet. A camera at \(O\) projects it onto the plate \(t=1\), and since a plane through \(O\) meets that plate in a straight segment, lines come out straight: this is the Klein disk. A camera at \(S=(0,0,-1)\) projects it onto the plate \(t=0\), and lines come out as arcs perpendicular to the rim: this is the Poincaré disk.

A point at distance \(\rho\) from the bottom of the sheet lands at radius \(\tanh\rho\) in the Klein disk and \(\tanh\tfrac\rho2\) in the Poincaré disk. Both photographs show the same two ends on the rim, but the arc lies closer to the center than the chord.""",
 r"""球面は、原点から一定の距離にある点の集まりです。距離の符号を一つ変えて \(x^2+y^2-t^2\) とし、それが \(-1\) に等しく \(t>0\) である点を集めると、双曲面の一枚ができます。

試す：金色の玉 \(X\) を直線に沿ってドラッグするか、平らな図で直線そのものをドラッグしてください。

同じ形式で長さを測ると、この面の曲率はどこでも \(-1\) です。つまりこれが双曲平面であり、その等長変換は線形で、特殊相対性理論のローレンツ変換にほかなりません。直線は、原点 \(O\) を通る平面による切り口です。

2つの円板モデルは、この面を写した2枚の写真です。\(O\) に置いたカメラは面を板 \(t=1\) に射影します。\(O\) を通る平面はその板とまっすぐな線分で交わるので、直線はまっすぐに写ります。これがクライン円板です。\(S=(0,0,-1)\) に置いたカメラは面を板 \(t=0\) に射影し、直線は縁に直交する円弧に写ります。これがポアンカレ円板です。

面の最下点から距離 \(\rho\) の点は、クライン円板では半径 \(\tanh\rho\)、ポアンカレ円板では半径 \(\tanh\tfrac\rho2\) の位置に写ります。2枚の写真で縁の上の両端は同じですが、円弧は弦より中心に近いところを通ります。""",
 [('Hyperboloid','双曲面',r"x^2+y^2-t^2=-1"),
  ('Distance','距離',r"\cosh d(X,Y)=t_Xt_Y-x_Xx_Y-y_Xy_Y")],
 r"At distance \(\rho=1\) the point is \(X=(\sinh1,0,\cosh1)\approx(1.175,0,1.543)\). The ray from \(O\) meets \(t=1\) at radius \(1.175/1.543\approx0.762=\tanh1\), and the ray from \(S\) meets \(t=0\) at \(1.175/2.543\approx0.462=\tanh\tfrac12\). The point in the Klein disk is always farther out, by the rule \(k=2p/(1+p^2)\).",
 r"距離 \(\rho=1\) の点は \(X=(\sinh1,0,\cosh1)\approx(1.175,0,1.543)\) です。\(O\) からの光線は \(t=1\) と半径 \(1.175/1.543\approx0.762=\tanh1\) で、\(S\) からの光線は \(t=0\) と半径 \(1.175/2.543\approx0.462=\tanh\tfrac12\) で交わります。クライン円板の点はいつもより外側にあり、その関係は \(k=2p/(1+p^2)\) です。",
 r'The sheet looks like a bowl that gets flatter and flatter, but that is its Euclidean shape. With lengths measured by \(x^2+y^2-t^2\) it is equally curved at every point, and the lowest point is not special: a Lorentz transformation can carry it anywhere.',
 r'この面は外へ行くほど平らになる鉢のように見えますが、それはユークリッド的に見た形です。\(x^2+y^2-t^2\) で長さを測ると、どの点でも同じように曲がっています。最下点も特別ではなく、ローレンツ変換でどこへでも移せます。',
 'Why are lines straight in the Klein disk?','クライン円板で直線がまっすぐなのはなぜですか？',
 r'A hyperbolic line is the cut of the sheet by a plane through \(O\). Projecting from \(O\) keeps every point inside that plane, and the plane meets the plate \(t=1\) in a straight line.',
 r'双曲的な直線は、\(O\) を通る平面による曲面の切り口です。\(O\) からの射影では点はその平面の中にとどまり、平面は板 \(t=1\) と直線で交わるからです。',
 [p('phi','Direction of the line (degrees)','直線の向き（度）',0,360,1,104),p('delta',r'Distance from the lowest point \(\delta\)',r'最下点からの距離 \(\delta\)',0,1.2,0.02,0.6),p('s',r'Position along the line \(s\)',r'直線上の位置 \(s\)',-1.1,1.1,0.02,1)]),
L('hyp-horocycle','6. Horocycles, area, and the pseudosphere','6. ホロサイクルと面積、そして擬球面',
 r"""In the half-plane an area element is \(dx\,dy/y^2\). Take a strip of width \(w\) and everything in it above the height \(y=h\). It reaches up forever, yet its area is \(\int_h^\infty w\,dy/y^2=w/h\), a finite number, and exactly the hyperbolic length of its lower edge.

Try: Drag the purple ring and compare its length with the area of the gold part beyond it.

That edge, a piece of the horizontal line \(y=h\), is not a geodesic. It is a horocycle, the limit of a circle whose center has gone to infinity, and climbing by a distance \(d=\ln(h'/h)\) shrinks it by the factor \(e^{-d}\).

Now cut out the strip of width \(2\pi\) and glue its two vertical sides. The part with \(y\ge1\) fits in ordinary space without any stretching, as the pseudosphere: a horn of curvature \(-1\) at every point, whose circle at height \(y\) has radius \(1/y\).

The orange curve is a geodesic, a half-circle in the strip. It enters at the rim, climbs, touches one horocycle at its highest point and comes back down. The higher it reaches, the more often it winds around the horn. Press Play to send a point along it at constant speed.""",
 r"""上半平面での面積要素は \(dx\,dy/y^2\) です。幅 \(w\) の帯をとり、その中で高さ \(y=h\) より上の部分を考えます。どこまでも上へ続きますが、面積は \(\int_h^\infty w\,dy/y^2=w/h\) と有限で、しかも下の辺の双曲的な長さにちょうど等しくなります。

試す：紫の輪をドラッグし、その長さと、その先にある金色の部分の面積を比べてください。

この辺、つまり水平線 \(y=h\) の一部は測地線ではありません。中心が無限遠へ行った円の極限であるホロサイクルで、距離 \(d=\ln(h'/h)\) だけ登ると長さは \(e^{-d}\) 倍に縮みます。

次に、幅 \(2\pi\) の帯を切り取り、左右の垂直な辺を貼り合わせます。\(y\ge1\) の部分は、伸び縮みなしに普通の空間に収まり、擬球面になります。どの点でも曲率が \(-1\) のホルンで、高さ \(y\) の円の半径は \(1/y\) です。

橙の曲線は測地線で、帯の中では半円です。縁から入って登り、最も高い点で一つのホロサイクルに接し、また下りてきます。高く登るものほど、ホルンに多く巻きつきます。再生を押すと、点が一定の速さで測地線をたどります。""",
 [('Area above a horocycle','ホロサイクルより上の面積',r"\begin{aligned}\operatorname{Area}&=\int_h^\infty\!\frac{2\pi\,dy}{y^2}=\frac{2\pi}{h}\\&=\operatorname{Length}\{y=h\}\end{aligned}"),
  ('Curvature','曲率',r"K=-1")],
 r"At \(h=2\) the ring has length \(2\pi/2\approx3.14\), and the horn beyond it has area \(3.14\) too. The ring is \(\ln2\approx0.69\) from the rim, and \(e^{-0.69}=\tfrac12\), which is why it is half as long as the rim. A geodesic that climbs to \(y=2\) spans the width \(2\sqrt{2^2-1}\approx3.46\) of the strip, about \(0.55\) of a turn.",
 r"\(h=2\) では輪の長さは \(2\pi/2\approx3.14\) で、その先のホルンの面積も \(3.14\) です。輪は縁から \(\ln2\approx0.69\) の距離にあり、\(e^{-0.69}=\tfrac12\) なので長さは縁の半分です。\(y=2\) まで登る測地線は帯の幅 \(2\sqrt{2^2-1}\approx3.46\)、つまりおよそ \(0.55\) 周にわたります。",
 r'The horn is only a part of the hyperbolic plane, rolled up, and it has an edge that cannot be smoothed away. Hilbert proved that no smooth surface in ordinary space shows the whole hyperbolic plane without stretching. The model is cut off at \(y=14\); the real horn goes on forever.',
 r'このホルンは双曲平面の一部を巻いたものにすぎず、なめらかに続けられない縁があります。普通の空間の中のなめらかな曲面で、双曲平面の全体を伸び縮みなしに表すものは存在しないことを、ヒルベルトが証明しました。模型は \(y=14\) で切ってありますが、本当のホルンは限りなく続きます。',
 'How can a surface that never ends have a finite area?','終わりのない曲面の面積が有限なのはなぜですか？',
 r'Each step of length \(1\) up the horn multiplies the circumference by \(e^{-1}\), so the bands shrink like a geometric series and their areas add up to a finite sum, \(2\pi\) from the rim on.',
 r'ホルンを長さ \(1\) だけ登るごとに周の長さは \(e^{-1}\) 倍になります。帯の面積は等比数列のように小さくなるので、合計は有限で、縁から先は \(2\pi\) です。',
 [p('h',r'Horocycle height \(h\)',r'ホロサイクルの高さ \(h\)',1,5,0.02,1.8),p('top',r'Top of the geodesic \(R\)',r'測地線の頂点 \(R\)',1.05,5,0.05,3.5)])])
