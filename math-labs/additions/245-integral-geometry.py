# Addition by hand: integral geometry (exec'd by build.py). All three labs are 3D with graphs beside them.
add_expansion('integral-geometry','Integral geometry: measuring with random lines','積分幾何：でたらめな直線で測る',r"""Throw a needle on a boarded floor and count how often it lands across a seam. The answer contains \(\pi\), and it contains the length of the needle, so counting has measured a length. Integral geometry makes this exact: it measures curves, surfaces and solids by asking how often random lines meet them.

The word random needs care. A line in the plane is fixed by the direction \(\theta\) of its normal and its distance \(p\) from the origin, and the measure \(dp\,d\theta\) is, up to a factor, the only one that no translation or rotation changes. With it, every line is as likely as every other, and the results depend on the figure alone.

One idea carries the whole subject. Averages add, even when the things averaged depend on each other. Cut a curve into short straight pieces: each contributes to the expected number of crossings in proportion to its length, so the whole curve does too, however it is bent. The same step for small patches of a surface gives Cauchy's theorem on shadows and Crofton's formula in space.

These counts are used in earnest. A pathologist estimates the surface of a membrane from a slice by counting where it meets a grid of lines, and a renderer estimates area by casting rays. The experiments drop wires on a floor, tumble a solid in a beam of light, and push random rods through a knot.""",r"""板張りの床に針を投げ、継ぎ目をまたいだ回数を数えます。答えには \(\pi\) が現れ、針の長さも現れます。つまり、数えることで長さを測ったのです。積分幾何はこれを正確な理論にします。でたらめな直線が何回出会うかを数えて、曲線や曲面や立体を測ります。

「でたらめ」という言葉には注意がいります。平面の直線は、法線の向き \(\theta\) と原点からの距離 \(p\) で決まります。測度 \(dp\,d\theta\) は、平行移動しても回転しても変わらない、定数倍を除いてただ一つの測度です。これを使えばどの直線も同じ重みになり、結果は図形だけで決まります。

この分野全体を支える考えは一つです。平均は、互いに関係のある量であっても足し合わせることができます。曲線を短いまっすぐな切れ端に分けると、それぞれが交点の平均個数に長さに比例した分だけ寄与します。したがって、どう曲がっていても曲線全体で長さに比例します。曲面の小さな面について同じことをすると、影についてのコーシーの定理と、空間でのクロフトンの公式が得られます。

こうした計数は実際に使われています。病理学では、切片の上で膜が格子の線と出会う点を数えて膜の面積を見積もります。画像生成では、光線を飛ばして面積を見積もります。ここでの実験では、針金を床に落とし、立体を光の中で転がし、でたらめな棒を結び目に通します。""",'geometry','Double integrals, averages of random quantities, sine and cosine, dot products','二重積分、確率的な量の平均、正弦と余弦、内積','R. Schneider and W. Weil · Stochastic and Integral Geometry (Springer, 2008)','https://link.springer.com/book/10.1007/978-3-540-78859-1',[
L('ig-buffon','1. Needles, noodles and the number pi','1. 針と麺と円周率',
 r"""A floor is made of boards of width \(d\). Drop a wire of length \(\ell\) on it, at a random place and in a random direction, and count the seams it crosses. Over many throws the average settles on \(2\ell/\pi d\), and it does so for a straight needle, a bent wire, a wavy noodle and a ring.

Try: Switch between the four shapes and watch the bars change while the orange mean stays put. Then make the ring exactly one board wide, \(\ell/d=3.14\).

For a short needle the average is a probability, since such a needle crosses once or not at all. If it makes the angle \(\theta\) with the direction across the boards, it covers a width \(\ell|\cos\theta|\), and it crosses a seam with probability \(\ell|\cos\theta|/d\). The mean of \(|\cos\theta|\) over all directions is \(2/\pi\), which is where \(\pi\) comes from.

For any other wire no new integral is needed. Think of it as many tiny needles joined end to end. Where one piece lands says a lot about where its neighbor lands, but the average of a sum is the sum of the averages all the same, so only the total length counts. Joseph-Émile Barbier used this argument in 1860.

The ring makes the constant plain. A ring of diameter \(d\) has length \(\pi d\) and meets the seams exactly twice wherever it falls. So a length of \(\pi d\) is worth 2 crossings, and a length of \(\ell\) is worth \(2\ell/\pi d\).""",
 r"""床は幅 \(d\) の板でできています。長さ \(\ell\) の針金を、でたらめな場所へ、でたらめな向きに落とし、横切った継ぎ目を数えます。何度も投げると、平均は \(2\ell/\pi d\) に落ち着きます。まっすぐな針でも、折れた針金でも、波打つ麺でも、輪でも同じです。

試す：四つの形を切り替え、棒の分布が変わっても橙色の平均が動かないことを確かめてください。次に輪を選び、直径が板1枚分になる \(\ell/d=3.14\) にしてください。

短い針では、横切るのは1回か0回なので、平均はそのまま確率です。針が板を横切る方向と角 \(\theta\) をなすとき、針がおおう幅は \(\ell|\cos\theta|\) で、継ぎ目を横切る確率は \(\ell|\cos\theta|/d\) です。あらゆる向きについての \(|\cos\theta|\) の平均は \(2/\pi\) で、ここから \(\pi\) が現れます。

ほかの形の針金でも、新しい積分はいりません。小さな針をたくさんつないだものと考えます。一つの切れ端が落ちた場所は隣の切れ端の場所をほぼ決めてしまいますが、それでも和の平均は平均の和です。効くのは全体の長さだけです。ジョゼフ・エミール・バルビエが1860年にこの議論を使いました。

輪を見ると定数の意味がはっきりします。直径 \(d\) の輪の長さは \(\pi d\) で、どこに落ちても継ぎ目とちょうど2回交わります。長さ \(\pi d\) が2回分なので、長さ \(\ell\) は \(2\ell/\pi d\) 回分です。""",
 [('Crossings per throw','1回あたりの交差',r"\mathbb E[N]=\frac{2\ell}{\pi d}"),
  ('Short needle','短い針',r"\begin{aligned}P&=\frac1{2\pi}\int_0^{2\pi}\frac{\ell|\cos\theta|}{d}\,d\theta\\&=\frac{2\ell}{\pi d}\qquad(\ell\le d)\end{aligned}"),
  ('Averages add','平均は足せる',r"\mathbb E\Bigl[\sum_iN_i\Bigr]=\sum_i\mathbb E[N_i]"),
  ('Pi from a count','回数から円周率',r"\pi\approx\frac{2\ell}{d}\cdot\frac{\text{throws}}{\text{crossings}}")],
 r'A needle \(1.5\) boards long crosses \(2(1.5)/\pi\approx0.955\) seams per throw. In 480 throws expect about 458 crossings. A noodle of the same length cooked into a wavy shape has the same expected count, although it can cross three or four seams at once and more often crosses none.',
 r'板の幅の \(1.5\) 倍の長さの針は、1回の投下で平均 \(2(1.5)/\pi\approx0.955\) 本の継ぎ目を横切ります。480回投げれば、およそ458回の交差が見込まれます。同じ長さの波打った麺でも、期待される回数は同じです。ただし、一度に3本や4本を横切ることもあれば、1本も横切らないことも増えます。',
 r'The average is exact, but one experiment is not: after \(n\) throws the error is about the spread of one throw divided by \(\sqrt n\), so ten times the accuracy costs a hundred times the throws. This is a poor way to compute \(\pi\) and a good way to measure lengths. The four shapes are dropped with the same places and directions, so their curves are not independent. In the figure each piece rests on the ones below it, which tilts it slightly; crossings are counted from its outline on the floor plan.',
 r'平均の式は正確ですが、1回の実験の値はそうではありません。\(n\) 回投げたときの誤差は、1回分のばらつきを \(\sqrt n\) で割った程度です。精度を10倍にするには100倍の投下がいります。\(\pi\) を計算する方法としては効率が悪く、長さを測る方法としては優れています。四つの形は同じ場所と向きに落としているので、四本の曲線は互いに独立ではありません。図では、後から落ちたものが下のものに乗って少し傾きます。交差は、床を真上から見た形で数えています。',
 'Why does bending the needle not change the expected number of crossings?','針を曲げても交差の平均回数が変わらないのはなぜですか？',
 r'Split it into short straight pieces. The expected count of each piece is proportional to its length and does not depend on where it is or which way it points. Expectations add even when the pieces are rigidly joined, so the total depends only on the total length.',
 r'短いまっすぐな切れ端に分けます。それぞれの平均回数は長さに比例し、位置や向きにはよりません。切れ端が固くつながっていても平均は足し合わせられるので、全体の平均は全体の長さだけで決まります。',
 [c('shape','Shape of the wire','針金の形',0,3,1,0,[['Straight needle','まっすぐな針'],['Bent wire','折れた針金'],['Noodle','麺'],['Ring','輪']]),p('len',r'Length \(\ell/d\), in board widths',r'長さ \(\ell/d\)（板の幅を1とする）',0.2,3.2,0.02,1.5),p('k','Handfuls of 40 thrown so far','これまでに投げた回数（1回40個）',1,100,1,12)]),
L('ig-cauchy','2. The average shadow','2. 平均の影',
 r"""Hold a solid in a beam of parallel light and look at the shadow it throws straight down. Its area depends on how the solid is turned. Average over all positions, and for every convex solid the result is one quarter of its surface area.

Try: Drag the gold knob and look for the smallest and the largest shadow of the cube. Then choose the L-shaped block, which is not convex.

The proof takes one small face at a time. A face of area \(dA\) whose normal makes the angle \(\beta\) with the light casts a shadow of area \(|\cos\beta|\,dA\). Over all directions the mean of \(|\cos\beta|\) is \(1/2\). Each point of the shadow of a convex solid is covered twice, once by a lit face and once by a dark one, so the shadow is half the sum, and the mean is \(\tfrac12\cdot\tfrac12S\).

Cauchy found this in the 1830s and 1840s, and it is a way to measure what is hard to reach. The surface area of an irregular convex grain, or its scattering cross-section when it tumbles at random in air, follows from pictures of its shadow.

A dent changes the count. A ray that enters the L-shaped block twice crosses four faces but still darkens a single point. The shadow then misses part of the sum, and its average is smaller than \(S/4\).""",
 r"""立体を平行な光の中に置き、真下に落ちる影を見ます。影の面積は立体の向きで変わります。ところが、あらゆる向きについて平均すると、凸な立体ではいつでも表面積の4分の1になります。

試す：金色のつまみをドラッグして、立方体の影が最も小さくなる向きと最も大きくなる向きを探してください。次に、凸でないL字形のブロックを選んでください。

証明では、小さな面を一つずつ考えます。面積 \(dA\) の面の法線が光と角 \(\beta\) をなすとき、その影の面積は \(|\cos\beta|\,dA\) です。あらゆる向きについての \(|\cos\beta|\) の平均は \(1/2\) です。凸な立体の影の各点は、光の当たる面と当たらない面で二重におおわれるので、影の面積は和の半分です。したがって平均は \(\tfrac12\cdot\tfrac12S\) になります。

コーシーは1830年代から1840年代にこれを見つけました。この定理は、直接測りにくいものを測る方法になります。不規則な凸の粒の表面積や、空気中ででたらめに回りながら落ちる粒の断面積が、影の写真から求められます。

へこみがあると数え方が変わります。L字形のブロックに2回入る光線は面を4回横切りますが、暗くする点は一つだけです。影は和の一部を取りこぼし、その平均は \(S/4\) より小さくなります。""",
 [('Shadow of a convex solid','凸な立体の影',r"A(\mathbf u)=\frac12\int_{\partial K}|\mathbf u\cdot\mathbf n|\,dA"),
  ('Mean of the cosine','余弦の平均',r"\begin{aligned}\overline{|\cos\beta|}&=\int_0^{\pi/2}\cos\beta\,\sin\beta\,d\beta\\&=\tfrac12\end{aligned}"),
  ("Cauchy's theorem",'コーシーの定理',r"\overline{A}=\frac{S}{4}")],
 r'A cube of side \(a=1.35\) has \(S=6a^2=10.94\), so its mean shadow is \(2.73\). Face on, the shadow is a square of area \(a^2=1.82\), the smallest. With a corner toward the lamp it is a regular hexagon of area \(\sqrt3\,a^2=3.16\), the largest. A ball is the easy case: its shadow is always \(\pi r^2\), a quarter of \(4\pi r^2\).',
 r'一辺 \(a=1.35\) の立方体では \(S=6a^2=10.94\) なので、影の平均は \(2.73\) です。面を光に向けると、影は面積 \(a^2=1.82\) の正方形で最小です。頂点を光に向けると、影は面積 \(\sqrt3\,a^2=3.16\) の正六角形で最大です。球ならすぐにわかります。影はいつでも \(\pi r^2\) で、\(4\pi r^2\) の4分の1です。',
 r'The average is over all rotations with equal weight, not over the ways a solid comes to rest on a table. The rays are parallel, as from a lamp very far away; a nearby lamp throws larger shadows. In the plane the constant is different: the mean width of a convex figure is its perimeter divided by \(\pi\).',
 r'平均は、すべての回転を同じ重みで数えたものです。机の上に置いたときの置き方についての平均ではありません。光線は、非常に遠い光源から来るような平行線です。近くの光源では影が大きくなります。平面では定数が変わり、凸な図形の幅の平均は周の長さを \(\pi\) で割ったものです。',
 'A convex stone tumbles at random and its shadows average 7 square centimeters. What is its surface area?','凸な石がでたらめに回り、影の平均は 7 平方センチメートルでした。表面積はいくつですか？',
 r"By Cauchy's theorem \(S=4\overline A=28\) square centimeters. If the stone has dents, its true surface area is larger than this.",
 r'コーシーの定理から \(S=4\overline A=28\) 平方センチメートルです。へこみのある石なら、本当の表面積はこれより大きくなります。',
 [c('solid','Solid','立体',0,4,1,0,[['Cube','立方体'],['Brick','れんが'],['Tetrahedron','正四面体'],['Cylinder','円柱'],['L-block','L字形']]),p('n','Random positions averaged','平均した向きの数',1,2000,1,300)]),
L('ig-crofton','3. Length and area by counting','3. 数えて長さと面積を測る',
 r"""Turn Buffon's game around. Keep the figure still and throw the lines. The length of a plane curve is proportional to the average number of times a random line crosses it, and the surface of a solid is proportional to the average number of times a random line pierces it.

Try: Drag the gold points until the plane curve is badly tangled, then compare the counted length with the true one. Change the solid from the knot to the ball.

In the plane, choose the lines uniformly among all that meet a disc of radius \(R\). A line is given by \(\theta\) and \(p\) with \(|p|\le R\), and Crofton's formula says that the integral of the number of crossings over \(dp\,d\theta\) is twice the length. Dividing by the measure of all the lines, \(2\pi R\), gives \(L=\pi R\,\overline n\).

In space, take the lines that meet a ball of radius \(R\). The same argument for small patches gives \(S=2\pi R^2\,\overline n\). The lines also carry the volume: each spends some length inside the solid, and \(\pi R^2\) times the average of that length is \(V\).

Two consequences follow at once. A convex body inside another convex body is hit by a random line through the outer one with probability \(S_{\text{in}}/S_{\text{out}}\). And the mean length of a random chord of a convex body is \(4V/S\), a formula used in acoustics and in reactor physics.""",
 r"""ビュフォンの遊びを逆にして、図形を止め、直線の方を投げます。平面曲線の長さは、でたらめな直線が曲線と交わる回数の平均に比例します。立体の表面積は、でたらめな直線が表面を貫く回数の平均に比例します。

試す：金色の点をドラッグして平面曲線をひどくもつれさせ、数えた長さと真の長さを比べてください。立体を結び目から球に変えてみてください。

平面では、半径 \(R\) の円板と交わる直線の中から一様に選びます。直線は \(\theta\) と \(|p|\le R\) を満たす \(p\) で決まり、クロフトンの公式によれば、交点の数を \(dp\,d\theta\) で積分すると長さの2倍になります。直線全体の測度 \(2\pi R\) で割ると \(L=\pi R\,\overline n\) です。

空間では、半径 \(R\) の球と交わる直線をとります。小さな面について同じ議論をすると \(S=2\pi R^2\,\overline n\) となります。直線は体積も教えてくれます。どの直線もある長さだけ立体の中を通り、その平均に \(\pi R^2\) を掛けると \(V\) です。

ここから二つのことがすぐにわかります。凸な立体の中に別の凸な立体があるとき、外側を通るでたらめな直線が内側にも当たる確率は \(S_{\text{in}}/S_{\text{out}}\) です。また、凸な立体のでたらめな弦の長さの平均は \(4V/S\) です。この式は音響学や原子炉物理で使われています。""",
 [("Crofton's formula",'クロフトンの公式',r"\int_0^{\pi}\!\int_{-\infty}^{\infty}n(p,\theta)\,dp\,d\theta=2L"),
  ('Length from a count','回数から長さ',r"L=\pi R\,\overline n"),
  ('Surface from a count','回数から表面積',r"S=2\pi R^2\,\overline n"),
  ('Volume from chords','弦から体積',r"V=\pi R^2\,\overline{\ell}_{\text{inside}}"),
  ('Mean chord','弦の平均',r"\overline{c}=\frac{4V}{S}")],
 r'With \(R=2\), a circle of radius 1 has \(L=2\pi\), so a random line crosses it \(L/\pi R=1\) time on average: half of the lines miss it and half cross it twice. A ball of radius 1 has \(S=4\pi\) and is pierced \(4\pi/8\pi=0.5\) times on average, so it is hit by one line in four, the ratio of the two surfaces.',
 r'\(R=2\) のとき、半径1の円は \(L=2\pi\) なので、でたらめな直線は平均 \(L/\pi R=1\) 回交わります。直線の半分は外れ、半分は2回交わります。半径1の球は \(S=4\pi\) なので、平均 \(4\pi/8\pi=0.5\) 回貫かれます。つまり4本に1本が当たり、これは二つの表面積の比です。',
 r'The lines must be chosen with the invariant measure. Joining two random points of the circle, or taking a random point and a random direction through it, gives other distributions and other averages: this is the paradox of Bertrand. A rod that only touches the surface has probability zero and does not matter. The true values in the readout come from the formulas for a ball, a ring and a tube of constant radius about a closed curve.',
 r'直線は、不変な測度に従って選ばなければなりません。円周上のでたらめな2点を結んだり、でたらめな点を通るでたらめな向きの直線をとったりすると、分布も平均も変わります。これがベルトランの逆説です。表面にちょうど接する棒は確率0なので影響しません。読み取り欄の真の値は、球、輪、閉曲線のまわりの一定の太さの管についての公式から求めています。',
 'A closed convex curve lies inside a circle twice as long. What fraction of the random lines that meet the circle also meet the curve?','閉じた凸な曲線が、長さが2倍の円の中にあります。円と交わるでたらめな直線のうち、曲線とも交わるのはどれだけですか？',
 r'Half. A line that meets a convex curve crosses it twice, so the measure of the lines that meet it is \(\tfrac12\cdot2L=L\). The ratio of the measures is the ratio of the lengths.',
 r'半分です。凸な曲線に当たる直線は2回交わるので、当たる直線の測度は \(\tfrac12\cdot2L=L\) です。測度の比は長さの比になります。',
 [c('body','Solid','立体',0,2,1,2,[['Ball','球'],['Ring','輪'],['Knotted tube','結び目の管']]),p('size','Thickness of the solid','立体の太さ',0.4,1,0.05,0.9),p('n','Random lines thrown','投げた直線の数',5,4000,5,800)])])
