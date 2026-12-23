# Quaternions (exec'd by build.py after batch-six.py).
extra_sources['slerp']=('Ken Shoemake · Animating rotation with quaternion curves (SIGGRAPH 1985)','https://doi.org/10.1145/325165.325242')
add_expansion('quaternions','Quaternions: rotation as multiplication','四元数：掛け算としての回転',r'Hamilton’s four-dimensional numbers: why a rotation is a sandwich with half the angle in each slice, how to interpolate between orientations, why Euler angles jam where quaternions do not, why the construction stops at four dimensions, how unit quaternions cover every rotation twice, and how two rotations compose on a spherical triangle.',r'ハミルトンの四次元の数です。回転が半分の角度ずつ挟むサンドイッチになる理由、姿勢のあいだを補間する方法、オイラー角が詰まる場所で四元数が詰まらない理由、この構成が四次元で止まる理由、単位四元数がすべての回転を2回ずつ覆うこと、そして回転の合成が球面三角形の上で起きることを扱います。','foundations','Vectors, the dot and cross products, rotation matrices and complex numbers','ベクトル・内積と外積・回転行列・複素数','Joan Solà · Quaternion kinematics for the error-state Kalman filter (arXiv:1711.02508)','https://arxiv.org/abs/1711.02508',[
L('quat-sandwich','1. A rotation is a sandwich','1. 回転はサンドイッチ',
 r"""A quaternion is a number \(q=w+x\mathbf i+y\mathbf j+z\mathbf k\) with \(\mathbf i^2=\mathbf j^2=\mathbf k^2=\mathbf{ijk}=-1\). Hamilton found these rules in 1843, looking for a way to multiply triples the way complex numbers multiply pairs. Write a 3D vector \(v\) as the pure quaternion \(x\mathbf i+y\mathbf j+z\mathbf k\). For two pure quaternions the product packs both vector products into one: \(uv=-u\cdot v+u\times v\). For a unit axis \(\mathbf n\) and an angle \(\theta\), the unit quaternion \(q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n\) rotates \(v\) by \(\theta\) about \(\mathbf n\) through the sandwich \(v\mapsto qvq^*\), where \(q^*=w-x\mathbf i-y\mathbf j-z\mathbf k\) is the conjugate.

Try: Drag the tips of \(v\) and \(\mathbf n\) in the 3D view; the two small panels show what each factor does to each part.

Why half the angle? Split \(v\) into its part \(a\mathbf n\) along the axis and its part \(v_\perp\) across it. Multiplying by \(q\) on the left turns \(v_\perp\) by \(\theta/2\), but it also tips \(a\mathbf n\) out of the vector space into the real direction. Multiplying by \(q^*\) on the right turns \(v_\perp\) by another \(\theta/2\) and tips \(a\mathbf n\) back.""",
 r"""四元数は \(\mathbf i^2=\mathbf j^2=\mathbf k^2=\mathbf{ijk}=-1\) を満たす数 \(q=w+x\mathbf i+y\mathbf j+z\mathbf k\) です。ハミルトンは1843年、複素数が2つ組を掛けるように3つ組を掛ける方法を探していて、この規則を見つけました。三次元ベクトル \(v\) を純四元数 \(x\mathbf i+y\mathbf j+z\mathbf k\) とみなします。2つの純四元数の積は、内積と外積を1つにまとめます：\(uv=-u\cdot v+u\times v\)。単位軸 \(\mathbf n\) と角度 \(\theta\) に対して、単位四元数 \(q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n\) はサンドイッチ \(v\mapsto qvq^*\) によって \(v\) を \(\mathbf n\) のまわりに \(\theta\) だけ回します。ここで \(q^*=w-x\mathbf i-y\mathbf j-z\mathbf k\) は共役です。

試す：3D 表示で \(v\) と \(\mathbf n\) の先端をドラッグしてください。2つの小さな図は、各因子がそれぞれの成分に何をするかを示します。

なぜ半分の角度なのでしょうか。\(v\) を軸方向の成分 \(a\mathbf n\) と、軸に直交する成分 \(v_\perp\) に分けます。左から \(q\) を掛けると \(v_\perp\) は \(\theta/2\) 回りますが、\(a\mathbf n\) もベクトルの空間から実数方向へ傾きます。右から \(q^*\) を掛けると \(v_\perp\) はさらに \(\theta/2\) 回り、\(a\mathbf n\) は元に戻ります。""",
 [('Unit quaternion','単位四元数',r"q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n"),
  ('Rotated vector','回転後のベクトル',r"\begin{aligned}v'&=q\,v\,q^{*}\\&=v\cos\theta+(\mathbf n\times v)\sin\theta\\&\quad{}+\mathbf n(\mathbf n\cdot v)(1-\cos\theta)\end{aligned}")],
 r"Rotate \(v=\mathbf i\) by \(90^\circ\) about \(\mathbf k\). Then \(q=\tfrac{1}{\sqrt2}(1+\mathbf k)\), and \(q\,\mathbf i=\tfrac1{\sqrt2}(\mathbf i+\mathbf k\mathbf i)=\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\), already a pure vector turned by \(45^\circ\), because \(\mathbf i\perp\mathbf k\). Multiplying on the right by \(q^*=\tfrac1{\sqrt2}(1-\mathbf k)\) gives \(\tfrac12(\mathbf i+\mathbf j-\mathbf i\mathbf k-\mathbf j\mathbf k)=\tfrac12(\mathbf i+\mathbf j+\mathbf j-\mathbf i)=\mathbf j\), turned by the other \(45^\circ\).",
 r"\(v=\mathbf i\) を \(\mathbf k\) のまわりに \(90^\circ\) 回します。\(q=\tfrac{1}{\sqrt2}(1+\mathbf k)\) で、\(\mathbf i\perp\mathbf k\) なので \(q\,\mathbf i=\tfrac1{\sqrt2}(\mathbf i+\mathbf k\mathbf i)=\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\) はすでに \(45^\circ\) 回った純粋なベクトルです。右から \(q^*=\tfrac1{\sqrt2}(1-\mathbf k)\) を掛けると \(\tfrac12(\mathbf i+\mathbf j-\mathbf i\mathbf k-\mathbf j\mathbf k)=\tfrac12(\mathbf i+\mathbf j+\mathbf j-\mathbf i)=\mathbf j\) となり、残りの \(45^\circ\) が回ります。",
 r"Order matters: \(q_2q_1\) means apply \(q_1\) first, exactly as for matrices, because \(q_2(q_1vq_1^*)q_2^*=(q_2q_1)v(q_2q_1)^*\). And \(q\) and \(-q\) give the same rotation, since the two signs cancel in the sandwich.",
 r"順序が重要です。\(q_2(q_1vq_1^*)q_2^*=(q_2q_1)v(q_2q_1)^*\) なので、\(q_2q_1\) は行列と同じく \(q_1\) を先に施すことを意味します。また \(q\) と \(-q\) はサンドイッチの中で符号が打ち消し合うので、同じ回転を表します。",
 r'Why can one-sided multiplication \(v\mapsto qv\) not be a rotation of 3D space?',r'片側だけの掛け算 \(v\mapsto qv\) が三次元空間の回転になり得ないのはなぜですか？',
 r"Because it does not keep \(v\) pure: the part of \(v\) along \(\mathbf n\) acquires the real part \(-\sin\tfrac\theta2\,(\mathbf n\cdot v)\). Left multiplication is a rotation of four-dimensional space. Only the combination with \(q^*\) on the right cancels the real part and leaves a rotation of the 3D vectors.",
 r"\(v\) が純粋なままでいないからです。\(v\) の \(\mathbf n\) 方向の成分が実部 \(-\sin\tfrac\theta2\,(\mathbf n\cdot v)\) をもってしまいます。左からの掛け算は四次元空間の回転です。右から \(q^*\) を掛ける組み合わせだけが実部を打ち消し、三次元ベクトルの回転を残します。",
 [p('th',r'Rotation angle \(\theta\) (degrees)',r'回転角 \(\theta\)（度）',0,360,1,120),p('naz',r'Azimuth of the axis \(\mathbf n\)',r'軸 \(\mathbf n\) の方位角',-180,180,1,30),p('nel',r'Elevation of the axis \(\mathbf n\)',r'軸 \(\mathbf n\) の仰角',-90,90,1,55),p('vaz',r'Azimuth of the vector \(v\)',r'ベクトル \(v\) の方位角',-180,180,1,-40),p('vel',r'Elevation of the vector \(v\)',r'ベクトル \(v\) の仰角',-90,90,1,10)]),
L('slerp','2. Traveling between orientations','2. 姿勢から姿勢への移動',
 r"""Unit quaternions fill the 3-sphere \(S^3=\{q:|q|=1\}\) in four dimensions, and every orientation appears there twice, as \(q\) and \(-q\). Distance on \(S^3\) measures rotation: if \(\cos\varphi=q_A\cdot q_B\ge0\), the rotation taking orientation \(A\) to orientation \(B\) has angle \(\Omega=2\varphi\).

Try: Press Play to fly the aircraft from \(A\) to \(B\), and switch the sign of \(q_B\) to see the long way round.

The shortest way from \(A\) to \(B\) is therefore the arc of the great circle through \(q_A\) and \(q_B\), traversed at constant speed: spherical linear interpolation, or slerp, introduced for animation by Shoemake in 1985. Its formula is a weighted average whose weights are sines, which keeps the point on the sphere and the angular velocity constant, equal to \(\Omega\) per unit \(t\) about a fixed axis.

Averaging the components and rescaling, nlerp, follows the same arc at an uneven speed, fastest in the middle. Averaging the Euler angles takes a different route altogether, generally longer and with a wandering axis. The 3D view shows the three paths of an aircraft's nose, with tick marks at equal steps of \(t\); the graph on the right gives the angular speed along each path.""",
 r"""単位四元数は四次元の3次元球面 \(S^3=\{q:|q|=1\}\) を埋め尽くし、どの姿勢も \(q\) と \(-q\) の2回ずつ現れます。\(S^3\) 上の距離は回転を測ります。\(\cos\varphi=q_A\cdot q_B\ge0\) なら、姿勢 \(A\) を姿勢 \(B\) に移す回転の角度は \(\Omega=2\varphi\) です。

試す：再生を押すと航空機が \(A\) から \(B\) へ飛びます。\(q_B\) の符号を切り替えると遠回りの経路が見られます。

したがって \(A\) から \(B\) への最短の道は、\(q_A\) と \(q_B\) を通る大円の弧を一定の速さで進むことで、これが球面線形補間（slerp）です。1985年にシューメイクがアニメーションに導入しました。公式は重みが正弦の加重平均で、点を球面上に保ち、角速度を一定に、つまり固定した軸のまわりに \(t\) 一単位あたり \(\Omega\) に保ちます。

成分を平均してから長さを直す nlerp は同じ弧を不均一な速さで進み、中央で最も速くなります。オイラー角を平均する方法はまったく別の経路をとり、一般に長く、軸もふらつきます。3D 表示は航空機の機首がたどる3つの経路を示し、\(t\) の等間隔に目盛りを打っています。右のグラフは各経路の角速度です。""",
 [('Spherical interpolation','球面線形補間',r"\begin{aligned}&\operatorname{slerp}(q_A,q_B;t)\\&\quad{}=\frac{\sin((1-t)\varphi)}{\sin\varphi}\,q_A+\frac{\sin(t\varphi)}{\sin\varphi}\,q_B\end{aligned}"),
  ('Angle on the sphere','球面上の角度',r"\cos\varphi=q_A\cdot q_B"),
  ('Rotation angle','回転の角度',r"\Omega=2\varphi")],
 r"For a \(150^\circ\) turn, \(\varphi=75^\circ\), and slerp turns at \(150^\circ\) per unit \(t\) throughout. nlerp is fastest at \(t=\tfrac12\), where its speed is \(2\tan(\varphi/2)/\varphi\) times the average: \(2\tan37.5^\circ/1.309\approx1.17\), about \(176^\circ\) per unit \(t\). At its ends it is correspondingly slower than \(150^\circ\).",
 r"\(150^\circ\) の回転では \(\varphi=75^\circ\) で、slerp は終始 \(t\) 一単位あたり \(150^\circ\) で回ります。nlerp は \(t=\tfrac12\) で最も速く、その速さは平均の \(2\tan(\varphi/2)/\varphi\) 倍、つまり \(2\tan37.5^\circ/1.309\approx1.17\) 倍で、\(t\) 一単位あたり約 \(176^\circ\) です。そのぶん両端では \(150^\circ\) より遅くなります。",
 r"Before interpolating, flip the sign of \(q_B\) if \(q_A\cdot q_B<0\). Otherwise the path goes the long way round, through \(360^\circ-\Omega\), even though \(q_B\) and \(-q_B\) are the same orientation. The Euler path interpolates the \(z\)-\(y\)-\(x\) angles of \(A\) and \(B\) directly; any angle that crosses \(\pm180^\circ\) then runs the long way round.",
 r"補間の前に、\(q_A\cdot q_B<0\) なら \(q_B\) の符号を反転させてください。そうしないと、\(q_B\) と \(-q_B\) は同じ姿勢なのに、経路は \(360^\circ-\Omega\) の遠回りになります。オイラー角の経路は \(A\) と \(B\) の \(z\)-\(y\)-\(x\) の角度をそのまま補間するので、\(\pm180^\circ\) をまたぐ角度は遠回りします。",
 r'Why is the nlerp path the same arc as slerp, only at a different speed?',r'nlerp の経路が slerp と同じ弧で、速さだけが違うのはなぜですか？',
 r"The chord from \(q_A\) to \(q_B\) lies in the plane through the origin spanned by them. Rescaling each chord point onto the unit sphere keeps it in that plane, so it lands on the great circle between them. Equal steps along the chord project to unequal steps along the arc, spread out near the middle.",
 r"\(q_A\) から \(q_B\) への弦は、原点とこの2点が張る平面内にあります。弦の各点を単位球面に引き戻してもその平面にとどまるので、2点のあいだの大円に乗ります。弦上の等間隔の点は弧上では不等間隔になり、中央付近で間隔が広がります。",
 [p('om',r'Angle \(\Omega\) between the orientations (degrees)',r'姿勢間の角度 \(\Omega\)（度）',10,180,1,120),p('tilt',r'Tilt of the turning axis from \(z\) (degrees)',r'回転軸の \(z\) からの傾き（度）',0,90,1,65),c('path',r'Sign of \(q_B\)',r'\(q_B\) の符号',0,1,1,0,[[r'shortest, \(q_A\cdot q_B\ge0\)',r'最短、\(q_A\cdot q_B\ge0\)'],['long way (flipped)','遠回り（反転）']])]),
L('gimbal-lock','3. Gimbal lock','3. ジンバルロック',
 r"""Euler angles describe an orientation as three turns in sequence: yaw \(\psi\) about \(z\), pitch \(\theta\) about the carried \(y\) axis, roll \(\varphi\) about the body's own \(x\) axis, so that \(q=q_z(\psi)\,q_y(\theta)\,q_x(\varphi)\). Physically that is a set of three nested gimbals, the rings drawn in the 3D view.

Try: Drag the point in the right graph to change the pitch, and watch the roll axis swing onto the yaw axis near \(\pm90^\circ\).

An angular velocity \(\omega\) of the body is a combination of the three gimbal axes, weighted by the angle rates, and the matrix \(J\) of that combination has \(|\det J|=\cos\theta\). When the pitch reaches \(\pm90^\circ\), the roll axis swings onto the yaw axis, \(J\) loses rank, and the three rings lose a dimension between them: turning about the one missing axis would need infinite angle rates. The right graph shows the smallest singular value of \(J\), which measures how close the gimbals are to that collapse; drag its point to change the pitch.

Gimbal lock is a property of the coordinates, not of the motion. The quaternion of the same orientation, shown in the readout, passes through \(\theta=90^\circ\) without noticing, which is why spacecraft and game engines store orientations as quaternions and convert to angles only for display.""",
 r"""オイラー角は姿勢を3回の連続した回転で表します。\(z\) 軸まわりのヨー \(\psi\)、運ばれた \(y\) 軸まわりのピッチ \(\theta\)、機体自身の \(x\) 軸まわりのロール \(\varphi\) で、\(q=q_z(\psi)\,q_y(\theta)\,q_x(\varphi)\) です。物理的には入れ子になった3つのジンバル、つまり 3D 表示の輪です。

試す：右のグラフの点をドラッグしてピッチを変え、\(\pm90^\circ\) の近くでロール軸がヨー軸に重なる様子を見てください。

機体の角速度 \(\omega\) は3つのジンバル軸を角度の変化率で重み付けした組み合わせで、その組み合わせの行列 \(J\) は \(|\det J|=\cos\theta\) を満たします。ピッチが \(\pm90^\circ\) になるとロール軸がヨー軸に重なり、\(J\) の階数が落ち、3つの輪のあいだで次元が1つ失われます。失われた1つの軸のまわりに回すには、角度の変化率を無限大にする必要があります。右のグラフは \(J\) の最小特異値で、ジンバルがその崩壊にどれだけ近いかを測ります。点をドラッグするとピッチが変わります。

ジンバルロックは座標の性質であって、運動の性質ではありません。読み取り欄に示した同じ姿勢の四元数は \(\theta=90^\circ\) を何事もなく通過します。宇宙機やゲームエンジンが姿勢を四元数で保存し、表示のときだけ角度に直すのはこのためです。""",
 [('Angular velocity','角速度',r"\begin{aligned}\omega&=\dot\psi\,\hat z+\dot\theta\,R_z(\psi)\hat y\\&\quad{}+\dot\varphi\,R_z(\psi)R_y(\theta)\hat x\\&=J\begin{pmatrix}\dot\psi\\\dot\theta\\\dot\varphi\end{pmatrix}\end{aligned}"),
  ('Loss of rank','階数の低下',r"|\det J|=\cos\theta"),
  ('Orientation','姿勢',r"q=q_z(\psi)\,q_y(\theta)\,q_x(\varphi)")],
 r"At \(\theta=90^\circ\), \(R_y(90^\circ)\) carries \(\hat x\) to \(-\hat z\), so \(R_z(\psi)R_y(90^\circ)R_x(\varphi)=R_z(\psi-\varphi)R_y(90^\circ)\). The orientations \((\psi,\varphi)=(50^\circ,20^\circ)\) and \((80^\circ,50^\circ)\) are identical: only \(\psi-\varphi=30^\circ\) is recorded. At \(\theta=55^\circ\), \(|\det J|=\cos55^\circ\approx0.574\) and \(\sigma_{\min}=\sqrt{1-\sin55^\circ}\approx0.425\).",
 r"\(\theta=90^\circ\) では \(R_y(90^\circ)\) が \(\hat x\) を \(-\hat z\) に移すので、\(R_z(\psi)R_y(90^\circ)R_x(\varphi)=R_z(\psi-\varphi)R_y(90^\circ)\) です。\((\psi,\varphi)=(50^\circ,20^\circ)\) と \((80^\circ,50^\circ)\) の姿勢は同一で、記録されるのは \(\psi-\varphi=30^\circ\) だけです。\(\theta=55^\circ\) では \(|\det J|=\cos55^\circ\approx0.574\)、\(\sigma_{\min}=\sqrt{1-\sin55^\circ}\approx0.425\) です。",
 r"Gimbal lock is unavoidable for any three-angle chart: no three coordinates can cover all rotations without a singularity, because the rotation group is not topologically a piece of \(\mathbb R^3\). Unit quaternions escape by using four numbers with one constraint.",
 r"ジンバルロックはどんな3つの角度による座標でも避けられません。回転群は位相的に \(\mathbb R^3\) の一部ではないので、3つの座標で特異点なしにすべての回転を覆うことはできないからです。単位四元数は、1つの制約を課した4つの数を使うことで、これを逃れます。",
 r'Near \(\theta=90^\circ\), what Euler rates would it take to turn the aircraft about the missing axis?',r'\(\theta=90^\circ\) の近くで、失われた軸のまわりに機体を回すにはどんなオイラー角速度が必要ですか？',
 r"Rates of order \(1/\sigma_{\min}=1/\sqrt{1-|\sin\theta|}\) per unit angular velocity, growing without bound as \(\theta\) approaches \(90^\circ\). A controller or integrator working in Euler angles sees yaw and roll rates explode although the motion itself is gentle.",
 r"角速度1単位あたり \(1/\sigma_{\min}=1/\sqrt{1-|\sin\theta|}\) 程度の角速度が必要で、\(\theta\) が \(90^\circ\) に近づくと際限なく大きくなります。オイラー角で動く制御器や積分器には、動き自体は穏やかなのに、ヨーとロールの角速度が爆発するように見えます。",
 [p('yaw',r'Yaw \(\psi\) (degrees)',r'ヨー \(\psi\)（度）',-180,180,1,30),p('pitch',r'Pitch \(\theta\) (degrees)',r'ピッチ \(\theta\)（度）',-90,90,1,55),p('roll',r'Roll \(\varphi\) (degrees)',r'ロール \(\varphi\)（度）',-180,180,1,20)]),
L('quat-frobenius','4. A division algebra, and why it stops at four','4. 割り算のできる代数と、それが4で止まる理由',
 r"""The quaternions \(\mathbb H\) form a division algebra: a real vector space with an associative, bilinear multiplication in which every nonzero element has an inverse. The inverse comes from the conjugate, \(q^{-1}=q^*/|q|^2\), because \(qq^*=w^2+x^2+y^2+z^2=|q|^2\) is real.

Try: Compare \(\mathbf{ij}\) with \(\mathbf{ji}\) in the table on the left, then see on the right what goes wrong in three dimensions.

The norm is multiplicative, \(|pq|=|p|\,|q|\), which written out in coordinates is Euler's four-square identity: a product of two sums of four squares is again a sum of four squares. So \(pq=0\) forces \(p=0\) or \(q=0\). Multiplication is not commutative, and the table on the left shows exactly how: the units \(\mathbf i,\mathbf j,\mathbf k\) multiply cyclically, \(\mathbf{ij}=\mathbf k\), \(\mathbf{jk}=\mathbf i\), \(\mathbf{ki}=\mathbf j\), and reversing the order flips the sign.

Hamilton spent years looking for such numbers in three dimensions, and there are none. Frobenius proved in 1877 that the only finite-dimensional associative division algebras over \(\mathbb R\) are \(\mathbb R\), \(\mathbb C\) and \(\mathbb H\), of dimensions \(1\), \(2\) and \(4\). The right figure tests the three-dimensional case directly. Any element outside \(\mathbb R\) generates a copy of \(\mathbb C\), so take \(1,\mathbf i,\mathbf j\) with \(\mathbf i^2=-1\) and try \(\mathbf{ij}=\alpha+\beta\mathbf i+\gamma\mathbf j\). Associativity demands \(\mathbf i(\mathbf{ij})=(\mathbf{ii})\mathbf j=-\mathbf j\), and comparing the \(\mathbf j\) components requires \(\gamma^2=-1\), which no real \(\gamma\) satisfies.""",
 r"""四元数 \(\mathbb H\) は割り算のできる代数（可除代数）です。つまり結合的で双線形な掛け算をもつ実ベクトル空間で、0でない元はすべて逆元をもちます。\(qq^*=w^2+x^2+y^2+z^2=|q|^2\) が実数なので、逆元は共役から \(q^{-1}=q^*/|q|^2\) と得られます。

試す：左の表で \(\mathbf{ij}\) と \(\mathbf{ji}\) を比べ、次に右の図で三次元では何がうまくいかないかを見てください。

ノルムは乗法的で \(|pq|=|p|\,|q|\) が成り立ち、座標で書くとオイラーの四平方恒等式、つまり4つの平方の和どうしの積はまた4つの平方の和であるという式になります。したがって \(pq=0\) なら \(p=0\) または \(q=0\) です。掛け算は可換ではなく、左の表がその様子を正確に示します。単位 \(\mathbf i,\mathbf j,\mathbf k\) は巡回的に \(\mathbf{ij}=\mathbf k\)、\(\mathbf{jk}=\mathbf i\)、\(\mathbf{ki}=\mathbf j\) と掛かり、順序を逆にすると符号が反転します。

ハミルトンは三次元でこのような数を何年も探しましたが、それは存在しません。フロベニウスは1877年に、\(\mathbb R\) 上の有限次元の結合的な可除代数は \(\mathbb R\)、\(\mathbb C\)、\(\mathbb H\)（次元 \(1\)、\(2\)、\(4\)）だけであることを証明しました。右の図は三次元の場合を直接試します。\(\mathbb R\) の外の元はどれも \(\mathbb C\) の写しを生成するので、\(\mathbf i^2=-1\) となる \(1,\mathbf i,\mathbf j\) をとり、\(\mathbf{ij}=\alpha+\beta\mathbf i+\gamma\mathbf j\) としてみます。結合法則は \(\mathbf i(\mathbf{ij})=(\mathbf{ii})\mathbf j=-\mathbf j\) を要求し、\(\mathbf j\) 成分を比べると \(\gamma^2=-1\) が必要ですが、これを満たす実数 \(\gamma\) はありません。""",
 [('Inverse','逆元',r"q^{-1}=\frac{q^{*}}{|q|^{2}}"),
  ('Norm of a product','積のノルム',r"|pq|=|p|\,|q|"),
  ('Three dimensions fail','三次元での矛盾',r"\begin{aligned}&\mathbf i(\alpha+\beta\mathbf i+\gamma\mathbf j)\\&\quad{}=(\alpha\gamma-\beta)+(\alpha+\beta\gamma)\mathbf i+\gamma^{2}\mathbf j\\&\quad{}\overset{?}{=}\ -\mathbf j\end{aligned}")],
 r"For \(q=1+2\mathbf i+2\mathbf j+4\mathbf k\), \(|q|^2=1+4+4+16=25\), so \(q^{-1}=\tfrac{1}{25}(1-2\mathbf i-2\mathbf j-4\mathbf k)\). With \(p=1+\mathbf i\), \(|p|^2=2\), and \(pq=(1-2)+(2+1)\mathbf i\) \({}+(2-4)\mathbf j+(4+2)\mathbf k\), which is \(-1+3\mathbf i-2\mathbf j+6\mathbf k\), whose squared norm is \(1+9+4+36=50=2\cdot25\), as the four-square identity promises. In the three-dimensional attempt, the \(\mathbf j\) component of \(\mathbf i(\mathbf{ij})+\mathbf j\) is \(\gamma^2+1\ge1\), never \(0\).",
 r"\(q=1+2\mathbf i+2\mathbf j+4\mathbf k\) では \(|q|^2=1+4+4+16=25\) なので、\(q^{-1}=\tfrac{1}{25}(1-2\mathbf i-2\mathbf j-4\mathbf k)\) です。\(p=1+\mathbf i\) とすると \(|p|^2=2\) で、\(pq=(1-2)+(2+1)\mathbf i\) \({}+(2-4)\mathbf j+(4+2)\mathbf k\)、つまり \(-1+3\mathbf i-2\mathbf j+6\mathbf k\) となり、そのノルムの2乗は四平方恒等式のとおり \(1+9+4+36=50=2\cdot25\) です。三次元の試みでは、\(\mathbf i(\mathbf{ij})+\mathbf j\) の \(\mathbf j\) 成分は \(\gamma^2+1\ge1\) で、決して \(0\) になりません。",
 r"Dropping associativity allows one more step: the octonions, of dimension \(8\), still divide and keep \(|xy|=|x||y|\) (Hurwitz 1898), but there it ends. Over \(\mathbb C\) instead of \(\mathbb R\), no division algebra other than \(\mathbb C\) itself exists, which is why the quaternions are a real phenomenon.",
 r"結合法則を捨てると、もう1段だけ進めます。8次元の八元数は割り算ができ \(|xy|=|x||y|\) も保ちます（フルヴィッツ1898年）が、そこで終わりです。\(\mathbb R\) ではなく \(\mathbb C\) の上では、\(\mathbb C\) 自身のほかに可除代数はないので、四元数は実数の世界の現象です。",
 r'Why can a real division algebra of dimension \(3\) not exist, without any computation?',r'計算をせずに、3次元の実可除代数が存在し得ないことを示すにはどうしますか？',
 r"An element \(\mathbf i\) with \(\mathbf i^2=-1\) makes the algebra a vector space over \(\mathbb C=\mathbb R+\mathbb R\mathbf i\), by multiplication on the left. A complex vector space of dimension \(m\) has real dimension \(2m\), which is never \(3\).",
 r"\(\mathbf i^2=-1\) となる元 \(\mathbf i\) を左から掛けることで、代数は \(\mathbb C=\mathbb R+\mathbb R\mathbf i\) 上のベクトル空間になります。\(m\) 次元の複素ベクトル空間の実次元は \(2m\) で、決して \(3\) にはなりません。",
 [c('u','Left factor','左の因子',0,3,1,1,[[r'\(1\)',r'\(1\)'],[r'\(\mathbf i\)',r'\(\mathbf i\)'],[r'\(\mathbf j\)',r'\(\mathbf j\)'],[r'\(\mathbf k\)',r'\(\mathbf k\)']]),c('w','Right factor','右の因子',0,3,1,2,[[r'\(1\)',r'\(1\)'],[r'\(\mathbf i\)',r'\(\mathbf i\)'],[r'\(\mathbf j\)',r'\(\mathbf j\)'],[r'\(\mathbf k\)',r'\(\mathbf k\)']]),p('al',r'Real part \(\alpha\) of the trial \(\mathbf{ij}\)',r'試しの \(\mathbf{ij}\) の実部 \(\alpha\)',-2,2,0.05,0.5),p('be',r'Coefficient \(\beta\) of \(\mathbf i\)',r'\(\mathbf i\) の係数 \(\beta\)',-2,2,0.05,-0.5),p('ga',r'Coefficient \(\gamma\) of \(\mathbf j\)',r'\(\mathbf j\) の係数 \(\gamma\)',-2,2,0.05,0.8)]),
L('quat-double-cover','5. Unit quaternions cover every rotation twice','5. 単位四元数はすべての回転を2回ずつ覆う',
 r"""A unit quaternion \(q=w+x\mathbf i+y\mathbf j+z\mathbf k\) can be written as the complex matrix \(U\) in the formula. Products of quaternions become products of matrices and \(\det U=|q|^2=1\), so the unit quaternions are the group \(SU(2)\), and as a space they are the 3-sphere \(S^3\). The sandwich \(v\mapsto qvq^*\) maps \(SU(2)\) onto \(SO(3)\), the group of rotations of space. It respects products and its kernel is \(\{1,-1\}\), so every rotation comes from exactly two unit quaternions, \(q\) and \(-q\).

Try: Turn the die and follow the gold \(q\).

The left view shows all of \(S^3\) at once, flattened into a ball: \(\cos\psi+\sin\psi\,\mathbf n\) sits at distance \(\psi\) from the center in the direction \(\mathbf n\), so the center is \(1\) and the whole outer surface is the single point \(-1\). The small points are the quaternions whose rotations carry the die onto itself. A cube has 24 such rotations, and there are 48 points: a blue one for each rotation with \(w>0\), its orange partner \(-q\) half a diameter away, and the half turns in pairs on the middle sphere.

After \(360^\circ\) the die is home, but \(q\) has only reached \(-1\); it needs a second full turn to come back to \(1\). No continuous choice of sign can avoid this, which is why \(SU(2)\) is a genuine double cover and not two copies of \(SO(3)\). The Lie groups topic follows the same fact with a belt.""",
 r"""単位四元数 \(q=w+x\mathbf i+y\mathbf j+z\mathbf k\) は、公式の複素行列 \(U\) として書けます。四元数の積は行列の積になり \(\det U=|q|^2=1\) なので、単位四元数の全体は群 \(SU(2)\) であり、空間としては3次元球面 \(S^3\) です。サンドイッチ \(v\mapsto qvq^*\) は \(SU(2)\) を空間の回転の群 \(SO(3)\) の上に写します。この写像は積を保ち、核は \(\{1,-1\}\) なので、どの回転もちょうど2つの単位四元数 \(q\) と \(-q\) から得られます。

試す：さいころを回して金色の \(q\) を追ってください。

左の表示は \(S^3\) の全体を球に平らにして一度に見せます。\(\cos\psi+\sin\psi\,\mathbf n\) は中心から \(\mathbf n\) の向きに距離 \(\psi\) の点に置かれるので、中心が \(1\)、外側の表面全体が1点 \(-1\) です。小さな点は、さいころを自分自身に重ねる回転の四元数です。立方体にはそのような回転が24個あり、点は48個あります。\(w>0\) の回転ごとに青い点が1つ、その相手 \(-q\) がオレンジで直径の半分だけ離れたところにあり、半回転は中間の球面上に2つずつ並びます。

\(360^\circ\) でさいころは元に戻りますが、\(q\) はまだ \(-1\) に着いただけで、\(1\) に戻るにはもう1回転必要です。符号を連続的に選んでこれを避けることはできません。\(SU(2)\) が \(SO(3)\) の2つの写しではなく本物の二重被覆であるのはこのためです。リー群のトピックでは同じ事実をベルトでたどります。""",
 [('Quaternion as a matrix','四元数と行列の対応',r"\begin{aligned}&q=w+x\mathbf i+y\mathbf j+z\mathbf k\\&\quad{}\longleftrightarrow\ U=\begin{pmatrix}w+xi&y+zi\\-y+zi&w-xi\end{pmatrix}\end{aligned}"),
  ('Determinant','行列式',r"\det U=|q|^2=1"),
  ('Two quaternions, one rotation','二つの四元数、一つの回転',r"R_{q}=R_{-q}")],
 r"A \(90^\circ\) turn of the cube about \(z\) is \(q=\tfrac1{\sqrt2}(1+\mathbf k)\), with \(U=\tfrac1{\sqrt2}\begin{pmatrix}1&i\\i&1\end{pmatrix}\). Here \(\psi=45^\circ\), a quarter of the way from the center to the surface. Its partner \(-q=\tfrac1{\sqrt2}(-1-\mathbf k)\) has \(\psi=135^\circ\) in the direction \(-z\), three quarters of the way out on the other side, and it is the turn by \(270^\circ\) about \(-z\): the same rotation. Four such turns give \(q^4=\cos180^\circ+\sin180^\circ\,\mathbf k=-1\), the matrix \(-I\), although the cube is back where it began.",
 r"立方体を \(z\) のまわりに \(90^\circ\) 回す回転は \(q=\tfrac1{\sqrt2}(1+\mathbf k)\)、行列は \(U=\tfrac1{\sqrt2}\begin{pmatrix}1&i\\i&1\end{pmatrix}\) です。\(\psi=45^\circ\) なので、中心から表面までの4分の1のところにあります。相手の \(-q=\tfrac1{\sqrt2}(-1-\mathbf k)\) は \(-z\) の向きに \(\psi=135^\circ\)、つまり反対側に4分の3だけ出たところにあり、これは \(-z\) のまわりの \(270^\circ\) の回転、すなわち同じ回転です。この回転を4回行うと \(q^4=\cos180^\circ+\sin180^\circ\,\mathbf k=-1\)、行列では \(-I\) ですが、立方体は初めの位置に戻っています。",
 r"The ball is a chart of \(S^3\), so it distorts distances: near the outer surface, points far apart in the picture can be close in \(S^3\), because the whole surface is one point. Along any diameter the picture is true to scale.",
 r"この球は \(S^3\) の地図なので、距離はゆがみます。表面全体が1点なので、外側の表面の近くでは、図で遠く離れた点どうしが \(S^3\) では近いことがあります。直径に沿った距離は正しい縮尺です。",
 r'How many unit quaternions give rotations that carry a regular dodecahedron onto itself?',r'正十二面体を自分自身に重ねる回転を与える単位四元数はいくつありますか？',
 r"The dodecahedron has 60 rotations: the identity, 24 about the 6 face axes, 20 about the 10 vertex axes and 15 half turns about edge axes. Each comes from two unit quaternions, so there are 120. They form the binary icosahedral group.",
 r"正十二面体の回転は60個です。恒等変換が1個、6本の面の軸のまわりに24個、10本の頂点の軸のまわりに20個、辺の軸のまわりの半回転が15個です。それぞれが2つの単位四元数から得られるので120個で、これらは二項二十面体群をなします。",
 [c('grp','Solid','立体',0,2,1,1,[['tetrahedron','正四面体'],['cube','立方体'],['dodecahedron','正十二面体']]),c('ax','Axis through a','軸が通る場所',0,2,1,2,[['vertex','頂点'],['edge','辺'],['face','面']]),p('turn',r'Turn \(s\) of the die (degrees)',r'さいころの回転 \(s\)（度）',0,720,1,120)]),
L('quat-composition','6. Composing rotations on a spherical triangle','6. 球面三角形の上で回転を合成する',
 r"""Rotations compose by multiplying quaternions: first \(q_A\) and then \(q_B\) is \(q_Bq_A\). Write \(q_A=\cos\alpha+\sin\alpha\,A\) and \(q_B=\cos\beta+\sin\beta\,B\) with unit axes \(A,B\) and half-angles \(\alpha,\beta\). Expanding with \(uv=-u\cdot v+u\times v\), the product has real part \(\cos\alpha\cos\beta-\sin\alpha\sin\beta\,A\cdot B\) and vector part \(\sin\alpha\cos\beta\,A+\cos\alpha\sin\beta\,B+\sin\alpha\sin\beta\,B\times A\). So the composite is a rotation by \(2\gamma\) about the axis \(C\) of that vector part, with \(\cos\gamma\) equal to the real part.

Try: Follow the test point around \(A\) and then around \(B\), and check that one rotation about \(C\) takes it to the same place.

Rodrigues (1840) and Hamilton found the geometry behind the formula. On the unit sphere the three axes \(A\), \(B\) and \(C\) form a spherical triangle whose angles are \(\alpha\) at \(A\), \(\beta\) at \(B\) and \(\pi-\gamma\) at \(C\), and the formula for \(\cos\gamma\) is the spherical law of cosines for angles. Half-angles appear again, exactly as in the sandwich.

The figure draws the triangle and follows a test point: rotated about \(A\) and then about \(B\), it lands exactly where a single rotation about \(C\) sends it. Swap the order and the cross term changes sign, so the triangle is reflected across the great circle through \(A\) and \(B\): \(q_Aq_B\) turns by the same angle about the mirror image of \(C\). Two rotations of space therefore commute only when their axes are parallel, when one of them is trivial, or when both are half turns about perpendicular axes.

The graph on the right shows the composite angle \(2\gamma\) against the angle between the axes. Because the angles of a spherical triangle exceed \(180^\circ\) by its area, \(2\gamma\) falls short of \(2\alpha+2\beta\) by twice that area.""",
 r"""回転は四元数の積で合成されます。\(q_A\) を先に、\(q_B\) を後に施すと \(q_Bq_A\) です。単位軸 \(A,B\) と半角 \(\alpha,\beta\) を使って \(q_A=\cos\alpha+\sin\alpha\,A\)、\(q_B=\cos\beta+\sin\beta\,B\) と書きます。\(uv=-u\cdot v+u\times v\) を使って展開すると、積の実部は \(\cos\alpha\cos\beta-\sin\alpha\sin\beta\,A\cdot B\)、ベクトル部は \(\sin\alpha\cos\beta\,A+\cos\alpha\sin\beta\,B+\sin\alpha\sin\beta\,B\times A\) です。よって合成はそのベクトル部の方向の軸 \(C\) のまわりの \(2\gamma\) の回転で、\(\cos\gamma\) は実部に等しくなります。

試す：試験点が \(A\) のまわり、次に \(B\) のまわりを動くのを追い、\(C\) のまわりの1回の回転でも同じ場所に着くことを確かめてください。

ロドリゲス（1840年）とハミルトンはこの公式の背後にある幾何を見つけました。単位球面上で3つの軸 \(A\)、\(B\)、\(C\) は球面三角形をなし、その角は \(A\) で \(\alpha\)、\(B\) で \(\beta\)、\(C\) で \(\pi-\gamma\) です。\(\cos\gamma\) の公式は、角に関する球面余弦定理そのものです。サンドイッチのときと同じく、ここでも半角が現れます。

図は三角形を描き、試験点を追います。\(A\) のまわり、次に \(B\) のまわりに回した点は、\(C\) のまわりの1回の回転で送られる点にちょうど一致します。順序を入れ替えると外積の項の符号が変わり、三角形は \(A\) と \(B\) を通る大円について折り返されます。\(q_Aq_B\) は同じ角度だけ、\(C\) の鏡像のまわりに回します。したがって空間の2つの回転が可換になるのは、軸が平行なとき、一方が自明なとき、または両方が直交する軸のまわりの半回転であるときだけです。

右のグラフは、合成の角度 \(2\gamma\) を軸のなす角に対して示します。球面三角形の内角の和は面積の分だけ \(180^\circ\) を超えるので、\(2\gamma\) は \(2\alpha+2\beta\) よりその面積の2倍だけ小さくなります。""",
 [r"\begin{aligned}q_Bq_A={}&\underbrace{\cos\alpha\cos\beta-\sin\alpha\sin\beta\,A\cdot B}_{\cos\gamma}\\&{}+\sin\alpha\cos\beta\,A+\cos\alpha\sin\beta\,B\\&{}+\sin\alpha\sin\beta\,B\times A\end{aligned}"],
 r"Turn by \(90^\circ\) about \(x\) and then by \(90^\circ\) about \(z\). Here \(\alpha=\beta=45^\circ\) and \(A\cdot B=0\), so \(\cos\gamma=\tfrac12\cdot1-0=\tfrac12\), \(\gamma=60^\circ\), and the composite turns by \(120^\circ\). The vector part is \(\tfrac12(\hat x+\hat z+\hat z\times\hat x)=\tfrac12(\hat x+\hat y+\hat z)\), so \(C=(1,1,1)/\sqrt3\). The triangle \(\hat x,\hat z,C\) has angles \(45^\circ\), \(45^\circ\) and \(120^\circ=180^\circ-60^\circ\). In the other order the axis is \((1,-1,1)/\sqrt3\).",
 r"\(x\) のまわりに \(90^\circ\)、次に \(z\) のまわりに \(90^\circ\) 回します。\(\alpha=\beta=45^\circ\)、\(A\cdot B=0\) なので \(\cos\gamma=\tfrac12\cdot1-0=\tfrac12\)、\(\gamma=60^\circ\) で、合成は \(120^\circ\) の回転です。ベクトル部は \(\tfrac12(\hat x+\hat z+\hat z\times\hat x)=\tfrac12(\hat x+\hat y+\hat z)\) なので \(C=(1,1,1)/\sqrt3\) です。三角形 \(\hat x,\hat z,C\) の角は \(45^\circ\)、\(45^\circ\)、\(120^\circ=180^\circ-60^\circ\) です。逆の順では軸は \((1,-1,1)/\sqrt3\) です。",
 r"The triangle relation uses the half-angles of rotations by at most \(180^\circ\), so that \(\alpha,\beta\le90^\circ\); for larger turns, replace a rotation by the equivalent one about the opposite axis first. Rotation matrices hide all of this: their product gives the same composite, but not the triangle.",
 r"三角形の関係は \(180^\circ\) 以下の回転の半角、つまり \(\alpha,\beta\le90^\circ\) を使います。それより大きな回転では、先に反対向きの軸のまわりの同じ回転に置き換えます。回転行列はこれをすべて隠してしまいます。行列の積も同じ合成を与えますが、三角形は見えません。",
 r'When does the composite of two half turns about axes at angle \(\delta\) leave a rotation by \(2\delta\)?',r'なす角 \(\delta\) の2つの軸のまわりの半回転を合成すると、\(2\delta\) の回転が残るのはいつですか？',
 r"Always. With \(\alpha=\beta=90^\circ\) the real part is \(-A\cdot B=-\cos\delta\), so \(\gamma=180^\circ-\delta\) and the rotation by \(2\gamma=360^\circ-2\delta\) about \(C\propto B\times A\) is the rotation by \(2\delta\) about \(A\times B\): two reflections, in effect, make a rotation by twice the angle between them.",
 r"常にそうなります。\(\alpha=\beta=90^\circ\) では実部は \(-A\cdot B=-\cos\delta\) なので \(\gamma=180^\circ-\delta\) で、\(C\propto B\times A\) のまわりの \(2\gamma=360^\circ-2\delta\) の回転は、\(A\times B\) のまわりの \(2\delta\) の回転です。実質的に2つの鏡映が、そのなす角の2倍の回転を作ります。",
 [p('t1',r'First turn \(2\alpha\) about \(A\) (degrees)',r'\(A\) のまわりの最初の回転 \(2\alpha\)（度）',0,180,1,120),p('t2',r'Second turn \(2\beta\) about \(B\) (degrees)',r'\(B\) のまわりの2番目の回転 \(2\beta\)（度）',0,180,1,90),p('sep',r'Angle between the axes \(A\) and \(B\) (degrees)',r'軸 \(A\) と \(B\) のなす角（度）',5,175,1,70),c('ord','Order','順序',0,1,1,0,[[r'\(A\), then \(B\)',r'\(A\)、次に \(B\)'],[r'\(B\), then \(A\)',r'\(B\)、次に \(A\)']])])])
