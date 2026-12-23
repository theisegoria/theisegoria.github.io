# Six topics added 2026-09-22: Lie groups, Hamiltonian mechanics, stochastic processes,
# solid-state physics, control theory, logic and computability.
# Imported by build.py (exec'd in its namespace so add_expansion, L and p are available).

def c(key,en,ja,lo,hi,step,value,options):return [key,en,ja,lo,hi,step,value,options]

add_expansion('lie-groups','Lie groups and Lie algebras: continuous symmetry','リー群とリー代数：連続的な対称性',r"""A Lie group is a group that is also a smooth manifold, so its elements can be varied continuously: the rotations of space form \(SO(3)\), the unit quaternions form \(SU(2)\), and the matrices of determinant one form \(SL(n)\). Near the identity such a group is almost flat, and its tangent space there, the Lie algebra, describes it to first order. The exponential map carries the algebra back into the group: a skew-symmetric matrix \(K\) exponentiates to a rotation, and \(t\mapsto e^{tX}\) is a one-parameter subgroup.

The algebra is more than a vector space. Its bracket \([X,Y]=XY-YX\) records how far the group is from commuting, and the Baker–Campbell–Hausdorff formula rebuilds the product \(e^Xe^Y\) from brackets alone.

Groups with the same algebra can still differ globally: \(SU(2)\) is a 3-sphere that covers \(SO(3)\) twice, and \(SO(3)\) is a ball with opposite boundary points glued, whose loops fall into two classes. Representations turn a group or algebra into matrices; those of \(\mathfrak{sl}_2\) are classified by one whole number, and the adjoint representation lets the algebra act on itself.

The experiments sum the exponential series of a rotation, untwist a ribbon after two turns, measure the bracket with a loop of small rotations, draw loops in the ball of rotations, test the BCH series, and climb the weight ladders of \(\mathfrak{sl}_2\).""",r"""リー群とは、なめらかな多様体でもある群のことで、元を連続的に動かせます。空間の回転は \(SO(3)\)、単位四元数は \(SU(2)\)、行列式 1 の行列は \(SL(n)\) をなします。単位元の近くではこうした群はほとんど平らで、そこでの接空間であるリー代数が群を一次の近似で表します。指数写像は代数を群へ戻します。反対称行列 \(K\) の指数関数は回転になり、\(t\mapsto e^{tX}\) は1パラメータ部分群です。

代数は単なるベクトル空間ではありません。括弧積 \([X,Y]=XY-YX\) は群がどれだけ非可換かを記録し、ベイカー・キャンベル・ハウスドルフの公式は積 \(e^Xe^Y\) を括弧積だけから組み立て直します。

同じ代数をもつ群でも大域的には違うことがあります。\(SU(2)\) は \(SO(3)\) を二重に覆う3次元球面で、\(SO(3)\) は境界の対蹠点を貼り合わせた球体であり、そのループは2つの類に分かれます。表現は群や代数を行列に変えます。\(\mathfrak{sl}_2\) の表現は1つの0以上の整数で分類され、随伴表現では代数が自分自身に作用します。

実験では、回転の指数級数を足し上げ、2回転したリボンをほどき、小さな回転のループで括弧積を測り、回転の球の中にループを描き、BCH 級数を確かめ、\(\mathfrak{sl}_2\) のウェイトのはしごを上り下りします。""",'geometry','Linear algebra and group theory','線形代数と群論','MIT OpenCourseWare · Introduction to Lie Groups','https://ocw.mit.edu/courses/18-755-introduction-to-lie-groups-fall-2004/',[
L('exp-map','1. The exponential map','1. 指数写像',
 r"""A rotation of space by an angle \(\theta\) about a unit axis \(\mathbf n\) is the exponential of an infinitesimal rotation. The infinitesimal rotation is the skew-symmetric matrix \(K\) with \(K\mathbf v=\mathbf n\times\mathbf v\): it moves every point at right angles to the axis and to its own position vector, which is exactly the velocity field of a rigid turn.

Try: Drag the gold point around its circle to change \(\theta\), and drag anywhere else to turn the view.

Following this velocity for a time \(\theta\) solves \(\dot{\mathbf v}=K\mathbf v\), and the solution is \(\mathbf v(\theta)=e^{\theta K}\mathbf v(0)\). The matrix exponential is defined by the same power series as for numbers. Because \(K^3=-K\), the odd powers collect into \(\sin\theta\,K\) and the even ones into \((1-\cos\theta)K^2\), which is Rodrigues' formula.

In the figure the gold point travels the true circle, while the orange point is the partial sum \(S_N\mathbf v\) of the first \(N\) terms. With few terms the partial sum is not a rotation at all: it changes lengths, so the orange point leaves the sphere. Adding terms pulls it back, and the plot on the right shows the error falling faster than any geometric rate once \(N\) passes about \(\theta\), as the factorials take over.""",
 r"""空間の単位軸 \(\mathbf n\) のまわりの角 \(\theta\) の回転は、無限小回転の指数関数です。無限小回転は \(K\mathbf v=\mathbf n\times\mathbf v\) となる反対称行列 \(K\) で、どの点も軸と自分の位置ベクトルの両方に直角に動かします。これはちょうど剛体回転の速度場です。

試す：金色の点を円に沿ってドラッグすると \(\theta\) が変わり、それ以外の場所をドラッグすると視点が回ります。

この速度に時間 \(\theta\) だけ従うことは \(\dot{\mathbf v}=K\mathbf v\) を解くことで、解は \(\mathbf v(\theta)=e^{\theta K}\mathbf v(0)\) です。行列の指数関数は数の場合と同じべき級数で定義されます。\(K^3=-K\) なので奇数乗は \(\sin\theta\,K\) に、偶数乗は \((1-\cos\theta)K^2\) にまとまり、これがロドリゲスの公式です。

図では金色の点が本当の円をたどり、橙の点は最初の \(N\) 項の部分和 \(S_N\mathbf v\) です。項が少ないと部分和はそもそも回転ではありません。長さを変えるので、橙の点は球面から離れます。項を足すと点は引き戻され、右のグラフでは \(N\) がおよそ \(\theta\) を超えると、階乗が効いてどんな等比的な速さよりも速く誤差が減ります。""",
 [r"\begin{aligned}R(\theta)&=e^{\theta K}=\sum_{n=0}^{\infty}\frac{(\theta K)^n}{n!}\\&=I+\sin\theta\,K+(1-\cos\theta)\,K^2\end{aligned}"],
 r"Take \(\mathbf n=\mathbf e_z\) and \(\theta=\pi/2\). Then \(K\mathbf e_x=\mathbf e_y\) and \(K^2\mathbf e_x=-\mathbf e_x\), so Rodrigues gives \(R\mathbf e_x=\mathbf e_x+\mathbf e_y-\mathbf e_x=\mathbf e_y\), a quarter turn. The three-term sum \(I+\theta K+\tfrac12\theta^2K^2\) instead sends \(\mathbf e_x\) to \((1-\pi^2/8,\ \pi/2,\ 0)\approx(-0.23,\ 1.57,\ 0)\), a vector of length about \(1.59\). The trace of \(R\) is \(1+2\cos\theta\), here \(1\).",
 r"\(\mathbf n=\mathbf e_z\)、\(\theta=\pi/2\) とします。\(K\mathbf e_x=\mathbf e_y\)、\(K^2\mathbf e_x=-\mathbf e_x\) なので、ロドリゲスの公式から \(R\mathbf e_x=\mathbf e_x+\mathbf e_y-\mathbf e_x=\mathbf e_y\) となり、四分の一回転です。一方、3項の和 \(I+\theta K+\tfrac12\theta^2K^2\) は \(\mathbf e_x\) を \((1-\pi^2/8,\ \pi/2,\ 0)\approx(-0.23,\ 1.57,\ 0)\) に送り、その長さはおよそ \(1.59\) です。\(R\) のトレースは \(1+2\cos\theta\) で、ここでは \(1\) です。",
 r'A truncated series is not a rotation: it stretches lengths, so \(S_N^{\mathsf T}S_N\neq I\). Only the full sum lies in the group.',
 r'打ち切った級数は回転ではありません。長さを伸縮させるので \(S_N^{\mathsf T}S_N\neq I\) です。群に属するのは級数の和全体だけです。',
 r'Why does a skew-symmetric \(K\) give an orthogonal exponential?',r'なぜ反対称な \(K\) の指数関数は直交行列になるのですか？',
 r'Because \((e^{\theta K})^{\mathsf T}=e^{\theta K^{\mathsf T}}=e^{-\theta K}\), which is the inverse of \(e^{\theta K}\).',
 r'\((e^{\theta K})^{\mathsf T}=e^{\theta K^{\mathsf T}}=e^{-\theta K}\) が \(e^{\theta K}\) の逆行列だからです。',
 [p('theta',r'Rotation angle \(\theta\) (degrees)',r'回転角 \(\theta\)（度）',0,360,1,150),p('terms',r'Series terms \(N\)',r'級数の項数 \(N\)',1,16,1,5),p('tilt',r'Axis tilt from \(z\) (degrees)',r'\(z\) 軸からの軸の傾き（度）',0,90,1,35)]),
L('double-cover','2. The double cover: 720° to come home','2. 二重被覆：戻るのに 720°',
 r"""Every unit quaternion \(q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n\) rotates space by \(\mathbf v\mapsto q\mathbf v\bar q\), a turn by \(\theta\) about \(\mathbf n\). The half angle is the whole story.

Try: At \(720^\circ\), drag Untwist or press Play and watch the twisted ribbon come back flat.

As \(\theta\) runs from \(0\) to \(360^\circ\) the rotation returns to the identity, but \(q\) has gone only half way round its circle, from \(1\) to \(-1\), and a second full turn is needed to bring it back to \(1\). So the unit quaternions, which form the group \(SU(2)\) and fill out a 3-sphere, cover the rotation group \(SO(3)\) twice: \(q\) and \(-q\) give the same rotation.

The ribbon makes this visible. One end is clamped to a stand and the other to a block, so the ribbon records the whole path of rotations, not only where it ends. Now forbid the block to turn, but let it slide wherever you like. After one turn the ribbon carries a twist that no such motion can remove. After two turns one can.

At \(720^\circ\), drag Untwist or press Play: the block is carried once around behind the stand, always facing the same way, and the ribbon comes back flat. The figure on the right follows the rotation angle \(\theta\) of \(SO(3)\) and the quaternion angle \(\theta/2\) of \(SU(2)\) together, so you can see the inner one stop half way.""",
 r"""単位四元数 \(q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n\) はどれも \(\mathbf v\mapsto q\mathbf v\bar q\) によって空間を回転させ、これは \(\mathbf n\) のまわりの角 \(\theta\) の回転です。すべては半角にあります。

試す：\(720^\circ\) で「ほどく」をドラッグするか再生を押し、ねじれたリボンが平らに戻る様子を見てください。

\(\theta\) が \(0\) から \(360^\circ\) まで動くと回転は恒等変換に戻りますが、\(q\) は円を半周して \(1\) から \(-1\) に来ただけで、\(1\) に戻るにはもう一回転が必要です。つまり、群 \(SU(2)\) をなし3次元球面を埋める単位四元数は、回転群 \(SO(3)\) を二重に覆います。\(q\) と \(-q\) は同じ回転を与えます。

リボンはこれを目に見えるようにします。一端をスタンドに、もう一端をブロックに留めているので、リボンは終点だけでなく回転の経路全体を記録します。ここで、ブロックは自由に平行移動できるものの、向きは変えられないとします。1回転の後では、そのような動かし方でねじれを取ることはできません。2回転の後なら取れます。

\(720^\circ\) で「ほどく」をドラッグするか再生を押すと、ブロックが同じ向きのままスタンドの後ろを一周し、リボンは平らになって戻ってきます。右の図は \(SO(3)\) の回転角 \(\theta\) と \(SU(2)\) の四元数の角 \(\theta/2\) を並べて追うので、内側が半分で止まる様子が見えます。""",
 [('Unit quaternion','単位四元数',r"\begin{aligned}q(\theta)={}&\cos\tfrac{\theta}{2}\\&{}+\sin\tfrac{\theta}{2}\,(n_x\mathbf i+n_y\mathbf j+n_z\mathbf k)\end{aligned}"),
  ('Rotation','回転',r"R_q(\mathbf v)=q\,\mathbf v\,\bar q")],
 r"A turn by \(360^\circ\) about \(\mathbf e_z\) has \(q=\cos180^\circ+\sin180^\circ\,\mathbf k=-1\), and \(q\mathbf v\bar q=(-1)\mathbf v(-1)=\mathbf v\). The quarter turn has \(q=\tfrac1{\sqrt2}(1+\mathbf k)\), and \(q\,\mathbf i\,\bar q=\tfrac12(1+\mathbf k)\,\mathbf i\,(1-\mathbf k)=\tfrac12(\mathbf i+\mathbf j)(1-\mathbf k)=\mathbf j\), so \(\mathbf e_x\mapsto\mathbf e_y\).",
 r"\(\mathbf e_z\) のまわりの \(360^\circ\) の回転は \(q=\cos180^\circ+\sin180^\circ\,\mathbf k=-1\) で、\(q\mathbf v\bar q=(-1)\mathbf v(-1)=\mathbf v\) です。四分の一回転は \(q=\tfrac1{\sqrt2}(1+\mathbf k)\) で、\(q\,\mathbf i\,\bar q=\tfrac12(1+\mathbf k)\,\mathbf i\,(1-\mathbf k)=\tfrac12(\mathbf i+\mathbf j)(1-\mathbf k)=\mathbf j\) なので \(\mathbf e_x\mapsto\mathbf e_y\) です。",
 r'The ribbon picture is a faithful statement about loops in \(SO(3)\), whose fundamental group is \(\mathbb Z/2\); it is not a claim that physical ribbons carry spin.',
 r'リボンの図は、基本群が \(\mathbb Z/2\) である \(SO(3)\) のループについての正確な主張です。現実のリボンがスピンを持つという主張ではありません。',
 r'Which loop in \(SO(3)\) can be shrunk to a point?',r'\(SO(3)\) のどのループが一点に縮められますか？',
 r'The \(720^\circ\) loop. The \(360^\circ\) loop cannot, because its lift to \(SU(2)\) ends at \(-1\) instead of closing.',
 r'\(720^\circ\) のループです。\(360^\circ\) のループは縮められません。\(SU(2)\) への持ち上げが閉じずに \(-1\) で終わるためです。',
 [p('angle','Rotation angle (degrees)','回転角（度）',0,720,1,360)]),
L('commutator','3. The bracket measures failure to commute','3. 括弧積は非可換性を測る',
 r"""Rotations about different axes do not commute, and the bracket of the Lie algebra measures by how much. Rotate by a small angle \(\varepsilon\) about the \(x\) axis, then about the \(y\) axis, then undo the first, then undo the second. If rotations commuted the four steps would cancel and every point would come home. They do not: a point traces a small loop that fails to close.

Try: Make \(\varepsilon\) smaller and watch the curve on the right level off at a constant as the gap in the loop shrinks.

To see why, expand each factor to second order, \(e^{\varepsilon X}=I+\varepsilon X+\tfrac12\varepsilon^2X^2+O(\varepsilon^3)\), and multiply the four out. Every first-order term cancels because each rotation is undone, the squares cancel as well, and the only survivor is \(\varepsilon^2(YX-XY)=\varepsilon^2[Y,X]\).

For the generators of \(\mathfrak{so}(3)\) the bracket is \([X,Y]=Z\), the generator of turns about the \(z\) axis, so the leftover is a turn by about \(\varepsilon^2\) about \(-z\), clockwise seen from above. In other words, the Lie algebra of rotations is \(\mathbb R^3\) with the cross product as its bracket.

On the right the gap is divided by \(\varepsilon^2\) and plotted against \(\varepsilon\): the curve levels off at a constant as \(\varepsilon\to0\), the signature of a second-order effect. The constant is \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\), the speed at which a turn about \(z\) moves the point. At large \(\varepsilon\) third-order terms tilt the leftover axis away from \(z\).""",
 r"""異なる軸のまわりの回転は可換ではなく、リー代数の括弧積はその度合いを測ります。\(x\) 軸のまわりに小さな角 \(\varepsilon\) だけ回し、次に \(y\) 軸のまわりに回し、それから最初の回転を戻し、次に2番目を戻します。回転が可換なら4つの手順は打ち消し合い、どの点も元に戻ります。実際には戻らず、点は閉じない小さなループを描きます。

試す：\(\varepsilon\) を小さくし、ループの隙間が縮むにつれて右の曲線が一定値に落ち着く様子を見てください。

理由を見るため、各因子を二次まで展開して \(e^{\varepsilon X}=I+\varepsilon X+\tfrac12\varepsilon^2X^2+O(\varepsilon^3)\) とし、4つを掛け合わせます。各回転が戻されるので一次の項はすべて消え、二乗の項も消えて、残るのは \(\varepsilon^2(YX-XY)=\varepsilon^2[Y,X]\) だけです。

\(\mathfrak{so}(3)\) の生成子では括弧積は \([X,Y]=Z\) で、\(Z\) は \(z\) 軸まわりの回転の生成子です。したがって残りは \(-z\) のまわりのおよそ \(\varepsilon^2\) の回転、つまり上から見て時計回りの回転です。言いかえると、回転のリー代数は外積を括弧積とする \(\mathbb R^3\) です。

右の図では隙間を \(\varepsilon^2\) で割った比を \(\varepsilon\) に対して描いています。\(\varepsilon\to0\) で曲線が一定値に落ち着くことが、二次の効果のしるしです。その値は \(\lvert\hat{\mathbf z}\times\mathbf v\rvert\) で、\(z\) 軸まわりの回転がその点を動かす速さです。\(\varepsilon\) が大きいと三次の項が残りの回転軸を \(z\) から傾けます。""",
 [('Four small rotations','4つの小さな回転',r"\begin{aligned}&e^{-\varepsilon Y}e^{-\varepsilon X}e^{\varepsilon Y}e^{\varepsilon X}\\&\quad{}=e^{\varepsilon^2[Y,X]+O(\varepsilon^3)}\end{aligned}"),
  ('Bracket','括弧積',r"[Y,X]=YX-XY=-Z")],
 r"With \(\varepsilon=0.1\) the leftover rotation turns by about \(0.01\) rad \(\approx0.57^\circ\) about \(-z\). Halving \(\varepsilon\) to \(0.05\) divides it by four, to about \(0.0025\) rad. The product is read right to left, so the first rotation is \(e^{\varepsilon X}\).",
 r"\(\varepsilon=0.1\) のとき、残りの回転は \(-z\) のまわりにおよそ \(0.01\) rad \(\approx0.57^\circ\) です。\(\varepsilon\) を半分の \(0.05\) にすると四分の一の約 \(0.0025\) rad になります。積は右から左へ読むので、最初の回転は \(e^{\varepsilon X}\) です。",
 r'The \(\varepsilon^2\) law is asymptotic. At large \(\varepsilon\) the third-order terms tilt the leftover axis away from \(z\), which the readout shows.',
 r'\(\varepsilon^2\) の法則は漸近的なものです。\(\varepsilon\) が大きいと三次の項が残りの回転軸を \(z\) から傾けます。読み取り欄で確認できます。',
 'Why is the gap second order rather than first?','隙間が一次ではなく二次なのはなぜですか？',
 r'All first-order terms cancel because each step is undone; the first survivor is the commutator term \(\varepsilon^2[Y,X]\).',
 r'各手順が打ち消されるので一次の項はすべて消え、最初に残るのが交換子の項 \(\varepsilon^2[Y,X]\) だからです。',
 [p('eps',r'Step size \(\varepsilon\) (radians)',r'刻み \(\varepsilon\)（ラジアン）',0.05,1.2,0.01,0.5)]),
L('lie-so3-ball','4. SO(3) as a ball, SU(2) as a sphere','4. 球体としての SO(3)、球面としての SU(2)',
 r"""Every rotation is a turn by some angle \(\theta\in[0,\pi]\) about some unit axis \(\mathbf n\), so it can be drawn as the point \(\theta\mathbf n\) of a solid ball of radius \(\pi\). The center is the identity.

Try: Press Play to travel the loop: the small frame at the gold point is the rotated body.

Points on the boundary sphere are turns by \(\pi\), and a turn by \(\pi\) about \(\mathbf n\) is the same rotation as a turn by \(\pi\) about \(-\mathbf n\), so opposite boundary points must be glued together. That gluing is the whole topology of \(SO(3)\). A path that reaches the sphere leaves the picture there and re-enters at the opposite point, as the orange pairs show.

The group \(SU(2)\) of unit quaternions is the 3-sphere \(w^2+x^2+y^2+z^2=1\), and it covers the ball twice, since \(q\) and \(-q\) are the same rotation. A loop of rotations lifts to a path in \(SU(2)\) that starts at \(1\). Each time the real part \(w=\cos(\theta/2)\) of the lift passes through zero, the rotation is a turn by \(\pi\) and the ball path crosses the sphere, so after \(m\) crossings the lift ends at \((-1)^m\).

One full turn crosses once and ends at \(-1\); deform it with the slider as much as you like and the crossings change only in pairs. Two full turns cross twice, the two crossings can annihilate, and the loop shrinks to the identity.""",
 r"""どの回転も、ある単位軸 \(\mathbf n\) のまわりのある角 \(\theta\in[0,\pi]\) の回転なので、半径 \(\pi\) の球体の点 \(\theta\mathbf n\) として描けます。中心は恒等変換です。

試す：再生を押すとループをたどります。金色の点にある小さな座標枠が、回転した物体です。

境界の球面上の点は角 \(\pi\) の回転で、\(\mathbf n\) のまわりの角 \(\pi\) の回転は \(-\mathbf n\) のまわりの角 \(\pi\) の回転と同じなので、境界の対蹠点どうしを貼り合わせる必要があります。この貼り合わせが \(SO(3)\) の位相のすべてです。球面に達した経路はそこで図から出て、反対側の点から戻ってきます。橙の点の組がそれを示します。

単位四元数の群 \(SU(2)\) は3次元球面 \(w^2+x^2+y^2+z^2=1\) で、\(q\) と \(-q\) が同じ回転なので球体を二重に覆います。回転のループは、\(1\) から出発する \(SU(2)\) の経路に持ち上がります。持ち上げの実部 \(w=\cos(\theta/2)\) が0を通るたびに回転は角 \(\pi\) となり、球体の経路は球面を横切ります。したがって \(m\) 回横切った後の持ち上げの終点は \((-1)^m\) です。

1回転は1回横切って \(-1\) で終わります。スライダーでどれだけ変形しても、横切る回数は2つずつしか変わりません。2回転は2回横切り、その2つが打ち消し合ってループは恒等変換へ縮みます。""",
 [('From quaternion to ball','四元数から球体へ',r"q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n\ \longmapsto\ \theta\mathbf n"),
  ('Fundamental group','基本群',r"\pi_1\bigl(SO(3)\bigr)=\mathbb Z/2")],
 r"The quarter turn about \(\mathbf e_z\) is the point \((0,0,\pi/2)\), half way to the top of the ball, and it lifts to \(\pm(\cos45^\circ+\sin45^\circ\,\mathbf k)\). A full turn about \(\mathbf e_z\) runs from the center to the north pole \((0,0,\pi)\), re-enters at the south pole \((0,0,-\pi)\) and returns to the center: one crossing, and the lift ends at \(\cos180^\circ=-1\).",
 r"\(\mathbf e_z\) のまわりの四分の一回転は点 \((0,0,\pi/2)\) で、球体の頂上までの中間にあり、\(\pm(\cos45^\circ+\sin45^\circ\,\mathbf k)\) に持ち上がります。\(\mathbf e_z\) のまわりの1回転は中心から北極 \((0,0,\pi)\) へ進み、南極 \((0,0,-\pi)\) から戻って中心に帰ります。横切るのは1回で、持ち上げは \(\cos180^\circ=-1\) で終わります。",
 r"The ball is a picture of the group, not of space: the small frame is drawn at the gold point only to show which rotation that point stands for. Radii are scaled so that the sphere of turns by \(\pi\) has radius \(1\) on the screen.",
 r"この球体は群の絵であり、空間の絵ではありません。小さな座標枠は、金色の点がどの回転を表すかを示すためにその位置に描いているだけです。角 \(\pi\) の回転の球面が画面上で半径 \(1\) になるように縮尺しています。",
 r'Can a loop in \(SO(3)\) cross the boundary sphere exactly twice and still be impossible to shrink?',r'境界の球面をちょうど2回横切るのに、一点に縮められない \(SO(3)\) のループはありますか？',
 r'No. Two crossings mean the lift ends at \((-1)^2=1\), so it is a closed loop in \(SU(2)\), which is simply connected; shrinking the lift shrinks the loop.',
 r'ありません。2回横切るなら持ち上げは \((-1)^2=1\) で終わるので \(SU(2)\) の閉じたループになり、\(SU(2)\) は単連結です。持ち上げを縮めれば元のループも縮みます。',
 [c('turns','Loop','ループ',1,2,1,1,[['one full turn','1回転'],['two full turns','2回転']]),p('untwist',r'Deformation \(u\)',r'変形 \(u\)',0,1,0.01,0.35),p('pos',r'Position along the loop \(s\) (%)',r'ループ上の位置 \(s\)（%）',0,100,1,30)]),
L('lie-bch','5. One-parameter subgroups and the BCH formula','5. 1パラメータ部分群と BCH 公式',
 r"""For any square matrix \(W\), the curve \(t\mapsto e^{tW}\) is a one-parameter subgroup: \(e^{sW}e^{tW}=e^{(s+t)W}\), and every continuous homomorphism from \(\mathbb R\) into a matrix group has this form. Its orbits \(t\mapsto e^{tW}p\) are the flow lines of the linear vector field \(\mathbf x\mapsto W\mathbf x\): ellipses when \(W\) generates a rotation, straight lines for a shear, hyperbolas for a boost.

Try: Drag \(p\), change the scale, and switch the second generator.

Products of exponentials are harder. For numbers \(e^xe^y=e^{x+y}\), but for matrices that holds when \(X\) and \(Y\) commute and fails in general. The Baker–Campbell–Hausdorff formula gives the \(Z\) with \(e^Xe^Y=e^Z\) as a series in which every correction to \(X+Y\) is built from brackets. So near the identity the bracket alone determines the group product, which is why the Lie algebra knows the group locally.

The experiment works in \(\mathfrak{sl}_2(\mathbb R)\), the traceless \(2\times2\) matrices, with \(X=sA\) and \(Y=sB\); there the exact logarithm of \(e^Xe^Y\) has a closed form, so every error is measured, not estimated. On the left, the orbit of \(e^{tY}\) followed by the orbit of \(e^{tX}\) carries \(p\) to \(e^Xe^Yp\), while the single orbits of the partial sums \(Z_1\), \(Z_2\), \(Z_3\) try to reach the same point in one step. On the right their errors fall like \(s^2\), \(s^3\) and \(s^4\).""",
 r"""どの正方行列 \(W\) についても、曲線 \(t\mapsto e^{tW}\) は1パラメータ部分群です。\(e^{sW}e^{tW}=e^{(s+t)W}\) が成り立ち、\(\mathbb R\) から行列群への連続な準同型はすべてこの形をしています。その軌道 \(t\mapsto e^{tW}p\) は線形ベクトル場 \(\mathbf x\mapsto W\mathbf x\) の流線で、\(W\) が回転を生成するなら楕円、シアーなら直線、ブーストなら双曲線になります。

試す：\(p\) をドラッグし、スケールを変え、2つ目の生成子を切り替えてください。

指数関数の積はもっと難しくなります。数では \(e^xe^y=e^{x+y}\) ですが、行列では \(X\) と \(Y\) が可換なら成り立つものの、一般には成り立ちません。ベイカー・キャンベル・ハウスドルフの公式は \(e^Xe^Y=e^Z\) となる \(Z\) を級数で与え、\(X+Y\) へのどの補正も括弧積でできています。つまり単位元の近くでは括弧積だけで群の積が決まり、これがリー代数が群を局所的に知っている理由です。

実験はトレース0の \(2\times2\) 行列 \(\mathfrak{sl}_2(\mathbb R)\) で、\(X=sA\)、\(Y=sB\) として行います。そこでは \(e^Xe^Y\) の厳密な対数が閉じた式で求まるので、どの誤差も推定ではなく実測です。左では、\(e^{tY}\) の軌道に続く \(e^{tX}\) の軌道が \(p\) を \(e^Xe^Yp\) に運び、部分和 \(Z_1\)、\(Z_2\)、\(Z_3\) の1本の軌道が同じ点に一度で届こうとします。右ではそれらの誤差が \(s^2\)、\(s^3\)、\(s^4\) のように減ります。""",
 [('Product of exponentials','指数関数の積',r"e^Xe^Y=e^Z"),
  ('BCH series','BCH 級数',r"\begin{aligned}Z&=X+Y+\tfrac12[X,Y]\\&\quad{}+\tfrac1{12}\bigl([X,[X,Y]]+[Y,[Y,X]]\bigr)+\cdots\end{aligned}")],
 r"With \(A=\begin{pmatrix}0.5&0.4\\0&-0.5\end{pmatrix}\) and the rotation generator \(B=\begin{pmatrix}0&-1\\1&0\end{pmatrix}\), the bracket is \([A,B]=\begin{pmatrix}0.4&-1\\-1&-0.4\end{pmatrix}\), of norm \(\sqrt{2.32}\approx1.52\). At \(s=0.1\) the first guess \(X+Y\) misses \(Z\) by about \(\tfrac12(0.1)^2\cdot1.52\approx0.0076\), and halving \(s\) divides that error by four.",
 r"\(A=\begin{pmatrix}0.5&0.4\\0&-0.5\end{pmatrix}\) と回転の生成子 \(B=\begin{pmatrix}0&-1\\1&0\end{pmatrix}\) では、括弧積は \([A,B]=\begin{pmatrix}0.4&-1\\-1&-0.4\end{pmatrix}\) で、そのノルムは \(\sqrt{2.32}\approx1.52\) です。\(s=0.1\) では最初の近似 \(X+Y\) は \(Z\) からおよそ \(\tfrac12(0.1)^2\cdot1.52\approx0.0076\) ずれ、\(s\) を半分にするとこの誤差は四分の一になります。",
 r"The series converges only for \(X\) and \(Y\) small enough, and far from the identity \(e^Xe^Y\) need not have a real logarithm at all (in \(SL_2(\mathbb R)\), none exists once the trace is below \(-2\)). For the shear \(B=\begin{pmatrix}0&1\\0&0\end{pmatrix}\) both matrices are upper triangular, the fourth-order term vanishes, and the error of \(Z_3\) falls like \(s^5\).",
 r"級数が収束するのは \(X\) と \(Y\) が十分小さいときだけで、単位元から遠いと \(e^Xe^Y\) が実の対数をもたないこともあります（\(SL_2(\mathbb R)\) ではトレースが \(-2\) より小さければ存在しません）。シアー \(B=\begin{pmatrix}0&1\\0&0\end{pmatrix}\) では両方の行列が上三角なので四次の項が消え、\(Z_3\) の誤差は \(s^5\) のように減ります。",
 r'When is \(e^Xe^Y=e^{X+Y}\) guaranteed?',r'\(e^Xe^Y=e^{X+Y}\) が保証されるのはどんなときですか？',
 r'Whenever \(X\) and \(Y\) commute: every correction in the series is built from brackets, so all of them vanish and \(Z=X+Y\).',
 r'\(X\) と \(Y\) が可換なときです。級数のどの補正も括弧積でできているので、すべて消えて \(Z=X+Y\) となります。',
 [c('kind',r'Second generator \(B\)',r'2つ目の生成子 \(B\)',0,2,1,0,[['rotation','回転'],['shear','シアー'],['boost','ブースト']]),p('s',r'Scale \(s\)',r'スケール \(s\)',0.05,1.5,0.01,1)]),
L('lie-sl2-reps','6. Representations of sl(2) and the adjoint representation','6. sl(2) の表現と随伴表現',
 r"""A representation of a Lie algebra assigns a matrix to each element so that brackets become commutators of matrices. The algebra \(\mathfrak{sl}_2\) of traceless \(2\times2\) matrices has the basis \(H=\begin{pmatrix}1&0\\0&-1\end{pmatrix}\), \(E=\begin{pmatrix}0&1\\0&0\end{pmatrix}\), \(F=\begin{pmatrix}0&0\\1&0\end{pmatrix}\), with \([H,E]=2E\), \([H,F]=-2F\) and \([E,F]=H\).

Try: Choose \(n\) and an operator, and watch \(E\) climb the ladder of weights and \(F\) step down it.

In every finite-dimensional representation \(H\) can be diagonalized, and its eigenvalues are called weights. The first relation says that \(E\) raises a weight by \(2\), and the second that \(F\) lowers it by \(2\).

Start from a vector \(v_0\) of highest weight \(n\) and apply \(F\) again and again: \(v_k=F^kv_0\) has weight \(n-2k\), and the third relation forces \(Ev_k=k(n-k+1)v_{k-1}\). The chain must stop, and it can stop only if \(n\) is a whole number, at \(v_n\). So for each \(n=0,1,2,\dots\) there is exactly one irreducible representation \(V_n\), of dimension \(n+1\), with weights \(n,n-2,\dots,-n\).

The algebra also acts on itself by \(\operatorname{ad}_X(Y)=[X,Y]\), the adjoint representation; its weights are \(2\), \(0\), \(-2\), so it is \(V_2\). Choose \(n\) and an operator. The matrices of \(E\) and \(F\) sit just above and just below the diagonal, and the Casimir element \(C\) is a multiple of the identity, as Schur's lemma requires of anything that commutes with the whole representation.""",
 r"""リー代数の表現とは、括弧積が行列の交換子になるように各元に行列を対応させることです。トレース0の \(2\times2\) 行列の代数 \(\mathfrak{sl}_2\) には基底 \(H=\begin{pmatrix}1&0\\0&-1\end{pmatrix}\)、\(E=\begin{pmatrix}0&1\\0&0\end{pmatrix}\)、\(F=\begin{pmatrix}0&0\\1&0\end{pmatrix}\) があり、\([H,E]=2E\)、\([H,F]=-2F\)、\([E,F]=H\) を満たします。

試す：\(n\) と作用素を選び、\(E\) がウェイトのはしごを上り、\(F\) が下りる様子を見てください。

有限次元の表現ではいつも \(H\) を対角化でき、その固有値をウェイトと呼びます。第1の関係式は \(E\) がウェイトを \(2\) 上げること、第2の関係式は \(F\) が \(2\) 下げることを意味します。

最高ウェイト \(n\) のベクトル \(v_0\) から始めて \(F\) を繰り返し作用させると、\(v_k=F^kv_0\) のウェイトは \(n-2k\) で、第3の関係式から \(Ev_k=k(n-k+1)v_{k-1}\) が決まります。この鎖はどこかで止まらなければならず、止まれるのは \(n\) が0以上の整数のときだけで、\(v_n\) で止まります。したがって \(n=0,1,2,\dots\) ごとに、次元 \(n+1\)、ウェイト \(n,n-2,\dots,-n\) の既約表現 \(V_n\) がちょうど1つあります。

代数は \(\operatorname{ad}_X(Y)=[X,Y]\) によって自分自身にも作用し、これが随伴表現です。そのウェイトは \(2\)、\(0\)、\(-2\) なので、随伴表現は \(V_2\) です。\(n\) と作用素を選んでください。\(E\) と \(F\) の行列は対角線のすぐ上とすぐ下に並び、カシミール元 \(C\) は単位行列の定数倍です。表現全体と可換なものはそうでなければならない、というシューアの補題のとおりです。""",
 [r"\begin{aligned}Hv_k&=(n-2k)\,v_k\\Fv_k&=v_{k+1}\\Ev_k&=k(n-k+1)\,v_{k-1}\end{aligned}"],
 r"In \(V_3\) the weights are \(3,1,-1,-3\), and \(Ev_1=3v_0\), \(Ev_2=4v_1\), \(Ev_3=3v_2\). The Casimir \(C=EF+FE+\tfrac12H^2\) acts as \(\tfrac12\cdot3\cdot5=7.5\). Check it on \(v_0\): \(EFv_0=Ev_1=3v_0\), \(FEv_0=0\) and \(\tfrac12H^2v_0=4.5\,v_0\), which add up to \(7.5\,v_0\).",
 r"\(V_3\) のウェイトは \(3,1,-1,-3\) で、\(Ev_1=3v_0\)、\(Ev_2=4v_1\)、\(Ev_3=3v_2\) です。カシミール元 \(C=EF+FE+\tfrac12H^2\) は \(\tfrac12\cdot3\cdot5=7.5\) 倍として作用します。\(v_0\) で確かめると、\(EFv_0=Ev_1=3v_0\)、\(FEv_0=0\)、\(\tfrac12H^2v_0=4.5\,v_0\) で、合わせて \(7.5\,v_0\) です。",
 r"The coefficients depend on the basis: with \(v_k\) rescaled to \(F^kv_0/k!\) the factors are shared differently between \(E\) and \(F\). What does not depend on any choice is the set of weights and the value of the Casimir.",
 r"係数は基底の取り方によります。\(v_k\) を \(F^kv_0/k!\) に取り直すと、係数の \(E\) と \(F\) への配分が変わります。どんな選び方にもよらないのは、ウェイトの集合とカシミール元の値です。",
 r'Why must the highest weight \(n\) be a whole number?',r'最高ウェイト \(n\) が整数でなければならないのはなぜですか？',
 r'The chain stops at the first \(k\) with \(v_k=0\), and then \(0=Ev_k=k(n-k+1)v_{k-1}\) with \(v_{k-1}\neq0\) forces \(k=n+1\). So \(n=k-1\) is a non-negative integer.',
 r'鎖は \(v_k=0\) となる最初の \(k\) で止まり、そのとき \(v_{k-1}\neq0\) なので \(0=Ev_k=k(n-k+1)v_{k-1}\) から \(k=n+1\) となります。したがって \(n=k-1\) は0以上の整数です。',
 [p('n',r'Highest weight \(n\)',r'最高ウェイト \(n\)',0,8,1,2),c('op','Operator','作用素',0,3,1,1,[[r'\(H\)',r'\(H\)'],[r'\(E\)',r'\(E\)'],[r'\(F\)',r'\(F\)'],[r'Casimir \(C\)',r'カシミール \(C\)']])])])

