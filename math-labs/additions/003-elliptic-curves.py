# Scheduled addition: elliptic curves (exec'd by build.py after batch-six.py).
extra_sources['lattice-torus']=('NIST DLMF §23.6 · Relations to theta functions','https://dlmf.nist.gov/23.6')
extra_sources['ec-mordell-weil']=('LMFDB · Elliptic curve 37.a1','https://www.lmfdb.org/EllipticCurve/Q/37/a/1')
extra_sources['ec-ecdh']=('NIST · Recommendations for discrete logarithm-based cryptography: elliptic curve domain parameters','https://doi.org/10.6028/NIST.SP.800-186')
add_expansion('elliptic-curves','Elliptic curves: geometry that adds','楕円曲線：足し算ができる幾何',r'A cubic curve whose points form a group: the chord-and-tangent law and why it is associative, rational points and the Mordell–Weil theorem, torsion points, curves over finite fields with key exchange, and the torus hidden behind every curve.',r'点が群をなす三次曲線：弦と接線による加法とその結合法則、有理点とモーデル・ヴェイユの定理、ねじれ点、有限体上の曲線と鍵共有、そしてどの曲線の背後にも隠れているトーラスを扱います。','foundations','Group theory, modular arithmetic and complex numbers','群論・合同算術・複素数','Andrew Sutherland · Elliptic Curves (MIT OpenCourseWare 18.783)','https://ocw.mit.edu/courses/18-783-elliptic-curves-spring-2021/',[
L('chord-tangent','1. Adding points with a ruler','1. 定規で点を足す',
 r"""An elliptic curve over the real numbers is the set of solutions of \(y^2=x^3+ax+b\) together with one extra point \(\mathcal O\) at infinity, provided the discriminant \(\Delta=-16(4a^3+27b^2)\) is not zero, so that the cubic has no repeated root and the curve has no node or cusp.

Try: Drag \(P\) and \(Q\) along the curve and watch the third point and its reflection \(P+Q\) follow.

Because the equation has degree three, a line through two points \(P\) and \(Q\) of the curve meets it in exactly one more point, counted with multiplicity. Substituting \(y=\lambda x+\nu\) gives a monic cubic in \(x\) whose three roots sum to \(\lambda^2\), so the third root is \(\lambda^2-x_P-x_Q\). Reflecting that third point in the \(x\) axis defines \(P+Q\).

When \(P=Q\) the chord becomes the tangent, whose slope \(\lambda=(3x_P^2+a)/(2y_P)\) comes from implicit differentiation. Every vertical line meets the curve at \(\mathcal O\), so \(\mathcal O\) is the identity and \((x,-y)\) is the inverse of \((x,y)\). The whole rule fits in one sentence: three points on a line add to \(\mathcal O\).

Drag \(P\) and \(Q\) along the curve, switch to \(2P\) to use the tangent, and move the gold point in the \((a,b)\) plane across the cusp-shaped curve \(4a^3+27b^2=0\), where the real curve splits into an oval and an unbounded branch or merges into one piece.""",
 r"""実数上の楕円曲線とは、判別式 \(\Delta=-16(4a^3+27b^2)\) が \(0\) でないとき、つまり三次式が重根をもたず曲線に結節点も尖点もないときの、\(y^2=x^3+ax+b\) の解全体に無限遠点 \(\mathcal O\) を1つ加えたものです。

試す：\(P\) と \(Q\) を曲線に沿ってドラッグし、3つ目の点とその折り返し \(P+Q\) がついてくる様子を見てください。

方程式が三次なので、曲線上の2点 \(P\)、\(Q\) を通る直線は、重複度を込めてちょうどもう1点で曲線と交わります。\(y=\lambda x+\nu\) を代入すると \(x\) のモニックな三次式になり、その3つの根の和は \(\lambda^2\) なので、3つ目の根は \(\lambda^2-x_P-x_Q\) です。その3つ目の点を \(x\) 軸で折り返したものを \(P+Q\) と定めます。

\(P=Q\) のときは弦が接線になり、その傾き \(\lambda=(3x_P^2+a)/(2y_P)\) は陰関数の微分から得られます。垂直な直線はどれも \(\mathcal O\) で曲線と交わるので、\(\mathcal O\) が単位元、\((x,-y)\) が \((x,y)\) の逆元です。規則全体は「一直線上の3点の和は \(\mathcal O\)」の一文に収まります。

\(P\) と \(Q\) を曲線に沿ってドラッグし、\(2P\) に切り替えて接線を使い、\((a,b)\) 平面の金色の点を尖点状の曲線 \(4a^3+27b^2=0\) の向こうへ動かしてください。そこで実曲線は楕円形の閉曲線と非有界な枝に分かれたり、1つにまとまったりします。""",
 [('Slope','傾き',r"\lambda=\frac{y_Q-y_P}{x_Q-x_P}\ \Bigl(\text{or }\tfrac{3x_P^2+a}{2y_P}\text{ if }P=Q\Bigr)"),
  ('Sum of two points','2点の和',r"\begin{aligned}x_{P+Q}&=\lambda^2-x_P-x_Q\\y_{P+Q}&=\lambda(x_P-x_{P+Q})-y_P\end{aligned}")],
 r"On \(y^2=x^3-2x+1\) take \(P=(0,1)\). The tangent slope is \(\lambda=(3\cdot0-2)/(2\cdot1)=-1\), so \(x_{2P}=1-0-0=1\) and \(y_{2P}=-1\cdot(0-1)-1=0\), giving \(2P=(1,0)\). That point has a vertical tangent, so \(2(2P)=\mathcal O\) and \(P\) has order \(4\): its multiples are \(P=(0,1)\), \(2P=(1,0)\), \(3P=(0,-1)=-P\) and \(4P=\mathcal O\).",
 r"\(y^2=x^3-2x+1\) で \(P=(0,1)\) をとります。接線の傾きは \(\lambda=(3\cdot0-2)/(2\cdot1)=-1\) なので、\(x_{2P}=1-0-0=1\)、\(y_{2P}=-1\cdot(0-1)-1=0\) となり \(2P=(1,0)\) です。この点での接線は垂直なので \(2(2P)=\mathcal O\) で、\(P\) の位数は \(4\) です。倍数は \(P=(0,1)\)、\(2P=(1,0)\)、\(3P=(0,-1)=-P\)、\(4P=\mathcal O\) です。",
 r"Associativity cannot be read off the picture: it is a theorem, proved in experiment 4 from the Cayley–Bacharach theorem on cubics. On the singular curves of the cusp-shaped boundary the tangent at the singular point is undefined, and the rule fails there.",
 r"結合法則は図から読み取れるものではなく定理で、実験4で三次曲線に関するケイリー・バカラックの定理から証明します。尖点状の境界上の特異な曲線では、特異点での接線が定まらず、この規則は破綻します。",
 r'When is \(2P=\mathcal O\)?',r'\(2P=\mathcal O\) になるのはいつですか？',
 r"Exactly when the tangent at \(P\) is vertical, that is when \(y_P=0\). Those points are the real roots of \(x^3+ax+b\), so there are one or three of them besides \(\mathcal O\).",
 r"\(P\) での接線が垂直になるとき、つまり \(y_P=0\) のときです。そのような点は \(x^3+ax+b\) の実根なので、\(\mathcal O\) 以外に1つか3つあります。",
 [p('a',r'Coefficient \(a\)',r'係数 \(a\)',-3,2,0.05,-2),p('b',r'Coefficient \(b\)',r'係数 \(b\)',-2,3,0.05,1),p('px',r'\(x\) coordinate of \(P\)',r'\(P\) の \(x\) 座標',-3,3.4,0.01,-1.2),c('ps',r'Branch of \(P\)',r'\(P\) の枝',0,1,1,0,[['upper','上'],['lower','下']]),p('qx',r'\(x\) coordinate of \(Q\)',r'\(Q\) の \(x\) 座標',-3,3.4,0.01,2.3),c('qs',r'Branch of \(Q\)',r'\(Q\) の枝',0,1,1,1,[['upper','上'],['lower','下']]),c('op','Operation','演算',0,1,1,0,[[r'\(P+Q\)',r'\(P+Q\)'],[r'\(2P\)',r'\(2P\)']])]),
L('curves-mod-p','2. The same curve over a finite field','2. 有限体上の同じ曲線',
 r"""Replace the real numbers by the field \(\mathbb F_p\) of integers modulo a prime \(p\). The equation \(y^2=x^3+ax+b\) now has finitely many solutions, and the chord-and-tangent formulas, with division read as multiplication by an inverse modulo \(p\), still make them, together with \(\mathcal O\), into an abelian group \(E(\mathbb F_p)\). The picture keeps the symmetry \(y\leftrightarrow-y\), drawn here as reflection in the line \(y=p/2\).

Try: Press Play and watch the multiples \(G,2G,3G,\dots\) jump about on the left with no visible order.

Counting points is a sum of Legendre symbols: for each \(x\), the value \(x^3+ax+b\) is a nonzero square (two values of \(y\)), zero (one value) or a non-square (none), so \(\#E=p+1+\sum_x\bigl(\tfrac{x^3+ax+b}{p}\bigr)\). If the \(p\) symbols behaved like fair coins the sum would be of size about \(\sqrt p\), and Hasse proved in 1933 that it never exceeds \(2\sqrt p\) in absolute value.

The number \(t=p+1-\#E\) is the trace of Frobenius. The histogram counts \(t\) over every non-singular curve for this \(p\), all of them inside the dashed Hasse bounds; for large \(p\) its shape tends to a semicircle. On the left, Play walks \(G,2G,3G,\dots\). The multiples jump about with no visible order, and that is why recovering \(k\) from \(kG\) is hard.""",
 r"""実数を、素数 \(p\) を法とする整数の体 \(\mathbb F_p\) に置き換えます。方程式 \(y^2=x^3+ax+b\) の解は有限個になりますが、割り算を \(p\) を法とする逆元の掛け算と読めば弦と接線の公式はそのまま使え、解と \(\mathcal O\) を合わせたものはアーベル群 \(E(\mathbb F_p)\) になります。図は対称性 \(y\leftrightarrow-y\) を保っており、ここでは直線 \(y=p/2\) に関する折り返しとして見えます。

試す：再生を押し、左の図で倍数 \(G,2G,3G,\dots\) が目に見える規則なく飛び回る様子を見てください。

点の個数はルジャンドル記号の和です。各 \(x\) について \(x^3+ax+b\) が0でない平方数なら \(y\) は2つ、\(0\) なら1つ、非平方数なら0個なので、\(\#E=p+1+\sum_x\bigl(\tfrac{x^3+ax+b}{p}\bigr)\) です。\(p\) 個の記号が公平な硬貨のようにふるまうなら和の大きさは \(\sqrt p\) 程度で、ハッセは1933年に、その絶対値が決して \(2\sqrt p\) を超えないことを証明しました。

\(t=p+1-\#E\) をフロベニウスのトレースといいます。ヒストグラムはこの \(p\) のすべての特異でない曲線について \(t\) を数えたもので、どれも破線のハッセの限界の内側にあります。\(p\) が大きいとき、その形は半円に近づきます。左の図で再生を押すと \(G,2G,3G,\dots\) をたどります。倍数は目に見える規則なく飛び回り、これが \(kG\) から \(k\) を求めるのが難しい理由です。""",
 [('Number of points','点の個数',r"\#E(\mathbb F_p)=p+1+\sum_{x=0}^{p-1}\Bigl(\frac{x^3+ax+b}{p}\Bigr)"),
  ('Hasse bound','ハッセの限界',r"\bigl|\,p+1-\#E(\mathbb F_p)\,\bigr|\le 2\sqrt p")],
 r"Take \(y^2=x^3+2x+3\) over \(\mathbb F_7\). For \(x=0,\dots,6\) the right side is \(3,6,1,1,5,5,0\) modulo \(7\). The nonzero squares modulo \(7\) are \(1,2,4\), so \(x=2\) and \(x=3\) give two points each, \(x=6\) gives one and the rest give none: the solutions are \((2,\pm1)\), \((3,\pm1)\) and \((6,0)\). With \(\mathcal O\), \(\#E=6\) and \(t=8-6=2\le2\sqrt7\approx5.29\). For \(y^2=x^3+x\) with \(p\equiv3\pmod4\), the substitution \(x\mapsto-x\) flips every symbol, so \(\#E=p+1\) exactly: \(24\) points for \(p=23\).",
 r"\(\mathbb F_7\) 上の \(y^2=x^3+2x+3\) を考えます。\(x=0,\dots,6\) に対する右辺は \(7\) を法として \(3,6,1,1,5,5,0\) です。\(7\) を法とする0でない平方数は \(1,2,4\) なので、\(x=2\) と \(x=3\) で2点ずつ、\(x=6\) で1点、残りは0点で、解は \((2,\pm1)\)、\((3,\pm1)\)、\((6,0)\) です。\(\mathcal O\) を加えて \(\#E=6\)、\(t=8-6=2\le2\sqrt7\approx5.29\) です。\(p\equiv3\pmod4\) のときの \(y^2=x^3+x\) では、置き換え \(x\mapsto-x\) がすべての記号の符号を反転させるので、ちょうど \(\#E=p+1\) です。\(p=23\) なら点は \(24\) 個です。",
 r"The semicircle drawn over the histogram is a limit: Birch showed in 1968 that, over all curves modulo \(p\), the moments of the normalized trace \(t/(2\sqrt p)\) approach those of the semicircle as \(p\) grows. For small \(p\) the match is rough.",
 r"ヒストグラムに重ねた半円は極限の形です。バーチは1968年に、\(p\) を法とするすべての曲線にわたって、正規化したトレース \(t/(2\sqrt p)\) のモーメントが、\(p\) の増大とともに半円のモーメントに近づくことを示しました。\(p\) が小さいうちは一致は粗いものです。",
 r'Why must the order of \(G\) divide \(\#E\)?',r'\(G\) の位数が \(\#E\) を割り切らなければならないのはなぜですか？',
 r"The multiples of \(G\) form a subgroup of \(E(\mathbb F_p)\), and by Lagrange's theorem the size of a subgroup divides the size of the group.",
 r"\(G\) の倍数全体は \(E(\mathbb F_p)\) の部分群をなし、ラグランジュの定理により部分群の大きさは群の大きさを割り切るからです。",
 [c('pk',r'Prime \(p\)',r'素数 \(p\)',0,7,1,4,[['7','7'],['13','13'],['23','23'],['31','31'],['47','47'],['61','61'],['83','83'],['97','97']]),p('a',r'Coefficient \(a\) modulo \(p\)',r'\(p\) を法とする係数 \(a\)',0,96,1,2),p('b',r'Coefficient \(b\) modulo \(p\)',r'\(p\) を法とする係数 \(b\)',0,96,1,3)]),
L('lattice-torus','3. Every complex curve is a torus','3. 複素曲線はどれもトーラス',
 r"""Over the complex numbers an elliptic curve is a torus. Take a lattice \(\Lambda=\mathbb Z+\tau\mathbb Z\) in the plane and the Weierstrass function \(\wp\) defined by the sum in the formula. It is doubly periodic, \(\wp(z+\omega)=\wp(z)\) for every \(\omega\in\Lambda\), so it lives on the torus \(\mathbb C/\Lambda\), and it has a double pole at each lattice point and no other poles.

Try: Drag \(u\) and \(v\) on the torus and compare \(u+v\) with the chord through \(P\) and \(Q\).

Comparing Laurent expansions at \(0\) shows that \(\wp'^2-4\wp^3+g_2\wp+g_3\) is doubly periodic, has no poles and vanishes at \(0\), so by Liouville's theorem it is identically zero, with \(g_2=60\sum'\omega^{-4}\) and \(g_3=140\sum'\omega^{-6}\). Hence \(z\mapsto(\wp(z),\wp'(z))\) maps the torus onto the curve \(y^2=4x^3-g_2x-g_3\), with the lattice points going to \(\mathcal O\).

The decisive fact is the addition theorem: this map turns ordinary addition of complex numbers into the chord-and-tangent law, so the group of experiment 1 is just the torus \(\mathbb C/\Lambda\) in disguise. Here \(\tau=ti\) is purely imaginary, so \(g_2\) and \(g_3\) are real and the circles \(\operatorname{Im}z=0\) and \(\operatorname{Im}z=t/2\) map to the unbounded branch and to the oval. Conversely, the uniformization theorem says that every complex elliptic curve arises from some lattice in this way.""",
 r"""複素数の上では、楕円曲線はトーラスです。平面の格子 \(\Lambda=\mathbb Z+\tau\mathbb Z\) と、公式の和で定まるワイエルシュトラスの関数 \(\wp\) をとります。これは二重周期的で、すべての \(\omega\in\Lambda\) に対して \(\wp(z+\omega)=\wp(z)\) なのでトーラス \(\mathbb C/\Lambda\) の上の関数であり、各格子点に二位の極をもち、それ以外に極をもちません。

試す：トーラス上で \(u\) と \(v\) をドラッグし、\(u+v\) を \(P\) と \(Q\) を通る弦と比べてください。

\(0\) でのローラン展開を比べると、\(\wp'^2-4\wp^3+g_2\wp+g_3\) は二重周期的で極をもたず \(0\) で消えるので、リウヴィルの定理により恒等的に \(0\) です。ここで \(g_2=60\sum'\omega^{-4}\)、\(g_3=140\sum'\omega^{-6}\) です。したがって \(z\mapsto(\wp(z),\wp'(z))\) はトーラスを曲線 \(y^2=4x^3-g_2x-g_3\) の上に写し、格子点は \(\mathcal O\) に行きます。

決定的なのは加法定理で、この写像は複素数の普通の足し算を弦と接線の規則に変えます。つまり実験1の群は、姿を変えたトーラス \(\mathbb C/\Lambda\) にほかなりません。ここでは \(\tau=ti\) が純虚数なので \(g_2\)、\(g_3\) は実数で、円 \(\operatorname{Im}z=0\) と \(\operatorname{Im}z=t/2\) はそれぞれ非有界な枝と楕円形の閉曲線に写ります。逆に一意化定理によれば、複素数上の楕円曲線はどれもこのようにある格子から得られます。""",
 [('Weierstrass function','ワイエルシュトラスの関数',r"\wp(z)=\frac1{z^2}+\sum_{\omega\in\Lambda\setminus0}\Bigl(\frac1{(z-\omega)^2}-\frac1{\omega^2}\Bigr)"),
  ('Differential equation','微分方程式',r"\wp'(z)^2=4\wp(z)^3-g_2\wp(z)-g_3")],
 r"For the square lattice \(\tau=i\), the rotation \(z\mapsto iz\) maps \(\Lambda\) to itself, so \(\wp(iz)=-\wp(z)\), and the sum \(\sum'\omega^{-6}\) changes sign under it, which forces \(g_3=0\). Numerically \(g_2=\tfrac{4\pi^4}{3}E_4(i)\approx189.07\), so the curve is \(y^2=4x^3-189.07\,x\), symmetric about \(x=0\), and the three half-periods map to the roots \(x=0\) and \(x=\pm\sqrt{189.07}/2\approx\pm6.875\).",
 r"正方格子 \(\tau=i\) では、回転 \(z\mapsto iz\) が \(\Lambda\) をそれ自身に写すので \(\wp(iz)=-\wp(z)\) となり、和 \(\sum'\omega^{-6}\) はこの回転で符号を変えるので \(g_3=0\) です。数値的には \(g_2=\tfrac{4\pi^4}{3}E_4(i)\approx189.07\) で、曲線は \(x=0\) について対称な \(y^2=4x^3-189.07\,x\) です。3つの半周期は根 \(x=0\) と \(x=\pm\sqrt{189.07}/2\approx\pm6.875\) に写ります。",
 r"Only rectangular lattices are shown, so that \(g_2\) and \(g_3\) are real and the curve can be drawn in the real plane. The coloring is a picture of the complex function \(\wp\); the curve on the right shows only its real points. The doughnut is conformally exact: with \(r/R=1/\sqrt{1+t^2}\) it carries the same angles, and so the same complex structure, as \(\mathbb C/\Lambda\). Its lengths are not those of the flat torus, which no smooth doughnut in space can reproduce.",
 r"\(g_2\) と \(g_3\) が実数になり曲線を実平面に描けるように、長方形の格子だけを扱っています。色づけは複素関数 \(\wp\) の図で、右の曲線はその実数点だけを表します。ドーナツは等角写像の意味で正確です。\(r/R=1/\sqrt{1+t^2}\) とすると角度が保たれ、\(\mathbb C/\Lambda\) と同じ複素構造をもちます。ただし長さは平坦なトーラスと一致しません。空間内の滑らかなドーナツでそれを再現することはできません。",
 r'Why does \(\wp\) have a double pole at each lattice point but no other poles?',r'\(\wp\) が各格子点に二位の極をもち、それ以外に極をもたないのはなぜですか？',
 r"Each term \(1/(z-\omega)^2\) has its only pole at \(\omega\), and the subtracted constants make the sum converge. A doubly periodic function with a single simple pole per period is impossible, since the residues in a period sum to zero, so a double pole is the simplest possibility.",
 r"各項 \(1/(z-\omega)^2\) の極は \(\omega\) だけで、引いた定数が和を収束させます。1周期に単純極を1つだけもつ二重周期関数は、1周期の留数の和が \(0\) になるので存在せず、二位の極が最も簡単な可能性です。",
 [p('t',r'Lattice shape \(\tau=ti\)',r'格子の形 \(\tau=ti\)',0.7,2,0.01,1.25),p('ux',r'Real part of \(u\)',r'\(u\) の実部',-0.5,0.5,0.005,0.35),c('ul',r'Line of \(u\)',r'\(u\) の線',0,1,1,0,[[r'\(\operatorname{Im}z=0\)',r'\(\operatorname{Im}z=0\)'],[r'\(\operatorname{Im}z=t/2\)',r'\(\operatorname{Im}z=t/2\)']]),p('vx',r'Real part of \(v\)',r'\(v\) の実部',-0.5,0.5,0.005,0.08),c('vl',r'Line of \(v\)',r'\(v\) の線',0,1,1,1,[[r'\(\operatorname{Im}z=0\)',r'\(\operatorname{Im}z=0\)'],[r'\(\operatorname{Im}z=t/2\)',r'\(\operatorname{Im}z=t/2\)']])]),
L('ec-mordell-weil','4. Associativity and the Mordell–Weil group','4. 結合法則とモーデル・ヴェイユ群',
 r"""The chord-and-tangent rule is clearly commutative, with \(\mathcal O\) as identity and \((x,-y)\) as inverse, but associativity, \((P+Q)+R=P+(Q+R)\), is a genuine theorem. The figure draws both sides.

Try: Compare the blue and the teal construction: their last lines meet the curve in the same point \(-S\).

The blue construction joins \(P\) and \(Q\), reflects the third point, and joins \(P+Q\) to \(R\); the teal construction joins \(Q\) and \(R\) first and then joins \(P\) to \(Q+R\). The two last lines meet the curve in the same point \(-S\).

The classical proof counts intersections. The blue lines, together with the vertical line through \(\pm(Q+R)\), form one cubic; the teal lines with the vertical line through \(\pm(P+Q)\) form another. Each meets the curve in nine points, and eight of them are shared: \(\mathcal O,P,Q,R,\pm(P+Q),\pm(Q+R)\). By the Cayley–Bacharach theorem, a cubic through eight of the nine intersection points of two cubics passes through the ninth, so the last points agree; the cases with repeated points follow by continuity.

Over the rationals the formulas show that \(P+Q\) has rational coordinates whenever \(P\) and \(Q\) do, so the rational points form a subgroup \(E(\mathbb Q)\). Mordell proved in 1922 that it is finitely generated: \(E(\mathbb Q)\cong\mathbb Z^r\oplus T\) with a finite torsion group \(T\) and a rank \(r\).

The curve shown, \(y^2=x^3-16x+16\), has \(r=1\) and \(T=0\), so every rational point is a multiple \(nG\) of \(G=(0,4)\). The right figure shows how fast their coordinates grow: the height \(h(nG)\), the logarithm of the larger of numerator and denominator of \(x(nG)\), grows like \(n^2\).""",
 r"""弦と接線の規則が可換で、\(\mathcal O\) が単位元、\((x,-y)\) が逆元であることは明らかですが、結合法則 \((P+Q)+R=P+(Q+R)\) は本物の定理です。図は両辺を描きます。

試す：青と青緑の作図を比べてください。最後の2本の直線は同じ点 \(-S\) で曲線と交わります。

青の作図は \(P\) と \(Q\) を結び、3つ目の点を折り返し、\(P+Q\) と \(R\) を結びます。青緑の作図は先に \(Q\) と \(R\) を結び、次に \(P\) と \(Q+R\) を結びます。最後の2本の直線は同じ点 \(-S\) で曲線と交わります。

古典的な証明は交点を数えます。青の直線に \(\pm(Q+R)\) を通る垂直な直線を加えると1つの三次曲線になり、青緑の直線に \(\pm(P+Q)\) を通る垂直な直線を加えるともう1つの三次曲線になります。どちらも曲線と9点で交わり、そのうち8点 \(\mathcal O,P,Q,R,\pm(P+Q),\pm(Q+R)\) は共通です。ケイリー・バカラックの定理によれば、2つの三次曲線の9つの交点のうち8点を通る三次曲線は9点目も通るので、最後の点は一致します。点が重なる場合は連続性から従います。

有理数の上では、\(P\) と \(Q\) の座標が有理数なら \(P+Q\) の座標も有理数であることが公式からわかるので、有理点は部分群 \(E(\mathbb Q)\) をなします。モーデルは1922年に、これが有限生成であること、つまり有限なねじれ群 \(T\) と階数 \(r\) を使って \(E(\mathbb Q)\cong\mathbb Z^r\oplus T\) となることを証明しました。

図の曲線 \(y^2=x^3-16x+16\) は \(r=1\)、\(T=0\) なので、有理点はどれも \(G=(0,4)\) の倍数 \(nG\) です。右の図はその座標がどれほど速く大きくなるかを示します。\(x(nG)\) の分子と分母の大きい方の対数である高さ \(h(nG)\) は \(n^2\) のように増えます。""",
 [('Associativity','結合法則',r"(P+Q)+R=P+(Q+R)"),
  ("Mordell's theorem",'モーデルの定理',r"E(\mathbb Q)\cong\mathbb Z^{r}\oplus T"),
  ('Growth of the height','高さの増え方',r"\begin{aligned}h(nG)&=\log\max(|m_n|,d_n)\\&\sim\hat h(G)\,n^2\quad\bigl(x(nG)=m_n/d_n\bigr)\end{aligned}")],
 r"On \(y^2=x^3-16x+16\) take \(P=(0,4)\), \(Q=(4,-4)\), \(R=(-4,4)\). The line through \(P\) and \(Q\) has slope \(-2\), so \(x_{P+Q}=4-0-4=0\) and \(P+Q=(0,-4)\). Joining \((0,-4)\) to \(R\) gives slope \(-2\) again, \(x=4-0+4=8\) and \(y=-2(0-8)+4=20\), so \((P+Q)+R=(8,20)\). The other way, \(Q\) and \(R\) give slope \(-1\), \(x=1-4+4=1\), \(y=-(4-1)+4=1\), so \(Q+R=(1,1)\); then \(P\) and \((1,1)\) give slope \(-3\), \(x=9-0-1=8\), \(y=-3(0-8)-4=20\). Both sides equal \((8,20)\). The multiples of \(G\) have \(x=0,4,-4,8,1,24,-\tfrac{20}{9},\tfrac{84}{25},\dots\), and \(h(nG)/n^2\) settles near \(0.0511\).",
 r"\(y^2=x^3-16x+16\) で \(P=(0,4)\)、\(Q=(4,-4)\)、\(R=(-4,4)\) とします。\(P\) と \(Q\) を通る直線の傾きは \(-2\) なので \(x_{P+Q}=4-0-4=0\)、\(P+Q=(0,-4)\) です。\((0,-4)\) と \(R\) を結ぶと傾きはまた \(-2\) で、\(x=4-0+4=8\)、\(y=-2(0-8)+4=20\) なので \((P+Q)+R=(8,20)\) です。逆の順では、\(Q\) と \(R\) の傾きは \(-1\) で \(x=1-4+4=1\)、\(y=-(4-1)+4=1\) なので \(Q+R=(1,1)\) です。次に \(P\) と \((1,1)\) の傾きは \(-3\) で、\(x=9-0-1=8\)、\(y=-3(0-8)-4=20\) です。両辺とも \((8,20)\) です。\(G\) の倍数の \(x\) 座標は \(0,4,-4,8,1,24,-\tfrac{20}{9},\tfrac{84}{25},\dots\) で、\(h(nG)/n^2\) は \(0.0511\) 付近に落ち着きます。",
 r"Mordell's theorem gives no algorithm for the rank: no method is known that is proved to compute \(r\) for every curve, and the conjecture of Birch and Swinnerton-Dyer, which would explain it, is one of the Millennium Prize Problems.",
 r"モーデルの定理は階数を求める手順を与えません。すべての曲線で \(r\) を計算できると証明された方法は知られておらず、それを説明するはずのバーチ・スウィナートン=ダイアー予想はミレニアム懸賞問題の1つです。",
 r'Why do the rational points form a subgroup?',r'有理点が部分群をなすのはなぜですか？',
 r"If \(P\) and \(Q\) are rational, the slope \(\lambda\) is rational, and \(x_{P+Q}=\lambda^2-x_P-x_Q\), \(y_{P+Q}=\lambda(x_P-x_{P+Q})-y_P\) are built from rational numbers by field operations; the inverse \((x,-y)\) is rational too.",
 r"\(P\) と \(Q\) が有理点なら傾き \(\lambda\) は有理数で、\(x_{P+Q}=\lambda^2-x_P-x_Q\)、\(y_{P+Q}=\lambda(x_P-x_{P+Q})-y_P\) は有理数から四則演算で作られるからです。逆元 \((x,-y)\) も有理点です。",
 [p('px',r'\(x\) coordinate of \(P\)',r'\(P\) の \(x\) 座標',-4.4,9,0.01,0),c('ps',r'Branch of \(P\)',r'\(P\) の枝',0,1,1,0,[['upper','上'],['lower','下']]),p('qx',r'\(x\) coordinate of \(Q\)',r'\(Q\) の \(x\) 座標',-4.4,9,0.01,1),c('qs',r'Branch of \(Q\)',r'\(Q\) の枝',0,1,1,0,[['upper','上'],['lower','下']]),p('rx',r'\(x\) coordinate of \(R\)',r'\(R\) の \(x\) 座標',-4.4,9,0.01,-4),c('rs',r'Branch of \(R\)',r'\(R\) の枝',0,1,1,0,[['upper','上'],['lower','下']]),p('n',r'Multiples of \(G\) shown',r'表示する \(G\) の倍数',2,30,1,20)]),
L('ec-torsion','5. Torsion points: Nagell–Lutz and Mazur','5. ねじれ点：ナゲル・ルッツとメイザー',
 r"""A point \(P\) has finite order when \(nP=\mathcal O\) for some \(n\ge1\); these torsion points form the finite group \(T\) of the Mordell–Weil theorem. For \(y^2=x^3+ax+b\) with integer coefficients, the Nagell–Lutz theorem (Lutz 1937, Nagell 1935) makes them computable: a rational point of finite order has integer coordinates, and either \(y=0\), when the point has order \(2\), or \(y^2\) divides \(D=4a^3+27b^2\).

Try: Choose a candidate point on the curve and follow the arrows \(P\to2P\to3P\to\cdots\) around its cycle.

So there is a finite search. List the \(y\ge0\) with \(y=0\) or \(y^2\mid D\), find the integer roots \(x\) of \(x^3+ax+b=y^2\), and test each candidate by computing \(2P,3P,\dots\). If some multiple has a non-integer coordinate, the theorem applied to that multiple shows it has infinite order, and so does \(P\); if a multiple is \(\mathcal O\), \(P\) is torsion.

The search ends quickly because of Mazur's theorem (1977): the torsion group of a curve over \(\mathbb Q\) is one of exactly fifteen groups, \(\mathbb Z/n\) for \(1\le n\le10\) or \(n=12\), and \(\mathbb Z/2\times\mathbb Z/2m\) for \(m=1,2,3,4\), so no point has finite order above \(12\).

The left figure marks every Nagell–Lutz candidate on the real curve, with its order beside it, and draws arrows along the cycle \(P\to2P\to3P\to\cdots\) of the chosen one; the right figure picks out the group among Mazur's fifteen.""",
 r"""ある \(n\ge1\) で \(nP=\mathcal O\) となるとき、点 \(P\) は有限位数をもちます。このようなねじれ点は、モーデル・ヴェイユの定理の有限群 \(T\) をなします。整数係数の \(y^2=x^3+ax+b\) では、ナゲル・ルッツの定理（ナゲル1935年、ルッツ1937年）によってこれらを計算できます。有限位数の有理点の座標は整数で、\(y=0\)（位数 \(2\) の点）であるか、\(y^2\) が \(D=4a^3+27b^2\) を割り切ります。

試す：曲線上の候補の点を選び、矢印 \(P\to2P\to3P\to\cdots\) に沿って巡回をたどってください。

したがって探索は有限です。\(y=0\) または \(y^2\mid D\) となる \(y\ge0\) を並べ、\(x^3+ax+b=y^2\) の整数解 \(x\) を求め、各候補について \(2P,3P,\dots\) を計算します。ある倍数の座標が整数でなければ、その倍数に定理を当てはめると位数は無限で、\(P\) も無限位数です。ある倍数が \(\mathcal O\) なら \(P\) はねじれ点です。

探索はすぐに終わります。メイザーの定理（1977年）により、\(\mathbb Q\) 上の曲線のねじれ群はちょうど15個の群、すなわち \(1\le n\le10\) または \(n=12\) の \(\mathbb Z/n\) と、\(m=1,2,3,4\) の \(\mathbb Z/2\times\mathbb Z/2m\) のどれかで、\(12\) より大きな有限位数の点はないからです。

左の図は実曲線上にナゲル・ルッツの候補をすべて位数とともに示し、選んだ点の巡回 \(P\to2P\to3P\to\cdots\) を矢印でたどります。右の図はメイザーの15個の群のうちどれになるかを示します。""",
 [r"\begin{aligned}&P\in T,\ P\ne\mathcal O\\&\quad{}\Longrightarrow\ x_P,y_P\in\mathbb Z\ \text{ and }\\&\qquad\bigl(y_P=0\ \text{ or }\ y_P^2\mid 4a^3+27b^2\bigr)\end{aligned}"],
 r"For \(y^2=x^3+1\), \(D=27\), so \(y\in\{0,1,3\}\). Then \(y=0\) gives \((-1,0)\), \(y=1\) gives \((0,\pm1)\) and \(y=3\) gives \((2,\pm3)\). Doubling \((2,3)\): \(\lambda=12/6=2\), \(x=4-4=0\), \(y=2(2-0)-3=1\), so \(2P=(0,1)\); adding \(P\) once more gives slope \(1\) and \(3P=(-1,0)\), a point of order \(2\). So \((2,3)\) has order \(6\) and \(T\cong\mathbb Z/6\). On \(y^2=x^3+8\) the point \((1,3)\) passes the test, \(9\mid1728\), but \(2(1,3)=(-\tfrac74,-\tfrac{13}{8})\) is not integral, so it has infinite order.",
 r"\(y^2=x^3+1\) では \(D=27\) なので \(y\in\{0,1,3\}\) です。\(y=0\) から \((-1,0)\)、\(y=1\) から \((0,\pm1)\)、\(y=3\) から \((2,\pm3)\) が得られます。\((2,3)\) を2倍すると \(\lambda=12/6=2\)、\(x=4-4=0\)、\(y=2(2-0)-3=1\) で \(2P=(0,1)\) です。もう一度 \(P\) を足すと傾きは \(1\) で \(3P=(-1,0)\) となり、これは位数 \(2\) の点です。よって \((2,3)\) の位数は \(6\) で、\(T\cong\mathbb Z/6\) です。\(y^2=x^3+8\) では点 \((1,3)\) は判定を通過します（\(9\mid1728\)）が、\(2(1,3)=(-\tfrac74,-\tfrac{13}{8})\) は整数点でないので、位数は無限です。",
 r"Nagell–Lutz is a necessary condition only: integral points with \(y^2\mid D\) can have infinite order, as on \(y^2=x^3+8\). It also needs the integral short form; for other models, first clear denominators.",
 r"ナゲル・ルッツは必要条件にすぎません。\(y^2\mid D\) を満たす整数点でも、\(y^2=x^3+8\) のように位数が無限のことがあります。また整数係数の短い形が前提で、ほかの形の方程式では先に分母を払います。",
 r'Why can a point with \(y\ne0\) and \(y^2\nmid D\) never have finite order?',r'\(y\ne0\) で \(y^2\nmid D\) の点が有限位数をもち得ないのはなぜですか？',
 r"Nagell–Lutz says every torsion point other than \(\mathcal O\) is integral with \(y=0\) or \(y^2\mid D\); a point failing that test therefore cannot be torsion. On \(y^2=x^3-2\), with \(D=108\), the point \((3,5)\) fails at once since \(25\nmid108\), so it has infinite order.",
 r"ナゲル・ルッツの定理によれば、\(\mathcal O\) 以外のねじれ点はどれも整数点で \(y=0\) または \(y^2\mid D\) を満たすので、この判定に落ちる点はねじれ点ではありません。\(D=108\) の \(y^2=x^3-2\) では、\(25\nmid108\) なので点 \((3,5)\) はすぐに落ち、位数は無限です。",
 [p('cv','Curve','曲線',0,7,1,0),p('pt','Candidate point','候補の点',1,6,1,4)]),
L('ec-ecdh','6. Elliptic-curve Diffie–Hellman, checked by Hasse','6. 楕円曲線ディフィー・ヘルマンとハッセの限界による確認',
 r"""Diffie–Hellman key exchange works in any group in which repeated addition is easy and undoing it is hard. Alice and Bob agree in public on a curve over \(\mathbb F_p\) and a point \(G\) of large order \(n\). Alice picks a secret \(a\) and publishes \(A=aG\); Bob picks a secret \(b\) and publishes \(B=bG\).

Try: Follow the two public walks in the left figure and see where the shared point lands.

Alice computes \(aB\) and Bob computes \(bA\), and both get \(abG\), because multiplying a point by integers commutes in an abelian group. An eavesdropper sees \(G\), \(A\) and \(B\) and must in effect solve the elliptic-curve discrete logarithm problem: find \(a\) from \(aG\).

The honest parties need only about \(2\log_2 a\) doublings and additions (double and add, as in fast exponentiation), while the best known general attack, Pollard's rho, needs about \(\sqrt n\) steps, so a curve with \(n\approx2^{256}\) gives about 128-bit security, comparable to a 3072-bit prime-field key.

Hasse's bound \(|p+1-\#E|\le2\sqrt p\) supplies a cheap check on the parameters. The order \(n\) of \(G\) divides \(\#E\), and when \(n>4\sqrt p\) exactly one multiple of \(n\) fits in the Hasse interval, which pins down \(\#E\) without counting a single point. The left figure shows the two public walks and the shared point; the right figure shows the Hasse interval with the multiples of \(n\).""",
 r"""ディフィー・ヘルマン鍵共有は、繰り返しの足し算は簡単でも、それを元に戻すのが難しい群ならどこでも使えます。アリスとボブは公開の場で \(\mathbb F_p\) 上の曲線と、大きな位数 \(n\) の点 \(G\) を決めます。アリスは秘密の \(a\) を選んで \(A=aG\) を公開し、ボブは秘密の \(b\) を選んで \(B=bG\) を公開します。

試す：左の図で2つの公開された歩みをたどり、共有される点がどこに来るかを見てください。

アリスは \(aB\)、ボブは \(bA\) を計算し、アーベル群では点の整数倍が可換なので、どちらも \(abG\) を得ます。盗聴者に見えるのは \(G\)、\(A\)、\(B\) だけで、実質的に楕円曲線離散対数問題、つまり \(aG\) から \(a\) を求める問題を解かなければなりません。

正規の当事者に必要なのは高速べき乗と同じ「2倍と加算」による約 \(2\log_2 a\) 回の演算だけですが、知られている最良の一般的な攻撃であるポラードのロー法は約 \(\sqrt n\) ステップかかります。そのため \(n\approx2^{256}\) の曲線は約128ビットの安全性をもち、3072ビットの素体の鍵に匹敵します。

ハッセの限界 \(|p+1-\#E|\le2\sqrt p\) は、パラメータの手軽な確認になります。\(G\) の位数 \(n\) は \(\#E\) を割り切り、\(n>4\sqrt p\) ならハッセの区間に入る \(n\) の倍数はちょうど1つなので、点を1つも数えずに \(\#E\) が決まります。左の図は2つの公開された歩みと共有される点を、右の図はハッセの区間と \(n\) の倍数を示します。""",
 [('Public keys','公開鍵',r"\begin{aligned}A&=aG\\B&=bG\end{aligned}"),
  ('Shared secret','共有の秘密',r"aB=bA=abG"),
  ('Order of the point','点の位数',r"n\mid\#E"),
  ('Hasse interval','ハッセの区間',r"p+1-2\sqrt p\le\#E\le p+1+2\sqrt p")],
 r"Take \(y^2=x^3+2x+3\) over \(\mathbb F_{97}\) and \(G=(0,10)\), which lies on the curve because \(10^2=100\equiv3\). Its order is \(n=50\). The Hasse interval is \(98\pm2\sqrt{97}\approx[78.3,\,117.7]\), and the only multiple of \(50\) in it is \(100\), so \(\#E=100\). With secrets \(a=6\) and \(b=11\), Alice publishes \(A=6G=(95,66)\) and Bob \(B=11G=(17,87)\); then \(6B=11A=66G=16G=(92,81)\) is the shared point. The first doubling, \(2G\), uses \(\lambda=2\cdot20^{-1}\equiv2\cdot34=68\), giving \(2G=(65,32)\).",
 r"\(\mathbb F_{97}\) 上の \(y^2=x^3+2x+3\) と \(G=(0,10)\) をとります。\(10^2=100\equiv3\) なので \(G\) は曲線上にあり、位数は \(n=50\) です。ハッセの区間は \(98\pm2\sqrt{97}\approx[78.3,\,117.7]\) で、その中にある \(50\) の倍数は \(100\) だけなので \(\#E=100\) です。秘密を \(a=6\)、\(b=11\) とすると、アリスは \(A=6G=(95,66)\)、ボブは \(B=11G=(17,87)\) を公開し、共有される点は \(6B=11A=66G=16G=(92,81)\) です。最初の2倍 \(2G\) では \(\lambda=2\cdot20^{-1}\equiv2\cdot34=68\) となり、\(2G=(65,32)\) です。",
 r"With a prime as small as these, anyone can walk the multiples of \(G\) and read off \(a\) at once. Real systems use standardized curves over primes near \(2^{256}\) whose group order is a large prime times a small cofactor, and they hash the shared point into a key rather than using it directly.",
 r"この程度の小さな素数では、誰でも \(G\) の倍数をたどってすぐに \(a\) を読み取れます。実際の方式では \(2^{256}\) 程度の素数上の標準化された曲線を使い、群の位数は大きな素数と小さな余因子の積です。また共有した点をそのまま使わず、ハッシュして鍵にします。",
 r'Why do Alice and Bob end with the same point?',r'アリスとボブが同じ点にたどり着くのはなぜですか？',
 r"\(aB=a(bG)\) is \(G\) added to itself \(ab\) times, and so is \(bA=b(aG)\); associativity and commutativity of the group law make both equal to \(abG\).",
 r"\(aB=a(bG)\) は \(G\) を \(ab\) 回足したもので、\(bA=b(aG)\) も同じです。群の演算の結合法則と可換性により、どちらも \(abG\) に等しくなります。",
 [c('pk',r'Prime \(p\)',r'素数 \(p\)',0,7,1,3,[['47','47'],['61','61'],['83','83'],['97','97'],['101','101'],['151','151'],['199','199'],['263','263']]),p('a',r"Alice's secret \(a\)",r'アリスの秘密 \(a\)',2,60,1,6),p('b',r"Bob's secret \(b\)",r'ボブの秘密 \(b\)',2,60,1,11)])])
