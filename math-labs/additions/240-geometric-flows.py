# Addition by hand: geometric flows (exec'd by build.py). All three labs are 3D.
add_expansion('geometric-flows','Geometric flows: shapes that smooth themselves','幾何学的流れ：自らなめらかになる形',r"""Heat evens out temperature. Where a rod is hotter than its surroundings it cools, where it is colder it warms, and after a while the differences are gone. A geometric flow does the same to a shape. It lets every point move at a speed set by the curvature there, so that sharp places retreat, hollows fill, and the shape pulls itself toward a simpler one.

For a curve in the plane the rule is that each point moves with velocity \(\kappa N\), the curvature vector. For a surface in space it is the mean curvature vector. In both cases the equation is \(\partial_tX=\Delta X\), the heat equation written with the Laplacian of the moving shape itself, and the flow is the quickest way to lose length or area. Melting grain boundaries in a metal follow it closely, and image processing uses it to remove noise.

The third flow changes no picture in space at all. Ricci flow, introduced by Richard Hamilton in 1982, changes the metric, the rule by which lengths are measured inside the surface: \(\partial_tg=-2\operatorname{Ric}\), or \(\partial_tg=-2Kg\) in dimension two. Positively curved regions contract and negatively curved ones expand.

A flow of this kind does not always run smoothly to its end. The Laplacian belongs to a shape that keeps changing, so the equation is nonlinear, and the curvature can become infinite in finite time. In the plane this happens only when the curve has already become round and is about to vanish. In space a thin neck can snap long before that. Learning to see exactly what a singularity looks like, to cut there and to go on, is how Grigori Perelman used Ricci flow in 2002 and 2003 to settle the Poincaré conjecture.

The experiments shrink curves and draw their history as a dome, pinch a dumbbell in two, and round off a lumpy sphere. The same dumbbell appears in the last two, with opposite fates.""",r"""熱は温度をならします。棒の中で周りより熱いところは冷め、冷たいところは温まり、やがて差はなくなります。幾何学的流れは同じことを形に対して行います。各点をその場所の曲率で決まる速さで動かすと、とがったところは引っ込み、くぼみは埋まり、形はより単純なものへと自ら近づいていきます。

平面の曲線では、各点が曲率ベクトル \(\kappa N\) の速度で動くという規則です。空間の曲面では平均曲率ベクトルです。どちらも方程式は \(\partial_tX=\Delta X\) で、動いている形そのもののラプラシアンで書いた熱方程式です。この流れは、長さや面積を最も速く減らす方法でもあります。加熱した金属の結晶粒界はほぼこれに従って動き、画像処理では雑音を取り除くのに使われます。

3 つ目の流れは、空間の中の図をまったく動かしません。リチャード・ハミルトンが 1982 年に導入したリッチ流は、曲面の内側で長さを測る規則である計量を変えます。\(\partial_tg=-2\operatorname{Ric}\)、2 次元では \(\partial_tg=-2Kg\) です。正に曲がった部分は縮み、負に曲がった部分は広がります。

こうした流れは、いつも最後まで滑らかに進むとは限りません。変わり続ける形のラプラシアンを使うので方程式は非線形で、曲率が有限の時間で無限大になることがあります。平面では、曲線がすでに丸くなって消える直前にしか起こりません。空間では、それよりずっと前に細い首がちぎれることがあります。特異点がどんな形をしているかを正確に見きわめ、そこで切って先へ進む。グリゴリー・ペレルマンは 2002 年から 2003 年にかけて、リッチ流をそのように使ってポアンカレ予想を解決しました。

ここでの実験では、曲線を縮めてその歴史をドームとして描き、ダンベルを 2 つにちぎり、でこぼこの球面を丸くします。後の 2 つには同じダンベルが登場し、正反対の結末を迎えます。""",'geometry','Curvature of plane curves; mean and Gaussian curvature of surfaces, surfaces of revolution; the heat equation and its maximum principle; the Gauss–Bonnet theorem','平面曲線の曲率、曲面の平均曲率とガウス曲率、回転面、熱方程式と最大値の原理、ガウス・ボネの定理','J. H. Rubinstein and R. Sinclair · Visualizing Ricci flow of manifolds of revolution','https://arxiv.org/abs/math/0406189',[
L('gf-curve-shortening','1. Every closed curve becomes a round point','1. どんな閉曲線も丸い点になる',
 r"""Draw any closed curve that does not cross itself and let each point move at the velocity \(\kappa N\). Outward bulges, where \(\kappa>0\), move in, and dents, where \(\kappa<0\), move out. However wild the curve was, it becomes convex, then round, and then vanishes at a point.

Try: Choose the spiral and press Let it shrink. Then return to the first curve and drag its blue points into the most awkward shape you can.

Two short calculations govern everything. The enclosed area changes at the rate \(-\oint\kappa\,ds\), and for a closed curve without crossings that integral, the total turning of the tangent, is always \(2\pi\). So area disappears at the constant rate \(2\pi\), and the lifetime is known at the start: \(T=A_0/2\pi\), whatever the shape. The length changes at the rate \(-\oint\kappa^2\,ds\), which is never positive, and no other motion of the same total speed shortens the curve faster. That is where the flow gets its name.

Why does the spiral not run into itself? Suppose two arms touched for the first time. At the point of contact they are tangent and one lies on the inside of the other, so the inner one is bent at least as much and pulls away at least as fast. This is the maximum principle, the same argument that keeps a hot spot from appearing by itself in a cooling plate. It holds for any two curves: if one encloses another at the start, it does so until the end.

Gage and Hamilton proved in 1986 that a convex curve becomes round, and Grayson added in 1987 that every embedded curve becomes convex. Put the curve at time \(t\) at height \(t\), and the history is a surface. Its top closes like a paraboloid, because a small circle obeys \(r^2=2(T-t)\).""",
 r"""自分自身と交わらない閉曲線を描き、各点を速度 \(\kappa N\) で動かします。外へふくらんだ \(\kappa>0\) の部分は内側へ、へこんだ \(\kappa<0\) の部分は外側へ動きます。どれほど入り組んだ曲線でも、まず凸になり、次に丸くなり、最後に 1 点で消えます。

試す：渦を選んで「縮ませる」を押してください。次に最初の曲線に戻り、青い点をドラッグしてできるだけひどい形にしてみてください。

すべては短い 2 つの計算で決まります。囲む面積の変化の速さは \(-\oint\kappa\,ds\) です。交わりのない閉曲線では、この積分は接線の回転の総量で、いつも \(2\pi\) です。したがって面積は一定の速さ \(2\pi\) で減り、寿命は最初からわかっています。形によらず \(T=A_0/2\pi\) です。長さの変化の速さは \(-\oint\kappa^2\,ds\) で、正になることはありません。同じ大きさの動きのなかで、これより速く曲線を短くするものはありません。曲線短縮流という名前はここから来ています。

渦が自分にぶつからないのはなぜでしょうか。2 本の腕が初めて触れたとします。接触点では 2 本は接していて、一方が他方の内側にあります。内側の方が同じかそれ以上に強く曲がっているので、同じかそれ以上の速さで離れていきます。これが最大値の原理で、冷えていく板にひとりでに熱い点が現れないのと同じ理屈です。どの 2 つの曲線についても成り立ち、最初に一方が他方を囲んでいれば、最後まで囲み続けます。

凸な曲線が丸くなることはゲージとハミルトンが 1986 年に、交わりのないどの曲線も凸になることはグレイソンが 1987 年に証明しました。時刻 \(t\) の曲線を高さ \(t\) に置くと、歴史は 1 つの曲面になります。小さな円は \(r^2=2(T-t)\) に従うので、頂上は放物面のように閉じます。""",
 [('Curve shortening flow','曲線短縮流',r"\frac{\partial X}{\partial t}=\kappa N=\frac{\partial^2X}{\partial s^2}"),
  ('Area','面積',r"\frac{dA}{dt}=-\oint\kappa\,ds=-2\pi"),
  ('Length','長さ',r"\frac{dL}{dt}=-\oint\kappa^2\,ds"),
  ('Lifetime','寿命',r"T=\frac{A_0}{2\pi}"),
  ('A circle','円',r"r(t)=\sqrt{r_0^2-2t}")],
 r"A circle of radius \(1\) and a crinkled curve that encloses the same area \(\pi\) both vanish at \(T=\pi/2\pi=\tfrac12\). At half time each encloses \(\pi/2\). The crinkled one starts with a longer boundary, but by the isoperimetric inequality \(L^2\ge4\pi A\) it can lose only the excess, and near the end its length is close to the circle's, \(2\pi\sqrt{2(T-t)}\).",
 r"半径 \(1\) の円と、同じ面積 \(\pi\) を囲む入り組んだ曲線は、どちらも \(T=\pi/2\pi=\tfrac12\) で消えます。半分の時間がたつと、どちらの面積も \(\pi/2\) です。入り組んだ方は最初は長さが長いのですが、等周不等式 \(L^2\ge4\pi A\) があるので失えるのは余分な長さだけで、終わり近くでは円の長さ \(2\pi\sqrt{2(T-t)}\) に近くなります。",
 r"The theorem is about curves in the plane that do not cross themselves. A figure eight has total turning \(0\) and does not become round. In the 3D view the vertical scale is chosen for display: height is time, and all curves are drawn to the same height although their lifetimes differ. The arrows in the plan are scaled and capped at the sharpest places.",
 r"この定理は、自分自身と交わらない平面曲線についてのものです。8 の字では接線の回転の総量が \(0\) で、丸くはなりません。3D 図の縦の縮尺は見やすさのために選んでいます。高さが時刻で、寿命が違っても同じ高さに描いています。平面図の矢印は縮尺していて、最もとがったところでは長さに上限をつけています。",
 'Two closed curves enclose the same area, one a circle and one a long thin loop. Which disappears first?','2 つの閉曲線が同じ面積を囲んでいます。一方は円で、もう一方は細長い輪です。先に消えるのはどちらですか？',
 r"Neither. Area falls at the rate \(2\pi\) for both, so both vanish at \(T=A_0/2\pi\).",
 r"同時です。どちらも面積が速さ \(2\pi\) で減るので、\(T=A_0/2\pi\) に消えます。",
 [['shape','Starting curve','最初の曲線',0,2,1,0,[['blob','でこぼこ'],['star','星'],['spiral','渦']]],p('t',r'Time \(t/T\)',r'時刻 \(t/T\)',0,1,.005,.3)]),
L('gf-neckpinch','2. The dumbbell that breaks','2. ちぎれるダンベル',
 r"""One dimension higher the happy ending is no longer guaranteed. Let a surface move inward with speed equal to its mean curvature \(H\). A round sphere shrinks to a point, as a circle does. A dumbbell with a thin neck does not live that long.

Try: Press Let it flow, then drag the starting neck wider until it no longer pinches.

At the neck two curvatures compete. Round the axis the surface bends tightly, with curvature \(1/r\), and that pulls the neck closed. Along the axis it bends the other way, like a saddle, and that pulls it open. When the neck is thin the first wins easily. A cylinder of radius \(r\) obeys \(r^2=r_0^2-2t\) and closes in the time \(r_0^2/2\), while a bell of radius \(R\) needs about \(R^2/4\). A small sphere placed inside each bell proves that the bells survive: surfaces that do not touch at the start never touch, so the bell cannot vanish before the sphere inside it does. Grayson used this argument in 1989 to show that dumbbells really break.

At the moment of the pinch the curvature is infinite. But look at the neck through a microscope whose power grows at the right rate, dividing lengths by \(\sqrt{2(T-t)}\), and the picture settles down to a cylinder of radius \(1\), whatever the dumbbell looked like. Huisken showed that such limits always shrink without changing shape. For surfaces of revolution with a waist, the cylinder is the only possibility.

Knowing the shape of the singularity tells us how to operate on it: cut the neck, cap the two ends, and start the flow again on each piece. That is surgery, and with it the flow can be followed to the end. In the figure both bells then shrink to round points, the smaller one first.""",
 r"""次元が 1 つ上がると、めでたい結末は保証されなくなります。平均曲率 \(H\) に等しい速さで内側へ動く曲面を考えます。丸い球面は、円と同じように 1 点へ縮みます。首の細いダンベルは、そこまで生き延びられません。

試す：「流す」を押し、次に最初の首を太くしていって、閉じなくなるところを探してください。

首では 2 つの曲率が争います。軸のまわりには曲率 \(1/r\) で強く曲がっていて、これは首を閉じようとします。軸に沿っては鞍のように逆向きに曲がっていて、これは首を開こうとします。首が細ければ前者が楽に勝ちます。半径 \(r\) の円柱は \(r^2=r_0^2-2t\) に従い、時間 \(r_0^2/2\) で閉じます。一方、半径 \(R\) の球の部分が消えるには \(R^2/4\) ほどかかります。それぞれの球の部分の中に小さな球面を置けば、そこが生き残ることを証明できます。最初に触れていない曲面どうしは最後まで触れないので、中の球面より先に外側が消えることはありません。グレイソンは 1989 年にこの議論で、ダンベルが本当にちぎれることを示しました。

くびれの瞬間、曲率は無限大です。しかし、ちょうどよい速さで倍率が上がる顕微鏡、つまり長さを \(\sqrt{2(T-t)}\) で割った図で首を見ると、もとのダンベルがどんな形でも、絵は半径 \(1\) の円柱に落ち着きます。ホイスケンは、こうした極限が必ず形を変えずに縮む曲面になることを示しました。くびれのある回転面では、可能なのは円柱だけです。

特異点の形がわかれば、手術のしかたもわかります。首を切り、2 つの端をふさぎ、それぞれの部分で流れを再開します。これが手術で、これによって流れを最後まで追うことができます。図では、その後 2 つの球の部分がそれぞれ丸い点へ縮みます。小さい方が先です。""",
 [('Mean curvature flow','平均曲率流',r"\frac{\partial X}{\partial t}=\Delta X=-H\,n"),
  ('A profile \\(r(x,t)\\) turned round the axis','軸のまわりに回した輪郭 \\(r(x,t)\\)',r"r_t=\frac{r_{xx}}{1+r_x^2}-\frac1r"),
  ('Sphere','球面',r"R^2=R_0^2-4t"),
  ('Cylinder','円柱',r"r^2=r_0^2-2t"),
  ('Limit at the pinch','くびれでの極限',r"\frac{r}{\sqrt{2(T-t)}}\to1")],
 r"A cylinder of radius \(0.3\) closes after \(0.3^2/2=0.045\). In the figure the neck of radius \(0.3\) lasts longer, about \(0.08\), because the saddle curvature along the axis pulls the other way. A sphere of radius \(1\), about the size of a bell, needs \(1/4\): when the neck breaks the bells have most of their life ahead of them.",
 r"半径 \(0.3\) の円柱は \(0.3^2/2=0.045\) で閉じます。図の半径 \(0.3\) の首は約 \(0.08\) と、もう少し長くもちます。軸に沿った鞍の曲率が逆向きに引くからです。球の部分とほぼ同じ大きさの、半径 \(1\) の球面が消えるには \(1/4\) かかります。首がちぎれるとき、球の部分にはまだ寿命の大半が残っています。",
 r"The approach to the cylinder is slow: the correction fades only like \(1/|\log(T-t)|\), so the zoomed curve is still visibly bent at the last time drawn. The computation stops when the neck radius falls to \(0.03\), caps both ends, and goes on, so the first instants after the cut depend slightly on that number. Between pinching and not pinching lies one exact neck width for which the flow does something rarer, and the figure steps over it.",
 r"円柱への近づき方はゆっくりです。補正は \(1/|\log(T-t)|\) のようにしか消えないので、拡大した曲線は最後に描いた時刻でもまだ曲がって見えます。計算は首の半径が \(0.03\) になったところで止め、両端をふさいで続けています。そのため切った直後の様子は、この数にわずかに左右されます。閉じる場合と閉じない場合の境には、もっとまれなことが起こるちょうど 1 つの首の太さがありますが、図はそこを飛び越えています。",
 'Why does a curve in the plane never pinch like this?','平面の曲線がこのようにちぎれないのはなぜですか？',
 r"A thin neck of a plane curve consists of two nearly straight arcs. They have almost no curvature, so nothing pulls them together. The pinching force \(1/r\) comes from bending round the axis, and that needs a third dimension.",
 r"平面曲線の細い首は、ほぼまっすぐな 2 本の弧です。曲率がほとんどないので、引き寄せる力がありません。首を閉じる力 \(1/r\) は軸のまわりの曲がりから生じ、それには 3 つ目の次元が必要です。",
 [p('neck',r'Starting radius of the neck',r'首の最初の半径',.15,1,.05,.35),p('lop',r'Difference between the bells',r'2 つの球の部分の差',0,.5,.1,.2),p('t',r'Time \(t/t_{\text{end}}\)',r'時刻 \(t/t_{\text{end}}\)',0,1,.002,.3)]),
L('gf-ricci','3. Ricci flow rounds a lumpy sphere','3. リッチ流がでこぼこの球面を丸くする',
 r"""Ricci flow does not push a surface through space. It changes distances within it. At each point, lengths shrink at the rate \(K\) where the Gaussian curvature is positive and grow where it is negative, equally in every direction.

Try: Start with the dumbbell and press Let it flow. Watch the cool neck, and compare it with experiment 2.

The surface in the picture is one that carries the changed distances. Such a surface need not exist for an arbitrary metric, but for one that is symmetric about an axis and starts as a surface in space it keeps existing, as Rubinstein and Sinclair showed. Because lengths change equally in all directions, angles never change, and the net drawn on the surface keeps the shapes of its cells while their sizes adjust.

The curvature itself obeys a heat equation with a source, \(\partial_tK=\Delta K+2K^2\). The Laplacian spreads curvature from the lumps to the hollows. The total amount, \(\int K\,dA=4\pi\), is fixed by the theorem of Gauss and Bonnet, and so the area must fall at the constant rate \(8\pi\). If the picture is enlarged to keep the area constant, the source is balanced, the spreading wins, and the curvature becomes the same everywhere: a round sphere. Hamilton proved this in 1988 when \(K>0\), and Chow in 1991 for every metric on the sphere.

So the neck that snapped under mean curvature flow now opens. Mean curvature sees the tight bending round the axis; Gaussian curvature is the product of the two bendings, and at a waist it is negative. In three dimensions the cross section of a neck is a sphere, whose own positive curvature comes back into play, and Ricci flow does pinch. That is the case Perelman had to master.""",
 r"""リッチ流は、曲面を空間の中で押し動かすのではありません。曲面の内側の距離を変えます。各点で、ガウス曲率が正なら長さは割合 \(K\) で縮み、負なら伸びます。どの方向にも同じだけです。

試す：ダンベルで「流す」を押してください。寒色の首に注目し、実験 2 と比べてください。

図の曲面は、変化した距離をそのまま実現する曲面です。勝手な計量に対してそのような曲面があるとは限りませんが、軸について対称で、空間の中の曲面から出発したものなら、ずっと存在し続けます。ルビンスタインとシンクレアが示しました。長さはどの方向にも同じだけ変わるので角は変わらず、曲面に描いた網は、大きさは変わっても網目の形を保ちます。

曲率そのものは、湧き出しのある熱方程式 \(\partial_tK=\Delta K+2K^2\) に従います。ラプラシアンは曲率を出っ張りからくぼみへ広げます。総量 \(\int K\,dA=4\pi\) はガウス・ボネの定理で決まっていて、そのため面積は一定の速さ \(8\pi\) で減ります。面積が一定になるように図を拡大すると、湧き出しは打ち消され、広がる働きが勝って、曲率はどこでも同じになります。つまり丸い球面です。\(K>0\) の場合はハミルトンが 1988 年に、球面上のすべての計量についてはチャウが 1991 年に証明しました。

こうして、平均曲率流ではちぎれた首が、今度は開いていきます。平均曲率は軸のまわりの強い曲がりを感じます。ガウス曲率は 2 つの曲がりの積で、くびれでは負です。3 次元では首の断面が球面になり、その球面自身の正の曲率が再び効いてきて、リッチ流でも首は閉じます。ペレルマンが乗り越えなければならなかったのは、この場合です。""",
 [('Ricci flow of a surface','曲面のリッチ流',r"\frac{\partial g}{\partial t}=-2K\,g"),
  ('Curvature','曲率',r"\frac{\partial K}{\partial t}=\Delta K+2K^2"),
  ('Area of a sphere','球面の面積',r"\begin{aligned}\frac{dA}{dt}&=-2\int K\,dA\\&=-8\pi\end{aligned}"),
  ('In the coordinate \\(dy=ds/\\rho\\)','座標 \\(dy=ds/\\rho\\) では',r"\begin{aligned}g&=\rho^2(dy^2+d\phi^2)\\\partial_t(\rho^2)&=\partial_y^2\log\rho^2\end{aligned}")],
 r"A round sphere of radius \(R\) has \(K=1/R^2\), so \(\partial_t(R^2)=-2\) and \(R^2=R_0^2-2t\): it is gone at \(t=R_0^2/2\). The general formula agrees, \(T=A_0/8\pi=4\pi R_0^2/8\pi\). Under mean curvature flow the same sphere lasts half as long, \(R_0^2/4\).",
 r"半径 \(R\) の丸い球面では \(K=1/R^2\) なので \(\partial_t(R^2)=-2\)、つまり \(R^2=R_0^2-2t\) で、\(t=R_0^2/2\) に消えます。一般の式 \(T=A_0/8\pi=4\pi R_0^2/8\pi\) と一致します。同じ球面でも、平均曲率流での寿命はその半分の \(R_0^2/4\) です。",
 r"The motion in space that you see is not part of the flow; it is only the way the changed surface happens to sit. With the area held constant, the largest and smallest curvatures need not move toward each other at every moment, although both end at the average. The slider stops at \(t/T=0.9975\), just before the surface vanishes, and the graphs leave out a small cap at each pole, where the computation is least accurate.",
 r"目に見える空間の中の動きは、流れの一部ではありません。変化した曲面がたまたまそう置かれるというだけです。面積を一定にしたとき、曲率の最大値と最小値はどの瞬間にも近づき合うとは限りませんが、最後にはどちらも平均に落ち着きます。スライダーは曲面が消える直前の \(t/T=0.9975\) で止まります。グラフでは、計算の精度が最も低い両極の小さな部分を除いています。",
 'Why does the area of every sphere fall at the same rate under Ricci flow?','リッチ流では、どの球面の面積も同じ速さで減るのはなぜですか？',
 r"Areas change at the rate \(-2K\) at each point, so the total changes at the rate \(-2\int K\,dA\), and by Gauss and Bonnet that is \(-8\pi\) for every surface of the topology of a sphere.",
 r"各点で面積は割合 \(-2K\) で変わるので、全体の変化の速さは \(-2\int K\,dA\) です。ガウス・ボネの定理により、球面と同じ位相をもつどの曲面でもこれは \(-8\pi\) になります。",
 [['shape','Starting surface','最初の曲面',0,2,1,0,[['dumbbell','ダンベル'],['three beads','3 つの玉'],['uneven dumbbell','不ぞろいのダンベル']]],p('neck',r'Starting radius of the neck',r'首の最初の半径',.2,.8,.05,.35),p('t',r'Time (0 to 1)',r'時間（0 から 1）',0,1,.005,.12),['scale','Picture','図の大きさ',0,1,1,0,[['constant area','面積を一定に'],['to scale','実寸']]]])])
