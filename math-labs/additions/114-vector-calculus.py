# Addition by hand: vector calculus (exec'd by build.py). Lab 3 is 3D.
add_expansion('vector-calculus','Vector calculus: grad, div, curl and the big theorems','ベクトル解析：勾配・発散・回転と積分定理',r"""A vector field assigns an arrow to every point: the velocity of a fluid, a force, an electric field. Vector calculus asks two local questions of such a field and answers them with two numbers.

Does the field spread out from a point, so that more leaves a small region than enters it? That rate per unit area or volume is the divergence, \(\nabla\cdot\mathbf F\). Does the field swirl about a point, so that a tiny paddle wheel placed there would turn? Twice that rate of turning is the curl, \(\nabla\times\mathbf F\). The third operator, the gradient \(\nabla f\), goes the other way: it makes a field out of a function, pointing uphill and perpendicular to the level sets.

The big theorems then say that adding up the local quantity over a region gives exactly what crosses or circulates round its boundary. Green’s theorem does this in the plane in two forms, circulation and flux; Stokes’s theorem lifts the circulation form to a surface in space; the divergence theorem does the flux form for a solid, and for a point charge it is Gauss’s law. The mechanism is always the same: chop the region into small cells, and the contributions of neighboring cells cancel across every shared wall, leaving only the outside.

These experiments put the local pictures and the theorems under your hand: a probe that measures a small square’s outflow and circulation and spins a paddle wheel, a loop in the plane whose line integral is traced out and matched against the double integral inside, and a closed surface in space around point sources, whose flux jumps by exactly the strength of each source it swallows.""",r"""ベクトル場は、各点に矢印を一本ずつ割り当てたものです。流体の速度、力、電場などがその例です。ベクトル解析は、このような場に二つの局所的な問いを立て、二つの数で答えます。

場はある点から広がっていて、小さな領域から出ていく量が入る量より多いでしょうか。その単位面積または単位体積あたりの割合が発散 \(\nabla\cdot\mathbf F\) です。場はある点のまわりで渦を巻いていて、そこに置いた小さな水車が回るでしょうか。その回る角速度の 2 倍が回転 \(\nabla\times\mathbf F\) です。三つめの演算子である勾配 \(\nabla f\) は逆向きの働きをします。関数から場を作り、その場は上り坂を指して等位集合に垂直です。

そして大きな定理は、局所的な量を領域全体で足し合わせると、境界を横切る量や境界を回る量にちょうど等しくなることを述べます。グリーンの定理は平面でこれを循環と流束の二つの形で述べ、ストークスの定理は循環の形を空間内の曲面に持ち上げ、発散定理は立体について流束の形を述べます。点電荷についての発散定理がガウスの法則です。仕組みはいつも同じです。領域を小さなセルに切り分けると、隣り合うセルの寄与は共有する壁ごとに打ち消し合い、外側だけが残ります。

ここでの実験では、局所的な姿と定理を手で動かせます。小さな正方形からの流出と循環を測って水車を回すプローブ、線積分をたどりながら内部の二重積分と照らし合わせる平面のループ、そして点源を囲む空間内の閉曲面です。閉曲面の流束は、点源を一つ飲み込むたびにちょうどその強さだけ跳びます。""",'analysis','Multivariable calculus (partial derivatives, double and triple integrals, parametrized curves and surfaces), vectors and the dot and cross products','多変数の微積分（偏微分、二重積分と三重積分、パラメータ表示された曲線と曲面）、ベクトルと内積・外積','MIT OpenCourseWare · 18.02SC Multivariable Calculus (D. Auroux), parts 3 and 4: double integrals and line integrals in the plane, triple integrals and surface integrals in space','https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/',[
L('vcalc-local','1. Divergence and curl as local pictures','1. 局所的な姿としての発散と回転',
 r"""Put a small square of side \(h\) in a plane field \(\mathbf F=(P,Q)\) and ask two questions. How much more flows out through its edges than in? Divided by the area \(h^2\), that net outflow tends to the divergence \(\nabla\cdot\mathbf F=P_x+Q_y\) as the square shrinks. How much does the field push round its edges, anticlockwise? Divided by \(h^2\), that circulation tends to the curl \(\nabla\times\mathbf F=Q_x-P_y\).

Try: Press play and a square of fluid is carried by the flow: its area grows at the rate \(\nabla\cdot\mathbf F\), while a small paddle wheel at the center turns at \(\tfrac12\nabla\times\mathbf F\).

The figure computes both edge integrals for the square around the gold probe and compares them with the formulas. In the close-up, the probe’s own velocity is subtracted, which changes neither number, so what remains is the local stretching and turning.

The presets include a gradient field, whose curl is zero everywhere and which crosses the level curves of its potential at right angles, a shear flow whose straight streamlines still have curl, and a point vortex that swirls with no curl at all away from its center.""",
 r"""平面の場 \(\mathbf F=(P,Q)\) の中に一辺 \(h\) の小さな正方形を置き、二つのことを問います。辺から出ていく量は入る量よりどれだけ多いでしょうか。その正味の流出を面積 \(h^2\) で割ると、正方形が縮むにつれて発散 \(\nabla\cdot\mathbf F=P_x+Q_y\) に近づきます。場は辺に沿って反時計回りにどれだけ押しているでしょうか。その循環を \(h^2\) で割ると、回転 \(\nabla\times\mathbf F=Q_x-P_y\) に近づきます。

試す：再生すると、正方形の流体が流れに運ばれます。その面積は割合 \(\nabla\cdot\mathbf F\) で増え、中心の小さな水車は \(\tfrac12\nabla\times\mathbf F\) で回ります。

図では、金色のプローブのまわりの正方形について両方の辺の積分を計算し、公式と比べています。拡大図ではプローブ自身の速度を差し引いてあります。差し引いてもどちらの数も変わらないので、残るのは局所的な伸び縮みと回転です。

用意した場には、回転がどこでも 0 でポテンシャルの等高線と直角に交わる勾配場、流線がまっすぐなのに回転をもつずれの流れ、そして中心の外ではまったく回転がないのに渦を巻く点渦があります。""",
 [('Gradient','勾配',r"\nabla f=(f_x,\,f_y)"),
  ('Divergence','発散',r"\begin{aligned}\nabla\cdot\mathbf F&=\lim_{h\to0}\frac{1}{h^2}\oint_{\partial S_h}\mathbf F\cdot\mathbf n\,ds\\&=P_x+Q_y\end{aligned}"),
  ('Curl','回転',r"\begin{aligned}\nabla\times\mathbf F&=\lim_{h\to0}\frac{1}{h^2}\oint_{\partial S_h}\mathbf F\cdot d\mathbf r\\&=Q_x-P_y\end{aligned}"),
  ('Growth of an area','面積の増え方',r"\frac{d}{dt}\ln A=\nabla\cdot\mathbf F"),
  ('Turning of the paddle wheel','水車の回転',r"\omega_{\text{paddle}}=\tfrac12\nabla\times\mathbf F"),
  ('Curl of a gradient','勾配場の回転',r"\nabla\times\nabla f=0")],
 r'For the swirling source \(\mathbf F=e^{-r^2/4}(x-y,\ x+y)\) at \((1,0)\), \(g=e^{-1/4}=0.7788\) and \(\mathbf F=(0.779,\ 0.779)\). The partial derivatives are \(P_x=0.5g=0.389\), \(Q_y=g=0.779\), \(Q_x=0.5g=0.389\) and \(P_y=-g=-0.779\), so \(\nabla\cdot\mathbf F=1.168\) and \(\nabla\times\mathbf F=1.168\): this field happens to have equal divergence and curl, \(e^{-r^2/4}(2-r^2/2)\). A square of side \(0.2\) there has a net outflow of about \(1.168\times0.04=0.047\) per unit time, and a paddle wheel turns anticlockwise at \(0.584\) rad per unit time. For the cellular flow at \((\pi/2,\pi/2)\), \(\nabla\times\mathbf F=2\sin x\sin y=2\).',
 r'渦を巻くわき出し \(\mathbf F=e^{-r^2/4}(x-y,\ x+y)\) の点 \((1,0)\) では、\(g=e^{-1/4}=0.7788\)、\(\mathbf F=(0.779,\ 0.779)\) です。偏微分は \(P_x=0.5g=0.389\)、\(Q_y=g=0.779\)、\(Q_x=0.5g=0.389\)、\(P_y=-g=-0.779\) なので、\(\nabla\cdot\mathbf F=1.168\)、\(\nabla\times\mathbf F=1.168\) です。この場はたまたま発散と回転が等しく、どちらも \(e^{-r^2/4}(2-r^2/2)\) です。そこに置いた一辺 \(0.2\) の正方形からの正味の流出は単位時間あたり約 \(1.168\times0.04=0.047\) で、水車は単位時間あたり \(0.584\) rad で反時計回りに回ります。セル状の流れでは、点 \((\pi/2,\pi/2)\) で \(\nabla\times\mathbf F=2\sin x\sin y=2\) です。',
 r'In the plane the curl is a number, the \(z\) component of the curl of \((P,Q,0)\) in space. Zero divergence does not mean no flow, and zero curl does not mean no swirling: the point vortex goes round the origin with zero curl everywhere except at the origin, where it is not defined. The square’s ratios match the formulas only in the limit; for a finite square they differ by terms of order \(h^2\). A paddle wheel turns at half the curl, the angular velocity of a small rigid element of fluid.',
 r'平面では回転は数で、空間での \((P,Q,0)\) の回転の \(z\) 成分です。発散が 0 でも流れがないわけではなく、回転が 0 でも渦を巻いていないわけではありません。点渦は、原点以外のどこでも回転が 0 なのに原点のまわりを回ります。原点では場が定義されません。正方形での比が公式と一致するのは極限においてだけで、有限の正方形では \(h^2\) 程度の項だけ違います。水車は回転の半分、つまり流体の小さな剛体要素の角速度で回ります。',
 'Why does the shear flow (sin y, 0) have a curl, although every streamline is a straight line?','流線がすべて直線なのに、ずれの流れ (sin y, 0) が回転をもつのはなぜですか？',
 r'Curl measures turning of small pieces, not curving of streamlines. Where \(\cos y>0\) the flow just above a point is faster than just below it, so a paddle wheel is pushed harder on top and turns clockwise: \(\nabla\times\mathbf F=-\cos y\). Conversely the point vortex has curved streamlines and no curl.',
 r'回転が測るのは小さな部分の回り方であって、流線の曲がり方ではありません。\(\cos y>0\) の所では、点のすぐ上の流れがすぐ下の流れより速いので、水車は上側を強く押されて時計回りに回ります。\(\nabla\times\mathbf F=-\cos y\) です。逆に点渦は、流線が曲がっているのに回転がありません。',
 [c('field','Field','場',0,4,1,0,[['Swirling source','渦を巻くわき出し'],['Cellular','セル状'],['Shear','ずれ'],['Gradient','勾配'],['Point vortex','点渦']]),c('show','Background','背景',0,1,1,0,[['Divergence','発散'],['Curl','回転']]),p('px',r'Probe \(x_0\)',r'プローブ \(x_0\)',-2.8,2.8,0.05,1),p('py',r'Probe \(y_0\)',r'プローブ \(y_0\)',-2.8,2.8,0.05,0.4),p('h',r'Side of the square \(h\)',r'正方形の一辺 \(h\)',0.2,1.2,0.05,0.6)]),
L('vcalc-green','2. Green’s theorem: circulation and flux round a loop','2. グリーンの定理：ループを一周する循環と流束',
 r"""Green’s theorem turns a line integral round a closed loop into a double integral over the region inside, in two forms. The circulation \(\oint\mathbf F\cdot d\mathbf r=\oint P\,dx+Q\,dy\) equals the total curl inside, and the outward flux \(\oint\mathbf F\cdot\mathbf n\,ds=\oint P\,dy-Q\,dx\) equals the total divergence inside.

Try: Drag the loop through the field and change its shape.

The reason is the same in both: cut the region into small squares, each with its own small circulation or outflow; along every edge shared by two squares the contributions cancel, and only the outer boundary survives.

The loop is colored by the integrand, warm where it adds and cool where it subtracts. Play traces the loop and the running integral climbs to the dashed value of the double integral. The lower graph divides by the area and shrinks the loop: the ratio tends to the curl or divergence at the center, which is the definition the first experiment pictured.

With the point vortex the circulation round the origin is \(2\pi\) though the curl is zero wherever it is defined, and the theorem fails because the field is not smooth inside.""",
 r"""グリーンの定理は、閉じたループを一周する線積分を、内部の領域での二重積分に変えます。形は二つあります。循環 \(\oint\mathbf F\cdot d\mathbf r=\oint P\,dx+Q\,dy\) は内部の回転の合計に等しく、外向きの流束 \(\oint\mathbf F\cdot\mathbf n\,ds=\oint P\,dy-Q\,dx\) は内部の発散の合計に等しくなります。

試す：ループを場の中でドラッグし、形を変えてみてください。

理由はどちらも同じです。領域を小さな正方形に切り分けると、正方形はそれぞれ小さな循環や流出をもちますが、二つの正方形が共有する辺ではその寄与が打ち消し合い、外側の境界だけが残ります。

ループは被積分関数で色分けしてあり、足される所は暖色、引かれる所は寒色です。再生するとループをたどり、積分の途中の値が破線で示した二重積分の値まで上っていきます。下のグラフでは面積で割ってループを縮めます。比は中心での回転または発散に近づきます。これが最初の実験で描いた定義です。

点渦では、回転は定義される所ではどこでも 0 なのに、原点を一周する循環は \(2\pi\) です。内部で場が滑らかでないので、定理が成り立たないのです。""",
 [('Circulation form','循環の形',r"\begin{aligned}&\oint_{\partial D}P\,dx+Q\,dy\\&\quad=\iint_D\Bigl(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\Bigr)dA\end{aligned}"),
  ('Flux form','流束の形',r"\begin{aligned}&\oint_{\partial D}\mathbf F\cdot\mathbf n\,ds=\oint_{\partial D}P\,dy-Q\,dx\\&\quad=\iint_D\Bigl(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}\Bigr)dA\end{aligned}"),
  ('Area from the boundary','境界から求める面積',r"\text{area}(D)=\tfrac12\oint_{\partial D}x\,dy-y\,dx"),
  ('Stokes’s theorem','ストークスの定理',r"\oint_{\partial S}\mathbf F\cdot d\mathbf r=\iint_S(\nabla\times\mathbf F)\cdot d\mathbf S")],
 r'Take the cellular flow \(\mathbf F=(\sin x\cos y,\ -\cos x\sin y)\) round the square \(0\le x,y\le\pi\). Along the bottom \(\mathbf F=(\sin x,0)\) and \(\int_0^\pi\sin x\,dx=2\); the right side, the top and the left side give \(2\) each in the same way, so the circulation is \(8\). Inside, \(\nabla\times\mathbf F=2\sin x\sin y\) and \(\iint 2\sin x\sin y\,dA=2\cdot2\cdot2=8\). The flux form gives \(0=0\): the flow is divergence free. For \(\mathbf F=(-y^3,x^3)\) round the circle of radius \(R\), the curl is \(3r^2\) and the circulation is \(\int_0^{2\pi}\!\int_0^R3r^3\,dr\,d\theta=\tfrac32\pi R^4\).',
 r'セル状の流れ \(\mathbf F=(\sin x\cos y,\ -\cos x\sin y)\) を正方形 \(0\le x,y\le\pi\) に沿って一周させます。下の辺では \(\mathbf F=(\sin x,0)\) で \(\int_0^\pi\sin x\,dx=2\) です。右の辺、上の辺、左の辺も同じようにそれぞれ \(2\) を与えるので、循環は \(8\) です。内部では \(\nabla\times\mathbf F=2\sin x\sin y\) で、\(\iint 2\sin x\sin y\,dA=2\cdot2\cdot2=8\) です。流束の形では \(0=0\) となります。この流れは発散が 0 です。\(\mathbf F=(-y^3,x^3)\) を半径 \(R\) の円に沿って一周させると、回転は \(3r^2\) で、循環は \(\int_0^{2\pi}\!\int_0^R3r^3\,dr\,d\theta=\tfrac32\pi R^4\) です。',
 r'The loop is traversed anticlockwise, with the region on its left, and \(\mathbf n\) is the outward normal; reversing the direction changes the sign. The field must be continuously differentiable on the whole closed region: a single bad point inside, like the center of the point vortex, can break the equality. For a region with holes, the boundary includes the inner curves, traversed clockwise. Stokes’s theorem is the same statement for a surface in space, with the curl taken along the surface’s normal.',
 r'ループは反時計回り、つまり領域を左手に見る向きにたどり、\(\mathbf n\) は外向きの法線です。向きを逆にすると符号が変わります。場は閉じた領域全体で連続微分可能でなければなりません。点渦の中心のように内部に悪い点が一つあるだけで、等式は崩れることがあります。穴のある領域では、境界には内側の曲線も含まれ、それは時計回りにたどります。ストークスの定理は空間内の曲面についての同じ主張で、回転は曲面の法線方向の成分をとります。',
 'How can one compute the area of a field by walking once round its fence?','柵に沿って一周歩くだけで土地の面積を求めるにはどうすればよいですか？',
 r'Use Green with a field whose curl is \(1\), for instance \(\tfrac12(-y,x)\): the area is \(\tfrac12\oint x\,dy-y\,dx\), which needs only positions along the boundary. A planimeter is a mechanical device that does exactly this integral as its arm is traced round a shape.',
 r'回転が \(1\) の場、たとえば \(\tfrac12(-y,x)\) にグリーンの定理を使います。面積は \(\tfrac12\oint x\,dy-y\,dx\) で、境界に沿った位置だけで計算できます。プラニメーターは、腕で図形をなぞるとちょうどこの積分を行う機械です。',
 [c('field','Field','場',0,4,1,1,[['Swirling source','渦を巻くわき出し'],['Cellular','セル状'],['Shear','ずれ'],['Gradient','勾配'],['Point vortex','点渦']]),c('form','Integral','積分',0,1,1,0,[['Circulation','循環'],['Flux','流束']]),c('shape','Loop','ループ',0,2,1,0,[['Circle','円'],['Square','正方形'],['Flower','花形']]),p('cx',r'Centre \(x\)',r'中心の \(x\)',-2,2,0.05,1.2),p('cy',r'Centre \(y\)',r'中心の \(y\)',-2,2,0.05,0.9),p('R',r'Size \(R\)',r'大きさ \(R\)',0.2,2.2,0.05,1)]),
L('vcalc-gauss','3. The divergence theorem in space, and Gauss’s law','3. 空間での発散定理とガウスの法則',
 r"""In space the flux of a field out of a closed surface equals the integral of its divergence over the solid inside. Here the field comes from two point sources, \(\mathbf F=\sum q_i(\mathbf r-\mathbf r_i)/(4\pi|\mathbf r-\mathbf r_i|^3)\), with an optional uniform wind.

Try: Drag the surface around and watch the number hold steady, then jump by \(q_i\) as a source passes through.

Away from the sources the divergence is exactly zero, and at each source it is concentrated into a point of total strength \(q_i\). So the theorem predicts something striking: the flux through any closed surface is the sum of the \(q_i\) inside it, however the surface is shaped, sized or placed, and it changes only when a source crosses the surface. This is Gauss’s law.

The scene computes the surface integral numerically for a sphere, a cube or an irregular blob, colors the surface by \(\mathbf F\cdot\mathbf n\) and draws the outward component as needles. The graph does the same as the size grows: a staircase with a step at each source.""",
 r"""空間では、閉曲面から出ていく場の流束は、内部の立体での発散の積分に等しくなります。ここでの場は二つの点源から作られ、\(\mathbf F=\sum q_i(\mathbf r-\mathbf r_i)/(4\pi|\mathbf r-\mathbf r_i|^3)\) で、一様な風を加えることもできます。

試す：面をドラッグして動かし、数が一定に保たれ、点源が面を通り抜けると \(q_i\) だけ跳ぶ様子を見てください。

点源から離れた所では発散はちょうど 0 で、各点源では強さの合計 \(q_i\) が一点に集中しています。そこで定理は印象的なことを予言します。どんな閉曲面を通る流束も、その内側にある \(q_i\) の和に等しく、面の形や大きさや位置によらず、点源が面をまたぐときにだけ変わるのです。これがガウスの法則です。

場面では、球面、立方体、不規則な形の閉曲面について面積分を数値的に計算し、面を \(\mathbf F\cdot\mathbf n\) で色分けし、外向き成分を針として描いています。グラフは大きさを増やしたときの同じ様子で、点源ごとに段のある階段になります。""",
 [('Divergence theorem','発散定理',r"\oiint_{\partial V}\mathbf F\cdot d\mathbf S=\iiint_V\nabla\cdot\mathbf F\,dV"),
  ('Field of the sources','点源の場',r"\mathbf F=\sum_i\frac{q_i\,(\mathbf r-\mathbf r_i)}{4\pi|\mathbf r-\mathbf r_i|^3}+\mathbf w"),
  ('Divergence at the sources','点源での発散',r"\nabla\cdot\mathbf F=\sum_i q_i\,\delta^3(\mathbf r-\mathbf r_i)"),
  ('Gauss’s law','ガウスの法則',r"\oiint_{\partial V}\mathbf F\cdot d\mathbf S=\sum_{\mathbf r_i\in V}q_i"),
  ('Check on a sphere','球面での確認',r"\oiint_{S_R}\frac{q\,\hat{\mathbf r}}{4\pi R^2}\cdot\hat{\mathbf r}\,dS=q")],
 r'With \(q_1=1\) at \((-1,0,0)\) and \(q_2=-0.5\) at \((1.1,-0.35,0)\), the sphere of radius \(1.3\) about \((-0.6,0.2,0)\) contains \(q_1\) (distance \(0.45\)) but not \(q_2\) (distance \(1.79\)), so its flux is \(1\). Enlarging it to radius \(2\) swallows \(q_2\) as well and the flux drops to \(0.5\). For a single source at the center of a sphere of radius \(R\), \(|\mathbf F|=q/(4\pi R^2)\) on the sphere, and multiplying by the area \(4\pi R^2\) gives \(q\) for every \(R\). For a source at the center of a cube, symmetry shares the flux equally: \(q/6\) through each face.',
 r'点 \((-1,0,0)\) に \(q_1=1\)、点 \((1.1,-0.35,0)\) に \(q_2=-0.5\) を置くと、\((-0.6,0.2,0)\) を中心とする半径 \(1.3\) の球面は \(q_1\)（距離 \(0.45\)）を含み、\(q_2\)（距離 \(1.79\)）を含まないので、流束は \(1\) です。半径を \(2\) にすると \(q_2\) も飲み込み、流束は \(0.5\) に下がります。一つの点源が半径 \(R\) の球の中心にあれば、球面上で \(|\mathbf F|=q/(4\pi R^2)\) で、面積 \(4\pi R^2\) を掛けるとどの \(R\) でも \(q\) になります。点源が立方体の中心にあれば、対称性から流束は等分され、各面を通るのは \(q/6\) です。',
 r'The constant \(4\pi\) is chosen so that a source of strength \(q\) emits flux \(q\); in electrostatics with SI units the same law reads \(\oiint\mathbf E\cdot d\mathbf S=Q/\varepsilon_0\). If a source lies on the surface the integrand is infinite there and the flux is not defined. The needles are scaled to the typical value on the surface and capped, so their lengths are only relative, and the field lines are drawn ten per unit of source strength.',
 r'定数 \(4\pi\) は、強さ \(q\) の源が流束 \(q\) を出すように選んであります。SI 単位系の静電気学では同じ法則は \(\oiint\mathbf E\cdot d\mathbf S=Q/\varepsilon_0\) と書かれます。点源が面の上にあると被積分関数はそこで無限大になり、流束は定義されません。針の長さは面上の典型的な値に合わせて縮尺し、上限で切ってあるので、長さは相対的なものにすぎません。力線は源の強さ 1 あたり 10 本描いています。',
 'Why does a point source outside the surface contribute nothing to the flux, although its field crosses the surface?','面の外にある点源の場は面を横切るのに、流束に何も寄与しないのはなぜですか？',
 r'Its field has zero divergence everywhere inside the surface, so by the divergence theorem its total flux there is zero: every field line from it that enters the surface leaves again, and the inward and outward parts cancel exactly.',
 r'その場は面の内側のどこでも発散が 0 なので、発散定理により、そこでの流束の合計は 0 です。その点源から出て面に入る力線はどれも再び出ていき、内向きの部分と外向きの部分がちょうど打ち消し合います。',
 [c('shape','Surface','閉曲面',0,2,1,0,[['Sphere','球面'],['Cube','立方体'],['Blob','不規則な形']]),p('R',r'Size \(R\)',r'大きさ \(R\)',0.3,2.8,0.05,1.3),p('cx',r'Centre \(x\)',r'中心の \(x\)',-2,2,0.05,-0.6),p('cy',r'Centre \(y\)',r'中心の \(y\)',-1.5,1.5,0.05,0.2),p('q1',r'Source \(q_1\)',r'点源 \(q_1\)',-2,2,0.25,1),p('q2',r'Source \(q_2\)',r'点源 \(q_2\)',-2,2,0.25,-0.5),p('wind',r'Uniform wind \(w\) along \(x\)',r'\(x\) 方向の一様な風 \(w\)',0,1,0.1,0)])])