add_expansion('hamiltonian-mechanics','Hamiltonian mechanics: phase space and its geometry','ハミルトン力学：相空間とその幾何','Liouville’s theorem, symplectic integrators, and Noether’s link between symmetry and conservation.','リウヴィルの定理・シンプレクティック積分法・対称性と保存則を結ぶネーターの定理を扱います。','physics','Classical mechanics and calculus of variations','古典力学と変分法','David Tong · Classical Dynamics (Cambridge lecture notes)','https://www.damtp.cam.ac.uk/user/tong/dynamics.html',[
L('phase-flow','1. Liouville: the flow keeps area','1. リウヴィル：流れは面積を保つ',
 r"""Each point of phase space is a complete state (angle, momentum) of a pendulum.

Try: Drag the disc of initial states anywhere and advance time.

The disc shears into a thin filament because swings of different amplitude have different periods, but its area never changes.""",
 r"""相空間の各点は振り子の完全な状態（角度と運動量）です。

試す：初期状態の円板を好きな所へドラッグし、時間を進めてください。

振幅によって周期が違うため円板は細い糸状に引き伸ばされますが、面積は変わりません。""",
 [("Hamilton's equations",'ハミルトン方程式',r"\begin{aligned}\dot q&=\frac{\partial H}{\partial p}\\\dot p&=-\frac{\partial H}{\partial q}\end{aligned}"),
  ('Energy of the pendulum','振り子のエネルギー',r"H=\tfrac12p^2-\cos q"),
  ('Area is kept','面積の保存',r"\nabla\!\cdot(\dot q,\dot p)=0")],
 r'The velocity field \((\partial_pH,-\partial_qH)\) has zero divergence, so by the divergence theorem the enclosed area cannot grow or shrink.',
 r'速度場 \((\partial_pH,-\partial_qH)\) の発散は 0 なので、発散定理により囲まれた面積は増えも減りもしません。',
 r'Area is kept exactly by the true flow. The readout measures the polygon through 720 boundary points, so after long times a very thin filament is slightly under-resolved.',
 r'面積を厳密に保つのは真の流れです。読み取り欄は 720 個の境界点を結ぶ多角形で測るので、長時間後のごく細い糸では解像度がわずかに不足します。',
 'What does the thick curve through (±π, 0) separate?','(±π, 0) を通る太い曲線は何を分けていますか？',
 'The separatrix divides swinging motion (closed curves) from motion that goes over the top (open curves).',
 'セパラトリクスは、往復する振動（閉曲線）と頂点を越えて回り続ける運動（開いた曲線）を分けます。',
 [p('t','Time t','時間 t',0,16,0.1,9),p('radius','Disc radius','円板の半径',0.1,0.6,0.01,0.4),p('q0','Center angle q','中心の角度 q',-3,3,0.05,1.5),p('p0','Center momentum p','中心の運動量 p',-2.5,2.5,0.05,0.3)]),
L('symplectic','2. Integrators that respect the geometry','2. 幾何を尊重する積分法',
 r"""Integrate a Kepler orbit with three methods at the same step size. Explicit Euler spirals outward and RK4 slowly loses energy. Leapfrog is only second order, yet its energy error stays bounded over very long runs, because each of its steps is itself an exact symplectic map.

Try: Compare the energy errors of the three methods as the orbits run on.""",
 r"""同じ刻み幅で、ケプラー軌道を三つの方法で積分します。陽的オイラー法は外へ渦を巻き、RK4 はゆっくりエネルギーを失います。リープフロッグ法は二次精度にすぎませんが、エネルギー誤差は非常に長い時間にわたって有界です。一歩一歩がそれ自体シンプレクティック写像だからです。

試す：軌道が進むにつれて、三つの方法のエネルギー誤差がどう変わるかを比べてください。""",
 [('Leapfrog step','リープフロッグ法の一歩',r"\begin{aligned}p_{n+\frac12}&=p_n-\tfrac h2\nabla V(q_n)\\q_{n+1}&=q_n+h\,p_{n+\frac12}\\p_{n+1}&=p_{n+\frac12}-\tfrac h2\nabla V(q_{n+1})\end{aligned}")],
 r'Leapfrog almost exactly conserves a modified energy \(\tilde H=H+O(h^2)\) for exponentially long times, so the true energy only oscillates. The orbit precesses instead of decaying.',
 r'リープフロッグ法は修正エネルギー \(\tilde H=H+O(h^2)\) を指数関数的に長い時間にわたってほぼ厳密に保存するので、本当のエネルギーは振動するだけです。軌道は減衰せず歳差運動をします。',
 r'Higher order is not always better over long times. RK4 is far more accurate per step, but its errors accumulate in one direction.',
 r'長時間では高次の方が良いとは限りません。RK4 は一歩あたりの精度ははるかに高いものの、誤差が一方向に蓄積します。',
 'Why does Euler’s energy grow rather than shrink?','オイラー法のエネルギーが減らずに増えるのはなぜですか？',
 r'In the simplest case, a harmonic oscillator, each Euler step moves along the tangent to the circle of constant energy and so lands outside it: the energy is multiplied by exactly \(1+h^2\) per step.',
 r'最も簡単な調和振動子の場合、オイラー法の一歩はエネルギー一定の円の接線に沿って進むので、円の外側に出ます。エネルギーは一歩ごとにちょうど \(1+h^2\) 倍になります。',
 [p('h','Time step h','時間刻み h',0.01,0.3,0.01,0.1),p('orbits','Orbits simulated','シミュレートする周回数',1,400,1,200),p('ecc','Eccentricity e','離心率 e',0,0.8,0.05,0.5)]),
L('noether','3. Noether: symmetry gives conservation','3. ネーター：対称性が保存則を与える',
 r"""A particle moves in a planar potential. With no ripple the potential is rotationally symmetric and angular momentum is conserved: the orbit is a clean rosette. Add an n-fold ripple and rotational symmetry breaks; angular momentum now wanders, while energy, protected by time-translation symmetry, stays fixed.

Try: Add the ripple and watch the angular momentum start to wander while the energy stays fixed.""",
 r"""粒子が平面上のポテンシャルの中を動きます。うねりがなければポテンシャルは回転対称で、角運動量は保存されます。軌道はきれいなロゼットです。n 回対称のうねりを加えると回転対称性が壊れ、角運動量はさまよいますが、時間並進対称性に守られたエネルギーは一定のままです。

試す：うねりを加え、エネルギーは一定のまま、角運動量がさまよい始める様子を見てください。""",
 [('Potential','ポテンシャル',r"V(r,\phi)=\tfrac14r^4\bigl(1+\varepsilon\cos n\phi\bigr)"),
  ('Change of angular momentum','角運動量の変化',r"\begin{aligned}\frac{dL}{dt}&=-\frac{\partial V}{\partial\phi}\\&=\tfrac14\varepsilon n\,r^4\sin n\phi\end{aligned}")],
 r'At \(\varepsilon=0\), \(\partial V/\partial\phi=0\), so \(L=xp_y-yp_x\) is exactly constant.',
 r'\(\varepsilon=0\) では \(\partial V/\partial\phi=0\) なので、\(L=xp_y-yp_x\) は厳密に一定です。',
 r'A discrete symmetry (rotation by \(2\pi/n\)) does not give a conserved quantity. Noether’s theorem needs a continuous family of symmetries.',
 r'離散的な対称性（\(2\pi/n\) の回転）からは保存量は得られません。ネーターの定理には連続的な対称性の族が必要です。',
 'Which symmetry protects the energy here?','ここでエネルギーを守っている対称性はどれですか？',
 'Time translation: the potential does not depend on time.','時間並進です。ポテンシャルが時間に依存しないからです。',
 [p('eps','Ripple strength ε','うねりの強さ ε',0,0.5,0.01,0.15),p('n','Ripple symmetry n','うねりの対称性 n',1,6,1,3),p('time','Duration','継続時間',5,80,1,40)])])

