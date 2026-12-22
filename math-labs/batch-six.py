# Six topics added 2026-09-22: Lie groups, Hamiltonian mechanics, stochastic processes,
# solid-state physics, control theory, logic and computability.
# Imported by build.py (exec'd in its namespace so add_expansion, L and p are available).

def c(key,en,ja,lo,hi,step,value,options):return [key,en,ja,lo,hi,step,value,options]

add_expansion('lie-groups','Lie groups and Lie algebras: continuous symmetry','リー群とリー代数：連続的な対称性','Exponentials of rotations, the double cover, and why the bracket measures failure to commute.','回転の指数写像・二重被覆・交換子が非可換性を測る理由を見ます。','geometry','Linear algebra and group theory','線形代数と群論','MIT OpenCourseWare · Introduction to Lie Groups','https://ocw.mit.edu/courses/18-755-introduction-to-lie-groups-fall-2004/',[
L('exp-map','1. The exponential map','1. 指数写像',
 r'A rotation is the exponential of an infinitesimal one. Choose an axis and an angle, then add terms of the power series one at a time. The true rotation moves a point around a circle; each truncated series lands off that circle, and the gap closes as terms are added. Drag in the figure to turn the view.',
 r'回転は無限小回転の指数関数です。軸と角度を選び、べき級数の項を一つずつ加えてください。本当の回転は点を円に沿って動かしますが、打ち切った級数はその円から外れ、項を増やすとずれが縮みます。図をドラッグすると視点を回せます。',
 [r"\begin{aligned}R(\theta)&=e^{\theta K}=\sum_{n=0}^{\infty}\frac{(\theta K)^n}{n!}\\&=I+\sin\theta\,K+(1-\cos\theta)\,K^2\end{aligned}"],
 r'For a unit axis \(\mathbf n\), \(K\mathbf v=\mathbf n\times\mathbf v\) and \(K^3=-K\), so the whole series collapses to Rodrigues’ formula. The trace of \(R\) is \(1+2\cos\theta\).',
 r'単位軸 \(\mathbf n\) について \(K\mathbf v=\mathbf n\times\mathbf v\)、\(K^3=-K\) なので、級数全体がロドリゲスの公式にまとまります。\(R\) のトレースは \(1+2\cos\theta\) です。',
 r'A truncated series is not a rotation: it stretches lengths, so \(R^{\mathsf T}R\neq I\). Only the full sum lies in the group.',
 r'打ち切った級数は回転ではありません。長さを伸縮させるので \(R^{\mathsf T}R\neq I\) です。群に属するのは級数の和全体だけです。',
 'Why does a skew-symmetric K give an orthogonal exponential?','なぜ反対称な K の指数関数は直交行列になるのですか？',
 r'Because \((e^{\theta K})^{\mathsf T}=e^{\theta K^{\mathsf T}}=e^{-\theta K}\), which is the inverse of \(e^{\theta K}\).',
 r'\((e^{\theta K})^{\mathsf T}=e^{\theta K^{\mathsf T}}=e^{-\theta K}\) が \(e^{\theta K}\) の逆行列だからです。',
 [p('theta','Rotation angle θ (degrees)','回転角 θ（度）',0,360,1,150),p('terms','Series terms N','級数の項数 N',1,16,1,3),p('tilt','Axis tilt from z (degrees)','z 軸からの軸の傾き（度）',0,90,1,35)]),
L('double-cover','2. The double cover: 720° to come home','2. 二重被覆：戻るのに 720°',
 r'Turn an object about a fixed axis. Its orientation returns after 360°, but the unit quaternion that produced it has only reached −1; it needs a second full turn to return to +1. The ribbon tied to the wall records the same fact. At 720°, drag Untwist: the double twist straightens while the block stays still. At 360° no such move exists.',
 r'物体を固定軸のまわりに回します。姿勢は 360° で元に戻りますが、それを生む単位四元数はまだ −1 にしか達していません。+1 に戻るにはもう一回転が必要です。壁に結んだリボンも同じことを記録します。720° で「ほどく」をドラッグすると、ブロックは静止したまま二重のねじれがまっすぐになります。360° ではそのような動かし方はありません。',
 [('Unit quaternion','単位四元数',r"\begin{aligned}q(\theta)={}&\cos\tfrac{\theta}{2}\\&{}+\sin\tfrac{\theta}{2}\,(n_x\mathbf i+n_y\mathbf j+n_z\mathbf k)\end{aligned}"),
  ('Rotation of a vector','ベクトルの回転',r"R_q(\mathbf v)=q\,\mathbf v\,\bar q")],
 r'Both \(q\) and \(-q\) give the same rotation, so the map \(SU(2)\to SO(3)\) is two to one. At \(\theta=360^\circ\), \(q=-1\) yet \(R_q=I\).',
 r'\(q\) と \(-q\) は同じ回転を与えるので、写像 \(SU(2)\to SO(3)\) は二対一です。\(\theta=360^\circ\) で \(q=-1\) ですが \(R_q=I\) です。',
 r'The ribbon picture is a faithful statement about loops in \(SO(3)\), whose fundamental group is \(\mathbb Z/2\); it is not a claim that physical ribbons carry spin.',
 r'リボンの図は、基本群が \(\mathbb Z/2\) である \(SO(3)\) のループについての正確な主張です。現実のリボンがスピンを持つという主張ではありません。',
 'Which loop in SO(3) can be shrunk to a point?','SO(3) のどのループが一点に縮められますか？',
 r'The 720° loop. The 360° loop cannot, because its lift to \(SU(2)\) ends at \(-1\) instead of closing.',
 r'720° のループです。360° のループは縮められません。\(SU(2)\) への持ち上げが閉じずに \(-1\) で終わるためです。',
 [p('angle','Rotation angle (degrees)','回転角（度）',0,720,1,360)]),
L('commutator','3. The bracket measures failure to commute','3. 括弧積は非可換性を測る',
 r"""Rotate by ε about x, then y, then undo x, then undo y. If rotations commuted you would return to the start. You do not: the loop leaves a gap, and the leftover rotation is a turn of about ε² about the z axis (clockwise seen from above). The log–log plot shows the gap shrinking with slope 2.

Try: Shrink ε and watch the gap close much faster than the angle itself.""",
 r"""x 軸まわりに ε、次に y 軸まわりに ε 回し、それから x、y の順に戻します。回転が可換なら出発点に戻りますが、戻りません。ループには隙間が残り、残った回転は z 軸まわりのおよそ ε² の回転（上から見て時計回り）です。両対数グラフでは隙間が傾き 2 で縮みます。

試す：ε を小さくし、隙間が角度そのものよりずっと速く縮む様子を見てください。""",
 [('Loop of four rotations','四つの回転のループ',r"\begin{aligned}&e^{-\varepsilon Y}e^{-\varepsilon X}e^{\varepsilon Y}e^{\varepsilon X}\\&\quad{}=e^{\varepsilon^2[Y,X]+O(\varepsilon^3)}\end{aligned}"),
  ('Bracket','括弧積',r"[Y,X]=YX-XY=-Z")],
 r'For the rotation generators of \(\mathfrak{so}(3)\), \([X,Y]=Z\): the Lie algebra of rotations is \(\mathbb R^3\) with the cross product. The product is read right to left, so the first rotation is \(e^{\varepsilon X}\).',
 r'\(\mathfrak{so}(3)\) の回転生成子では \([X,Y]=Z\) です。回転のリー代数は外積を備えた \(\mathbb R^3\) です。積は右から左へ読むので、最初の回転は \(e^{\varepsilon X}\) です。',
 r'The \(\varepsilon^2\) law is asymptotic. At large \(\varepsilon\) the third-order terms tilt the leftover axis away from \(z\), which the readout shows.',
 r'\(\varepsilon^2\) の法則は漸近的なものです。\(\varepsilon\) が大きいと三次の項が残りの回転軸を \(z\) から傾けます。読み取り欄で確認できます。',
 'Why is the gap second order rather than first?','隙間が一次ではなく二次なのはなぜですか？',
 r'All first-order terms cancel because each step is undone; the first survivor is the commutator term \(\varepsilon^2[Y,X]\).',
 r'各手順が打ち消されるので一次の項はすべて消え、最初に残るのが交換子の項 \(\varepsilon^2[Y,X]\) だからです。',
 [p('eps','Step size ε (radians)','刻み ε（ラジアン）',0.05,1.2,0.01,0.5)])])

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

