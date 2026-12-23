# Addition by hand: tensor calculus (exec'd by build.py). Lab 2 is 3D.
add_expansion('tensor-calculus','Tensors: objects that transform correctly','テンソル：正しく変換される量',r"""A vector is an arrow, and an arrow does not care which coordinates you describe it in. Its components do: change the basis and every number in the list changes, in a definite way that leaves the arrow alone. A tensor is anything whose components change in that disciplined way, and tensor calculus is the bookkeeping that keeps the disciplines straight.

The bookkeeping has three ideas. In a basis that is not orthonormal there are two honest ways to give a vector components, along the basis or against it, and the metric \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\) converts one into the other.

In curvilinear coordinates the basis vectors themselves turn and stretch from point to point, so the derivative of a vector field needs a correction, the Christoffel symbols, which the metric alone determines. And on a curved surface the correction cannot be removed everywhere at once: a vector carried round a loop without ever being turned comes back rotated, by an angle equal to the curvature enclosed.

These experiments put each idea under your hand: a skewed basis whose two kinds of components you can watch disagree and then agree through the metric, a sphere on which a vector is parallel transported round a circle of latitude by integrating the transport equation, and the polar plane, where a perfectly constant field has components that change and the Christoffel symbols cancel the change exactly.""",r"""ベクトルは矢印であり、矢印はどの座標で表されるかを気にしません。気にするのは成分のほうです。基底を取り替えると、成分の並びはどの数も変わりますが、その変わり方は矢印そのものを動かさない決まった変わり方です。成分がこの規律正しい変わり方をするものすべてをテンソルといい、テンソル解析はその規律を正しく保つための記帳法です。

記帳法の考え方は三つあります。正規直交でない基底では、ベクトルに成分を与える正直な方法が二つあり、基底に沿って測るか、基底に対して測るかで、計量 \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\) が一方を他方に変換します。

曲線座標では基底ベクトル自身が点ごとに向きと長さを変えるので、ベクトル場の微分には補正が必要になります。それがクリストッフェル記号で、計量だけから決まります。そして曲がった面では、この補正を至るところで一度に消すことはできません。一度も回さずにループを一周させたベクトルは、囲んだ曲率に等しい角度だけ回って戻ってきます。

ここでの実験では、それぞれの考え方を手で動かせます。二種類の成分が食い違い、計量を通して一致する様子を見る斜めの基底、輸送方程式を積分して緯度の円に沿ってベクトルを平行移動する球面、そして完全に一定の場の成分が変化し、クリストッフェル記号がその変化をちょうど打ち消す極座標の平面です。""",'geometry','Linear algebra (bases, matrices, inverses), multivariable calculus, differential geometry (metrics and surfaces)','線形代数（基底、行列、逆行列）、多変数の微積分、微分幾何（計量と曲面）','S. M. Carroll · Lecture Notes on General Relativity, chapters 1 to 3 (arXiv:gr-qc/9712019)','https://arxiv.org/abs/gr-qc/9712019',[
L('covariant-contravariant','1. Two kinds of components, and the metric between them','1. 二種類の成分と、それをつなぐ計量',
 r"""Give the plane a basis \(\mathbf e_1,\mathbf e_2\) that is neither unit length nor perpendicular. A vector \(\mathbf v\) can be given components in two ways. The contravariant components \(v^i\) are the numbers that rebuild it, \(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\): read them off with the parallelogram rule, sliding along one basis direction until you meet the other.

Try: Drag the two basis vectors and the vector, and watch the indices go up and down while the length \(v_iv^i\) stays fixed.

The covariant components \(v_i=\mathbf v\cdot\mathbf e_i\) are what you get by dropping perpendiculars, scaled by the basis length. For an orthonormal basis the two lists agree; otherwise they do not, and the metric \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\) converts one into the other, \(v_i=g_{ij}v^j\). The dual basis \(\mathbf e^i\), each perpendicular to the other basis vector, makes the picture symmetric: \(\mathbf v=v_i\mathbf e^i\).""",
 r"""平面に、長さが 1 でも直交でもない基底 \(\mathbf e_1,\mathbf e_2\) を入れます。ベクトル \(\mathbf v\) には成分を二通りに与えられます。反変成分 \(v^i\) は、\(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\) のようにベクトルを組み立て直す数で、平行四辺形の規則で読み取ります。一方の基底の向きに沿って滑らせ、もう一方に出会うまで進むのです。

試す：二つの基底ベクトルとベクトルをドラッグして、添字が上がったり下がったりしても長さ \(v_iv^i\) が変わらない様子を見てください。

共変成分 \(v_i=\mathbf v\cdot\mathbf e_i\) は、垂線を下ろして得られる長さに基底の長さを掛けたものです。正規直交基底なら二つの並びは一致しますが、そうでなければ一致せず、計量 \(g_{ij}=\mathbf e_i\cdot\mathbf e_j\) が \(v_i=g_{ij}v^j\) によって一方を他方に変換します。双対基底 \(\mathbf e^i\) は、それぞれがもう一方の基底ベクトルに垂直で、これを使うと \(\mathbf v=v_i\mathbf e^i\) となり、図は対称になります。""",
 [('One vector, two lists','一つのベクトル、二つの成分',r"\mathbf v=v^i\mathbf e_i=v_i\mathbf e^i"),
  ('Lowering an index','添字を下げる',r"v_i=\mathbf v\cdot\mathbf e_i=g_{ij}v^j"),
  ('Metric','計量',r"g_{ij}=\mathbf e_i\cdot\mathbf e_j"),
  ('Dual basis','双対基底',r"\begin{aligned}&\mathbf e^i\cdot\mathbf e_j=\delta^i_j\\&\mathbf e^i=g^{ij}\mathbf e_j\end{aligned}"),
  ('Change of basis','基底の変換',r"\begin{aligned}&\mathbf e'_i=A^j{}_i\,\mathbf e_j\\&\Rightarrow\ v'_i=A^j{}_i\,v_j,\quad v'^i=(A^{-1})^i{}_j\,v^j\end{aligned}")],
 r'Take \(\mathbf e_1=(2,0)\), \(\mathbf e_2=(1,1)\) and \(\mathbf v=(3,2)\). Rebuilding \(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\) gives \(v^2=2\) and \(2v^1+2=3\), so \(v^1=0.5\). Dropping perpendiculars gives \(v_1=\mathbf v\cdot\mathbf e_1=6\) and \(v_2=\mathbf v\cdot\mathbf e_2=5\). The metric is \(g=\begin{pmatrix}4&2\\2&2\end{pmatrix}\), and indeed \(4(0.5)+2(2)=6\), \(2(0.5)+2(2)=5\). The dual basis is \(\mathbf e^1=(0.5,-0.5)\), \(\mathbf e^2=(0,1)\), and \(v_iv^i=6(0.5)+5(2)=13=|\mathbf v|^2\).',
 r'\(\mathbf e_1=(2,0)\)、\(\mathbf e_2=(1,1)\)、\(\mathbf v=(3,2)\) とします。\(\mathbf v=v^1\mathbf e_1+v^2\mathbf e_2\) と組み立て直すと \(v^2=2\)、\(2v^1+2=3\) なので \(v^1=0.5\) です。垂線を下ろすと \(v_1=\mathbf v\cdot\mathbf e_1=6\)、\(v_2=\mathbf v\cdot\mathbf e_2=5\) です。計量は \(g=\begin{pmatrix}4&2\\2&2\end{pmatrix}\) で、確かに \(4(0.5)+2(2)=6\)、\(2(0.5)+2(2)=5\) となります。双対基底は \(\mathbf e^1=(0.5,-0.5)\)、\(\mathbf e^2=(0,1)\) で、\(v_iv^i=6(0.5)+5(2)=13=|\mathbf v|^2\) です。',
 r'The covariant component \(v_1\) is not the length of the perpendicular projection onto \(\mathbf e_1\); it is that length times \(|\mathbf e_1|\). Upper and lower indices are paired only with each other: a sum like \(v^iv^i\) depends on the basis and means nothing. The figure is drawn in the ordinary Euclidean plane, so the dot product used for \(g_{ij}\) is the familiar one.',
 r'共変成分 \(v_1\) は \(\mathbf e_1\) への垂直な射影の長さそのものではなく、その長さに \(|\mathbf e_1|\) を掛けたものです。上付きと下付きの添字は互いにしか組になりません。\(v^iv^i\) のような和は基底によって変わり、意味をもちません。図は通常のユークリッド平面に描いているので、\(g_{ij}\) に使う内積はおなじみのものです。',
 'Why does doubling the first basis vector halve one kind of component and double the other?','一つめの基底ベクトルを 2 倍にすると、一方の種類の成分は半分に、もう一方は 2 倍になるのはなぜですか？',
 r'The vector itself has not changed. To rebuild it with a basis vector twice as long you need half as many of them, so \(v^1\) halves: it varies against the basis, contravariantly. The dot product \(\mathbf v\cdot\mathbf e_1\) grows with \(\mathbf e_1\), so \(v_1\) doubles: it varies with the basis, covariantly.',
 r'ベクトルそのものは変わっていません。2 倍の長さの基底ベクトルで組み立て直すには半分の個数で足りるので、\(v^1\) は半分になります。基底と逆向きに変わる、つまり反変です。内積 \(\mathbf v\cdot\mathbf e_1\) は \(\mathbf e_1\) とともに大きくなるので \(v_1\) は 2 倍になります。基底と同じ向きに変わる、つまり共変です。',
 [p('a',r'Length \(|\mathbf e_1|\)',r'長さ \(|\mathbf e_1|\)',0.5,2.5,0.05,1.4),p('b',r'Length \(|\mathbf e_2|\)',r'長さ \(|\mathbf e_2|\)',0.5,2.5,0.05,1.2),p('phi',r'Angle between \(\mathbf e_1\) and \(\mathbf e_2\) (°)',r'\(\mathbf e_1\) と \(\mathbf e_2\) のなす角（°）',25,155,1,60),p('vx',r'Vector \(\mathbf v\), \(x\) component',r'ベクトル \(\mathbf v\) の \(x\) 成分',-2.5,2.5,0.05,1.6),p('vy',r'Vector \(\mathbf v\), \(y\) component',r'ベクトル \(\mathbf v\) の \(y\) 成分',-2.5,2.5,0.05,1.2)]),
L('parallel-transport-sphere','2. Parallel transport on a sphere: Christoffel symbols and holonomy','2. 球面上の平行移動：クリストッフェル記号とホロノミー',
 r"""On a sphere with coordinates \((\theta,\varphi)\) the metric is \(ds^2=d\theta^2+\sin^2\theta\,d\varphi^2\), and the coordinate basis vectors change from point to point: \(\mathbf e_\varphi\) shrinks towards the poles and both turn as you move. To carry a vector along a curve "without turning it" you must undo that change, which is what the Christoffel symbols do.

Try: Drag the gold point to move the loop.

They are computed from the metric alone, and for the sphere the only non-zero ones are \(\Gamma^\theta_{\varphi\varphi}=-\sin\theta\cos\theta\) and \(\Gamma^\varphi_{\theta\varphi}=\cot\theta\). The figure integrates the transport equation round the circle of colatitude \(\theta_0\), with the Christoffel symbols obtained by differentiating the metric numerically, and draws the vector at every stage. It comes home rotated by \(2\pi(1-\cos\theta_0)\), the solid angle of the cap inside the loop.

Beside it the tangent cone that touches the sphere along the loop is unrolled flat: on the flat paper transport is ordinary parallelism, and the rotation is the gap left when the cone is cut open.""",
 r"""座標 \((\theta,\varphi)\) をもつ球面の計量は \(ds^2=d\theta^2+\sin^2\theta\,d\varphi^2\) で、座標基底ベクトルは点ごとに変わります。\(\mathbf e_\varphi\) は極に近づくほど縮み、動くにつれてどちらも向きを変えます。ベクトルを曲線に沿って「回さずに」運ぶには、この変化を打ち消さなければなりません。それをするのがクリストッフェル記号です。

試す：金色の点をドラッグすると、ループが動きます。

クリストッフェル記号は計量だけから計算され、球面で 0 でないのは \(\Gamma^\theta_{\varphi\varphi}=-\sin\theta\cos\theta\) と \(\Gamma^\varphi_{\theta\varphi}=\cot\theta\) だけです。図では、計量を数値的に微分してクリストッフェル記号を求め、余緯度 \(\theta_0\) の円に沿って輸送方程式を積分し、各段階のベクトルを描いています。ベクトルは、ループの内側の帽子の立体角 \(2\pi(1-\cos\theta_0)\) だけ回って戻ってきます。

その横には、ループに沿って球面に接する接円錐を平らに開いた図があります。平らな紙の上では、輸送はふつうの平行移動で、回転は円錐を切り開いたときにできるすき間です。""",
 [('Christoffel symbols','クリストッフェル記号',r"\Gamma^a_{bc}=\tfrac12\,g^{ad}\bigl(\partial_b g_{dc}+\partial_c g_{db}-\partial_d g_{bc}\bigr)"),
  ('Parallel transport','平行移動',r"\frac{dV^a}{dt}+\Gamma^a_{bc}\,V^b\,\frac{dx^c}{dt}=0"),
  ('On the sphere','球面の場合',r"\begin{aligned}\Gamma^\theta_{\varphi\varphi}&=-\sin\theta\cos\theta\\\Gamma^\varphi_{\theta\varphi}&=\cot\theta\end{aligned}"),
  ('Rotation after one loop','一周したあとの回転',r"\alpha=\iint_{\text{cap}}K\,dA=2\pi(1-\cos\theta_0)")],
 r'Along the loop \(\theta=\theta_0\), \(\varphi=t\), the transport equation reads \(\dot V^\theta=\sin\theta_0\cos\theta_0\,V^\varphi\) and \(\dot V^\varphi=-\cot\theta_0\,V^\theta\). In the unit frame \(a=V^\theta\), \(b=\sin\theta_0\,V^\varphi\) this is \(\dot a=\cos\theta_0\,b\), \(\dot b=-\cos\theta_0\,a\): the vector turns against the frame at rate \(\cos\theta_0\). At \(\theta_0=60^\circ\) it falls behind by \(\pi\) in one loop and comes back reversed, and the cap has area \(2\pi(1-0.5)=\pi\). At latitude \(45^\circ\) north (\(\theta_0=45^\circ\)) the rotation is \(2\pi(1-0.7071)=1.840\) rad \(=105.4^\circ\), the same as a Foucault pendulum there turning by \(360^\circ\sin45^\circ=254.6^\circ\) relative to the ground in a sidereal day.',
 r'ループ \(\theta=\theta_0\)、\(\varphi=t\) に沿って、輸送方程式は \(\dot V^\theta=\sin\theta_0\cos\theta_0\,V^\varphi\)、\(\dot V^\varphi=-\cot\theta_0\,V^\theta\) となります。単位枠 \(a=V^\theta\)、\(b=\sin\theta_0\,V^\varphi\) で書くと \(\dot a=\cos\theta_0\,b\)、\(\dot b=-\cos\theta_0\,a\) で、ベクトルは枠に対して速さ \(\cos\theta_0\) で回ります。\(\theta_0=60^\circ\) では一周で \(\pi\) だけ遅れて逆向きで戻り、帽子の面積は \(2\pi(1-0.5)=\pi\) です。北緯 \(45^\circ\)（\(\theta_0=45^\circ\)）では回転は \(2\pi(1-0.7071)=1.840\) rad \(=105.4^\circ\) で、そこでのフーコーの振り子が 1 恒星日に地面に対して \(360^\circ\sin45^\circ=254.6^\circ\) 回るのと同じことです。',
 r'Holonomy is defined modulo \(2\pi\): for a loop south of the equator the cap is more than a hemisphere and the vector visibly turns by \(2\pi(1-\cos\theta_0)-2\pi\). The loop is traversed with increasing \(\varphi\), anticlockwise seen from above the north pole; reversing it reverses the rotation. Parallel transport keeps the length \(g_{ab}V^aV^b\) because the Christoffel symbols come from the metric. A circle of latitude is not a geodesic, except the equator, so its own tangent does not stay tangent.',
 r'ホロノミーは \(2\pi\) を法として定まります。赤道より南のループでは帽子は半球より大きく、ベクトルは見かけ上 \(2\pi(1-\cos\theta_0)-2\pi\) だけ回ります。ループは \(\varphi\) が増える向き、つまり北極の上から見て反時計回りにたどります。逆にたどれば回転も逆になります。クリストッフェル記号が計量から来ているので、平行移動は長さ \(g_{ab}V^aV^b\) を保ちます。緯度の円は赤道を除いて測地線ではないので、その接ベクトル自身は接ベクトルのままではいられません。',
 'Why does a vector carried round the equator come back unchanged?','赤道に沿って運んだベクトルが変わらずに戻るのはなぜですか？',
 r'The equator is a geodesic, so its tangent is parallel transported into itself and any vector keeps a fixed angle with it. The formula agrees: \(2\pi(1-\cos90^\circ)=2\pi\), a whole turn, which is no rotation at all.',
 r'赤道は測地線なので、その接ベクトルは自分自身へ平行移動され、どのベクトルも接ベクトルと一定の角をなし続けます。式も一致します。\(2\pi(1-\cos90^\circ)=2\pi\) はちょうど一回転で、回転していないのと同じです。',
 [p('th0',r'Colatitude of the loop \(\theta_0\) (°)',r'ループの余緯度 \(\theta_0\)（°）',10,170,1,50),p('psi',r'Starting direction, from north (°)',r'出発時の向き、北から（°）',0,355,5,30)]),
L('polar-christoffel','3. A constant field in polar coordinates','3. 極座標で見た一定の場',
 r"""Polar coordinates on the flat plane have metric \(ds^2=dr^2+r^2d\theta^2\). Nothing is curved, yet the coordinate basis is not constant: \(\mathbf e_r\) turns as \(\theta\) changes and \(\mathbf e_\theta\) both turns and grows with \(r\). The Christoffel symbols record exactly this, \(\partial_b\mathbf e_c=\Gamma^a_{bc}\mathbf e_a\), and from the metric they are \(\Gamma^r_{\theta\theta}=-r\) and \(\Gamma^\theta_{r\theta}=\Gamma^\theta_{\theta r}=1/r\).

Try: Drag the gold point.

Take a field that is the same arrow everywhere. Its components \(V^r\), \(V^\theta\) change as you go round a circle, because the basis does; the covariant derivative \(\nabla_bV^a=\partial_bV^a+\Gamma^a_{bc}V^c\) adds back the basis change and gives zero, as it must for a field that does not change.

Switch to a constant rank-2 tensor, drawn as the ellipse it makes from a small circle: its mixed components \(T^a{}_b\) wander too, but the trace and the determinant, which do not depend on the basis, stay flat.""",
 r"""平らな平面の極座標の計量は \(ds^2=dr^2+r^2d\theta^2\) です。何も曲がっていないのに、座標基底は一定ではありません。\(\mathbf e_r\) は \(\theta\) が変わると向きを変え、\(\mathbf e_\theta\) は向きを変えるうえに \(r\) とともに長くなります。クリストッフェル記号はまさにこれを記録したもので、\(\partial_b\mathbf e_c=\Gamma^a_{bc}\mathbf e_a\) です。計量から計算すると \(\Gamma^r_{\theta\theta}=-r\)、\(\Gamma^\theta_{r\theta}=\Gamma^\theta_{\theta r}=1/r\) となります。

試す：金色の点をドラッグしてください。

どこでも同じ矢印である場を考えます。その成分 \(V^r\)、\(V^\theta\) は、基底が変わるので、円を一周するあいだに変化します。共変微分 \(\nabla_bV^a=\partial_bV^a+\Gamma^a_{bc}V^c\) は基底の変化を足し戻し、変化しない場にふさわしく 0 を与えます。

一定の 2 階テンソルに切り替えると、小さな円から作る楕円として描かれます。その混合成分 \(T^a{}_b\) もさまよいますが、基底によらないトレースと行列式は平らなままです。""",
 [('Metric','計量',r"g_{ab}=\begin{pmatrix}1&0\\0&r^2\end{pmatrix}"),
  ('Christoffel symbols','クリストッフェル記号',r"\begin{aligned}&\Gamma^r_{\theta\theta}=-r\\&\Gamma^\theta_{r\theta}=\Gamma^\theta_{\theta r}=\frac1r\end{aligned}"),
  ('Change of the basis','基底の変化',r"\partial_b\mathbf e_c=\Gamma^a_{bc}\,\mathbf e_a"),
  ('Covariant derivative','共変微分',r"\nabla_bV^a=\partial_bV^a+\Gamma^a_{bc}V^c"),
  ('Change of a tensor','テンソルの変換',r"\begin{aligned}T'^a{}_b&=\frac{\partial x'^a}{\partial x^c}\frac{\partial x^d}{\partial x'^b}\,T^c{}_d\\T'^a{}_a&=T^c{}_c\end{aligned}")],
 r'The constant field \(\mathbf V=\partial_x\) at \(r=2\), \(\theta=30^\circ\) has \(V^r=\cos\theta=0.866\) and \(V^\theta=-\sin\theta/r=-0.25\). Along the circle \(\partial_\theta V^r=-\sin\theta=-0.5\), while \(\Gamma^r_{\theta\theta}V^\theta=(-2)(-0.25)=0.5\), so \(\nabla_\theta V^r=0\); likewise \(\partial_\theta V^\theta=-\cos\theta/r=-0.433\) is canceled by \(\Gamma^\theta_{\theta r}V^r=0.433\). For the tensor \(T=\mathrm{diag}(2,0.5)\) in Cartesian components, the same point gives \(T^r{}_r=1.625\), \(T^\theta{}_\theta=0.875\), \(T^r{}_\theta=-1.299\), \(T^\theta{}_r=-0.325\): trace \(2.5\) and determinant \(1.625(0.875)-(-1.299)(-0.325)=1.000\), as in Cartesian.',
 r'一定の場 \(\mathbf V=\partial_x\) は、\(r=2\)、\(\theta=30^\circ\) で \(V^r=\cos\theta=0.866\)、\(V^\theta=-\sin\theta/r=-0.25\) です。円に沿って \(\partial_\theta V^r=-\sin\theta=-0.5\) ですが、\(\Gamma^r_{\theta\theta}V^\theta=(-2)(-0.25)=0.5\) なので \(\nabla_\theta V^r=0\) です。同様に \(\partial_\theta V^\theta=-\cos\theta/r=-0.433\) は \(\Gamma^\theta_{\theta r}V^r=0.433\) で打ち消されます。デカルト成分で \(T=\mathrm{diag}(2,0.5)\) のテンソルは、同じ点で \(T^r{}_r=1.625\)、\(T^\theta{}_\theta=0.875\)、\(T^r{}_\theta=-1.299\)、\(T^\theta{}_r=-0.325\) となり、トレースは \(2.5\)、行列式は \(1.625(0.875)-(-1.299)(-0.325)=1.000\) で、デカルト座標と同じです。',
 r'These are the components in the coordinate basis, where \(\mathbf e_\theta\) has length \(r\); physics texts often quote the unit-vector components \(\hat V^\theta=rV^\theta\), which differ by that factor. Christoffel symbols are not the components of a tensor: they vanish in Cartesian coordinates and not in polar ones, on the same flat plane. At \(r=0\) the polar chart breaks down and \(\Gamma^\theta_{r\theta}\) diverges.',
 r'ここでの成分は座標基底での成分で、\(\mathbf e_\theta\) の長さは \(r\) です。物理の教科書では単位ベクトルでの成分 \(\hat V^\theta=rV^\theta\) がよく使われ、その因子だけ違います。クリストッフェル記号はテンソルの成分ではありません。同じ平らな平面で、デカルト座標では 0 になり、極座標では 0 になりません。\(r=0\) では極座標が破綻し、\(\Gamma^\theta_{r\theta}\) は発散します。',
 'If the plane is flat, why are the polar Christoffel symbols not zero?','平面が平らなのに、極座標のクリストッフェル記号が 0 でないのはなぜですか？',
 r'Christoffel symbols describe how the coordinate basis changes, not whether space is curved. The polar basis turns and stretches, so they are non-zero; curvature is measured by the Riemann tensor built from them and their derivatives, and for the plane it vanishes in every coordinate system.',
 r'クリストッフェル記号が表すのは座標基底の変わり方であって、空間が曲がっているかどうかではありません。極座標の基底は向きを変え、伸びるので、0 ではなくなります。曲率はクリストッフェル記号とその微分から作るリーマンテンソルで測られ、平面ではどの座標系でも 0 になります。',
 [c('mode','Field','場',0,1,1,0,[['Constant vector','一定のベクトル'],['Constant tensor','一定のテンソル']]),p('r',r'Radius \(r\) of the point',r'点の半径 \(r\)',0.4,3,0.05,1.8),p('th',r'Angle \(\theta\) of the point (°)',r'点の角度 \(\theta\)（°）',0,360,1,35),p('fa',r'Direction of the field (°)',r'場の向き（°）',0,180,5,20)])])
