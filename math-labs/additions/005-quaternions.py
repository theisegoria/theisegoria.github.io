# Addition by hand: quaternions (exec'd by build.py after batch-six.py).
extra_sources['slerp']=('Ken Shoemake · Animating rotation with quaternion curves (SIGGRAPH 1985)','https://doi.org/10.1145/325165.325242')
add_expansion('quaternions','Quaternions: rotation as multiplication','四元数：掛け算としての回転','Hamilton’s four-dimensional numbers: why a rotation is a sandwich with half the angle in each slice, how to interpolate between orientations, and why Euler angles jam where quaternions do not.','ハミルトンの四次元の数です。回転が半分の角度ずつ挟むサンドイッチになる理由、姿勢のあいだを補間する方法、そしてオイラー角が詰まる場所で四元数が詰まらない理由を扱います。','foundations','Vectors, the dot and cross products, rotation matrices and complex numbers','ベクトル・内積と外積・回転行列・複素数','Joan Solà · Quaternion kinematics for the error-state Kalman filter (arXiv:1711.02508)','https://arxiv.org/abs/1711.02508',[
L('quat-sandwich','1. A rotation is a sandwich','1. 回転はサンドイッチ',
 r'A quaternion is a number q = w + xi + yj + zk with i² = j² = k² = ijk = −1. Write a 3D vector v as the pure quaternion xi + yj + zk; for two pure quaternions, uv = −u·v + u×v. For a unit axis n and an angle θ, the unit quaternion q = cos(θ/2) + sin(θ/2) n rotates v by θ about n through the product q v q*. Drag the tips of v and n. The two small panels split v into its part along n and its part across n, and show what each factor of the sandwich does to each part.',
 r'四元数は i² = j² = k² = ijk = −1 を満たす数 q = w + xi + yj + zk です。三次元ベクトル v を純四元数 xi + yj + zk とみなします。二つの純四元数では uv = −u·v + u×v です。単位軸 n と角度 θ に対して、単位四元数 q = cos(θ/2) + sin(θ/2) n は積 q v q* によって v を n のまわりに θ だけ回します。v と n の先端をドラッグしてください。二つの小さな図は v を n に沿った成分と n に直交する成分に分け、サンドイッチの各因子がそれぞれに何をするかを示します。',
 [('Unit quaternion','単位四元数',r"q=\cos\tfrac\theta2+\sin\tfrac\theta2\,\mathbf n"),
  ('Rotated vector','回転したベクトル',r"\begin{aligned}v'&=q\,v\,q^{*}\\&=v\cos\theta+(\mathbf n\times v)\sin\theta\\&\quad{}+\mathbf n(\mathbf n\cdot v)(1-\cos\theta)\end{aligned}")],
 r'Rotate \(v=\mathbf i\) by 90° about \(\mathbf k\): \(q=\tfrac{1}{\sqrt2}(1+\mathbf k)\), so \(q\,\mathbf i=\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\), already a pure vector turned by 45°. Then \(\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\cdot\tfrac1{\sqrt2}(1-\mathbf k)=\tfrac12(\mathbf i+\mathbf j+\mathbf j-\mathbf i)=\mathbf j\), turned by the other 45°.',
 r'\(v=\mathbf i\) を \(\mathbf k\) のまわりに 90° 回します。\(q=\tfrac{1}{\sqrt2}(1+\mathbf k)\) なので \(q\,\mathbf i=\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\) で、すでに 45° 回った純粋なベクトルです。次に \(\tfrac1{\sqrt2}(\mathbf i+\mathbf j)\cdot\tfrac1{\sqrt2}(1-\mathbf k)=\tfrac12(\mathbf i+\mathbf j+\mathbf j-\mathbf i)=\mathbf j\) となり、残りの 45° が回ります。',
 r'Order matters: \(q_2q_1\) means apply \(q_1\) first, exactly as for matrices, because \(q_2(q_1vq_1^*)q_2^*=(q_2q_1)v(q_2q_1)^*\). And q and −q give the same rotation, since the two signs cancel in the sandwich.',
 r'順序が重要です。\(q_2(q_1vq_1^*)q_2^*=(q_2q_1)v(q_2q_1)^*\) なので、\(q_2q_1\) は行列と同じく \(q_1\) を先に施すことを意味します。また q と −q はサンドイッチの中で符号が打ち消し合うので、同じ回転を表します。',
 'Why can one-sided multiplication v ↦ q v not be a rotation of 3D space?','片側だけの掛け算 v ↦ q v が三次元空間の回転になり得ないのはなぜですか？',
 r'Because it does not keep v pure: the part of v along n acquires the real part \(-\sin\tfrac\theta2\,(\mathbf n\cdot v)\). Left multiplication is a rotation of four-dimensional space. Only the combination with \(q^*\) on the right cancels the real part and leaves a rotation of the 3D vectors.',
 r'v が純粋なままでいないからです。v の n 方向の成分が実部 \(-\sin\tfrac\theta2\,(\mathbf n\cdot v)\) を持ってしまいます。左からの掛け算は四次元空間の回転です。右から \(q^*\) を掛ける組み合わせだけが実部を打ち消し、三次元ベクトルの回転を残します。',
 [p('th','Rotation angle θ (degrees)','回転角 θ（度）',0,360,1,120),p('naz','Axis n: azimuth','軸 n：方位角',-180,180,1,30),p('nel','Axis n: elevation','軸 n：仰角',-90,90,1,55),p('vaz','Vector v: azimuth','ベクトル v：方位角',-180,180,1,-40),p('vel','Vector v: elevation','ベクトル v：仰角',-90,90,1,10)]),
L('slerp','2. Traveling between orientations','2. 姿勢から姿勢への移動',
 r"""Unit quaternions fill the 3-sphere in four dimensions, and every orientation appears there twice, as q and −q. The shortest way from one orientation to another is an arc of a great circle on that sphere, traversed at constant speed: slerp. Averaging the components and rescaling (nlerp) follows the same arc at uneven speed; averaging Euler angles takes a different, longer route.

Try: Watch the tick marks, placed at equal steps of t.""",
 r"""単位四元数は四次元の 3 次元球面を埋め尽くし、どの姿勢も q と −q の二回ずつ現れます。ある姿勢から別の姿勢への最短の道は、その球面上の大円の弧を一定の速さで進むことで、これが slerp です。成分を平均してから長さを直す方法（nlerp）は同じ弧を不均一な速さで進み、オイラー角を平均する方法は別の長い道を通ります。

試す：t の等間隔に打った目盛りに注目してください。""",
 [('Spherical interpolation','球面線形補間',r"\begin{aligned}\operatorname{slerp}(q_A,q_B;t)={}&\frac{\sin((1-t)\varphi)}{\sin\varphi}\,q_A\\&{}+\frac{\sin(t\varphi)}{\sin\varphi}\,q_B\end{aligned}"),
  ('Arc and rotation angle','弧の角と回転角',r"\begin{aligned}\cos\varphi&=q_A\cdot q_B\\\Omega&=2\varphi\end{aligned}")],
 r'For a 150° turn: \(\varphi=75°\), and slerp turns at 150° per unit t throughout. nlerp is fastest at \(t=\tfrac12\), where its speed is \(2\tan(\varphi/2)/\varphi\approx1.17\) times the average: about 176° per unit t.',
 r'150° の回転では \(\varphi=75°\) となり、slerp は終始 t 一単位あたり 150° で回ります。nlerp は \(t=\tfrac12\) で最も速く、その速さは平均の \(2\tan(\varphi/2)/\varphi\approx1.17\) 倍、t 一単位あたり約 176° です。',
 r'Before interpolating, flip the sign of \(q_B\) if \(q_A\cdot q_B<0\). Otherwise the path goes the long way round, through 360° − Ω, even though \(q_B\) and \(-q_B\) are the same orientation. The Euler path interpolates the z-y-x angles of A and B directly; any angle that crosses ±180° then runs the long way round.',
 r'補間の前に、\(q_A\cdot q_B<0\) なら \(q_B\) の符号を反転させてください。そうしないと、\(q_B\) と \(-q_B\) は同じ姿勢なのに、経路は 360° − Ω の遠回りになります。オイラー角の経路は A と B の z-y-x の角度をそのまま補間するので、±180° をまたぐ角度は遠回りします。',
 'Why is the nlerp path the same arc as slerp, only at a different speed?','nlerp の経路が slerp と同じ弧で、速さだけが違うのはなぜですか？',
 r'The chord from \(q_A\) to \(q_B\) lies in the plane through the origin spanned by them. Rescaling each chord point onto the unit sphere keeps it in that plane, so it lands on the great circle between them. Equal steps along the chord project to unequal steps along the arc, bunched near the ends.',
 r'\(q_A\) から \(q_B\) への弦は、原点とこの二点が張る平面内にあります。弦の各点を単位球面に引き戻してもその平面にとどまるので、二点のあいだの大円に乗ります。弦上の等間隔の点は弧上では不等間隔になり、両端に寄ります。',
 [p('om','Angle between the orientations Ω (degrees)','姿勢間の角度 Ω（度）',10,180,1,120),p('tilt','Tilt of the turning axis from z (degrees)','回転軸の z からの傾き（度）',0,90,1,65),c('path','Sign of q_B','q_B の符号',0,1,1,0,[['shortest (q_A · q_B ≥ 0)','最短（q_A · q_B ≥ 0）'],['long way (flipped)','遠回り（反転）']])]),
L('gimbal-lock','3. Gimbal lock','3. ジンバルロック',
 r"""Euler angles describe an orientation as three turns in sequence: yaw ψ about z, pitch θ about the carried y axis, roll φ about the body’s own x axis. That is a set of three nested gimbals. When the pitch reaches ±90°, the roll axis swings onto the yaw axis and the three rings lose a dimension between them. The quaternion of the same orientation passes through that point without noticing.

Try: Raise the pitch to 90° and watch the roll axis swing onto the yaw axis.""",
 r"""オイラー角は姿勢を三回の連続した回転で表します。z 軸まわりのヨー ψ、運ばれた y 軸まわりのピッチ θ、機体自身の x 軸まわりのロール φ です。これは入れ子になった三つのジンバルそのものです。ピッチが ±90° になるとロール軸がヨー軸に重なり、三つの輪のあいだで次元が一つ失われます。同じ姿勢の四元数は、その点を何事もなく通過します。

試す：ピッチを 90° まで上げて、ロール軸がヨー軸に重なる様子を見てください。""",
 [('Angular velocity','角速度',r"\begin{aligned}\omega&=\dot\psi\,\hat z+\dot\theta\,R_z(\psi)\hat y\\&\quad{}+\dot\varphi\,R_z(\psi)R_y(\theta)\hat x\\&=J\begin{pmatrix}\dot\psi\\\dot\theta\\\dot\varphi\end{pmatrix}\end{aligned}"),
  ('Lost dimension','失われる次元',r"|\det J|=\cos\theta"),
  ('Same orientation','同じ姿勢の四元数',r"q=q_z(\psi)\,q_y(\theta)\,q_x(\varphi)")],
 r'At \(\theta=90°\), \(R_y(90°)\) carries \(\hat x\) to \(-\hat z\), so \(R_z(\psi)R_y(90°)R_x(\varphi)=R_z(\psi-\varphi)R_y(90°)\). The orientations \((\psi,\varphi)=(50°,20°)\) and \((80°,50°)\) are identical: only \(\psi-\varphi\) is recorded.',
 r'\(\theta=90°\) では \(R_y(90°)\) が \(\hat x\) を \(-\hat z\) に移すので、\(R_z(\psi)R_y(90°)R_x(\varphi)=R_z(\psi-\varphi)R_y(90°)\) です。\((\psi,\varphi)=(50°,20°)\) と \((80°,50°)\) の姿勢は同一で、記録されるのは \(\psi-\varphi\) だけです。',
 r'Gimbal lock is a flaw of the coordinates, not of the rotation: nothing physical happens to an aircraft at 90° pitch. It is unavoidable for any three-angle chart, because no three coordinates can cover all rotations without a singularity. Unit quaternions escape by using four numbers with one constraint.',
 r'ジンバルロックは座標の欠陥であって、回転の欠陥ではありません。ピッチ 90° で航空機に物理的なことは何も起きません。どんな三つの角度による座標でも避けられません。三つの座標で特異点なしにすべての回転を覆うことはできないからです。単位四元数は、一つの制約を課した四つの数を使うことで、これを逃れます。',
 'Near θ = 90°, what Euler rates would it take to turn the aircraft about the missing axis?','θ = 90° の近くで、失われた軸のまわりに機体を回すにはどんなオイラー角速度が必要ですか？',
 r'Rates of order \(1/\sigma_{\min}=1/\sqrt{1-|\sin\theta|}\) per unit angular velocity, growing without bound as θ approaches 90°. A controller or integrator working in Euler angles sees yaw and roll rates explode although the motion itself is gentle.',
 r'角速度一単位あたり \(1/\sigma_{\min}=1/\sqrt{1-|\sin\theta|}\) 程度の角速度が必要で、θ が 90° に近づくと際限なく大きくなります。オイラー角で動く制御器や積分器には、動き自体は穏やかなのに、ヨーとロールの角速度が爆発するように見えます。',
 [p('yaw','Yaw ψ (degrees)','ヨー ψ（度）',-180,180,1,30),p('pitch','Pitch θ (degrees)','ピッチ θ（度）',-90,90,1,55),p('roll','Roll φ (degrees)','ロール φ（度）',-180,180,1,20)])])
