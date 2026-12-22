# Addition by hand: conformal maps and analytic continuation (exec'd by build.py). Lab 3 is 3D.
add_expansion('conformal-maps','Conformal maps and analytic continuation','等角写像と解析接続',r"""A holomorphic function with non-zero derivative is conformal: near each point \(z_0\) it acts as \(w\approx f(z_0)+f'(z_0)(z-z_0)\), a rotation by \(\arg f'(z_0)\) and a scaling by \(|f'(z_0)|\), so it preserves the angle at which any two curves cross and carries small squares to small squares. Conformal maps are the tool for moving a problem from a hard domain to an easy one, because harmonic functions stay harmonic under them: a temperature, an electric potential or the stream function of an ideal flow solved in a disc or a half-plane can be carried to any domain the disc can be mapped onto.

The Riemann mapping theorem says how many domains that is: every simply connected open set \(\Omega\subsetneq\mathbb C\) is the image of the unit disc under a conformal bijection \(F\), and \(F\) is unique once \(F(0)=w_0\) and \(F'(0)>0\) are fixed. The number \(F'(0)\) is the conformal radius of \(\Omega\) at \(w_0\), and two classical inequalities trap the distance \(d\) from \(w_0\) to the boundary between \(F'(0)/4\) (Koebe's quarter theorem) and \(F'(0)\) (Schwarz's lemma).

The theorem proves existence without a formula, but many maps can be written down: Möbius maps for half-planes and discs, logarithms for strips, the Koebe function for a slit plane, the Schwarz-Christoffel integral \(\int\prod_k(1-z/z_k)^{\alpha_k-1}\,dz\) for polygons, and the Joukowski map \(z+1/z\) for airfoils.

The other half of the subject asks how far a holomorphic function can be extended. A power series converges in the largest disc that avoids the singularities; re-expanding it about a point near the edge gives a new disc that may reach further, and a chain of such discs continues the function along a path. The result can depend on the path: continuing \(\log z\) once round \(0\) adds \(2\pi i\), and continuing \(\sqrt z\) changes its sign. Gathering all the continuations into one object gives the Riemann surface of the function, on which it is single-valued. Some functions cannot be continued at all: the series \(\sum_k z^{2^k}\) has every point of \(|z|=1\) as a singularity.

The experiments map the disc onto six domains with a draggable center, carry potential flow through a corner map and the Joukowski map, and build the Riemann surfaces of \(\log z\), \(\sqrt z\) and \(\sqrt[3]z\) out of a chain of power-series discs.""",r"""微分が 0 にならない正則関数は等角です。各点 \(z_0\) の近くで \(w\approx f(z_0)+f'(z_0)(z-z_0)\) とふるまい、これは \(\arg f'(z_0)\) の回転と \(|f'(z_0)|\) 倍の拡大なので、2 本の曲線が交わる角度を保ち、小さな正方形を小さな正方形に移します。等角写像は、問題を難しい領域から易しい領域へ移すための道具です。調和関数は等角写像で移しても調和関数のままなので、円板や上半平面で解いた温度、電位、理想流体の流れ関数を、円板を写せるどの領域へも運べます。

どれだけの領域がそうなのかを答えるのがリーマンの写像定理です。\(\mathbb C\) 全体でない単連結な開集合 \(\Omega\) はどれも、単位円板の等角な全単射 \(F\) による像であり、\(F(0)=w_0\) と \(F'(0)>0\) を決めれば \(F\) はただ一つです。数 \(F'(0)\) は \(w_0\) での \(\Omega\) の等角半径で、二つの古典的な不等式が \(w_0\) から境界までの距離 \(d\) を \(F'(0)/4\)（ケーベの 4 分の 1 定理）と \(F'(0)\)（シュワルツの補題）の間にはさみます。

定理は式を与えずに存在を示しますが、書き下せる写像もたくさんあります。半平面や円板にはメビウス変換、帯には対数、切れ目の入った平面にはケーベ関数、多角形にはシュワルツ・クリストッフェル積分 \(\int\prod_k(1-z/z_k)^{\alpha_k-1}\,dz\)、翼形にはジューコフスキー写像 \(z+1/z\) があります。

この分野のもう半分は、正則関数をどこまで延ばせるかという問いです。べき級数は特異点を避ける最大の円板で収束します。縁に近い点のまわりで展開し直すと、さらに先まで届く新しい円板が得られ、そのような円板の鎖が道に沿って関数を接続します。結果は道によることがあります。\(\log z\) を \(0\) のまわりに一回接続すると \(2\pi i\) が加わり、\(\sqrt z\) を接続すると符号が変わります。すべての接続を一つにまとめると関数のリーマン面が得られ、その上で関数は一価になります。まったく接続できない関数もあります。級数 \(\sum_k z^{2^k}\) では \(|z|=1\) のすべての点が特異点です。

ここでの実験では、中心をドラッグしながら円板を六つの領域へ写し、角の写像とジューコフスキー写像でポテンシャル流を運び、べき級数の円板の鎖から \(\log z\)、\(\sqrt z\)、\(\sqrt[3]z\) のリーマン面を組み立てます。""",'analysis','Complex analysis: holomorphic functions, power series, the logarithm and branch points, Cauchy\'s theorem','複素解析：正則関数、べき級数、対数と分岐点、コーシーの定理','MIT OpenCourseWare · 18.04 Complex Variables with Applications (J. Orloff, 2018): conformal maps, two-dimensional hydrodynamics, analytic continuation','https://ocw.mit.edu/courses/18-04-complex-variables-with-applications-spring-2018/',[
L('cm-riemann','1. The Riemann mapping theorem by example','1. 例で見るリーマンの写像定理',
 r"""The figure on the left is the unit disc with a polar grid; on the right is its image under the Riemann map \(F\) onto one of six domains: the upper half-plane, the strip \(|\operatorname{Im}w|<\pi/2\), the plane slit along \((-\infty,-\tfrac14]\), and the regular triangle, square and hexagon.

Try: Drag \(w_0\) and the whole grid follows: the center circle shrinks round \(w_0\) and the outer circles hug the boundary.

The basic maps are \(i(1+z)/(1-z)\), \(\log\frac{1+z}{1-z}\), the Koebe function \(z/(1-z)^2\) and the Schwarz-Christoffel integral \(\int_0^z(1-s^n)^{-2/n}\,ds\), summed here as a power series. Each is composed with a disc automorphism \(\phi(z)=(e^{it}z+a)/(1+\bar ae^{it}z)\) chosen so that \(F(0)=w_0\) and \(F'(0)>0\); by the uniqueness half of the theorem this is the only such map.

The grid lines cross at right angles everywhere in both pictures, and the orange cross through \(z\) shows a right angle carried to a right angle with the rotation \(\arg F'(z)\) and the scale \(|F'(z)|\) in the readout. Two dashed circles about \(w_0\) test the two inequalities: the violet one has radius \(F'(0)/4\) and always lies inside \(\Omega\) (Koebe), and the gray one, the largest disc in \(\Omega\), never has radius more than \(F'(0)\) (Schwarz). For the slit plane with \(w_0=0\) the violet circle touches the slit: the Koebe function is the extreme case.""",
 r"""左の図は極座標の格子を描いた単位円板、右はそのリーマン写像 \(F\) による六つの領域のどれかへの像です。領域は上半平面、帯 \(|\operatorname{Im}w|<\pi/2\)、\((-\infty,-\tfrac14]\) に沿って切れ目を入れた平面、正三角形、正方形、正六角形です。

試す：\(w_0\) をドラッグすると格子全体がついてきます。中心の円は \(w_0\) のまわりに縮み、外側の円は境界に沿います。

基本となる写像は \(i(1+z)/(1-z)\)、\(\log\frac{1+z}{1-z}\)、ケーベ関数 \(z/(1-z)^2\)、シュワルツ・クリストッフェル積分 \(\int_0^z(1-s^n)^{-2/n}\,ds\) で、最後のものはここではべき級数として足し合わせています。それぞれに円板の自己同型 \(\phi(z)=(e^{it}z+a)/(1+\bar ae^{it}z)\) を合成し、\(F(0)=w_0\)、\(F'(0)>0\) となるようにしています。定理の一意性の部分により、このような写像はこれだけです。

どちらの図でも格子の線はいたるところで直角に交わり、\(z\) を通るオレンジの十字は、直角が直角に移る様子を、表示欄の回転 \(\arg F'(z)\) と倍率 \(|F'(z)|\) とともに示します。\(w_0\) を中心とする二つの破線の円が二つの不等式を確かめます。紫の円は半径 \(F'(0)/4\) で、いつも \(\Omega\) の内側にあり（ケーベ）、灰色の円は \(\Omega\) に入る最大の円板で、その半径は \(F'(0)\) を超えません（シュワルツ）。切れ目の入った平面で \(w_0=0\) とすると紫の円は切れ目に接します。ケーベ関数は極端な場合なのです。""",
 [('Riemann map','リーマン写像',r"\begin{aligned}&F:\mathbb D\xrightarrow{\ \sim\ }\Omega\\&F(0)=w_0,\ F'(0)>0\end{aligned}"),
  ('Distance to the boundary','境界までの距離',r"\frac{F'(0)}{4}\le\operatorname{dist}(w_0,\partial\Omega)\le F'(0)"),
  ('Map onto a polygon','多角形への写像',r"F(z)=\int_0^z\prod_k\Bigl(1-\frac{s}{z_k}\Bigr)^{\alpha_k-1}ds")],
 r"The strip \(|\operatorname{Im}w|<\pi/2\) at \(w_0=iy\). The map \(f(z)=\log\frac{1+z}{1-z}\) sends \(a=i\tan(y/2)\) to \(iy\), and \(f'(z)=2/(1-z^2)\). So \(F'(0)=|f'(a)|(1-|a|^2)=2\,\frac{1-\tan^2(y/2)}{1+\tan^2(y/2)}=2\cos y\). On the center line \(R=2\) and \(d=\pi/2\), so \(d/R=\pi/4\approx0.785\), inside \([\tfrac14,1]\); near the edge both tend to \(0\) with \(d/R\to\tfrac12\).",
 r"帯 \(|\operatorname{Im}w|<\pi/2\) の \(w_0=iy\) を考えます。写像 \(f(z)=\log\frac{1+z}{1-z}\) は \(a=i\tan(y/2)\) を \(iy\) に移し、\(f'(z)=2/(1-z^2)\) です。したがって \(F'(0)=|f'(a)|(1-|a|^2)=2\,\frac{1-\tan^2(y/2)}{1+\tan^2(y/2)}=2\cos y\) です。中心線上では \(R=2\)、\(d=\pi/2\) なので \(d/R=\pi/4\approx0.785\) で、\([\tfrac14,1]\) に入っています。縁に近づくとどちらも \(0\) に近づき、\(d/R\to\tfrac12\) です。",
 r"Conformality holds where \(F'\neq0\), which is everywhere inside the disc; it fails on the boundary at the prevertices of corners, where a straight angle \(\pi\) becomes the interior angle \(\alpha\pi\). The theorem needs \(\Omega\) simply connected and not the whole plane: an annulus is never conformally equivalent to a disc, and \(\mathbb C\) itself admits no bounded non-constant map by Liouville's theorem. The polygon maps are computed from a series that converges slowly near the corners, so the outermost grid circle is drawn at \(|z|=0.97\) and the boundary is drawn exactly.",
 r"等角性は \(F'\neq0\) のところで成り立ち、円板の内部ではいたるところでそうです。境界上の角の前頂点では成り立たず、そこでは平角 \(\pi\) が内角 \(\alpha\pi\) になります。定理には \(\Omega\) が単連結で平面全体でないことが必要です。円環は円板と等角同値になることはなく、\(\mathbb C\) そのものはリウヴィルの定理により定数でない有界な写像をもちません。多角形への写像は角の近くでゆっくり収束する級数から計算するので、いちばん外側の格子の円は \(|z|=0.97\) に描き、境界は正確に描いています。",
 'What is the conformal radius of the upper half-plane at the point 3i?','上半平面の点 3i での等角半径はいくつですか？',
 r"\(6\). The map \(3i\frac{1+z}{1-z}\) sends \(0\) to \(3i\) with derivative \(6i\) at \(0\); rotating the disc makes it \(6\). In general \(R=2\operatorname{Im}w_0\), twice the distance to the boundary.",
 r"\(6\) です。写像 \(3i\frac{1+z}{1-z}\) は \(0\) を \(3i\) に移し、\(0\) での微分は \(6i\) です。円板を回すとそれが \(6\) になります。一般に \(R=2\operatorname{Im}w_0\) で、境界までの距離の 2 倍です。",
 [c('dom',r'Domain \(\Omega\)',r'領域 \(\Omega\)',0,5,1,4,[['Half-plane','半平面'],['Strip','帯'],['Slit plane','切れ目の平面'],['Triangle','三角形'],['Square','正方形'],['Hexagon','六角形']]),p('ar',r'\(|a|\), where \(F(0)=f(a)\)',r'\(|a|\)（\(F(0)=f(a)\)）',0,0.9,0.01,0.35),p('ath',r'\(\arg a\) (degrees)',r'\(\arg a\)（度）',-180,180,1,40)]),
L('cm-flow','2. Potential flow carried by a conformal map','2. 等角写像で運ぶポテンシャル流',
 r"""In two-dimensional ideal flow the velocity is \(u-iv=W'(z)\) for a complex potential \(W=\phi+i\psi\) whose imaginary part \(\psi\) is constant along streamlines. If \(z=F(\zeta)\) is conformal, then \(W(F^{-1}(z))\) is again a complex potential: the streamlines of the \(\zeta\)-flow are carried to streamlines in the \(z\)-plane, and walls go to walls. Only the speeds change, by the chain rule \(dW/dz=(dW/d\zeta)/F'(\zeta)\).

Try: Open the corner angle \(\theta\), then choose the airfoil and set the circulation to the Kutta value.

The first map, \(z=\zeta^{\theta/\pi}\), opens uniform flow over a wall into flow in a corner of angle \(\theta\); the speed near the vertex is \((\pi/\theta)r^{\pi/\theta-1}\), zero in a concave corner and infinite round a convex one. The second, the Joukowski map \(z=\zeta+1/\zeta\), sends a circle through \(\zeta=1\) to an airfoil with a sharp trailing edge at \(z=2\), where \(F'(1)=0\).

Flow past the circle with circulation \(\Gamma\) maps to flow past the airfoil, and only one circulation, the Kutta value \(\Gamma_K=4\pi\rho U\sin(\alpha+\beta)\), puts the rear stagnation point at \(\zeta=1\) so that the speed at the edge stays finite. The lift per unit span is then \(\rho_{\text{air}}U\Gamma\) (Kutta-Joukowski).

The marked particles are released in rows and move with the true velocity of each plane, so the same streamline is traveled at different speeds: above an airfoil with lift, the upper rows race ahead of the lower ones and reach the trailing edge first.""",
 r"""2 次元の理想流体では、速度は複素速度ポテンシャル \(W=\phi+i\psi\) によって \(u-iv=W'(z)\) と表され、虚部 \(\psi\) は流線に沿って一定です。\(z=F(\zeta)\) が等角なら \(W(F^{-1}(z))\) もまた複素速度ポテンシャルです。\(\zeta\) 平面の流れの流線は \(z\) 平面の流線に運ばれ、壁は壁に移ります。変わるのは速さだけで、連鎖律から \(dW/dz=(dW/d\zeta)/F'(\zeta)\) です。

試す：角の角度 \(\theta\) を開いてから、翼形を選び、循環をクッタの値にしてください。

一つ目の写像 \(z=\zeta^{\theta/\pi}\) は、壁の上の一様流を角度 \(\theta\) の角の中の流れに開きます。頂点の近くの速さは \((\pi/\theta)r^{\pi/\theta-1}\) で、へこんだ角では 0、出っ張った角のまわりでは無限大です。二つ目のジューコフスキー写像 \(z=\zeta+1/\zeta\) は、\(\zeta=1\) を通る円を、\(z=2\) に鋭い後縁をもつ翼形に写します。そこでは \(F'(1)=0\) です。

循環 \(\Gamma\) をもつ円を過ぎる流れは翼を過ぎる流れに写りますが、後ろのよどみ点を \(\zeta=1\) に置いて後縁での速さを有限に保つ循環はクッタの値 \(\Gamma_K=4\pi\rho U\sin(\alpha+\beta)\) ただ一つです。このとき単位幅あたりの揚力は \(\rho_{\text{air}}U\Gamma\) です（クッタ・ジューコフスキーの定理）。

目印の粒子は列にして放され、それぞれの平面の本当の速度で動くので、同じ流線を異なる速さで進みます。揚力のある翼の上では、上側の列が下側の列より先に進み、先に後縁に着きます。""",
 [('Velocity under the map','写像による速度',r"\frac{dW}{dz}=\frac{dW/d\zeta}{F'(\zeta)}"),
  ('Flow past a circle','円を過ぎる流れ',r"\begin{aligned}W(\zeta)={}&U\bigl(\zeta-\mu\bigr)e^{-i\alpha}+\frac{U\rho^2e^{i\alpha}}{\zeta-\mu}\\&{}+\frac{i\Gamma}{2\pi}\log(\zeta-\mu)\end{aligned}"),
  ('Kutta circulation','クッタの循環',r"\Gamma_K=4\pi\rho U\sin(\alpha+\beta)"),
  ('Lift coefficient','揚力係数',r"C_L=\frac{2\Gamma}{Uc}")],
 r"The flat plate: \(\mu=0\), \(\rho=1\), so the circle is \(|\zeta|=1\) and its image is the segment \([-2,2]\), chord \(c=4\). The trailing edge is the image of \(\zeta=1\), \(\beta=0\), and the Kutta circulation is \(\Gamma_K=4\pi U\sin\alpha\). The lift coefficient is \(C_L=2\Gamma/(Uc)=2\pi\sin\alpha\), about \(0.11\) per degree for small angles: the lift slope of thin-airfoil theory. At \(\alpha=8^\circ\), \(C_L=0.874\).",
 r"平板の場合：\(\mu=0\)、\(\rho=1\) なので円は \(|\zeta|=1\) で、その像は線分 \([-2,2]\)、翼弦は \(c=4\) です。後縁は \(\zeta=1\) の像で \(\beta=0\)、クッタの循環は \(\Gamma_K=4\pi U\sin\alpha\) です。揚力係数は \(C_L=2\Gamma/(Uc)=2\pi\sin\alpha\) で、小さな角では 1 度あたり約 \(0.11\)、薄翼理論の揚力傾斜です。\(\alpha=8^\circ\) では \(C_L=0.874\) です。",
 r"This is ideal (inviscid, irrotational, incompressible) flow. It predicts lift well at small angles of attack but no drag at all (d'Alembert's paradox), and real flow separates from convex corners and from an airfoil at large angles instead of turning round at infinite speed. The circulation is not determined by the potential flow itself; the Kutta condition is a physical choice that viscosity makes in reality. Speeds are shown up to \(2.4\,U\); faster regions are drawn at full shade.",
 r"これは理想流体（粘性がなく、渦なしで、非圧縮）の流れです。小さな迎え角では揚力をよく予言しますが、抗力はまったく出ません（ダランベールのパラドックス）。実際の流れは、出っ張った角や大きな迎え角の翼からは、無限大の速さで回り込む代わりに剥離します。循環はポテンシャル流そのものからは決まりません。クッタ条件は、現実には粘性が行う物理的な選択です。速さは \(2.4\,U\) まで濃淡で示し、それより速いところはいちばん濃く描いています。",
 'Why must the speed be infinite at the sharp trailing edge unless the Kutta condition holds?','クッタ条件が成り立たないと、鋭い後縁で速さが無限大になるのはなぜですか？',
 r"Because the trailing edge is the image of \(\zeta=1\), where \(F'(1)=0\). The speed in the \(z\)-plane is \(|dW/d\zeta|/|F'(\zeta)|\), so it is infinite there unless \(dW/d\zeta=0\) at \(\zeta=1\), which says exactly that the rear stagnation point is at \(\zeta=1\).",
 r"後縁は \(F'(1)=0\) となる \(\zeta=1\) の像だからです。\(z\) 平面での速さは \(|dW/d\zeta|/|F'(\zeta)|\) なので、\(\zeta=1\) で \(dW/d\zeta=0\) でない限りそこで無限大になります。この条件は、後ろのよどみ点が \(\zeta=1\) にあることにほかなりません。",
 [c('mode','Map','写像',0,1,1,1,[[r'Corner \(\zeta^{\theta/\pi}\)',r'角 \(\zeta^{\theta/\pi}\)'],[r'Joukowski \(\zeta+1/\zeta\)',r'ジューコフスキー \(\zeta+1/\zeta\)']]),p('wedge',r'Corner angle \(\theta\) (degrees)',r'角の角度 \(\theta\)（度）',30,360,5,270),p('aoa',r'Angle of attack \(\alpha\) (degrees)',r'迎え角 \(\alpha\)（度）',-6,16,1,8),p('gam',r'Circulation \(\Gamma/\Gamma_K\)',r'循環 \(\Gamma/\Gamma_K\)',0,1.5,0.05,1),p('mux',r'\(\operatorname{Re}\mu\) (thickness)',r'\(\operatorname{Re}\mu\)（厚み）',-0.3,0,0.01,-0.1),p('muy',r'\(\operatorname{Im}\mu\) (camber)',r'\(\operatorname{Im}\mu\)（そり）',-0.25,0.25,0.01,0.1)]),
L('cm-continuation','3. Analytic continuation by a chain of discs','3. 円板の鎖による解析接続',
 r"""Weierstrass built analytic continuation out of power series. A function element is a power series \(\sum a_n(z-c)^n\) together with its disc of convergence, whose radius is the distance from \(c\) to the nearest singularity. Pick a new center \(c'\) inside the disc, re-expand there, and the new disc may reach beyond the old one; a chain of such discs along a path continues the function along the path.

Try: Drag the end of the path round \(0\): after one turn \(\log z\) has gained \(2\pi i\), \(\sqrt z\) has changed sign and \(\sqrt[3]z\) has been multiplied by \(e^{2\pi i/3}\).

For \(\log z\) the element at \(c\) is \(f(c)+\sum_{n\ge1}(-1)^{n+1}(z-c)^n/(nc^n)\), and for \(z^p\) it is \(f(c)\sum_n\binom pn((z-c)/c)^n\): the radius is \(|c|\) and the coefficients do not depend on any branch cut. The experiment sums these series term by term from one center to the next, starting from the principal value at \(z=1\).

Lifted to height \(\operatorname{Im}w\), each disc becomes a patch of a surface, and the patches fit together into the Riemann surface: a helicoid for \(\log z\), two sheets for \(\sqrt z\), three for \(\sqrt[3]z\). On a circle the centers must be less than \(60^\circ\) apart, since a chord of angle \(\Delta\) has length \(2\sin(\Delta/2)|c|\); with larger steps the next center falls outside the disc and the series diverges there. The last function, \(\sum_kz^{2^k}\), has the whole unit circle as a natural boundary: the discs shrink to radius \(1-|c|\) and the chain can never leave.""",
 r"""ワイエルシュトラスは解析接続をべき級数から組み立てました。関数要素とは、べき級数 \(\sum a_n(z-c)^n\) とその収束円板の組で、収束半径は \(c\) から最も近い特異点までの距離です。円板の中に新しい中心 \(c'\) を選んでそこで展開し直すと、新しい円板は古い円板の外まで届くことがあります。道に沿ったそのような円板の鎖が、道に沿って関数を接続します。

試す：道の終点を \(0\) のまわりにドラッグしてください。一回まわると \(\log z\) には \(2\pi i\) が加わり、\(\sqrt z\) は符号が変わり、\(\sqrt[3]z\) は \(e^{2\pi i/3}\) 倍になります。

\(\log z\) の \(c\) での要素は \(f(c)+\sum_{n\ge1}(-1)^{n+1}(z-c)^n/(nc^n)\)、\(z^p\) の要素は \(f(c)\sum_n\binom pn((z-c)/c)^n\) で、半径は \(|c|\)、係数はどんな切れ目にもよりません。この実験では、\(z=1\) での主値から出発し、これらの級数を中心から次の中心へ項ごとに足していきます。

高さ \(\operatorname{Im}w\) に持ち上げると各円板は面の一片になり、それらがつながってリーマン面になります。\(\log z\) ではらせん面、\(\sqrt z\) では 2 枚、\(\sqrt[3]z\) では 3 枚のシートです。円の上では、中心どうしは \(60^\circ\) 未満しか離せません。角 \(\Delta\) の弦の長さは \(2\sin(\Delta/2)|c|\) だからです。刻みがそれより大きいと次の中心は円板の外に出て、級数はそこで発散します。最後の関数 \(\sum_kz^{2^k}\) は単位円全体を自然境界にもちます。円板は半径 \(1-|c|\) に縮み、鎖は決して外へ出られません。""",
 [('Series for the logarithm','対数の級数',r"\log z=f(c)+\sum_{n\ge1}\frac{(-1)^{n+1}}{n}\Bigl(\frac{z-c}{c}\Bigr)^{n}"),
  ('Series for a power','べきの級数',r"z^{p}=f(c)\sum_{n\ge0}\binom pn\Bigl(\frac{z-c}{c}\Bigr)^{n}"),
  ('Disc of convergence','収束円板',r"|z-c|<|c|"),
  ('Largest step on a circle','円の上での最大の刻み',r"\begin{aligned}&|c'-c|=2\sin\tfrac\Delta2\,|c|<|c|\\&\quad\iff\Delta<60^\circ\end{aligned}")],
 r"Continue \(\log z\) round \(|z|=1\) with 8 discs, \(45^\circ\) apart. Each step has \(h/c=e^{i\pi/4}-1\), of modulus \(2\sin22.5^\circ=0.765\), and adds \(\operatorname{Log}(e^{i\pi/4})=i\pi/4\) to the value; the series needs about 120 terms for full double precision. After 8 steps the value at \(z=1\) is \(8\cdot i\pi/4=2\pi i\), not \(0\): the chain has climbed one full turn of the helicoid. With 5 steps of \(72^\circ\) the ratio is \(2\sin36^\circ=1.18>1\) and the first series already diverges at the next center.",
 r"\(\log z\) を \(|z|=1\) に沿って、\(45^\circ\) 間隔の 8 個の円板で接続します。各歩は \(h/c=e^{i\pi/4}-1\)（絶対値 \(2\sin22.5^\circ=0.765\)）で、値に \(\operatorname{Log}(e^{i\pi/4})=i\pi/4\) を加えます。倍精度いっぱいの精度には約 120 項が必要です。8 歩の後、\(z=1\) での値は \(0\) ではなく \(8\cdot i\pi/4=2\pi i\) です。鎖はらせん面をちょうど一回りのぼったのです。\(72^\circ\) の 5 歩では比は \(2\sin36^\circ=1.18>1\) となり、最初の級数がもう次の中心で発散します。",
 r"A chain that breaks because the steps are too long says nothing about the function: the continuation along the path exists, and shorter steps find it. What can depend on the path is only the homotopy class of the path in the plane with the singularities removed (the monodromy theorem). The heights in 3D are \(1.5\operatorname{Im}w/2\pi\) for the logarithm and \(0.95\operatorname{Im}w\) for the roots; the self-intersections of the root surfaces are an artifact of drawing them in three dimensions, not of the surfaces. The lacunary surface shows its first seven terms.",
 r"刻みが長すぎて鎖が切れても、関数については何もわかりません。道に沿った接続は存在し、刻みを短くすれば見つかります。道によって変わりうるのは、特異点を除いた平面での道のホモトピー類だけです（モノドロミー定理）。3D の高さは、対数では \(1.5\operatorname{Im}w/2\pi\)、根では \(0.95\operatorname{Im}w\) です。根の面の自己交差は 3 次元に描いたことによるもので、面そのものの性質ではありません。間隙級数の面は最初の 7 項を描いています。",
 'Why is the radius of convergence of the Taylor series of log z about c equal to |c|?','c のまわりの log z のテイラー級数の収束半径が |c| になるのはなぜですか？',
 r"A power series converges in the largest open disc about its center on which the function is holomorphic. Every branch of \(\log z\) is holomorphic on any disc that misses \(0\), and none extends to a neighborhood of \(0\), so the largest disc is \(|z-c|<|c|\). The coefficients \((-1)^{n+1}/(nc^n)\) confirm it by the root test.",
 r"べき級数は、その中心のまわりで関数が正則である最大の開円板で収束します。\(\log z\) のどの分枝も \(0\) を含まない円板の上で正則で、\(0\) の近傍まで延びる分枝はないので、最大の円板は \(|z-c|<|c|\) です。係数 \((-1)^{n+1}/(nc^n)\) に根判定法を使っても確かめられます。",
 [c('fn','Function','関数',0,3,1,0,[[r'\(\log z\)',r'\(\log z\)'],[r'\(\sqrt z\)',r'\(\sqrt z\)'],[r'\(\sqrt[3]z\)',r'\(\sqrt[3]z\)'],[r'\(\sum z^{2^k}\)',r'\(\sum z^{2^k}\)']]),p('ang',r'Total angle of the path (degrees)',r'道の全回転角（度）',-360,720,5,360),p('rad',r'End radius \(|z|\)',r'終点の半径 \(|z|\)',0.3,2,0.05,1),p('step',r'Step between centers \(\Delta\) (degrees)',r'中心の間の刻み \(\Delta\)（度）',15,90,1,45)])])