add_expansion('stochastic-processes','Stochastic processes: Brownian motion and noise','確率過程：ブラウン運動とノイズ',r"""A stochastic process is a random function of time, and Brownian motion is the central example: a continuous path \(B_t\) that starts at 0, has independent increments, and moves by a normal amount of variance \(t-s\) between times \(s\) and \(t\). It arises as the universal scaling limit of random walks (Donsker's theorem), it is self-similar, \(B_{ct}\) has the law of \(\sqrt c\,B_t\), and its paths are continuous but nowhere differentiable, with infinite length and quadratic variation exactly \(t\). That last fact, \((dB)^2=dt\), is why stochastic calculus has an extra term.

Symmetry gives strong results almost for free: reflecting a path after it first reaches a level \(a\) shows that the chance of the running maximum passing \(a\) is twice the chance of ending above it, the reflection principle.

Adding a restoring drift gives the Ornstein–Uhlenbeck process \(dX=-\theta X\,dt+\sigma\,dW\), the basic model of noise that does not wander off: a bead in a trap, a velocity under friction, an interest rate. Its distribution evolves by the Fokker–Planck equation, and its correlations decay exponentially, so sampled at equal steps it is a first-order autoregression.

Brownian motion can also be built rather than simulated: Lévy's construction refines a straight line by random midpoint kicks and converges to a continuous path, and conditioning on the endpoint gives the Brownian bridge. The experiments rescale random walks, add up quadratic variation, watch a density obey Fokker–Planck, reflect paths at a level, measure Ornstein–Uhlenbeck correlations, and build a Brownian bridge level by level.""",r"""確率過程は時間のランダムな関数で、その中心的な例がブラウン運動です。0 から出発する連続な経路 \(B_t\) で、増分は独立であり、時刻 \(s\) から \(t\) までに分散 \(t-s\) の正規分布に従う量だけ動きます。ランダムウォークの普遍的なスケーリング極限として現れ（ドンスカーの定理）、自己相似で \(B_{ct}\) は \(\sqrt c\,B_t\) と同じ分布をもち、経路は連続ですがどこでも微分不可能で、長さは無限、二次変分はちょうど \(t\) です。最後の事実 \((dB)^2=dt\) こそ、確率解析に追加の項がある理由です。

対称性からは強い結果がほとんどただで得られます。水準 \(a\) に初めて達した後の経路を反転すると、最大値が \(a\) を越える確率は、\(a\) より上で終わる確率の2倍であることがわかります。これが鏡像原理です。

引き戻すドリフトを加えると、オルンシュタイン・ウーレンベック過程 \(dX=-\theta X\,dt+\sigma\,dW\) が得られます。遠くへさまよわないノイズの基本模型で、トラップの中のビーズ、摩擦を受ける速度、金利などを表します。その分布はフォッカー・プランク方程式に従って変化し、相関は指数関数的に減衰するので、等間隔で標本化すると1次の自己回帰になります。

ブラウン運動はシミュレーションするだけでなく組み立てることもできます。レヴィの構成は直線をランダムな中点の移動で細かくしていき、連続な経路に収束します。終点を条件づけるとブラウン・ブリッジが得られます。ここでの実験では、ランダムウォークのスケールを変え、二次変分を足し合わせ、密度がフォッカー・プランク方程式に従う様子を見て、経路を水準で反転し、オルンシュタイン・ウーレンベック過程の相関を測り、ブラウン・ブリッジを段階ごとに組み立てます。""",'applications','Probability, measure theory, and Markov chains','確率・測度論・マルコフ連鎖','Gregory F. Lawler · Stochastic Calculus: An Introduction with Applications','https://www.math.uchicago.edu/~lawler/finbook.pdf',[
L('scaling','1. From random walk to Brownian motion','1. ランダムウォークからブラウン運動へ',
 r"""Take \(n\) steps of \(\pm1\) chosen by fair coin flips, shrink time by \(n\) and space by \(\sqrt n\), so the rescaled walk \(W_n(t)\) reaches time 1 after all \(n\) steps. Why \(\sqrt n\)? The variance of \(n\) independent \(\pm1\) steps is \(n\), so dividing by \(\sqrt n\) is the only choice that keeps the endpoint variance at 1: a smaller divisor lets the walk blow up, a larger one flattens it to zero.

Try: Raise the number of steps with the slider and watch the forty walks on the left smooth out, while the histogram of \(W_n(1)\) from 2000 walks on the right settles onto the standard normal density. Then zoom in: a quarter of the time and half of the space looks statistically the same as the whole, because Brownian motion is self-similar, \(B_{ct}\overset d=\sqrt c\,B_t\).

As \(n\) grows, the paths stop looking like staircases and start looking like one universal random curve. Donsker's theorem makes this precise: the whole rescaled path converges in distribution to Brownian motion, whatever the step distribution, provided it has mean 0 and variance 1.

The shaded bands are \(\pm\sqrt t\) and \(\pm2\sqrt t\), which contain about 68% and 95% of the paths at each time. Zoom far with few steps and the staircase reappears: the limit needs \(n\) to grow faster than the zoom.""",
 r"""公平なコイン投げで \(\pm1\) の歩みを \(n\) 回とり、時間を \(n\) 分の 1、空間を \(\sqrt n\) 分の 1 に縮めます。縮尺を変えた歩み \(W_n(t)\) は \(n\) 歩すべてで時刻 1 に達します。なぜ \(\sqrt n\) なのでしょうか。独立な \(\pm1\) の歩み \(n\) 回の分散は \(n\) なので、終点の分散を 1 に保つには \(\sqrt n\) で割るしかありません。それより小さく割ると歩みは発散し、大きく割ると 0 につぶれます。

試す：スライダーで歩数を増やし、左の40本の歩みが滑らかになり、右の2000本の \(W_n(1)\) のヒストグラムが標準正規密度に落ち着く様子を見てください。次に拡大してください。時間を 4 分の 1、空間を 2 分の 1 にした部分は統計的に全体と同じに見えます。ブラウン運動は自己相似 \(B_{ct}\overset d=\sqrt c\,B_t\) だからです。

\(n\) を増やすと経路は階段に見えなくなり、一つの普遍的なランダム曲線に見え始めます。ドンスカーの定理はこれを正確にします。平均 0、分散 1 であれば歩みの分布によらず、縮尺を変えた経路全体がブラウン運動に分布収束します。

影の帯は \(\pm\sqrt t\) と \(\pm2\sqrt t\) で、各時刻で経路のおよそ 68% と 95% を含みます。少ない歩数で大きく拡大すると階段が再び見えます。極限には、拡大より速く \(n\) を大きくする必要があります。""",
 [("Donsker's theorem",'ドンスカーの定理',r"W_n(t)=\frac{1}{\sqrt n}\sum_{i\le nt}\xi_i\ \xrightarrow{\ d\ }\ B(t)"),
  ('Self-similarity','自己相似性',r"B(ct)\overset{d}{=}\sqrt c\,B(t)")],
 r"With \(n=256\) steps, \(W_n(1)=(H-T)/16\), where \(H\) and \(T\) count heads and tails. Its variance is \(256/16^2=1\), and \(P(|W_n(1)|\le1)\) is close to the normal value \(0.683\). At \(t=\tfrac14\) the spread is \(\sqrt{1/4}=\tfrac12\), half that at \(t=1\).",
 r"\(n=256\) 歩では \(W_n(1)=(H-T)/16\) です（\(H\)、\(T\) は表と裏の回数）。分散は \(256/16^2=1\) で、\(P(|W_n(1)|\le1)\) は正規分布の値 \(0.683\) に近くなります。\(t=\tfrac14\) での広がりは \(\sqrt{1/4}=\tfrac12\) で、\(t=1\) での半分です。",
 r"Donsker's theorem is convergence in distribution of whole paths. Any single simulated path is still a staircase at fine enough scale.",
 r"ドンスカーの定理は経路全体の分布収束です。シミュレーションした個々の経路は、十分細かく見ればやはり階段です。",
 r'Why scale space by \(\sqrt n\) rather than \(n\)?',r'空間を \(n\) ではなく \(\sqrt n\) で縮めるのはなぜですか？',
 r"The variance of \(n\) independent \(\pm1\) steps is \(n\), so dividing by \(\sqrt n\) is the only choice that keeps the endpoint variance at 1.",
 r"独立な \(\pm1\) の歩み \(n\) 回の分散は \(n\) なので、\(\sqrt n\) で割るのが終点の分散を 1 に保つ唯一の選び方だからです。",
 [p('k',r'Steps \(n=2^k\)',r'歩数 \(n=2^k\)',2,12,1,8),p('zoom','Zoom level','拡大段階',0,3,1,0),p('seed','Random seed','乱数の種',1,50,1,7)]),
L('quadratic-variation','2. Quadratic variation','2. 二次変分',
 r"""Cut \([0,1]\) into \(2^m\) equal pieces and add up the increments \(\Delta B\) of one Brownian path in two ways. Each increment has standard deviation \(\sqrt{\Delta t}\), far larger than \(\Delta t\) when the pieces are small. So the sum of absolute increments \(\sum|\Delta B|\), about \(2^m\sqrt{2/\pi}\,2^{-m/2}\), grows without bound as the partition refines: the path has infinite length.

Try: The graph on the right, on a log scale, shows the three sums as the partition level \(m\) rises; drag the slider and watch the chords on the left hug the path more closely.

The sum of squared increments \(\sum(\Delta B)^2\) behaves differently: it has mean exactly \(t\) and a variance \(2t\Delta t\) that shrinks to zero, so it settles at \(t\) itself. For a smooth curve the same sum tends to zero, because each squared increment is of order \(\Delta t^2\).

The single fact \((dB)^2=dt\) is the source of the extra term in stochastic calculus. It also makes the stochastic integral depend on where the integrand is evaluated: the left-point (Itô) sum of \(B\,\Delta B\) tends to \(\tfrac12(B_1^2-1)\), while the midpoint (Stratonovich) sum tends to \(\tfrac12B_1^2\), as ordinary calculus would predict. The two differ by exactly half the quadratic variation, and the readout computes both.""",
 r"""\([0,1]\) を \(2^m\) 個の等しい区間に分け、1本のブラウン経路の増分 \(\Delta B\) を二通りに足し合わせます。各増分の標準偏差は \(\sqrt{\Delta t}\) で、区間が小さいと \(\Delta t\) よりはるかに大きくなります。そのため増分の絶対値の和 \(\sum|\Delta B|\) はおよそ \(2^m\sqrt{2/\pi}\,2^{-m/2}\) で、分割を細かくすると際限なく増えます。経路の長さは無限です。

試す：右の対数目盛のグラフは、分割段階 \(m\) を上げたときの3つの和を示します。スライダーを動かし、左の弦が経路にぴったり沿っていく様子を見てください。

増分の2乗の和 \(\sum(\Delta B)^2\) はふるまいが違います。平均はちょうど \(t\)、分散は 0 に縮む \(2t\Delta t\) なので、\(t\) そのものに落ち着きます。滑らかな曲線では、各増分の2乗が \(\Delta t^2\) 程度なので同じ和は 0 に近づきます。

\((dB)^2=dt\) というただ一つの事実が、確率解析の追加の項の源です。またこれにより、確率積分は被積分関数をどこで評価するかに依存します。\(B\,\Delta B\) の左端点（伊藤）和は \(\tfrac12(B_1^2-1)\) に近づき、中点（ストラトノヴィッチ）和は通常の微積分の予想どおり \(\tfrac12B_1^2\) に近づきます。両者の差はちょうど二次変分の半分で、読み取り欄で両方を計算します。""",
 [('Quadratic variation','二次変分',r"\sum_k\bigl(B_{t_{k+1}}-B_{t_k}\bigr)^2\longrightarrow t"),
  ('Itô integral','伊藤積分',r"\int_0^tB\,dB=\tfrac12B_t^2-\tfrac12t\ \ (\text{It\^o})")],
 r"With \(2^{10}=1024\) pieces, \(\Delta t\approx0.001\) and each \(|\Delta B|\) is about \(0.8\sqrt{\Delta t}\approx0.025\), so \(\sum|\Delta B|\approx1024\cdot0.025\approx25.5\), while \(\sum(\Delta B)^2\) has mean 1 and standard deviation \(\sqrt{2/1024}\approx0.044\).",
 r"\(2^{10}=1024\) 個に分けると \(\Delta t\approx0.001\) で、各 \(|\Delta B|\) はおよそ \(0.8\sqrt{\Delta t}\approx0.025\) なので \(\sum|\Delta B|\approx1024\cdot0.025\approx25.5\) です。一方 \(\sum(\Delta B)^2\) の平均は 1、標準偏差は \(\sqrt{2/1024}\approx0.044\) です。",
 r"The path is sampled at \(2^{14}\) points, so level \(m=14\) is the finest partition the data can show; beyond that the path is a straight-line interpolation.",
 r"経路は \(2^{14}\) 点で標本化されているので、\(m=14\) がデータで示せる最も細かい分割です。それより細かくは直線補間になります。",
 'For a smooth curve, what happens to the sum of squares?','滑らかな曲線では、二乗の和はどうなりますか？',
 r"It tends to zero, because each squared increment is \(O(\Delta t^2)\) and there are only \(1/\Delta t\) of them.",
 r"0 に近づきます。各増分の二乗は \(O(\Delta t^2)\) で、それが \(1/\Delta t\) 個しかないからです。",
 [p('m',r'Partition level \(m\) (\(2^m\) pieces)',r'分割段階 \(m\)（\(2^m\) 個）',1,14,1,6),p('seed','Random seed','乱数の種',1,50,1,3)]),
L('fokker-planck','3. Paths and their density','3. 経路とその密度',
 r"""An Ornstein–Uhlenbeck particle obeys \(dX=-\theta X\,dt+\sigma\,dW\): a drift pulls it back toward zero at a rate proportional to its distance, and white noise of strength \(\sigma\) kicks it about. Individual paths wander unpredictably, yet the density \(p(x,t)\) that many of them build obeys a deterministic partial differential equation, the Fokker–Planck equation below, in which the drift term transports probability toward zero and the diffusion term spreads it out.

Try: Drag the gold time slice: on the right, the histogram of all 600 paths at that time matches the exact Gaussian solution.

Starting from a spike at \(x_0\), the solution stays Gaussian: its mean decays as \(x_0e^{-\theta t}\) and its variance grows toward the balance value \(\sigma^2/2\theta\), at which the noise pumps variance in exactly as fast as the drift pulls it out. The surface shows this exact density over the \((t,x)\) floor, with 30 of 600 simulated paths draped over it; the ridge is the mean.

Set \(\theta=0\) and the pull vanishes: the spread then grows like \(\sigma\sqrt t\) forever, pure Brownian diffusion. Raise \(\theta\) and the density reaches equilibrium quickly; raise \(\sigma\) and the equilibrium widens. Play runs the time slice forward from \(t=0\).""",
 r"""オルンシュタイン・ウーレンベック過程の粒子は \(dX=-\theta X\,dt+\sigma\,dW\) に従います。ドリフトは距離に比例する速さで粒子を 0 へ引き戻し、強さ \(\sigma\) の白色雑音が粒子を揺さぶります。個々の経路は予測できない動きをしますが、多くの経路が作る密度 \(p(x,t)\) は決定論的な偏微分方程式、下のフォッカー・プランク方程式に従います。ドリフトの項は確率を 0 へ運び、拡散の項は確率を広げます。

試す：金色の時刻の断面をドラッグしてください。右図では、その時刻での600本すべてのヒストグラムが厳密なガウス解と一致します。

\(x_0\) の尖った山から出発すると、解はガウス分布のままです。平均は \(x_0e^{-\theta t}\) のように減衰し、分散は釣り合いの値 \(\sigma^2/2\theta\) へ増えていきます。そこではノイズが分散を注ぎ込む速さと、ドリフトが引き抜く速さがちょうど等しくなります。曲面は \((t,x)\) の床の上のこの厳密な密度で、600本のシミュレーション経路のうち30本を重ねています。尾根が平均です。

\(\theta=0\) にすると引き戻しが消え、広がりは \(\sigma\sqrt t\) のように増え続けます。純粋なブラウン拡散です。\(\theta\) を大きくすると密度はすぐに平衡に達し、\(\sigma\) を大きくすると平衡が広がります。再生ボタンは時刻の断面を \(t=0\) から進めます。""",
 [('Path of a particle','粒子の経路',r"dX=-\theta X\,dt+\sigma\,dW"),
  ('Fokker–Planck equation','フォッカー・プランク方程式',r"\partial_tp=\partial_x(\theta xp)+\tfrac{\sigma^2}{2}\partial_x^2p")],
 r"Starting from \(x_0\), \(X_t\) is normal with mean \(x_0e^{-\theta t}\) and variance \(\tfrac{\sigma^2}{2\theta}(1-e^{-2\theta t})\). With \(\theta=1\), \(\sigma=1\), \(x_0=1.5\) and \(t=1\): mean \(1.5e^{-1}\approx0.552\) and variance \(\tfrac12(1-e^{-2})\approx0.432\). At \(\theta=0\) this is Brownian motion with variance \(\sigma^2t\).",
 r"\(x_0\) から出発すると、\(X_t\) は平均 \(x_0e^{-\theta t}\)、分散 \(\tfrac{\sigma^2}{2\theta}(1-e^{-2\theta t})\) の正規分布に従います。\(\theta=1\)、\(\sigma=1\)、\(x_0=1.5\)、\(t=1\) では、平均 \(1.5e^{-1}\approx0.552\)、分散 \(\tfrac12(1-e^{-2})\approx0.432\) です。\(\theta=0\) では分散 \(\sigma^2t\) のブラウン運動になります。",
 r"The paths use the exact Gaussian transition over each small step, so there is no discretization bias, only sampling noise from 600 paths.",
 r"経路は小さな各刻みで厳密なガウス遷移を使うので離散化の偏りはなく、600 本の経路による標本誤差だけがあります。",
 'What is the long-run variance?','長時間後の分散はいくらですか？',
 r"\(\sigma^2/(2\theta)\): the balance between noise pumping variance in and the drift pulling it out.",
 r"\(\sigma^2/(2\theta)\) です。ノイズが分散を注ぎ込む働きと、ドリフトが引き戻す働きの釣り合いです。",
 [p('theta',r'Mean reversion \(\theta\)',r'平均回帰の強さ \(\theta\)',0,3,0.05,1),p('sigma',r'Noise \(\sigma\)',r'ノイズ \(\sigma\)',0.2,2,0.05,1),p('x0',r'Start \(x_0\)',r'出発点 \(x_0\)',-2,2,0.05,1.5),p('t',r'Time slice \(t\)',r'時刻の断面 \(t\)',0.05,4,0.05,1)]),
L('sp-reflection','4. The reflection principle: first passage and the running maximum','4. 鏡像原理：初到達と最大値',
 r"""How likely is a Brownian path to reach a level \(a>0\) before time 1? Call \(\tau_a\) the first time it does, and \(M_1=\max_{t\le1}B_t\) the running maximum, so \(\{\tau_a\le1\}=\{M_1\ge a\}\). The reflection principle answers with one symmetry argument.

Try: The left panel shows one path in blue and, after its first passage, its mirror image \(2a-B_t\) in violet; drag the level on the axis and press Play to replay the path.

After \(\tau_a\) the path starts afresh from \(a\), and its future is as likely to go down as up. So reflect everything after \(\tau_a\) in the line at height \(a\): this turns each path that reaches \(a\) and ends below it into a path that ends above it, and back again, without changing probabilities. Hence the paths that reach \(a\) split evenly between ending above and below, and \(P(M_1\ge a)=2P(B_1\ge a)=2\big(1-\Phi(a)\big)\).

The right panel collects the maxima of 4000 simulated paths: their histogram follows the density \(2\varphi(m)\) of \(|B_1|\), because the maximum and the absolute endpoint have the same law, and the orange tail beyond \(a\) carries probability \(2(1-\Phi(a))\). Differentiating in time gives the first-passage density \(\frac{a}{\sqrt{2\pi s^3}}e^{-a^2/2s}\), whose heavy tail means that \(E[\tau_a]=\infty\), even though \(\tau_a\) is finite with probability 1.""",
 r"""ブラウン経路が時刻 1 までに水準 \(a>0\) に達する確率はどれくらいでしょうか。初めて達する時刻を \(\tau_a\)、最大値を \(M_1=\max_{t\le1}B_t\) とすると、\(\{\tau_a\le1\}=\{M_1\ge a\}\) です。鏡像原理は、ひとつの対称性の議論でこれに答えます。

試す：左図は青い経路1本と、その初到達の後の鏡像 \(2a-B_t\)（紫）です。軸上の水準をドラッグし、再生ボタンで経路を描き直せます。

\(\tau_a\) の後、経路は \(a\) から新たに出発し、その先は下がるのも上がるのも同じ確からしさです。そこで \(\tau_a\) より後の部分をすべて高さ \(a\) の直線で反転します。すると、\(a\) に達して下で終わる経路は上で終わる経路に、またその逆に移り、確率は変わりません。したがって \(a\) に達する経路は上で終わるものと下で終わるものに等しく分かれ、\(P(M_1\ge a)=2P(B_1\ge a)=2\big(1-\Phi(a)\big)\) となります。

右図は4000本のシミュレーション経路の最大値を集めたものです。最大値と終点の絶対値は同じ分布をもつので、ヒストグラムは \(|B_1|\) の密度 \(2\varphi(m)\) に従い、\(a\) より先のオレンジの裾の確率は \(2(1-\Phi(a))\) です。時間で微分すると初到達時刻の密度 \(\frac{a}{\sqrt{2\pi s^3}}e^{-a^2/2s}\) が得られます。その裾は重く、\(\tau_a\) は確率 1 で有限なのに \(E[\tau_a]=\infty\) です。""",
 [('Reflection principle','鏡像原理',r"\begin{aligned}P\Big(\max_{t\le1}B_t\ge a\Big)&=2P(B_1\ge a)\\&=2\big(1-\Phi(a)\big)\end{aligned}"),
  ('First-passage density','初到達時刻の密度',r"f_{\tau_a}(s)=\frac{a}{\sqrt{2\pi s^3}}\,e^{-a^2/2s}")],
 r"For \(a=1\): \(P(B_1\ge1)=1-\Phi(1)\approx0.1587\), so \(P(M_1\ge1)\approx0.3173\). Almost a third of all paths touch the level 1 before time 1, although only about one in six ends above it. The median of \(M_1\) solves \(\Phi(m)=\tfrac34\), giving \(m\approx0.674\).",
 r"\(a=1\) では \(P(B_1\ge1)=1-\Phi(1)\approx0.1587\) なので \(P(M_1\ge1)\approx0.3173\) です。時刻 1 までに水準 1 に触れる経路はほぼ3分の1ありますが、その上で終わるのは約6分の1だけです。\(M_1\) の中央値は \(\Phi(m)=\tfrac34\) を解いて \(m\approx0.674\) です。",
 r"The argument uses the strong Markov property at the random time \(\tau_a\). The simulated maxima are taken on a grid of 1024 steps, which misses peaks between grid points and biases the histogram slightly to the left.",
 r"この議論はランダムな時刻 \(\tau_a\) での強マルコフ性を使います。シミュレーションの最大値は 1024 刻みの格子上でとっているので、格子点の間の山を取りこぼし、ヒストグラムはわずかに左へ偏ります。",
 r'Why is \(P(M_1\ge a)\) exactly twice \(P(B_1\ge a)\)?',r'\(P(M_1\ge a)\) がちょうど \(P(B_1\ge a)\) の2倍になるのはなぜですか？',
 r"Every path that ends above \(a\) has reached \(a\), and reflection after \(\tau_a\) pairs the paths that reach \(a\) and end below it with those that end above it, one to one with equal probability.",
 r"\(a\) より上で終わる経路はすべて \(a\) に達しており、\(\tau_a\) の後の反転によって、\(a\) に達して下で終わる経路と上で終わる経路が等しい確率で1対1に対応するからです。",
 [p('a',r'Level \(a\)',r'水準 \(a\)',.2,2,.05,1),p('seed','Random seed','乱数の種',1,50,1,36)]),
L('sp-ou','5. The Ornstein–Uhlenbeck process: mean reversion, correlation and AR(1)','5. オルンシュタイン・ウーレンベック過程：平均回帰・相関・AR(1)',
 r"""Brownian motion wanders off without limit. Add a restoring force and you get the Ornstein–Uhlenbeck process \(dX=-\theta X\,dt+\sigma\,dW\), introduced in 1930 as the velocity of a Brownian particle slowed by friction and used today for any noisy quantity that is pulled back to a mean.

Try: Drag the gold point on the left to set the lag.

Over a time \(\tau\) the solution is \(X_{t+\tau}=e^{-\theta\tau}X_t+\varepsilon\), with \(\varepsilon\) normal of variance \(\tfrac{\sigma^2}{2\theta}(1-e^{-2\theta\tau})\) and independent of the past. Three facts follow. The stationary distribution is normal with variance \(\sigma^2/2\theta\), shown as the teal band. The correlation between values a lag \(\tau\) apart is \(e^{-\theta\tau}\), so the process forgets its past exponentially, with half-life \(\ln2/\theta\). And sampled every \(\Delta t\) it is exactly a first-order autoregression, \(X_{n+1}=aX_n+\varepsilon_n\) with \(a=e^{-\theta\Delta t}\), which is how the path here is generated, with no discretization error.

On the right every pair \((X_t,X_{t+\tau})\) along 200 time units is plotted: the cloud is an ellipse whose regression line has slope \(e^{-\theta\tau}\), steep for short lags and flattening to a round cloud as the lag grows. The dashed least-squares line, fitted to the data, tracks the exact one, more closely when the reversion is fast and the path contains many independent stretches.""",
 r"""ブラウン運動は際限なくさまよいます。復元力を加えるとオルンシュタイン・ウーレンベック過程 \(dX=-\theta X\,dt+\sigma\,dW\) が得られます。1930年に摩擦で減速されるブラウン粒子の速度として導入され、今では平均へ引き戻されるあらゆるノイズを含む量に使われています。

試す：左の金色の点をドラッグするとずれが変わります。

時間 \(\tau\) の間の解は \(X_{t+\tau}=e^{-\theta\tau}X_t+\varepsilon\) で、\(\varepsilon\) は分散 \(\tfrac{\sigma^2}{2\theta}(1-e^{-2\theta\tau})\) の正規分布に従い、過去から独立です。ここから3つの事実が導かれます。定常分布は分散 \(\sigma^2/2\theta\) の正規分布で、青緑の帯で示しています。ずれ \(\tau\) だけ離れた値の相関は \(e^{-\theta\tau}\) なので、過程は過去を指数関数的に忘れ、半減期は \(\ln2/\theta\) です。そして \(\Delta t\) ごとに標本化すると、ちょうど1次の自己回帰 \(X_{n+1}=aX_n+\varepsilon_n\)、\(a=e^{-\theta\Delta t}\) になります。ここでの経路はこの方法で生成しているので離散化の誤差はありません。

右図は200時間単位にわたるすべての組 \((X_t,X_{t+\tau})\) です。点の雲は楕円で、その回帰直線の傾きは \(e^{-\theta\tau}\) です。短いずれでは急で、ずれが大きくなると平らになり、雲は丸くなります。データに当てはめた破線の最小2乗直線は厳密な直線に沿い、引き戻しが速く経路に独立な区間が多いほどよく一致します。""",
 [('Ornstein–Uhlenbeck process','OU 過程',r"dX=-\theta X\,dt+\sigma\,dW"),
  ('Correlation at a lag','ずれの相関',r"\operatorname{Corr}(X_t,X_{t+\tau})=e^{-\theta\tau}"),
  ('Sampled process','標本化した過程',r"X_{n+1}=e^{-\theta\Delta t}X_n+\varepsilon_n")],
 r"With \(\theta=1\), \(\sigma=1\) and \(\tau=0.5\): the stationary variance is \(\tfrac12\), the correlation is \(e^{-0.5}\approx0.607\), and the half-life is \(\ln2\approx0.693\). Given \(X_t=1\), the best prediction of \(X_{t+0.5}\) is \(0.607\), with variance \(\tfrac12(1-e^{-1})\approx0.316\).",
 r"\(\theta=1\)、\(\sigma=1\)、\(\tau=0.5\) では、定常分散は \(\tfrac12\)、相関は \(e^{-0.5}\approx0.607\)、半減期は \(\ln2\approx0.693\) です。\(X_t=1\) のとき \(X_{t+0.5}\) の最良の予測は \(0.607\) で、その分散は \(\tfrac12(1-e^{-1})\approx0.316\) です。",
 r"This is the stationary process, started from its equilibrium distribution; experiment 3 shows the same equation started from a point. Sample statistics from one finite path fluctuate around the exact values.",
 r"これは平衡分布から出発させた定常な過程です。実験3は同じ方程式を1点から出発させたものです。有限な1本の経路から求めた標本統計量は、厳密な値のまわりでゆらぎます。",
 r'What is the correlation after one half-life?',r'半減期だけたった後の相関はいくつですか？',
 r"Exactly \(\tfrac12\), since \(e^{-\theta\cdot\ln2/\theta}=\tfrac12\).",r"ちょうど \(\tfrac12\) です。\(e^{-\theta\cdot\ln2/\theta}=\tfrac12\) だからです。",
 [p('theta',r'Mean reversion \(\theta\)',r'平均回帰の強さ \(\theta\)',.1,3,.05,1),p('sigma',r'Noise \(\sigma\)',r'ノイズ \(\sigma\)',.2,2,.05,1),p('lag',r'Lag \(\tau\)',r'ずれ \(\tau\)',0,3,.05,.5),p('seed','Random seed','乱数の種',1,50,1,17)]),
L('sp-bridge','6. Building Brownian motion: Lévy’s construction and the Brownian bridge','6. ブラウン運動を組み立てる：レヴィの構成とブラウン・ブリッジ',
 r"""Brownian motion can be constructed, not just simulated step by step. Fix the value \(b\) at time 1 and start with the straight line from \((0,0)\) to \((1,b)\). At each level, halve every interval and move its midpoint away from the average of the two ends by an independent normal kick of variance \(\Delta t/4\), where \(\Delta t\) is the length of the interval being halved.

Try: Drag the endpoint to move \(b\) and see the whole picture tilt while its spread stays the same; raise the level, or press Play to build it level by level, with the latest kicks drawn in orange.

Paul Lévy showed that this refinement converges uniformly to a continuous random path, which gives a direct proof that continuous Brownian paths exist. The variance \(\Delta t/4\) is not arbitrary: it is the variance of the midpoint of a Brownian path pinned at both ends of an interval of length \(\Delta t\), so every level is exact, not an approximation. The result is the Brownian bridge from 0 to \(b\): a Gaussian process with mean \(bt\), variance \(t(1-t)\) and covariance \(s(1-t)\) for \(s\le t\).

The right panel checks the variance at every dyadic time over 2000 independent bridges against \(t(1-t)\). Letting the endpoint itself be random, \(b\sim\mathcal N(0,1)\), turns the bridge back into Brownian motion, since \(t(1-t)+t^2=t\).""",
 r"""ブラウン運動は1歩ずつシミュレーションするだけでなく、組み立てることもできます。時刻 1 での値 \(b\) を固定し、\((0,0)\) から \((1,b)\) への直線から始めます。各段階で、すべての区間を半分にし、その中点を両端の平均から、分散 \(\Delta t/4\) の独立な正規分布の分だけ動かします。\(\Delta t\) は半分にされる区間の長さです。

試す：終点をドラッグして \(b\) を動かすと、全体が傾く一方で広がりは変わりません。段階を上げるか、再生ボタンで段階ごとに組み立ててください。最新の移動はオレンジで描きます。

ポール・レヴィは、この細分が連続なランダム経路に一様収束することを示しました。これは連続なブラウン経路が存在することの直接的な証明になります。分散 \(\Delta t/4\) は任意ではありません。長さ \(\Delta t\) の区間の両端で固定されたブラウン経路の中点の分散なので、どの段階も近似ではなく厳密です。こうして得られるのが 0 から \(b\) へのブラウン・ブリッジで、平均 \(bt\)、分散 \(t(1-t)\)、\(s\le t\) での共分散 \(s(1-t)\) のガウス過程です。

右図は、2000本の独立なブリッジについて各2進時刻での分散を \(t(1-t)\) と比べます。終点そのものを \(b\sim\mathcal N(0,1)\) とランダムにすると、\(t(1-t)+t^2=t\) なので、ブリッジはブラウン運動に戻ります。""",
 [('Midpoint kick','中点の移動',r"B_{\frac{s+t}2}=\tfrac12\big(B_s+B_t\big)+\sqrt{\tfrac{t-s}4}\,Z"),
  ('Variance of the bridge','ブリッジの分散',r"\operatorname{Var}W^{\text{br}}_t=t(1-t)")],
 r"Level 1 places the midpoint: \(B_{1/2}=\tfrac b2+\tfrac12Z\), variance \(\tfrac14=\tfrac12(1-\tfrac12)\). Level 2 places \(B_{1/4}=\tfrac12B_{1/2}+\sqrt{1/8}\,Z'\), whose variance is \(\tfrac14\cdot\tfrac14+\tfrac18=\tfrac3{16}=\tfrac14\cdot\tfrac34\), exactly \(t(1-t)\) at \(t=\tfrac14\).",
 r"段階1で中点を置きます。\(B_{1/2}=\tfrac b2+\tfrac12Z\) で、分散は \(\tfrac14=\tfrac12(1-\tfrac12)\) です。段階2で \(B_{1/4}=\tfrac12B_{1/2}+\sqrt{1/8}\,Z'\) を置くと、分散は \(\tfrac14\cdot\tfrac14+\tfrac18=\tfrac3{16}=\tfrac14\cdot\tfrac34\) で、\(t=\tfrac14\) でのちょうど \(t(1-t)\) です。",
 r"Between the constructed points the figure joins values by straight lines; the construction defines the path at dyadic times, and continuity extends it to all times in the limit.",
 r"図は構成した点の間を直線で結んでいます。構成は2進時刻での経路を定め、極限では連続性によってすべての時刻へ広がります。",
 r'Why does the variance of the bridge not depend on \(b\)?',r'ブリッジの分散が \(b\) によらないのはなぜですか？',
 r"The bridge to \(b\) is the bridge to 0 plus the straight line \(bt\), a deterministic shift that moves the mean but not the spread.",r"\(b\) へのブリッジは 0 へのブリッジに直線 \(bt\) を足したものです。決定論的なずらしなので、平均は動きますが広がりは変わりません。",
 [p('level','Level','段階',0,10,1,5),p('b',r'End value \(b\)',r'終点の値 \(b\)',-2,2,.05,.5),p('seed','Random seed','乱数の種',1,50,1,12)])])

