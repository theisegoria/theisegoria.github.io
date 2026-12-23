
# Addition by hand: nonlinear oscillators and chaos (exec'd by build.py). Lab 2 is 3D.
add_expansion('nonlinear-oscillators-chaos','Nonlinear oscillators and chaos: Duffing, the driven pendulum and KAM','非線形振動とカオス：ダフィング、強制振り子、KAM',r"""The harmonic oscillator is the one oscillator whose frequency does not depend on its amplitude, and almost everything special about it follows from that: resonance curves are symmetric, responses add, and a periodic drive produces a unique periodic answer. Real springs stiffen or soften, pendulums slow down at large swings, and once the restoring force is nonlinear each of these properties fails in turn.

A weak nonlinearity bends the resonance peak along the backbone curve, the amplitude-dependent free frequency, until it folds over: for a range of drive frequencies the Duffing oscillator \(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\) has two stable steady states and one unstable one, which response you see depends on history, and slow sweeps jump between branches.

A stronger drive breaks periodicity itself. The forced damped pendulum responds with period 1, then 2, 4, 8 drive cycles as the drive grows, at intervals that shrink geometrically toward Feigenbaum's universal ratio 4.669, and then chaotically: the motion stays bounded on a strange attractor, yet nearby states separate exponentially, at a rate given by a positive Lyapunov exponent, so that long-term prediction is impossible in practice though the equations are deterministic. The tool that makes this visible is the Poincaré section, sampling the state once per drive period: a periodic orbit becomes a few points, a chaotic one a fractal set.

Conservative systems have no attractors, and their story is the fate of invariant tori. An integrable Hamiltonian system moves quasi-periodically on tori labeled by its actions; the Kolmogorov–Arnold–Moser theorem says that under a small smooth perturbation most tori survive, those whose frequency ratios are badly approximable by rationals, while the resonant ones break into chains of islands and thin chaotic layers. As the perturbation grows the surviving tori disappear one by one; the experiments follow a bent resonance and its jumps, the period-doubling route to chaos in a driven pendulum, and the break-up of KAM circles in Chirikov's standard map.""",r"""調和振動子は、振動数が振幅によらない唯一の振動子で、その特別な性質はほとんどすべてそこから来ます。共鳴曲線は対称で、応答は足し合わせができ、周期的な駆動にはただ 1 つの周期的な答えが返ります。実際のばねは硬くなったり柔らかくなったりし、振り子は大きな振れで遅くなります。復元力が非線形になると、これらの性質は次々に破れます。

弱い非線形性は共鳴の山を、振幅に依存する自由振動数である背骨曲線に沿って曲げ、やがて折り重ねます。ダフィング振動子 \(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\) は、ある範囲の駆動振動数で安定な定常状態を 2 つ、不安定なものを 1 つもち、どちらの応答が見えるかは履歴によって決まり、ゆっくりした掃引は枝の間を跳びます。

もっと強い駆動は周期性そのものを壊します。減衰のある強制振り子は、駆動を強めると駆動周期の 1 倍、2 倍、4 倍、8 倍の周期で応答し、その間隔はファイゲンバウムの普遍的な比 4.669 に向かって等比的に縮み、やがてカオス的に応答します。運動はストレンジアトラクタの上で有界のままですが、近い状態どうしは正のリアプノフ指数で決まる速さで指数関数的に離れていくので、方程式は決定論的でも、長期の予測は実際上できません。これを見えるようにする道具がポアンカレ断面で、駆動の 1 周期に 1 回状態を取り出します。周期軌道は数個の点に、カオス的な軌道はフラクタルな集合になります。

保存系にはアトラクタがなく、そこでの物語は不変トーラスの運命です。積分可能なハミルトン系は、アクションで名づけられたトーラスの上を準周期的に動きます。コルモゴロフ・アーノルド・モーザーの定理によれば、小さな滑らかな摂動のもとで大半のトーラス、すなわち振動数の比が有理数で近似しにくいものは生き残り、共鳴するものは島の鎖と薄いカオスの層に壊れます。摂動が大きくなると、生き残ったトーラスは 1 つずつ消えていきます。ここでの実験では、曲がった共鳴とその跳び、強制振り子の周期倍分岐によるカオスへの道、チリコフの標準写像での KAM 円の崩壊を追います。""",'physics','The driven damped harmonic oscillator and resonance; phase portraits, fixed points and their stability; Hamilton\'s equations and action-angle variables; numerical integration of ordinary differential equations','減衰のある強制調和振動子と共鳴、相図・固定点とその安定性、ハミルトンの方程式とアクション角変数、常微分方程式の数値積分','MIT OpenCourseWare · 8.09 Classical Mechanics III (Fall 2014), lecture notes on chaos and nonlinear dynamics','https://ocw.mit.edu/courses/8-09-classical-mechanics-iii-fall-2014/',[
L('noc-duffing','1. The Duffing oscillator: a bent resonance, hysteresis and jumps','1. ダフィング振動子：曲がった共鳴、ヒステリシス、跳び',
 r"""Georg Duffing studied in 1918 the oscillator \(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\), a mass on a spring whose stiffness grows with stretch when \(\beta>0\). Without drive or damping its frequency rises with amplitude; to first order in \(\beta\), the backbone curve is \(\omega_b(A)=\sqrt{1+\tfrac34\beta A^2}\).

Try: Drag the gold point along the axis to move \(\omega\), and change the drive, the hardening and the damping.

With the drive, look for a steady response \(x\approx A\cos(\omega t-\varphi)\). Substituting and keeping only the terms at the drive frequency (harmonic balance, using \(\cos^3u=\tfrac34\cos u+\tfrac14\cos3u\)) gives the frequency response \(A^2\big[(1-\omega^2+\tfrac34\beta A^2)^2+(\delta\omega)^2\big]=\gamma^2\), a cubic in \(A^2\). Far from resonance it has one root. Near resonance the peak leans along the backbone, and once it leans far enough the curve folds over: between two fold frequencies there are three roots. The outer two are stable steady states, the middle one is a saddle that separates their basins.

The experiment draws the harmonic-balance curve with the unstable branch dashed, and then actually integrates the equation while sweeping \(\omega\) slowly upward and slowly downward, each step starting from the state left by the last. Sweeping up, the response climbs the upper branch until it runs out at the upper fold and drops abruptly; sweeping down, it stays on the lower branch until the lower fold and jumps up. The two sweeps disagree between the folds: hysteresis, the memory that linear systems never have.

The right panel shows the same fact in the phase plane: at a frequency inside the fold, an oscillator started from rest and one started near the top of the resonance settle on two different periodic orbits under the very same drive.""",
 r"""ゲオルク・ダフィングは 1918 年に振動子 \(\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t\) を研究しました。\(\beta>0\) のとき、伸びるほど硬くなるばねにつけた質量です。駆動も減衰もなければ振動数は振幅とともに上がり、\(\beta\) の 1 次までで背骨曲線は \(\omega_b(A)=\sqrt{1+\tfrac34\beta A^2}\) です。

試す：金色の点を軸に沿ってドラッグして \(\omega\) を動かし、駆動、硬さ、減衰を変えてみてください。

駆動があるときは定常応答 \(x\approx A\cos(\omega t-\varphi)\) を探します。代入して駆動の振動数の項だけを残すと（調和平衡、\(\cos^3u=\tfrac34\cos u+\tfrac14\cos3u\) を使います）、振動数応答 \(A^2\big[(1-\omega^2+\tfrac34\beta A^2)^2+(\delta\omega)^2\big]=\gamma^2\) が得られます。\(A^2\) の 3 次式です。共鳴から遠いと根は 1 つです。共鳴の近くでは山が背骨曲線に沿って傾き、十分に傾くと曲線は折り重なります。2 つの折れ目の振動数の間では根が 3 つあります。外側の 2 つは安定な定常状態で、中央の 1 つはそれらの吸引域を分ける鞍点です。

実験では、調和平衡の曲線を不安定な枝を破線にして描き、さらに \(\omega\) をゆっくり上げる掃引とゆっくり下げる掃引をしながら、各段階を前の段階が残した状態から始めて実際に方程式を積分します。上げていくと応答は上の枝を登り、上の折れ目で枝が尽きて急に落ちます。下げていくと下の枝にとどまり、下の折れ目で跳び上がります。折れ目の間では 2 つの掃引が食い違います。これがヒステリシスで、線形系には決してない記憶です。

右の図は同じことを相平面で示します。折れ目の内側の振動数では、静止から始めた振動子と共鳴の頂上の近くから始めた振動子が、まったく同じ駆動のもとで 2 つの違う周期軌道に落ち着きます。""",
 [('Duffing equation','ダフィング方程式',r"\ddot x+\delta\dot x+x+\beta x^3=\gamma\cos\omega t"),
  ('Frequency response','振動数応答',r"\begin{aligned}&A^2\Big[\big(1-\omega^2+\tfrac34\beta A^2\big)^2+(\delta\omega)^2\Big]\\&\quad=\gamma^2\end{aligned}"),
  ('Backbone curve','背骨曲線',r"\omega_b(A)=\sqrt{1+\tfrac34\beta A^2}")],
 r"With \(\beta=0.3\), \(\delta=0.1\) and \(\gamma=0.25\), the cubic at \(\omega=1.25\) has the roots \(A=0.474\), \(1.387\) and \(1.689\): two stable responses and the saddle between them. The peak, \(A=1.871\) at \(\omega=1.335\), sits where \(\omega^2=1+\tfrac34\beta A^2-\tfrac12\delta^2\). Sweeping up, the response falls off the upper branch near \(\omega\approx1.33\); sweeping down, it jumps onto it near \(\omega\approx1.18\).",
 r"\(\beta=0.3\)、\(\delta=0.1\)、\(\gamma=0.25\) では、\(\omega=1.25\) での 3 次式の根は \(A=0.474\)、\(1.387\)、\(1.689\) で、2 つの安定な応答とその間の鞍点です。山の頂上 \(A=1.871\)（\(\omega=1.335\)）は \(\omega^2=1+\tfrac34\beta A^2-\tfrac12\delta^2\) のところにあります。上げる掃引では応答は \(\omega\approx1.33\) 付近で上の枝から落ち、下げる掃引では \(\omega\approx1.18\) 付近で上の枝に跳び上がります。",
 r"Harmonic balance keeps one harmonic, so it is accurate only while \(\beta A^2\) is moderate; the integrated dots show where it is good. A softening spring (\(\beta<0\)) bends the peak to the left instead, and a large drive can also produce subharmonics and chaos, which the one-harmonic curve cannot see.",
 r"調和平衡は 1 つの調和成分だけを残すので、\(\beta A^2\) がほどほどの間だけ正確です。積分した点がその精度を示します。柔らかくなるばね（\(\beta<0\)）では山は逆に左へ曲がり、大きな駆動では分数調波やカオスも現れますが、1 つの調和成分の曲線にはそれが見えません。",
 'Why does the up-sweep jump at a higher frequency than the down-sweep for a hardening spring?','硬くなるばねで、上げる掃引が下げる掃引より高い振動数で跳ぶのはなぜですか？',
 r"The resonance leans to the right. Coming from below, the response rides the upper branch until it ends at the right-hand fold; coming from above, it stays on the lower branch until that ends at the left-hand fold. Between the folds both branches exist, and the state remembers which one it was on.",
 r"共鳴が右へ傾いているからです。下から来ると応答は上の枝に乗り、右の折れ目で枝が終わるまで進みます。上から来ると下の枝にとどまり、左の折れ目で枝が終わるまで進みます。折れ目の間では両方の枝が存在し、状態はどちらにいたかを覚えています。",
 [p('w',r'Drive frequency \(\omega\)',r'駆動の振動数 \(\omega\)',0.5,2.5,0.01,1.25),p('g',r'Drive amplitude \(\gamma\)',r'駆動の振幅 \(\gamma\)',0.05,0.5,0.01,0.25),p('b',r'Hardening \(\beta\)',r'硬くなる度合い \(\beta\)',0,1,0.05,0.3),p('d',r'Damping \(\delta\)',r'減衰 \(\delta\)',0.05,0.3,0.01,0.1)]),
L('noc-pendulum','2. The driven pendulum: Poincaré sections and period doubling','2. 強制振り子：ポアンカレ断面と周期倍分岐',
 r"""A pendulum with linear damping, driven by a periodic torque at its axle, obeys \(\ddot\theta+\dot\theta/q+\sin\theta=F\cos\omega_Dt\) in units where the small-swing frequency is 1. Its state space is three-dimensional, \((\theta,\dot\theta)\) and the drive phase \(\omega_Dt\), which is just enough room for chaos (the Poincaré–Bendixson theorem forbids it in two). With \(q=2\) and \(\omega_D=2/3\), the values made standard by Baker and Gollub, the response changes character as the drive strength \(F\) grows.

Try: Drag the gold point on the bifurcation diagram to choose \(F\); drag the bob to restart from another angle.

Up to \(F\approx1.06\) the pendulum settles into a swing at the drive period; at \(F=1.07\) the steady swing repeats only every two drive periods; near \(F=1.1\) and from about 1.15 to 1.28 the motion is chaotic; from about 1.30 to 1.42 the pendulum rotates over the top once per drive period; then the rotation doubles its period near 1.424, again near 1.460 and 1.476, and is chaotic again by about 1.48, with periodic windows inside.

To see this, strobe the motion: record \((\theta,\dot\theta)\) at the start of each drive period. This Poincaré map turns a periodic orbit of period \(n\) into \(n\) fixed points and a chaotic orbit into a strange attractor with fractal folds. The bifurcation diagram stacks the strobe values of \(\dot\theta\) for every \(F\), each computed after the transients have died, starting from the state left at the previous \(F\).

Chaos is confirmed by the largest Lyapunov exponent: two trajectories started \(10^{-8}\) apart separate as \(e^{\lambda t}\), and the readout measures \(\lambda\) by repeatedly renormalizing the separation. In the 3D view the motor's torque is the orange arc and the gold dots are the bob's positions at successive strobe times.""",
 r"""軸に周期的なトルクをかけて駆動する、線形の減衰のある振り子は、小さな振れの振動数を 1 とする単位で \(\ddot\theta+\dot\theta/q+\sin\theta=F\cos\omega_Dt\) に従います。状態空間は \((\theta,\dot\theta)\) と駆動の位相 \(\omega_Dt\) の 3 次元で、これはカオスにちょうど足りる広さです（2 次元ではポアンカレ・ベンディクソンの定理が禁じます）。ベイカーとゴラブが標準にした値 \(q=2\)、\(\omega_D=2/3\) では、駆動の強さ \(F\) を上げると応答の性格が変わります。

試す：分岐図の金色の点をドラッグして \(F\) を選び、おもりをドラッグすると別の角度から再出発します。

\(F\approx1.06\) までは振り子は駆動周期の振れに落ち着きます。\(F=1.07\) では定常な振れは駆動 2 周期ごとにしかくり返しません。\(F=1.1\) 付近と約 1.15 から 1.28 までは運動はカオス的です。約 1.30 から 1.42 までは振り子は駆動 1 周期に 1 回頭上を越えて回ります。その後、回転の周期は 1.424 付近で 2 倍、1.460 付近と 1.476 付近でさらに 2 倍になり、約 1.48 で再びカオスになり、その中に周期的な窓があります。

これを見るには運動をストロボで照らします。駆動の各周期の始めに \((\theta,\dot\theta)\) を記録するのです。このポアンカレ写像は、周期 \(n\) の軌道を \(n\) 個の不動点に、カオス的な軌道をフラクタルな折り目をもつストレンジアトラクタに変えます。分岐図は、各 \(F\) について過渡が消えた後のストロボの値 \(\dot\theta\) を積み重ねたもので、それぞれ前の \(F\) で残った状態から始めています。

カオスであることは最大リアプノフ指数で確かめます。\(10^{-8}\) だけ離れて始めた 2 本の軌道は \(e^{\lambda t}\) のように離れていき、読み取り欄は間隔をくり返し規格化し直して \(\lambda\) を測ります。3D 図では、モーターのトルクがオレンジの弧、金色の点が連続するストロボ時刻でのおもりの位置です。""",
 [('Equation of motion','運動方程式',r"\ddot\theta+\frac{\dot\theta}{q}+\sin\theta=F\cos\omega_Dt"),
  ('Poincaré map','ポアンカレ写像',r"\begin{aligned}P:\ &(\theta,\dot\theta)\big|_{t=nT_D}\\&\quad\mapsto(\theta,\dot\theta)\big|_{t=(n+1)T_D}\end{aligned}"),
  ('Lyapunov exponent','リアプノフ指数',r"|\delta\mathbf x(t)|\approx|\delta\mathbf x(0)|\,e^{\lambda t}")],
 r"At \(F=1.5\) the Poincaré section is a folded fractal set and the largest Lyapunov exponent is about \(\lambda\approx0.10\) per unit time. The drive period is \(T_D=2\pi/\omega_D=3\pi\approx9.42\), so an error grows by \(e^{0.10\times9.42}\approx2.6\) each drive period: a measurement good to six digits is useless after about 15 periods. At \(F=0.9\) the exponent is negative, and every nearby start converges onto the same period-1 swing.",
 r"\(F=1.5\) ではポアンカレ断面は折りたたまれたフラクタルな集合で、最大リアプノフ指数は単位時間あたり約 \(\lambda\approx0.10\) です。駆動周期は \(T_D=2\pi/\omega_D=3\pi\approx9.42\) なので、誤差は駆動 1 周期ごとに \(e^{0.10\times9.42}\approx2.6\) 倍になります。6 桁の精度の測定も約 15 周期後には役に立ちません。\(F=0.9\) では指数は負で、近くから始めたものはすべて同じ周期 1 の振れに収束します。",
 r"Several attractors can coexist at the same \(F\), and which one is reached depends on the starting state; the diagram follows one branch by continuation, so a sweep in the other direction may look different. The ranges quoted for \(F\) are approximate: near each bifurcation the transients are very long.",
 r"同じ \(F\) で複数のアトラクタが共存することがあり、どれに行き着くかは出発の状態によります。分岐図は継続によって 1 つの枝をたどっているので、逆向きに掃引すると違って見えることがあります。示した \(F\) の範囲はおおよそのものです。各分岐の近くでは過渡がとても長くなります。",
 'Why can a pendulum without a drive never be chaotic, however strongly it swings?','駆動のない振り子は、どれほど大きく振れてもカオスにならないのはなぜですか？',
 r"Without the drive the state space is the plane \((\theta,\dot\theta)\) (a cylinder), and by the Poincaré–Bendixson theorem a bounded orbit of a smooth flow in two dimensions can only approach a fixed point or a closed orbit. The drive adds a third dimension, its phase, which gives trajectories room to stretch and fold.",
 r"駆動がなければ状態空間は平面 \((\theta,\dot\theta)\)（円柱）で、ポアンカレ・ベンディクソンの定理により、2 次元の滑らかな流れの有界な軌道は不動点か閉軌道に近づくことしかできません。駆動はその位相という 3 番目の次元を加え、軌道が伸びて折りたたまれる余地を与えます。",
 [p('F',r'Drive strength \(F\)',r'駆動の強さ \(F\)',0.85,1.55,0.005,1.5)]),
L('noc-standard-map','3. The standard map: KAM circles breaking up','3. 標準写像：KAM 円の崩壊',
 r"""A rotor kicked once per unit time by a torque \(K\sin\theta\) obeys Chirikov's standard map, \(p_{n+1}=p_n+K\sin\theta_n\), \(\theta_{n+1}=\theta_n+p_{n+1}\): the stroboscopic map of a Hamiltonian system, area preserving and periodic in both variables, so it lives on a torus. At \(K=0\) every horizontal line \(p=\) const is an invariant circle on which \(\theta\) advances by the rotation number \(p/2\pi\) per kick; these are the tori of an integrable system.

Try: Drag the gold point and change \(K\) across \(K_c\); press Play to watch the gold orbit iterate.

The Kolmogorov–Arnold–Moser theorem says what a small \(K\) does: circles whose rotation number \(\rho\) is badly approximable, \(|\rho-m/n|>c/n^{5/2}\) for some \(c>0\) and all fractions, survive slightly deformed, while those at rational \(\rho=m/n\) break into a chain of \(n\) islands around stable periodic orbits, separated by unstable ones whose tangled separatrices make a thin chaotic layer. In a two-dimensional map a surviving circle is a barrier: an orbit below cannot cross it, so momentum stays bounded however chaotic the orbit is.

As \(K\) grows the islands swell, the chaotic layers widen and the circles break one after another. Greene showed by following periodic orbits that approximate it that the most robust circle is the one with the golden mean rotation number \((3-\sqrt5)/2\), the number worst approximated by fractions, and that it breaks at \(K_c=0.971635\).

Beyond \(K_c\) no circle spans the torus, and an orbit started in the chaotic sea can wander to any momentum: \(p\) diffuses, and for large \(K\) its variance grows roughly as \(\tfrac12K^2n\). The figure shows 40 orbits of 450 kicks each; the gold orbit starts at the gold point, and the readout reports how far its momentum has wandered.""",
 r"""単位時間に 1 回トルク \(K\sin\theta\) で蹴られる回転子は、チリコフの標準写像 \(p_{n+1}=p_n+K\sin\theta_n\)、\(\theta_{n+1}=\theta_n+p_{n+1}\) に従います。ハミルトン系のストロボ写像で、面積を保ち、両方の変数について周期的なので、トーラスの上で考えられます。\(K=0\) ではどの水平線 \(p=\) 一定も不変円で、その上で \(\theta\) は 1 回の蹴りごとに回転数 \(p/2\pi\) だけ進みます。これが積分可能系のトーラスです。

試す：金色の点をドラッグし、\(K\) を \(K_c\) の前後で変えてみてください。再生を押すと金色の軌道の反復の様子が見られます。

小さな \(K\) が何をするかを述べるのがコルモゴロフ・アーノルド・モーザーの定理です。回転数 \(\rho\) が有理数で近似しにくい、つまりある \(c>0\) とすべての分数について \(|\rho-m/n|>c/n^{5/2}\) となる円は、わずかに変形して生き残ります。有理数 \(\rho=m/n\) の円は、安定な周期軌道を囲む \(n\) 個の島の鎖に壊れ、その間の不安定な周期軌道のもつれたセパラトリクスが薄いカオスの層をつくります。2 次元の写像では、生き残った円は障壁です。下にある軌道はそれを越えられないので、軌道がどれほどカオス的でも運動量は有界のままです。

\(K\) が大きくなると島はふくらみ、カオスの層は広がり、円は次々に壊れます。グリーンは、近似する周期軌道を追うことで、最もしぶとい円は回転数が黄金比 \((3-\sqrt5)/2\)、つまり分数で最も近似しにくい数の円であり、それが \(K_c=0.971635\) で壊れることを示しました。

\(K_c\) を越えるとトーラスを横切る円はなくなり、カオスの海で始めた軌道はどんな運動量へもさまよえます。\(p\) は拡散し、大きな \(K\) ではその分散はおよそ \(\tfrac12K^2n\) のように増えます。図は 450 回蹴った 40 本の軌道を示しています。金色の軌道は金色の点から始まり、読み取り欄はその運動量がどれだけさまよったかを示します。""",
 [('Standard map','標準写像',r"\begin{aligned}p_{n+1}&=p_n+K\sin\theta_n\\\theta_{n+1}&=\theta_n+p_{n+1}\pmod{2\pi}\end{aligned}"),
  ('Area is preserved','面積の保存',r"\det\frac{\partial(\theta_{n+1},p_{n+1})}{\partial(\theta_n,p_n)}=1"),
  ('Last circle breaks','最後の円が壊れる値',r"K_c=0.971635")],
 r"The fixed point \((\pi,0)\) has Jacobian trace \(2-K\), so it is elliptic, the center of an island, for \(0<K<4\); the fixed point \((0,0)\) has trace \(2+K>2\) and is hyperbolic. Started at \((0,0.05)\), inside the chaotic layer of that saddle, an orbit at \(K=0.9\) stays within one period of momentum for 20000 kicks; at \(K=1.3\) the same start wanders across more than four periods.",
 r"不動点 \((\pi,0)\) のヤコビ行列のトレースは \(2-K\) なので、\(0<K<4\) では楕円的で、島の中心です。不動点 \((0,0)\) のトレースは \(2+K>2\) で、双曲的です。その鞍点のカオスの層の中の \((0,0.05)\) から始めた軌道は、\(K=0.9\) では 2 万回蹴っても運動量の 1 周期の範囲にとどまり、\(K=1.3\) では同じ出発点から 4 周期以上をさまよいます。",
 r"The background orbits are finite: a thin chaotic layer can look like a smooth curve after only 450 kicks. In more than two dimensions invariant tori no longer divide phase space, and orbits can leak slowly along resonances even when most tori survive (Arnold diffusion).",
 r"背景の軌道は有限です。薄いカオスの層は、450 回の蹴りだけでは滑らかな曲線に見えることがあります。2 次元より高い次元では不変トーラスはもはや相空間を分けず、大半のトーラスが生き残っていても、軌道は共鳴に沿ってゆっくり漏れ出すことがあります（アーノルド拡散）。",
 'Why can an orbit of the standard map not cross a KAM circle?','標準写像の軌道が KAM 円を越えられないのはなぜですか？',
 r"The circle is invariant and the map is continuous and one-to-one, so the region below the circle is mapped onto itself: a point below can only land below. With area preservation the region cannot leak either, so the circle is a perfect barrier for every orbit on either side.",
 r"円は不変で、写像は連続な 1 対 1 写像なので、円の下の領域はそれ自身へ写されます。下にある点は下にしか移れません。面積も保たれるので領域から漏れることもなく、円はどちら側の軌道にとっても完全な障壁です。",
 [p('K',r'Kick strength \(K\)',r'蹴りの強さ \(K\)',0,2.5,0.005,0.9),p('th0',r'Gold orbit start \(\theta_0\)',r'金色の軌道の出発点 \(\theta_0\)',0,6.28,0.01,0),p('p0',r'Gold orbit start \(p_0\)',r'金色の軌道の出発点 \(p_0\)',0,6.28,0.01,0.05),p('n','Kicks for the gold orbit','金色の軌道の蹴りの回数',200,6000,100,3000)])])
