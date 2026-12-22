# Addition by hand: Lagrangian mechanics (exec'd by build.py). Lab 1 is 3D.
add_expansion('lagrangian-mechanics','Lagrangian mechanics: constraints, normal modes and central forces','ラグランジュ力学：拘束、基準振動、中心力',r"""Newton's second law asks for every force, including the ones whose only job is to keep a bead on its wire or a pendulum bob at the end of its rod. Lagrange's reformulation removes them.

Describe the system by as many numbers as it has freedoms, the generalized coordinates \(q_1,\dots,q_n\): one angle for a bead on a hoop, two angles for a double pendulum, a radius and an angle for a planet. Write the kinetic energy \(T\) and potential energy \(V\) in those coordinates and form the Lagrangian \(L=T-V\).

The motion makes the action \(S=\int L\,dt\) stationary, and that gives one Euler–Lagrange equation \(\frac{d}{dt}\frac{\partial L}{\partial\dot q_i}=\frac{\partial L}{\partial q_i}\) per coordinate, with the constraint forces gone, because constraints that do no work along the allowed motions never appear in \(T\) or \(V\).

Symmetries become conservation laws by inspection. A coordinate missing from \(L\) has a conserved momentum \(p_i=\partial L/\partial\dot q_i\), which is why the angle of a central-force orbit carries the angular momentum; a Lagrangian with no explicit time has a conserved \(h=\sum_i\dot q_i\,\partial L/\partial\dot q_i-L\), which is the energy only when the constraints are fixed in time.

Near a stable equilibrium the Lagrangian becomes quadratic, \(L\approx\tfrac12\dot{\mathbf q}^{\mathsf T}M\dot{\mathbf q}-\tfrac12\mathbf q^{\mathsf T}K\mathbf q\), and every small motion is a sum of normal modes, the solutions of \(K\mathbf v=\omega^2M\mathbf v\).

The experiments put each idea to work: a bead on a hoop spun by a motor, whose single coordinate shows a pitchfork bifurcation and a conserved quantity that is not the energy; coupled pendulums whose normal modes you can excite one at a time and whose beats pass the energy back and forth; and the central-force problem reduced to motion in an effective potential, where only two force laws close every orbit.""",r"""ニュートンの第 2 法則を使うには、ビーズを針金の上に、振り子のおもりを棒の先に保つだけの力まで含めて、すべての力が必要です。ラグランジュによる書き換えは、それらを取り除きます。

系をその自由度と同じ数の数、一般化座標 \(q_1,\dots,q_n\) で表します。輪の上のビーズなら角度一つ、二重振り子なら角度二つ、惑星なら半径と角度です。運動エネルギー \(T\) と位置エネルギー \(V\) をその座標で書き、ラグランジアン \(L=T-V\) を作ります。

運動は作用 \(S=\int L\,dt\) を停留させ、そこから座標ごとに一つのオイラー・ラグランジュ方程式 \(\frac{d}{dt}\frac{\partial L}{\partial\dot q_i}=\frac{\partial L}{\partial q_i}\) が得られます。拘束力は消えています。許される運動の向きに仕事をしない拘束は、\(T\) にも \(V\) にも現れないからです。

対称性は、見るだけで保存則になります。\(L\) に現れない座標には保存される運動量 \(p_i=\partial L/\partial\dot q_i\) があり、中心力の軌道で角度が角運動量を運ぶのはそのためです。時間を陽に含まないラグランジアンでは \(h=\sum_i\dot q_i\,\partial L/\partial\dot q_i-L\) が保存され、これがエネルギーに等しいのは拘束が時間とともに動かないときだけです。

安定な平衡点の近くではラグランジアンは 2 次式 \(L\approx\tfrac12\dot{\mathbf q}^{\mathsf T}M\dot{\mathbf q}-\tfrac12\mathbf q^{\mathsf T}K\mathbf q\) になり、どんな小さな運動も、\(K\mathbf v=\omega^2M\mathbf v\) の解である基準振動の和になります。

ここでの実験では、それぞれの考え方を実際に使います。モーターで回る輪の上のビーズでは、ただ一つの座標が熊手型の分岐と、エネルギーではない保存量を示します。結合した振り子では基準振動を一つずつ励起でき、うなりがエネルギーを行き来させます。中心力の問題は有効ポテンシャルの中の運動に帰着し、すべての軌道が閉じる力の法則は二つしかないことがわかります。""",'physics','Classical mechanics (Newton\'s laws, energy, angular momentum), the calculus of variations (the Euler–Lagrange equation), linear algebra (eigenvalues and eigenvectors)','古典力学（ニュートンの法則、エネルギー、角運動量）、変分法（オイラー・ラグランジュ方程式）、線形代数（固有値と固有ベクトル）','D. Tong · Lectures on Classical Dynamics, University of Cambridge, chapters 2 to 4','https://davidtong.org/teaching/classical-dynamics/',[
L('lagr-bead-hoop','1. Generalized coordinates: a bead on a spinning hoop','1. 一般化座標：回転する輪の上のビーズ',
 r"""A bead slides without friction on a circular hoop of radius \(R\), and a motor turns the hoop about its vertical diameter at a fixed rate \(\Omega\). In Cartesian coordinates this needs the bead's three positions, two constraint forces and the motor's torque. In Lagrange's method it needs one number, the angle \(\theta\) from the bottom.

Try: Drag the bead in the 3D scene to release it elsewhere, and drag \(\Omega\) across \(\Omega_c\) on the bifurcation diagram.

The bead moves along the hoop with speed \(R\dot\theta\) and is carried round the axis with speed \(R\Omega\sin\theta\), so \(T=\tfrac m2R^2(\dot\theta^2+\Omega^2\sin^2\theta)\), and \(V=-mgR\cos\theta\). The Euler–Lagrange equation gives \(\ddot\theta=\sin\theta\,(\Omega^2\cos\theta-g/R)\), with no constraint force in sight.

Everything follows from the effective potential \(U_{\rm eff}=-mgR\cos\theta-\tfrac m2R^2\Omega^2\sin^2\theta\): below \(\Omega_c=\sqrt{g/R}\) the bottom is a well; above it the bottom becomes a hilltop and two new wells appear at \(\cos\theta^*=g/R\Omega^2\), a pitchfork bifurcation.

The constraint forces come back afterwards, from \(m\mathbf a=\mathbf N+m\mathbf g\), if you want them.""",
 r"""摩擦のない半径 \(R\) の円い輪の上をビーズが滑り、モーターが輪を鉛直な直径のまわりに一定の速さ \(\Omega\) で回します。デカルト座標では、ビーズの三つの位置、二つの拘束力、モーターのトルクが必要です。ラグランジュの方法では必要な数は一つ、底からの角度 \(\theta\) だけです。

試す：3D の図でビーズをドラッグすると別の位置から放せます。分岐図の上で \(\Omega\) を \(\Omega_c\) の前後にドラッグしてください。

ビーズは輪に沿って速さ \(R\dot\theta\) で動き、軸のまわりに速さ \(R\Omega\sin\theta\) で運ばれるので、\(T=\tfrac m2R^2(\dot\theta^2+\Omega^2\sin^2\theta)\)、\(V=-mgR\cos\theta\) です。オイラー・ラグランジュ方程式から \(\ddot\theta=\sin\theta\,(\Omega^2\cos\theta-g/R)\) が得られ、拘束力はどこにも現れません。

すべては有効ポテンシャル \(U_{\rm eff}=-mgR\cos\theta-\tfrac m2R^2\Omega^2\sin^2\theta\) から決まります。\(\Omega_c=\sqrt{g/R}\) より遅ければ底は井戸ですが、それを超えると底は山の頂上になり、\(\cos\theta^*=g/R\Omega^2\) に二つの新しい井戸が現れます。熊手型の分岐です。

拘束力が必要なら、後から \(m\mathbf a=\mathbf N+m\mathbf g\) で求められます。""",
 [('Lagrangian','ラグランジアン',r"\begin{aligned}L={}&\tfrac m2R^2\bigl(\dot\theta^2+\Omega^2\sin^2\theta\bigr)\\&{}+mgR\cos\theta\end{aligned}"),
  ('Equation of motion','運動方程式',r"\ddot\theta=\sin\theta\,\bigl(\Omega^2\cos\theta-\tfrac gR\bigr)"),
  ('Conserved quantity','保存量',r"\begin{aligned}h&=\tfrac m2R^2\dot\theta^2+U_{\rm eff}(\theta)\\U_{\rm eff}&=-mgR\cos\theta\\&\quad{}-\tfrac m2R^2\Omega^2\sin^2\theta\end{aligned}"),
  ('Tilted equilibrium','傾いた平衡点',r"\cos\theta^*=\frac g{R\Omega^2}"),
  ('Small oscillations','微小振動',r"\begin{aligned}\omega_{\rm bottom}^2&=\frac gR-\Omega^2\\\omega_{\theta^*}^2&=\Omega^2\sin^2\theta^*\end{aligned}"),
  ("Force from the hoop",'輪からの力',r"\begin{aligned}N_r&=-mR\bigl(\dot\theta^2+\Omega^2\sin^2\theta\bigr)\\&\quad{}-mg\cos\theta\\N_\varphi&=2mR\Omega\dot\theta\cos\theta\end{aligned}")],
 r'Take \(R=0.25\) m and a 20 g bead. The critical rate is \(\Omega_c=\sqrt{9.81/0.25}=6.264\) rad/s. At \(\Omega=9\) rad/s the bottom is unstable and the bead settles at \(\cos\theta^*=9.81/(0.25\times81)=0.4844\), \(\theta^*=61.0^\circ\). Small oscillations there have \(\omega=\Omega\sin\theta^*=9\times0.8748=7.873\) rad/s, a period of \(0.798\) s. Riding at rest at \(\theta^*\), the bead feels a hoop force of magnitude \(mR\Omega^2=0.02\times0.25\times81=0.405\) N, aimed at the center of the hoop: its vertical part \(mg\) holds the bead up and its horizontal part \(mR\Omega^2\sin\theta^*\) keeps it on its circle.',
 r'\(R=0.25\) m、ビーズを 20 g とします。臨界の速さは \(\Omega_c=\sqrt{9.81/0.25}=6.264\) rad/s です。\(\Omega=9\) rad/s では底は不安定で、ビーズは \(\cos\theta^*=9.81/(0.25\times81)=0.4844\)、\(\theta^*=61.0^\circ\) に落ち着きます。そこでの小さな振動は \(\omega=\Omega\sin\theta^*=9\times0.8748=7.873\) rad/s、周期 \(0.798\) s です。\(\theta^*\) で静止して回るビーズには、大きさ \(mR\Omega^2=0.02\times0.25\times81=0.405\) N の力が輪の中心に向かって働きます。その鉛直成分 \(mg\) がビーズを支え、水平成分 \(mR\Omega^2\sin\theta^*\) が円の上に保ちます。',
 r'The quantity conserved here is not the energy. Because \(L\) has no explicit time, \(h=\dot\theta\,\partial L/\partial\dot\theta-L\) is constant, but \(h=E-mR^2\Omega^2\sin^2\theta\): the hoop pushes the bead sideways, across its own plane, while the bead is carried sideways, so the motor does work and \(E\) rises and falls. A Lagrangian written in a rotating frame is still correct; what changes is only which integral is the energy. At exactly \(\Omega=\Omega_c\) the bottom is neither a well nor a hill to second order, and small oscillations there are not harmonic.',
 r'ここで保存される量はエネルギーではありません。\(L\) は時間を陽に含まないので \(h=\dot\theta\,\partial L/\partial\dot\theta-L\) は一定ですが、\(h=E-mR^2\Omega^2\sin^2\theta\) です。輪はビーズを輪の面に垂直な横向きに押し、ビーズはその向きに運ばれているので、モーターが仕事をし、\(E\) は増減します。回る系で書いたラグランジアンもそのまま正しく、変わるのはどの積分がエネルギーかということだけです。ちょうど \(\Omega=\Omega_c\) では、底は 2 次の近似で井戸でも山でもなく、そこでの小さな振動は調和振動ではありません。',
 'Why does the bead never reach the height of the hoop\'s center, however fast the hoop spins?','輪をどれほど速く回しても、ビーズが輪の中心の高さに届かないのはなぜですか？',
 r"Riding at \(\theta^*\) needs \(\cos\theta^*=g/R\Omega^2\), which is positive for every finite \(\Omega\), so \(\theta^*<90^\circ\). At the center's height the hoop's force would be horizontal and nothing would hold the bead up against gravity.",
 r'\(\theta^*\) で回り続けるには \(\cos\theta^*=g/R\Omega^2\) が必要で、これは有限の \(\Omega\) では常に正なので \(\theta^*<90^\circ\) です。中心の高さでは輪の力は水平になり、重力に逆らってビーズを支えるものがなくなります。',
 [p('R',r'Hoop radius \(R\) (m)',r'輪の半径 \(R\)（m）',0.1,0.5,0.01,0.25),p('omega',r'Spin rate \(\Omega\) (rad/s)',r'回転の速さ \(\Omega\)（rad/s）',0,20,0.1,9),p('th0',r'Release angle \(\theta_0\) (°)',r'放す角度 \(\theta_0\)（°）',-175,175,1,20)]),
L('lagr-normal-modes','2. Small oscillations: coupled pendulums and their normal modes','2. 微小振動：結合振り子と基準振動',
 r"""Hang two or three pendulums of length \(\ell\) side by side and join neighbors by springs clamped a distance \(a\ell\) below the pivots. For small angles the Lagrangian is quadratic, \(L=\tfrac12\dot{\boldsymbol\theta}^{\mathsf T}M\dot{\boldsymbol\theta}-\tfrac12\boldsymbol\theta^{\mathsf T}K\boldsymbol\theta\): the mass matrix \(M=\mathrm{diag}(m_i\ell^2)\) comes from the kinetic energy, and the stiffness matrix \(K\) from gravity, \(m_ig\ell\) on the diagonal, plus each spring's \(\tfrac12ka^2\ell^2(\theta_i-\theta_j)^2\).

Try: Start one mode alone with the buttons, then pendulum 1 alone, and drag the gold clamp to change the coupling.

Try \(\boldsymbol\theta=\mathbf v\cos\omega t\): the equations \(M\ddot{\boldsymbol\theta}=-K\boldsymbol\theta\) become the generalized eigenproblem \(K\mathbf v=\omega^2M\mathbf v\). Its solutions are the normal modes, patterns in which every pendulum swings at the same frequency, and any motion from rest is a sum of them, \(\boldsymbol\theta(t)=\sum_jc_j\mathbf v_j\cos\omega_jt\) with \(c_j=\mathbf v_j^{\mathsf T}M\boldsymbol\theta_0\).

In one mode alone nothing changes but the phase. With pendulum 1 started alone the modes drift out of step: the energy passes to its neighbor and back, at the beat period.""",
 r"""長さ \(\ell\) の振り子を 2 本か 3 本並べてつるし、隣どうしを支点から \(a\ell\) 下に留めたばねでつなぎます。角度が小さいときラグランジアンは 2 次式 \(L=\tfrac12\dot{\boldsymbol\theta}^{\mathsf T}M\dot{\boldsymbol\theta}-\tfrac12\boldsymbol\theta^{\mathsf T}K\boldsymbol\theta\) になります。質量行列 \(M=\mathrm{diag}(m_i\ell^2)\) は運動エネルギーから、剛性行列 \(K\) は重力による対角成分 \(m_ig\ell\) と、各ばねの \(\tfrac12ka^2\ell^2(\theta_i-\theta_j)^2\) から来ます。

試す：ボタンで一つの基準振動だけを始め、次に振り子 1 だけを動かして始めてください。金色の留め具をドラッグすると結合が変わります。

\(\boldsymbol\theta=\mathbf v\cos\omega t\) とおくと、方程式 \(M\ddot{\boldsymbol\theta}=-K\boldsymbol\theta\) は一般化固有値問題 \(K\mathbf v=\omega^2M\mathbf v\) になります。その解が基準振動で、どの振り子も同じ振動数で振れるパターンです。静止から始まるどんな運動もその和 \(\boldsymbol\theta(t)=\sum_jc_j\mathbf v_j\cos\omega_jt\)（\(c_j=\mathbf v_j^{\mathsf T}M\boldsymbol\theta_0\)）で表されます。

一つの基準振動だけなら、変わるのは位相だけです。振り子 1 だけを動かして始めると基準振動の歩調がずれ、エネルギーがうなりの周期で隣へ移り、また戻ってきます。""",
 [('Mass matrix','質量行列',r"M=\mathrm{diag}(m_i\ell^2)"),
  ('Stiffness matrix','剛性行列',r"\begin{aligned}K={}&\mathrm{diag}(m_ig\ell)\\&{}+ka^2\ell^2\begin{pmatrix}1&-1&0\\-1&2&-1\\0&-1&1\end{pmatrix}\end{aligned}"),
  ('Normal modes','基準振動',r"\begin{aligned}K\mathbf v_j&=\omega_j^2M\mathbf v_j\\\mathbf v_i^{\mathsf T}M\mathbf v_j&=\delta_{ij}\end{aligned}"),
  ('Motion from rest','静止からの運動',r"\boldsymbol\theta(t)=\sum_j\bigl(\mathbf v_j^{\mathsf T}M\boldsymbol\theta_0\bigr)\mathbf v_j\cos\omega_jt"),
  ('Two equal pendulums','同じ振り子が 2 本',r"\begin{aligned}\omega_1^2&=\frac g\ell\\\omega_2^2&=\frac g\ell+\frac{2ka^2}m\\T_b&=\frac{2\pi}{\omega_2-\omega_1}\end{aligned}")],
 r'Two identical pendulums, \(\ell=1\) m and \(m=1\) kg, with \(k=3\) N/m clamped at \(a=0.5\). In the in-phase mode \((1,1)\) the spring never stretches, so \(\omega_1=\sqrt{9.81}=3.132\) rad/s. In the out-of-phase mode \((1,-1)\) each pendulum feels an extra \(2ka^2=1.5\) N·m per radian, so \(\omega_2=\sqrt{11.31}=3.363\) rad/s. Release pendulum 1 alone: \(\theta_1=A\cos\tfrac{(\omega_1+\omega_2)t}2\cos\tfrac{(\omega_2-\omega_1)t}2\) and \(\theta_2=A\sin\tfrac{(\omega_1+\omega_2)t}2\sin\tfrac{(\omega_2-\omega_1)t}2\), so the beat period is \(2\pi/0.2309=27.2\) s and pendulum 1 stands still, all its energy handed over, after \(13.6\) s.',
 r'同じ 2 本の振り子（\(\ell=1\) m、\(m=1\) kg）を \(k=3\) N/m のばねで \(a=0.5\) につなぎます。同位相の基準振動 \((1,1)\) ではばねは伸びないので \(\omega_1=\sqrt{9.81}=3.132\) rad/s です。逆位相の基準振動 \((1,-1)\) では各振り子に 1 rad あたり \(2ka^2=1.5\) N·m が余分にかかるので \(\omega_2=\sqrt{11.31}=3.363\) rad/s です。振り子 1 だけを放すと \(\theta_1=A\cos\tfrac{(\omega_1+\omega_2)t}2\cos\tfrac{(\omega_2-\omega_1)t}2\)、\(\theta_2=A\sin\tfrac{(\omega_1+\omega_2)t}2\sin\tfrac{(\omega_2-\omega_1)t}2\) なので、うなりの周期は \(2\pi/0.2309=27.2\) s で、\(13.6\) s 後に振り子 1 は止まり、エネルギーをすべて渡しています。',
 r'The modes are orthogonal with respect to \(M\), not in the ordinary sense, as soon as the masses differ; then the amplitudes \(c_j\) need \(M\) in the projection, and the hand-over between unequal pendulums is never complete. Everything here is linear: it assumes small angles (the figure uses \(0.1\) rad, about \(6^\circ\)) and springs whose line stays nearly horizontal. Real pendulums also lose energy, which the model leaves out.',
 r'質量が異なると、基準振動はふつうの意味ではなく \(M\) に関して直交します。そのとき振幅 \(c_j\) の射影には \(M\) が必要で、質量の異なる振り子の間ではエネルギーは完全には移りません。ここでの扱いはすべて線形で、角度が小さいこと（図では \(0.1\) rad、約 \(6^\circ\)）と、ばねがほぼ水平のままであることを仮定しています。実際の振り子はエネルギーも失いますが、このモデルでは無視しています。',
 'Why does the in-phase mode have the frequency of a single pendulum, whatever the spring?','同位相の基準振動の振動数が、ばねによらず 1 本の振り子と同じになるのはなぜですか？',
 r'In that mode both angles are always equal, so the spring keeps its natural length and exerts no force. Each pendulum then swings as if alone, at \(\sqrt{g/\ell}\); the spring only affects modes that stretch it.',
 r'その基準振動では二つの角度が常に等しいので、ばねは自然長のままで力を及ぼしません。そのため各振り子は単独のときと同じ \(\sqrt{g/\ell}\) で振れます。ばねが影響するのは、ばねを伸ばす基準振動だけです。',
 [c('n','Pendulums','振り子の数',2,3,1,2,[['Two','2 本'],['Three','3 本']]),p('k',r'Spring stiffness \(k\) (N/m)',r'ばね定数 \(k\)（N/m）',0,10,0.1,3),p('a',r'Clamp height \(a\) (fraction of \(\ell\))',r'留め具の位置 \(a\)（\(\ell\) に対する割合）',0.1,1,0.01,0.5),p('mu',r'Mass of pendulum 2, \(m_2/m\)',r'振り子 2 の質量 \(m_2/m\)',0.5,2,0.05,1),c('start','Start','初期状態',0,3,1,0,[['Pendulum 1 alone','振り子 1 だけ'],['Mode 1','基準振動 1'],['Mode 2','基準振動 2'],['Mode 3','基準振動 3']])]),
L('lagr-central-force','3. Central forces: the effective potential and Bertrand\'s theorem','3. 中心力：有効ポテンシャルとベルトランの定理',
 r"""A particle moving under a force that points at a fixed center has the Lagrangian \(L=\tfrac m2(\dot r^2+r^2\dot\varphi^2)-V(r)\) in polar coordinates. The angle \(\varphi\) does not appear, so its momentum \(\ell=mr^2\dot\varphi\) is conserved, and substituting it leaves a one-dimensional problem: \(E=\tfrac m2\dot r^2+U(r)\) with the effective potential \(U(r)=\ell^2/2mr^2+V(r)\). The first term is the angular-momentum barrier, which keeps the particle away from the center.

Try: Drag the energy level, change the exponent, and watch whether the orbit closes.

A level \(E\) above the minimum of \(U\) meets the curve at two turning points, and the orbit swings between \(r_{\min}\) and \(r_{\max}\); at the minimum the orbit is a circle; for an attractive \(V\to0\) and \(E\ge0\) there is no outer turning point and the particle escapes. Between the turning points the angle advances by \(\Delta\varphi=\int\ell\,dr/r^2\sqrt{2m(E-U)}\).

For the power laws \(V=kr^n/n\) used here, nearly circular orbits have \(\Delta\varphi=\pi/\sqrt{n+2}\), and only \(n=-1\) (gravity, \(\Delta\varphi=\pi\)) and \(n=2\) (an isotropic spring, \(\pi/2\)) keep that value at every energy. Every other law makes the orbit precess, a rosette that never closes.""",
 r"""固定された中心を向く力を受ける粒子のラグランジアンは、極座標で \(L=\tfrac m2(\dot r^2+r^2\dot\varphi^2)-V(r)\) です。角度 \(\varphi\) は現れないので、その運動量 \(\ell=mr^2\dot\varphi\) が保存され、これを代入すると 1 次元の問題 \(E=\tfrac m2\dot r^2+U(r)\) が残ります。\(U(r)=\ell^2/2mr^2+V(r)\) が有効ポテンシャルです。第 1 項は角運動量の障壁で、粒子を中心から遠ざけます。

試す：エネルギーの水平線をドラッグし、指数を変えて、軌道が閉じるかどうかを見てください。

\(U\) の最小値より上のエネルギー \(E\) の水平線は曲線と二つの折り返し点で交わり、軌道は \(r_{\min}\) と \(r_{\max}\) の間を往復します。最小値ちょうどなら軌道は円です。引力で \(V\to0\) となる場合に \(E\ge0\) なら外側の折り返し点はなく、粒子は逃げていきます。折り返し点の間で角度は \(\Delta\varphi=\int\ell\,dr/r^2\sqrt{2m(E-U)}\) だけ進みます。

ここで使うべき乗則 \(V=kr^n/n\) では、円に近い軌道で \(\Delta\varphi=\pi/\sqrt{n+2}\) となり、すべてのエネルギーでこの値を保つのは \(n=-1\)（重力、\(\Delta\varphi=\pi\)）と \(n=2\)（等方的なばね、\(\pi/2\)）だけです。それ以外の法則では軌道は歳差運動し、決して閉じないロゼットになります。""",
 [('Lagrangian','ラグランジアン',r"L=\tfrac m2\bigl(\dot r^2+r^2\dot\varphi^2\bigr)-V(r)"),
  ('Angular momentum','角運動量',r"\ell=mr^2\dot\varphi"),
  ('Energy','エネルギー',r"\begin{aligned}E&=\tfrac m2\dot r^2+U(r)\\U(r)&=\frac{\ell^2}{2mr^2}+V(r)\end{aligned}"),
  ('Radial motion','動径方向の運動',r"m\ddot r=\frac{\ell^2}{mr^3}-V'(r)"),
  ('Angle between turning points','折り返し点の間の角度',r"\Delta\varphi=\int_{r_{\min}}^{r_{\max}}\frac{\ell\,dr}{r^2\sqrt{2m\,(E-U(r))}}"),
  ('Power-law force, nearly circular','べき乗則、円に近い軌道',r"\begin{aligned}V&=\frac{k\,r^n}{n}\\\Delta\varphi&\to\frac{\pi}{\sqrt{n+2}}\quad(E\to E_c)\end{aligned}")],
 r'With \(m=\ell=k=1\) and \(n=-1\), \(U=1/2r^2-1/r\) has its minimum \(E_c=-0.5\) at \(r=1\). At \(E=-0.3\) the turning points solve \(2Er^2+2r-1=0\): \(r=(-1\pm\sqrt{0.4})/(-0.6)\), so \(r_{\min}=0.6126\) and \(r_{\max}=2.7208\), and their sum \(-1/E=3.333\) is the major axis of the Kepler ellipse, with \(\Delta\varphi=180^\circ\) exactly. For \(n=0.5\) a nearly circular orbit has \(\Delta\varphi=180^\circ/\sqrt{2.5}=113.8^\circ\), so each radial period turns it through \(227.7^\circ\) and the pericentre falls back \(132.3^\circ\) each time round; a more eccentric orbit at the same \(n\) has a smaller \(\Delta\varphi\) still.',
 r'\(m=\ell=k=1\)、\(n=-1\) とすると、\(U=1/2r^2-1/r\) は \(r=1\) で最小値 \(E_c=-0.5\) をとります。\(E=-0.3\) では折り返し点は \(2Er^2+2r-1=0\) の解で、\(r=(-1\pm\sqrt{0.4})/(-0.6)\) より \(r_{\min}=0.6126\)、\(r_{\max}=2.7208\) です。和 \(-1/E=3.333\) はケプラー楕円の長軸で、\(\Delta\varphi\) はちょうど \(180^\circ\) です。\(n=0.5\) では円に近い軌道の \(\Delta\varphi=180^\circ/\sqrt{2.5}=113.8^\circ\) で、動径方向の 1 周期で \(227.7^\circ\) 回るので、近点は 1 周ごとに \(132.3^\circ\) 後退します。同じ \(n\) でも離心率の大きい軌道では \(\Delta\varphi\) はさらに小さくなります。',
 r"The page uses units in which \(m=\ell=k=1\), which puts the circular orbit at \(r_c=1\). That costs nothing: a power-law potential has no length scale of its own, so changing \(\ell\) only rescales the picture. Bertrand's theorem asks for closure at every bound energy; for any \(n\) with \(\sqrt{n+2}\) rational the nearly circular orbits close approximately, but not the eccentric ones. At \(n=-2\) and below the barrier no longer wins near the center and orbits can fall in.",
 r'このページでは \(m=\ell=k=1\) の単位を使い、円軌道を \(r_c=1\) に置いています。これで失うものはありません。べき乗則のポテンシャルには固有の長さの尺度がないので、\(\ell\) を変えても図の縮尺が変わるだけです。ベルトランの定理が求めるのは、すべての束縛エネルギーで軌道が閉じることです。\(\sqrt{n+2}\) が有理数となる \(n\) なら円に近い軌道はほぼ閉じますが、離心率の大きい軌道は閉じません。\(n=-2\) 以下では中心の近くで障壁が勝てなくなり、軌道は中心に落ち込むことがあります。',
 'Why does every orbit, bound or not, have a smallest distance from the center when the angular momentum is not zero?','角運動量が 0 でなければ、束縛されていてもいなくても、どの軌道にも中心からの最小距離があるのはなぜですか？',
 r'The barrier \(\ell^2/2mr^2\) grows without bound as \(r\to0\), faster than any potential \(kr^n/n\) with \(n>-2\) can fall. So \(U(r)\) exceeds any fixed energy near the center, and the level \(E\) must meet the curve at an inner turning point \(r_{\min}>0\).',
 r'障壁 \(\ell^2/2mr^2\) は \(r\to0\) で限りなく大きくなり、\(n>-2\) のどのポテンシャル \(kr^n/n\) が下がるよりも速く増えます。そのため中心の近くでは \(U(r)\) はどんな一定のエネルギーよりも大きくなり、水平線 \(E\) は必ず内側の折り返し点 \(r_{\min}>0\) で曲線と交わります。',
 [p('n',r'Exponent \(n\) in \(V=r^n/n\)',r'\(V=r^n/n\) の指数 \(n\)',-1.8,3,0.05,0.5),p('de',r'Energy above circular, \(E-E_c\)',r'円軌道からのエネルギー \(E-E_c\)',0,2.5,0.01,0.6)])])