add_expansion('control-theory','Control theory: feedback, poles, and stability','制御理論：フィードバック・極・安定性','Pole locations and step responses, PID feedback, and Bode and Nyquist diagrams.','極の位置とステップ応答・PID フィードバック・ボード線図とナイキスト線図を扱います。','applications','Dynamical systems and complex analysis','力学系と複素解析','Åström and Murray · Feedback Systems (FBSwiki)','https://fbswiki.org/wiki/index.php/Feedback_Systems:_An_Introduction_for_Scientists_and_Engineers',[
L('poles','1. Poles decide the response','1. 極が応答を決める',
 r'A second-order system has a pair of poles in the complex s-plane. Drag the upper pole (its mirror follows). Moving it left makes the response settle faster; moving it up makes it oscillate faster; crossing into the right half-plane makes it blow up.',
 r'二次系は複素 s 平面に一対の極を持ちます。上の極をドラッグしてください（鏡像の極もついてきます）。左へ動かすと応答は速く落ち着き、上へ動かすと速く振動し、右半平面へ入ると発散します。',
 [('Transfer function','伝達関数',r"H(s)=\frac{\sigma^2+\omega^2}{(s-\sigma)^2+\omega^2}"),
  ('Step response','ステップ応答',r"y(t)=1-e^{\sigma t}\Bigl(\cos\omega t-\frac{\sigma}{\omega}\sin\omega t\Bigr)")],
 r'For \(\sigma<0\) the overshoot is \(e^{\pi\sigma/\omega}\), which depends only on the angle of the pole from the imaginary axis, and the envelope decays like \(e^{\sigma t}\).',
 r'\(\sigma<0\) ではオーバーシュートは \(e^{\pi\sigma/\omega}\) で、虚軸から見た極の角度だけで決まります。包絡線は \(e^{\sigma t}\) のように減衰します。',
 r'The steady-state gain is normalized to one. Real systems have zeros and more poles, which change the shape but not the rule that right-half-plane poles mean instability.',
 r'定常ゲインは 1 に正規化しています。実際の系には零点や他の極があり形は変わりますが、右半平面の極が不安定を意味するという規則は変わりません。',
 'Which pole positions give the same overshoot?','どの極の位置が同じオーバーシュートを与えますか？',
 r'Every pole on the same ray from the origin, since the overshoot depends only on \(\sigma/\omega\).',
 r'原点から出る同じ半直線上のすべての極です。オーバーシュートは \(\sigma/\omega\) だけで決まるからです。',
 [p('sigma','Real part σ','実部 σ',-3,1,0.05,-0.8),p('omega','Imaginary part ω','虚部 ω',0,6,0.05,2.5)]),
L('pid','2. PID feedback','2. PID フィードバック',
 r"""A sluggish third-order plant must follow a step in its set-point, and at t = 15 a load disturbance hits it. The small plot shows the four closed-loop poles, so you can see why a tuning rings or goes unstable.

Try: Tune the proportional, integral and derivative gains.""",
 r"""鈍い三次のプラントが目標値のステップに追従しなければならず、t = 15 で負荷外乱が加わります。小さな図は閉ループの四つの極を示すので、ある調整がなぜ振動したり不安定になったりするのかが分かります。

試す：比例・積分・微分ゲインを調整してください。""",
 [('Control law','制御則',r"u=K_pe+K_i\!\int e\,dt-K_d\dot y"),
  ('Plant','プラント',r"G(s)=\frac1{(s+1)^3}"),
  ('Closed-loop poles','閉ループの極',r"\begin{aligned}&s^4+3s^3+(3+K_d)s^2\\&\quad{}+(1+K_p)s+K_i=0\end{aligned}")],
 r'Without the integral term a constant disturbance leaves a permanent error; any \(K_i>0\) drives it to zero, as long as the loop stays stable.',
 r'積分項がなければ一定の外乱は恒久的な誤差を残します。ループが安定である限り、\(K_i>0\) ならその誤差は 0 になります。',
 r'The derivative acts on the measurement, not on the error, so a set-point step does not cause a derivative kick. Actuator limits are not modeled.',
 r'微分は誤差ではなく測定値にかけているので、目標値のステップで微分キックは起きません。アクチュエータの制限はモデル化していません。',
 'Why can too much gain destabilize a stable plant?','なぜゲインが大きすぎると安定なプラントが不安定になるのですか？',
 r'The plant lags by up to 270°; at the frequency where the lag reaches 180°, enough gain turns negative feedback into positive feedback.',
 r'プラントの位相遅れは最大 270° に達します。遅れが 180° になる周波数で十分なゲインがあると、負帰還が正帰還に変わります。',
 [p('kp','Proportional gain Kₚ','比例ゲイン Kₚ',0,6,0.05,1.5),p('ki','Integral gain Kᵢ','積分ゲイン Kᵢ',0,3,0.05,0.6),p('kd','Derivative gain K_d','微分ゲイン K_d',0,4,0.05,1)]),
L('bode-nyquist','3. Bode and Nyquist','3. ボード線図とナイキスト線図',
 r'The loop transfer function is traced two ways: as gain and phase against frequency, and as a single curve in the complex plane. Raise the gain or add delay; when the Nyquist curve wraps around −1 the closed loop is unstable, exactly when the Bode plot shows gain above 1 at a phase of −180°.',
 r'ループ伝達関数を二通りに描きます。周波数に対するゲインと位相として、そして複素平面上の一本の曲線としてです。ゲインを上げたり遅れを加えたりしてください。ナイキスト曲線が −1 を囲むと閉ループは不安定になります。これはボード線図で位相 −180° のときにゲインが 1 を超えるのとちょうど同じ時です。',
 r'L(i\omega)=\frac{K\,e^{-i\omega\tau}}{(1+i\omega)^3},\qquad \text{closed loop stable}\iff\text{the curve does not encircle }-1',
 r'With no delay the phase crosses \(-180^\circ\) at \(\omega=\sqrt3\), where \(|L|=K/8\): the gain margin is \(8/K\), so \(K=8\) is the edge of stability.',
 r'遅れがないとき位相は \(\omega=\sqrt3\) で \(-180^\circ\) を横切り、そこで \(|L|=K/8\) です。ゲイン余裕は \(8/K\) なので、\(K=8\) が安定の境界です。',
 r'This plant is itself stable, so the simple no-encirclement rule applies. An unstable plant needs the full Nyquist criterion with counted encirclements.',
 r'このプラント自体は安定なので、囲まないという簡単な規則が使えます。不安定なプラントには、囲む回数を数える完全なナイキスト判定が必要です。',
 'Why does delay spiral the Nyquist curve?','なぜ遅れはナイキスト曲線を渦巻きにするのですか？',
 r'Delay adds phase \(-\omega\tau\) without changing gain, so as \(\omega\) grows the curve keeps winding while its radius shrinks.',
 r'遅れはゲインを変えずに位相 \(-\omega\tau\) を加えるので、\(\omega\) が増えると曲線は半径を縮めながら回り続けます。',
 [p('gain','Loop gain K','ループゲイン K',0.5,12,0.1,4),p('delay','Delay τ','遅れ τ',0,2,0.02,0)])])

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
