# Addition by hand: Projective geometry (exec'd by build.py after batch-six.py). Lab 1 and lab 3 are 3D, lab 2 is a flat figure with a graph.
add_expansion('projective-geometry','Projective geometry: where parallel lines meet','射影幾何：平行線が交わる場所','Draw a road to the horizon and the parallel edges meet. Projective geometry takes that seriously: add one point at infinity to every direction and the plane becomes a space in which any two lines cross, exactly once. Points are lines through the origin of three-space, lines are planes through it, and projecting from one plane onto another is just a change of the chart. What survives every projection is not length or angle but a single ratio of ratios, the cross-ratio, and under projection the ellipse, the parabola and the hyperbola turn out to be one curve seen from different angles.','道が地平線へ伸びるとき、平行な縁は一点で出会います。射影幾何はこれを真面目に受け取ります。各方向に無限遠点を一つずつ加えると、平面は、どの二直線もちょうど一点で交わる空間になります。点は三次元空間の原点を通る直線、直線は原点を通る平面であり、ある平面から別の平面への投影はチャートの取り替えにすぎません。どの投影でも保たれるのは長さや角ではなく、比の比である複比ただ一つで、投影のもとでは楕円、放物線、双曲線は同じ一つの曲線を違う角度から見たものになります。','geometry','Vectors, the cross product and determinants, and the idea of a line through the origin as a one-dimensional subspace','ベクトル、外積と行列式、原点を通る直線を一次元部分空間とみる見方','Essential Concepts of Projective Geometry (Purdue MA 561 notes, 2007 revision, University of California, Riverside)','https://math.ucr.edu/~res/progeom/pg-all.pdf',[
L('projective-plane','1. Points are lines through the origin','1. 点は原点を通る直線',
 r"""Put the plane z = 1 above an origin O. A line through O pierces the plane in one point, so points of the plane and lines through O correspond. A line through O that lies flat (z = 0) pierces the plane nowhere: these are the points at infinity, one for each direction.

Try: Drag A, B and C, or tilt the second line towards parallel, and watch the common line through O swing down to the horizon.

A line of the plane z = 1 spans, together with O, a plane through O, so lines of the projective plane are planes through O. Two such planes always meet in a line through O, which is why two lines always meet. The violet traveler walks along the first line: it leaves the chart in one direction and comes back from the other, because a line is a closed loop through its single point at infinity.""",
 r"""原点 O の上に平面 z = 1 を置きます。O を通る直線はこの平面を一点で貫くので、平面の点と O を通る直線が対応します。水平に寝た（z = 0 の）直線は平面をどこも貫きません。これが無限遠点で、方向ごとに一つあります。

試す：A、B、C をドラッグするか、第二の直線を平行に近づけて、O を通る共通の直線が地平線へ倒れていくのを見てください。

平面 z = 1 の直線は、O とあわせて O を通る平面を張るので、射影平面の直線は O を通る平面です。そのような二つの平面は必ず O を通る直線で交わります。二直線が必ず交わるのはこのためです。紫の旅人は第一の直線に沿って歩きます。チャートを一方に出ると反対側から戻ってきます。直線は、ただ一つの無限遠点を通る閉じた輪だからです。""",
 [('Line','直線',r"\ell:\ aX+bY+cZ=0"),
  ('Intersection of two lines','二直線の交点',r"P=\ell_1\times\ell_2\ \text{(cross product)}"),
  ('Chart','チャート',r"[X:Y:Z]\mapsto\Big(\frac XZ,\frac YZ\Big)\ \ (Z\neq0)"),
  ('Points at infinity','無限遠点',r"Z=0\ \Longleftrightarrow\ \text{point at infinity}")],
 r'Take \(\ell_1: y=x\) and \(\ell_2: y=x+2\), parallel. As homogeneous lines, \(\ell_1=(1,-1,0)\) and \(\ell_2=(1,-1,2)\) (the coefficients of \(aX+bY+cZ=0\)). Their cross product is \((-2,-2,0)\propto[1:1:0]\): the point at infinity in the direction \((1,1)\). Change \(\ell_2\) to \(y=2x+2\), that is \((2,-1,2)\), and the cross product becomes \((-2,-2,1)\), which has \(Z\neq0\): the point \((-2,-2)\) of the chart, as solving \(x=2x+2\) confirms.',
 r'\(\ell_1: y=x\) と \(\ell_2: y=x+2\) は平行です。斉次座標の直線として \(\ell_1=(1,-1,0)\)、\(\ell_2=(1,-1,2)\)（\(aX+bY+cZ=0\) の係数）です。外積は \((-2,-2,0)\propto[1:1:0]\) で、方向 \((1,1)\) の無限遠点です。\(\ell_2\) を \(y=2x+2\)、すなわち \((2,-1,2)\) に変えると、外積は \((-2,-2,1)\) で \(Z\neq0\) となり、交点はチャートの点 \((-2,-2)\) です。\(x=2x+2\) を解いても同じです。',
 r'The 3D picture shows both halves of each line through O, because [X : Y : Z] and [−X : −Y : −Z] are the same point; the readout always flips the sign so that Z is not negative. The plane z = 1 is only a chart: it misses the horizon, and a different chart (say y = 1) would put some of the former points at infinity in view and send others away.',
 r'3D 表示では O を通る直線の両側を描いています。[X : Y : Z] と [−X : −Y : −Z] は同じ点だからです。読み出しでは Z が負にならないように符号をそろえています。平面 z = 1 はチャートにすぎず、地平線は含みません。別のチャート（たとえば y = 1）をとれば、いま無限遠にある点の一部が見えるようになり、別の点が遠ざかります。',
 'Why do two parallel lines meet at one point, and not at two, one at each end?','なぜ平行な二直線は、両端の二点ではなく一点で交わるのですか？',
 r'Because the point at infinity is a line through O, and a line through O has two directions that are the same object. Going to infinity to the right and going to infinity to the left arrive at the same point, so a projective line is a circle, not a segment with two ends.',
 r'無限遠点は O を通る直線であり、O を通る直線の二つの向きは同じ対象だからです。右へ無限遠に行くのと左へ無限遠に行くのは同じ点に着くので、射影直線は両端のある線分ではなく円です。',
 [p('rel','Angle between ℓ₁ and ℓ₂ (°)','ℓ₁ と ℓ₂ のなす角（°）',-85,85,1,35)]),
L('cross-ratio','2. The cross-ratio survives projection','2. 複比は投影を生き残る',
 r"""Light from a point O throws four points A, B, C, D of a line onto a screen. The spacing is distorted, the ratio of two lengths changes, even the order of the gaps can change as the screen tilts. One number survives: the cross-ratio (A,B;C,D) = AC·BD / (BC·AD), the ratio of two ratios.

Try: Set D to the harmonic position and (A,B;C,D) = −1 stays −1 on every screen.

It can be read off the four rays at O alone, from the sines of the angles between them, which is why it cannot depend on the screen.

The graph on the right is the projection itself as a function from position on ℓ₁ to position on ℓ₂: a hyperbola, with a pole where the ray is parallel to the screen and an asymptote at the image of infinity. Tilt the screen through that parallel position and one image goes to infinity and comes back on the other side, while the cross-ratio does not flinch.""",
 r"""点 O から出た光が、直線上の四点 A、B、C、D をスクリーンに投影します。間隔はゆがみ、二つの長さの比は変わり、スクリーンを傾けると隙間の大小の順序さえ変わります。それでも一つの数は生き残ります。複比 (A,B;C,D) = AC·BD / (BC·AD)、比の比です。

試す：D を調和位置に置くと、(A,B;C,D) = −1 はどのスクリーンでも −1 のままです。

これは O での四本の光線がなす角の正弦だけからも読み取れるので、スクリーンによらないのです。

右のグラフは投影そのもの、つまり ℓ₁ 上の位置から ℓ₂ 上の位置への関数です。光線がスクリーンと平行になる点に極があり、無限遠の像に漸近線をもつ双曲線です。スクリーンをその平行な位置をまたいで傾けると、像の一つが無限遠へ飛んで反対側から戻ってきますが、複比は微動だにしません。""",
 [('Cross-ratio','複比',r"\begin{aligned}(A,B;C,D)&=\frac{AC\cdot BD}{BC\cdot AD}\\&=\frac{\sin\angle AOC\,\sin\angle BOD}{\sin\angle BOC\,\sin\angle AOD}\end{aligned}"),
  ('Projection','投影',r"t\mapsto t'=\frac{\alpha t+\beta}{\gamma t+\delta}"),
  ('Harmonic position','調和位置',r"(A,B;C,D)=-1\ \text{harmonic}")],
 r'Take A, B, C, D at positions 0, 1, 3, 6 on a line. Then \(AC=3\), \(BD=5\), \(BC=2\), \(AD=6\), so \((A,B;C,D)=15/12=5/4\). For a harmonic fourth point to A=0, B=1, C=3 solve \(\frac{3\,(d-1)}{2\,d}=-1\): \(d=3/5\). Then \(AC=3\), \(BD=-\tfrac25\), \(BC=2\), \(AD=\tfrac35\), and \(3\cdot(-\tfrac25)/(2\cdot\tfrac35)=-1\). Every screen reads \(-1\) again.',
 r'直線上の A、B、C、D を位置 0、1、3、6 にとります。\(AC=3\)、\(BD=5\)、\(BC=2\)、\(AD=6\) なので \((A,B;C,D)=15/12=5/4\) です。A=0、B=1、C=3 に対する調和な第四点は \(\frac{3\,(d-1)}{2\,d}=-1\) を解いて \(d=3/5\) です。このとき \(AC=3\)、\(BD=-\tfrac25\)、\(BC=2\)、\(AD=\tfrac35\) で、\(3\cdot(-\tfrac25)/(2\cdot\tfrac35)=-1\) となり、どのスクリーンでも再び \(-1\) と読めます。',
 r'Lengths are signed, measured along the line, so the cross-ratio can be negative: it is negative exactly when the pairs A,B and C,D separate each other. When one image is at infinity the lengths involving it cancel in the ratio and the cross-ratio is computed from the other three; the readout then reports the value from the rays instead. Permuting the four points changes the value among six numbers, λ, 1/λ, 1−λ, 1/(1−λ), (λ−1)/λ, λ/(λ−1), and no other.',
 r'長さは直線に沿った符号つきの量なので、複比は負になりえます。A,B と C,D が互いを隔てるときちょうど負になります。像の一つが無限遠にあるときは、それに関わる長さが比の中で打ち消し合い、複比は残りの三点から決まります。このとき読み出しには光線から求めた値が出ます。四点を入れ替えると値は λ、1/λ、1−λ、1/(1−λ)、(λ−1)/λ、λ/(λ−1) の六通りのどれかになり、それ以外にはなりません。',
 'Why is the cross-ratio of four points on a line the same as that of four rays through O?','なぜ直線上の四点の複比は、O を通る四本の光線の複比と同じになるのですか？',
 r'Because the length of the gap between two points on a line is, up to a factor that depends only on the line, the determinant of their two rays from O. Writing each gap that way, the factors for the line cancel between numerator and denominator, leaving the sines of the angles at O.',
 r'直線上の二点の間隔は、直線だけで決まる因子を除けば、O からの二本の光線の行列式に等しいからです。各間隔をこう書くと、直線に由来する因子は分子と分母で打ち消し合い、O での角の正弦だけが残ります。',
 [p('tilt','Tilt of the screen ℓ₂ (°)','スクリーン ℓ₂ の傾き（°）',-75,75,1,28),c('mode','Position of D','D の位置',0,1,1,0,[['Free','自由'],['Harmonic (−1)','調和 (−1)']])]),
L('conic-pascal','3. Conics: one curve, and Pascal’s hexagon','3. 円錐曲線：一つの曲線とパスカルの六角形',
 r"""Light from the apex through a circle makes a cone, and every plane section is the circle seen through a tilted screen. Horizontal: a circle. Tilt it and the circle stretches into an ellipse, until the plane is parallel to a generator of the cone and one point of the curve escapes to infinity: a parabola.

Try: Tilt the plane and watch the section change from a circle to a hyperbola, then drag the six points.

Tilt further and the plane cuts both nappes, two points escape, and the curve is a hyperbola. They are one curve in the projective plane, differing only in how many points land at infinity (0, 1 or 2).

Because projection sends lines to lines, any theorem about the circle that is about points, lines and incidence carries over to every conic. Pascal’s theorem is the classic: six points on a conic, join them in any order to make a hexagon, and the three pairs of opposite sides cross in three points on one line. The six teal points slide on the circle; the same six are drawn on the section on the right, where you can also drag them.""",
 r"""頂点から円を通る光が円錐を作り、平面による切り口はどれも、傾いたスクリーンを通して見た円です。水平なら円です。傾けると円は引き伸ばされて楕円になり、平面が円錐の母線の一本と平行になると、曲線の一点が無限遠へ逃げて放物線になります。

試す：平面を傾けて切り口が円から双曲線へ変わる様子を見て、それから六つの点をドラッグしてください。

さらに傾けると平面は円錐面の両側を切り、二点が逃げて双曲線になります。これらは射影平面では一つの曲線で、違いは無限遠に落ちる点の数（0、1、2）だけです。

投影は直線を直線に移すので、点・直線・接続だけに関する円の定理は、すべての円錐曲線に移ります。パスカルの定理はその代表です。円錐曲線上の六点を好きな順につないで六角形を作ると、向かい合う三組の辺は、一直線上の三点で交わります。六つの青緑の点は円の上を動き、同じ六点が右の切り口の上にも描かれ、そこでもドラッグできます。""",
 [('Eccentricity','離心率',r"\begin{aligned}e&=\frac{\cos\varphi}{\cos\alpha}=\sqrt2\,\sin\tau\\&\quad(\alpha=45^\circ,\ \varphi=90^\circ-\tau)\end{aligned}"),
  ('Equation of the section','切り口の方程式',r"\cos2\tau\,u^2+v^2+2\sin2\tau\,u-\cos2\tau=0"),
  ("Pascal's theorem",'パスカルの定理',r"\begin{aligned}&Q_k=s_k\cap s_{k+3}\\&\quad\Rightarrow\ \det(Q_1,Q_2,Q_3)=0\end{aligned}")],
 r'Tilt the plane by \(\tau=30^\circ\). Then \(e=\sqrt2\sin30^\circ=0.707\), the section is the ellipse \(\tfrac12u^2+v^2+\sqrt3\,u-\tfrac12=0\), with semi-axes \(a=1/\cos60^\circ=2\) and \(b=\sqrt2\) about the center \(u=-\tan60^\circ=-1.732\), and indeed \(1-b^2/a^2=0.5=e^2\). At \(\tau=45^\circ\) the \(u^2\) term vanishes, leaving the parabola \(v^2+2u=0\). At \(\tau=60^\circ\), \(e=1.225\) and the hyperbola has two points at infinity.',
 r'平面を \(\tau=30^\circ\) 傾けます。\(e=\sqrt2\sin30^\circ=0.707\) で、切り口は楕円 \(\tfrac12u^2+v^2+\sqrt3\,u-\tfrac12=0\) です。半軸は \(a=1/\cos60^\circ=2\)、\(b=\sqrt2\)、中心は \(u=-\tan60^\circ=-1.732\) で、確かに \(1-b^2/a^2=0.5=e^2\) です。\(\tau=45^\circ\) では \(u^2\) の項が消えて放物線 \(v^2+2u=0\) になります。\(\tau=60^\circ\) では \(e=1.225\) で、双曲線は無限遠点を二つもちます。',
 r'The cone has half-angle 45° and the plane is always at distance 1 from the apex, which fixes the semi-latus rectum at 1 whatever the tilt, so an ellipse close to the parabolic case is very long and the right-hand view shows only part of it. The cone and the plane are drawn out to a finite size, but they extend without limit. When two opposite sides of the hexagon are parallel, their crossing is a point at infinity and is not drawn, but the Pascal line still passes through it.',
 r'円錐の半頂角は 45° で、平面は頂点からつねに距離 1 にあります。そのため半直弦は傾きによらず 1 で、放物線に近い楕円はたいへん細長くなります。右の図は、枠より長いときは頂点に近い部分だけを示します。円錐と平面は有限の大きさに描いていますが、実際には限りなく広がっています。六角形に平行な向かい合う辺の組があるとき、その交点は無限遠点で描かれませんが、パスカル線はその点を通っています。',
 'Pascal’s theorem is stated for a circle in school geometry. Why is it true for a hyperbola?','学校の幾何ではパスカルの定理は円について述べられます。なぜ双曲線でも成り立つのですか？',
 r'Because a hyperbola is a projection of a circle, and projection sends points to points, lines to lines and intersections to intersections. The three crossings of opposite sides on the circle lie on a line; their images are the three crossings on the hyperbola and lie on the image of that line.',
 r'双曲線は円の投影であり、投影は点を点に、直線を直線に、交点を交点に移すからです。円の上で向かい合う辺の三つの交点は一直線上にあり、その像は双曲線の上の三つの交点で、その直線の像の上にあります。',
 [p('tilt','Tilt of the cutting plane τ (°)','切断面の傾き τ（°）',0,70,1,28),c('order','Order of the hexagon','六角形の順序',0,2,1,1,[['1-2-3-4-5-6','1-2-3-4-5-6'],['1-3-5-2-4-6','1-3-5-2-4-6'],['1-4-2-5-3-6','1-4-2-5-3-6']])])])