add_expansion('solid-state-physics','Solid-state physics: waves in a crystal','固体物理：結晶の中の波','Tight-binding bands, band gaps from a periodic potential, and Brillouin zones.','強束縛近似のバンド・周期ポテンシャルが生むバンドギャップ・ブリルアンゾーンを扱います。','physics','Quantum mechanics and Fourier analysis','量子力学とフーリエ解析','David Tong · Solid State Physics (Cambridge lecture notes)','https://www.damtp.cam.ac.uk/user/tong/solidstate.html',[
L('tight-binding','1. Bands from hopping','1. 飛び移りから生まれるバンド',
 r"""An electron hops along a chain whose bonds alternate between strengths t₁ and t₂. Each Bloch wavevector k gives two energies, so the levels form two bands. Make the bonds unequal and a gap opens at the zone edge.

Try: Drag the gold point along the band to see the wave on the chain.""",
 r"""電子が、結合の強さが t₁ と t₂ で交互に変わる鎖に沿って飛び移ります。各ブロッホ波数 k に二つのエネルギーがあるので、準位は二本のバンドになります。結合を不均等にすると、ゾーン端にギャップが開きます。

試す：金色の点をバンドに沿ってドラッグし、鎖の上の波を見てください。""",
 [r"\begin{aligned}E_\pm(k)&=\pm\bigl|t_1+t_2e^{ika}\bigr|\\&=\pm\sqrt{t_1^2+t_2^2+2t_1t_2\cos ka}\end{aligned}"],
 r'At \(ka=\pm\pi\), \(E_\pm=\pm|t_1-t_2|\), so the gap is \(2|t_1-t_2|\). With \(t_1=t_2\) the gap closes and the chain is a single cosine band folded in half.',
 r'\(ka=\pm\pi\) では \(E_\pm=\pm|t_1-t_2|\) なので、ギャップは \(2|t_1-t_2|\) です。\(t_1=t_2\) ならギャップは閉じ、鎖は半分に折り返した一本の余弦バンドになります。',
 r'The model keeps only nearest-neighbor hopping and one orbital per site. Real band structures need more orbitals and longer-range terms.',
 r'このモデルは最近接の飛び移りと、各サイト一つの軌道だけを残しています。実際のバンド構造にはもっと多くの軌道と長距離の項が必要です。',
 'What is the group velocity at the zone edge?','ゾーン端での群速度はいくらですか？',
 r'Zero whenever \(t_1\ne t_2\): the bands are flat there, and the wave is a standing wave.',
 r'\(t_1\ne t_2\) なら 0 です。そこでバンドは平らになり、波は定在波です。',
 [p('t1','Hopping t₁','飛び移り t₁',0,2,0.05,1),p('t2','Hopping t₂','飛び移り t₂',0,2,0.05,0.5),p('k','Wavevector ka/π','波数 ka/π',-1,1,0.01,0.35)]),
L('kronig-penney','2. Band gaps from a periodic potential','2. 周期ポテンシャルが生むバンドギャップ',
 r"""A free electron can have any energy. Put it in a crystal of square barriers and whole intervals of energy become forbidden. The left view shows the allowed bands as strips over the potential; the right view shows the same bands as E(k).

Try: Raise the barriers and the bands narrow while the gaps widen.""",
 r"""自由電子はどんなエネルギーでもとれます。四角い障壁が並ぶ結晶に入れると、エネルギーの区間ごと禁止されるようになります。左はポテンシャルの上に許されたバンドを帯として、右は同じバンドを E(k) として示します。

試す：障壁を高くするとバンドは細くなり、ギャップは広がります。""",
 [('Band condition','バンドの条件',r"\begin{aligned}\cos ka={}&\cos\alpha b\,\cosh\beta c\\&{}+\frac{\beta^2-\alpha^2}{2\alpha\beta}\sin\alpha b\,\sinh\beta c\end{aligned}"),
  ('Wavenumbers','波数',r"\begin{aligned}\alpha&=\sqrt E\\\beta&=\sqrt{V_0-E}\end{aligned}")],
 r'Units with \(\hbar^2/2m=1\) and lattice constant \(a=b+c=1\). An energy is allowed exactly when the right side lies in \([-1,1]\); above the barrier \(\beta\) becomes imaginary and \(\cosh,\sinh\) turn into \(\cos,\sin\).',
 r'\(\hbar^2/2m=1\)、格子定数 \(a=b+c=1\) の単位です。右辺が \([-1,1]\) に入るときに限りエネルギーは許されます。障壁より上では \(\beta\) が虚数になり、\(\cosh,\sinh\) は \(\cos,\sin\) に変わります。',
 r'Even above the barrier top, gaps persist: every periodic potential opens gaps at the zone boundaries, though high gaps become narrow.',
 r'障壁の頂上より上でもギャップは残ります。どんな周期ポテンシャルもゾーン境界でギャップを開きますが、高い所のギャップは狭くなります。',
 'Where in k do the gaps open?','ギャップは k のどこで開きますか？',
 r'At the zone boundary \(ka=\pm\pi\) (and at \(k=0\) for higher bands), where Bragg reflection mixes \(k\) with \(k-2\pi/a\).',
 r'ゾーン境界 \(ka=\pm\pi\)（高いバンドでは \(k=0\) も）です。そこではブラッグ反射が \(k\) と \(k-2\pi/a\) を混ぜます。',
 [p('v0','Barrier height V₀','障壁の高さ V₀',0,60,0.5,20),p('width','Barrier width c','障壁の幅 c',0.05,0.5,0.01,0.2),p('energy','Probe energy E','調べるエネルギー E',0.2,45,0.1,12)]),
L('brillouin','3. Reciprocal lattice and Brillouin zones','3. 逆格子とブリルアンゾーン',
 r"""Drag the second lattice vector. The reciprocal lattice rotates and stretches with it, and the Brillouin zones are recomputed: the n-th zone is the set of wavevectors for which the origin is the n-th nearest reciprocal lattice point. The zones fragment into shards, yet every zone has exactly the same area.

Try: Drag the second lattice vector and compare the shapes and the areas of the zones.""",
 r"""二本目の格子ベクトルをドラッグしてください。逆格子もそれに合わせて回転・伸縮し、ブリルアンゾーンが計算し直されます。第 n ゾーンとは、原点が n 番目に近い逆格子点となる波数の集合です。ゾーンは破片に分かれますが、どのゾーンの面積もまったく同じです。

試す：二本目の格子ベクトルをドラッグして、各ゾーンの形と面積を比べてください。""",
 [('Reciprocal lattice','逆格子',r"\mathbf a_i\cdot\mathbf b_j=2\pi\,\delta_{ij}"),
  ('Area of every zone','各ゾーンの面積',r"|\mathrm{BZ}_n|=\frac{(2\pi)^2}{|\mathbf a_1\times\mathbf a_2|}")],
 r'At a 60° angle with equal lengths the lattice is hexagonal and the first zone is a regular hexagon; at 90° it is a square.',
 r'長さが等しく角度が 60° なら格子は六方で、第一ゾーンは正六角形になります。90° なら正方形です。',
 r'Zone areas are computed by counting pixels in the plotted window, so high zones that leave the window are reported only approximately.',
 r'ゾーンの面積は描画範囲の画素を数えて計算するので、範囲からはみ出す高次のゾーンは近似的な値になります。',
 'Why do all zones have equal area?','なぜすべてのゾーンの面積が等しいのですか？',
 'Translating the pieces of any zone by reciprocal lattice vectors reassembles exactly one copy of the first zone.',
 'どのゾーンの破片も逆格子ベクトルで平行移動すれば、ちょうど一つの第一ゾーンに組み直せるからです。',
 [p('len','Length of a₂','a₂ の長さ',0.6,1.6,0.01,1),p('ang','Angle between a₁ and a₂ (degrees)','a₁ と a₂ のなす角（度）',40,140,1,60),p('zones','Zones shown','表示するゾーン数',1,8,1,6)])])

