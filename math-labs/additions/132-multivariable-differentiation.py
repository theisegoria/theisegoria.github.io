# Addition by hand: differentiation in several variables (exec'd by build.py). Lab 1 is 3D.
add_expansion('multivariable-differentiation','Differentiation in several variables: the inverse and implicit function theorems','多変数の微分：逆関数定理と陰関数定理',r"""A function of one variable is differentiable when its graph, magnified enough, turns into a straight line. In several variables the same picture gives the definition that matters: \(f\) is differentiable at \(p\) when, magnified enough, it turns into a linear map \(Df(p)\), with an error that is small compared with the distance moved. The partial derivatives are the entries of that map, but their mere existence is not enough: a cone has both partial derivatives at its apex and no tangent plane at all.

Once the derivative is understood as a linear map, two theorems say that near the point the function can do whatever its derivative can do. If the derivative is an invertible matrix, the function is invertible near the point, and the derivative of the inverse is the inverse matrix: this is the inverse function theorem. If an equation \(F(x,y)=c\) has \(\partial F/\partial y\ne0\) at a solution, then near it the solutions form the graph of a function \(y=g(x)\) with \(g^\prime=-F_x/F_y\): this is the implicit function theorem. Both rest on one contraction, the Newton iteration with the derivative frozen at \(p\).

These experiments put each idea under your hand: a surface you magnify in 3D until it lies flat on its tangent plane (or, at the apex of a cone, never does), a level curve whose local graph grows and shrinks inside the box where the hypothesis of the theorem holds, and three maps of the plane whose Jacobian determinant measures area, folds the plane where it vanishes, and drives the iteration that finds the inverse.""",r"""1 変数の関数が微分可能なのは、グラフを十分に拡大すると直線になるときです。多変数でも同じ見方から肝心の定義が得られます。\(f\) が \(p\) で微分可能とは、十分に拡大すると線形写像 \(Df(p)\) になり、その誤差が動いた距離に比べて小さいことです。偏微分はこの線形写像の成分ですが、偏微分が存在するだけでは足りません。錐はその頂点で二つの偏微分をもちますが、接平面はまったくありません。

微分を線形写像として理解すると、二つの定理が、点の近くでは関数は微分にできることなら何でもできる、と教えてくれます。微分が可逆な行列なら、関数は点の近くで可逆で、逆写像の微分は逆行列です。これが逆関数定理です。方程式 \(F(x,y)=c\) が解の上で \(\partial F/\partial y\ne0\) なら、その近くで解は関数 \(y=g(x)\) のグラフをなし、\(g^\prime=-F_x/F_y\) です。これが陰関数定理です。どちらも、微分を \(p\) で固定したニュートン法という一つの縮小写像に基づいています。

ここでの実験では、それぞれの考え方を手で動かせます。3D で拡大していくと接平面に平らに重なる（錐の頂点ではいつまでも重ならない）曲面、定理の仮定が成り立つ箱の中で局所的なグラフが伸び縮みする等高線、そしてヤコビ行列式が面積を測り、0 になるところで平面を折り、逆写像を見つける反復を動かす三つの平面の写像です。""",'analysis','Vector calculus (partial derivatives, gradients, the chain rule), linear algebra (matrices, determinants, inverses)','ベクトル解析（偏微分、勾配、連鎖律）、線形代数（行列、行列式、逆行列）','J. Lebl · Basic Analysis II, chapter 8: several variables and partial derivatives','https://www.jirka.org/ra/',[
L('mvd-best-linear-map','1. The derivative as the best linear map','1. 最良の線形近似としての微分',
 r"""Magnify the graph of \(z=f(x,y)\) about a point \(p=(a,b)\), stretching all three axes by the same factor \(1/h\). If \(f\) is differentiable at \(p\), the magnified graph flattens onto a plane, the tangent plane \(z-f(p)=\nabla f(p)\cdot(x-a,y-b)\), and the linear map \(\mathbf v\mapsto\nabla f(p)\cdot\mathbf v\) is the derivative \(Df(p)\).

Try: Drag the point, the zoom and the direction \(\mathbf u\); the orange curve is the graph above the line through \(p\) in direction \(\mathbf u\), and the violet line is its tangent, with slope \(D_{\mathbf u}f=\nabla f\cdot\mathbf u\).

The precise statement is about the worst error on a window of half-width \(h\): \(E(h)/h\to0\). For a smooth function the error is the quadratic Taylor term, so \(E(h)\) falls like \(h^2\), a line of slope 2 on the log-log graph.

The third function, \(xy/\sqrt{x^2+y^2}\), is the warning: at the origin both partial derivatives are 0, every directional derivative exists, yet the graph is a cone that looks the same at every magnification, and \(E(h)/h\) never falls.""",
 r"""\(z=f(x,y)\) のグラフを点 \(p=(a,b)\) のまわりで、三つの軸すべてを同じ倍率 \(1/h\) で拡大します。\(f\) が \(p\) で微分可能なら、拡大したグラフは平面、つまり接平面 \(z-f(p)=\nabla f(p)\cdot(x-a,y-b)\) に平らに重なり、線形写像 \(\mathbf v\mapsto\nabla f(p)\cdot\mathbf v\) が微分 \(Df(p)\) です。

試す：点、拡大率、方向 \(\mathbf u\) をドラッグしてください。オレンジの曲線は \(p\) を通る \(\mathbf u\) 方向の直線の上のグラフ、紫の線はその接線で、傾きは \(D_{\mathbf u}f=\nabla f\cdot\mathbf u\) です。

正確な主張は、半幅 \(h\) の窓の上での最大誤差についてのもので、\(E(h)/h\to0\) です。なめらかな関数では誤差は 2 次のテイラー項なので、\(E(h)\) は \(h^2\) のように減り、両対数グラフでは傾き 2 の直線になります。

三つめの関数 \(xy/\sqrt{x^2+y^2}\) は警告です。原点では二つの偏微分はどちらも 0 で、すべての方向微分が存在するのに、グラフはどの倍率でも同じに見える錐で、\(E(h)/h\) はいつまでも減りません。""",
 [('Differentiability','微分可能性',r"f(p+\mathbf v)=f(p)+Df(p)\,\mathbf v+o(|\mathbf v|)"),
  ('Derivative as a map','線形写像としての微分',r"\begin{aligned}Df(p)\,\mathbf v&=\nabla f(p)\cdot\mathbf v\\&=f_x v_1+f_y v_2\end{aligned}"),
  ('Worst error','最大誤差',r"\begin{aligned}&E(h)=\max_{|\mathbf v|_\infty\le h}\bigl|f(p+\mathbf v)\\&\quad{}-f(p)-Df(p)\,\mathbf v\bigr|\\&\frac{E(h)}{h}\to0\end{aligned}"),
  ('Directional derivative','方向微分',r"D_{\mathbf u}f(p)=\nabla f(p)\cdot\mathbf u")],
 r'For \(f=\sin x\cos y\) at \(p=(0.6,0.4)\): \(f(p)=0.5201\) and \(\nabla f(p)=(\cos0.6\cos0.4,\ -\sin0.6\sin0.4)=(0.7602,\ -0.2199)\). The tangent plane estimates \(f(0.7,0.35)\approx0.5201+0.7602(0.1)+(-0.2199)(-0.05)=0.6071\), against the true \(0.6052\). The error \(0.0019\) is of the size of \(|\mathbf v|^2\approx0.0125\), not of \(|\mathbf v|\approx0.11\). For \(xy/\sqrt{x^2+y^2}\) at the origin the same calculation gives \(E(h)=h/\sqrt2\) for every \(h\).',
 r'\(f=\sin x\cos y\)、\(p=(0.6,0.4)\) では \(f(p)=0.5201\)、\(\nabla f(p)=(\cos0.6\cos0.4,\ -\sin0.6\sin0.4)=(0.7602,\ -0.2199)\) です。接平面による見積もりは \(f(0.7,0.35)\approx0.5201+0.7602(0.1)+(-0.2199)(-0.05)=0.6071\) で、真の値は \(0.6052\) です。誤差 \(0.0019\) は \(|\mathbf v|\approx0.11\) ではなく \(|\mathbf v|^2\approx0.0125\) の大きさです。原点での \(xy/\sqrt{x^2+y^2}\) では、同じ計算でどの \(h\) でも \(E(h)=h/\sqrt2\) となります。',
 r'Existing partial derivatives do not make a function differentiable; continuous partial derivatives do. The vertical axis is magnified by the same factor as the horizontal ones, so the slopes in the 3D view are the true slopes; heights are clipped at \(\pm2.2\) in magnified units. The error \(E(h)\) is computed on a \(25\times25\) grid of the window, which includes its corners.',
 r'偏微分が存在しても微分可能とは限りません。偏微分が連続なら微分可能です。縦軸も横軸と同じ倍率で拡大しているので、3D 表示の傾きは本当の傾きです。高さは拡大後の単位で \(\pm2.2\) で切っています。誤差 \(E(h)\) は、窓の角を含む \(25\times25\) の格子で計算しています。',
 'Why does magnifying the cone function at the origin never produce a plane?','原点で錐の関数を拡大しても平面にならないのはなぜですか？',
 r'Because \(f(hx,hy)=h\,f(x,y)\): stretching all three axes by \(1/h\) gives back exactly the same cone. A differentiable function would need \(E(h)/h\to0\), but here \(E(h)/h=1/\sqrt2\) for every \(h\).',
 r'\(f(hx,hy)=h\,f(x,y)\) だからです。三つの軸を \(1/h\) 倍に伸ばすと、まったく同じ錐に戻ります。微分可能なら \(E(h)/h\to0\) となるはずですが、ここではどの \(h\) でも \(E(h)/h=1/\sqrt2\) です。',
 [c('fn','Function','関数',0,2,1,0,[['Wave','波'],['Saddle','鞍'],['Cone at the origin','原点で錐']]),p('a',r'Point \(a\)',r'点 \(a\)',-1.5,1.5,0.05,0.6),p('b',r'Point \(b\)',r'点 \(b\)',-1.5,1.5,0.05,0.4),p('lz',r'Zoom, \(\log_{10}h\)',r'拡大率 \(\log_{10}h\)',-2.5,0,0.05,-0.1),p('dir',r'Direction of \(\mathbf u\) (°)',r'\(\mathbf u\) の向き（°）',0,355,5,30)]),
L('mvd-implicit-curve','2. The implicit function theorem: solving a level curve for y','2. 陰関数定理：等高線を y について解く',
 r"""A level curve \(F(x,y)=c\) is given by an equation, not by a formula for \(y\). The implicit function theorem says when the equation can be solved locally: if \(\partial F/\partial y\ne0\) at a point of the curve, there is a box around it inside which the curve is exactly the graph of one function \(y=g(x)\), and differentiating \(F(x,g(x))=c\) gives \(g^\prime=-F_x/F_y\).

Try: The curve shown is always the level through the gold point: drag along it to follow it, or across it to change \(c\).

The proof is visible in the figure. Inside the teal box \(F_y\) keeps one sign, so on each vertical line \(F\) is monotone in \(y\); and \(F-c\) has opposite signs on the top and bottom edges, so on each vertical line it crosses zero exactly once. The right panel shows that crossing along the dashed line through the point. Where \(F_y=0\) the crossing becomes a touching, the box shrinks to nothing and the gold branch stops at a vertical tangent.

At a point where the whole gradient vanishes, like the center of the lemniscate, the curve may cross itself and neither \(y=g(x)\) nor \(x=h(y)\) exists.""",
 r"""等高線 \(F(x,y)=c\) は方程式で与えられ、\(y\) の式で与えられているわけではありません。陰関数定理は、この方程式がいつ局所的に解けるかを教えてくれます。曲線上の点で \(\partial F/\partial y\ne0\) なら、その点を囲む箱があって、箱の中で曲線はちょうど一つの関数 \(y=g(x)\) のグラフになり、\(F(x,g(x))=c\) を微分すると \(g^\prime=-F_x/F_y\) が得られます。

試す：図の曲線はいつも金色の点を通る等高線です。曲線に沿ってドラッグすると曲線をたどり、横切ってドラッグすると \(c\) が変わります。

証明は図に見えています。青緑の箱の中では \(F_y\) の符号が一定なので、どの縦線の上でも \(F\) は \(y\) について単調です。さらに \(F-c\) は上の辺と下の辺で符号が逆なので、どの縦線の上でもちょうど一回 0 を横切ります。右の図は、点を通る破線に沿ったその横切り方を示しています。\(F_y=0\) のところでは横切りが接するだけになり、箱は縮んで消え、金色の枝は縦の接線で止まります。

レムニスケートの中心のように勾配全体が 0 になる点では、曲線が自分自身と交わることがあり、\(y=g(x)\) も \(x=h(y)\) も存在しません。""",
 [('Implicit function theorem','陰関数定理',r"\begin{aligned}&F(x_0,y_0)=c,\ \ F_y(x_0,y_0)\ne0\\&\quad\Longrightarrow\ F(x,g(x))=c\ \text{near }x_0\end{aligned}"),
  ('Slope','傾き',r"g'(x)=-\frac{F_x}{F_y}"),
  ('Second derivative','2 階導関数',r"g''=-\frac{F_{xx}F_y^2-2F_{xy}F_xF_y+F_{yy}F_x^2}{F_y^3}")],
 r'On the unit circle \(F=x^2+y^2\), at \((0.6,0.8)\): \(F_y=1.6\ne0\), so \(y=g(x)\) near \(x=0.6\), with \(g^\prime=-F_x/F_y=-1.2/1.6=-0.75\) and \(g^{\prime\prime}=-(2\cdot1.6^2+2\cdot1.2^2)/1.6^3=-1.953\). Indeed \(g(x)=\sqrt{1-x^2}\) has \(g^\prime(0.6)=-0.6/0.8\) and \(g^{\prime\prime}(0.6)=-1/0.8^3\). The branch runs from \(x=-1\) to \(x=1\) and stops at the vertical tangents, where \(F_y=2y=0\).',
 r'単位円 \(F=x^2+y^2\) の \((0.6,0.8)\) では \(F_y=1.6\ne0\) なので、\(x=0.6\) の近くで \(y=g(x)\) となり、\(g^\prime=-F_x/F_y=-1.2/1.6=-0.75\)、\(g^{\prime\prime}=-(2\cdot1.6^2+2\cdot1.2^2)/1.6^3=-1.953\) です。実際、\(g(x)=\sqrt{1-x^2}\) では \(g^\prime(0.6)=-0.6/0.8\)、\(g^{\prime\prime}(0.6)=-1/0.8^3\) です。枝は \(x=-1\) から \(x=1\) まで続き、\(F_y=2y=0\) となる縦の接線で止まります。',
 r'The theorem is local: the box can be small, and it says nothing about other points of the curve on the same vertical line. \(F_y=0\) does not make the curve rough: at \((1,0)\) the circle is perfectly smooth and \(x=h(y)\) works instead. The box in the figure is found by checking the two conditions of the proof on a fine grid.',
 r'定理は局所的です。箱は小さいこともあり、同じ縦線上の曲線のほかの点については何も述べません。\(F_y=0\) でも曲線がなめらかでなくなるわけではありません。\((1,0)\) で円は完全になめらかで、代わりに \(x=h(y)\) が使えます。図の箱は、証明の二つの条件を細かい格子で確かめて求めています。',
 'What goes wrong at the center of the lemniscate, where the curve crosses itself?','曲線が自分自身と交わるレムニスケートの中心では何が起こりますか？',
 r'Both partial derivatives of \(F\) vanish there, so neither form of the theorem applies. Two branches of the curve cross at the origin, and no single function \(y=g(x)\) or \(x=h(y)\) describes the curve near it.',
 r'そこでは \(F\) の二つの偏微分がどちらも 0 になるので、定理はどちらの形でも使えません。原点で曲線の二本の枝が交わり、その近くの曲線を一つの関数 \(y=g(x)\) や \(x=h(y)\) で表すことはできません。',
 [c('fn','Curve','曲線',0,2,1,0,[['Circle','円'],['Cubic','3 次曲線'],['Lemniscate','レムニスケート']]),p('px',r'Point \(x_0\)',r'点 \(x_0\)',-2,2,0.01,0.6),p('py',r'Point \(y_0\)',r'点 \(y_0\)',-1.6,1.6,0.01,0.8)]),
L('mvd-inverse-map','3. The inverse function theorem: area, folds and the contraction','3. 逆関数定理：面積、折り目、縮小写像',
 r"""A map \(F\) of the plane sends a small disc about \(p\) to a region that, for a small enough disc, is almost the ellipse \(F(p)+DF(p)(\text{disc})\). So the Jacobian determinant is the local scale of area, with a sign for orientation: the ratio of the signed areas tends to \(\det DF(p)\).

Try: Move the target \(\mathbf q\) inside and outside the teal circle and watch whether the iteration finds a preimage.

Where \(\det DF(p)\ne0\), the inverse function theorem says \(F\) is one to one near \(p\), its inverse is differentiable, and \(D(F^{-1})=DF(p)^{-1}\). The proof is an iteration you can run: to solve \(F(\mathbf x)=\mathbf q\), repeat \(\mathbf x\mapsto\mathbf x-DF(p)^{-1}(F(\mathbf x)-\mathbf q)\). On a disc where \(DF\) stays close to \(DF(p)\) this is a contraction with factor \(\kappa<1\), so every target within \(\rho=(1-\kappa)\,\delta\,\sigma_{\min}\) of \(F(p)\), the teal circle, has exactly one preimage in the disc.

The cusp map shows where this breaks: on the parabola \(x=-3y^2\) the determinant vanishes, the plane is folded over, and the images of the fold bound a cusp inside which every point has three preimages. Squaring and polar coordinates show the other limit: invertible near every good point, yet not one to one overall.""",
 r"""平面の写像 \(F\) は、\(p\) のまわりの小さな円板を、円板が十分小さければほぼ楕円 \(F(p)+DF(p)(\text{円板})\) である領域に写します。したがってヤコビ行列式は面積の局所的な倍率で、符号は向きを表します。符号付き面積の比は \(\det DF(p)\) に近づきます。

試す：目標 \(\mathbf q\) を青緑の円の内と外に動かし、反復が逆像を見つけるかどうかを確かめてください。

\(\det DF(p)\ne0\) のところでは、逆関数定理により \(F\) は \(p\) の近くで一対一で、逆写像は微分可能で、\(D(F^{-1})=DF(p)^{-1}\) です。証明は実際に動かせる反復です。\(F(\mathbf x)=\mathbf q\) を解くために \(\mathbf x\mapsto\mathbf x-DF(p)^{-1}(F(\mathbf x)-\mathbf q)\) を繰り返します。\(DF\) が \(DF(p)\) に近いままの円板の上では、これは比 \(\kappa<1\) の縮小写像なので、\(F(p)\) から距離 \(\rho=(1-\kappa)\,\delta\,\sigma_{\min}\) 以内のどの目標、つまり青緑の円の中の目標も、円板の中にちょうど一つの逆像をもちます。

カスプ写像はこれが崩れるところを示します。放物線 \(x=-3y^2\) の上では行列式が 0 になって平面が折り重なり、折り目の像がカスプを囲み、その内側のどの点も逆像を三つもちます。2 乗写像と極座標はもう一つの限界を示します。よい点の近くではどこでも可逆なのに、全体としては一対一ではありません。""",
 [('Inverse function theorem','逆関数定理',r"\begin{aligned}&\det DF(p)\ne0\ \Longrightarrow\ F^{-1}\ \text{exists near }F(p)\\&D(F^{-1})(F(p))=DF(p)^{-1}\end{aligned}"),
  ('Scale of area','面積の倍率',r"\frac{\operatorname{area}F(B_\delta)}{\operatorname{area}B_\delta}\to\det DF(p)"),
  ('Iteration for the inverse','逆写像を求める反復',r"\Phi(\mathbf x)=\mathbf x-DF(p)^{-1}\bigl(F(\mathbf x)-\mathbf q\bigr)"),
  ('Contraction factor and radius','縮小の比と半径',r"\begin{aligned}\kappa&=\max_{B_\delta}\|I-DF(p)^{-1}DF\|\\\rho&=(1-\kappa)\,\delta\,\sigma_{\min}\bigl(DF(p)\bigr)\end{aligned}")],
 r'For the cusp map \(F(x,y)=(x,\ y^3+xy)\) at \(p=(0.9,0.5)\): \(DF(p)=\begin{pmatrix}1&0\\0.5&1.65\end{pmatrix}\), \(\det DF(p)=3(0.25)+0.9=1.65\), and \(DF(p)^{-1}=\begin{pmatrix}1&0\\-0.303&0.606\end{pmatrix}\), which is the derivative of the local inverse at \(F(p)=(0.9,0.575)\). On the disc of radius \(0.25\) the contraction factor is \(\kappa=0.602\), so every target within \(\rho=0.093\) of \(F(p)\) has exactly one preimage in the disc.',
 r'カスプ写像 \(F(x,y)=(x,\ y^3+xy)\) の \(p=(0.9,0.5)\) では、\(DF(p)=\begin{pmatrix}1&0\\0.5&1.65\end{pmatrix}\)、\(\det DF(p)=3(0.25)+0.9=1.65\)、\(DF(p)^{-1}=\begin{pmatrix}1&0\\-0.303&0.606\end{pmatrix}\) で、これが \(F(p)=(0.9,0.575)\) での局所逆写像の微分です。半径 \(0.25\) の円板では縮小の比は \(\kappa=0.602\) なので、\(F(p)\) から \(\rho=0.093\) 以内のどの目標も円板の中にちょうど一つの逆像をもちます。',
 r'The theorem is local. \(z\mapsto z^2\) has \(\det DF\ne0\) away from the origin and is still two to one; polar coordinates have \(\det DF=r\ne0\) for \(r>0\) and still send \(\theta\) and \(\theta+2\pi\) to the same point. The condition is sufficient, not necessary: \(x\mapsto x^3\) is one to one with zero derivative at 0, but its inverse is not differentiable there. In the polar view the two axes have different scales.',
 r'定理は局所的です。\(z\mapsto z^2\) は原点以外で \(\det DF\ne0\) ですが、それでも二対一です。極座標は \(r>0\) で \(\det DF=r\ne0\) ですが、それでも \(\theta\) と \(\theta+2\pi\) を同じ点に写します。条件は十分条件で、必要条件ではありません。\(x\mapsto x^3\) は 0 で微分が 0 なのに一対一ですが、その逆写像は 0 で微分可能ではありません。極座標の表示では二つの軸の目盛りが異なります。',
 'The cube function on the line is one to one, yet its derivative vanishes at 0. Does that contradict the theorem?','直線上の 3 乗関数は一対一なのに 0 で微分が 0 になります。これは定理に矛盾しますか？',
 r'No. A non-zero derivative is sufficient for a local inverse, not necessary. What fails at 0 is the differentiability of the inverse: the cube root has infinite slope there, just as \(D(F^{-1})=1/F^\prime\) predicts.',
 r'いいえ。微分が 0 でないことは局所逆写像があるための十分条件で、必要条件ではありません。0 で成り立たなくなるのは逆写像の微分可能性で、\(D(F^{-1})=1/F^\prime\) が予言するとおり、3 乗根はそこで傾きが無限大になります。',
 [c('map','Map','写像',0,2,1,0,[['Cusp','カスプ'],['Squaring','2 乗'],['Polar','極座標']]),p('px',r'Point \(p\), first coordinate',r'点 \(p\) の第 1 座標',-1.5,2.4,0.01,0.9),p('py',r'Point \(p\), second coordinate',r'点 \(p\) の第 2 座標',-3.6,3.6,0.01,0.5),p('qu',r'Target \(\mathbf q\), \(u\)',r'目標 \(\mathbf q\) の \(u\)',-2.6,2.6,0.01,0.95),p('qv',r'Target \(\mathbf q\), \(v\)',r'目標 \(\mathbf q\) の \(v\)',-2.6,2.6,0.01,0.63),p('d',r'Disc radius \(\delta\)',r'円板の半径 \(\delta\)',0.05,0.6,0.01,0.25)])])
