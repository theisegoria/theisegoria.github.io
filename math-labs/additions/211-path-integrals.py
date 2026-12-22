# Addition by hand: path integrals, Feynman's sum over histories (exec'd by build.py). Lab 3 is 3D.
add_expansion('path-integrals','Path integrals: Feynman’s sum over histories','経路積分：ファインマンの経路和',
 r"""Classical mechanics says a particle going from one place to another follows the path of stationary action. Feynman’s reformulation of quantum mechanics says it follows all of them at once. Every path from the start to the end contributes a complex number of the same size, \(e^{iS/\hbar}\), whose phase is the classical action along that path measured in units of Planck’s constant, and the amplitude to arrive is the sum of all these contributions.

Paths far from the classical one have actions that change quickly as the path is varied, so their phases spin round and their contributions cancel; near the classical path the action is stationary, the phases agree, and the contributions add. When the action is enormous compared with \(\hbar\), as it is for anything we can see, only an imperceptibly thin bundle around the classical path survives, and Newton’s mechanics emerges.

These experiments add up the arrows for a free particle, build the harmonic oscillator’s propagator from short time steps and compare it with the exact result, and watch the bundle of contributing paths shrink as \(\hbar\) is made smaller.""",
 r"""古典力学によれば、ある場所から別の場所へ行く粒子は、作用が停留する経路をたどります。ファインマンによる量子力学の定式化では、粒子はそのすべての経路を同時にたどります。始点から終点へのどの経路も、同じ大きさの複素数 \(e^{iS/\hbar}\) を寄与します。その位相は、その経路に沿った古典的な作用をプランク定数を単位として測ったもので、到着する振幅は、これらの寄与すべての和です。

古典的な経路から遠い経路では、経路を変えると作用が速く変わるので、位相はくるくる回り、寄与は打ち消し合います。古典的な経路の近くでは作用が停留しているので、位相がそろい、寄与は足し合わされます。目に見えるものすべてがそうであるように、作用が \(\hbar\) に比べてとてつもなく大きいと、古典的な経路の周りのごく細い束だけが残り、ニュートン力学が現れます。

ここでの実験では、自由粒子について矢印を足し合わせ、短い時間の刻みから調和振動子の伝播関数を組み立てて厳密な結果と比べ、\(\hbar\) を小さくするにつれて寄与する経路の束が細くなる様子を見ます。""",
 'physics','Lagrangian mechanics and the action, complex exponentials, Gaussian integrals, the Schrödinger equation','ラグランジュ力学と作用、複素指数関数、ガウス積分、シュレーディンガー方程式',
 'R. MacKenzie · Path Integral Methods and Applications (lecture notes, arXiv quant-ph/0004090)','https://arxiv.org/abs/quant-ph/0004090',[
L('pi-free-sum','1. Summing over paths for a free particle','1. 自由粒子の経路について和をとる',
 r"""Send a free particle of unit mass from \(x=0\) at \(t=0\) to \(x_b\) at \(t=1\), and consider every path made of two straight legs that meet at height \(y\) at the halfway time. The action of such a path is \(S(y)=y^2+(x_b-y)^2\) in units where \(m=1\), smallest for the straight line \(y=x_b/2\), the classical path.

Try: Drag the gold point to pick a path, and shrink \(\hbar\) to see the useful stretch narrow.

Each path contributes an arrow of unit length pointing at angle \(S/\hbar\). Laid head to tail in order of \(y\), the arrows draw a Cornu spiral. Far out on either side the action grows quadratically, the angle turns faster and faster, and the arrows curl up into tight coils that go nowhere.

Only the stretch near the classical path, where the angle is stationary, makes real progress, and the line joining the two ends of the spiral is the whole sum. Its length is \(\sqrt{\pi\hbar/2}\) and its phase \(\pi/4\) beyond \(S_{\rm cl}/\hbar\), exactly what the Gaussian integral gives.""",
 r"""質量 1 の自由粒子を、\(t=0\) に \(x=0\) から \(t=1\) に \(x_b\) へ送り、中間の時刻に高さ \(y\) で折れる、2 本の直線からなるすべての経路を考えます。そのような経路の作用は、\(m=1\) の単位で \(S(y)=y^2+(x_b-y)^2\) で、直線 \(y=x_b/2\)、つまり古典的な経路で最小になります。

試す：金色の点をドラッグして経路を選び、\(\hbar\) を小さくして、役に立つ部分が狭まる様子を見てください。

各経路は、長さ 1 で角度 \(S/\hbar\) を向いた矢印を寄与します。矢印を \(y\) の順に頭と尾をつないで並べると、コルニュらせんが描かれます。両側の遠くでは作用が 2 次関数的に増え、角度はますます速く回り、矢印はどこにも進まない固い渦に巻き込まれます。

実際に前に進むのは、角度が停留する古典的な経路の近くの部分だけで、らせんの両端を結ぶ線分が和の全体です。その長さは \(\sqrt{\pi\hbar/2}\)、位相は \(S_{\rm cl}/\hbar\) より \(\pi/4\) 先で、ガウス積分が与えるとおりです。""",
 [('Sum over paths','経路についての和',r"K=\int e^{iS[x]/\hbar}\,\mathcal Dx"),
  ('Action of a two-leg path','2 本の直線からなる経路の作用',r"\begin{aligned}S(y)&=\frac m2\Bigl[\frac{y^2}{t_1}+\frac{(x_b-y)^2}{t_2}\Bigr]\\&=y^2+(x_b-y)^2\end{aligned}"),
  ('Excess over the classical action','古典的な作用との差',r"S-S_{\rm cl}=2\Bigl(y-\frac{x_b}2\Bigr)^2"),
  ('The whole sum','和の全体',r"\int_{-\infty}^{\infty}e^{iS(y)/\hbar}\,dy=\sqrt{\frac{\pi\hbar}{2}}\;e^{i\pi/4}\,e^{iS_{\rm cl}/\hbar}")],
 r'With \(\hbar=0.2\) and \(x_b=1\): the classical path has \(y=0.5\) and \(S_{\rm cl}=0.5\). The path through \(y=1.2\) has \(S=1.44+0.04=1.48\), so its arrow is turned \(0.98/0.2=4.9\) radians, more than three quarters of a turn, from the classical one. Arrows within \(|y-0.5|<\sqrt{\pi\hbar/4}=0.40\) are turned by less than a right angle and add up; beyond that they mostly cancel. The whole sum has length \(\sqrt{0.1\pi}=0.561\) at a phase of \(\pi/4\); the paths drawn, which stop at \(y=0.5\pm3.2\), give \(0.588\), the difference being the unfinished last turns of the coils.',
 r'\(\hbar=0.2\)、\(x_b=1\) のとき、古典的な経路は \(y=0.5\) で、\(S_{\rm cl}=0.5\) です。\(y=1.2\) を通る経路は \(S=1.44+0.04=1.48\) なので、その矢印は古典的な経路の矢印から \(0.98/0.2=4.9\) ラジアン、つまり 4 分の 3 回転以上回っています。\(|y-0.5|<\sqrt{\pi\hbar/4}=0.40\) の範囲の矢印は直角より小さくしか回らず、足し合わされます。それより外では、ほとんどが打ち消し合います。和の全体は、長さ \(\sqrt{0.1\pi}=0.561\)、位相 \(\pi/4\) です。描いた経路は \(y=0.5\pm3.2\) で止まっていて、その和は \(0.588\) です。差は、渦の最後の巻き終わらない部分によるものです。',
 r'A true path integral runs over all continuous paths, not one family with a single kink, and needs a normalizing factor for each time slice; the single integral over \(y\) shows the mechanism exactly, because for a free particle the integral over each intermediate point is a Gaussian of this form. Units are \(m=1\) with \(\hbar\) treated as adjustable.',
 r'本当の経路積分は、折れ目が 1 つの経路の族ではなく、すべての連続な経路についてとり、時間の刻みごとに規格化因子が必要です。それでも \(y\) についての 1 つの積分は仕組みを正確に示しています。自由粒子では、各中間点についての積分がこの形のガウス積分になるからです。単位は \(m=1\) で、\(\hbar\) は変えられるものとして扱っています。',
 'Why do paths far from the classical one contribute almost nothing?','古典的な経路から遠い経路が、ほとんど寄与しないのはなぜですか？',
 r'Near them the action changes rapidly from one path to the next, so neighboring arrows point in quickly rotating directions and cancel in pairs; only where the action is stationary do neighboring arrows line up.',
 r'その近くでは作用が経路ごとに急に変わるので、隣り合う矢印は速く回転する向きを指し、対になって打ち消し合います。隣り合う矢印がそろうのは、作用が停留するところだけです。',
 [p('h',r'Planck constant \(\hbar\)',r'プランク定数 \(\hbar\)',0.05,1,0.01,0.2),p('y',r'Kink height \(y\)',r'折れ目の高さ \(y\)',-3,3,0.01,1.2),p('xb',r'End point \(x_b\)',r'終点 \(x_b\)',-2,2,0.1,1)]),
L('pi-oscillator','2. The oscillator built from short time steps','2. 短い時間の刻みから組み立てた振動子',
 r"""To make the sum over paths precise, chop the time \(T\) into \(N\) slices of length \(\varepsilon=T/N\). Over one slice the particle may be taken to move in a straight line, so the amplitude to hop from \(x\) to \(x'\) is the short-time kernel \(K_\varepsilon(x',x)\propto\exp\{\tfrac i\hbar[m(x'-x)^2/2\varepsilon-\varepsilon\,\tfrac12(V(x)+V(x'))]\}\).

Try: Drag the end points, and add slices.

The amplitude for the whole journey is the product of \(N\) such kernels integrated over the \(N-1\) intermediate positions: a sum over all zigzag paths with corners at the slice times. For the harmonic oscillator every factor is the exponential of a quadratic, so every intermediate integral is a Gaussian that can be done exactly, and the result after \(N\) slices is again a Gaussian kernel with three coefficients and a prefactor.

As \(N\) grows they converge to Mehler’s propagator, the exact solution of the Schrödinger equation, with an error that falls as \(1/N^2\). The phase of the prefactor stays at \(-\pi/4\) until \(T\) passes half a period, where the classical paths refocus.""",
 r"""経路についての和を正確にするために、時間 \(T\) を長さ \(\varepsilon=T/N\) の \(N\) 個の刻みに分けます。1 つの刻みの間、粒子は直線上を動くとしてよいので、\(x\) から \(x'\) へ跳ぶ振幅は短時間核 \(K_\varepsilon(x',x)\propto\exp\{\tfrac i\hbar[m(x'-x)^2/2\varepsilon-\varepsilon\,\tfrac12(V(x)+V(x'))]\}\) です。

試す：端点をドラッグし、刻みを増やしてください。

全体の振幅は、そのような核の \(N\) 個の積を、\(N-1\) 個の中間の位置について積分したもので、刻みの時刻に角をもつすべてのジグザグ経路についての和です。調和振動子では、どの因子も 2 次式の指数関数なので、中間のどの積分も厳密に計算できるガウス積分で、\(N\) 個の刻みのあとの結果もまた、3 つの係数と前因子をもつガウス型の核です。

\(N\) を大きくすると、これらはシュレーディンガー方程式の厳密解であるメーラーの伝播関数に収束し、誤差は \(1/N^2\) のように小さくなります。前因子の位相は、古典的な経路が再び焦点を結ぶ半周期を \(T\) が過ぎるまで \(-\pi/4\) のままです。""",
 [('Kernel after N slices','N 個の刻みの核',r"K_N(x_b,x_a)=\int\prod_{j=1}^{N-1}dx_j\;\prod_{j=0}^{N-1}K_\varepsilon(x_{j+1},x_j)"),
  ("Mehler's propagator",'メーラーの伝播関数',r"\begin{aligned}&K(x_b,T;x_a,0)=\sqrt{\frac{m\omega}{2\pi i\hbar\sin\omega T}}\\&\quad\exp\Bigl\{\frac{im\omega}{2\hbar\sin\omega T}\bigl[(x_a^2+x_b^2)\cos\omega T\\&\quad\quad{}-2x_ax_b\bigr]\Bigr\}\end{aligned}"),
  ('Gaussian integral','ガウス積分',r"\begin{aligned}&\int e^{i(ay^2+by)}dy\\&\quad=\sqrt{\frac{\pi}{|a|}}\,e^{i\,\mathrm{sgn}(a)\pi/4}\,e^{-ib^2/4a}\end{aligned}")],
 r'In units \(m=\hbar=\omega=1\), take \(T=1.2\), \(x_a=0.5\), \(x_b=1\). The exact propagator has \(|K|=(2\pi\sin1.2)^{-1/2}=0.413\) and the value \(K=0.195-0.364i\). With \(N=4\) slices the composed kernel gives \(0.194-0.362i\). Measured as the largest difference over \(-3\le x_b\le3\) relative to \(|K|\), the error is \(6.5\) percent for \(N=4\), \(0.41\) percent for \(N=16\) and \(0.026\) percent for \(N=64\): each fourfold increase in \(N\) cuts it sixteenfold.',
 r'\(m=\hbar=\omega=1\) の単位で、\(T=1.2\)、\(x_a=0.5\)、\(x_b=1\) とします。厳密な伝播関数は \(|K|=(2\pi\sin1.2)^{-1/2}=0.413\) で、値は \(K=0.195-0.364i\) です。\(N=4\) 個の刻みで組み立てた核は \(0.194-0.362i\) を与えます。\(-3\le x_b\le3\) での最大の差を \(|K|\) との比で測ると、誤差は \(N=4\) で \(6.5\) パーセント、\(N=16\) で \(0.41\) パーセント、\(N=64\) で \(0.026\) パーセントです。\(N\) を 4 倍にするごとに、誤差は 16 分の 1 になります。',
 r'The slices use the trapezoid rule for the potential, \(\tfrac12[V(x_j)+V(x_{j+1})]\), which is accurate to second order; the midpoint or one-sided rules converge at different rates. The kernel is shown for times shorter than half a period, \(T<\pi\), where the prefactor’s phase is \(-\pi/4\); beyond it the Maslov phase changes.',
 r'刻みでは、ポテンシャルに台形則 \(\tfrac12[V(x_j)+V(x_{j+1})]\) を使っていて、これは 2 次の精度です。中点則や片側の規則では収束の速さが異なります。核は半周期より短い時間 \(T<\pi\) について示していて、そこでは前因子の位相は \(-\pi/4\) です。それを超えるとマスロフ位相が変わります。',
 'Why can the oscillator’s path integral be computed exactly, slice by slice?','振動子の経路積分を、刻みごとに厳密に計算できるのはなぜですか？',
 r'The action is quadratic in the positions, so each integral over an intermediate position is a Gaussian integral of an exponential of a quadratic, and its result is again the exponential of a quadratic in the remaining variables.',
 r'作用が位置について 2 次式なので、中間の位置についての各積分は 2 次式の指数関数のガウス積分になり、その結果もまた、残りの変数の 2 次式の指数関数になるからです。',
 [p('T',r'Time \(T\) (units of \(1/\omega\))',r'時間 \(T\)（\(1/\omega\) を単位として）',0.2,3,0.05,1.2),p('N',r'Time slices \(N\)',r'時間の刻み \(N\)',1,64,1,4),p('xa',r'Start \(x_a\)',r'始点 \(x_a\)',-2,2,0.1,0.5),p('xb',r'End \(x_b\)',r'終点 \(x_b\)',-3,3,0.1,1)]),
L('pi-classical-limit','3. The classical limit as Planck’s constant shrinks','3. プランク定数を小さくしたときの古典極限',
 r"""Give the paths from \(x=0\) at \(t=0\) to \(x=1\) at \(t=1\) two free corners, at heights \(y_1\) and \(y_2\) at \(t=\tfrac13\) and \(t=\tfrac23\). Every such path is a point of the \((y_1,y_2)\) plane, and its action \(S(y_1,y_2)\) is a surface over that plane: a bowl whose lowest point is the classical path.

Try: Drag the gold point over the surface to pick a path, and compare its weight with the classical one.

Color the surface by \(\cos(S/\hbar)\), the real part of each path’s contribution. Where the bowl is steep the colors alternate in narrow bands, and the contributions of neighboring paths cancel; at the bottom, where the bowl is flat, there is one wide band and the contributions agree.

The width of that central patch is about \(\sqrt{\hbar}\) times the bowl’s curvature to the minus one half, so as \(\hbar\) shrinks the bands crowd inward and only paths ever closer to the classical one survive. With gravity switched on the bowl moves, and its bottom sits exactly on the parabola that Newton’s second law gives.""",
 r"""\(t=0\) に \(x=0\) から \(t=1\) に \(x=1\) へ行く経路に、\(t=\tfrac13\) と \(t=\tfrac23\) で高さ \(y_1\) と \(y_2\) の 2 つの自由な角を与えます。そのような経路はどれも \((y_1,y_2)\) 平面の点で、その作用 \(S(y_1,y_2)\) はその平面の上の曲面になります。最も低い点が古典的な経路であるお椀です。

試す：金色の点を曲面の上でドラッグして経路を選び、その重みを古典的な経路のものと比べてください。

曲面を、各経路の寄与の実部 \(\cos(S/\hbar)\) で色付けします。お椀が急なところでは色が細い帯となって入れ替わり、隣り合う経路の寄与は打ち消し合います。お椀が平らな底では幅の広い帯が 1 つあり、寄与はそろいます。

その中央の領域の幅は、およそ \(\sqrt{\hbar}\) にお椀の曲率の \(-\tfrac12\) 乗を掛けたものなので、\(\hbar\) を小さくすると帯は内側に詰まり、古典的な経路にますます近い経路だけが生き残ります。重力を入れるとお椀が動き、その底はニュートンの第 2 法則が与える放物線のちょうど上にきます。""",
 [('Action of a three-leg path','3 本の直線からなる経路の作用',r"\begin{aligned}&S(y_1,y_2)\\&\quad=\sum_{j=0}^{2}\Bigl[\frac{(x_{j+1}-x_j)^2}{2\varepsilon}-\varepsilon g\,\frac{x_j+x_{j+1}}2\Bigr]\\&\varepsilon=\tfrac13\end{aligned}"),
  ('Stationary action','作用の停留条件',r"\begin{aligned}&\frac{\partial S}{\partial y_j}=0\\&\quad\iff \frac{x_{j+1}-2x_j+x_{j-1}}{\varepsilon^2}=-g\end{aligned}"),
  ('Weight of a patch','領域の重み',r"w=\Bigl|\frac1{A}\int_{\rm patch}e^{iS/\hbar}\,dy_1dy_2\Bigr|")],
 r'For the free particle the bowl is \(S=\tfrac12+3(\delta_1^2-\delta_1\delta_2+\delta_2^2)\) with \(\delta_j\) the offsets from the classical corners \((\tfrac13,\tfrac23)\). The path with corners at \((1.3,0.2)\) has \(S=1.5(1.69+1.21+0.64)=5.31\), an extra action of \(4.81\). Averaging \(e^{iS/\hbar}\) over a patch of side 0.25 around it gives a weight of \(0.38\) when \(\hbar=0.5\) but only \(0.007\) when \(\hbar=0.1\), while a patch on the classical path keeps a weight of \(0.999\). With gravity \(g=6\) the bottom of the bowl moves to \((1,\tfrac43)\), exactly the heights of the parabola \(x=t+3t(1-t)\), and the classical action falls to \(-3.83\).',
 r'自由粒子では、お椀は \(S=\tfrac12+3(\delta_1^2-\delta_1\delta_2+\delta_2^2)\) で、\(\delta_j\) は古典的な角 \((\tfrac13,\tfrac23)\) からのずれです。角が \((1.3,0.2)\) にある経路は \(S=1.5(1.69+1.21+0.64)=5.31\) で、余分な作用は \(4.81\) です。その周りの一辺 0.25 の領域で \(e^{iS/\hbar}\) を平均すると、\(\hbar=0.5\) では重みは \(0.38\) ですが、\(\hbar=0.1\) ではわずか \(0.007\) です。一方、古典的な経路の上の領域では重みは \(0.999\) のままです。重力 \(g=6\) を入れると、お椀の底は \((1,\tfrac43)\) に移ります。これは放物線 \(x=t+3t(1-t)\) の高さとちょうど一致し、古典的な作用は \(-3.83\) に下がります。',
 r'Two corners stand in for the infinitely many of a true path integral; with a quadratic action the corners of the stationary path land exactly on the classical trajectory, as the example shows. The surface height is the action itself, drawn to scale. Units are \(m=1\), with \(\hbar\) adjustable so that the limit can be seen.',
 r'本当の経路積分の無限に多くの角を、2 つの角で代表させています。作用が 2 次式なら、例が示すとおり、停留する経路の角は古典的な軌道の上にちょうどのります。曲面の高さは作用そのものを縮尺どおりに描いたものです。単位は \(m=1\) で、極限が見えるように \(\hbar\) を変えられるようにしています。',
 r'Why does classical mechanics emerge when the action is much larger than \(\hbar\)?',r'作用が \(\hbar\) よりずっと大きいとき、古典力学が現れるのはなぜですか？',
 r'The phase \(S/\hbar\) then changes by many turns between nearby paths everywhere except where \(S\) is stationary, so all contributions cancel except those from an ever thinner bundle around the path of stationary action, which is the classical path.',
 r'そのとき位相 \(S/\hbar\) は、\(S\) が停留するところを除くどこでも、近い経路の間で何回転も変わるので、停留作用の経路、つまり古典的な経路の周りのますます細い束からの寄与を除いて、すべての寄与が打ち消し合うからです。',
 [p('h',r'Planck constant \(\hbar\)',r'プランク定数 \(\hbar\)',0.1,2,0.01,0.5),c('grav','Force','力',0,1,1,0,[['Free particle','自由粒子'],['Uniform gravity','一様な重力']]),p('p1',r'First corner \(y_1\)',r'1 つ目の角 \(y_1\)',-1,2.6,0.01,1.3),p('p2',r'Second corner \(y_2\)',r'2 つ目の角 \(y_2\)',-1,2.6,0.01,0.2)])])
