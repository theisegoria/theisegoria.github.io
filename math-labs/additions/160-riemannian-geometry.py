
# Addition by hand: Riemannian geometry (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('riemannian-geometry','Riemannian geometry: geodesics and curvature in any dimension','リーマン幾何：測地線と曲率',r"""A Riemannian metric on a smooth manifold \(M\) is an inner product \(g_p\) on each tangent space \(T_pM\), varying smoothly with \(p\). In local coordinates it is a symmetric positive definite matrix \(g_{ij}(x)\), and it measures everything: the length \(\int\sqrt{g_{ij}\dot x^i\dot x^j}\,dt\) of a curve, angles, volumes, and distance as the infimum of lengths. A surface in space inherits a metric from the ambient dot product, but Riemann's point, in his 1854 lecture, was that the metric alone is the geometry, in any dimension and with no surrounding space.

To differentiate a vector field along a curve one needs a way to compare tangent spaces at different points. The Levi-Civita connection \(\nabla\) is the unique one that preserves the metric and is torsion free, and in coordinates it is given by the Christoffel symbols \(\Gamma^k_{ij}=\tfrac12g^{kl}(\partial_ig_{jl}+\partial_jg_{il}-\partial_lg_{ij})\). A vector field \(V\) along a curve is parallel when \(\nabla_{\dot\gamma}V=0\), and a geodesic is a curve whose velocity is parallel, \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\): locally the shortest path, the straightest curve the manifold allows. The exponential map \(\exp_p\) sends a tangent vector \(v\) to the point reached after unit time along the geodesic with initial velocity \(v\).

Curvature measures the failure of parallel transport to be path independent. The Riemann tensor \(R(X,Y)Z=\nabla_X\nabla_YZ-\nabla_Y\nabla_XZ-\nabla_{[X,Y]}Z\) gives, for each 2-plane \(\sigma\subset T_pM\), the sectional curvature \(K(\sigma)=\langle R(X,Y)Y,X\rangle/(|X|^2|Y|^2-\langle X,Y\rangle^2)\); on a surface there is one plane and \(K\) is Gauss's curvature, which by his Theorema Egregium depends on the metric alone.

Transport round a small loop spanning \(\sigma\) turns vectors by the enclosed area times \(K(\sigma)\), and geodesics feel curvature through the Jacobi equation \(J''+R(J,\dot\gamma)\dot\gamma=0\) for the separation \(J\) of nearby geodesics: positive curvature pulls them together, as meridians meet at a pole, and negative curvature pushes them apart. Averages of sectional curvatures give the Ricci and scalar curvatures, and the Ricci tensor is what Einstein's equations set equal to the matter content of spacetime.

The experiments shoot geodesics from a point on an ellipsoid and a torus to watch the exponential map fold at conjugate points, carry a vector round loops on a sphere and a cone to measure holonomy, and send a beam of geodesics across a bump, a dimple and a saddle to see the Jacobi equation at work.""",r"""滑らかな多様体 \(M\) 上のリーマン計量とは、各接空間 \(T_pM\) 上の内積 \(g_p\) で、\(p\) について滑らかに変わるものです。局所座標では対称な正定値行列 \(g_{ij}(x)\) で表され、これがすべてを測ります。曲線の長さ \(\int\sqrt{g_{ij}\dot x^i\dot x^j}\,dt\)、角度、体積、そして長さの下限としての距離です。空間内の曲面は周りの内積から計量を受け継ぎますが、1854 年の講演でのリーマンの主張は、計量だけで幾何が決まり、次元はいくつでもよく、周りの空間はいらないということでした。

曲線に沿ってベクトル場を微分するには、異なる点の接空間を比べる方法が必要です。レヴィ・チヴィタ接続 \(\nabla\) は、計量を保ちねじれのないただ一つの接続で、座標ではクリストッフェル記号 \(\Gamma^k_{ij}=\tfrac12g^{kl}(\partial_ig_{jl}+\partial_jg_{il}-\partial_lg_{ij})\) で与えられます。曲線に沿ったベクトル場 \(V\) は \(\nabla_{\dot\gamma}V=0\) のとき平行であるといい、速度が平行な曲線、つまり \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\) を満たす曲線が測地線です。局所的には最短の道で、多様体が許す最もまっすぐな曲線です。指数写像 \(\exp_p\) は、接ベクトル \(v\) を、初速度 \(v\) の測地線に沿って時間 1 だけ進んだ点へ送ります。

