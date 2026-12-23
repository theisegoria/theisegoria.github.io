
# Addition by hand: spherical geometry (exec'd by build.py). All three labs are 3D.
add_expansion('spherical-geometry','Spherical geometry: triangles on a sphere','球面幾何：球面上の三角形',r"""On a sphere the straight lines are the great circles, the circles cut out by planes through the center: the equator and the meridians, the route of a long-haul flight, the path of a ray of light seen from the center. Any two great circles meet in a pair of antipodal points, so there are no parallels, and the geometry is the oldest example of a non-Euclidean one, studied for astronomy and navigation since Menelaus and Ptolemy.

A spherical triangle has three great-circle arcs as sides, measured by the angles they subtend at the center, and three angles between them. The first surprise is that its angles add up to more than \(\pi\), and the excess is exactly the area: on a sphere of radius \(R\), \(\alpha+\beta+\gamma-\pi=\text{area}/R^2\). This is Girard's theorem (1629), and its proof needs nothing but lunes: the two great circles through a vertex cut off a pair of opposite lunes of area \(4\alpha R^2\), and the three pairs cover the sphere once, except the triangle and its antipodal copy, which they cover three times.

Small triangles therefore look Euclidean, angles determine the size, and there are no similar triangles of different sizes. The laws of cosines and sines relate sides and angles: \(\cos a=\cos b\cos c+\sin b\sin c\cos\alpha\), which becomes the Euclidean law for small sides. On the Earth these formulas give the distance and the initial course of the great-circle route, which is the shortest path, while the rhumb line, which keeps one compass course, is a straight line on Mercator's conformal map but a longer path that spirals toward the pole.

Summing Girard's formula over the faces of a polyhedron projected onto the sphere gives \(2\pi(V-E+F)=4\pi\), Legendre's proof of Euler's formula and the simplest case of the Gauss-Bonnet theorem: the sphere has constant curvature \(1/R^2\), and the angle excess of a triangle is the curvature it encloses.

The experiments drag a triangle around a sphere and watch the three lunes prove Girard's theorem in an equal-area map, fly great circles and rhumb lines between real cities on a globe beside Mercator's map, and inflate the Platonic solids and a football onto the sphere.""",r"""球面上の直線は大円、つまり中心を通る平面が切り取る円です。赤道や子午線、長距離便の航路、中心から見た光線の通り道がその例です。2 つの大円は必ず対蹠点の対で交わるので平行線はなく、この幾何は非ユークリッド幾何の最も古い例で、メネラオスやプトレマイオスの時代から天文学と航海のために研究されてきました。

球面三角形は 3 本の大円の弧を辺とし、辺の長さは中心で張る角で測り、辺の間に 3 つの角をもちます。最初の驚きは、角の和が \(\pi\) を超え、その超過がちょうど面積に等しいことです。半径 \(R\) の球面では \(\alpha+\beta+\gamma-\pi=\text{面積}/R^2\) です。これがジラールの定理（1629 年）で、証明に必要なのは月形だけです。頂点を通る 2 つの大円は面積 \(4\alpha R^2\) の向かい合った月形の対を切り取り、3 つの対は球面を 1 回ずつ覆いますが、三角形とその対蹠点の複製だけは 3 回覆います。

したがって小さな三角形はユークリッド的に見え、角が大きさを決め、大きさだけが違う相似な三角形はありません。余弦定理と正弦定理が辺と角を結びます。\(\cos a=\cos b\cos c+\sin b\sin c\cos\alpha\) は、辺が小さいときユークリッドの余弦定理になります。地球上ではこれらの式が最短経路である大円航路の距離と出発時の針路を与えます。一方、一定の方位を保つ航程線は、正角なメルカトル図では直線ですが、より長く、極へ向かって渦を巻く経路です。

球面へ射影した多面体の面についてジラールの公式を足し合わせると \(2\pi(V-E+F)=4\pi\) となります。これはルジャンドルによるオイラーの公式の証明で、ガウス・ボネの定理の最も簡単な場合です。球面は一定の曲率 \(1/R^2\) をもち、三角形の角の超過はそれが囲む曲率です。

実験では、三角形を球面上で動かしながら正積図で 3 つの月形がジラールの定理を証明する様子を見て、実在の都市の間の大円航路と航程線を地球儀とメルカトル図で比べ、正多面体とサッカーボールを球面へふくらませます。""",'geometry','Euclidean geometry of triangles; vectors, dot and cross products; radians and trigonometric functions','三角形のユークリッド幾何、ベクトルと内積・外積、弧度法と三角関数','I. Todhunter · Spherical Trigonometry, for the Use of Colleges and Schools (Project Gutenberg)','https://www.gutenberg.org/ebooks/19770',[
L('sph-girard','1. Girard\'s theorem: the angle excess is the area','1. ジラールの定理：角の超過が面積になる',
 r"""A spherical triangle \(ABC\) on the unit sphere has sides \(a,b,c\), the central angles subtended by the arcs \(BC\), \(CA\), \(AB\), and angles \(\alpha,\beta,\gamma\) between the tangent directions of its sides. Extend the two sides through \(A\) to complete great circles. They cut the sphere into four lunes, and a lune of angle \(\alpha\) is the fraction \(\alpha/2\pi\) of the sphere, area \(2\alpha\).

Try: Drag the vertices on the sphere; the map beside it, in Hammer's equal-area projection, shows the whole sphere with the three double lunes in their true proportions.

The lune that contains the triangle, together with its opposite lune, forms a double lune of area \(4\alpha\), and the same holds at \(B\) and \(C\). Now count. A point of the sphere outside the triangle and its antipodal copy lies in exactly one of the three double lunes; a point inside lies in all three. So \(4\alpha+4\beta+4\gamma=4\pi+2\cdot 2\,\text{area}\), which is Girard's theorem: \(\text{area}=\alpha+\beta+\gamma-\pi\), the angle excess.

The excess is independent of where the triangle sits and how it is turned, only of its angles, which is the sense in which the sphere has constant curvature. For an equilateral triangle with side \(s\) the law of cosines gives \(\cos A=\cos s/(1+\cos s)\): at \(s\to0\) the angles tend to \(60^\circ\), at \(s=90^\circ\) they are right angles (the octant, one eighth of the sphere), and as \(s\to120^\circ\) the triangle opens into a hemisphere with three straight angles. The readout also computes the area from the vertices alone, \(\tan\frac E2=\frac{|A\cdot(B\times C)|}{1+A\cdot B+B\cdot C+C\cdot A}\), and checks the spherical law of cosines.""",
 r"""単位球面上の球面三角形 \(ABC\) の辺 \(a,b,c\) は弧 \(BC\)、\(CA\)、\(AB\) が中心で張る角で、角 \(\alpha,\beta,\gamma\) は辺の接線方向の間の角です。\(A\) を通る 2 辺を大円全体まで延ばすと、球面は 4 つの月形に分かれます。角 \(\alpha\) の月形は球面の \(\alpha/2\pi\) で、面積は \(2\alpha\) です。

試す：球面上で頂点をドラッグしてください。隣の地図はハンメルの正積図法で球面全体を描き、3 つの二重月形を本当の比率で示します。

三角形を含む月形とその向かいの月形を合わせると面積 \(4\alpha\) の二重月形になり、\(B\) と \(C\) でも同様です。ここで数えます。三角形とその対蹠点の複製の外にある球面上の点は、3 つの二重月形のちょうど 1 つに含まれ、内側の点は 3 つすべてに含まれます。したがって \(4\alpha+4\beta+4\gamma=4\pi+2\cdot 2\,\text{面積}\) となり、これがジラールの定理 \(\text{面積}=\alpha+\beta+\gamma-\pi\)、つまり角の超過です。

超過は三角形の位置や向きによらず角だけで決まり、これが球面の曲率が一定であるという意味です。辺 \(s\) の正三角形では余弦定理から \(\cos A=\cos s/(1+\cos s)\) となります。\(s\to0\) で角は \(60^\circ\) に近づき、\(s=90^\circ\) で直角になり（八分球面三角形、球面の 8 分の 1）、\(s\to120^\circ\) で三角形は 3 つの平角をもつ半球へと開きます。表示では頂点だけから \(\tan\frac E2=\frac{|A\cdot(B\times C)|}{1+A\cdot B+B\cdot C+C\cdot A}\) で面積を求め、球面の余弦定理も確かめます。""",
 [("Girard's theorem",'ジラールの定理',r"\alpha+\beta+\gamma-\pi=\frac{\text{area}}{R^2}"),
  ('Counting the lunes','月形の数え上げ',r"4\alpha+4\beta+4\gamma=4\pi+4\,\text{area}"),
  ('Law of cosines','余弦定理',r"\cos a=\cos b\cos c+\sin b\sin c\cos\alpha")],
 r"The octant with vertices on the three positive axes has three right angles, so its area is \(\tfrac{3\pi}2-\pi=\tfrac\pi2\), one eighth of \(4\pi\). An equilateral triangle with side \(60^\circ\) has \(\cos A=\tfrac{1/2}{3/2}=\tfrac13\), so \(A=70.53^\circ\) and the area is \(3A-\pi=0.551\).",
 r"3 本の正の座標軸上に頂点をもつ八分球面三角形は 3 つの直角をもつので、面積は \(\tfrac{3\pi}2-\pi=\tfrac\pi2\)、つまり \(4\pi\) の 8 分の 1 です。辺が \(60^\circ\) の正三角形では \(\cos A=\tfrac{1/2}{3/2}=\tfrac13\) なので \(A=70.53^\circ\)、面積は \(3A-\pi=0.551\) です。",
 r"Angles must be in radians in Girard's formula, and the area comes in units of \(R^2\). The sides are taken as the shorter arcs, so every angle is less than \(\pi\) and the triangle lies in a hemisphere; the three great circles also bound seven other triangles, among them the antipodal copy and the complement of area \(4\pi-E\). The colors on the ball are painted from the exact lune test, not from a picture.",
 r"ジラールの公式では角はラジアンで測り、面積は \(R^2\) を単位とします。辺は短い方の弧をとるので、どの角も \(\pi\) より小さく、三角形は半球に収まります。3 本の大円は対蹠点の複製や面積 \(4\pi-E\) の補集合など、ほかに 7 つの三角形も囲みます。球の色は絵ではなく、月形の正確な判定から塗っています。",
 'What fraction of the sphere does a triangle with three right angles cover?','3 つの直角をもつ三角形は球面のどれだけを覆いますか？',
 r"Its excess is \(3\cdot\tfrac\pi2-\pi=\tfrac\pi2\), so on the unit sphere its area is \(\tfrac\pi2\), one eighth of \(4\pi\): the octant cut out by three perpendicular planes.",
 r"超過は \(3\cdot\tfrac\pi2-\pi=\tfrac\pi2\) なので、単位球面上での面積は \(\tfrac\pi2\)、つまり \(4\pi\) の 8 分の 1 です。互いに垂直な 3 つの平面が切り取る八分球面三角形です。",
 [p('s',r'Equilateral side \(s\) (degrees)',r'正三角形の辺 \(s\)（度）',5,119,1,90),c('lune','Double lunes','二重月形',0,3,1,0,[['All three','3 つすべて'],[r'At \(A\)',r'\(A\)'],[r'At \(B\)',r'\(B\)'],[r'At \(C\)',r'\(C\)']])]),
L('sph-routes','2. Great circles and rhumb lines: flying between real cities','2. 大円と航程線：実在の都市の間を飛ぶ',
 r"""The shortest path between two points of a sphere is the shorter arc of the great circle through them, of length \(R\theta\), where the central angle \(\theta\) comes from the haversine formula \(\sin^2\frac\theta2=\sin^2\frac{\Delta\varphi}2+\cos\varphi_1\cos\varphi_2\sin^2\frac{\Delta\lambda}2\), a form of the spherical law of cosines that stays accurate for short distances. Its initial course follows from the spherical triangle formed with the North Pole.

Try: Drag the ends on the globe or on the map.

Along the way the course keeps turning: by Clairaut's relation the product \(\cos\varphi\sin\theta\) of the cosine of latitude and the sine of the course is constant, so a great circle heading away from the equator turns toward east or west until it reaches its highest latitude, where it runs due east or west.

A navigator with only a compass instead steers a rhumb line, or loxodrome, which crosses every meridian at the same angle. Mercator's projection \(x=\lambda\), \(y=\ln\tan(\frac\pi4+\frac\varphi2)\) was built (1569) so that these routes are straight lines: its vertical stretch \(dy/d\varphi=\sec\varphi\) equals the horizontal stretch of the parallels, so the map is conformal.

The price of a fixed course is distance, \(R\,|\Delta\varphi|/|\cos\theta|\) instead of \(R\theta\). From Melbourne to Tokyo, almost due north, the two routes nearly coincide (both about \(8190\) km). From Sydney to Santiago the great circle dips toward Antarctica and saves about \(1400\) km over the rhumb line, which runs almost due east; from London to Tokyo it crosses Siberia and saves more than \(1700\) km.""",
 r"""球面上の 2 点を結ぶ最短経路は、それらを通る大円の短い方の弧で、長さは \(R\theta\) です。中心角 \(\theta\) はハバーサイン公式 \(\sin^2\frac\theta2=\sin^2\frac{\Delta\varphi}2+\cos\varphi_1\cos\varphi_2\sin^2\frac{\Delta\lambda}2\) から求まります。これは短い距離でも精度を保つ形に書いた球面の余弦定理です。出発時の針路は、北極を含む球面三角形から求まります。

試す：端点を地球儀上でも地図上でもドラッグしてください。

途中で針路は回り続けます。クレローの関係により、緯度の余弦と針路の正弦の積 \(\cos\varphi\sin\theta\) は一定なので、赤道から離れていく大円は東か西へ向きを変えていき、最も高い緯度で真東か真西へ進みます。

コンパスしかもたない航海者は、代わりにすべての子午線と同じ角度で交わる航程線（等角航路）をたどります。メルカトル図法 \(x=\lambda\)、\(y=\ln\tan(\frac\pi4+\frac\varphi2)\) は、これらの経路が直線になるように作られました（1569 年）。縦方向の伸び \(dy/d\varphi=\sec\varphi\) が緯線の横方向の伸びに等しいので、この地図は正角です。

針路を一定に保つ代償は距離で、\(R\theta\) の代わりに \(R\,|\Delta\varphi|/|\cos\theta|\) になります。メルボルンから東京へはほぼ真北なので、2 つの経路はほとんど重なります（どちらも約 \(8190\) km）。シドニーからサンティアゴへは、大円が南極の方へふくらみ、ほぼ真東へ進む航程線より約 \(1400\) km 短くなります。ロンドンから東京へは大円がシベリアを横切り、\(1700\) km 以上短くなります。""",
 [('Haversine formula','ハバーサイン公式',r"\begin{aligned}\sin^2\tfrac\theta2={}&\sin^2\tfrac{\Delta\varphi}2\\&{}+\cos\varphi_1\cos\varphi_2\sin^2\tfrac{\Delta\lambda}2\end{aligned}"),
  ("Clairaut's relation",'クレローの関係',r"\cos\varphi\sin\theta=\text{const}"),
  ("Mercator's map",'メルカトル図法',r"y=\ln\tan\!\Big(\frac\pi4+\frac\varphi2\Big)"),
  ('Course of a rhumb line','航程線の針路',r"\tan\theta_{\text{rhumb}}=\frac{\Delta\lambda}{\Delta y}")],
 r"London \((51.51^\circ\mathrm N,0.13^\circ\mathrm W)\) to New York \((40.71^\circ\mathrm N,74.01^\circ\mathrm W)\): \(\Delta\lambda=73.88^\circ\), and the haversine formula gives \(\theta=50.09^\circ\), so the great circle is \(6371\cdot0.8743=5570\) km, leaving on a course of \(288^\circ\) (west-northwest). The rhumb line steers \(258^\circ\) the whole way and is \(5794\) km long, \(4\%\) more.",
 r"ロンドン \((51.51^\circ\mathrm N,0.13^\circ\mathrm W)\) からニューヨーク \((40.71^\circ\mathrm N,74.01^\circ\mathrm W)\) へは \(\Delta\lambda=73.88^\circ\) で、ハバーサイン公式から \(\theta=50.09^\circ\)、大円は \(6371\cdot0.8743=5570\) km で、針路 \(288^\circ\)（西北西）で出発します。航程線はずっと \(258^\circ\) を保ち、長さは \(5794\) km で \(4\%\) 長くなります。",
 r"The Earth here is a sphere of mean radius \(6371\) km; on the real ellipsoid airline distances differ by up to about \(0.5\%\), and real flights also follow winds and air corridors. Courses are measured clockwise from true north. The rhumb line takes the shorter way round in longitude. Mercator's map cannot show the poles, and areas near them are greatly enlarged.",
 r"ここでの地球は平均半径 \(6371\) km の球です。実際の楕円体では航空距離は最大で約 \(0.5\%\) 異なり、実際の航路は風や航空路にも従います。針路は真北から時計回りに測ります。航程線は経度の差が小さい向きにとっています。メルカトル図は極を描けず、極に近い地域の面積は大きく拡大されます。",
 'Why is the rhumb line between two points on the same parallel not the shortest route?','同じ緯線上の 2 点を結ぶ航程線が最短経路でないのはなぜですか？',
 r"The parallel is a small circle, of radius \(R\cos\varphi\) and center off the Earth's center, so it is not a great circle (unless \(\varphi=0\)). The great circle through the two points bulges toward the pole, where the meridians are closer together, and is shorter. For two points of \(45^\circ\)N on opposite meridians the great circle runs over the pole, \(\pi R/2=10{,}007\) km, while the parallel is \(\pi R\cos45^\circ=14{,}153\) km.",
 r"緯線は半径 \(R\cos\varphi\) の小円で、その中心は地球の中心ではないので、（\(\varphi=0\) でない限り）大円ではありません。2 点を通る大円は子午線どうしが近づく極の側へふくらみ、より短くなります。たとえば北緯 \(45^\circ\) で向かい合う子午線上の 2 点では、極を通る大円は \(\pi R/2=10{,}007\) km、緯線に沿うと \(\pi R\cos45^\circ=14{,}153\) km です。",
 [c('route','Route','経路',0,3,1,0,[['Sydney to Santiago','シドニーからサンティアゴ'],['Melbourne to Tokyo','メルボルンから東京'],['London to Tokyo','ロンドンから東京'],['London to New York','ロンドンからニューヨーク']])]),
L('sph-polyhedra','3. Polyhedra on the sphere: Girard, Descartes and Euler','3. 球面上の多面体：ジラール・デカルト・オイラー',
 r"""Put a convex polyhedron inside a sphere with its vertices on the surface and project it from the center. Each edge, a segment, lies in a plane through the center, so it becomes an arc of a great circle, and the faces become spherical polygons that tile the sphere.

Try: Play inflates the solid onto the sphere along \((1-t)\,q+t\,q/|q|\); drag the gold vertex and watch the two ledgers stay at \(4\pi\).

An \(n\)-gon splits into \(n-2\) triangles, so by Girard its area is \(\sum\theta_i-(n-2)\pi\). Add this over all \(F\) faces. The angles, grouped by vertex instead of by face, fill a full turn \(2\pi\) around each of the \(V\) vertices; and \(\sum_f(n_f-2)\pi=2\pi E-2\pi F\) because every edge borders two faces. So the total area is \(2\pi V-2\pi E+2\pi F\), and since the tiles cover the sphere exactly once it equals \(4\pi\): \(V-E+F=2\). This is Legendre's proof (1794) of Euler's formula, and it shows where the 2 comes from: the area of the unit sphere divided by \(2\pi\).

The flat solid carries the same \(4\pi\) differently. At each vertex the face angles fall short of \(2\pi\) by the angle defect, and Descartes' theorem says the defects add up to \(4\pi\) (\(720^\circ\)): a cube has eight defects of \(\tfrac\pi2\), a dodecahedron twenty of \(\tfrac\pi5\). Both are discrete forms of the Gauss-Bonnet theorem: the total curvature of anything shaped like a sphere is \(4\pi\).

The football (truncated icosahedron) shows a consequence: a polyhedron with only pentagons and hexagons, three at each vertex, must have exactly twelve pentagons.""",
 r"""凸多面体を頂点が球面上に来るように球の中に置き、中心から射影します。各辺は線分で中心を通る平面に含まれるので大円の弧になり、面は球面を敷きつめる球面多角形になります。

試す：再生すると \((1-t)\,q+t\,q/|q|\) に沿って立体が球面へふくらみます。金色の頂点をドラッグし、2 つの帳簿が \(4\pi\) のままであることを確かめてください。

\(n\) 角形は \(n-2\) 個の三角形に分けられるので、ジラールの定理より面積は \(\sum\theta_i-(n-2)\pi\) です。これを \(F\) 個の面すべてについて足します。角を面ごとではなく頂点ごとにまとめると、\(V\) 個の頂点のまわりでそれぞれ 1 回転 \(2\pi\) を埋めます。また、各辺は 2 つの面に接するので \(\sum_f(n_f-2)\pi=2\pi E-2\pi F\) です。したがって面積の総和は \(2\pi V-2\pi E+2\pi F\) で、タイルは球面をちょうど 1 回覆うのでこれは \(4\pi\) に等しく、\(V-E+F=2\) となります。これがルジャンドルによるオイラーの公式の証明（1794 年）で、2 がどこから来るのか、つまり単位球面の面積を \(2\pi\) で割ったものであることを示しています。

平らな立体は同じ \(4\pi\) を別の形でもっています。各頂点で面の角の和は \(2\pi\) に角不足の分だけ足りず、デカルトの定理は角不足の総和が \(4\pi\)（\(720^\circ\)）であることを述べます。立方体は \(\tfrac\pi2\) の角不足を 8 つ、正十二面体は \(\tfrac\pi5\) を 20 もちます。どちらもガウス・ボネの定理の離散版で、球と同じ形のものの全曲率は \(4\pi\) です。

サッカーボール（切頂二十面体）はその帰結を示します。五角形と六角形だけからなり、各頂点に 3 つの面が集まる多面体は、ちょうど 12 枚の五角形をもたなければなりません。""",
 [('Area of a face','面の面積',r"\text{area}(f)=\sum_{i}\theta_i-(n_f-2)\pi"),
  ('Total area','面積の総和',r"\begin{aligned}\sum_f \text{area}(f)&=2\pi V-2\pi E+2\pi F\\&=4\pi\end{aligned}"),
  ("Descartes' theorem",'デカルトの定理',r"\sum_v\Big(2\pi-\sum\theta\Big)=4\pi")],
 r"For the dodecahedron (\(V=20\), \(E=30\), \(F=12\)), three spherical pentagons meet at each vertex, so each angle is \(\tfrac{2\pi}3\) and each face has area \(5\cdot\tfrac{2\pi}3-3\pi=\tfrac\pi3=\tfrac{4\pi}{12}\). On the flat solid each vertex has three angles of \(108^\circ\), a defect of \(36^\circ\), and \(20\cdot36^\circ=720^\circ\).",
 r"正十二面体（\(V=20\)、\(E=30\)、\(F=12\)）では各頂点に 3 つの球面五角形が集まるので、各角は \(\tfrac{2\pi}3\)、各面の面積は \(5\cdot\tfrac{2\pi}3-3\pi=\tfrac\pi3=\tfrac{4\pi}{12}\) です。平らな立体では各頂点に \(108^\circ\) の角が 3 つあり、角不足は \(36^\circ\)、\(20\cdot36^\circ=720^\circ\) です。",
 r"Projecting from the center needs a point from which every face is seen from inside, which convexity provides. When the gold vertex moves off the planes of its faces those faces bend; the flat ledger then fans each face from its centroid, and the small defects at the centroids keep the total at exactly \(4\pi\). The football's spherical tiles are not regular, but the count of twelve pentagons depends only on Euler's formula.",
 r"中心から射影するには、すべての面を内側から見られる点が必要で、凸性がそれを保証します。金色の頂点が面の平面から外れるとそれらの面は折れ曲がります。そのとき平らな立体の帳簿では各面を重心から扇形に分け、重心に生じる小さな角不足が総和をちょうど \(4\pi\) に保ちます。サッカーボールの球面タイルは正多角形ではありませんが、五角形が 12 枚という数はオイラーの公式だけで決まります。",
 'What is the angle defect at each vertex of a cube, and what do the eight defects add up to?','立方体の各頂点での角不足はいくらで、8 つの角不足の和はいくらですか？',
 r"Three right angles meet at each vertex, so the defect is \(2\pi-\tfrac{3\pi}2=\tfrac\pi2\), and \(8\cdot\tfrac\pi2=4\pi\), as Descartes' theorem requires.",
 r"各頂点には直角が 3 つ集まるので、角不足は \(2\pi-\tfrac{3\pi}2=\tfrac\pi2\) で、\(8\cdot\tfrac\pi2=4\pi\) となり、デカルトの定理の通りです。",
 [c('poly','Solid','立体',0,5,1,3,[['Tetrahedron','正四面体'],['Cube','立方体'],['Octahedron','正八面体'],['Dodecahedron','正十二面体'],['Icosahedron','正二十面体'],['Football','サッカーボール']]),p('t',r'Inflation \(t\)',r'ふくらみ \(t\)',0,1,0.01,1)])])
