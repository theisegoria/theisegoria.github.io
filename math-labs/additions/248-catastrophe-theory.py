# Addition by hand: catastrophe theory (exec'd by build.py). All three labs are 3D.
add_expansion('catastrophe-theory','Catastrophe theory: smooth causes, sudden jumps','カタストロフィー理論：なめらかな原因と突然の跳躍',r"""Push gently on the lid of a jam jar and it gives a little. Push a little more and it snaps. The push grew smoothly, the lid did not. Catastrophe theory explains how a system governed by perfectly smooth equations can jump, and why the jumps come in only a few standard shapes.

The setting is a potential \(V(x;c)\): a smooth function of the state \(x\), whose form depends on controls \(c\) that we can turn. The system rests at a local minimum, where \(\partial V/\partial x=0\) and \(\partial^2V/\partial x^2>0\). As the controls move, the minimum moves too, and the state follows it. Trouble comes only where a minimum meets a maximum and both vanish. There \(\partial^2V/\partial x^2=0\) as well, the state has nothing left to rest on, and it runs down to another minimum, however far away.

Collect every equilibrium over every setting of the controls and you get the catastrophe manifold, a smooth surface even though the system jumps. The jumps happen where that surface folds over, seen from the control space. The projection of its folds is the bifurcation set.

Hassler Whitney proved in 1955 that a typical smooth map from a surface to a plane has only two kinds of singular point, folds and cusps. René Thom extended the idea to potentials with up to four controls and found just seven types, the elementary catastrophes. Every other singularity is either unstable, so that a small change breaks it into these, or needs more controls.

The experiments fold the simplest surface with a cusp and let a ball fall off its edges, build Christopher Zeeman's machine from a card disc and two rubber bands, and find the same geometry in the bright curve that sunlight draws in a cup of coffee.""",r"""ジャムのびんのふたを軽く押すと、少しだけへこみます。もう少し押すと、ぱちんと跳ねます。押す力はなめらかに増えたのに、ふたの動きはそうではありません。カタストロフィー理論は、なめらかな方程式に従う系がなぜ跳躍するのか、そしてその跳躍がなぜ数種類の決まった形しかとらないのかを説明します。

舞台はポテンシャル \(V(x;c)\) です。状態 \(x\) のなめらかな関数で、その形は私たちが動かせる制御 \(c\) によって変わります。系は極小点、つまり \(\partial V/\partial x=0\) かつ \(\partial^2V/\partial x^2>0\) となるところで静止します。制御が動けば極小点も動き、状態はそれを追います。困るのは、極小と極大が出会って両方とも消えるところだけです。そこでは \(\partial^2V/\partial x^2=0\) も成り立ち、状態は支えを失って、どれほど遠くても別の極小点まで落ちていきます。

制御のあらゆる値について平衡点をすべて集めると、カタストロフィー多様体ができます。系は跳躍するのに、この曲面はなめらかです。跳躍が起こるのは、制御空間から見て曲面が折り返すところです。折り目を制御空間に写したものを分岐集合といいます。

ハスラー・ホイットニーは 1955 年に、曲面から平面への一般的ななめらかな写像の特異点は、折り目と尖点の 2 種類しかないことを証明しました。ルネ・トムはこの考えを、制御が 4 個までのポテンシャルに広げ、型が 7 つしかないことを見いだしました。これが初等カタストロフィーです。それ以外の特異点は、わずかな変化でこれらに分かれてしまう不安定なものか、もっと多くの制御を必要とするものです。

ここでの実験では、尖点をもつ最も単純な曲面を折り曲げてその縁から球を落とし、厚紙の円板と 2 本の輪ゴムでクリストファー・ジーマンの機械を作り、同じ幾何を、日光がコーヒーカップの中に描く明るい曲線の中に見つけます。""",'analysis','Derivatives, maxima and minima of functions of one and two variables, Taylor expansions; the idea of stable and unstable equilibrium; a little experience with differential equations','1 変数および 2 変数関数の微分と極大・極小、テイラー展開、安定な平衡と不安定な平衡の考え方、微分方程式の初歩','M. Demazure · Bifurcations and Catastrophes: Geometry of Solutions to Nonlinear Problems (Springer Universitext)','https://link.springer.com/book/10.1007/978-3-642-57134-3',[
L('cat-cusp','1. The folded sheet: two controls, one state, a cusp','1. 折り重なるシート：2 つの制御と 1 つの状態、そして尖点',
 r"""Take the potential \(V(x)=\tfrac14x^4-\tfrac12ax^2-bx\). The two controls do different jobs: \(b\) tilts the curve to one side, and \(a\) decides whether it has one valley or two. Setting \(V'(x)=0\) gives \(x^3-ax-b=0\), one equation in three variables, which is a surface over the plane of controls.

Try: Drag the gold knob slowly from left to right across the shaded cusp, then bring it back. The ball falls at a different place each way.

For \(a\le0\) the cubic has one root for each \(b\), and the surface is a gentle slope. For \(a>0\) it is pleated: over some controls it passes three times, with two outer sheets of stable equilibria and an unstable one between them. The pleat begins at a single point, the cusp.

The edges of the pleat are the places where a stable and an unstable equilibrium merge, so \(V''(x)=3x^2-a\) vanishes there too. Eliminating \(x\) gives the curve \(4a^3=27b^2\) in the control plane. It is drawn on the board, right under the folds. Inside it there are two possible states, outside it only one.

Three habits follow from this one picture. The state jumps, though the controls move smoothly. It remembers, because the jump to the right and the jump to the left happen at different values of \(b\): this is hysteresis. And it diverges: two paths that start side by side and pass the cusp on opposite sides end up on different sheets.

The rule used here, that the state stays in its valley until the valley disappears, suits systems with friction and little noise. A liquid that boils, or a strongly shaken system, tends to move to the deeper valley sooner.""",
 r"""ポテンシャル \(V(x)=\tfrac14x^4-\tfrac12ax^2-bx\) を考えます。2 つの制御は役割が違います。\(b\) は曲線を一方へ傾け、\(a\) は谷が 1 つか 2 つかを決めます。\(V'(x)=0\) とおくと \(x^3-ax-b=0\)、つまり 3 つの変数の間の 1 本の方程式になり、制御平面の上に広がる曲面を表します。

試す：金色のつまみを、色のついた尖点を横切るように左から右へゆっくりドラッグし、それから戻してください。球が落ちる場所は、行きと帰りで違います。

\(a\le0\) では、3 次方程式は各 \(b\) に対して根を 1 つもち、曲面はゆるやかな斜面です。\(a>0\) ではひだができます。ある範囲の制御の上では曲面が 3 回通り、外側の 2 枚が安定な平衡点、その間の 1 枚が不安定な平衡点です。ひだは 1 つの点、尖点から始まります。

ひだの縁では、安定な平衡点と不安定な平衡点が合体するので、\(V''(x)=3x^2-a\) も 0 になります。\(x\) を消去すると、制御平面の曲線 \(4a^3=27b^2\) が得られます。台の上で、折り目の真下に描いてある曲線です。その内側では状態が 2 つありえますが、外側では 1 つだけです。

この 1 枚の図から、3 つの性質がわかります。まず、制御はなめらかに動くのに状態は跳躍します。次に、右への跳躍と左への跳躍は \(b\) の異なる値で起こるので、系は過去を覚えています。これがヒステリシスです。そして状態は分かれます。隣どうしから出発した 2 本の道が、尖点の反対側を通ると、別々のシートに行き着きます。

ここでは、谷が消えるまで状態がその谷にとどまるという規則を使っています。これは摩擦があり雑音の小さい系に向いています。沸騰する液体や強く揺さぶられる系は、もっと早く深い方の谷へ移る傾向があります。""",
 [('Potential','ポテンシャル',r"V(x)=\tfrac14x^4-\tfrac12a\,x^2-b\,x"),
  ('Equilibria','平衡点',r"V'(x)=x^3-a\,x-b=0"),
  ('Folds','折り目',r"\begin{aligned}V''(x)&=3x^2-a=0\\(a,b)&=(3x^2,\,-2x^3)\end{aligned}"),
  ('Bifurcation set','分岐集合',r"4a^3=27b^2"),
  ('Potential lost in a jump','跳躍で失うポテンシャル',r"\Delta V=\tfrac{27}{4}\left(\tfrac a3\right)^2=\tfrac34a^2")],
 r"Take \(a=3\). The folds are at \(x=\pm1\), so \(b=\mp2\). Moving right on the lower sheet, the state reaches \(x=-1\) at \(b=2\). There the cubic is \(x^3-3x-2=(x+1)^2(x-2)\), and the only other equilibrium is \(x=2\). The state jumps from \(-1\) to \(2\) and loses \(\Delta V=\tfrac34\cdot9=6.75\). On the way back it stays on the upper sheet until \(b=-2\).",
 r"\(a=3\) とします。折り目は \(x=\pm1\)、つまり \(b=\mp2\) にあります。下のシートを右へ進むと、\(b=2\) で \(x=-1\) に達します。そこでは 3 次式が \(x^3-3x-2=(x+1)^2(x-2)\) となり、残る平衡点は \(x=2\) だけです。状態は \(-1\) から \(2\) へ跳び、\(\Delta V=\tfrac34\cdot9=6.75\) を失います。戻るときは \(b=-2\) まで上のシートにとどまります。",
 r"The surface itself has no edge and no corner: it is smooth everywhere, including at the cusp. What is singular is its projection onto the control plane. The cusp point is also not where the jumps are largest. It is where they shrink to nothing.",
 r"曲面そのものには縁も角もありません。尖点も含めて、どこでもなめらかです。特異なのは、制御平面への射影の方です。また、尖点は跳躍が最も大きい場所ではありません。跳躍が小さくなって消える場所です。",
 r"With \(a=3\), the control \(b\) rises slowly from \(-3\) to \(1\) and then falls back to \(-3\). How many jumps are there?",
 r"\(a=3\) で、制御 \(b\) を \(-3\) から \(1\) までゆっくり増やし、また \(-3\) まで戻します。跳躍は何回起こりますか？",
 r"None. The lower sheet ends only at \(b=2\), and \(b\) turns back at \(1\). The state enters the cusp and leaves by the same side, so it follows the lower sheet all the way.",
 r"1 回も起こりません。下のシートが終わるのは \(b=2\) で、\(b\) は \(1\) で引き返します。状態は尖点の内側に入っても同じ側から出るので、ずっと下のシートをたどります。",
 [p('a',r'Splitting control \(a\)',r'分裂を決める制御 \(a\)',-1.5,3,0.05,2.4),p('b',r'Tilting control \(b\)',r'傾きを決める制御 \(b\)',-3,3,0.02,1.1)]),
L('cat-zeeman','2. A machine of cardboard and two rubber bands','2. 厚紙と 2 本の輪ゴムの機械',
 r"""Christopher Zeeman invented this toy in 1969 so that people could feel a catastrophe with their own hands. Pin a card disc to a board so that it turns freely. Hook two rubber bands on a peg near its rim, fix the far end of one to the board, and hold the far end of the other with a pencil.

Try: Move the pencil slowly across the shaded region, in one side and out of the other, and watch the disc. Then come back the same way.

The state is the angle \(\theta\) of the disc, and the controls are the two coordinates of the pencil. Each stretched band stores energy \(\tfrac12k(\ell-\ell_0)^2\), and the disc turns to a local minimum of the sum. Friction in the pin stops it from swinging.

For most positions of the pencil there is one resting angle, and the disc follows the pencil smoothly. Inside a curved diamond there are two. As the pencil crosses the far edge, the valley holding the disc flattens out, and the disc snaps round to the other one. Crossing the near edge does nothing, because the valley that disappears there is the empty one.

The diamond has four corners, and each of them is a cusp of the kind in the first experiment. Near a corner, a smooth change of coordinates turns the energy of the bands into \(\tfrac14x^4-\tfrac12ax^2-bx\) plus a constant. Thom's theorem says that nothing more complicated can be expected with two controls, whatever the machine is made of.

With the disc of radius 1, bands of natural length 2 and the pin at distance 4, two of the corners lie on the line of symmetry and their positions can be found by hand.""",
 r"""クリストファー・ジーマンは 1969 年に、カタストロフィーを自分の手で感じられるようにと、このおもちゃを考え出しました。厚紙の円板を、自由に回るように板に留めます。縁の近くのペグに輪ゴムを 2 本かけ、1 本の端は板に固定し、もう 1 本の端は鉛筆で持ちます。

試す：色のついた領域を、一方から入って反対側へ出るように鉛筆をゆっくり動かし、円板を見てください。それから同じ道を戻ってください。

状態は円板の角度 \(\theta\)、制御は鉛筆の 2 つの座標です。伸びたゴムはそれぞれ \(\tfrac12k(\ell-\ell_0)^2\) のエネルギーをため、円板はその和の極小まで回ります。ピンの摩擦があるので、円板は振動しません。

鉛筆がほとんどの位置にあるとき、静止できる角度は 1 つで、円板は鉛筆をなめらかに追います。曲がったひし形の内側では 2 つになります。鉛筆が反対側の縁を越えると、円板のいる谷が平らになり、円板はもう一方の谷へぱたんと回ります。手前の縁を越えても何も起こりません。そこで消えたり現れたりするのは、空いている方の谷だからです。

ひし形には角が 4 つあり、どれも最初の実験と同じ尖点です。角の近くでは、なめらかな座標変換によって、ゴムのエネルギーが定数を除いて \(\tfrac14x^4-\tfrac12ax^2-bx\) に変わります。トムの定理によれば、制御が 2 つなら、機械が何でできていても、これより複雑なものは一般には現れません。

円板の半径を 1、ゴムの自然長を 2、ピンまでの距離を 4 とすると、2 つの角は対称軸の上にあり、その位置は手計算で求められます。""",
 [('Energy of the two bands','2 本のゴムのエネルギー',r"E=\tfrac12(\ell_1-2)^2+\tfrac12(\ell_2-2)^2"),
  ('Length to the pin','ピンまでの長さ',r"\ell_1^2=17+8\cos\theta"),
  ('Length to the pencil','鉛筆までの長さ',r"\begin{aligned}\ell_2^2&=1+x^2+y^2\\&\quad{}-2(x\cos\theta+y\sin\theta)\end{aligned}"),
  ('Catastrophe curve','カタストロフィー曲線',r"\frac{\partial E}{\partial\theta}=\frac{\partial^2E}{\partial\theta^2}=0"),
  ('Near corner','手前の角',r"\begin{aligned}3x^2-7x-4&=0\\x&=\tfrac{7+\sqrt{97}}6\approx2.808\end{aligned}")],
 r"Put the pencil at \((x,0)\) and the peg at \(\theta=180^\circ\), nearest the pin. Then \(\ell_1=3\) and \(\ell_2=x+1\), so the tensions are \(1\) and \(x-1\). For a small turn the pin band resists with stiffness \(\tfrac43\), and the pencil band helps with \(\frac{x(x-1)}{x+1}\). They balance when \(3x^2-7x-4=0\), so \(x\approx2.808\). Closer than that, the disc sits still at \(180^\circ\). Farther away it has to turn to one side or the other.",
 r"鉛筆を \((x,0)\)、ペグをピンに最も近い \(\theta=180^\circ\) に置きます。このとき \(\ell_1=3\)、\(\ell_2=x+1\) なので、張力は \(1\) と \(x-1\) です。わずかに回すと、ピン側のゴムは剛性 \(\tfrac43\) で抵抗し、鉛筆側のゴムは \(\frac{x(x-1)}{x+1}\) で回転を助けます。つり合うのは \(3x^2-7x-4=0\)、つまり \(x\approx2.808\) のときです。それより近ければ円板は \(180^\circ\) で静止し、遠ければどちらかへ回らなければなりません。",
 r"The jump does not happen when the pencil enters the diamond, nor when the two valleys are equally deep. It happens on the way out. If you leave by the side you came in, the disc does not jump at all. The model treats the bands as ideal springs of equal stiffness that go slack below their natural length; real rubber is not linear, which moves the curve a little but keeps its four cusps.",
 r"跳躍は、鉛筆がひし形に入るときにも、2 つの谷の深さが等しくなるときにも起こりません。起こるのは出るときです。入った側から出れば、円板はまったく跳びません。このモデルでは、ゴムを剛性の等しい理想的なばねとし、自然長より短くなるとたるむものとしています。本物のゴムは線形ではないので曲線は少し動きますが、4 つの尖点は残ります。",
 'You cross the diamond from left to right and the disc snaps just as you leave. You then move back one centimeter, into the diamond again. Does the disc snap back?',
 'ひし形を左から右へ横切ると、出る瞬間に円板が跳びました。そこから 1 センチ戻って、またひし形に入ります。円板は跳んで戻りますか？',
 'No. The valley the disc left has reappeared, but the disc now sits in the other one, which is still there. It will snap back only when the pencil leaves on the left side.',
 '戻りません。円板がいた谷はふたたび現れますが、円板はいまもう一方の谷にいて、その谷はまだあります。円板が戻るのは、鉛筆が左側から出るときです。',
 [p('px',r'Pencil, along the axis \(x\)',r'鉛筆の位置（軸方向）\(x\)',2.2,5.2,0.05,3.6),p('py',r'Pencil, across the axis \(y\)',r'鉛筆の位置（横方向）\(y\)',-1.6,1.6,0.05,0.35)]),
L('cat-caustic','3. The bright curve in a coffee cup','3. コーヒーカップの中の明るい曲線',
 r"""Leave a cup in low sunlight and a sharp bright curve appears inside it, with a point in the middle. It is called a caustic, and it is a catastrophe drawn in light. Rays from the sun bounce off the round wall and cross the surface of the coffee, and they crowd together along that curve.

Try: Drag the gold point across the bright curve and count the rays through it: three on one side, one on the other. Then raise and lower the sheet.

The potential here is the length of the path. Light from the source reaches a point \(X\) by way of the wall point \(\theta\), a distance \(F(\theta;X)\) in all, and by Fermat's principle the actual rays are the paths whose length is stationary: \(\partial F/\partial\theta=0\). So \(\theta\) is the state and the position of \(X\) is the control.

Lift each ray to a height given by its \(\theta\). The rays now form a smooth sheet over the cup, the set of all pairs \((X,\theta)\) with \(\partial F/\partial\theta=0\). Over some points it passes three times. The caustic is the shadow of its folds, where \(\partial^2F/\partial\theta^2=0\) as well, and its tip is a cusp.

At the fold two rays merge and vanish together, so the light changes sharply. Coming from the inside, the brightness grows like one over the square root of the distance to the edge, then drops. In ray optics it is infinite at the edge itself. The wave nature of light blurs this over a very small distance.

For parallel light and a circular wall the curve is half of a nephroid, and for a lamp on the rim it is a cardioid. A real cup is not exactly round, and the shape changes a little, but the fold and the cusp stay. That is what structural stability means.""",
 r"""低い日差しの中にカップを置くと、内側にくっきりと明るい曲線が現れ、その中央はとがっています。これを火線（コースティック）といい、光が描いたカタストロフィーです。太陽の光線が丸い壁で跳ね返ってコーヒーの表面を横切り、その曲線に沿って集まるのです。

試す：金色の点をドラッグして明るい曲線を横切り、そこを通る光線を数えてください。一方では 3 本、反対側では 1 本です。それからシートを上げ下げしてください。

ここでのポテンシャルは道のりです。光源から出た光は、壁の点 \(\theta\) を経て点 \(X\) に着くまでに \(F(\theta;X)\) だけ進みます。フェルマーの原理によれば、実際の光線は長さが停留する道、つまり \(\partial F/\partial\theta=0\) となる道です。したがって \(\theta\) が状態で、\(X\) の位置が制御です。

各光線を、その \(\theta\) に応じた高さまで持ち上げます。すると光線はカップの上でなめらかなシートになります。\(\partial F/\partial\theta=0\) を満たす組 \((X,\theta)\) の全体です。ある範囲の点の上では、シートが 3 回通ります。火線はその折り目の影で、そこでは \(\partial^2F/\partial\theta^2=0\) も成り立ちます。先端が尖点です。

折り目では 2 本の光線が合体して一緒に消えるので、光の量が急に変わります。内側から近づくと、明るさは縁までの距離の平方根に反比例して増え、縁を越えると落ちます。光線の理論では縁の上で無限大になりますが、実際には光の波の性質によって、ごく短い距離にわたってぼやけます。

平行光線と円形の壁では、この曲線は腎臓形（ネフロイド）の半分になり、縁にランプを置くと心臓形（カージオイド）になります。本物のカップは完全な円ではないので形は少し変わりますが、折り目と尖点は残ります。これが構造安定性の意味です。""",
 [('Path length by way of the wall','壁を経由する道のり',r"F(\theta;X)=|S-Q_\theta|+|Q_\theta-X|"),
  ('Rays through a point','点を通る光線',r"\frac{\partial F}{\partial\theta}(\theta;X)=0"),
  ('Caustic','火線',r"\frac{\partial F}{\partial\theta}=\frac{\partial^2F}{\partial\theta^2}=0"),
  ('Distance from wall to caustic','壁から火線までの距離',r"\frac1p+\frac1q=\frac{2}{R\cos\alpha}"),
  ('Parallel light, cup radius 1','平行光線、カップの半径 1',r"\left(x^2+y^2-\tfrac14\right)^3=\tfrac{27}{64}\,y^2")],
 r"A ray of parallel light hits the wall at angle of incidence \(\alpha\). With \(p=\infty\) and \(R=1\) the mirror formula gives \(q=\tfrac12\cos\alpha\): the ray touches the caustic a quarter of the way along its chord, whose length is \(2\cos\alpha\). Straight on, \(\alpha=0\), this is the cusp, halfway between the wall and the center. With a lamp on the rim, \(p=2\cos\alpha\) and \(q=\tfrac23\cos\alpha\), a third of the chord.",
 r"平行な光線が入射角 \(\alpha\) で壁に当たるとします。\(p=\infty\)、\(R=1\) なので、鏡の公式から \(q=\tfrac12\cos\alpha\) です。光線は、長さ \(2\cos\alpha\) の弦の 4 分の 1 のところで火線に接します。正面の \(\alpha=0\) がちょうど尖点で、壁と中心の中間にあります。縁にランプを置くと \(p=2\cos\alpha\) なので \(q=\tfrac23\cos\alpha\)、弦の 3 分の 1 のところです。",
 r"The caustic is not a focus. A focus needs every ray to pass through one point, which happens only for special mirrors and is destroyed by any small change of shape. The caustic is what a generic mirror gives. The height in the figure is a drawing device: the real rays all lie close to the surface of the coffee. The picture assumes a low sun and a vertical wall.",
 r"火線は焦点とは違います。焦点ではすべての光線が 1 点を通りますが、それは特別な鏡でしか起こらず、形が少し変わるだけで壊れます。火線は、ふつうの鏡が作るものです。図の高さは見やすくするための工夫で、実際の光線はどれもコーヒーの表面の近くにあります。図では、低い太陽と垂直な壁を仮定しています。",
 'Why does the number of rays through a point always change by two when the point crosses the bright curve?',
 '点が明るい曲線を横切るとき、そこを通る光線の本数がいつも 2 だけ変わるのはなぜですか？',
 r"The rays are the stationary points of the smooth function \(F(\theta)\). As \(X\) moves, stationary points can only appear or disappear in pairs, a minimum together with a maximum, at the moment when \(F''=0\). Away from the ends of the lit wall there is no other way to change their number.",
 r"光線は、なめらかな関数 \(F(\theta)\) の停留点です。\(X\) を動かすと、停留点は \(F''=0\) となる瞬間に、極小と極大の対として現れたり消えたりします。照らされた壁の両端を除けば、本数が変わる方法はほかにありません。",
 [p('lift','Height of the sheet','シートの高さ',0,1,0.02,1),p('s','Light source: 0 sunlight, 1 lamp on the rim','光源：0 は日光、1 は縁のランプ',0,1,0.05,0),p('az','Direction of the light (°)','光の来る向き（°）',-180,180,5,-120),p('px',r'Gold point \(x\)',r'金色の点 \(x\)',-0.9,0.9,0.02,0.38),p('py',r'Gold point \(y\)',r'金色の点 \(y\)',-0.9,0.9,0.02,0.58)])])