曲率は、平行移動が道によらないという性質がどれだけ破れるかを測ります。リーマン曲率テンソル \(R(X,Y)Z=\nabla_X\nabla_YZ-\nabla_Y\nabla_XZ-\nabla_{[X,Y]}Z\) は、各 2 次元平面 \(\sigma\subset T_pM\) に断面曲率 \(K(\sigma)=\langle R(X,Y)Y,X\rangle/(|X|^2|Y|^2-\langle X,Y\rangle^2)\) を与えます。曲面では平面は 1 つだけで、\(K\) はガウス曲率であり、ガウスの驚異の定理によりこれは計量だけで決まります。

\(\sigma\) を張る小さなループに沿って平行移動すると、ベクトルは囲む面積と \(K(\sigma)\) の積だけ回ります。測地線はヤコビ方程式 \(J''+R(J,\dot\gamma)\dot\gamma=0\) を通じて曲率を感じます。\(J\) は近くの測地線どうしの間隔です。正の曲率は子午線が極で出会うように測地線を引き寄せ、負の曲率は引き離します。断面曲率を平均するとリッチ曲率とスカラー曲率が得られ、アインシュタイン方程式が時空の物質の量と等しいとおくのはリッチテンソルです。

ここでの実験では、楕円面とトーラス上の 1 点から測地線を放って指数写像が共役点で折れ重なる様子を見、球面と円錐のループに沿ってベクトルを運んでホロノミーを測り、こぶ・くぼみ・鞍を横切る測地線のビームでヤコビ方程式の働きを見ます。""",'geometry','Smooth manifolds, tangent vectors and vector fields; curves and surfaces in space, the first and second fundamental forms; tensors and index notation; linear ordinary differential equations','滑らかな多様体・接ベクトル・ベクトル場、空間内の曲線と曲面・第一基本形式と第二基本形式、テンソルと添字記法、線形常微分方程式','J. M. Lee · Introduction to Riemannian Manifolds, 2nd edition (Springer GTM 176)','https://sites.math.washington.edu/~lee/Books/RM/',[
L('rg-exp-map','1. The exponential map: geodesic fans and conjugate points','1. 指数写像：測地線の扇と共役点',
 r"""Fix a point \(p\) and shoot a geodesic in every direction \(u\in T_pM\), \(|u|=1\). Following each for time \(t\) gives the exponential map \(\exp_p(tu)\), and the image of the circle \(|v|=t\) is a wavefront that starts as a small round circle and is then bent by curvature.

Try: Drag the gold vector in the tangent plane to choose \(v\), and drag \(p\) across the surface.

On a surface the geodesic equation \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\) can be solved in a chart, but it can equally be solved in space: a curve on a surface is a geodesic exactly when its acceleration is normal to the surface, and for a level set \(F=0\) this reads \(\ddot\gamma=-\big(\dot\gamma^{\mathsf T}\nabla^2F\,\dot\gamma/|\nabla F|^2\big)\nabla F\). The experiment integrates that form, which has no coordinate singularities, and the readout quotes the metric and two Christoffel symbols of the chart \((\lambda,\varphi)\) at \(p\).

How fast neighboring geodesics from \(p\) separate is measured by a Jacobi field: along a unit-speed geodesic \(\gamma\) on a surface its normal part \(J\) solves \(J''+K(\gamma(t))J=0\) with \(J(0)=0\), \(J'(0)=1\), and \(|J(t)|\) is how much \(\exp_p\) stretches the circle of radius \(t\) there. Where \(J\) first returns to zero, the neighbors meet again: \(\gamma(t_c)\) is the first conjugate point, \(d(\exp_p)\) is singular at \(t_cu\), and beyond it the geodesic stops minimizing (Jacobi's theorem).

