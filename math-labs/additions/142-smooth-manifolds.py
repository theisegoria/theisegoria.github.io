# Addition by hand: smooth manifolds, charts, tangent spaces and vector fields (exec'd by build.py). All three labs are 3D.
add_expansion('smooth-manifolds','Smooth manifolds: charts, tangent spaces and vector fields','可微分多様体：座標近傍・接空間・ベクトル場',r"""A smooth manifold is a space that looks like \(\mathbb R^n\) near each of its points, glued together so smoothly that calculus makes sense on it. The sphere is the first example: no single map flattens it onto the plane, but every point has a neighborhood that can be flattened, and two flattenings of the same neighborhood differ by a smooth change of coordinates.

Formally a chart is a homeomorphism \(\varphi:U\to\varphi(U)\subset\mathbb R^n\) from an open set of the space, an atlas is a family of charts covering it, and the atlas is smooth when every transition map \(\psi\circ\varphi^{-1}\) is \(C^\infty\) where it is defined. A topological space that is Hausdorff and second countable and carries a maximal smooth atlas is a smooth manifold.

Everything is then defined through charts and checked to be independent of the choice. A map \(F:M\to N\) is smooth when it is smooth in coordinates. A tangent vector at \(p\) is the velocity \(\gamma'(0)\) of a curve through \(p\), two curves giving the same vector when their velocities agree in one chart, hence in all, by the chain rule; equivalently it is a derivation \(f\mapsto(f\circ\gamma)'(0)\). The tangent vectors at \(p\) form an \(n\)-dimensional vector space \(T_pM\), and a smooth map has a differential \(dF_p:T_pM\to T_{F(p)}N\) that sends velocities to velocities, \(dF_p(\gamma'(0))=(F\circ\gamma)'(0)\), and is the Jacobian matrix in coordinates.

A vector field picks a tangent vector at every point; its integral curves \(\dot\gamma=X(\gamma)\) form a flow, and on a compact manifold the flow exists for all time. Where a field vanishes it has an index, the number of turns it makes round a small loop, and the Poincaré–Hopf theorem says that the indices of any field with isolated zeros add up to the Euler characteristic, a topological invariant. On the sphere \(\chi=2\), so every tangent field has a zero (the hairy ball theorem), while the torus, with \(\chi=0\), can be combed flat.

The experiments build the two-chart atlas of the sphere and watch the transition map at work, push curves and their velocities from a chart onto a torus in space, and follow flows on a sphere and a torus while a movable loop counts the indices of their zeros.""",r"""可微分多様体とは、各点の近くでは \(\mathbb R^n\) のように見え、その上で微積分ができるほど滑らかに貼り合わされた空間です。最初の例は球面です。球面全体を平面に平らに写す写像はありませんが、各点には平らに写せる近傍があり、同じ近傍の二通りの写し方は滑らかな座標変換で移り合います。

正確には、座標近傍（チャート）とは空間の開集合からの同相写像 \(\varphi:U\to\varphi(U)\subset\mathbb R^n\) のことで、空間を覆うチャートの族をアトラスといいます。すべての座標変換 \(\psi\circ\varphi^{-1}\) が定義域で \(C^\infty\) のとき、アトラスは滑らかであるといいます。ハウスドルフかつ第二可算で、極大な滑らかなアトラスをもつ位相空間が可微分多様体です。

以後はすべてをチャートを通して定義し、チャートの選び方によらないことを確かめます。写像 \(F:M\to N\) は、座標で表して滑らかなとき滑らかであるといいます。\(p\) での接ベクトルとは、\(p\) を通る曲線の速度 \(\gamma'(0)\) のことです。二つの曲線が同じ接ベクトルを定めるのは、あるチャートで速度が一致するとき、連鎖律によりすべてのチャートで一致するときです。同じことですが、接ベクトルは微分作用素 \(f\mapsto(f\circ\gamma)'(0)\) とみなすこともできます。\(p\) での接ベクトルの全体は \(n\) 次元のベクトル空間 \(T_pM\) をなし、滑らかな写像は微分 \(dF_p:T_pM\to T_{F(p)}N\) をもちます。微分は速度を速度に写し、\(dF_p(\gamma'(0))=(F\circ\gamma)'(0)\) で、座標ではヤコビ行列になります。

ベクトル場は各点で接ベクトルを一つ選びます。その積分曲線 \(\dot\gamma=X(\gamma)\) は流れをなし、コンパクトな多様体では流れはすべての時刻で存在します。ベクトル場が 0 になる点には指数があり、それは小さなループを一周する間にベクトル場がまわる回数です。ポアンカレ・ホップの定理によると、零点が孤立したどのベクトル場でも、指数の和は位相不変量であるオイラー標数に等しくなります。球面では \(\chi=2\) なので、どの接ベクトル場にも零点があり（毛玉の定理）、\(\chi=0\) のトーラスでは毛をきれいにとかすことができます。

ここでの実験では、球面の二枚のチャートのアトラスを作って座標変換の働きを見たり、チャートの曲線とその速度を空間内のトーラスへ写したり、球面とトーラス上の流れを追いながら、動かせるループで零点の指数を数えたりできます。""",'geometry','Open sets, continuity and compactness (point-set topology); derivatives of maps between Euclidean spaces, the chain rule and the inverse function theorem','開集合・連続性・コンパクト性（位相空間論）、ユークリッド空間の間の写像の微分、連鎖律と逆関数定理','J. M. Lee · Introduction to Smooth Manifolds, 2nd ed. (University of Washington)','https://sites.math.washington.edu/~lee/Books/ISM/',[
L('sm-sphere-atlas','1. An atlas for the sphere: two stereographic charts','1. 球面のアトラス：二つの立体射影',
 r"""Stereographic projection from the north pole \(N=(0,0,1)\) sends a point \(p\) of the unit sphere to the point where the line from \(N\) through \(p\) meets the equatorial plane: \(\sigma_N(x,y,z)=\bigl(\tfrac{x}{1-z},\tfrac{y}{1-z}\bigr)\). It is a homeomorphism from \(U_N=S^2\setminus\{N\}\) onto the whole plane, with inverse \(\sigma_N^{-1}(u,v)=(2u,2v,u^2+v^2-1)/(u^2+v^2+1)\), so it is a chart; projecting from the south pole gives a second chart \(\sigma_S\) on \(U_S=S^2\setminus\{S\}\).

Try: Drag the teal handle to move the circle and the gold handles (on the sphere or in either chart) to move \(p\) along it.

Together they cover the sphere, and one chart could never do so, because the sphere is compact and the plane is not. On the overlap, the sphere without both poles, the two coordinates are related by the transition map \(w'=w/|w|^2\), which as a complex number is \(1/\bar w\): inversion in the unit circle, the image of the equator. It is smooth, it is its own inverse, and its Jacobian determinant \(-1/|w|^4\) never vanishes, so the atlas \(\{\sigma_N,\sigma_S\}\) is smooth and makes \(S^2\) a smooth manifold.

In the figure both rays through \(p\) hit the plane on one ray from the origin, at distances whose product is 1. Stereographic projection also sends circles on the sphere to circles in the plane, except that a circle through the pole of projection becomes a line, since its points near the pole run off to infinity. The faint circles in the second chart are the coordinate lines of the first, carried over by the transition map.""",
 r"""北極 \(N=(0,0,1)\) からの立体射影は、単位球面の点 \(p\) を、\(N\) と \(p\) を通る直線が赤道面と交わる点へ写します。式で書くと \(\sigma_N(x,y,z)=\bigl(\tfrac{x}{1-z},\tfrac{y}{1-z}\bigr)\) です。これは \(U_N=S^2\setminus\{N\}\) から平面全体への同相写像で、逆写像は \(\sigma_N^{-1}(u,v)=(2u,2v,u^2+v^2-1)/(u^2+v^2+1)\) なので、チャートになります。南極から射影すると、\(U_S=S^2\setminus\{S\}\) 上の二枚目のチャート \(\sigma_S\) が得られます。

試す：青緑のハンドルで円を動かし、金色のハンドル（球面上でも、どちらのチャートの中でも）で円上の \(p\) を動かしてください。

二枚で球面を覆うことができますが、一枚では決して覆えません。球面はコンパクトで、平面はそうでないからです。重なり、つまり両極を除いた球面の上では、二つの座標は座標変換 \(w'=w/|w|^2\) で結ばれます。複素数で書けば \(1/\bar w\) で、赤道の像である単位円に関する反転です。これは滑らかで、自分自身が逆写像であり、ヤコビ行列式 \(-1/|w|^4\) は決して 0 にならないので、アトラス \(\{\sigma_N,\sigma_S\}\) は滑らかで、\(S^2\) を可微分多様体にします。

図では、\(p\) を通る二本の光線が原点から出る同じ半直線上で平面と交わり、原点からの距離の積は 1 です。立体射影は球面上の円を平面上の円に写しますが、射影の中心の極を通る円だけは直線になります。その極の近くの点が無限遠へ逃げるからです。二枚目のチャートの薄い円は、一枚目の座標線を座標変換で移したものです。""",
 [('Two charts','二つのチャート',r"\begin{aligned}\sigma_N(x,y,z)&=\frac{(x,\,y)}{1-z}\\\sigma_S(x,y,z)&=\frac{(x,\,y)}{1+z}\end{aligned}"),
  ('Transition map','座標変換',r"\sigma_S\circ\sigma_N^{-1}(w)=\frac{w}{|w|^2}=\frac1{\bar w}"),
  ('Jacobian determinant','ヤコビ行列式',r"\det D\bigl(\sigma_S\circ\sigma_N^{-1}\bigr)=-\frac1{|w|^4}")],
 r"Take \(p=\bigl(\tfrac23,\tfrac13,\tfrac23\bigr)\), a point of the unit sphere. Then \(1-z=\tfrac13\), so \(w=\sigma_N(p)=(2,1)\), and \(1+z=\tfrac53\), so \(w'=\sigma_S(p)=\bigl(\tfrac25,\tfrac15\bigr)\). Indeed \(w/|w|^2=(2,1)/5\). The transition map has Jacobian determinant \(-1/|w|^4=-\tfrac1{25}\) there: it shrinks areas near \(w\) by a factor 25 and reverses orientation.",
 r"\(p=\bigl(\tfrac23,\tfrac13,\tfrac23\bigr)\) は単位球面上の点です。\(1-z=\tfrac13\) なので \(w=\sigma_N(p)=(2,1)\)、\(1+z=\tfrac53\) なので \(w'=\sigma_S(p)=\bigl(\tfrac25,\tfrac15\bigr)\) です。確かに \(w/|w|^2=(2,1)/5\) です。そこでの座標変換のヤコビ行列式は \(-1/|w|^4=-\tfrac1{25}\) で、\(w\) の近くの面積を 25 分の 1 にし、向きを反転します。",
 r"The transition \(1/\bar w\) reverses orientation because the two charts look at the plane from opposite sides; following \(\sigma_S\) by complex conjugation gives the holomorphic transition \(1/w\) of the Riemann sphere. Charts are not unique: any chart smoothly compatible with these two belongs to the same smooth structure. The plane here is the equatorial plane; projecting onto the tangent plane at the opposite pole instead only doubles the coordinates. Being covered by charts is not the whole definition of a manifold: the Hausdorff and second countability conditions rule out spaces such as the line with two origins.",
 r"座標変換 \(1/\bar w\) が向きを反転するのは、二枚のチャートが平面を反対側から見ているからです。\(\sigma_S\) に複素共役を続けると、リーマン球面の正則な座標変換 \(1/w\) が得られます。チャートは一通りではありません。この二枚と滑らかに両立するチャートはすべて同じ可微分構造に属します。ここでの平面は赤道面です。代わりに反対側の極での接平面に射影しても、座標が 2 倍になるだけです。チャートで覆われることだけが多様体の定義ではありません。ハウスドルフ性と第二可算性の条件によって、原点が二つある直線のような空間が除かれます。",
 r'Why does a circle through the north pole become a line in the chart \(\sigma_N\)?',r'北極を通る円は、なぜチャート \(\sigma_N\) で直線になるのですか？',
 r"Write the circle as \(n\cdot x=d\) and substitute \(x=\sigma_N^{-1}(w)\): the equation becomes \((n_3-d)|w|^2+2n_1u+2n_2v=n_3+d\). The circle contains \(N\) exactly when \(n_3=d\), and then the quadratic term drops out and a line is left. Geometrically, the points of the circle near \(N\) are sent to points far away, so the image is unbounded.",
 r"円を \(n\cdot x=d\) と書き、\(x=\sigma_N^{-1}(w)\) を代入すると \((n_3-d)|w|^2+2n_1u+2n_2v=n_3+d\) になります。円が \(N\) を含むのはちょうど \(n_3=d\) のときで、そのとき 2 次の項が消えて直線が残ります。幾何学的には、円の \(N\) に近い点が遠くへ送られるので、像は有界になりません。",
 [p('lat',r'Center of the circle: latitude (degrees)',r'円の中心：緯度（度）',-90,90,1,10),p('lon',r'Center of the circle: longitude (degrees)',r'円の中心：経度（度）',-180,180,1,-40),p('rad',r'Angular radius of the circle (degrees)',r'円の角半径（度）',2,90,1,35),p('t',r'Position of \(p\) on the circle (degrees)',r'円上の \(p\) の位置（度）',0,359,1,250)]),
L('sm-tangent-pushforward','2. Tangent vectors as velocities, and the differential of a map','2. 速度としての接ベクトルと写像の微分',
 r"""A manifold has no ambient space in which to draw arrows, so a tangent vector at \(p\) is defined as the velocity of a curve through \(p\): two curves \(\gamma_1,\gamma_2\) with \(\gamma_i(0)=p\) give the same tangent vector when \((\varphi\circ\gamma_1)'(0)=(\varphi\circ\gamma_2)'(0)\) in a chart \(\varphi\). By the chain rule this does not depend on the chart, and in a chart the classes are labeled by vectors of \(\mathbb R^n\), which makes \(T_pM\) a vector space of dimension \(n\).

Try: Move \(p\) and watch the tangent plane follow, then set \(R=1\) and look at the circle \(\phi=\pi\).

A smooth map \(F:M\to N\) carries curves to curves, and its differential carries velocities to velocities: \(dF_p(\gamma'(0))=(F\circ\gamma)'(0)\). It is linear, and in coordinates it is the Jacobian matrix.

The experiment takes \(M=S^1\times S^1\), the abstract torus, with angle coordinates \((\theta,\phi)\), and the map \(F\) into \(\mathbb R^3\) that builds a torus of revolution with radii \(R\) and 1. Three curves pass through \(p\) with the same velocity \(v\) and different bending. Their images bend differently too, but at \(F(p)\) they all have the velocity \(dF_p(v)=a\,\partial_\theta F+b\,\partial_\phi F\). Press the button to shrink \(h\): the secants \(\bigl(F(\gamma(h))-F(p)\bigr)/h\) of all three curves converge to the gold arrow.

The image of \(dF_p\) is the tangent plane at \(F(p)\), which moves with the point. With \(R=1\) the circle \(\phi=\pi\) is crushed to the origin: there \(\partial_\theta F=0\), the rank drops to 1, and \(F\) stops being an immersion.""",
 r"""多様体には矢印を描くための外側の空間がないので、\(p\) での接ベクトルは \(p\) を通る曲線の速度として定義します。\(\gamma_i(0)=p\) となる二つの曲線 \(\gamma_1,\gamma_2\) は、チャート \(\varphi\) で \((\varphi\circ\gamma_1)'(0)=(\varphi\circ\gamma_2)'(0)\) のとき同じ接ベクトルを定めます。連鎖律によりこれはチャートによらず、チャートでは同値類が \(\mathbb R^n\) のベクトルで名づけられるので、\(T_pM\) は \(n\) 次元のベクトル空間になります。

試す：\(p\) を動かして接平面がついてくるのを見てから、\(R=1\) にして円 \(\phi=\pi\) を見てください。

滑らかな写像 \(F:M\to N\) は曲線を曲線に写し、その微分は速度を速度に写します。つまり \(dF_p(\gamma'(0))=(F\circ\gamma)'(0)\) です。微分は線形で、座標ではヤコビ行列になります。

この実験では、抽象的なトーラス \(M=S^1\times S^1\) を角座標 \((\theta,\phi)\) で表し、半径 \(R\) と 1 の回転トーラスを作る \(\mathbb R^3\) への写像 \(F\) を考えます。3 本の曲線が同じ速度 \(v\) で \(p\) を通り、曲がり方だけが違います。像の曲線の曲がり方も違いますが、\(F(p)\) での速度はどれも \(dF_p(v)=a\,\partial_\theta F+b\,\partial_\phi F\) です。ボタンを押すと \(h\) が小さくなり、3 本の曲線の割線 \(\bigl(F(\gamma(h))-F(p)\bigr)/h\) がすべて金色の矢印に収束します。

\(dF_p\) の像は \(F(p)\) での接平面で、点とともに動きます。\(R=1\) では円 \(\phi=\pi\) が原点につぶれます。そこでは \(\partial_\theta F=0\) となって階数が 1 に下がり、\(F\) ははめ込みでなくなります。""",
 [('Tangent space','接空間',r"T_pM=\{\gamma'(0):\gamma(0)=p\}"),
  ('Differential','微分',r"dF_p\bigl(\gamma'(0)\bigr)=(F\circ\gamma)'(0)"),
  ('Differential in coordinates','座標での微分',r"dF_p(a,b)=a\,\partial_\theta F+b\,\partial_\phi F"),
  ('Lengths on the torus','トーラス上の長さ',r"\begin{aligned}|\partial_\theta F|&=R+\cos\phi\\|\partial_\phi F|&=1\end{aligned}")],
 r"Let \(R=2\), \(p=(\theta,\phi)=(0,\tfrac\pi2)\), so \(F(p)=(2,0,1)\), and \(v=(1,1)\). Then \(\partial_\theta F=(0,2,0)\) and \(\partial_\phi F=(-1,0,0)\), so \(dF_p(v)=(-1,2,0)\), of length \(\sqrt5\approx2.236=\sqrt{1\cdot2^2+1}\). The curve \(\gamma(t)=(t+3t^2,\ \tfrac\pi2+t)\) has the same velocity \((1,1)\) at \(t=0\), so \(F\circ\gamma\) also leaves \(F(p)\) with velocity \((-1,2,0)\).",
 r"\(R=2\)、\(p=(\theta,\phi)=(0,\tfrac\pi2)\) とすると \(F(p)=(2,0,1)\) です。\(v=(1,1)\) とします。\(\partial_\theta F=(0,2,0)\)、\(\partial_\phi F=(-1,0,0)\) なので \(dF_p(v)=(-1,2,0)\) で、長さは \(\sqrt5\approx2.236=\sqrt{1\cdot2^2+1}\) です。曲線 \(\gamma(t)=(t+3t^2,\ \tfrac\pi2+t)\) も \(t=0\) で同じ速度 \((1,1)\) をもつので、\(F\circ\gamma\) も速度 \((-1,2,0)\) で \(F(p)\) を出発します。",
 r"A tangent vector is a class of curves, not a curve: the second derivative, the bending, is forgotten, and that is why \(dF_p\) is linear even though \(F\) is not. The components \((a,b)\) belong to the chart; another chart gives other components for the same vector, related by the Jacobian of the transition map. The torus \(S^1\times S^1\) is a manifold whether or not it is placed in space; \(F\) is one picture of it, and its lengths (the metric \(g=\mathrm{diag}((R+\cos\phi)^2,1)\)) come from \(F\), not from the manifold. The tangent plane drawn in the figure is the image \(dF_p(T_pM)\), a plane through \(F(p)\) only after translating it there.",
 r"接ベクトルは曲線そのものではなく、曲線の同値類です。2 階微分つまり曲がり方は忘れられ、そのために \(F\) が線形でなくても \(dF_p\) は線形になります。成分 \((a,b)\) はチャートに属するもので、別のチャートでは同じベクトルが別の成分をもち、両者は座標変換のヤコビ行列で結ばれます。トーラス \(S^1\times S^1\) は空間に置かれていてもいなくても多様体です。\(F\) はその一つの描き方にすぎず、長さ（計量 \(g=\mathrm{diag}((R+\cos\phi)^2,1)\)）は多様体からではなく \(F\) から来ます。図の接平面は像 \(dF_p(T_pM)\) を \(F(p)\) まで平行移動したものです。",
 'Why do three curves that bend differently give the same tangent vector?','曲がり方の違う 3 本の曲線が同じ接ベクトルを与えるのはなぜですか？',
 r"A tangent vector only records the first derivative at \(t=0\). The curves are \(p+tv\pm kt^2w\), whose derivatives at 0 are all \(v\); the \(t^2\) terms change \(F(\gamma(h))\) by \(O(h^2)\), so the secants differ from \(dF_p(v)\) by \(O(h)\) and all tend to it.",
 r"接ベクトルが記録するのは \(t=0\) での 1 階微分だけです。曲線は \(p+tv\pm kt^2w\) で、0 での微分はどれも \(v\) です。\(t^2\) の項は \(F(\gamma(h))\) を \(O(h^2)\) しか変えないので、割線と \(dF_p(v)\) の差は \(O(h)\) で、どれも \(dF_p(v)\) に近づきます。",
 [p('th',r'Point \(p\): \(\theta\) (degrees)',r'点 \(p\)：\(\theta\)（度）',0,359,1,300),p('ph',r'Point \(p\): \(\phi\) (degrees)',r'点 \(p\)：\(\phi\)（度）',0,359,1,40),p('va',r'Direction of \(v\) in the chart (degrees)',r'チャートでの \(v\) の向き（度）',0,359,1,35),p('vl',r'Length of \(v\) in the chart',r'チャートでの \(v\) の長さ',.2,1.5,.05,1),p('bend',r'Bending \(k\) of the curves \(\gamma_\pm\)',r'曲線 \(\gamma_\pm\) の曲がり \(k\)',0,1.5,.05,.8),p('R',r'Radius \(R\) of the torus (tube radius 1)',r'トーラスの半径 \(R\)（管の半径は 1）',1,3,.05,2)]),
L('sm-vector-fields','3. Vector fields, flows and the Poincaré–Hopf theorem','3. ベクトル場、流れ、ポアンカレ・ホップの定理',
 r"""A vector field \(X\) on \(M\) assigns a tangent vector \(X(p)\in T_pM\) to every point, smoothly. Its integral curves solve \(\dot\gamma(t)=X(\gamma(t))\); on a compact manifold they exist for all time and make up the flow \(\phi_t\) of the field, a one-parameter group of diffeomorphisms.

Try: Drag the gold loop: the panel on the right reads the field in a chart centered on the loop and counts its turns.

A zero of \(X\) is a fixed point of the flow, and an isolated zero has an index: read \(X\) in a chart, run once round a small loop about the zero, and count the turns of the field, counterclockwise positive. Sources, sinks and centers have index \(+1\), saddles \(-1\), and the index does not depend on the chart. More generally, the number of turns along any loop that meets no zero is the sum of the indices inside it, and it can change only when the loop is moved across a zero.

The Poincaré–Hopf theorem says that on a compact manifold the indices of a field add up to the Euler characteristic, \(\chi=V-E+F\) for any triangulation: 2 for the sphere and 0 for the torus. So every tangent field on the sphere has a zero (the hairy ball theorem), while the torus carries fields with none.

The figure shows six fields: a rotation and two gradients on the sphere, the constant field of a stereographic chart carried to the sphere (one zero, of index 2, at the one point the chart leaves out), and a rotation and a gradient on the torus. The angle \(\beta\) turns every vector through the same angle in its tangent plane: sources become spirals and then centers, but no zero moves and no index changes.""",
 r"""\(M\) 上のベクトル場 \(X\) は、各点に接ベクトル \(X(p)\in T_pM\) を滑らかに対応させます。その積分曲線は \(\dot\gamma(t)=X(\gamma(t))\) の解です。コンパクトな多様体では積分曲線はすべての時刻で存在し、ベクトル場の流れ \(\phi_t\)、つまり微分同相写像の 1 パラメータ群をなします。

試す：金色のループをドラッグしてください。右の図はループを中心とするチャートでベクトル場を読み、回転数を数えます。

\(X\) の零点は流れの固定点で、孤立した零点には指数があります。チャートで \(X\) を読み、零点のまわりの小さなループを一周して、ベクトル場がまわる回数を反時計回りを正として数えます。湧き出し、吸い込み、渦心の指数は \(+1\)、鞍点は \(-1\) で、指数はチャートによりません。より一般に、零点を通らないどのループに沿った回転数も、その内側の指数の和に等しく、ループが零点を横切るときにしか変わりません。

ポアンカレ・ホップの定理によると、コンパクトな多様体上ではベクトル場の指数の和はオイラー標数、つまり任意の三角形分割についての \(\chi=V-E+F\) に等しく、球面では 2、トーラスでは 0 です。したがって球面上のどの接ベクトル場にも零点があり（毛玉の定理）、トーラスには零点のないベクトル場があります。

図では六つのベクトル場を示します。球面上の回転と二つの勾配、立体射影チャートの定数ベクトル場を球面に移したもの（チャートが除く一点に、指数 2 の零点が一つ）、そしてトーラス上の回転と勾配です。角 \(\beta\) は各ベクトルを接平面の中で同じ角だけ回します。湧き出しはらせんを経て渦心になりますが、零点は動かず、指数も変わりません。""",
 [('Integral curve','積分曲線',r"\dot\gamma(t)=X(\gamma(t))"),
  ('Index of a zero','零点の指数',r"\operatorname{ind}_pX=\frac1{2\pi}\oint_{\partial B_\varepsilon(p)}d\arg X"),
  ('Poincaré–Hopf theorem','ポアンカレ・ホップの定理',r"\begin{aligned}\sum_{X(p)=0}\operatorname{ind}_pX&=\chi(M)\\&=V-E+F\end{aligned}"),
  ('Sphere and torus','球面とトーラス',r"\begin{aligned}\chi(S^2)&=2\\\chi(T^2)&=0\end{aligned}")],
 r"The gradient of \(x^2-y^2\) on the sphere vanishes at its critical points: the maxima \(\pm e_x\) and minima \(\pm e_y\), of index \(+1\), and the saddles \(\pm e_z\), of index \(-1\). The sum is \(4-2=2\), matching the icosahedron's \(12-30+20=2\). On the torus stood on its rim, the gradient of height has a maximum and a minimum (\(+1\) each) and two saddles on the inner equator (\(-1\) each): \(1+1-1-1=0\).",
 r"球面上の \(x^2-y^2\) の勾配は臨界点で 0 になります。最大点 \(\pm e_x\) と最小点 \(\pm e_y\) の指数は \(+1\)、鞍点 \(\pm e_z\) の指数は \(-1\) です。和は \(4-2=2\) で、正二十面体の \(12-30+20=2\) と一致します。縁で立てたトーラスでは、高さの勾配に最大点と最小点（指数はそれぞれ \(+1\)）と、内側の赤道上の二つの鞍点（それぞれ \(-1\)）があり、\(1+1-1-1=0\) です。",
 r"The index needs an isolated zero, and the theorem needs a compact manifold without boundary: the plane carries the constant field, with no zeros. The theorem holds for continuous fields as well as smooth ones. Turning by \(\beta\) is a homotopy through fields with the same zeros, which is why the indices stay fixed. Streamlines are traced at unit speed for display; the beads move with the field itself. The winding is computed from 480 samples round the loop, and is undefined when the loop passes through a zero.",
 r"指数は孤立した零点に対して定義され、定理は境界のないコンパクトな多様体で成り立ちます。平面には零点のない定数ベクトル場があります。定理は滑らかなベクトル場だけでなく連続なベクトル場でも成り立ちます。\(\beta\) で回すことは、同じ零点をもつベクトル場の間のホモトピーなので、指数は変わりません。流線は表示のために速さ 1 でたどり、粒はベクトル場そのものに従って動きます。回転数はループ上の 480 点から計算し、ループが零点を通るときは定義されません。",
 'Why must every tangent vector field on the sphere vanish somewhere?','球面上のどの接ベクトル場も、どこかで 0 にならなければならないのはなぜですか？',
 r"By Poincaré–Hopf the indices of its zeros add up to \(\chi(S^2)=2\). A field with no zeros would have an empty sum, 0, which is not 2. On the torus \(\chi=0\), and the rotation about the axis is indeed a field with no zeros.",
 r"ポアンカレ・ホップの定理により、零点の指数の和は \(\chi(S^2)=2\) です。零点のないベクトル場では和は空で 0 になり、2 ではありません。トーラスでは \(\chi=0\) で、実際に軸のまわりの回転は零点のないベクトル場です。",
 [c('mode','Vector field','ベクトル場',0,5,1,2,[['Sphere: rotation','球面：回転'],['Sphere: gradient of height','球面：高さの勾配'],[r'Sphere: gradient of \(x^2-y^2\)',r'球面：\(x^2-y^2\) の勾配'],['Sphere: one zero of index 2','球面：指数 2 の零点一つ'],['Torus: rotation','トーラス：回転'],['Torus: gradient of height','トーラス：高さの勾配']]),p('beta',r'Turning angle \(\beta\) (degrees)',r'回転角 \(\beta\)（度）',0,180,5,0),p('lc1',r'Loop center: longitude or \(\theta\) (degrees)',r'ループの中心：経度または \(\theta\)（度）',0,359,1,30),p('lc2',r'Loop center: angle from the north pole or \(\phi\) (degrees)',r'ループの中心：北極からの角または \(\phi\)（度）',0,359,1,20),p('rho',r'Loop radius \(\rho\)',r'ループの半径 \(\rho\)',.1,1.6,.02,.6)])])