add_expansion('control-theory','Control theory: feedback, poles, and stability','制御理論：フィードバック・極・安定性',r"""Control theory designs inputs that make a dynamical system do what we want despite uncertainty and disturbances. Its central device is feedback: measure the output, compare it with the goal, and act on the difference.

For a linear system the behavior is governed by the poles of its transfer function \(H(s)\), the roots of the characteristic polynomial. Poles in the left half-plane give decaying responses, poles in the right half-plane growing ones, and feedback moves them.

Classical design works in the frequency domain, where the Nyquist criterion reads closed-loop stability off the open-loop curve and the gain and phase margins measure how close a loop is to oscillation. Modern control writes the system in state space, \(\dot x=Ax+Bu\), \(y=Cx\), and asks which states the input can reach (controllability) and which the output reveals (observability). Optimal control then chooses the feedback \(u=-Kx\) that minimizes a quadratic cost; this linear quadratic regulator takes its gain from an algebraic Riccati equation.

The experiments drag poles over the \(s\)-plane, tune a PID controller, trace Bode and Nyquist diagrams, test controllability and observability with Gramians, design an LQR for a mass pushed by a force, and balance an inverted pendulum on a cart.""",r"""制御理論は、不確かさや外乱があっても動的システムを思いどおりに動かす入力を設計します。中心にある仕組みはフィードバックです。出力を測り、目標と比べ、その差に応じて操作します。

線形システムのふるまいは伝達関数 \(H(s)\) の極、つまり特性多項式の根で決まります。左半平面の極は減衰する応答を、右半平面の極は増大する応答を生み、フィードバックはその極を動かします。

古典的な設計は周波数領域で行い、ナイキスト判定は開ループの曲線から閉ループの安定性を読み取り、ゲイン余裕と位相余裕はループが振動にどれだけ近いかを測ります。現代制御は系を状態空間 \(\dot x=Ax+Bu\)、\(y=Cx\) で書き、入力がどの状態に到達できるか（可制御性）、出力がどの状態を明らかにするか（可観測性）を問います。最適制御は二次のコストを最小にするフィードバック \(u=-Kx\) を選びます。この線形二次レギュレータは、ゲインを代数リカッチ方程式から得ます。

実験では、\(s\) 平面上で極をドラッグし、PID 制御器を調整し、ボード線図とナイキスト線図を描き、グラミアンで可制御性と可観測性を調べ、力で押される質点の LQR を設計し、台車の上の倒立振子を立てます。""",'applications','Dynamical systems and complex analysis','力学系と複素解析','Åström and Murray · Feedback Systems (FBSwiki)','https://fbswiki.org/wiki/index.php/Feedback_Systems:_An_Introduction_for_Scientists_and_Engineers',[
L('poles','1. Poles decide the response','1. 極が応答を決める',
 r"""A linear system responds to inputs through its transfer function \(H(s)\), and the shape of every response is set by the poles, the values of \(s\) where \(H\) blows up. A second-order system has a pair of complex conjugate poles \(\sigma\pm i\omega\).

Try: Drag the upper pole; its mirror image follows, because a physical system has real coefficients.

Each pole contributes a term \(e^{(\sigma+i\omega)t}\) to the response, so the real part \(\sigma\) sets how fast oscillations decay or grow, and the imaginary part \(\omega\) sets how fast they oscillate. Moving the pole left makes the step response settle faster, moving it up makes it ring faster, and crossing into the right half-plane turns decay into exponential growth, which is instability.

The 3D view shows why poles carry their name: \(\lvert H(s)\rvert\) rises without bound at each one, lifting the surface like a tent pole. The profile of the surface along the imaginary axis is the frequency response \(\lvert H(i\omega)\rvert\), the factor by which the system scales a sinusoid of frequency \(\omega\), and as a pole approaches the axis this profile grows a sharp resonance peak. The steady-state gain is normalized to one, so every stable response climbs toward \(1\).""",
 r"""線形システムは伝達関数 \(H(s)\) を通して入力に応答し、どの応答の形も極、つまり \(H\) が無限大になる \(s\) の値で決まります。二次系には互いに共役な一対の複素数の極 \(\sigma\pm i\omega\) があります。

試す：上の極をドラッグしてください。物理的な系の係数は実数なので、鏡像の極もついてきます。

各極は応答に項 \(e^{(\sigma+i\omega)t}\) を与えるので、実部 \(\sigma\) は振動がどれだけ速く減衰または増大するかを、虚部 \(\omega\) はどれだけ速く振動するかを決めます。極を左へ動かすとステップ応答は速く落ち着き、上へ動かすと速く振動し、右半平面へ入ると減衰が指数的な増大に変わります。これが不安定です。

3D の図は極という名前の由来を示します。\(\lvert H(s)\rvert\) はそれぞれの極で限りなく大きくなり、テントの支柱のように曲面を持ち上げます。虚軸に沿った曲面の断面が周波数応答 \(\lvert H(i\omega)\rvert\) で、系が周波数 \(\omega\) の正弦波を何倍にするかを表します。極が虚軸に近づくと、この断面に鋭い共振のピークが育ちます。定常ゲインは 1 に正規化しているので、安定な応答はどれも \(1\) に向かって上がっていきます。""",
 [('Transfer function','伝達関数',r"H(s)=\frac{\sigma^2+\omega^2}{(s-\sigma)^2+\omega^2}"),
  ('Step response','ステップ応答',r"y(t)=1-e^{\sigma t}\Bigl(\cos\omega t-\frac{\sigma}{\omega}\sin\omega t\Bigr)")],
 r"Poles at \(-1\pm2i\) have \(\sigma=-1\) and \(\omega=2\). The envelope decays like \(e^{-t}\), the oscillation has period \(2\pi/2\approx3.14\), and the overshoot is \(e^{\pi\sigma/\omega}=e^{-\pi/2}\approx0.21\): the step response peaks at about \(1.21\) at \(t=\pi/\omega\approx1.57\).",
 r"極 \(-1\pm2i\) では \(\sigma=-1\)、\(\omega=2\) です。包絡線は \(e^{-t}\) のように減衰し、振動の周期は \(2\pi/2\approx3.14\)、オーバーシュートは \(e^{\pi\sigma/\omega}=e^{-\pi/2}\approx0.21\) です。ステップ応答は \(t=\pi/\omega\approx1.57\) でおよそ \(1.21\) の最大値に達します。",
 r'The steady-state gain is normalized to one. Real systems have zeros and more poles, which change the shape but not the rule that right-half-plane poles mean instability.',
 r'定常ゲインは 1 に正規化しています。実際の系には零点や他の極があり形は変わりますが、右半平面の極が不安定を意味するという規則は変わりません。',
 'Which pole positions give the same overshoot?','どの極の位置が同じオーバーシュートを与えますか？',
 r'Every pole on the same ray from the origin, since the overshoot \(e^{\pi\sigma/\omega}\) depends only on \(\sigma/\omega\).',
 r'原点から出る同じ半直線上のすべての極です。オーバーシュート \(e^{\pi\sigma/\omega}\) は \(\sigma/\omega\) だけで決まるからです。',
 [p('sigma',r'Real part \(\sigma\)',r'実部 \(\sigma\)',-3,1,0.05,-0.8),p('omega',r'Imaginary part \(\omega\)',r'虚部 \(\omega\)',0,6,0.05,2.5)]),
L('pid','2. PID feedback','2. PID フィードバック',
 r"""A proportional, integral and derivative controller is the workhorse of feedback: \(u=K_pe+K_i\int e\,dt-K_d\dot y\), where \(e=r-y\) is the error between the set-point \(r\) and the output \(y\). The proportional term pushes against the present error, the integral term against the accumulated past, and the derivative term against the predicted future.

Try: Set \(K_i=0\) and watch the disturbance leave a permanent error, then raise \(K_i\) a little and watch the error disappear.

Here a sluggish third-order plant \(G(s)=1/(s+1)^3\) must follow a unit step in its set-point, and at \(t=15\) a constant load disturbance hits its input. Tune the three gains. With \(K_i=0\) the disturbance leaves a permanent error, because a proportional controller needs a nonzero error to produce the force that cancels the load; any \(K_i>0\) that keeps the loop stable removes it, since the integral keeps growing until the error is zero. Too much proportional gain makes the loop ring and, beyond a limit, go unstable; the derivative term adds damping and lets the gain go higher.

The small plot shows the four closed-loop poles, the roots of the quartic below, so you can see why a tuning rings or diverges: a pole near the imaginary axis means a slowly decaying oscillation, and a pole across it means growth.""",
 r"""比例・積分・微分制御器はフィードバックの主力です。\(u=K_pe+K_i\int e\,dt-K_d\dot y\) で、\(e=r-y\) は目標値 \(r\) と出力 \(y\) の誤差です。比例項は現在の誤差に、積分項は積み重なった過去に、微分項は予測される未来に逆らって押します。

試す：\(K_i=0\) にして外乱が恒久的な誤差を残す様子を見てから、\(K_i\) を少し上げて誤差が消えることを確かめてください。

ここでは鈍い三次のプラント \(G(s)=1/(s+1)^3\) が目標値の単位ステップに追従しなければならず、\(t=15\) で入力に一定の負荷外乱が加わります。3つのゲインを調整してください。\(K_i=0\) では外乱が恒久的な誤差を残します。比例制御器は負荷を打ち消す力を出すのに0でない誤差を必要とするからです。ループが安定である限り、\(K_i>0\) ならどんな値でもこの誤差は消えます。誤差が0になるまで積分が増え続けるからです。比例ゲインが大きすぎるとループは振動し、限界を超えると不安定になります。微分項は減衰を加え、ゲインをより高くできるようにします。

小さな図は閉ループの4つの極、つまり下の四次式の根を示すので、ある調整がなぜ振動したり発散したりするのかが分かります。虚軸に近い極はゆっくり減衰する振動を、虚軸を越えた極は増大を意味します。""",
 [('Controller','制御器',r"u=K_pe+K_i\!\int e\,dt-K_d\dot y"),
  ('Plant','プラント',r"G(s)=\frac1{(s+1)^3}"),
  ('Closed-loop poles','閉ループの極',r"\begin{aligned}&s^4+3s^3+(3+K_d)s^2\\&\quad{}+(1+K_p)s+K_i=0\end{aligned}")],
 r"With \(K_i=K_d=0\) the closed loop is \(s^3+3s^2+3s+1+K_p\). Routh's test says it is stable when \(3\cdot3>1+K_p\), that is \(K_p<8\). At \(K_p=8\) two poles sit on the imaginary axis at \(\pm i\sqrt3\), and the loop oscillates with period \(2\pi/\sqrt3\approx3.6\).",
 r"\(K_i=K_d=0\) のとき閉ループは \(s^3+3s^2+3s+1+K_p\) です。ラウスの判定法によれば、安定なのは \(3\cdot3>1+K_p\)、つまり \(K_p<8\) のときです。\(K_p=8\) では2つの極が虚軸上の \(\pm i\sqrt3\) にあり、ループは周期 \(2\pi/\sqrt3\approx3.6\) で振動します。",
 r'The derivative acts on the measurement, not on the error, so a set-point step does not cause a derivative kick. Actuator limits are not modeled.',
 r'微分は誤差ではなく測定値にかけているので、目標値のステップで微分キックは起きません。アクチュエータの制限はモデル化していません。',
 'Why can too much gain destabilize a stable plant?','なぜゲインが大きすぎると安定なプラントが不安定になるのですか？',
 r'The plant lags by up to \(270^\circ\); at the frequency where the lag reaches \(180^\circ\), enough gain turns negative feedback into positive feedback.',
 r'プラントの位相遅れは最大 \(270^\circ\) に達します。遅れが \(180^\circ\) になる周波数で十分なゲインがあると、負帰還が正帰還に変わります。',
 [p('kp',r'Proportional gain \(K_p\)',r'比例ゲイン \(K_p\)',0,6,0.05,1.5),p('ki',r'Integral gain \(K_i\)',r'積分ゲイン \(K_i\)',0,3,0.05,0.6),p('kd',r'Derivative gain \(K_d\)',r'微分ゲイン \(K_d\)',0,4,0.05,1)]),
L('bode-nyquist','3. Bode and Nyquist','3. ボード線図とナイキスト線図',
 r"""The loop transfer function \(L(s)\) is what a signal meets on one trip around the feedback loop, and the closed loop \(L/(1+L)\) is unstable exactly when \(1+L(s)\) has a zero in the right half-plane. Nyquist's idea is to decide this from \(L\) alone, by following \(L(i\omega)\) as \(\omega\) runs over all frequencies.

Try: Raise the gain or add delay and watch when the curve wraps around \(-1\).

The figure traces this loop two ways: as gain and phase against frequency (the Bode plot), and as a single curve in the complex plane (the Nyquist plot). By the argument principle, the number \(N\) of clockwise encirclements of \(-1\) equals \(Z-P\), where \(Z\) counts closed-loop and \(P\) open-loop poles in the right half-plane. This plant is stable, so \(P=0\), and the closed loop is stable exactly when the curve does not encircle \(-1\).

Raise the gain or add delay. The curve wraps around \(-1\) exactly when the Bode plot shows a gain above \(1\) at the frequency where the phase reaches \(-180^\circ\): a signal that comes back inverted and amplified feeds itself.

The gain margin is how far the gain could rise before that happens, and the phase margin is how much extra lag the loop could take at the frequency where the gain is \(1\). Delay is the classic enemy, because it adds lag \(\omega\tau\) without changing the gain.""",
 r"""ループ伝達関数 \(L(s)\) は信号がフィードバックループを一周するときに受けるもので、閉ループ \(L/(1+L)\) が不安定になるのは、\(1+L(s)\) が右半平面に零点をもつときにちょうど一致します。ナイキストの発想は、\(\omega\) をすべての周波数にわたって動かしながら \(L(i\omega)\) をたどり、\(L\) だけからこれを判定することです。

試す：ゲインを上げたり遅れを加えたりして、曲線がいつ \(-1\) を囲むかを見てください。

図はこのループを二通りに描きます。周波数に対するゲインと位相（ボード線図）と、複素平面上の一本の曲線（ナイキスト線図）です。偏角の原理により、\(-1\) を時計回りに囲む回数 \(N\) は \(Z-P\) に等しくなります。\(Z\) は閉ループの、\(P\) は開ループの右半平面の極の数です。このプラントは安定なので \(P=0\) で、閉ループが安定なのは曲線が \(-1\) を囲まないときにほかなりません。

ゲインを上げたり遅れを加えたりしてください。曲線が \(-1\) を囲むのは、ボード線図で位相が \(-180^\circ\) に達する周波数のゲインが \(1\) を超えるときとちょうど同じです。反転して増幅されて戻ってきた信号は、自分自身を養うからです。

ゲイン余裕はそうなるまでにゲインをどれだけ上げられるか、位相余裕はゲインが \(1\) になる周波数でループがあとどれだけ遅れに耐えられるかです。遅れはゲインを変えずに位相遅れ \(\omega\tau\) を加えるので、典型的な敵です。""",
 [('Loop transfer function','ループ伝達関数',r"L(i\omega)=\frac{K\,e^{-i\omega\tau}}{(1+i\omega)^3}"),
  ('Nyquist criterion','ナイキスト判定',r"Z=N+P,\quad P=0")],
 r'With no delay the phase crosses \(-180^\circ\) at \(\omega=\sqrt3\), where \(|L|=K/8\): the gain margin is \(8/K\), so \(K=8\) is the edge of stability.',
 r'遅れがないとき位相は \(\omega=\sqrt3\) で \(-180^\circ\) を横切り、そこで \(|L|=K/8\) です。ゲイン余裕は \(8/K\) なので、\(K=8\) が安定の境界です。',
 r'This plant is itself stable, so the simple no-encirclement rule applies. An unstable plant needs the full Nyquist criterion with counted encirclements.',
 r'このプラント自体は安定なので、囲まないという簡単な規則が使えます。不安定なプラントには、囲む回数を数える完全なナイキスト判定が必要です。',
 'Why does delay spiral the Nyquist curve?','なぜ遅れはナイキスト曲線を渦巻きにするのですか？',
 r'Delay adds phase \(-\omega\tau\) without changing gain, so as \(\omega\) grows the curve keeps winding while its radius shrinks.',
 r'遅れはゲインを変えずに位相 \(-\omega\tau\) を加えるので、\(\omega\) が増えると曲線は半径を縮めながら回り続けます。',
 [p('gain',r'Loop gain \(K\)',r'ループゲイン \(K\)',0.5,12,0.1,4),p('delay',r'Delay \(\tau\)',r'遅れ \(\tau\)',0,2,0.02,0)]),
L('ct-state-space','4. State space: controllability and observability','4. 状態空間：可制御性と可観測性',
 r"""In state space a linear system is written \(\dot x=Ax+Bu\), \(y=Cx\): the state \(x\) collects everything needed to predict the future, \(u\) is the input we choose and \(y\) is what we measure. Here \(x\) has two components and \(A=\begin{pmatrix}-1&0.8\\0&-2\end{pmatrix}\), with eigenvalues \(-1\) and \(-2\); the dashed lines are its eigenvector directions, the two modes of the system.

Try: Drag \(B\) onto an eigenvector line and watch the ellipse collapse; drag \(C^{\mathsf T}\) perpendicular to one and watch the observability curve open into two parallel lines.

Controllability asks whether the input can steer the state anywhere. Kalman's test is the rank of \([B\ \ AB]\): the input pushes along \(B\), the dynamics turn that push toward \(AB\), and if the two are parallel the state can never leave their line. That happens exactly when \(B\) lies along an eigenvector, so that the input excites only one mode.

The controllability Gramian \(W_c=\int_0^\infty e^{At}BB^{\mathsf T}e^{A^{\mathsf T}t}\,dt\) says more than yes or no: the states reachable with unit input energy fill the ellipse \(x^{\mathsf T}W_c^{-1}x\le1\), and a thin ellipse means that some directions cost enormous effort.

Observability is the mirror question: can the initial state be recovered from the output? The test is the rank of \(\begin{bmatrix}C\\CA\end{bmatrix}\), and it fails when \(C\) is perpendicular to an eigenvector, because that mode then moves without ever appearing in \(y\).""",
 r"""状態空間では線形システムを \(\dot x=Ax+Bu\)、\(y=Cx\) と書きます。状態 \(x\) は未来を予測するのに必要なすべてを集めたもの、\(u\) は私たちが選ぶ入力、\(y\) は測る量です。ここでは \(x\) は2成分で、\(A=\begin{pmatrix}-1&0.8\\0&-2\end{pmatrix}\) の固有値は \(-1\) と \(-2\) です。破線はその固有ベクトルの方向、つまり系の2つのモードです。

試す：\(B\) を固有ベクトルの直線に重ねると楕円がつぶれ、\(C^{\mathsf T}\) を固有ベクトルと直交させると可観測性の曲線が2本の平行線に開きます。

可制御性は、入力で状態をどこへでも導けるかを問います。カルマンの判定は \([B\ \ AB]\) の階数です。入力は \(B\) の方向に押し、系の動きがその押しを \(AB\) の方向へ曲げます。2つが平行なら、状態はその直線から決して出られません。これは \(B\) が固有ベクトルの方向にあり、入力が1つのモードしか励起しないときにちょうど起こります。

可制御性グラミアン \(W_c=\int_0^\infty e^{At}BB^{\mathsf T}e^{A^{\mathsf T}t}\,dt\) は可否以上のことを教えます。エネルギー1の入力で到達できる状態は楕円 \(x^{\mathsf T}W_c^{-1}x\le1\) を埋め、細い楕円はある方向に莫大な労力がかかることを意味します。

可観測性はその鏡像の問いで、出力から初期状態を復元できるかを問います。判定は \(\begin{bmatrix}C\\CA\end{bmatrix}\) の階数で、\(C\) が固有ベクトルと直交すると成り立ちません。そのモードは \(y\) に一度も現れずに動くからです。""",
 [('Controllability','可制御性',r"\operatorname{rank}[B\ \ AB]=2"),
  ('Observability','可観測性',r"\operatorname{rank}\begin{bmatrix}C\\CA\end{bmatrix}=2"),
  ('Controllability Gramian','可制御性グラミアン',r"AW_c+W_cA^{\mathsf T}+BB^{\mathsf T}=0")],
 r"Take \(B=(1,0)\), along the eigenvector of \(-1\). Then \(AB=(-1,0)\) is parallel to \(B\), \(\det[B\ \ AB]=0\), and the input can only move \(x_1\): starting from rest, \(x_2\) stays \(0\) forever. Turn \(B\) to \((0,1)\) instead. Now \(AB=(0.8,-2)\) and \(\det[B\ \ AB]=0\cdot(-2)-1\cdot0.8=-0.8\neq0\), so the system is controllable.",
 r"\(B=(1,0)\) を固有値 \(-1\) の固有ベクトルの方向に取ります。すると \(AB=(-1,0)\) は \(B\) と平行で \(\det[B\ \ AB]=0\) となり、入力は \(x_1\) しか動かせません。静止状態から始めると \(x_2\) はずっと \(0\) のままです。代わりに \(B\) を \((0,1)\) に向けると、\(AB=(0.8,-2)\)、\(\det[B\ \ AB]=0\cdot(-2)-1\cdot0.8=-0.8\neq0\) なので系は可制御です。",
 r"Both sets are rescaled to fit the figure: the reachable ellipse is drawn \(1.7\) times larger and the observability curve at a quarter of its size; their shapes and directions are exact. The rank tests are all or nothing, while the Gramians show how close a system is to losing the property, which is what matters in practice.",
 r"どちらの集合も図に収まるように縮尺を変えています。到達可能な楕円は \(1.7\) 倍に、可観測性の曲線は四分の一の大きさで描いていますが、形と向きは正確です。階数の判定は可か否かしか言いませんが、グラミアンは系がその性質を失うのにどれだけ近いかを示し、実際にはそれが重要です。",
 r'Why can an input along an eigenvector reach only that line?',r'固有ベクトルの方向の入力がその直線にしか到達できないのはなぜですか？',
 r'Because \(A\) maps that line to itself: if \(B=v\) with \(Av=\lambda v\), then \(e^{At}B=e^{\lambda t}v\) stays on the line, so every reachable state \(\int_0^t e^{A(t-\tau)}Bu(\tau)\,d\tau\) is a multiple of \(v\).',
 r'\(A\) がその直線を自分自身に写すからです。\(Av=\lambda v\) となる \(B=v\) なら \(e^{At}B=e^{\lambda t}v\) は直線上にとどまるので、到達できる状態 \(\int_0^t e^{A(t-\tau)}Bu(\tau)\,d\tau\) はすべて \(v\) の倍数です。',
 [p('beta',r'Direction of \(B\) (degrees)',r'\(B\) の向き（度）',0,180,1,30),p('gamma',r'Direction of \(C^{\mathsf T}\) (degrees)',r'\(C^{\mathsf T}\) の向き（度）',0,180,1,150)]),
L('ct-lqr','5. The linear quadratic regulator','5. 線形二次レギュレータ（LQR）',
 r"""Instead of placing poles by hand, the linear quadratic regulator chooses the feedback that is best for a stated cost. For \(\dot x=Ax+Bu\) it minimizes \(J=\int_0^\infty\bigl(x^{\mathsf T}Qx+Ru^2\bigr)\,dt\), where \(Q\) says how much state errors hurt and \(R\) how much control effort costs.

Try: Raise \(q\) to demand a faster return at the price of larger forces, add \(q_v\) to slow it down, and drag the starting state.

The answer is linear state feedback \(u=-Kx\) with \(K=R^{-1}B^{\mathsf T}P\), where \(P\) solves the algebraic Riccati equation, and the minimum cost from a start \(x_0\) is exactly \(x_0^{\mathsf T}Px_0\). That quadratic form is a Lyapunov function: it decreases along every closed-loop trajectory, which is why the path in the phase plane crosses each ellipse \(x^{\mathsf T}Px=c\) inward, and why the loop is guaranteed to be stable.

The example is the simplest mechanical system, a mass pushed by a force, \(\ddot x=u\), with running cost \(qx^2+q_v\dot x^2+u^2\). Its Riccati equation can be solved by hand, giving \(K_1=\sqrt q\) and \(K_2=\sqrt{q_v+2\sqrt q}\). With \(q_v=0\) the damping ratio is \(1/\sqrt2\) for every \(q\): the optimum is never sluggish and never ringing. The readout compares \(x_0^{\mathsf T}Px_0\) with the cost added up along the simulated path.""",
 r"""線形二次レギュレータは、極を手で配置する代わりに、与えたコストに対して最良のフィードバックを選びます。\(\dot x=Ax+Bu\) に対して \(J=\int_0^\infty\bigl(x^{\mathsf T}Qx+Ru^2\bigr)\,dt\) を最小にします。\(Q\) は状態の誤差がどれだけ痛いかを、\(R\) は制御の労力がどれだけ高くつくかを表します。

試す：\(q\) を上げると、より大きな力と引き換えに速い復帰を求めることになり、\(q_v\) を加えると動きが穏やかになります。始めの状態もドラッグしてください。

答えは線形の状態フィードバック \(u=-Kx\)、\(K=R^{-1}B^{\mathsf T}P\) で、\(P\) は代数リカッチ方程式の解です。始点 \(x_0\) からの最小コストはちょうど \(x_0^{\mathsf T}Px_0\) です。この二次形式はリャプノフ関数で、閉ループのどの軌道に沿っても減少します。だから相平面の経路はどの楕円 \(x^{\mathsf T}Px=c\) も内向きに横切り、ループの安定性が保証されます。

例は最も簡単な力学系、力で押される質点 \(\ddot x=u\) で、時々刻々のコストは \(qx^2+q_v\dot x^2+u^2\) です。そのリカッチ方程式は手で解けて、\(K_1=\sqrt q\)、\(K_2=\sqrt{q_v+2\sqrt q}\) となります。\(q_v=0\) では、どの \(q\) でも減衰比は \(1/\sqrt2\) です。最適解は鈍すぎることも振動することもありません。読み取り欄では \(x_0^{\mathsf T}Px_0\) と、シミュレーションの経路に沿って足し上げたコストを比べます。""",
 [('Optimal feedback','最適フィードバック',r"\begin{aligned}u&=-Kx\\K&=R^{-1}B^{\mathsf T}P\end{aligned}"),
  ('Riccati equation','リカッチ方程式',r"A^{\mathsf T}P+PA-PBR^{-1}B^{\mathsf T}P+Q=0")],
 r"With \(q=4\) and \(q_v=0\): \(K_1=2\) and \(K_2=\sqrt{2\cdot2}=2\), so the closed loop is \(s^2+2s+2\), with poles \(-1\pm i\) and damping \(1/\sqrt2\). Starting from \(x_0=1\) at rest, the minimum cost is \(P_{11}=K_1K_2=4\).",
 r"\(q=4\)、\(q_v=0\) では \(K_1=2\)、\(K_2=\sqrt{2\cdot2}=2\) なので閉ループは \(s^2+2s+2\) で、極は \(-1\pm i\)、減衰比は \(1/\sqrt2\) です。静止した \(x_0=1\) から始めると、最小コストは \(P_{11}=K_1K_2=4\) です。",
 r"Optimal means optimal for this cost: the weights are a design choice. LQR also assumes that the whole state is measured; with only some outputs it is paired with an observer such as a Kalman filter, which works only if the system is observable.",
 r"最適とはこのコストに対して最適という意味で、重みは設計者の選択です。また LQR は状態全体が測れることを前提にしています。一部の出力しかないときはカルマンフィルタのような観測器と組み合わせますが、それが働くのは系が可観測なときだけです。",
 r'Why does the trajectory cross every level set of \(x^{\mathsf T}Px\) inward?',r'軌道が \(x^{\mathsf T}Px\) のどの等高線も内向きに横切るのはなぜですか？',
 r'Along the closed loop \(\tfrac{d}{dt}\,x^{\mathsf T}Px=-\bigl(x^{\mathsf T}Qx+Ru^2\bigr)\le0\): the cost still to come can only fall, and it falls by exactly the running cost.',
 r'閉ループに沿って \(\tfrac{d}{dt}\,x^{\mathsf T}Px=-\bigl(x^{\mathsf T}Qx+Ru^2\bigr)\le0\) だからです。残りのコストは減るだけで、減る量はちょうどその時点のコストです。',
 [p('logq',r'Position weight \(\log_{10}q\)',r'位置の重み \(\log_{10}q\)',-1,2,0.05,0),p('qv',r'Velocity weight \(q_v\)',r'速度の重み \(q_v\)',0,4,0.1,0),p('x0',r'Initial position \(x_0\)',r'初期位置 \(x_0\)',-2,2,0.05,1.5),p('v0',r'Initial velocity \(\dot x_0\)',r'初期速度 \(\dot x_0\)',-2,2,0.05,0)]),
L('ct-cart-pole','6. Balancing an inverted pendulum on a cart','6. 台車の上の倒立振子を立てる',
 r"""A pole balanced on a cart is the standard test of feedback: left alone it falls, and the only way to keep it up is to move the cart under it, as when you balance a broom on your hand. The cart has mass \(M=1\) kg, the pole is a mass \(m=0.25\) kg on a light rod of length \(\ell=0.5\) m, and a motor pushes the cart with a force \(u\).

Try: Drag the bob to set the starting tilt and press Play.

Near upright, with a small tilt \(\theta\), the equations linearize to \(\ddot x=(u-mg\theta)/M\) and \(\ell\ddot\theta=g\theta-\ddot x\). The upright position has an unstable pole at \(+\sqrt{(M+m)g/(M\ell)}\approx4.95\ \mathrm{s}^{-1}\), so without control a small tilt grows by a factor \(e\) about every \(0.2\) s.

The state is \((x,\dot x,\theta,\dot\theta)\), the linearization is controllable, and an LQR with weights on cart position and tilt and a control cost \(R\) gives the gain \(K\) in \(u=-Kx\). The simulation then uses the full nonlinear equations, not the linearization.

Notice the counterintuitive first move: to recover a pole that leans right, the cart first accelerates to the right, getting under the pole, before it brings both back to the middle. A cheap controller (small \(R\)) acts hard and fast; an expensive one (large \(R\)) pushes gently and lets the cart wander further. Switch the controller off and the pendulum falls.""",
 r"""台車の上で棒を立てることはフィードバックの標準的な試験です。放っておくと棒は倒れ、立て続ける唯一の方法は、手のひらでほうきを立てるときのように台車を棒の下へ動かすことです。台車の質量は \(M=1\) kg、棒は長さ \(\ell=0.5\) m の軽い棒の先についた質量 \(m=0.25\) kg のおもりで、モーターが力 \(u\) で台車を押します。

試す：おもりをドラッグして最初の傾きを決め、再生を押してください。

直立に近く傾き \(\theta\) が小さいとき、運動方程式は \(\ddot x=(u-mg\theta)/M\)、\(\ell\ddot\theta=g\theta-\ddot x\) と線形化されます。直立状態には \(+\sqrt{(M+m)g/(M\ell)}\approx4.95\ \mathrm{s}^{-1}\) に不安定な極があり、制御しなければ小さな傾きはおよそ \(0.2\) s ごとに \(e\) 倍になります。

状態は \((x,\dot x,\theta,\dot\theta)\) で、線形化した系は可制御です。台車の位置と傾きに重みをかけ、制御コストを \(R\) とした LQR から、\(u=-Kx\) のゲイン \(K\) が得られます。シミュレーションは線形化ではなく、非線形の方程式そのものを使います。

直観に反する最初の動きに注目してください。右に傾いた棒を立て直すには、台車はまず右へ加速して棒の下に入り、それから両方を中央へ戻します。安い制御器（\(R\) が小さい）は強く速く動き、高い制御器（\(R\) が大きい）は穏やかに押して台車を遠くまで動かします。制御を切ると振子は倒れます。""",
 [('Cart','台車',r"\begin{aligned}&(M+m)\ddot x+m\ell\ddot\theta\cos\theta\\&\quad{}-m\ell\dot\theta^2\sin\theta=u\end{aligned}"),
  ('Pole','棒',r"\ell\ddot\theta+\ddot x\cos\theta=g\sin\theta")],
 r"Without control the linearization has poles \(0,0,\pm4.95\). With \(R=0.1\) the LQR gain is about \(K=(-3.16,\ -4.33,\ -41.4,\ -8.47)\), so a tilt of \(0.1\) rad alone calls for a push of about \(4.1\) N toward the lean. Starting from \(12^\circ\), the cart travels about \(0.36\) m and the pole is upright again within a few seconds.",
 r"制御がないとき、線形化した系の極は \(0,0,\pm4.95\) です。\(R=0.1\) では LQR ゲインはおよそ \(K=(-3.16,\ -4.33,\ -41.4,\ -8.47)\) なので、傾き \(0.1\) rad だけでも傾いた方向へおよそ \(4.1\) N の押しが必要です。\(12^\circ\) から始めると、台車はおよそ \(0.36\) m 動き、棒は数秒のうちに再び直立します。",
 r"The model has no friction, no motor dynamics and no force limit, and the track is drawn \(8.8\) m long so that no run leaves it. The arrow for \(u\) is scaled to the largest force of the run. A real cart has a short track and a saturating motor, which the linear design knows nothing about; large starting tilts are caught here only because the force is unlimited.",
 r"このモデルには摩擦もモーターの動特性も力の上限もなく、軌道はどの場合にも台車がはみ出さないよう \(8.8\) m の長さで描いています。力 \(u\) の矢印は、その回の最大の力に合わせて縮尺しています。実際の台車の軌道は短く、モーターの力は飽和しますが、線形の設計はそれを知りません。ここで大きな傾きから立て直せるのは、力に上限がないからにすぎません。",
 'Why must the cart first move toward the side the pole leans?','台車がまず棒の傾いた側へ動かなければならないのはなぜですか？',
 r'The only way to rotate the pole back is to accelerate its pivot toward the lean: in the frame of the cart that acceleration acts like a force \(-m\ddot x\) on the bob, whose torque opposes the torque \(mg\ell\sin\theta\) of gravity.',
 r'棒を元へ回す唯一の方法は、支点を傾いた方向へ加速することだからです。台車とともに動く座標系では、その加速度はおもりに力 \(-m\ddot x\) として働き、そのトルクが重力のトルク \(mg\ell\sin\theta\) に逆らいます。',
 [p('theta0',r'Initial tilt \(\theta_0\) (degrees)',r'最初の傾き \(\theta_0\)（度）',-40,40,1,12),p('logR',r'Control cost \(\log_{10}R\)',r'制御コスト \(\log_{10}R\)',-2,1,0.1,-1),c('ctrl','Controller','制御器',0,1,1,0,[['LQR on','LQR あり'],['off','なし']])])])

