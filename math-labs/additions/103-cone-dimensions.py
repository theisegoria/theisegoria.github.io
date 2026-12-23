# Addition by hand: cone dimensions (exec'd by build.py). All three labs are 3D.
add_expansion('cone-dimensions','Cone dimensions: height, slant, surface and volume','円錐の寸法：高さ・母線・表面積・体積',r"""A right circular cone is fixed by two lengths, the radius \(r\) of its base and its perpendicular height \(h\). Everything else follows. The slant height \(l\), measured along the side from the rim to the apex, is the hypotenuse of a right triangle hidden inside the cone, so \(l=\sqrt{r^2+h^2}\) and it is always longer than \(h\).

Cut the curved surface along one slant line and it lies flat without stretching, as a sector of a circle of radius \(l\) whose arc is the circumference of the base: that is why the curved area is \(\pi r l\), and why the sector has angle \(360^\circ\cdot r/l\).

The volume is one third of the cylinder that just contains the cone, \(\tfrac13\pi r^2 h\), and the one third is not a coincidence of circles: it comes from slices whose area shrinks as the square of the distance from the apex, the same for a pyramid on any base.

These experiments let you take a cone apart with your hands. You reshape a cone and watch it unroll into its net, pour three cones of water into a cylinder, saw a cone into discs and into a frustum, and stretch a cord over a cone to find the shortest way round it, which the net turns into a straight line.""",r"""直円錐は、底面の半径 \(r\) と垂直な高さ \(h\) という二つの長さで決まります。残りはすべてそこから出てきます。母線の長さ \(l\) は、底面の縁から頂点まで側面に沿って測った長さで、円錐の中に隠れている直角三角形の斜辺です。したがって \(l=\sqrt{r^2+h^2}\) で、いつも \(h\) より長くなります。

側面を一本の母線に沿って切ると、伸び縮みなしに平らに広がり、半径 \(l\) の円の扇形になります。その弧は底面の円周です。側面積が \(\pi r l\) になるのも、扇形の中心角が \(360^\circ\cdot r/l\) になるのもこのためです。

体積は、円錐がちょうど収まる円柱の三分の一、\(\tfrac13\pi r^2 h\) です。この三分の一は円に特有の偶然ではありません。切り口の面積が頂点からの距離の二乗に比例して小さくなることから出てくるもので、どんな底面の角錐でも同じです。

ここでは、円錐を自分の手で分解できます。円錐の形を変えて展開図に開き、円錐三杯の水を円柱に注ぎ、円錐を円板や円錐台に切り分け、円錐にひもを張って最短の道を探します。最短の道は、展開図の上ではまっすぐな線になります。""",'geometry','Pythagoras, the area and circumference of a circle, similar triangles; integration for the derivations','三平方の定理、円の面積と円周、相似な三角形。導出には積分を使います','OpenStax · Calculus Volume 1, section 6.2, Determining Volumes by Slicing','https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing',[
L('cone-net','1. The cone and its net','1. 円錐とその展開図',
 r"""Inside the cone stands a right triangle: one leg is the radius, the other is the height along the axis, and the hypotenuse runs up the side. That hypotenuse is the slant height \(l\), and Pythagoras gives \(l=\sqrt{r^2+h^2}\).

Try: Drag the apex to change the height \(h\) and the rim point to change the radius \(r\).

Now unroll. The cone tips over onto one of its slant lines and opens until it lies flat. At every moment the sheet is a piece of some cone with the same slant lines, so no length drawn on it ever changes: this is what it means to say that a cone can be developed onto a plane.

Flat, the sheet is a sector of a circle of radius \(l\). Its arc was the rim, so it is as long as the circumference of the base, \(2\pi r\), while the whole circle of radius \(l\) has circumference \(2\pi l\). The sector is therefore the fraction \(r/l\) of that circle: its angle is \(\theta=360^\circ\cdot r/l\) and its area is \(\tfrac{r}{l}\cdot\pi l^2=\pi r l\). With calculus the same area comes from adding thin bands: the band at distance \(s\) from the apex is a circle of radius \(rs/l\) and width \(ds\), and \(\int_0^l 2\pi\,\tfrac{rs}{l}\,ds=\pi r l\).

The small graph asks the opposite question. Start from a paper disc of radius \(l\), cut out a sector of angle \(\theta\) and roll it up: which angle holds the most? Every cone you can make with the controls sits somewhere on that one curve.""",
 r"""円錐の中には直角三角形が立っています。一辺は半径、もう一辺は軸に沿った高さで、斜辺は側面を上っていきます。この斜辺が母線の長さ \(l\) で、三平方の定理から \(l=\sqrt{r^2+h^2}\) です。

試す：頂点をドラッグすると高さ \(h\) が、底面の縁の点をドラッグすると半径 \(r\) が変わります。

次に開いてみましょう。円錐は一本の母線の上に倒れ、平らになるまで開きます。どの瞬間にも、シートは同じ母線をもつ別の円錐の一部になっているので、その上に描いた長さは一つも変わりません。円錐が平面に展開できるというのは、このことです。

平らになったシートは、半径 \(l\) の円の扇形です。弧はもとの縁なので、長さは底面の円周 \(2\pi r\) です。一方、半径 \(l\) の円全体の円周は \(2\pi l\) です。したがって扇形はその円の \(r/l\) にあたり、中心角は \(\theta=360^\circ\cdot r/l\)、面積は \(\tfrac{r}{l}\cdot\pi l^2=\pi r l\) です。積分を使うと、同じ面積が細い帯の和として得られます。頂点から距離 \(s\) にある帯は、半径 \(rs/l\)、幅 \(ds\) の円で、\(\int_0^l 2\pi\,\tfrac{rs}{l}\,ds=\pi r l\) となります。

小さいグラフは逆の問いです。半径 \(l\) の紙の円板から中心角 \(\theta\) の扇形を切り取って丸めるとき、いちばん多く入るのはどの角でしょうか。スライダーで作れる円錐は、どれもこの一本の曲線の上にあります。""",
 [('Slant height','母線の長さ',r"l=\sqrt{r^2+h^2}"),
  ('Angle of the sector','扇形の中心角',r"\theta=\frac{2\pi r}{l}"),
  ('Curved area','側面積',r"\begin{aligned}A_{\text{curved}}&=\frac{\theta}{2}\,l^2\\&=\int_0^l 2\pi\,\frac{rs}{l}\,ds=\pi r l\end{aligned}"),
  ('Total area','表面積',r"A_{\text{total}}=\pi r^2+\pi r l"),
  ('Volume','体積',r"V=\tfrac13\pi r^2 h")],
 r'Take \(r=3\) and \(h=4\). Then \(l=\sqrt{9+16}=5\). The net is a sector of radius \(5\) and angle \(360^\circ\cdot\tfrac35=216^\circ\). Its area is \(\pi\cdot3\cdot5=15\pi\approx47.12\); the base adds \(9\pi\), for a total of \(24\pi\approx75.40\); and the volume is \(\tfrac13\pi\cdot9\cdot4=12\pi\approx37.70\). For the paper disc: a sector of angle \(\theta\) from a disc of radius \(l\) rolls into a cone with \(r=l\theta/2\pi\) and \(h=\sqrt{l^2-r^2}\). Writing \(x=r/l\), the volume is \(\tfrac13\pi l^3x^2\sqrt{1-x^2}\), and setting the derivative to zero gives \(x^2=\tfrac23\). So the best sector has \(\theta=360^\circ\sqrt{2/3}\approx293.9^\circ\), the cone has \(h=l/\sqrt3\), and it holds \(\tfrac{2\pi}{9\sqrt3}\,l^3\approx0.403\,l^3\).',
 r'\(r=3\)、\(h=4\) とします。\(l=\sqrt{9+16}=5\) です。展開図は半径 \(5\)、中心角 \(360^\circ\cdot\tfrac35=216^\circ\) の扇形で、面積は \(\pi\cdot3\cdot5=15\pi\approx47.12\) です。底面の \(9\pi\) を加えると表面積は \(24\pi\approx75.40\)、体積は \(\tfrac13\pi\cdot9\cdot4=12\pi\approx37.70\) です。紙の円板の問題では、半径 \(l\) の円板から中心角 \(\theta\) の扇形を切って丸めると、\(r=l\theta/2\pi\)、\(h=\sqrt{l^2-r^2}\) の円錐になります。\(x=r/l\) と書くと体積は \(\tfrac13\pi l^3x^2\sqrt{1-x^2}\) で、微分して \(0\) とおくと \(x^2=\tfrac23\) です。したがって最良の扇形は \(\theta=360^\circ\sqrt{2/3}\approx293.9^\circ\)、そのとき \(h=l/\sqrt3\) で、体積は \(\tfrac{2\pi}{9\sqrt3}\,l^3\approx0.403\,l^3\) です。',
 r'The two heights are easy to mix up. The volume uses the perpendicular height \(h\); the curved area and the net use the slant height \(l\). The formula \(\pi r l\) is the curved surface only, without the base. The film in the scene has a small thickness, exaggerated a little so that it can be seen; the formulas are for a surface with none. A cone unrolls exactly because it is made of straight lines through one point. A sphere has no such lines, and no piece of it can be flattened without stretching, which is why every flat map of the Earth distorts something. The dashed curve adds the volume of a second cone rolled from the offcut: the two together are best at about \(116.6^\circ\) and \(243.4^\circ\), not at the angle that is best for one cone alone.',
 r'二つの高さは取り違えやすいものです。体積に使うのは垂直な高さ \(h\)、側面積と展開図に使うのは母線の長さ \(l\) です。公式 \(\pi r l\) は側面だけの面積で、底面は含みません。図のフィルムにはわずかな厚みがあり、見えるように少し誇張してあります。公式は厚みのない面についてのものです。円錐がぴったり展開できるのは、一点を通る直線でできているからです。球にはそのような直線がなく、どの一部も伸び縮みなしには平らにできません。地球の平らな地図がどれも何かをゆがめるのはこのためです。破線の曲線は、切れ端を丸めた二つ目の円錐の体積を加えたものです。二つの和が最大になるのはおよそ \(116.6^\circ\) と \(243.4^\circ\) で、円錐一つにとって最良の角とは違います。',
 'A cone has radius 3 and height 4. What is the angle of the sector its curved surface unrolls into?','半径 3、高さ 4 の円錐の側面を開いた扇形の中心角はいくつですか？',
 r'The slant height is \(\sqrt{3^2+4^2}=5\), so the angle is \(360^\circ\cdot 3/5=216^\circ\).',
 r'母線の長さは \(\sqrt{3^2+4^2}=5\) なので、中心角は \(360^\circ\cdot 3/5=216^\circ\) です。',
 [p('r',r'Base radius \(r\)',r'底面の半径 \(r\)',1,4,0.05,3),p('h',r'Height \(h\)',r'高さ \(h\)',1,8,0.1,4),p('u','Unroll the curved surface','側面を開く',0,1,0.01,0)]),
L('cone-third','2. Why one third: water, slices and cuts','2. なぜ三分の一か：水・薄切り・切断',
 r"""Three ways to see where the \(\tfrac13\) comes from, all on a cone of radius \(r=3\) and height \(h=6\). Pour: a conical funnel drains into a cylinder with the same radius and height, and it takes exactly three funnel-fulls to fill it. Watch the funnel as it empties: the water left is a small cone similar to the whole one, so when its depth is \(d\) its volume is \((d/h)^3\) of the full funnel.

Try: Pour cones of water into the cylinder, then switch to the slices and add more slabs to see the stack close in on the cone.

Slices: cut the cone parallel to its base at height \(z\). By similar triangles the slice is a circle of radius \(r(1-z/h)\), so its area is \(A(z)=\pi r^2(1-z/h)^2\). A square pyramid with the same base area and height has slices of exactly the same area at every height, and two solids whose slices agree at every height have the same volume. That is Cavalieri’s principle, and it is why the factor \(\tfrac13\) belongs to every cone and pyramid whatever the shape of the base.

Adding the slices is an integral, \(V=\int_0^h\pi r^2(1-z/h)^2\,dz=\tfrac13\pi r^2 h\). Without calculus, replace the cone by \(n\) discs of thickness \(h/n\): the stack that sticks out has volume \(\pi r^2 h\,\frac{(n+1)(2n+1)}{6n^2}\), which exceeds \(\tfrac13\pi r^2h\) by about \(\pi r^2h/2n\) and closes in on it as \(n\) grows.

Cut: saw the top off at height \(z\). The piece removed is the whole cone scaled by \(k=1-z/h\), with lengths \(k\) times, areas \(k^2\) times and volume \(k^3\) times as large. What is left is a frustum.""",
 r"""\(\tfrac13\) がどこから来るのかを、半径 \(r=3\)、高さ \(h=6\) の円錐で三通りに見ます。注ぐ：円錐形の漏斗から、半径も高さも同じ円柱へ水を落とします。円柱をいっぱいにするには、ちょうど漏斗三杯が必要です。空になっていく漏斗をよく見てください。残った水は全体と相似な小さい円錐なので、深さが \(d\) のとき、その体積は満杯のときの \((d/h)^3\) です。

試す：円錐の水を円柱に注いでください。次に薄切りの表示に切り替え、板の枚数を増やして、積み重ねが円錐に近づくのを見てください。

薄切り：高さ \(z\) で底面に平行に切ります。相似な三角形から、切り口は半径 \(r(1-z/h)\) の円で、面積は \(A(z)=\pi r^2(1-z/h)^2\) です。底面積と高さが同じ四角錐は、どの高さでも切り口の面積がまったく同じになります。どの高さでも切り口の面積が等しい二つの立体は、体積が等しくなります。これがカヴァリエリの原理で、底面の形によらず、すべての円錐と角錐に \(\tfrac13\) が付く理由です。

切り口を足し合わせるのは積分で、\(V=\int_0^h\pi r^2(1-z/h)^2\,dz=\tfrac13\pi r^2 h\) です。積分を使わないなら、円錐を厚さ \(h/n\) の円板 \(n\) 枚に置き換えます。外にはみ出す側の積み重ねの体積は \(\pi r^2 h\,\frac{(n+1)(2n+1)}{6n^2}\) で、\(\tfrac13\pi r^2h\) よりおよそ \(\pi r^2h/2n\) だけ大きく、\(n\) を増やすと近づいていきます。

切る：高さ \(z\) で上を切り落とします。取り除いた部分は、全体を \(k=1-z/h\) 倍にした円錐で、長さは \(k\) 倍、面積は \(k^2\) 倍、体積は \(k^3\) 倍です。残りが円錐台です。""",
 [('Adding the slices','切り口の和',r"V=\int_0^h \pi r^2\Big(1-\frac zh\Big)^2dz=\tfrac13\pi r^2h"),
  ('Stack of discs','円板の積み重ね',r"\begin{aligned}&\sum_{j=1}^{n}\pi\Big(\frac{rj}{n}\Big)^2\frac hn\\&\quad=\pi r^2h\,\frac{(n+1)(2n+1)}{6n^2}\end{aligned}"),
  ('Volume of a frustum','円錐台の体積',r"V_{\text{frustum}}=\tfrac13\pi z\,(R^2+Rr+r^2)")],
 r'The frustum formula is the difference of two cones. The whole cone has radius \(R\) and height \(H\); the piece removed has radius \(r=kR\) and height \(kH\), so the frustum has height \(z=(1-k)H\) and volume \(\tfrac13\pi R^2H\,(1-k^3)\). Since \(1-k^3=(1-k)(1+k+k^2)\), this is \(\tfrac13\pi\,(1-k)H\,(R^2+R\cdot kR+k^2R^2)=\tfrac13\pi z\,(R^2+Rr+r^2)\). With \(R=3\), \(H=6\) and the cut at \(z=3\): \(k=\tfrac12\), \(r=1.5\), and the frustum holds \(\tfrac13\pi\cdot3\cdot(9+4.5+2.25)=15.75\pi\approx49.48\). The small cone holds \(\tfrac13\pi\cdot2.25\cdot3=2.25\pi\approx7.07\), one eighth of the whole \(18\pi\approx56.55\), and the two add up. For the discs with \(n=8\): \(18\pi\cdot3\cdot\tfrac{9\cdot17}{6\cdot64}=67.59\), an excess of \(11.04\); the discs inside the cone give \(46.39\), and the true \(56.55\) lies between.',
 r'円錐台の公式は、二つの円錐の差です。全体の円錐の半径を \(R\)、高さを \(H\) とします。取り除く部分は半径 \(r=kR\)、高さ \(kH\) なので、円錐台の高さは \(z=(1-k)H\)、体積は \(\tfrac13\pi R^2H\,(1-k^3)\) です。\(1-k^3=(1-k)(1+k+k^2)\) なので、これは \(\tfrac13\pi\,(1-k)H\,(R^2+R\cdot kR+k^2R^2)=\tfrac13\pi z\,(R^2+Rr+r^2)\) になります。\(R=3\)、\(H=6\) で \(z=3\) の高さで切ると、\(k=\tfrac12\)、\(r=1.5\) で、円錐台の体積は \(\tfrac13\pi\cdot3\cdot(9+4.5+2.25)=15.75\pi\approx49.48\) です。小さい円錐は \(\tfrac13\pi\cdot2.25\cdot3=2.25\pi\approx7.07\) で、全体 \(18\pi\approx56.55\) の八分の一にあたり、二つを足すと全体になります。円板 \(n=8\) 枚の場合は \(18\pi\cdot3\cdot\tfrac{9\cdot17}{6\cdot64}=67.59\) で、\(11.04\) の過剰です。円錐の内側に収まる円板の和は \(46.39\) で、正しい値 \(56.55\) はその間にあります。',
 r'Cavalieri’s principle needs equal areas at every height, not just equal bases and equal heights. The volume of a frustum is not the height times the average of its two end areas: that overestimates, and the middle term \(Rr\) is what corrects it. The funnel is drawn with a small outlet at its apex, and its capacity is taken to be that of the full cone; the water is colored so that it can be seen through the glass. Halving the depth of water in a cone leaves one eighth of the volume, not one half. The error of the disc stacks falls like \(1/n\) because each disc is wrong at its edge; taking each radius at the middle of its slab makes the error fall like \(1/n^2\).',
 r'カヴァリエリの原理に必要なのは、すべての高さで切り口の面積が等しいことです。底面と高さが等しいだけでは足りません。円錐台の体積は、高さに上下の面積の平均を掛けたものではありません。それでは大きすぎ、真ん中の項 \(Rr\) がそれを正しています。漏斗は頂点に小さな出口を付けて描いてあり、容量は完全な円錐の体積としています。水は、ガラス越しに見えるように色を付けてあります。円錐の水の深さを半分にすると、残る体積は半分ではなく八分の一です。円板の積み重ねの誤差が \(1/n\) で減るのは、各円板が縁のところで食い違うからです。各円板の半径を板の厚みの真ん中でとると、誤差は \(1/n^2\) で減ります。',
 'A cone is cut parallel to its base halfway up. What fraction of the volume is in the top piece?','円錐を高さの半分のところで底面に平行に切ります。上の部分の体積は全体のどれだけですか？',
 r'The top piece is the cone scaled by \(\tfrac12\), so it has \((\tfrac12)^3=\tfrac18\) of the volume. The frustum keeps \(\tfrac78\).',
 r'上の部分は全体を \(\tfrac12\) 倍にした円錐なので、体積は \((\tfrac12)^3=\tfrac18\) です。円錐台に \(\tfrac78\) が残ります。',
 [c('mode','View','表示',0,2,1,0,[['Pour','注ぐ'],['Slices','薄切り'],['Cut','切る']]),p('pour','Cone volumes poured','注いだ量（円錐の杯数）',0,3,0.01,1.4),p('n',r'Number of slabs \(n\)',r'板の枚数 \(n\)',1,60,1,8),p('z',r'Height \(z\) of the slice or cut',r'切り口の高さ \(z\)',0.3,5.7,0.1,3)]),
L('cone-geodesic','3. Shortest paths: unroll the cone','3. 最短経路：円錐を開いて求める',
 r"""What is the shortest way from one point of a cone to another, staying on the surface? Stretch a cord between two pins and it finds the answer by itself.

Try: Drag the pins and compare it with the path that climbs and turns at constant rates: on the net that path is a curve, and it is always longer.

To compute it, unroll. Unrolling changes no length on the surface, so the shortest path on the cone is the shortest path on the net, and on a flat sheet that is a straight segment. A cone of half-angle \(\alpha\) with slant lines of length \(L\) has base radius \(L\sin\alpha\), so its net has angle \(\theta=2\pi\sin\alpha\), and turning through \(\Delta\varphi\) around the axis becomes an angle of only \(\sin\alpha\cdot\Delta\varphi\) on the net. If the pins are at distances \(s_A\) and \(s_B\) from the apex, the law of cosines gives the length of the cord.

The second view is a lasso. Cut the cone through the knot \(P\) and the knot appears on both edges of the net; the loop is the straight chord joining its two copies. That chord lies on the paper only if the sector is narrower than a half-disc, \(\theta<180^\circ\), which means \(\sin\alpha<\tfrac12\). On a cone with half-angle more than \(30^\circ\) there is no such loop, and a frictionless lasso pulls up and off over the apex.""",
 r"""円錐の上の一点から別の一点まで、面の上を通るいちばん短い道はどれでしょうか。二本のピンの間にひもを張れば、ひもが自分で答えを見つけます。

試す：ピンをドラッグして、登りと回りを一定の割合で進む道と比べてください。その道は展開図では曲線になり、必ず長くなります。

計算で求めるには、開きます。開いても面の上の長さは変わらないので、円錐の上の最短の道は展開図の上の最短の道であり、平らな紙の上ではそれは線分です。半頂角 \(\alpha\)、母線の長さ \(L\) の円錐の底面の半径は \(L\sin\alpha\) なので、展開図の中心角は \(\theta=2\pi\sin\alpha\) です。軸のまわりに \(\Delta\varphi\) 回ることは、展開図では \(\sin\alpha\cdot\Delta\varphi\) の角にしかなりません。ピンが頂点から距離 \(s_A\)、\(s_B\) にあれば、余弦定理でひもの長さが求まります。

二つ目の表示は投げ縄です。結び目 \(P\) を通る母線で円錐を切ると、結び目は展開図の両方の縁に現れます。輪は、その二つを結ぶまっすぐな弦です。この弦が紙の上にあるのは、扇形が半円より狭い \(\theta<180^\circ\) のとき、つまり \(\sin\alpha<\tfrac12\) のときだけです。半頂角が \(30^\circ\) を超える円錐にはそのような輪がなく、摩擦のない投げ縄は上へずれて頂点から抜けてしまいます。""",
 [('Angle of the net','展開図の中心角',r"\theta=2\pi\sin\alpha"),
  ('Length of the cord','ひもの長さ',r"\begin{aligned}&d(A,B)\\&\quad=\sqrt{s_A^2+s_B^2-2s_As_B\cos(\sin\alpha\cdot\Delta\varphi)}\end{aligned}"),
  ('Lasso','投げ縄',r"\begin{aligned}&\text{loop through }P:\ 2s\sin\frac{\theta}{2}\\&\text{exists}\iff\theta<\pi\iff\alpha<30^\circ\end{aligned}")],
 r'An ant sits on the rim of a cone with base radius \(1\) and slant height \(4\), and wants to walk once round the cone and back to where it started. Following the rim costs \(2\pi\approx6.28\). Unroll instead: \(\sin\alpha=\tfrac14\), so the net is a sector of radius \(4\) and angle \(360^\circ\cdot\tfrac14=90^\circ\), with the ant at both ends of the arc. The straight chord between them has length \(2\cdot4\cdot\sin45^\circ=4\sqrt2\approx5.66\), about a tenth shorter, and at its middle it comes within \(4\cos45^\circ\approx2.83\) of the apex. For two pins on the cone of the scene, with \(\alpha=20^\circ\), \(s_A=3\), \(s_B=2\) and \(\Delta\varphi=120^\circ\): the angle on the net is \(120^\circ\cdot\sin20^\circ=41.0^\circ\), and \(d=\sqrt{9+4-12\cos41.0^\circ}\approx1.99\).',
 r'底面の半径が \(1\)、母線の長さが \(4\) の円錐の縁にアリがいて、円錐を一周してもとの場所に戻りたいとします。縁に沿って歩くと \(2\pi\approx6.28\) です。そこで開いてみます。\(\sin\alpha=\tfrac14\) なので、展開図は半径 \(4\)、中心角 \(360^\circ\cdot\tfrac14=90^\circ\) の扇形で、アリは弧の両端にいます。その二点を結ぶ弦の長さは \(2\cdot4\cdot\sin45^\circ=4\sqrt2\approx5.66\) で、およそ一割短くなります。弦の中点では、頂点まで \(4\cos45^\circ\approx2.83\) に近づきます。図の円錐の上の二本のピンについて、\(\alpha=20^\circ\)、\(s_A=3\)、\(s_B=2\)、\(\Delta\varphi=120^\circ\) とすると、展開図での角は \(120^\circ\cdot\sin20^\circ=41.0^\circ\) で、\(d=\sqrt{9+4-12\cos41.0^\circ}\approx1.99\) です。',
 r'The cord takes the shorter way round, so \(\Delta\varphi\) is at most \(180^\circ\); going the other way round gives a second straight line on a differently cut net, and it is longer. A straight line on the net is the straightest path on the cone, but when the net is wider than \(180^\circ\) two points can be joined by a path over the apex that is shorter than any smooth one round the side. The lasso is an idealization: a real rope has friction and holds on blunter cones than this. Unrolling works for cones and cylinders because they are developable. It does not work for a sphere, whose shortest paths are arcs of great circles.',
 r'ひもは近いほうを回るので、\(\Delta\varphi\) は \(180^\circ\) を超えません。反対側を回ると、切り方の違う展開図の上で別の直線になり、そちらのほうが長くなります。展開図の直線は円錐の上で「いちばんまっすぐな道」ですが、展開図が \(180^\circ\) より広いときには、頂点を越える道のほうが、側面を滑らかに回るどの道より短くなることがあります。投げ縄は理想化したものです。本物の縄には摩擦があり、これより鈍い円錐でもかかります。開く方法が使えるのは、円錐と円柱が可展面だからです。球には使えません。球の上の最短の道は大円の弧です。',
 'Why does a frictionless lasso stay on a narrow cone but slide off a wide one?','摩擦のない投げ縄は、なぜ細い円錐にはかかり、広い円錐からは抜けるのですか？',
 r'The loop is a straight chord on the net between the two copies of the knot. The chord stays on the paper only when the net is narrower than \(180^\circ\), that is when the half-angle is less than \(30^\circ\).',
 r'輪は、展開図の上で二つの結び目を結ぶまっすぐな弦です。弦が紙の上に収まるのは、展開図が \(180^\circ\) より狭いとき、つまり半頂角が \(30^\circ\) より小さいときだけです。',
 [c('mode','View','表示',0,1,1,0,[['Two pins','二本のピン'],['Lasso','投げ縄']]),p('alpha',r'Half-angle \(\alpha\) at the apex (°)',r'頂点の半頂角 \(\alpha\)（°）',8,60,0.5,20)])])