On the round sphere every geodesic from \(p\) is a great circle and they all meet at the antipode, \(t_c=\pi R\). On a triaxial ellipsoid the first conjugate points of a general point trace a curve with four cusps around the antipodal region, as Jacobi asserted and Itoh and Kiyohara proved in 2004, and the wavefront folds into swallowtails as it crosses it. On a torus the outer half has \(K>0\) and refocuses, while geodesics that stay in the inner, negatively curved half may never meet a conjugate point.""",
 r"""点 \(p\) を固定し、あらゆる方向 \(u\in T_pM\)、\(|u|=1\) に測地線を放ちます。それぞれを時間 \(t\) だけたどると指数写像 \(\exp_p(tu)\) が得られ、円 \(|v|=t\) の像は、はじめは小さな丸い円で、やがて曲率によって曲げられる波面になります。

試す：接平面の金色のベクトルをドラッグして \(v\) を選び、\(p\) を曲面上でドラッグしてください。

曲面上の測地線の方程式 \(\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0\) は座標の中で解けますが、空間の中で解くこともできます。曲面上の曲線が測地線であるのは、加速度が曲面に垂直であるときちょうどで、等位集合 \(F=0\) ではこれは \(\ddot\gamma=-\big(\dot\gamma^{\mathsf T}\nabla^2F\,\dot\gamma/|\nabla F|^2\big)\nabla F\) となります。実験では座標の特異点がないこの形を積分し、読み取り欄には \(p\) での座標 \((\lambda,\varphi)\) の計量と 2 つのクリストッフェル記号を示します。

