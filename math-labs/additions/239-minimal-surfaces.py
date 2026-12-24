# Addition by hand: minimal surfaces (exec'd by build.py). All three labs are 3D.
add_expansion('minimal-surfaces','Minimal surfaces: soap films and the gyroid','極小曲面：石けん膜とジャイロイド',r"""Dip a bent wire into soapy water and lift it out. The film that spans it pulls itself as tight as it can, and because its energy is proportional to its area, it settles where no small push can make the area smaller to first order. Pushing a surface along its unit normal by a small amount \(\varphi\) changes its area by \(-2\int\varphi H\,dA\), where \(H\) is the mean curvature, so the film must have \(H=0\) everywhere. A surface with \(H=0\) is called minimal.

Zero mean curvature does not mean flat. It means that the two principal curvatures cancel, \(\kappa_1=-\kappa_2\): at each point the surface bends up in one direction exactly as much as it bends down across it, so every point is a saddle and the Gaussian curvature \(K=-\kappa_1^2\) is never positive. Lagrange found the equation in 1762. The plane was the only solution known until Meusnier noticed in 1776 that the catenoid, a catenary turned round its axis, and the helicoid, the surface of a spiral ramp, satisfy it too.

In coordinates that preserve angles, the three position functions of a minimal surface are harmonic, which makes each of them the real part of a holomorphic function. Weierstrass turned this into a recipe in 1866: two complex functions \(f\) and \(g\) in, one minimal surface out, and every minimal surface arises this way. The recipe has a dial built in. Multiplying \(f\) by \(e^{i\theta}\) bends the surface without stretching it and without turning a single tangent plane.

The strangest members of the family fill space. In the 1860s Schwarz built minimal surfaces that repeat in three directions like a crystal, dividing space into two interlocking tunnel systems. In 1970 Alan Schoen, at NASA, found another, the gyroid, by turning the dial \(\theta\) on Schwarz's surface to an angle near \(38^\circ\). It has since been seen in soaps, in block copolymers and in the wing scales of green butterflies, whose color comes from a gyroid of period about a third of a micrometer.

The experiments bend a catenoid into a helicoid, build four surfaces from a painted disc, and cut open a cube of the three classical periodic surfaces.""",r"""曲げた針金を石けん水につけて引き上げます。張った膜はできるだけ縮もうとし、エネルギーは面積に比例するので、少し押しても 1 次の近似で面積が減らないところに落ち着きます。曲面を単位法線に沿って小さな量 \(\varphi\) だけ押すと、面積の変化は \(-2\int\varphi H\,dA\) です。\(H\) は平均曲率なので、膜はいたるところ \(H=0\) を満たさなければなりません。\(H=0\) の曲面を極小曲面といいます。

平均曲率が 0 でも平らとは限りません。2 つの主曲率が打ち消し合う、つまり \(\kappa_1=-\kappa_2\) ということです。各点で曲面は、ある方向に上へ曲がるのと同じだけ、それと直交する方向に下へ曲がります。どの点も鞍になっていて、ガウス曲率 \(K=-\kappa_1^2\) は正になりません。この方程式は 1762 年にラグランジュが見つけました。解として知られていたのは平面だけでしたが、1776 年にムーニエが、懸垂線を軸のまわりに回したカテノイドと、らせんの坂道の面であるヘリコイドも解であることに気づきました。

角を保つ座標をとると、極小曲面の 3 つの座標関数は調和関数になり、それぞれが正則関数の実部になります。ワイエルシュトラスは 1866 年にこれを処方にしました。2 つの複素関数 \(f\) と \(g\) を入れると極小曲面が 1 つ出てきて、すべての極小曲面がこうして得られます。この処方にはつまみが付いています。\(f\) に \(e^{i\theta}\) を掛けると、曲面は伸び縮みせず、接平面を 1 枚も回さずに曲がります。

なかでも不思議なのは空間を満たす曲面です。1860 年代にシュワルツは、結晶のように 3 方向に繰り返し、空間をかみ合った 2 つのトンネル網に分ける極小曲面を作りました。1970 年に NASA のアラン・シェーンは、シュワルツの曲面でつまみ \(\theta\) を約 \(38^\circ\) に回して、もう 1 つの曲面ジャイロイドを見つけました。その後、石けんやブロック共重合体の中に、また緑色の蝶の鱗粉にも見つかっています。鱗粉の色は、周期が約 3 分の 1 マイクロメートルのジャイロイドが生み出しています。

ここでの実験では、カテノイドをヘリコイドへ曲げ、模様を塗った円板から 4 つの曲面を作り、古典的な 3 つの周期曲面の立方体を切り開きます。""",'geometry','Curves and surfaces in space: first and second fundamental forms, principal, mean and Gaussian curvature; holomorphic functions and contour integrals; the first variation of an integral','空間内の曲線と曲面（第一・第二基本形式、主曲率、平均曲率、ガウス曲率）、正則関数と線積分、積分の第 1 変分','D. Hoffman and H. Karcher · Complete embedded minimal surfaces of finite total curvature','https://arxiv.org/abs/math/9508213',[
L('ms-associate','1. The catenoid that unrolls into a helicoid','1. ほどけてヘリコイドになるカテノイド',
 r"""A soap film stretched between two rings is a piece of a catenoid. Slit it along one meridian and it can be bent, all the way, into a piece of a helicoid. At every moment on the way it is a minimal surface, no length on it changes, and no tangent plane turns.

Try: Press Bend it, or drag the end of the neck ribbon, and watch one painted square and one steel pin.

Both surfaces come from one formula. With \(u\) the angle round the axis and \(v\) the distance measured by the catenary parameter, put \(X_\theta=\cos\theta\,X_{\text{cat}}+\sin\theta\,X_{\text{hel}}\). The two pieces are harmonic conjugates, like the real and imaginary parts of a holomorphic function: \(\partial_uX_{\text{hel}}=\partial_vX_{\text{cat}}\) and \(\partial_vX_{\text{hel}}=-\partial_uX_{\text{cat}}\). So the partial derivatives of \(X_\theta\) are those of the catenoid rotated by \(\theta\) inside the same tangent plane.

A rotation changes neither lengths nor angles nor the plane itself. That is why the metric is \(\cosh^2v\,(du^2+dv^2)\) for every \(\theta\), why the small squares cut by equal steps in \(u\) and \(v\) stay squares of the same size, and why the pins keep pointing where they pointed. By Gauss's theorem the curvature \(K\), which the metric determines, cannot change either.

What does change is the direction in which the surface bends. The normal curvature in the direction \(\varphi\) is \(-\cos(2\varphi+\theta)/\cosh^2v\): the same wave for every \(\theta\), moved sideways. On the catenoid the painted lines are the directions of greatest and least curvature. On the helicoid they are the directions of none, and the lines across the strip have become the straight rulings of the ramp.

The circular neck, of length \(2\pi\), has nowhere to go but up: it opens into a helix of radius \(\cos\theta\) that climbs \(2\pi\sin\theta\), and ends as a straight segment of the axis.""",
 r"""2 つの輪の間に張った石けん膜はカテノイドの一部です。母線に沿って 1 か所切ると、ヘリコイドの一部になるまで曲げていくことができます。途中のどの瞬間も極小曲面であり、曲面上の長さは変わらず、接平面も回りません。

試す：「曲げる」を押すか、首のリボンの端をドラッグして、塗られた正方形 1 つと鋼のピン 1 本に注目してください。

2 つの曲面は 1 つの式から出てきます。軸のまわりの角を \(u\)、懸垂線のパラメータを \(v\) として \(X_\theta=\cos\theta\,X_{\text{cat}}+\sin\theta\,X_{\text{hel}}\) とおきます。2 つは調和共役です。正則関数の実部と虚部のように、\(\partial_uX_{\text{hel}}=\partial_vX_{\text{cat}}\)、\(\partial_vX_{\text{hel}}=-\partial_uX_{\text{cat}}\) が成り立ちます。そのため \(X_\theta\) の偏微分は、カテノイドの偏微分を同じ接平面の中で \(\theta\) だけ回したものになります。

回転は長さも角も平面そのものも変えません。だから計量はどの \(\theta\) でも \(\cosh^2v\,(du^2+dv^2)\) であり、\(u\) と \(v\) を等間隔に区切った小さな正方形は同じ大きさの正方形のままで、ピンは同じ向きを指し続けます。ガウスの定理により、計量で決まる曲率 \(K\) も変わりません。

変わるのは曲面が曲がる方向です。方向 \(\varphi\) の法曲率は \(-\cos(2\varphi+\theta)/\cosh^2v\) で、どの \(\theta\) でも同じ波が横にずれるだけです。カテノイドでは塗られた線が曲率の最大と最小の方向です。ヘリコイドでは法曲率 0 の方向になり、帯を横切る線は坂道のまっすぐな母線になります。

長さ \(2\pi\) の円形の首は、上へ向かうほかありません。半径 \(\cos\theta\) で \(2\pi\sin\theta\) だけ上るらせんに開き、最後は軸上の線分になります。""",
 [('The family','曲面の族',r"\begin{aligned}X_\theta&=\cos\theta\begin{pmatrix}\cosh v\cos u\\\cosh v\sin u\\v\end{pmatrix}\\&\quad{}+\sin\theta\begin{pmatrix}\sinh v\sin u\\-\sinh v\cos u\\u\end{pmatrix}\end{aligned}"),
  ('Metric, for every \\(\\theta\\)','計量（どの \\(\\theta\\) でも）',r"ds^2=\cosh^2v\,(du^2+dv^2)"),
  ('Normal, for every \\(\\theta\\)','法線（どの \\(\\theta\\) でも）',r"N=\frac{(\cos u,\ \sin u,\ -\sinh v)}{\cosh v}"),
  ('Curvatures','曲率',r"\begin{aligned}H&=0\\K&=-\frac1{\cosh^4v}\end{aligned}"),
  ('Normal curvature','法曲率',r"\kappa_n(\varphi)=-\frac{\cos(2\varphi+\theta)}{\cosh^2v}")],
 r"Take \(\theta=60^\circ\) and look at the neck, \(v=0\). It has become a helix of radius \(\cos60^\circ=\tfrac12\) that climbs \(2\pi\sin60^\circ\approx5.44\). Its length is \(\sqrt{(2\pi\cdot\tfrac12)^2+(2\pi\cdot0.866)^2}=2\pi\), the length of the original circle. The curvature along it is \(K=-1\) before, during and after.",
 r"\(\theta=60^\circ\) で首 \(v=0\) を見ます。半径 \(\cos60^\circ=\tfrac12\) で \(2\pi\sin60^\circ\approx5.44\) だけ上るらせんになっています。長さは \(\sqrt{(2\pi\cdot\tfrac12)^2+(2\pi\cdot0.866)^2}=2\pi\) で、もとの円の長さと同じです。首に沿った曲率は、曲げる前も途中も後も \(K=-1\) です。",
 r"Bending without stretching is special. A sphere cannot be bent at all while it stays closed and smooth, and a general surface that is bent keeps its metric but turns its normals. Bonnet showed that a minimal surface can always be bent so that it stays minimal, and the family \(X_\theta\) is that bending. At \(\theta=180^\circ\) the strip is the mirror image of the catenoid through the origin.",
 r"伸び縮みなしに曲げられるのは特別なことです。閉じた滑らかな球面は、そのままではまったく曲げられません。一般の曲面を曲げると計量は保たれますが法線は回ります。ボネは、極小曲面なら極小のまま曲げられることを示しました。族 \(X_\theta\) がその曲げ方です。\(\theta=180^\circ\) では、帯はカテノイドを原点について反転した鏡像になります。",
 'Why does the Gaussian curvature stay the same while the catenoid bends into the helicoid?','カテノイドがヘリコイドへ曲がるとき、ガウス曲率が変わらないのはなぜですか？',
 r"The metric \(\cosh^2v\,(du^2+dv^2)\) does not depend on \(\theta\), and by Gauss's Theorema Egregium the metric alone determines \(K\).",
 r"計量 \(\cosh^2v\,(du^2+dv^2)\) は \(\theta\) によらず、ガウスの驚異の定理により \(K\) は計量だけで決まるからです。",
 [p('theta',r'Bending angle \(\theta\) (°)',r'曲げる角 \(\theta\)（°）',0,180,1,38),p('u',r'Point: angle \(u\) (°)',r'点の角 \(u\)（°）',-180,180,5,130),p('v',r'Point: place across the strip',r'点の帯の幅方向の位置',-1,1,.05,-.3),p('cells',r'Squares on each side of the neck',r'首の両側の正方形の数',2,6,1,4)]),
L('ms-weierstrass','2. Any minimal surface from two complex functions','2. 2 つの複素関数から作る極小曲面',
 r"""Choose two functions of a complex variable, \(f\) and \(g\). Integrate three combinations of them, keep the real parts, and the point \((x_1,x_2,x_3)\) traces out a minimal surface. Every minimal surface, near any of its points, can be made this way.

Try: Drag the gold point in the disc, then pull the rim of the Enneper disc past \(r=1\) and past \(r=\sqrt3\).

The reason is a chain of three facts. In coordinates \(z=x+iy\) that preserve angles, \(H=0\) says that the position is harmonic. A harmonic function is the real part of a holomorphic one, so \(X=\operatorname{Re}\int(\phi_1,\phi_2,\phi_3)\,dz\) with \(\phi_j\) holomorphic. And preserving angles means \(\phi_1^2+\phi_2^2+\phi_3^2=0\), an equation that \(f\) and \(g\) solve once and for all.

The two functions have a geometric meaning. \(g\) is the normal vector: send the unit normal \(N\) to the plane by stereographic projection from the north pole and the result is \(g(z)\). So the disc, its image on the sphere of normals and the surface carry the same pattern of little squares, and the right angle between the ray and the circle through the gold point survives everywhere. \(f\) then sets the size, since lengths are stretched by \(\tfrac12|f|(1+|g|^2)\).

The sphere also tells how far a soap film can be trusted. Barbosa and do Carmo proved in 1976 that if the normals cover less than half the sphere, the film is stable: every small push increases its area. Enneper's disc reaches the half sphere at \(r=1\). Beyond that it is still minimal, with \(H=0\) everywhere, but a real film would snap away to one of two others that hang on the same wire. At \(r=\sqrt3\) the rim runs into itself.""",
 r"""複素変数の関数を 2 つ、\(f\) と \(g\) を選びます。それらの 3 つの組み合わせを積分して実部をとると、点 \((x_1,x_2,x_3)\) が極小曲面を描きます。どの極小曲面も、各点の近くではこうして作れます。

試す：円板の金色の点をドラッグしてください。次にエネパー曲面で円板の縁を \(r=1\)、さらに \(r=\sqrt3\) の先まで引いてください。

理由は 3 つの事実のつながりです。角を保つ座標 \(z=x+iy\) では、\(H=0\) は位置が調和関数であることを意味します。調和関数は正則関数の実部なので、正則な \(\phi_j\) を使って \(X=\operatorname{Re}\int(\phi_1,\phi_2,\phi_3)\,dz\) と書けます。そして角を保つことは \(\phi_1^2+\phi_2^2+\phi_3^2=0\) を意味し、\(f\) と \(g\) はこの方程式を一度に解いてくれます。

2 つの関数には幾何学的な意味があります。\(g\) は法線ベクトルです。単位法線 \(N\) を北極からの立体射影で平面に送ると \(g(z)\) になります。そのため円板、法線の球面上の像、曲面の 3 つに同じ小さな正方形の模様が現れ、金色の点を通る半直線と円の直角はどこでも保たれます。\(f\) は大きさを決めます。長さは \(\tfrac12|f|(1+|g|^2)\) 倍に伸びます。

球面は、石けん膜がどこまで安定かも教えてくれます。バルボーザとド・カルモは 1976 年に、法線が覆う範囲が半球より小さければ膜は安定で、どんな小さな押し方でも面積が増えることを証明しました。エネパーの円板は \(r=1\) で半球に達します。その先でもいたるところ \(H=0\) の極小曲面ですが、本物の膜は、同じ針金に張られた別の 2 つの膜のどちらかへ移ってしまいます。\(r=\sqrt3\) では縁が自分自身にぶつかります。""",
 [('Weierstrass formula','ワイエルシュトラスの公式',r"\begin{aligned}x_1&=\operatorname{Re}\!\int\tfrac12f(1-g^2)\,dz\\x_2&=\operatorname{Re}\!\int\tfrac i2f(1+g^2)\,dz\\x_3&=\operatorname{Re}\!\int fg\,dz\end{aligned}"),
  ('Metric','計量',r"ds=\tfrac12|f|\,(1+|g|^2)\,|dz|"),
  ('Normal','法線',r"N=\frac{(2\operatorname{Re}g,\ 2\operatorname{Im}g,\ |g|^2-1)}{|g|^2+1}"),
  ('Gaussian curvature','ガウス曲率',r"K=-\left(\frac{4|g'|}{|f|\,(1+|g|^2)^2}\right)^{\!2}"),
  ("Enneper's surface",'エネパー曲面',r"X=\operatorname{Re}\!\left(z-\tfrac{z^3}3,\ iz+\tfrac{iz^3}3,\ z^2\right)")],
 r"For Enneper's surface \(f=2\), \(g=z\). At \(z=\pm i\sqrt3\) the first coordinate is \(0\), the second is \(\mp(\sqrt3-3\sqrt3/3)=0\) and the third is \(-3\): two points of the rim \(|z|=\sqrt3\) land on the same spot. The normals over \(|z|\le r\) cover the area \(4\pi r^2/(1+r^2)\), which is \(3\pi\) there and exactly \(2\pi\) at \(r=1\).",
 r"エネパー曲面では \(f=2\)、\(g=z\) です。\(z=\pm i\sqrt3\) では、第 1 座標は \(0\)、第 2 座標は \(\mp(\sqrt3-3\sqrt3/3)=0\)、第 3 座標は \(-3\) で、縁 \(|z|=\sqrt3\) の 2 点が同じ場所に来ます。\(|z|\le r\) の法線が覆う面積は \(4\pi r^2/(1+r^2)\) で、ここでは \(3\pi\)、\(r=1\) ではちょうど \(2\pi\) です。",
 r"Minimal means that area is stationary, not that it is smallest; the shaded range of the graph shows minimal surfaces that no soap film can hold. The theorem on half the sphere is sufficient, not necessary, as the catenoid shows. On a domain with a hole, such as the annulus, the integrals must also have no real period round the hole, or the surface does not close up. The surfaces are scaled to fit the frame, so their sizes cannot be compared with one another.",
 r"極小とは面積が停留しているという意味で、最小という意味ではありません。グラフの色を付けた範囲は、石けん膜では保てない極小曲面です。半球の定理は十分条件で、必要条件ではありません。カテノイドがその例です。円環のように穴のある定義域では、穴を一周する積分の実部が 0 でなければ曲面は閉じません。曲面は枠に収まるように縮尺しているので、互いの大きさは比べられません。",
 r'What does the function \(g\) say about the surface?',r'関数 \(g\) は曲面の何を表していますか？',
 r"It is the Gauss map: \(g(z)\) is the stereographic projection of the unit normal at the point \(X(z)\).",
 r"ガウス写像です。\(g(z)\) は点 \(X(z)\) での単位法線の立体射影です。",
 [['kind','Surface','曲面',0,3,1,0,[['Enneper','エネパー'],['Order 2','2 次'],['Scherk','シェルク'],['Catenoid','カテノイド']]],p('r',r'Rim of the domain \(r\)',r'定義域の縁 \(r\)',.3,1.9,.01,1.25),p('p',r'Point: place from center to rim',r'点の中心から縁までの位置',0,1,.01,.7),p('a',r'Point: angle (°)',r'点の角（°）',0,360,1,68)]),
L('ms-gyroid','3. Surfaces that fill space: P, D and the gyroid','3. 空間を満たす曲面：P、D、ジャイロイド',
 r"""Some minimal surfaces never end and never cross themselves, and repeat in three independent directions like a crystal. Each cuts space into two tunnel systems, both infinite and connected, woven through each other without ever touching. A fish in one could swim anywhere in it and never meet a fish in the other.

Try: Drag the gold handle to slide the cut through the cube, then change the surface and the direction of the cut.

Schwarz described the first two in the 1860s: P, whose tunnels form a cubic lattice of pipes, and D, whose tunnels follow the bonds of diamond. Schoen's gyroid came a century later. All three are made of the same patch. In the language of the second experiment they have the same \(g\) and the same \(f\) up to a factor \(e^{i\theta}\): \(\theta=0\) gives D, \(\theta=90^\circ\) gives P, and in between only one angle, \(38.0148^\circ\), closes up into a surface that does not cross itself. That is the gyroid.

So the bending of the first experiment carries D into G into P, patch by patch, and the smallest repeating pieces of all three have the same area. That is how their exact areas per cubic cell come out as simple ratios of the elliptic integrals \(K(\tfrac14)\) and \(K(\tfrac34)\), listed with the readouts and the formulas.

The surfaces are often approximated by one line of trigonometry, for the gyroid \(\sin x\cos y+\sin y\cos z+\sin z\cos x=0\). That formula has the right symmetry and the right tunnels but its mean curvature is not quite zero. The surfaces drawn here add a few more terms of the same symmetry, chosen so that \(H\) vanishes to about one part in a thousand of \(1/a\) or better.

Cells and materials arrive at these shapes on their own. A mixture that has to keep oil from water, or one polymer from another, wants little interface and even spacing, and the gyroid offers both.""",
 r"""終わりがなく、自分自身と交わることもなく、結晶のように独立な 3 方向に繰り返す極小曲面があります。どれも空間を 2 つのトンネル網に分けます。どちらの網も無限に広がってつながっていて、互いに編み込まれながら決して触れません。一方の網の魚はその中のどこへでも泳いで行けますが、もう一方の網の魚に会うことはありません。

試す：金色のつまみをドラッグして切断面を立方体の中で動かし、次に曲面と切る方向を変えてください。

最初の 2 つは 1860 年代にシュワルツが調べました。トンネルが立方格子の配管になる P と、トンネルがダイヤモンドの結合をたどる D です。シェーンのジャイロイドはその 1 世紀後です。3 つは同じ部品からできています。2 番目の実験の言葉でいえば、\(g\) は同じで、\(f\) は因子 \(e^{i\theta}\) を除いて同じです。\(\theta=0\) が D、\(\theta=90^\circ\) が P で、その間で自己交差のない曲面にきちんと閉じる角は \(38.0148^\circ\) だけです。それがジャイロイドです。

つまり、最初の実験の曲げ方で、部品ごとに D が G に、G が P に移り、3 つの最小の繰り返し部分は同じ面積をもちます。そのため、立方体セルあたりの厳密な面積は、楕円積分 \(K(\tfrac14)\) と \(K(\tfrac34)\) の簡単な比になります。値は読み取り欄と式に示しています。

これらの曲面はよく三角関数の 1 行の式で近似されます。ジャイロイドなら \(\sin x\cos y+\sin y\cos z+\sin z\cos x=0\) です。この式は対称性もトンネルのつながり方も正しいのですが、平均曲率は完全には 0 になりません。ここで描く曲面は、同じ対称性の項をいくつか加え、\(H\) が \(1/a\) の千分の 1 程度以下で 0 になるように係数を選んだものです。

細胞や材料は自分からこの形にたどり着きます。油と水、あるいは 2 種類の高分子を隔てておく混合物は、界面を小さく、間隔をそろえようとします。ジャイロイドはその両方をかなえます。""",
 [('Gyroid, first term','ジャイロイド（第 1 項）',r"\begin{aligned}&\sin x\cos y+\sin y\cos z\\&\quad{}+\sin z\cos x=0\end{aligned}"),
  ('Schwarz P, first term','シュワルツ P（第 1 項）',r"\cos x+\cos y+\cos z=0"),
  ('Schwarz D, first term','シュワルツ D（第 1 項）',r"\begin{aligned}&\cos x\cos y\cos z\\&\quad{}-\sin x\sin y\sin z=0\end{aligned}"),
  ('Exact areas per cubic cell','立方体セルあたりの厳密な面積',r"\begin{aligned}\rho&=K(\tfrac34)/K(\tfrac14)\approx1.2793\\A_P&=3a^2/\rho\\A_D&=3\rho\,a^2\\A_G&=\tfrac32(\rho+1/\rho)\,a^2\end{aligned}"),
  ('Angle of the gyroid','ジャイロイドの角',r"\cot\theta_G=\rho,\ \ \theta_G\approx38.0148^\circ")],
 r"The gyroid divides a cube of edge \(a\) with an area \(\tfrac32(1.27926+0.78170)\,a^2=3.0914\,a^2\), more than three times one face of the cube. With \(a=331\) nm, the period that fits X-ray measurements on the wing scales of the butterfly Cyanophrys herodotus, a cubic centimeter would hold about \(9.3\) square meters of it. Its Euler characteristic is \(-8\) per cubic cell, so by Gauss and Bonnet \(\int K\,dA=-16\pi\) there.",
 r"ジャイロイドが一辺 \(a\) の立方体を仕切る面積は \(\tfrac32(1.27926+0.78170)\,a^2=3.0914\,a^2\) で、立方体の 1 つの面の 3 倍以上です。蝶 Cyanophrys herodotus の鱗粉の X 線測定に合う周期 \(a=331\) nm なら、1 立方センチメートルに約 \(9.3\) 平方メートルが入ります。オイラー標数は立方体セルあたり \(-8\) なので、ガウス・ボネの定理により \(\int K\,dA=-16\pi\) です。",
 r"The two sides of the surface are colored only to tell them apart; for P, D and G the tunnel systems are congruent, or mirror images for the gyroid, and share the volume equally. In a butterfly only one tunnel system is filled, with chitin, and the boundary is a neighboring surface of constant mean curvature rather than the minimal one. The edge \(a\) here is the cubic period that maps each tunnel system to itself; some authors quote D with half that edge.",
 r"曲面の両側の色は区別のためだけのものです。P、D、G の 2 つのトンネル網は合同（ジャイロイドでは鏡像）で、体積を等しく分けます。蝶ではキチンが満たしているのは一方の網だけで、境界は極小曲面そのものではなく、近くにある平均曲率一定の曲面に近い形です。ここでの辺 \(a\) は、それぞれのトンネル網を自分自身に移す立方体の周期です。D については半分の辺を使う文献もあります。",
 'What do the P, D and G surfaces have in common?','P、D、G の 3 つの曲面に共通するものは何ですか？',
 r"They belong to one associate family: the same Weierstrass data up to a factor \(e^{i\theta}\), so corresponding patches can be bent into each other without stretching.",
 r"1 つの同伴族に属しています。ワイエルシュトラスのデータが因子 \(e^{i\theta}\) を除いて同じなので、対応する部分を伸び縮みなしに互いへ曲げることができます。",
 [['surf','Surface','曲面',0,2,1,2,[['Schwarz P','シュワルツ P'],['Schwarz D','シュワルツ D'],['Gyroid','ジャイロイド']]],p('cut',r'Position of the cut',r'切断面の位置',0,1,.01,.66),['dir','Cut perpendicular to','切断面に垂直な方向',0,2,1,0,[['a face','面'],['a face diagonal','面の対角線'],['a body diagonal','体の対角線']]],p('cells',r'Periods along an edge',r'一辺の周期数',1,2,.5,1.5),['show','Show','表示',0,2,1,1,[['surface','曲面'],['with rods','棒も表示'],['rods only','棒だけ']]]])])