add_expansion('logic-computability','Logic and computability: what can be computed','論理と計算可能性：何が計算できるか',r"""Computability theory asks which problems a mechanical procedure can solve at all, given unlimited time and memory. Turing's answer in 1936 was a precise model: a machine with a finite table of rules, reading and writing one cell of an unbounded tape at a time. Every algorithm anyone has found can be run on such a machine, and one universal machine can simulate all the others by reading their tables from its tape.

The same model shows what cannot be done. The halting problem, deciding whether a given program halts on a given input, is unsolvable, by a diagonal argument: a supposed decider can be turned against itself. Many-one reductions then spread undecidability: if every halting question can be translated computably into questions about a property, that property is undecidable too, and Rice's theorem says this happens for every nontrivial property of what programs do. Post's correspondence problem, a puzzle about matching dominoes, falls the same way.

Gödel had found the same phenomenon in arithmetic five years earlier. By coding formulas as numbers, arithmetic can talk about its own proofs; the diagonal lemma then builds a sentence that says of itself that it is not provable, so any consistent, effectively axiomatized theory strong enough for arithmetic leaves some true statements unproved, and cannot prove its own consistency.

The experiments step through Turing machines and busy beavers, flip the diagonal of a halting table, code formulas as prime powers, follow the reductions behind Rice's theorem, construct the Gödel sentence with actual strings, and play Post's dominoes.""",r"""計算可能性の理論は、時間と記憶が無制限にあるとして、機械的な手続きでそもそもどの問題が解けるかを問います。1936年のチューリングの答えは正確なモデルでした。有限の規則表をもち、無限に長いテープのマスを1つずつ読み書きする機械です。これまでに見つかったどのアルゴリズムもこの機械で実行でき、1台の万能機械が他の機械の表をテープから読んで、すべてを模倣できます。

同じモデルで、何ができないかも分かります。与えられたプログラムが与えられた入力で停止するかを判定する停止問題は、対角線論法によって解けません。判定器があると仮定すると、それを自分自身に向けることができるのです。そして多対一帰着が決定不能性を広げます。どの停止性の問いも、ある性質についての問いに計算可能な方法で翻訳できるなら、その性質も決定不能です。ライスの定理は、プログラムの振る舞いについての自明でないすべての性質でこれが起きることを述べています。ドミノを合わせるパズルであるポストの対応問題も同じように決定不能です。

ゲーデルはその5年前に、同じ現象を算術の中に見つけていました。式を数として符号化すると、算術は自分自身の証明について語れます。対角化補題によって「自分は証明できない」と自分について述べる文が作れるので、算術を扱える無矛盾で実効的に公理化された理論には、証明できない真の命題が残り、また自分自身の無矛盾性も証明できません。

実験では、チューリング機械とビジービーバーを一歩ずつたどり、停止の表の対角線を反転させ、式を素数のべきで符号化し、ライスの定理の背後にある帰着を追い、実際の文字列でゲーデル文を組み立て、ポストのドミノで遊びます。""",'foundations','Set theory and discrete mathematics','集合論と離散数学','Stanford Encyclopedia of Philosophy · Turing Machines','https://plato.stanford.edu/entries/turing-machine/',[
L('turing','1. Stepping through a Turing machine','1. チューリング機械を一歩ずつ',
 r"""A Turing machine is the simplest device that can carry out any algorithm. It has a tape of cells, unbounded in both directions, each holding a symbol from a finite alphabet \(\Gamma\); a head that sits on one cell; and a finite set of states \(Q\).

Try: Choose a machine and scrub through its run.

One step reads the symbol under the head and consults the transition table \(\delta(q,s)=(q',s',d)\): write \(s'\), move one cell left or right, and switch to state \(q'\). The run stops when the machine enters the halting state. That is the whole model, yet the Church–Turing thesis holds that every effective procedure can be carried out this way, and every programming language ever proposed computes exactly the same functions.

The transition table highlights the rule about to fire, and the space-time diagram below stacks every tape, so the whole computation is visible at once. The two busy beavers start on a blank tape and are champions: among all halting machines with two symbols and two or four states, none leaves more \(1\)s. The busy-beaver function \(\Sigma(n)\), the most \(1\)s an \(n\)-state machine can leave before halting, grows faster than any computable function, and only five of its values are known.""",
 r"""チューリング機械は、どんなアルゴリズムでも実行できる最も簡単な装置です。両方向に無限に続くマスのテープがあり、各マスは有限のアルファベット \(\Gamma\) の記号を1つもちます。1つのマスの上にヘッドがあり、状態は有限集合 \(Q\) に属します。

試す：機械を選び、実行の過程をたどってください。

1ステップでは、ヘッドの下の記号を読み、遷移表 \(\delta(q,s)=(q',s',d)\) を参照して、\(s'\) を書き、左か右へ1マス動き、状態 \(q'\) に移ります。停止状態に入ると実行は終わります。モデルはこれだけですが、チャーチ＝チューリングのテーゼは、実効的な手続きはすべてこの方法で実行できると主張し、これまでに提案されたどのプログラミング言語もまったく同じ関数を計算します。

遷移表はこれから使われる規則を強調し、下の時空図はすべての時刻のテープを積み重ねるので、計算全体を一度に見られます。2つのビジービーバーは空白のテープから始める王者で、記号2つ、状態2つまたは4つの停止する機械の中で、これより多くの \(1\) を残すものはありません。\(n\) 状態の機械が停止までに残せる \(1\) の最大数であるビジービーバー関数 \(\Sigma(n)\) は、どの計算可能な関数よりも速く増大し、値が分かっているのは5つだけです。""",
 [('Transition function','遷移関数',r"\delta:\ Q\times\Gamma\to Q\times\Gamma\times\{L,R\}"),
  ('Busy-beaver values','ビジービーバー関数の値',r"\begin{aligned}\Sigma(2)&=4,&\quad\Sigma(3)&=6\\\Sigma(4)&=13,&\quad\Sigma(5)&=4098\end{aligned}")],
 r"The four-state busy beaver starts on a blank tape, halts after \(107\) steps and leaves \(13\) ones. The binary increment machine runs right to the end of \(10111\) (\(23\)), then carries leftward, turning the trailing \(1\)s into \(0\)s and the first \(0\) into a \(1\): it halts with \(11000\) (\(24\)).",
 r"4状態のビジービーバーは空白のテープから始めて \(107\) ステップで停止し、\(13\) 個の \(1\) を残します。二進数に1を足す機械は \(10111\)（\(23\)）の右端まで進み、左へ繰り上げて、末尾の \(1\) を \(0\) に、最初の \(0\) を \(1\) に変えます。\(11000\)（\(24\)）で停止します。",
 r"Each table here is fixed and finite. What makes the model universal is that one fixed machine can read another machine's table from its tape and simulate it, so a single machine can run every program.",
 r"ここでの表はどれも固定された有限のものです。このモデルを万能にするのは、ある固定された機械が別の機械の表をテープから読み取って模倣できることで、1台の機械であらゆるプログラムを実行できます。",
 'Why can nobody compute the busy beaver function in general?','なぜ一般にはビジービーバー関数を計算できないのですか？',
 r"A program that computed it would bound the running time of every halting \(n\)-state machine, so it could decide the halting problem by running each machine that long.",r"それを計算するプログラムがあれば、停止するすべての \(n\) 状態の機械の実行時間を抑えられ、各機械をその時間だけ動かせば停止問題を判定できてしまうからです。",
 [['machine','Machine','機械',0,3,1,2,[['Binary increment','二進数に1を足す'],['Busy beaver, 2 states','ビジービーバー（2状態）'],['Busy beaver, 4 states','ビジービーバー（4状態）'],['Unary addition','一進数の足し算']]],p('step','Step','ステップ',0,110,1,110)]),
L('halting','2. The halting problem and the diagonal argument','2. 停止問題と対角線論法',
 r"""Is there a program \(H\) that, given any program \(i\) and input \(j\), always halts and correctly says whether \(i\) halts on \(j\)? Turing proved there is not, with Cantor's diagonal argument. List the programs \(P_0,P_1,P_2,\dots\) as rows and the inputs \(0,1,2,\dots\) as columns, and imagine the table of answers \(H\) would compute: cell \((i,j)\) is ✓ if \(P_i\) halts on \(j\) and \(\infty\) if it runs forever.

Try: Click cells to change the table of answers, then click a row name and compare that row with the flipped diagonal.

If \(H\) existed, we could write a program \(D\) that on input \(i\) asks \(H\) about cell \((i,i)\) and then does the opposite: it loops forever if the cell says halts, and halts if it says loops. \(D\) is a program, so it must be some row \(P_d\). But \(D\) differs from every row at that row's diagonal cell, and in particular from \(P_d\) at \((d,d)\): \(D\) halts on \(d\) exactly when it does not. The only assumption was that \(H\) exists, so no program decides halting.

Click cells to change the table, or click a row name to suppose that \(D\) is that program: whatever you do, the flipped diagonal escapes the list. The halting set is still semi-decidable: run the program and say yes if it stops. What fails is the other half, certifying that it never will.""",
 r"""任意のプログラム \(i\) と入力 \(j\) を与えると、常に停止して \(i\) が \(j\) で停止するかを正しく答えるプログラム \(H\) は存在するでしょうか。チューリングはカントールの対角線論法で、存在しないことを証明しました。プログラム \(P_0,P_1,P_2,\dots\) を行に、入力 \(0,1,2,\dots\) を列に並べ、\(H\) が計算するはずの答えの表を考えます。マス \((i,j)\) は、\(P_i\) が \(j\) で停止すれば ✓、永遠に動けば \(\infty\) です。

試す：マスをクリックして答えの表を変え、次に行名をクリックして、その行を反転した対角線と比べてください。

もし \(H\) があれば、入力 \(i\) に対してマス \((i,i)\) について \(H\) に尋ね、その逆をするプログラム \(D\) が書けます。マスが停止を示せば永遠にループし、ループを示せば停止するのです。\(D\) もプログラムなので、ある行 \(P_d\) でなければなりません。しかし \(D\) はどの行とも、その行の対角線のマスで異なり、特に \(P_d\) とは \((d,d)\) で異なります。\(D\) が \(d\) で停止するのは、停止しないときに限るのです。仮定したのは \(H\) の存在だけなので、停止性を判定するプログラムはありません。

マスをクリックして表を変えるか、行名をクリックして \(D\) がそのプログラムだと仮定してみてください。何をしても、反転した対角線は表から逃れます。それでも停止する組の集合は半決定可能です。プログラムを動かし、止まれば「はい」と答えればよいのです。できないのはもう半分、決して止まらないことを保証することです。""",
 [('Diagonal program','対角線のプログラム',r"D(i)=\begin{cases}\text{loop}&\text{if }H(i,i)=\text{halts}\\\text{halt}&\text{if }H(i,i)=\text{loops}\end{cases}"),
  ('Contradiction','矛盾',r"D(d)\ \text{halts}\iff D(d)\ \text{loops}")],
 r"If \(D\) were program number \(d=3\) and the table said \(P_3\) halts on input \(3\), then \(D\) on input \(3\) would loop, so \(P_3=D\) would not halt on \(3\) after all; if the table said it loops, \(D\) would halt. Either way the entry \(H(3,3)\) contradicts itself.",
 r"\(D\) がプログラム番号 \(d=3\) で、表が \(P_3\) は入力 \(3\) で停止すると示していれば、\(D\) は入力 \(3\) でループするので、結局 \(P_3=D\) は \(3\) で停止しません。表がループすると示していれば、\(D\) は停止します。どちらにしても成分 \(H(3,3)\) は自分自身と矛盾します。",
 r"The table shown is hypothetical: its entries are chosen by you or by a seed, not computed. The argument applies to any table, which is the point. Undecidable does not mean unknowable case by case: many particular programs are easy to settle.",
 r"表示している表は仮想的なものです。成分は計算ではなく、あなたか乱数の種が決めています。論証はどんな表にも当てはまり、それこそが要点です。決定不能とは、個々の場合が分からないという意味ではありません。多くの個別のプログラムは簡単に判定できます。",
 'Which assumption does the contradiction refute?','この矛盾はどの仮定を否定しますか？',
 r"That \(H\) exists as a program that always halts with the right answer; everything else in the construction of \(D\) is mechanical.",r"\(H\) が常に停止して正しい答えを返すプログラムとして存在するという仮定です。\(D\) の構成のそれ以外の部分はすべて機械的です。",
 [p('size','Programs listed','並べるプログラム数',4,12,1,8),p('seed','Random seed','乱数の種',1,40,1,5)]),
L('godel','3. Gödel numbering','3. ゲーデル数',
 r"""To make arithmetic talk about formulas, Gödel turned every formula into a number. Give each symbol a code \(c(s)\), and send the formula \(s_1s_2\cdots s_k\) to the product of the first \(k\) primes, each raised to the code of the matching symbol: \(\ulcorner s_1\cdots s_k\urcorner\) \(=2^{c(s_1)}3^{c(s_2)}\cdots p_k^{c(s_k)}\).

Try: Build a formula from the palette and watch the number grow: each symbol adds about \(c(s)\log_{10}p\) decimal digits, so the numbers are astronomically large but never needed in full.

Unique factorization guarantees that the number determines the formula: factor it, read off the exponents in order, and look up the symbols. A proof is a finite sequence of formulas, so it gets a number too, by coding the sequence of their codes the same way.

The decisive point is that the syntactic notions become arithmetical. Whether \(n\) codes a formula, whether \(m\) codes a proof, and whether that proof ends with the formula coded by \(n\) are all checked by mechanical computations on numbers, so each is expressed by a formula of arithmetic. In particular there is a formula \(\mathrm{Prov}(x)\), saying that some number codes a proof of the formula coded by \(x\). Arithmetic can therefore make statements about its own provability, which the diagonal lemma of experiment 5 exploits.""",
 r"""算術に式について語らせるため、ゲーデルはすべての式を数に変えました。各記号に番号 \(c(s)\) を与え、式 \(s_1s_2\cdots s_k\) を、最初の \(k\) 個の素数をそれぞれ対応する記号の番号乗したものの積 \(\ulcorner s_1\cdots s_k\urcorner\) \(=2^{c(s_1)}3^{c(s_2)}\cdots p_k^{c(s_k)}\) に送ります。

試す：パレットから式を作り、数が大きくなる様子を見てください。各記号は約 \(c(s)\log_{10}p\) 桁を加えるので、数は天文学的に大きくなりますが、全体が必要になることはありません。

素因数分解の一意性により、数から式が決まります。素因数分解して指数を順に読み、記号を引けばよいのです。証明は式の有限列なので、その番号の列を同じように符号化すれば、証明にも番号がつきます。

決定的なのは、構文の概念が算術的になることです。\(n\) が式の番号か、\(m\) が証明の番号か、その証明が \(n\) の表す式で終わるかは、どれも数についての機械的な計算で確かめられるので、それぞれ算術の式で表されます。特に、ある数が \(x\) の表す式の証明の番号になっていることを述べる式 \(\mathrm{Prov}(x)\) があります。したがって算術は自分自身の証明可能性について述べることができ、実験5の対角化補題はそれを利用します。""",
 [r"\ulcorner s_1s_2\cdots s_k\urcorner=2^{c(s_1)}\,3^{c(s_2)}\,5^{c(s_3)}\cdots p_k^{\,c(s_k)}"],
 r"With the codes shown, \(\ulcorner 0=0\urcorner=2^{6}\cdot3^{5}\cdot5^{6}\) \(=64\cdot243\cdot15{,}625\) \(=243{,}000{,}000\). Factoring \(243{,}000{,}000\) gives back the exponents \(6,5,6\), that is, the symbols \(0\), \(=\), \(0\).",
 r"表の番号では \(\ulcorner 0=0\urcorner=2^{6}\cdot3^{5}\cdot5^{6}\) \(=64\cdot243\cdot15{,}625\) \(=243{,}000{,}000\) です。\(243{,}000{,}000\) を素因数分解すると指数 \(6,5,6\)、つまり記号 \(0\)、\(=\)、\(0\) が戻ります。",
 r"The particular codes are a convention. What matters is that coding and decoding are mechanical, so provability becomes an arithmetical property.",
 r"個々の番号の付け方は約束事にすぎません。重要なのは符号化と復号が機械的に行えることで、それにより証明可能性が算術的な性質になります。",
 'Why use primes rather than just writing the codes side by side?','なぜ番号を並べて書くだけでなく素数を使うのですか？',
 r"The product is a single natural number that arithmetic can talk about, and unique factorization guarantees it decodes to exactly one sequence.",r"積は算術が扱える1つの自然数であり、素因数分解の一意性がそれをただ1つの記号列に復号できることを保証するからです。",
 [['formula','Formula','式',0,3,1,1,[[r'\(0=0\)',r'\(0=0\)'],[r'\(S0+S0=SS0\)',r'\(S0+S0=SS0\)'],[r'\(\neg(0=S0)\)',r'\(\neg(0=S0)\)'],[r'\(\forall x\,(x=x)\)',r'\(\forall x\,(x=x)\)']]]]),
L('lc-rice','4. Many-one reductions and Rice\u2019s theorem','4. 多対一帰着とライスの定理',
 r"""Once one problem is known to be undecidable, others follow by reduction. A set \(A\) many-one reduces to \(B\), written \(A\le_mB\), when a computable function \(f\) translates questions: \(a\in A\iff f(a)\in B\). A decider for \(B\) would then decide \(A\), so if \(A\) is undecidable, so is \(B\).

Try: Try the property about the number of states: it looks at code, not behavior, so the reduction fails and the property is decidable. A trivial property fails too, since every program has it.

Rice's theorem applies this to every property of what programs compute. Let \(P\) be a set of programs closed under behavior, so that two programs computing the same partial function are both in \(P\) or both out, and nontrivial, containing some programs but not all. Suppose the program that never halts is not in \(P\), and fix a program \(K\) in \(P\).

Given an instance \(\langle M,x\rangle\) of the halting problem, build \(M'\): on any input \(y\), first run \(M\) on \(x\), then run \(K\) on \(y\). If \(M\) halts on \(x\), \(M'\) behaves exactly like \(K\) and lies in \(P\); if not, \(M'\) never halts and lies outside. So \(\mathrm{HALT}\le_mP\). If the empty behavior is in \(P\), the same map reduces halting to the complement of \(P\), which is just as undecidable. The diagram shows the map on six instances, four that halt and two that loop.""",
 r"""ある問題が決定不能だと分かれば、他の問題も帰着によって決定不能になります。集合 \(A\) が \(B\) に多対一帰着する、\(A\le_mB\) とは、計算可能な関数 \(f\) が問いを翻訳すること、つまり \(a\in A\iff f(a)\in B\) となることです。このとき \(B\) の判定器があれば \(A\) も判定できるので、\(A\) が決定不能なら \(B\) も決定不能です。

試す：状態の数についての性質を試してください。これは振る舞いではなくコードを見るので帰着は失敗し、この性質は判定可能です。自明な性質も、すべてのプログラムがもつので失敗します。

ライスの定理はこれを、プログラムが計算するものについてのあらゆる性質に当てはめます。\(P\) を振る舞いについて閉じたプログラムの集合、つまり同じ部分関数を計算する2つのプログラムはともに \(P\) に属するかともに属さない集合で、しかも自明でない、つまりあるプログラムは含むがすべては含まない集合とします。決して停止しないプログラムは \(P\) に属さないとし、\(P\) に属するプログラム \(K\) を固定します。

停止問題の例 \(\langle M,x\rangle\) が与えられたら、\(M'\) を作ります。どの入力 \(y\) に対しても、まず \(M\) を \(x\) で動かし、次に \(K\) を \(y\) で動かすのです。\(M\) が \(x\) で停止すれば \(M'\) は \(K\) とまったく同じに振る舞い \(P\) に属し、停止しなければ \(M'\) は決して停止せず \(P\) の外にあります。よって \(\mathrm{HALT}\le_mP\) です。空の振る舞いが \(P\) に属する場合は、同じ写像が停止問題を \(P\) の補集合に帰着させ、それも同じく決定不能です。図は、停止する4つとループする2つ、合わせて6つの例での写像を示します。""",
 [('Many-one reduction','多対一帰着',r"\begin{aligned}A\le_mB\iff{}&\exists f\ \text{computable}:\\&\ a\in A\Leftrightarrow f(a)\in B\end{aligned}"),
  ('Program built from M and x','M と x から作るプログラム',r"M'(y)=\big[\,M(x);\ K(y)\,\big]"),
  ("Rice's theorem",'ライスの定理',r"\mathrm{HALT}\le_m P")],
 r"For \(P=\) “halts on input \(0\)”, take \(K\) to halt at once. The four-state busy beaver halts on the blank tape after \(107\) steps, so its \(M'\) runs those \(107\) steps and then halts on every input: \(M'\in P\). The ping-pong machine never halts, so its \(M'\) never halts on \(0\): \(M'\notin P\).",
 r"\(P=\)「入力 \(0\) で停止する」とし、\(K\) をすぐに停止する機械にとります。4状態のビジービーバーは空白のテープで \(107\) ステップ後に停止するので、その \(M'\) はその \(107\) ステップを実行してからどの入力でも停止し、\(M'\in P\) です。往復する機械は停止しないので、その \(M'\) は \(0\) で決して停止せず、\(M'\notin P\) です。",
 r"Rice's theorem is about the input–output behavior of programs, not their text or running time. Properties such as “has at most five states” or “halts within 100 steps on input 0” are decidable.",
 r"ライスの定理はプログラムの入出力の振る舞いについての定理で、プログラムの文面や実行時間についてではありません。「状態が5個以下」や「入力 0 で100ステップ以内に停止する」といった性質は判定可能です。",
 r'Why must \(P\) be nontrivial?',r'\(P\) が自明でないことが必要なのはなぜですか？',
 r"If every program, or none, has the property, the decider that always answers yes, or always no, is correct: a trivial property is decidable.",r"すべてのプログラムが性質をもつか、どれももたないなら、常に「はい」か常に「いいえ」と答える判定器が正しいからです。自明な性質は判定可能です。",
 [['prop',r'Property \(P\)',r'性質 \(P\)',0,5,1,0,[['Halts on 0','0 で停止'],['Total','すべてで停止'],['Outputs 1','1 を出力'],['Never halts on 0','0 で停止しない'],['At most 5 states','状態5個以下'],['Trivial','自明']]],p('inst','Instance','例',0,5,1,1)]),
L('lc-incompleteness','5. The diagonal lemma and Gödel\u2019s incompleteness theorems','5. 対角化補題とゲーデルの不完全性定理',
 r"""The diagonal lemma says that for every formula \(\varphi(x)\) of arithmetic there is a sentence \(G\) with \(T\vdash G\leftrightarrow\varphi(\ulcorner G\urcorner)\): a sentence that says of itself that it has the property \(\varphi\). The proof is the halting argument's diagonal again.

Try: Choose \(\varphi\) to see the same construction give Henkin's sentence and Tarski's theorem.

Let \(\mathrm{diag}(n)\) be the code of the formula with code \(n\) applied to its own code, a computable function and so representable in \(T\). Put \(\psi(x)=\varphi(\mathrm{diag}(x))\) and \(G=\psi(\ulcorner\psi\urcorner)\), the diagonal cell of the row \(\psi\). Inside \(G\) sits the term \(\mathrm{diag}(\ulcorner\psi\urcorner)\), whose value is the code of \(\psi(\ulcorner\psi\urcorner)\), that is, of \(G\) itself; the right panel carries this out with actual strings.

Gödel's first incompleteness theorem takes \(\varphi=\neg\mathrm{Prov}\). Let \(T\) be consistent, effectively axiomatized, and strong enough to prove basic facts of arithmetic. If \(T\vdash G\), a proof exists, so \(T\vdash\mathrm{Prov}(\ulcorner G\urcorner)\), and also \(T\vdash\neg\mathrm{Prov}(\ulcorner G\urcorner)\), a contradiction. So \(T\nvdash G\), which is exactly what \(G\) says: \(G\) is true but unprovable.

Gödel needed \(\omega\)-consistency to rule out \(T\vdash\neg G\); Rosser's variant removes that assumption. The second theorem formalizes this reasoning inside \(T\): \(T\vdash\mathrm{Con}(T)\to G\), so if \(T\) is consistent it cannot prove its own consistency.""",
 r"""対角化補題は、算術のどの式 \(\varphi(x)\) にも \(T\vdash G\leftrightarrow\varphi(\ulcorner G\urcorner)\) となる文 \(G\)、つまり自分自身について性質 \(\varphi\) をもつと述べる文があることを主張します。証明は停止問題の対角線論法の再来です。

試す：\(\varphi\) を選んで、同じ構成からヘンキンの文やタルスキの定理が得られる様子を見てください。

番号 \(n\) の式をそれ自身の番号に適用した式の番号を \(\mathrm{diag}(n)\) とします。これは計算可能な関数なので \(T\) の中で表現できます。\(\psi(x)=\varphi(\mathrm{diag}(x))\)、\(G=\psi(\ulcorner\psi\urcorner)\) とおきます。\(G\) は行 \(\psi\) の対角線のマスです。\(G\) の中には項 \(\mathrm{diag}(\ulcorner\psi\urcorner)\) があり、その値は \(\psi(\ulcorner\psi\urcorner)\)、つまり \(G\) 自身の番号です。右の図は実際の文字列でこれを実行します。

ゲーデルの第1不完全性定理は \(\varphi=\neg\mathrm{Prov}\) とします。\(T\) が無矛盾で、実効的に公理化され、算術の基本的な事実を証明できるとします。\(T\vdash G\) なら証明が存在するので \(T\vdash\mathrm{Prov}(\ulcorner G\urcorner)\) ですが、\(T\vdash\neg\mathrm{Prov}(\ulcorner G\urcorner)\) でもあり、矛盾します。よって \(T\nvdash G\) で、これはまさに \(G\) が述べていることです。\(G\) は真ですが証明できません。

\(T\vdash\neg G\) を除くためにゲーデルは \(\omega\) 無矛盾性を必要としましたが、ロッサーの変形はその仮定を取り除きます。第2定理はこの推論を \(T\) の中で形式化します。\(T\vdash\mathrm{Con}(T)\to G\) なので、\(T\) が無矛盾なら自分自身の無矛盾性を証明できません。""",
 [('Diagonal lemma','対角化補題',r"T\vdash G\leftrightarrow\varphi(\ulcorner G\urcorner)"),
  ('Construction of G','G の構成',r"\begin{aligned}G&=\psi(\ulcorner\psi\urcorner)\\\psi(x)&=\varphi(\mathrm{diag}(x))\end{aligned}"),
  ('Incompleteness theorems','不完全性定理',r"\begin{aligned}T&\nvdash G\\T&\nvdash\mathrm{Con}(T)\end{aligned}")],
 r"With \(\varphi(x)=\neg\mathrm{Prov}(x)\), the row is \(\psi=\neg\mathrm{Prov}(\mathrm{diag}(@))\), where \(@\) marks the substitution point, and \(G=\neg\mathrm{Prov}\big(\mathrm{diag}(\ulcorner\psi\urcorner)\big)\). Evaluating \(\mathrm{diag}\) on \(\ulcorner\psi\urcorner\) puts \(\psi\)'s own quotation in place of \(@\) and returns \(G\) exactly.",
 r"\(\varphi(x)=\neg\mathrm{Prov}(x)\) では、行は \(\psi=\neg\mathrm{Prov}(\mathrm{diag}(@))\) で（\(@\) は代入する位置の印です）、\(G=\neg\mathrm{Prov}\big(\mathrm{diag}(\ulcorner\psi\urcorner)\big)\) です。\(\ulcorner\psi\urcorner\) に \(\mathrm{diag}\) を適用すると、\(@\) に \(\psi\) 自身の引用が入り、ちょうど \(G\) が返ります。",
 r"Incompleteness concerns effectively axiomatized theories. The set of all true sentences of arithmetic is complete, but it is not computably enumerable, so it is no usable axiom system. The theorems say nothing about everyday mathematics being doubtful.",
 r"不完全性は実効的に公理化された理論についての結果です。算術の真な文全体の集合は完全ですが、計算可能に枚挙できないので、使える公理系ではありません。定理は、日常の数学が疑わしいと述べているわけではありません。",
 'Why is the unprovable sentence G true?','証明できない文 G が真なのはなぜですか？',
 r"\(G\) says that \(G\) is not provable in \(T\), and the first theorem shows, for consistent \(T\), that indeed it is not; so what \(G\) asserts is the case.",r"\(G\) は「\(G\) は \(T\) で証明できない」と述べ、第1定理は無矛盾な \(T\) について実際に証明できないことを示すので、\(G\) の主張が成り立っているからです。",
 [['phi',r'Property \(\varphi(x)\)',r'性質 \(\varphi(x)\)',0,3,1,0,[[r'\(\neg\mathrm{Prov}(x)\)',r'\(\neg\mathrm{Prov}(x)\)'],[r'\(\mathrm{Prov}(x)\)',r'\(\mathrm{Prov}(x)\)'],[r'\(\neg\mathrm{True}(x)\)',r'\(\neg\mathrm{True}(x)\)'],[r'\(\mathrm{Even}(x)\)',r'\(\mathrm{Even}(x)\)']]],p('stage','Construction step','構成の段階',0,3,1,3)]),
L('lc-pcp','6. Post\u2019s correspondence problem','6. ポストの対応問題',
 r"""Emil Post found an undecidable problem that looks like a children's game. You are given a finite set of dominoes, each with a string on top and a string on the bottom, and unlimited copies of each. Is there a nonempty sequence of dominoes, repeats allowed, whose top strings and bottom strings spell the same word?

Try: Click dominoes to build a sequence.

Any proposed sequence is easy to check, letter by letter, and a computer can search all sequences in order of length, so the yes instances are semi-decidable. But no algorithm decides every instance.

The proof is a reduction from the halting problem: given a Turing machine and input, one builds dominoes whose tops lag one configuration behind their bottoms, so a partial match spells out the machine's computation history, configuration after configuration. The bottom can only be caught up, and a match completed, by special dominoes that apply once the machine has halted. So a match exists exactly when the machine halts.

The strings are drawn letter by letter, each domino in its own color, and the first disagreement is outlined. The search finds the shortest match by trying sequences in order of length, pruning any whose strings stop agreeing. For the last set it proves no match exists, because every top is longer than its bottom. For general sets no such certificate need exist, and a search that has found nothing yet can never know whether to stop.""",
 r"""エミール・ポストは、子どもの遊びのように見える決定不能な問題を見つけました。上と下に文字列が書かれたドミノの有限な組が与えられ、それぞれ何枚でも使えます。同じドミノを繰り返してもよいとして、上の文字列と下の文字列が同じ単語になる空でないドミノの列はあるでしょうか。

試す：ドミノをクリックして列を作ってください。

提案された列を確かめるのは1文字ずつ見ればよいので簡単で、コンピュータはすべての列を長さの順に探せるので、「はい」となる例は半決定可能です。しかし、すべての例を判定するアルゴリズムはありません。

証明は停止問題からの帰着です。チューリング機械と入力が与えられたら、上が下より1つ前の様相だけ遅れるドミノを作ります。すると部分的な一致は機械の計算の履歴を様相ごとに書き出します。下が追いつき一致が完成するのは、機械が停止した後にだけ使える特別なドミノによってです。したがって一致が存在するのは、ちょうど機械が停止するときです。

文字列は1文字ずつ、各ドミノの色で描かれ、最初の食い違いには枠がつきます。探索は列を長さの順に試し、文字列が合わなくなった列を刈り込んで、最短の一致を見つけます。最後の組では、どのドミノも上が下より長いので、一致がないことが証明されます。一般の組ではこのような証拠があるとは限らず、まだ何も見つけていない探索は、いつやめてよいかを決して知ることができません。""",
 [('A match','一致',r"\begin{aligned}&\exists\,i_1,\dots,i_k\ (k\ge1):\\&\quad t_{i_1}t_{i_2}\cdots t_{i_k}=b_{i_1}b_{i_2}\cdots b_{i_k}\end{aligned}"),
  ('Undecidability','決定不能性',r"\mathrm{HALT}\le_m\mathrm{PCP}")],
 r"For Sipser's dominoes \(\tfrac{b}{ca},\tfrac{a}{ab},\tfrac{ca}{a},\tfrac{abc}{c}\), the sequence \(2,1,3,2,4\) spells a·b·ca·a·abc on top and ab·ca·a·ab·c on the bottom: both read abcaaabc, a match of five dominoes, and no shorter one exists.",
 r"シプサーのドミノ \(\tfrac{b}{ca},\tfrac{a}{ab},\tfrac{ca}{a},\tfrac{abc}{c}\) では、列 \(2,1,3,2,4\) は上で a·b·ca·a·abc、下で ab·ca·a·ab·c となり、どちらも abcaaabc と読めます。5枚のドミノの一致で、これより短いものはありません。",
 r"The problem stays undecidable even with only a few dominoes over a two-letter alphabet; with a one-letter alphabet, or with two dominoes, it becomes decidable.",
 r"問題は、2文字のアルファベット上の少数のドミノでも決定不能のままです。1文字のアルファベットや、ドミノが2枚の場合には判定可能になります。",
 'Why are the yes instances semi-decidable but not decidable?','「はい」となる例が半決定可能でも決定可能でないのはなぜですか？',
 r"Searching sequences by length finds a match whenever one exists, but when none exists the search runs forever, and a decider for all instances would decide the halting problem.",r"列を長さの順に探せば、一致があれば必ず見つかりますが、一致がなければ探索は永遠に続きます。そしてすべての例の判定器があれば、停止問題を判定できてしまうからです。",
 [['inst','Domino set','ドミノの組',0,3,1,0,[['Sipser','シプサー'],['Three dominoes','3枚'],['Binary','2進'],['No match','一致なし']]]])])

extra_sources.update({
 'lc-rice':('Stanford Encyclopedia of Philosophy · Computability and Complexity','https://plato.stanford.edu/entries/computability/'),
 'lc-incompleteness':('Stanford Encyclopedia of Philosophy · Gödel’s Incompleteness Theorems','https://plato.stanford.edu/entries/goedel-incompleteness/'),
 'halting':('Stanford Encyclopedia of Philosophy · Computability and Complexity','https://plato.stanford.edu/entries/computability/'),
 'godel':('Stanford Encyclopedia of Philosophy · Gödel’s Incompleteness Theorems','https://plato.stanford.edu/entries/goedel-incompleteness/'),
})
