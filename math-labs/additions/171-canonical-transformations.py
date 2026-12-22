
# Addition by hand: canonical transformations (exec'd by build.py). Lab 1 is 3D.
add_expansion('canonical-transformations','Canonical transformations: Hamilton–Jacobi and action-angle variables','正準変換：ハミルトン＝ヤコビとアクション角変数',r"""Hamilton's equations \(\dot q=\partial H/\partial p\), \(\dot p=-\partial H/\partial q\) keep their form under far more changes of variables than Lagrange's do: any map \((q,p)\mapsto(Q,P)\) that preserves the symplectic form \(dp\wedge dq=dP\wedge dQ\), or equivalently the Poisson bracket \(\{Q,P\}=1\), sends Hamiltonian flows to Hamiltonian flows. Such canonical transformations mix positions and momenta freely, and they can be built from a generating function: for \(F_2(q,P)\), the rules \(p=\partial F_2/\partial q\), \(Q=\partial F_2/\partial P\) and \(K=H+\partial F_2/\partial t\) give a canonical map and the new Hamiltonian.

The art is to choose new variables in which the motion is trivial. If \(F_2=S(q,P,t)\) makes the new Hamiltonian vanish, every new variable is constant, and \(S\) must solve the Hamilton–Jacobi equation \(H(q,\partial S/\partial q,t)+\partial S/\partial t=0\); for a conserved energy \(S=W(q)-Et\) and \(H(q,\nabla W)=E\). The function \(W\) is Hamilton's characteristic function, the action \(\int\mathbf p\cdot d\mathbf q\) accumulated along trajectories, and its level surfaces are wavefronts to which the trajectories are normal: this is the optical-mechanical analogy that Schrödinger turned into wave mechanics.

For a bound periodic motion the natural new momentum is the action \(J=\frac1{2\pi}\oint p\,dq\), the phase-space area of the orbit over \(2\pi\), and its conjugate is an angle \(\theta\) that advances uniformly at \(\omega(J)=dE/dJ\). Action-angle variables turn every integrable system into uniform motion on tori; the action is the quantity that survives slow changes of the system (an adiabatic invariant) and the one that the old quantum theory set equal to \(n\hbar\).

The experiments show orbits becoming straight lines in action-angle variables, a pendulum whose string is pulled keeping its action while its energy changes, and the fronts of constant action crossing a family of trajectories at right angles.""",r"""ハミルトンの方程式 \(\dot q=\partial H/\partial p\)、\(\dot p=-\partial H/\partial q\) は、ラグランジュの方程式よりもはるかに多くの変数変換のもとで形を保ちます。シンプレクティック形式 \(dp\wedge dq=dP\wedge dQ\)、あるいは同じことですがポアソン括弧 \(\{Q,P\}=1\) を保つ写像 \((q,p)\mapsto(Q,P)\) は、ハミルトン流をハミルトン流へ送ります。このような正準変換は位置と運動量を自由に混ぜ、母関数から作ることができます。\(F_2(q,P)\) に対して \(p=\partial F_2/\partial q\)、\(Q=\partial F_2/\partial P\)、\(K=H+\partial F_2/\partial t\) とすると、正準な写像と新しいハミルトニアンが得られます。

腕の見せどころは、運動が自明になる新しい変数を選ぶことです。\(F_2=S(q,P,t)\) で新しいハミルトニアンが 0 になれば新しい変数はすべて定数で、\(S\) はハミルトン・ヤコビ方程式 \(H(q,\partial S/\partial q,t)+\partial S/\partial t=0\) を満たさなければなりません。エネルギーが保存されるなら \(S=W(q)-Et\)、\(H(q,\nabla W)=E\) です。関数 \(W\) はハミルトンの特性関数で、軌道に沿って積み重なる作用 \(\int\mathbf p\cdot d\mathbf q\) です。その等位面は波面で、軌道はそれに垂直です。これが光学と力学の類推で、シュレーディンガーはこれを波動力学に変えました。

束縛された周期運動では、自然な新しい運動量はアクション \(J=\frac1{2\pi}\oint p\,dq\)、つまり軌道の相空間での面積を \(2\pi\) で割ったものです。それに共役なのは角度 \(\theta\) で、\(\omega(J)=dE/dJ\) で一様に進みます。アクション角変数は、積分可能なあらゆる系をトーラス上の一様な運動に変えます。アクションは系のゆっくりした変化を生き延びる量（断熱不変量）であり、前期量子論が \(n\hbar\) とおいた量でもあります。

ここでの実験では、アクション角変数で軌道がまっすぐな線になる様子、糸を引かれた振り子がエネルギーを変えながらアクションを保つ様子、作用一定の波面が軌道の族と直角に交わる様子を見ます。""",'physics','Hamilton\'s equations and phase space; Poisson brackets and Liouville\'s theorem; the Lagrangian and the action principle; line integrals and the gradient; the simple pendulum','ハミルトンの方程式と相空間、ポアソン括弧とリウヴィルの定理、ラグランジアンと作用原理、線積分と勾配、単振り子','D. Tong · Classical Dynamics, Cambridge lecture notes, chapter 4: The Hamiltonian formalism','https://www.damtp.cam.ac.uk/user/tong/dynamics.html',[
L('ct-action-angle','1. Action-angle variables: orbits become straight lines','1. アクション角変数：軌道がまっすぐな線になる',
 r"""A system with one degree of freedom and a conserved energy moves along a level curve of \(H(q,p)\); the 3D view shows \(H\) as a surface over the phase plane, and the orbit of energy \(E\) as its waterline. Two numbers describe where the system is: which loop it is on, and how far round that loop it has got.

Try: Drag the handle in 3D, on the phase plane or on the \(J\) line to change the orbit.

The first is best measured by the action \(J(E)=\frac1{2\pi}\oint p\,dq\), the area enclosed by the loop divided by \(2\pi\). The second is the angle \(\theta\), defined so that it grows uniformly with time and gains \(2\pi\) per circuit.

The map \((q,p)\mapsto(\theta,J)\) is canonical: it preserves areas, so a patch of phase space covers the same area in the \((\theta,J)\) strip. Its generating function is \(F_2(q,J)=\int^q p(q',J)\,dq'\), and \(\theta=\partial F_2/\partial J\). Because \(H\) depends on \(J\) alone, Hamilton's equations in the new variables read \(\dot J=0\) and \(\dot\theta=\partial H/\partial J=\omega(J)\): the frequency is the slope \(dE/dJ\).

For the harmonic oscillator \(H=\tfrac12(p^2+q^2)\), every orbit is a circle of area \(2\pi E\), so \(J=E\) and \(\omega=1\) for all amplitudes, and \(\theta\) is just the polar angle. For the pendulum \(H=\tfrac12p^2+1-\cos q\) the loops are no longer circles. With \(k^2=E/2\) the action is \(J=\tfrac8\pi\big[E(k)-(1-k^2)K(k)\big]\) and the frequency \(\omega=\pi/2K(k)\) in terms of complete elliptic integrals; as the swing approaches the upside-down position the period grows without bound, and the separatrix \(E=2\) has \(J=8/\pi\). The dots mark equal steps of time: crowded at the slow turning points in \((q,p)\), evenly spaced in \((\theta,J)\).""",
 r"""自由度 1 でエネルギーが保存される系は、\(H(q,p)\) の等高線に沿って動きます。3D 図は \(H\) を相平面の上の曲面として示し、エネルギー \(E\) の軌道はその水際線です。系がどこにいるかは 2 つの数で表せます。どのループの上にいるかと、そのループをどこまで回ったかです。

試す：3D 図、相平面、\(J\) の線の上のハンドルをドラッグすると軌道が変わります。

前者はアクション \(J(E)=\frac1{2\pi}\oint p\,dq\)、つまりループが囲む面積を \(2\pi\) で割ったもので測るのが最もよく、後者は時間とともに一様に増え、一周で \(2\pi\) 進むように定めた角度 \(\theta\) です。

写像 \((q,p)\mapsto(\theta,J)\) は正準で面積を保つので、相空間の小片は \((\theta,J)\) の帯の上でも同じ面積を占めます。母関数は \(F_2(q,J)=\int^q p(q',J)\,dq'\) で、\(\theta=\partial F_2/\partial J\) です。\(H\) は \(J\) だけに依存するので、新しい変数でのハミルトンの方程式は \(\dot J=0\)、\(\dot\theta=\partial H/\partial J=\omega(J)\) となり、振動数は傾き \(dE/dJ\) です。

調和振動子 \(H=\tfrac12(p^2+q^2)\) では、どの軌道も面積 \(2\pi E\) の円なので、振幅によらず \(J=E\)、\(\omega=1\) で、\(\theta\) はただの極角です。振り子 \(H=\tfrac12p^2+1-\cos q\) ではループはもはや円ではありません。\(k^2=E/2\) とすると、完全楕円積分を使ってアクションは \(J=\tfrac8\pi\big[E(k)-(1-k^2)K(k)\big]\)、振動数は \(\omega=\pi/2K(k)\) です。振れが逆さまの位置に近づくと周期は限りなく長くなり、セパラトリクス \(E=2\) では \(J=8/\pi\) です。点は等しい時間の刻みを示します。\((q,p)\) では遅い折り返し点で混み合い、\((\theta,J)\) では等間隔に並びます。""",
 [('Action','アクション',r"J=\frac1{2\pi}\oint p\,dq"),
  ('Uniform angle','一様に進む角',r"\dot\theta=\frac{\partial H}{\partial J}=\omega(J)"),
  ('Pendulum','振り子',r"\begin{aligned}J_{\text{pend}}&=\frac8\pi\big[E(k)-(1-k^2)K(k)\big]\\\omega&=\frac{\pi}{2K(k)}\\k^2&=\frac E2\end{aligned}")],
 r"For the pendulum at \(E=1\) (an amplitude of \(90^\circ\)), \(k=1/\sqrt2\), \(K=1.8541\) and \(E(k)=1.3506\), so \(J=\tfrac8\pi(1.3506-0.5\times1.8541)=1.0787\) and \(\omega=\pi/(2\times1.8541)=0.8472\): the period is \(7.416\), 18% longer than the small-swing \(2\pi\). The oscillator at the same energy has \(J=1\) and \(\omega=1\).",
 r"振り子の \(E=1\)（振幅 \(90^\circ\)）では \(k=1/\sqrt2\)、\(K=1.8541\)、\(E(k)=1.3506\) なので、\(J=\tfrac8\pi(1.3506-0.5\times1.8541)=1.0787\)、\(\omega=\pi/(2\times1.8541)=0.8472\) です。周期は \(7.416\) で、小さな振れの \(2\pi\) より 18% 長くなります。同じエネルギーの調和振動子では \(J=1\)、\(\omega=1\) です。",
 r"Action-angle variables exist only where the motion is bounded and periodic: on the pendulum's separatrix the period is infinite and \(\theta\) is undefined, and outside it the rotating orbits need their own action \(\frac1{2\pi}\int_{-\pi}^{\pi}p\,dq\). The 3D surface is drawn with its height scaled by 0.45.",
 r"アクション角変数は、運動が有界で周期的なところでしか存在しません。振り子のセパラトリクスでは周期が無限大で \(\theta\) は定まらず、その外側の回転する軌道には別のアクション \(\frac1{2\pi}\int_{-\pi}^{\pi}p\,dq\) が必要です。3D 曲面は高さを 0.45 倍に縮めて描いています。",
 'For the oscillator, why is the action simply the energy divided by the frequency?','調和振動子で、アクションがエネルギーを振動数で割ったものになるのはなぜですか？',
 r"With \(H=\tfrac12(p^2/m+m\omega^2q^2)\) the orbit of energy \(E\) is an ellipse with semi-axes \(\sqrt{2E/m\omega^2}\) and \(\sqrt{2mE}\), of area \(\pi\sqrt{2E/m\omega^2}\sqrt{2mE}=2\pi E/\omega\). Dividing by \(2\pi\) gives \(J=E/\omega\).",
 r"\(H=\tfrac12(p^2/m+m\omega^2q^2)\) では、エネルギー \(E\) の軌道は半軸 \(\sqrt{2E/m\omega^2}\) と \(\sqrt{2mE}\) の楕円で、面積は \(\pi\sqrt{2E/m\omega^2}\sqrt{2mE}=2\pi E/\omega\) です。\(2\pi\) で割ると \(J=E/\omega\) になります。",
 [c('sys','System','系',0,1,1,1,[['Harmonic oscillator','調和振動子'],['Pendulum','振り子']]),p('E',r'Energy \(E\)',r'エネルギー \(E\)',0.05,1.95,0.01,1)]),
L('ct-adiabatic','2. Adiabatic invariance: pulling a pendulum\'s string slowly','2. 断熱不変性：振り子の糸をゆっくり引く',
 r"""At the Solvay conference of 1911 Lorentz asked what happens to a pendulum whose string is pulled slowly up through a hole, and Einstein answered that the energy divided by the frequency stays constant. That is the action.

Try: Press Play to watch the string being pulled; drag the gold point to change the starting amplitude.

Shortening the string does work on the bob, since the hand pulls against the tension, so the energy is not conserved, and the frequency \(\sqrt{g/\ell}\) rises as well; what survives is the ratio. The general statement is the adiabatic theorem of classical mechanics: if a parameter \(\lambda\) of a periodic system changes on a time scale much longer than the period, the action \(J=\frac1{2\pi}\oint p\,dq\) is conserved, with an error that vanishes faster than any power of the slowness for a smooth change.

The reason is visible in action-angle variables. With \(\lambda\) varying, the generating function depends on time, the new Hamiltonian picks up \(\dot\lambda\,\partial F_2/\partial\lambda\), and \(\dot J=-\dot\lambda\,\partial^2F_2/\partial\theta\,\partial\lambda\). The right-hand side oscillates with \(\theta\) and has zero average over a circuit, so over a slow change it cancels out, leaving only small wiggles at the swing frequency.

For small swings \(J=E/\omega\), so as the length goes from \(\ell_0\) to \(\ell_1\) the energy scales as \(\omega\propto\ell^{-1/2}\), and since \(E=\tfrac12mg\ell\theta_{\max}^2\) the amplitude scales as \(\theta_{\max}\propto\ell^{-3/4}\): a pendulum pulled up swings wider. The experiment integrates \(\ddot\theta+2(\dot\ell/\ell)\dot\theta+(g/\ell)\sin\theta=0\), which follows from \(\tfrac{d}{dt}(m\ell^2\dot\theta)=-mg\ell\sin\theta\), and evaluates the action at each instant with the frozen length, using the pendulum's exact \(J\). Make the change last forty swings and \(J\) holds to a few parts in ten thousand; make it last half a swing and \(J\) jumps by tens of percent.

The same invariance explains why the old quantum theory quantized the action, why charged particles spiral along magnetic field lines conserving their magnetic moment, and why a mirror machine can trap a plasma.""",
 r"""1911 年のソルベー会議でローレンツは、穴を通して糸をゆっくり引き上げた振り子はどうなるかと問い、アインシュタインはエネルギーを振動数で割ったものが一定に保たれると答えました。それがアクションです。

試す：再生を押すと糸が引かれる様子が見られます。金色の点をドラッグすると最初の振幅が変わります。

糸を短くすると、手が張力に逆らって引くのでおもりに仕事がなされ、エネルギーは保存されません。振動数 \(\sqrt{g/\ell}\) も上がります。残るのはその比です。一般的な主張は古典力学の断熱定理です。周期的な系のパラメータ \(\lambda\) が周期よりずっと長い時間をかけて変わるなら、アクション \(J=\frac1{2\pi}\oint p\,dq\) は保存され、変化が滑らかなら誤差はゆっくりさのどんなべきよりも速く 0 に近づきます。

その理由はアクション角変数で見えます。\(\lambda\) が変わると母関数は時間に依存し、新しいハミルトニアンに \(\dot\lambda\,\partial F_2/\partial\lambda\) が加わって、\(\dot J=-\dot\lambda\,\partial^2F_2/\partial\theta\,\partial\lambda\) となります。右辺は \(\theta\) とともに振動し、一周の平均は 0 なので、ゆっくりした変化の間に打ち消し合い、振れの振動数での小さな揺れだけが残ります。

小さな振れでは \(J=E/\omega\) なので、長さが \(\ell_0\) から \(\ell_1\) に変わるとエネルギーは \(\omega\propto\ell^{-1/2}\) に比例して変わり、\(E=\tfrac12mg\ell\theta_{\max}^2\) なので振幅は \(\theta_{\max}\propto\ell^{-3/4}\) に比例します。引き上げられた振り子は大きく振れるのです。実験では \(\tfrac{d}{dt}(m\ell^2\dot\theta)=-mg\ell\sin\theta\) から得られる \(\ddot\theta+2(\dot\ell/\ell)\dot\theta+(g/\ell)\sin\theta=0\) を積分し、各瞬間の長さを止めたときのアクションを振り子の厳密な \(J\) で計算します。変化に 40 回の振動をかけると \(J\) は 1 万分の数まで保たれ、半回の振動で変えると数十パーセント跳びます。

同じ不変性が、前期量子論がアクションを量子化した理由、荷電粒子が磁気モーメントを保ちながら磁力線に沿ってらせんを描く理由、磁気ミラーがプラズマを閉じ込められる理由を説明します。""",
 [('Conserved action','保存されるアクション',r"J=\frac1{2\pi}\oint p\,dq\approx\frac E\omega=\text{const}"),
  ('Frequency','振動数',r"\omega=\sqrt{g/\ell}"),
  ('Energy','エネルギー',r"E\propto\ell^{-1/2}"),
  ('Amplitude','振幅',r"\theta_{\max}\propto\ell^{-3/4}")],
 r"Shortening the string from 1 m to 0.4 m over 20 swings raises the frequency by \(\sqrt{2.5}=1.581\). A 20° swing ends at 40.2°, against the small-swing prediction \(20^\circ\times0.4^{-3/4}=39.8^\circ\); the energy grows by a factor 1.563, slightly less than 1.581 because the swing is no longer small; and \(J\) returns to within 0.01% of its starting value.",
 r"糸を 20 回の振動の間に 1 m から 0.4 m に短くすると、振動数は \(\sqrt{2.5}=1.581\) 倍になります。20° の振れは 40.2° で終わり、小さな振れの予測 \(20^\circ\times0.4^{-3/4}=39.8^\circ\) と比べられます。エネルギーは 1.563 倍で、振れがもう小さくないので 1.581 よりわずかに小さくなります。\(J\) は最初の値の 0.01% 以内に戻ります。",
 r"During the change the instantaneous \(J\) wobbles slightly at twice the swing frequency; only its long-run value is invariant. The invariance fails when the period becomes comparable to the time scale of the change, and also near a separatrix, where the period diverges: a pendulum driven across from swinging to rotating does not keep its action.",
 r"変化の間、瞬間の \(J\) は振れの振動数の 2 倍でわずかに揺れます。不変なのは長い目で見た値だけです。周期が変化の時間尺度と同じくらいになると不変性は破れます。周期が発散するセパラトリクスの近くでも破れ、振れる運動から回転へと移る振り子はアクションを保ちません。",
 'A child on a swing pumps by standing up at the bottom and crouching at the ends. Is this an adiabatic change?','ブランコに乗った子どもは、最下点で立ち上がり、端でしゃがんで振れを大きくします。これは断熱的な変化ですか？',
 r"No. The effective length changes twice per swing, in step with the motion, so the change is neither slow nor uncorrelated with the angle. This is parametric resonance, and it pumps the action up rather than keeping it fixed.",
 r"いいえ。実効的な長さが運動に合わせて 1 回の振れに 2 回変わるので、変化はゆっくりでも角度と無関係でもありません。これはパラメータ共振で、アクションを一定に保つのではなく増やします。",
 [p('ratio',r'Final length \(\ell_1/\ell_0\)',r'最後の長さ \(\ell_1/\ell_0\)',0.4,4,0.05,0.4),p('tau',r'Duration of the change (swings of \(T_0\))',r'変化にかける時間（\(T_0\) の回数）',0.5,40,0.5,20),p('th0',r'Starting amplitude \(\theta_0\) (°)',r'最初の振幅 \(\theta_0\)（°）',5,45,1,20)]),
L('ct-hj-wavefront','3. Hamilton–Jacobi: rays are normals to fronts of constant action','3. ハミルトン＝ヤコビ：光線は作用一定の波面に垂直',
 r"""Fix the energy \(E\) and follow every trajectory that leaves a source, accumulating along each the action \(W=\int\mathbf p\cdot d\mathbf q=\int|\mathbf p|\,ds\). The surfaces \(W=\) const are wavefronts, and the theorem behind the Hamilton–Jacobi equation is that the trajectories cross them at right angles, with \(\mathbf p=\nabla W\).

Try: Press Play to grow the fronts, and drag the gold point to change the speed or move the potential.

Then \(H(\mathbf q,\nabla W)=E\), which for \(H=\tfrac12|\mathbf p|^2+V\) is the eikonal equation \(|\nabla W|=\sqrt{2(E-V)}\): mechanics at fixed energy is geometrical optics with refractive index \(n=\sqrt{2(E-V)}\), and Maupertuis's principle \(\delta\int|\mathbf p|\,ds=0\) is Fermat's. Why perpendicular? Compare two nearby trajectories from the same source: the first variation of \(\int\mathbf p\cdot d\mathbf q\) along a true trajectory is \(\mathbf p\cdot\delta\mathbf q\) at the far end, so moving along a front, where \(W\) does not change, means \(\mathbf p\cdot\delta\mathbf q=0\).

The experiment shows two cases. A point source in a uniform field \(V=gy\) sends out parabolas, and the action along the ray at launch angle \(\alpha\) is \(W=v^2t-g\big(v\sin\alpha\,t^2-\tfrac13gt^3\big)\); the fronts are curved shells that stay perpendicular to the parabolas, and the rays fill only the inside of the envelope \(y=\frac{v^2}{2g}-\frac{gx^2}{2v^2}\), the parabola of safety, where the fronts fold into cusps. A parallel beam crossing a Gaussian well or hill starts with straight fronts; a well, where particles speed up, acts like a converging lens and focuses the beam into a caustic, and a hill acts like a diverging one.

In quantum mechanics \(W/\hbar\) is the phase of the wave function in the short-wavelength limit, and the fronts are its crests.""",
 r"""エネルギー \(E\) を固定し、源から出るすべての軌道をたどって、それぞれに沿って作用 \(W=\int\mathbf p\cdot d\mathbf q=\int|\mathbf p|\,ds\) を積み重ねます。\(W=\) 一定の面は波面で、ハミルトン・ヤコビ方程式の背後にある定理は、軌道がそれと直角に交わり \(\mathbf p=\nabla W\) となることです。

試す：再生を押すと波面が広がり、金色の点をドラッグすると速さが変わったりポテンシャルが動いたりします。

すると \(H(\mathbf q,\nabla W)=E\) で、\(H=\tfrac12|\mathbf p|^2+V\) ではアイコナール方程式 \(|\nabla W|=\sqrt{2(E-V)}\) になります。エネルギーを固定した力学は、屈折率 \(n=\sqrt{2(E-V)}\) の幾何光学であり、モーペルテュイの原理 \(\delta\int|\mathbf p|\,ds=0\) はフェルマーの原理です。なぜ垂直なのでしょうか。同じ源から出た近くの 2 本の軌道を比べます。本当の軌道に沿った \(\int\mathbf p\cdot d\mathbf q\) の第 1 変分は遠い端での \(\mathbf p\cdot\delta\mathbf q\) なので、\(W\) が変わらない波面に沿って動くことは \(\mathbf p\cdot\delta\mathbf q=0\) を意味します。

実験では 2 つの場合を示します。一様な場 \(V=gy\) の中の点源は放物線を送り出し、打ち出し角 \(\alpha\) の光線に沿った作用は \(W=v^2t-g\big(v\sin\alpha\,t^2-\tfrac13gt^3\big)\) です。波面は放物線に垂直を保つ曲がった殻で、光線は包絡線 \(y=\frac{v^2}{2g}-\frac{gx^2}{2v^2}\)、つまり安全放物線の内側だけを満たし、そこで波面は尖点をもって折れ重なります。ガウス形の井戸や山を横切る平行ビームは、まっすぐな波面から始まります。粒子が速くなる井戸は凸レンズのように働いてビームを火面へ集め、山は凹レンズのように働きます。

量子力学では、短波長極限で \(W/\hbar\) が波動関数の位相で、波面はその山の位置です。""",
 [('Momentum','運動量',r"\mathbf p=\nabla W"),
  ('Hamilton–Jacobi equation','ハミルトン・ヤコビ方程式',r"\tfrac12|\nabla W|^2+V=E"),
  ('Action along a ray','光線に沿った作用',r"W=\int\mathbf p\cdot d\mathbf q"),
  ('Parabola of safety','安全放物線',r"y_{\text{env}}=\frac{v^2}{2g}-\frac{gx^2}{2v^2}")],
 r"With \(v=1\) and \(g=1\), \(E=\tfrac12\) at the source. The ray launched straight up rises to \(y=\tfrac12\), the apex of the envelope, and gathers \(W=\int_0^{1/2}\sqrt{1-2y}\,dy=\tfrac13\) on the way; the formula gives the same, \(1-\big(1-\tfrac13\big)=\tfrac13\) at \(t=1\). On the level of the source the envelope reaches \(x=\pm v^2/g=\pm1\), the maximum range.",
 r"\(v=1\)、\(g=1\) では源で \(E=\tfrac12\) です。真上に打ち出した光線は包絡線の頂点 \(y=\tfrac12\) まで上り、その間に \(W=\int_0^{1/2}\sqrt{1-2y}\,dy=\tfrac13\) を集めます。式でも \(t=1\) で \(1-\big(1-\tfrac13\big)=\tfrac13\) と同じになります。源の高さでは包絡線は \(x=\pm v^2/g=\pm1\)、つまり最大到達距離に達します。",
 r"Where neighboring rays cross, at the envelope and at caustics, \(W\) becomes many-valued and the fronts form cusps; the gradient \(\nabla W\) is not defined there, and in quantum mechanics this is where the short-wavelength approximation fails and the Airy function takes over. The fronts are drawn by joining the points of equal \(W\) on neighboring rays.",
 r"隣り合う光線が交わる包絡線や火面では、\(W\) は多価になり波面は尖点をつくります。そこでは勾配 \(\nabla W\) は定まらず、量子力学では短波長近似が破れてエアリー関数が代わりを務めます。波面は、隣り合う光線の上で \(W\) が等しい点を結んで描いています。",
 'In a uniform field, can a particle of speed v launched from the origin reach the point (0, v²/g)?','一様な場の中で、原点から速さ v で打ち出した粒子は点 (0, v²/g) に届きますか？',
 r"No. Energy conservation limits the height to \(v^2/2g\), the apex of the envelope; every point above the parabola of safety \(y=v^2/2g-gx^2/2v^2\) is out of reach, and no front of \(W\) extends there.",
 r"届きません。エネルギー保存により高さは包絡線の頂点 \(v^2/2g\) までに限られます。安全放物線 \(y=v^2/2g-gx^2/2v^2\) より上の点には届かず、\(W\) の波面もそこには広がりません。",
 [c('mode','Set-up','設定',0,1,1,0,[['Point source in a uniform field','一様な場の中の点源'],['Beam through a well or hill','井戸や山を通るビーム']]),p('v',r'Launch speed \(v\)',r'打ち出しの速さ \(v\)',0.6,1.6,0.05,1),p('h',r'Depth or height \(V_0/E\)',r'深さまたは高さ \(V_0/E\)',-1.5,0.9,0.05,-1),p('yc',r'Offset of the potential \(y_c\)',r'ポテンシャルの位置 \(y_c\)',-1,1,0.05,0.3)])])