\(p\) から出る隣り合う測地線がどれだけ速く離れるかはヤコビ場が測ります。曲面上の単位速さの測地線 \(\gamma\) に沿って、その法成分 \(J\) は \(J(0)=0\)、\(J'(0)=1\) のもとで \(J''+K(\gamma(t))J=0\) を満たし、\(|J(t)|\) はそこで \(\exp_p\) が半径 \(t\) の円をどれだけ伸ばすかを表します。\(J\) が初めて 0 に戻るところで隣の測地線が再び出会います。\(\gamma(t_c)\) が最初の共役点で、\(t_cu\) で \(d(\exp_p)\) は退化し、それより先では測地線は最短でなくなります（ヤコビの定理）。

丸い球面では \(p\) から出る測地線はすべて大円で、すべて対蹠点で出会い、\(t_c=\pi R\) です。三軸楕円面では、一般の点の最初の共役点は対蹠点のあたりで 4 つの尖点をもつ曲線を描きます。ヤコビが主張し、伊藤と清原が 2004 年に証明しました。波面はそこを横切るとき、つばめの尾の形に折れ重なります。トーラスでは外側半分が \(K>0\) で再集束しますが、負に曲がった内側半分にとどまる測地線は共役点に出会わないこともあります。""",
 [('Geodesic equation','測地線の方程式',r"\ddot x^k+\Gamma^k_{ij}\dot x^i\dot x^j=0"),
  ('Exponential map','指数写像',r"\exp_p(v)=\gamma_v(1)"),
  ('Jacobi field','ヤコビ場',r"\begin{aligned}&J''+K(\gamma(t))\,J=0\\&\ J(0)=0,\ J'(0)=1\end{aligned}"),
  ('Conjugate point','共役点',r"\begin{aligned}&J(t_c)=0\\&\quad\iff d(\exp_p)_{t_cu}\ \text{singular}\end{aligned}")],
 r"On the sphere of radius \(R=1.25\), \(K=0.64\) and \(J(t)=1.25\sin(t/1.25)\), whose first zero is \(t_c=1.25\pi\approx3.927\): the readout shows this in every direction. On the ellipsoid with semi-axes \(1.7,1.25,0.85\) the curvature runs from \(c^2/a^2b^2\approx0.16\) at the ends of the short axis to \(a^2/b^2c^2\approx2.56\) at the ends of the long one, so \(t_c\) depends on the direction.",
 r"半径 \(R=1.25\) の球面では \(K=0.64\)、\(J(t)=1.25\sin(t/1.25)\) で、最初の零点は \(t_c=1.25\pi\approx3.927\) です。読み取り欄はどの方向でもこの値を示します。半軸 \(1.7,1.25,0.85\) の楕円面では、曲率は短い軸の端の \(c^2/a^2b^2\approx0.16\) から長い軸の端の \(a^2/b^2c^2\approx2.56\) まで変わるので、\(t_c\) は方向によって変わります。",
 r"Conjugate points are not the same as the cut locus, where geodesics stop being shortest: the cut point can come first (on the torus and the ellipsoid it usually does), but never later. The chart \((\lambda,\varphi)\) is singular at the poles of the sphere and ellipsoid, which is why the geodesics are integrated in space; the metric and Christoffel symbols quoted are those of the chart at \(p\). The surface is drawn translucent, so geodesics on the far side show through.",
 r"共役点は、測地線が最短でなくなる切断軌跡とは別のものです。切断点は先に来ることがあり（トーラスや楕円面ではたいていそうです）、後に来ることはありません。座標 \((\lambda,\varphi)\) は球面と楕円面の極で特異になるので、測地線は空間の中で積分しています。示している計量とクリストッフェル記号は \(p\) での座標のものです。曲面は半透明に描いているので、裏側の測地線も透けて見えます。",
 'Why can a geodesic that passes a conjugate point not be the shortest path to points beyond it?','共役点を過ぎた測地線が、その先の点への最短路になりえないのはなぜですか？',
 r"At the conjugate point a neighboring geodesic from \(p\) arrives with the same endpoint to first order. Splicing it with the rest of \(\gamma\) gives a broken path of the same length to first order, and rounding off the corner makes it strictly shorter. This is Jacobi's theorem, made precise by the second variation of length.",
 r"共役点には、\(p\) から出た隣の測地線が 1 次の近似で同じ終点に到着します。それを \(\gamma\) の残りとつなぐと 1 次の近似で同じ長さの折れた道ができ、角を丸めると真に短くなります。これがヤコビの定理で、長さの第 2 変分によって厳密になります。",
 [c('surf','Surface','曲面',0,2,1,1,[['Sphere','球面'],['Ellipsoid','楕円面'],['Torus','トーラス']]),p('lon',r'Base point \(p\): longitude \(\lambda\) (°)',r'基点 \(p\)：経度 \(\lambda\)（°）',-180,180,1,0),p('lat',r'Base point \(p\): meridian angle \(\varphi\) (°)',r'基点 \(p\)：子午線方向の角 \(\varphi\)（°）',-180,180,1,30),p('len',r'Length \(|v|\)',r'長さ \(|v|\)',0.2,9,0.1,3.8),p('theta',r'Direction \(\theta\) of \(v\) (°)',r'\(v\) の向き \(\theta\)（°）',0,360,1,50)]),
L('rg-holonomy','2. Parallel transport and holonomy: curvature as rotation','2. 平行移動とホロノミー：回転としての曲率',
 r"""Carry a tangent vector round a closed loop without turning it, so that \(\nabla_{\dot\gamma}V=0\) at every instant. In the plane it comes back unchanged. On a curved surface it comes back rotated, and the rotation, the holonomy of the loop, is the total curvature it encloses: for a loop bounding a disc \(\Omega\), \(\text{rotation}=\iint_\Omega K\,dA\).

Try: Play animates the transport; drag the starting point along a meridian and the tip of the starting vector in the development.

This is the local Gauss–Bonnet theorem, \(\oint\kappa_g\,ds+\iint_\Omega K\,dA=2\pi\), read as a statement about parallel transport: the tangent of the loop turns by \(\oint\kappa_g\,ds\) relative to a parallel field while itself turning once, so the parallel field falls behind by the rest. On the unit sphere the latitude circle \(\varphi\) encloses a cap of area \(2\pi(1-\sin\varphi)\), and that is the holonomy.

There is a way to see it with no computation. The cone tangent to the sphere along the circle has the same tangent planes there, so transport along the circle is the same on both surfaces, and a cone unrolls onto a plane without stretching. The development is a sector of angle \(\Theta=2\pi\sin\varphi\), parallel transport in it is plain translation, and when the two cut edges are glued back together the vector meets its starting copy turned by \(2\pi-\Theta\).

This is Foucault's pendulum: its swing plane is transported round the latitude circle once a day and turns relative to the ground by \(360^\circ\sin\varphi\) per sidereal day. A genuine cone of half-angle \(\alpha\) is flat away from its apex, so every loop that avoids the apex has trivial holonomy, while every loop round it has holonomy \(2\pi(1-\sin\alpha)\), however large or small: the curvature is a point mass at the apex.

In dimension \(n\) the same holds plane by plane: transport round a small loop of area \(\varepsilon\) in a 2-plane \(\sigma\) rotates vectors in \(\sigma\) by \(\varepsilon K(\sigma)\) to first order, which is how the Riemann tensor is defined as the curvature of the connection.""",
 r"""接ベクトルを、各瞬間に \(\nabla_{\dot\gamma}V=0\) となるように回さずに閉じたループに沿って運びます。平面では変わらずに戻ってきます。曲がった曲面では回転して戻り、その回転、つまりループのホロノミーは、囲まれた曲率の総量です。円板 \(\Omega\) を囲むループでは \(\text{回転}=\iint_\Omega K\,dA\) です。

試す：再生すると平行移動が動き出します。出発点を子午線に沿って、出発時のベクトルの先端を展開図の上でドラッグしてください。

これは局所ガウス・ボネの定理 \(\oint\kappa_g\,ds+\iint_\Omega K\,dA=2\pi\) を平行移動についての主張として読んだものです。ループの接線は平行な場に対して \(\oint\kappa_g\,ds\) だけ回りつつ、それ自身は一回転するので、平行な場は残りの分だけ遅れます。単位球面の緯線 \(\varphi\) は面積 \(2\pi(1-\sin\varphi)\) の帽子を囲み、それがホロノミーです。

計算なしに見る方法があります。円に沿って球面に接する円錐は、そこで同じ接平面をもつので、円に沿った平行移動は 2 つの曲面で同じであり、円錐は伸び縮みなしに平面へ展開できます。展開図は角 \(\Theta=2\pi\sin\varphi\) の扇形で、その中では平行移動はただの平行移動です。2 本の切り口を貼り合わせ直すと、ベクトルは出発時のコピーから \(2\pi-\Theta\) だけ回った姿で出会います。

これがフーコーの振り子です。振動面は 1 日に 1 回緯線に沿って運ばれ、地面に対して恒星日あたり \(360^\circ\sin\varphi\) 回ります。半頂角 \(\alpha\) の本物の円錐は頂点以外では平坦なので、頂点を避けるループのホロノミーはすべて自明で、頂点を囲むループは大きさによらずホロノミー \(2\pi(1-\sin\alpha)\) をもちます。曲率は頂点に集中した点質量です。

\(n\) 次元でも平面ごとに同じことが成り立ちます。2 次元平面 \(\sigma\) 内の面積 \(\varepsilon\) の小さなループに沿って運ぶと、\(\sigma\) 内のベクトルは 1 次の近似で \(\varepsilon K(\sigma)\) だけ回ります。リーマン曲率テンソルは、このように接続の曲率として定義されます。""",
 [('Parallel transport','平行移動',r"\nabla_{\dot\gamma}V=0"),
  ('Holonomy of a loop','ループのホロノミー',r"\begin{aligned}\text{hol}(\partial\Omega)&=\iint_\Omega K\,dA\\&=2\pi-\oint_{\partial\Omega}\kappa_g\,ds\end{aligned}"),
  ('Latitude circle','緯線',r"\text{hol}_{\varphi}=2\pi(1-\sin\varphi)"),
  ('Loop round a cone','円錐を回るループ',r"\text{hol}_{\text{cone}}=2\pi(1-\sin\alpha)")],
 r"At latitude \(30^\circ\) the developed sector has \(\Theta=2\pi\sin30^\circ=\pi\), a half disc, and the vector returns turned by \(\pi\): it points the opposite way. At Paris, \(\varphi\approx48.85^\circ\), Foucault's pendulum turns by \(360^\circ\sin\varphi\approx271^\circ\) per sidereal day and completes a turn in about \(31.8\) hours.",
 r"緯度 \(30^\circ\) では展開した扇形は \(\Theta=2\pi\sin30^\circ=\pi\)、つまり半円で、ベクトルは \(\pi\) 回って、逆向きで戻ってきます。パリ（\(\varphi\approx48.85^\circ\)）ではフーコーの振り子は恒星日あたり \(360^\circ\sin\varphi\approx271^\circ\) 回り、約 \(31.8\) 時間で一回転します。",
 r"The holonomy is defined only modulo \(2\pi\) as a rotation, and its sign follows the orientation: traversed clockwise, the same loop gives the opposite rotation. The equality with enclosed curvature holds for a loop that bounds a disc; round a loop that is not a boundary, such as a meridian of a torus, the holonomy need not equal any enclosed curvature. The development panel is scaled to fit and is not to the scale of the 3D view.",
 r"回転としてのホロノミーは \(2\pi\) を法としてしか定まらず、符号は向きに従います。同じループを時計回りにたどると逆向きの回転になります。囲まれた曲率との等式は、円板の境界になっているループについて成り立ちます。トーラスの子午線のように境界でないループでは、ホロノミーが何かの囲む曲率に等しいとは限りません。展開図は収まるように縮尺していて、3D 図とは縮尺が異なります。",
 'What is the holonomy round the equator of the unit sphere, and why does the vector come back unchanged?','単位球面の赤道を一周するホロノミーはいくつで、ベクトルが変わらずに戻るのはなぜですか？',
 r"The equator encloses a hemisphere of area \(2\pi\), so the holonomy is \(2\pi\), a full turn, which as a rotation is the identity. More directly, the equator is a geodesic, its tangent is parallel, and a vector keeps a constant angle with a parallel field.",
 r"赤道は面積 \(2\pi\) の半球を囲むので、ホロノミーは \(2\pi\)、つまり一回転で、回転としては恒等写像です。より直接には、赤道は測地線なのでその接ベクトルは平行であり、ベクトルは平行な場と一定の角を保ちます。",
 [c('surf','Surface','曲面',0,1,1,0,[['Sphere: a latitude circle','球面：緯線'],['Cone: a circle round the apex','円錐：頂点を囲む円']]),p('phi',r'Latitude \(\varphi\) (°)',r'緯度 \(\varphi\)（°）',5,85,1,40),p('alpha',r'Cone half-angle \(\alpha\) (°)',r'円錐の半頂角 \(\alpha\)（°）',10,80,1,30),p('d',r'Cone loop: distance \(d\) from the apex',r'円錐のループ：頂点からの距離 \(d\)',0.4,2.1,0.05,1.3),p('psi',r'Starting vector angle \(\psi_0\) (°)',r'出発時のベクトルの角 \(\psi_0\)（°）',0,360,1,60)]),
L('rg-jacobi','3. Jacobi fields: how curvature focuses and spreads geodesics','3. ヤコビ場：曲率が測地線を集め、広げるしくみ',
 r"""A Jacobi field is the infinitesimal separation of a one-parameter family of geodesics, \(J=\partial_\varepsilon\gamma_\varepsilon\big|_{\varepsilon=0}\), and it satisfies \(\nabla_t\nabla_tJ+R(J,\dot\gamma)\dot\gamma=0\). For the part \(J=fN\) normal to a unit-speed geodesic in a surface this is the scalar equation \(f''+K(\gamma(s))f=0\), so curvature acts on a beam of geodesics as a lens: where \(K>0\), \(f''\) has the opposite sign to \(f\) and the beam focuses; where \(K=0\) it keeps its width; where \(K<0\) it spreads.

Try: Drag the gold point to move the beam; Play sends it across.

The experiment sends fifteen geodesics that start parallel across a surface \(z=h(x,y)\), seen from above. The metric is \(g=I+\nabla h\,\nabla h^{\mathsf T}\), drawn as small ellipses (its unit circles), its Christoffel symbols are \(\Gamma^k_{ij}=h_kh_{ij}/(1+|\nabla h|^2)\), and its curvature \(K=(h_{xx}h_{yy}-h_{xy}^2)/(1+|\nabla h|^2)^2\) shades the picture. Along the gold geodesic the Jacobi equation is solved and compared with the measured distance to its neighbors; where \(f\) first vanishes the neighbors cross at a focal point.

A bump focuses the rays through its top like a lens and spreads those through its rim, where \(K<0\). A dimple, the bump upside down, has the same metric and so exactly the same geodesics: curvature is intrinsic. A saddle has \(K<0\) along the central ray, and the beam only spreads.

In dimension \(n\) the role of \(K\) is played by the sectional curvatures \(K(\dot\gamma,J)\) of the planes containing the geodesic, and comparison theorems turn the lens picture into theorems: if all sectional curvatures are at most \(-k^2\), Jacobi fields grow at least like \(\sinh ks/k\) and there are no conjugate points (Cartan and Hadamard); if the Ricci curvature is at least \((n-1)k^2\), every geodesic longer than \(\pi/k\) has a conjugate point, so the manifold is compact with diameter at most \(\pi/k\) (Bonnet and Myers).

In general relativity the same equation for timelike geodesics, with the Ricci tensor fixed by matter through Einstein's equations, is the Raychaudhuri focusing that drives the singularity theorems.""",
 r"""ヤコビ場とは、1 パラメータの測地線の族の無限小の間隔 \(J=\partial_\varepsilon\gamma_\varepsilon\big|_{\varepsilon=0}\) のことで、\(\nabla_t\nabla_tJ+R(J,\dot\gamma)\dot\gamma=0\) を満たします。曲面上の単位速さの測地線に垂直な部分 \(J=fN\) では、これはスカラー方程式 \(f''+K(\gamma(s))f=0\) となり、曲率は測地線のビームにレンズとして働きます。\(K>0\) のところでは \(f''\) が \(f\) と逆符号になってビームは集まり、\(K=0\) では幅を保ち、\(K<0\) では広がります。

試す：金色の点をドラッグするとビームが動き、再生するとビームが横切っていきます。

実験では、平行に出発する 15 本の測地線を曲面 \(z=h(x,y)\) の上に送り、上から見ます。計量は \(g=I+\nabla h\,\nabla h^{\mathsf T}\) で、小さな楕円（その単位円）として描いています。クリストッフェル記号は \(\Gamma^k_{ij}=h_kh_{ij}/(1+|\nabla h|^2)\) で、曲率 \(K=(h_{xx}h_{yy}-h_{xy}^2)/(1+|\nabla h|^2)^2\) で図を色づけしています。金色の測地線に沿ってヤコビ方程式を解き、隣の測地線までの実際の距離と比べます。\(f\) が初めて 0 になるところで隣の測地線が焦点で交わります。

こぶは頂上を通る光線をレンズのように集め、\(K<0\) の縁を通る光線を広げます。こぶを裏返したくぼみは計量が同じなので、測地線もまったく同じです。曲率は内在的なのです。鞍では中央の光線に沿って \(K<0\) で、ビームは広がるだけです。

\(n\) 次元では \(K\) の役割を、測地線を含む平面の断面曲率 \(K(\dot\gamma,J)\) が果たし、比較定理がレンズの描像を定理にします。すべての断面曲率が \(-k^2\) 以下ならヤコビ場は少なくとも \(\sinh ks/k\) のように増え、共役点はありません（カルタン・アダマール）。リッチ曲率が \((n-1)k^2\) 以上なら、長さが \(\pi/k\) を超えるどの測地線にも共役点があり、多様体はコンパクトで直径は \(\pi/k\) 以下です（ボネ・マイヤーズ）。

一般相対論では、時間的測地線についての同じ方程式に、アインシュタイン方程式で物質から決まるリッチテンソルを入れたものがレイチャウドリの集束で、特異点定理を動かしています。""",
 [('Jacobi equation','ヤコビ方程式',r"f''(s)+K(\gamma(s))\,f(s)=0"),
  ('Curvature of the graph','グラフの曲率',r"K=\frac{h_{xx}h_{yy}-h_{xy}^2}{(1+h_x^2+h_y^2)^2}"),
  ('Christoffel symbols','クリストッフェル記号',r"\Gamma^k_{ij}=\frac{h_k\,h_{ij}}{1+|\nabla h|^2}"),
  ('Constant curvature','曲率が一定のとき',r"f=\cos(\sqrt K s),\ 1,\ \cosh(\sqrt{-K}s)")],
 r"The bump \(h=0.8\,e^{-r^2/2(0.75)^2}\) has \(K=0.64/0.75^4\approx2.02\) at its top. The central ray, starting \(3.4\) to the left of the center, meets total curvature \(\int_\gamma K\,ds\approx1.18\) and its neighbors cross at arc length \(s_f\approx4.49\), about \(0.8\) past the center; the scalar Jacobi equation gives the same \(s_f\) to three decimals.",
 r"こぶ \(h=0.8\,e^{-r^2/2(0.75)^2}\) の頂上の曲率は \(K=0.64/0.75^4\approx2.02\) です。中心の \(3.4\) 左から出発する中央の光線は曲率の総量 \(\int_\gamma K\,ds\approx1.18\) に出会い、隣の光線とは弧長 \(s_f\approx4.49\)、中心から約 \(0.8\) だけ先で交わります。スカラーのヤコビ方程式も小数第 3 位まで同じ \(s_f\) を与えます。",
 r"The scalar equation governs only the normal part of a Jacobi field; the tangential part is always \(a+bs\) along \(\dot\gamma\) and carries no geometry. The chart picture distorts lengths where the surface is steep, which is what the ellipses show, so a crossing in the picture is a crossing on the surface but distances in the picture are not distances on it. The 15 rays are a finite beam; the focal point refers to the infinitesimal neighbors of the gold ray.",
 r"スカラー方程式が支配するのはヤコビ場の法成分だけです。接成分は常に \(\dot\gamma\) 方向の \(a+bs\) で、幾何の情報をもちません。座標の図は曲面が急なところで長さをゆがめ、楕円はそれを示しています。図の上での交わりは曲面上での交わりですが、図の上の距離は曲面上の距離ではありません。15 本の光線は有限のビームで、焦点は金色の光線の無限小の隣についてのものです。",
 'Why do the bump and the dimple bend the beam identically, although one rises and the other sinks?','こぶとくぼみは、一方が盛り上がり他方がへこんでいるのに、なぜビームを同じように曲げるのですか？',
 r"The metric \(g=I+\nabla h\,\nabla h^{\mathsf T}\) is unchanged when \(h\) becomes \(-h\), so the two surfaces are isometric through the map \((x,y,h)\mapsto(x,y,-h)\). Geodesics and Gaussian curvature depend only on the metric (Gauss's Theorema Egregium), and \(K\) has the factor \(h_{xx}h_{yy}-h_{xy}^2\), which is even in \(h\).",
 r"計量 \(g=I+\nabla h\,\nabla h^{\mathsf T}\) は \(h\) を \(-h\) にしても変わらないので、2 つの曲面は写像 \((x,y,h)\mapsto(x,y,-h)\) で等長です。測地線とガウス曲率は計量だけで決まり（ガウスの驚異の定理）、\(K\) の因子 \(h_{xx}h_{yy}-h_{xy}^2\) は \(h\) について偶です。",
 [c('shape','Surface','曲面',0,3,1,0,[['Bump','こぶ'],['Dimple','くぼみ'],['Flat plane','平面'],['Saddle','鞍']]),p('amp',r'Height \(A\)',r'高さ \(A\)',0.1,1.2,0.05,0.8),p('b',r'Beam offset \(b\)',r'ビームのずれ \(b\)',-1.4,1.4,0.02,0)])])
