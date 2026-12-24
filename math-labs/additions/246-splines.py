# Addition by hand: splines (exec'd by build.py). All three labs are 3D with graphs beside them.
add_expansion('splines','Splines: curves and surfaces steered by points','スプライン：点で操る曲線と曲面',r"""A car body, a ship's hull and the letters on this page are drawn with curves that nobody writes down as formulas. A designer places a few points, and a rule turns them into a smooth curve. Splines are those rules.

The word comes from the drawing office. A spline was a thin flexible strip that draftsmen held in place with lead weights and traced with a pencil. In 1946 Isaac Schoenberg gave its mathematical form: cubic pieces joined so that the slope and the bending are continuous.

The modern versions rest on averaging. Around 1960 Paul de Casteljau at Citroën and Pierre Bézier at Renault described curves by control points, and a point of such a curve is found by taking averages of the control points, then averages of the averages. Joining many pieces gives B-splines, where moving one control point changes only a short stretch of the curve.

Surfaces follow the same path. A coarse cage of flat faces is refined by averaging, round after round, and closes in on a smooth surface. This is how most characters in animated films are modeled. The experiments build a space curve from repeated averages, compare a draftsman's strip with a B-spline, and grow a smooth hand inside a wire cage.""",r"""自動車の車体、船の外板、このページの文字は、誰も式で書き下さない曲線でできています。設計者がいくつかの点を置くと、ある規則がそれをなめらかな曲線に変えます。その規則がスプラインです。

この言葉は製図室から来ました。スプラインは、鉛のおもりで押さえて鉛筆でなぞる、薄くてしなやかな帯のことでした。1946年にアイザック・シェーンベルグがその数学的な形を示しました。傾きと曲がりが連続になるようにつないだ、3次式の切れ端です。

現代のスプラインを支えているのは平均です。1960年ごろ、シトロエンのポール・ド・カステリョとルノーのピエール・ベジエが、曲線を制御点で表す方法を考えました。曲線上の点は、制御点の平均をとり、さらにその平均の平均をとって求めます。多くの切れ端をつなぐとBスプラインになり、制御点を一つ動かしても曲線の短い範囲しか変わりません。

曲面も同じように作れます。平らな面でできた粗い骨組みを、平均をとって何度も細かくすると、なめらかな曲面に近づきます。アニメーション映画の登場人物の多くはこうして作られています。ここでの実験では、平均の繰り返しから空間曲線を作り、製図の帯とBスプラインを比べ、針金の骨組みの中になめらかな手を育てます。""",'applications','Weighted averages, polynomials, derivatives, vectors in space','重み付き平均、多項式、導関数、空間のベクトル','N. M. Patrikalakis, T. Maekawa and W. Cho · Shape Interrogation for Computer Aided Design and Manufacturing, hyperbook edition (MIT, 2009)','https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/',[
L('sp-casteljau','1. A curve from repeated averaging','1. 平均の繰り返しから生まれる曲線',
 r"""Take four points in space and a number \(t\) between 0 and 1. On each segment between neighbors mark the point a fraction \(t\) of the way along. That leaves three points. Do it again to get two, and once more to get one. As \(t\) runs from 0 to 1, that last point draws a Bézier curve.

Try: Press Play and watch the averages slide. Then drag one brass ball far away: the whole curve leans toward it, but only by that ball's share.

Written out, the point is a weighted average of the control points, and the weights are the Bernstein polynomials. They are positive and add to 1, so the curve stays inside the smallest convex region that holds the control points. It starts at the first point, ends at the last, and leaves each end along the control polygon.

The construction gives more than the point. The last segment is tangent to the curve, and the velocity is \(n\) times its length and direction. The outer edges of the triangle of averages are the control points of the two halves on either side of \(t\).

That last fact makes the method practical. Switch to repeated halving: each cut brings the control polygons about four times closer to the curve, and a program can stop as soon as the polygon is good enough to draw.""",
 r"""空間に四つの点をとり、0と1の間の数 \(t\) を決めます。隣り合う点を結ぶ各線分の上で、割合 \(t\) だけ進んだ点に印を付けると、三つの点が残ります。同じことをすると二つになり、もう一度で一つになります。\(t\) が0から1まで動くと、最後の点がベジエ曲線を描きます。

試す：再生を押して、平均がすべっていく様子を見てください。次に、真鍮の球を一つ遠くへドラッグしてください。曲線全体がそちらへ傾きますが、動くのはその球の割合の分だけです。

書き下すと、この点は制御点の重み付き平均で、重みはベルンシュタイン多項式です。重みは負にならず、足すと1になります。そのため曲線は、制御点を含む最小の凸な領域からはみ出しません。曲線は最初の点から始まって最後の点で終わり、両端では制御多角形に沿って出入りします。

この作図からは、点のほかにもわかることがあります。最後の線分は曲線の接線で、速度はその線分の \(n\) 倍です。平均の三角形の外側の辺は、\(t\) で切った二つの部分それぞれの制御点になっています。

最後の性質のおかげで、この方法は実用になります。「半分に切る」に切り替えてください。1回切るごとに制御多角形は曲線におよそ4倍近づくので、描くのに十分な近さになったところで計算をやめられます。""",
 [('One round of averages','1回分の平均',r"P_i^{(r)}=(1-t)P_i^{(r-1)}+t\,P_{i+1}^{(r-1)}"),
  ('The curve','曲線',r"\begin{aligned}C(t)&=\sum_{i=0}^{n}B_i^n(t)\,P_i\\B_i^n(t)&=\binom ni t^i(1-t)^{n-i}\end{aligned}"),
  ('Velocity','速度',r"C'(t)=n\bigl(P_1^{(n-1)}-P_0^{(n-1)}\bigr)")],
 r'For a cubic at \(t=\tfrac12\) the shares are \(\tfrac18,\tfrac38,\tfrac38,\tfrac18\). With control heights \(0,2,2,0\) the first averages are \(1,2,1\), the next \(1.5,1.5\), and the point is at height \(1.5\), which agrees with \(\tfrac38\cdot2+\tfrac38\cdot2\). The last segment is level, so the curve is at its top.',
 r'3次曲線の \(t=\tfrac12\) では、割合は \(\tfrac18,\tfrac38,\tfrac38,\tfrac18\) です。制御点の高さが \(0,2,2,0\) なら、最初の平均は \(1,2,1\)、次は \(1.5,1.5\) で、点の高さは \(1.5\) です。これは \(\tfrac38\cdot2+\tfrac38\cdot2\) と一致します。最後の線分は水平なので、ここが曲線のいちばん高いところです。',
 r'The curve does not pass through the inner control points. Equal steps in \(t\) are not equal steps along the curve: the speed changes. Raising the degree gives more control points but each still moves the whole curve, which is why long curves are built from many low-degree pieces instead. The gap in the lower graph is measured from sampled points of the curve to the nearest side of its polygon.',
 r'曲線は、途中の制御点を通りません。\(t\) を等間隔に進めても、曲線の上では等間隔になりません。速さが変わるからです。次数を上げると制御点は増えますが、どの点も曲線全体を動かします。そのため長い曲線は、低い次数の切れ端をたくさんつないで作ります。下のグラフのずれは、曲線上にとった点から多角形の最も近い辺までの距離です。',
 'Why can a Bézier curve never leave the convex hull of its control points?','ベジエ曲線が制御点の凸包から出ないのはなぜですか？',
 r'Every step of the construction takes a point on a segment between two points that are already in the hull, and a convex set contains all such segments.',
 r'作図のどの段階でも、すでに凸包の中にある2点を結ぶ線分の上の点をとります。凸な集合は、そのような線分をすべて含みます。',
 [c('view','Show','表示',0,1,1,0,[['Averages at t','t での平均'],['Repeated halving','半分に切る']]),p('t',r'Fraction \(t\)',r'割合 \(t\)',0,1,0.01,0.4),c('n','Degree','次数',2,5,1,3,[['2','2'],['3','3'],['4','4'],['5','5']]),p('k','Halvings (second view)','切る回数（2番目の表示）',0,5,1,1)]),
L('sp-bspline',"2. The draftsman's strip, local control and knots",'2. 製図の帯、局所的な制御、節点',
 r"""A draftsman's spline is a flexible strip held by heavy ducks. Between two ducks nothing pushes on it, so its bending changes at a steady rate and its shape is a cubic. At each duck the pieces join with the same slope and the same bending.

Try: Drag one duck and watch the color along the strip. Then switch to the B-spline and drag a pin. Finally slide the gold knot on the graph to the middle.

Among all smooth curves through the same points, the strip takes the one that bends least, measured by \(\int s''^2\,dx\). The price is that everything is connected. Lift one duck and the whole strip shifts. The effect changes sign at every duck and shrinks by the factor \(2-\sqrt3\approx0.27\), so far away it is small but never zero.

The B-spline gives up passing through the points and gains local control. The curve is a sum of bumps, one for each control point, and each bump is nonzero on four spans only. Outside them the curve does not move at all. The bumps are positive and add to 1, so the curve is again a moving average of nearby control points.

Knots are the places where the cubic pieces join. When two knots meet, the second derivative is allowed to jump there. When three meet, so can the slope: the curve touches the control point and turns a corner. One curve can then hold both smooth stretches and sharp edges.""",
 r"""製図のスプラインは、重いおもりで押さえたしなやかな帯です。おもりとおもりの間では何も帯を押さないので、曲がりは一定の割合で変わり、形は3次式になります。おもりのところでは、両側の切れ端が同じ傾きと同じ曲がりでつながります。

試す：おもりを一つドラッグして、帯に沿った色の変化を見てください。次にBスプラインに切り替えて、ピンをドラッグしてください。最後に、グラフの金色の節点を中央まで動かしてください。

同じ点を通るなめらかな曲線のうち、帯は \(\int s''^2\,dx\) で測った曲がりが最も小さいものを選びます。その代わり、すべてがつながっています。おもりを一つ動かすと帯全体が動きます。影響はおもりを越えるたびに符号を変え、\(2-\sqrt3\approx0.27\) 倍に減ります。遠くでは小さくなりますが、0にはなりません。

Bスプラインは、点を通ることをあきらめる代わりに、局所的な制御を手に入れます。曲線は制御点ごとに一つずつある山の和で、どの山も四つの区間の上でしか0以外の値をとりません。その外では曲線はまったく動きません。山は負にならず、足すと1になるので、曲線はここでも近くの制御点の平均です。

節点は、3次式の切れ端がつながる場所です。二つの節点が重なると、そこで2階導関数がとぶことができます。三つ重なると傾きもとぶことができ、曲線は制御点に触れて角を作ります。こうして1本の曲線に、なめらかな部分と鋭い角の両方をもたせることができます。""",
 [('Strip between two ducks','おもりの間の帯',r"\begin{aligned}&M_{i-1}+4M_i+M_{i+1}\\&\quad=6(y_{i-1}-2y_i+y_{i+1})\end{aligned}"),
  ('Least bending','最小の曲がり',r"\int s''^2\,dx\ \le\int g''^2\,dx"),
  ('B-spline curve','Bスプライン曲線',r"s(x)=\sum_i c_i\,N_{i,3}(x)"),
  ('Cox and de Boor','コックスとド・ブーア',r"\begin{aligned}N_{i,p}(x)={}&\frac{x-u_i}{u_{i+p}-u_i}N_{i,p-1}(x)\\&{}+\frac{u_{i+p+1}-x}{u_{i+p+1}-u_{i+1}}N_{i+1,p-1}(x)\end{aligned}")],
 r'With evenly spaced knots a cubic bump has the value \(\tfrac23\) at its middle knot and \(\tfrac16\) at the two beside it. At a knot the curve therefore sits at \(\tfrac16c_{i-1}+\tfrac23c_i+\tfrac16c_{i+1}\). Control heights \(0,1,0\) give \(\tfrac23\) there. For the strip, ducks at heights \(0,1,0\) give exactly 1, and the neighbors overshoot below 0 beyond them.',
 r'節点が等間隔のとき、3次の山の値は中央の節点で \(\tfrac23\)、その両隣で \(\tfrac16\) です。したがって節点での曲線の高さは \(\tfrac16c_{i-1}+\tfrac23c_i+\tfrac16c_{i+1}\) です。制御点の高さが \(0,1,0\) なら、曲線の高さは \(\tfrac23\) です。帯の場合は、高さ \(0,1,0\) のおもりでちょうど1になり、その外側では0より下へ行き過ぎます。',
 r'\(\int s\'\'^2\,dx\) stands in for the true bending energy \(\int\kappa^2\,ds\) and is close to it while the slopes are small; a real strip bent steeply follows the elastica instead of a cubic. The ducks here move only across the board, at nine fixed positions along it. Their proportions and the thickness of the strip are chosen to be easy to see. The knot slider and the second view belong together: the strip always has its knots at the ducks.',
 r'\(\int s\'\'^2\,dx\) は本当の曲げエネルギー \(\int\kappa^2\,ds\) の代わりで、傾きが小さいときに近い値になります。急に曲げた本物の帯は、3次式ではなくエラスティカという曲線に従います。ここでのおもりは、板に沿った九つの決まった位置で、板を横切る向きにだけ動きます。おもりの形と帯の厚みは、見やすいように決めています。節点のスライダーは2番目の表示で働きます。帯の節点はいつもおもりの位置にあります。',
 'A designer wants to fix one bump on a long curve without disturbing the rest. Which kind of spline helps, and why?','長い曲線の1か所だけを直し、残りは変えたくありません。どちらのスプラインが役に立ち、それはなぜですか？',
 r'The B-spline. Each control point multiplies a basis function that vanishes outside four spans, so the rest of the curve stays exactly where it was. In the interpolating strip every point influences the whole curve.',
 r'Bスプラインです。各制御点が掛かる基底関数は四つの区間の外で0なので、残りの曲線は元の位置からまったく動きません。点を通る帯では、どの点も曲線全体に影響します。',
 [c('mode','Kind of spline','スプラインの種類',0,1,1,0,[['Strip held by ducks','おもりで押さえた帯'],['B-spline with control points','制御点をもつBスプライン']]),p('sel','Chosen point','選ぶ点',1,11,1,5),p('lift','Move it by','動かす量',-1,1,0.05,0.8),p('pinch','Knots pulled together (B-spline)','節点を寄せる（Bスプライン）',0,1,0.02,0)]),
L('sp-subdivision','3. From a cage to a smooth surface','3. 骨組みからなめらかな曲面へ',
 r"""Start with a coarse cage of four-sided faces. In each round put a new point in the middle of every face, a new point near the middle of every edge, and move every old point to a weighted average of itself and its neighbors. Every face becomes four. After a few rounds the mesh looks smooth, and in the limit it is.

Try: Step the rounds from 0 to 4 with the hand, dragging a fingertip on the way. Watch the colored beads: their number does not change.

Edwin Catmull and Jim Clark published this rule in 1978. Where the mesh is a regular grid, with four edges at every vertex, one round is exactly the splitting of a cubic B-spline surface, so the limit there is that surface and its curvature is continuous.

The beads mark the other vertices, where three, five or six edges meet. Each round adds only ordinary vertices, so the irregular ones stay few and drift apart. At those points the limit surface still has a tangent plane, but the curvature is not continuous there.

They cannot be avoided. Count the edges in two ways and Euler's formula gives \(\sum(4-n)=4\chi\) over all vertices. For any closed surface without holes \(\chi=2\) and the sum is 8, as for the eight corners of a cube. For a ring \(\chi=0\), and a perfectly regular cage exists.""",
 r"""四角形の面でできた粗い骨組みから始めます。1回ごとに、どの面にも中央に新しい点を置き、どの辺にも中ほどに新しい点を置き、もとの点は自分と隣の点の重み付き平均へ移します。面はどれも四つに分かれます。数回でなめらかに見えるようになり、極限では本当になめらかになります。

試す：手を選んで回数を0から4まで進め、途中で指先をドラッグしてください。色の付いた玉の数が変わらないことを確かめてください。

エドウィン・キャットマルとジム・クラークが1978年にこの規則を発表しました。どの頂点にも辺が4本集まる規則的な格子の部分では、1回の操作は3次Bスプライン曲面の分割とちょうど同じです。そこでの極限はその曲面で、曲率も連続です。

玉は、辺が3本、5本、6本集まる頂点の印です。1回ごとに加わるのは普通の頂点だけなので、不規則な頂点は少ないまま互いに離れていきます。そこでも極限の曲面には接平面がありますが、曲率は連続ではありません。

不規則な頂点は避けられません。辺を2通りに数えてオイラーの公式を使うと、すべての頂点についての和は \(\sum(4-n)=4\chi\) です。穴のない閉じた曲面では \(\chi=2\) なので和は8で、立方体の八つの角がその例です。輪では \(\chi=0\) なので、完全に規則的な骨組みを作れます。""",
 [('Face point','面の点',r"F=\tfrac14(V_1+V_2+V_3+V_4)"),
  ('Edge point','辺の点',r"E=\tfrac14(V_1+V_2+F_1+F_2)"),
  ('Old point with n edges','辺がn本のもとの点',r"V'=\frac{\overline F+2\overline M+(n-3)V}{n}"),
  ('Irregular points','不規則な点',r"\sum_{\text{vertices}}(4-n)=4\chi")],
 r"A cube has 8 vertices, 12 edges and 6 faces. One round gives \(8+12+6=26\) vertices and 24 faces, two rounds 98 vertices and 96 faces. The eight corners keep three edges each, and \(8\,(4-3)=8=4\cdot2\). Each corner ends exactly halfway between where it began and the center of the cube.",
 r"立方体には頂点が8、辺が12、面が6あります。1回で頂点は \(8+12+6=26\)、面は24になり、2回で頂点は98、面は96になります。八つの角は辺が3本のままで、\(8\,(4-3)=8=4\cdot2\) です。どの角も、はじめの位置と立方体の中心のちょうど中間に行き着きます。",
 r'\(\overline F\) is the average of the new face points around the vertex and \(\overline M\) the average of the midpoints of its edges, not of the new edge points. The surface shrinks away from its cage, as a B-spline does. The hand is a simplified model with 34 irregular points, not an anatomical one. Finished models also use creases, a rule for edges that should stay sharp, which is left out here.',
 r'\(\overline F\) は頂点のまわりの新しい面の点の平均で、\(\overline M\) は辺の中点の平均です。新しい辺の点の平均ではありません。曲面はBスプラインと同じように骨組みの内側へ縮みます。手は34個の不規則な点をもつ簡単な模型で、解剖学的なものではありません。実際の模型では、鋭く残したい辺のための折り目の規則も使いますが、ここでは省いています。',
 'Why does the number of irregular vertices never grow?','不規則な頂点の数が増えないのはなぜですか？',
 r'In a mesh of quadrilaterals every new face point has four edges, one to each side of its face, and every new edge point has four, two along the old edge and one into each neighboring face. Old points keep the number they had.',
 r'四角形の網では、新しい面の点からはその面の四つの辺へ1本ずつ、計4本の辺が出ます。新しい辺の点からは、もとの辺に沿って2本、両側の面へ1本ずつ、やはり4本の辺が出ます。もとの点の本数は変わりません。',
 [c('cage','Cage','骨組み',0,2,1,2,[['Cube','立方体'],['Ring','輪'],['Hand','手']]),p('rounds','Rounds of averaging','平均をとる回数',0,4,1,2)])])
