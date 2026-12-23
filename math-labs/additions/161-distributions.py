

# Addition by hand: distributions (exec'd by build.py). Lab 3 is 3D.
add_expansion('distributions','Distributions: the delta function made honest','超関数：デルタ関数を正しく扱う',r"""Physicists wrote \(\delta(x)\) for a function that vanishes away from the origin, is infinite at it and has integral one, and used it with great success long before anyone could say what it was. No function has these properties: a function that is zero almost everywhere has integral zero. Laurent Schwartz's answer, around 1945, was to stop asking for values.

A distribution is a continuous linear functional on test functions, the smooth functions \(\varphi\) of compact support, and it is known only through the numbers \(\langle T,\varphi\rangle\) it assigns to them. Every locally integrable function \(f\) is a distribution through \(\langle f,\varphi\rangle=\int f\varphi\,dx\), and the delta is simply the functional \(\langle\delta,\varphi\rangle=\varphi(0)\): it samples. Continuity means that \(\langle T,\varphi_n\rangle\to\langle T,\varphi\rangle\) whenever the \(\varphi_n\) stay in a fixed compact set and converge uniformly with all their derivatives, and convergence of distributions means \(\langle T_n,\varphi\rangle\to\langle T,\varphi\rangle\) for every test function. In that sense narrower and narrower bumps of unit area converge to \(\delta\), although they converge pointwise to nothing useful.

Everything that can be moved onto the test function by integration by parts now applies to every distribution: the derivative is defined by \(\langle T',\varphi\rangle=-\langle T,\varphi'\rangle\), so every distribution is infinitely differentiable, the Heaviside step has derivative \(\delta\), and \(|x|\) has second derivative \(2\delta\). Multiplying by a smooth function, translating and convolving work the same way. On the larger space of tempered distributions, which pair with rapidly decreasing Schwartz functions, the Fourier transform is defined by \(\langle\hat T,\varphi\rangle=\langle T,\hat\varphi\rangle\); then \(\hat\delta=1\), every frequency in equal measure, and \(\hat1=2\pi\delta\).

The payoff is in partial differential equations. A fundamental solution \(E\) of a constant-coefficient operator \(P(D)\) satisfies \(P(D)E=\delta\), and then \(u=E*f\) solves \(P(D)u=f\) for every reasonable source: in the plane, \(-\Delta E=\delta\) gives \(E=-\frac{1}{2\pi}\ln|x|\), and in space \(E=\frac{1}{4\pi|x|}\), Coulomb's potential. Adding a harmonic correction that matches the boundary values gives a Green's function, which solves the boundary value problem one point source at a time.

The experiments mollify the delta and watch the pairings converge while the functions do not, differentiate functions with jumps and kinks through the definition, and load a membrane on a hoop with point sources to see a Green's function as a shape.""",r"""物理学者は、原点の外では 0、原点では無限大で、積分が 1 になる関数を \(\delta(x)\) と書き、それが何であるかを誰も説明できないうちから大きな成功を収めてきました。そのような関数は存在しません。ほとんどいたるところで 0 の関数は、積分も 0 だからです。1945 年ごろのローラン・シュワルツの答えは、値を問うのをやめることでした。

超関数とは、テスト関数、つまりコンパクトな台をもつ滑らかな関数 \(\varphi\) の上の連続な線形汎関数のことで、テスト関数に割り当てる数 \(\langle T,\varphi\rangle\) を通してだけ知られるものです。局所可積分な関数 \(f\) はどれも \(\langle f,\varphi\rangle=\int f\varphi\,dx\) によって超関数になり、デルタは単に汎関数 \(\langle\delta,\varphi\rangle=\varphi(0)\) です。デルタは値を読み取るものです。連続性とは、\(\varphi_n\) が一定のコンパクト集合にとどまり、すべての導関数とともに一様収束するときにはいつも \(\langle T,\varphi_n\rangle\to\langle T,\varphi\rangle\) となることで、超関数の収束とは、すべてのテスト関数について \(\langle T_n,\varphi\rangle\to\langle T,\varphi\rangle\) となることです。この意味で、面積 1 のしだいに細くなる山は \(\delta\) に収束します。各点では役に立つものには何も収束しないにもかかわらずです。

部分積分によってテスト関数の側へ移せるものは、すべての超関数に使えるようになります。導関数は \(\langle T',\varphi\rangle=-\langle T,\varphi'\rangle\) で定義されるので、どの超関数も何回でも微分でき、ヘヴィサイドの階段関数の導関数は \(\delta\)、\(|x|\) の 2 階導関数は \(2\delta\) です。滑らかな関数をかけること、平行移動、たたみこみも同じように扱えます。急減少するシュワルツ関数と対になる、より広い緩増加超関数の空間では、フーリエ変換が \(\langle\hat T,\varphi\rangle=\langle T,\hat\varphi\rangle\) で定義されます。すると \(\hat\delta=1\) で、すべての周波数が同じ重みで現れ、\(\hat1=2\pi\delta\) です。

その成果が最も大きいのは偏微分方程式です。定数係数の作用素 \(P(D)\) の基本解 \(E\) は \(P(D)E=\delta\) を満たし、そのとき \(u=E*f\) はほとんどどんな源 \(f\) についても \(P(D)u=f\) を解きます。平面では \(-\Delta E=\delta\) から \(E=-\frac{1}{2\pi}\ln|x|\) が、空間ではクーロンのポテンシャル \(E=\frac{1}{4\pi|x|}\) が得られます。境界値に合わせる調和関数の補正を加えるとグリーン関数になり、境界値問題を点源一つずつに分けて解きます。

ここでの実験では、デルタを軟化して、関数が収束しないのに対が収束する様子を見ます。跳びや折れ目のある関数を定義どおりに微分します。そして輪に張った膜に点源で荷重をかけ、グリーン関数を形として見ます。""",'analysis','Functional analysis (dual spaces, weak-* convergence); the Fourier transform; integration by parts; the Laplace equation','関数解析（双対空間、汎弱収束）、フーリエ変換、部分積分、ラプラス方程式','S. G. Johnson · When functions have no value(s): delta functions and distributions, 18.303 Linear PDEs (MIT)','https://math.mit.edu/~stevenj/18.303/delta-notes.pdf',[
L('dist-mollifier','1. Mollifiers: bumps that converge to the delta','1. 軟化子：デルタに収束する山',
 r"""Take any integrable kernel \(\psi\) with \(\int\psi\,dx=1\) and squeeze it: \(\varphi_\varepsilon(x)=\psi(x/\varepsilon)/\varepsilon\). The area stays one while the width shrinks like \(\varepsilon\) and the height grows like \(1/\varepsilon\).

Try: Drag the five handles to make your own test function, choose a kernel, and move \(\varepsilon\) with the slider or the gold point on the convergence curve.

Pointwise there is no limit worth having: for the smooth bump, the Gaussian and the box, \(\varphi_\varepsilon(x)\to0\) at every \(x\neq0\) and \(\varphi_\varepsilon(0)\to\infty\), and for the Dirichlet kernel \(\sin(x/\varepsilon)/\pi x\) the values at a fixed \(x\neq0\) oscillate forever.

Paired with a test function the picture is clean. Substituting \(x=\varepsilon t\) gives \(\langle\varphi_\varepsilon,f\rangle=\int\psi(t)f(\varepsilon t)\,dt\to f(0)\int\psi=f(0)\) by dominated convergence, so \(\varphi_\varepsilon\to\delta\) in the sense of distributions. Taylor's theorem says how fast: for an even kernel with second moment \(m_2=\int t^2\psi(t)\,dt\), the error is \(\tfrac12m_2\varepsilon^2f''(0)+O(\varepsilon^4)\). The Dirichlet kernel has no second moment and converges by a different mechanism: its Fourier transform is the indicator of \(|\xi|<1/\varepsilon\), so the pairing is a truncated Fourier inversion of \(f\) at \(0\), and for smooth \(f\) the oscillations cancel.

The Fourier view explains all four at once. The transform of \(\varphi_\varepsilon\) is \(\hat\psi(\varepsilon\xi)\), which tends to \(\hat\psi(0)=1\) at every frequency: the transform of the delta is the constant function \(1\). Smooth compactly supported kernels are called mollifiers because convolving with them smooths anything: \(T*\varphi_\varepsilon\) is a smooth function for every distribution \(T\), and it converges to \(T\).""",
 r"""\(\int\psi\,dx=1\) を満たす任意の可積分な核 \(\psi\) をとり、押しつぶします：\(\varphi_\varepsilon(x)=\psi(x/\varepsilon)/\varepsilon\)。面積は 1 のまま、幅は \(\varepsilon\) のように縮み、高さは \(1/\varepsilon\) のように増えます。

試す：5 つのハンドルをドラッグして自分のテスト関数を作り、核を選んで、スライダーか収束曲線上の金色の点で \(\varepsilon\) を動かしてください。

各点では意味のある極限はありません。滑らかな山、ガウス関数、箱型では、\(x\neq0\) のどの点でも \(\varphi_\varepsilon(x)\to0\)、そして \(\varphi_\varepsilon(0)\to\infty\) です。ディリクレ核 \(\sin(x/\varepsilon)/\pi x\) では、固定した \(x\neq0\) での値はいつまでも振動します。

テスト関数と対にすると、様子ははっきりします。\(x=\varepsilon t\) と置き換えると \(\langle\varphi_\varepsilon,f\rangle=\int\psi(t)f(\varepsilon t)\,dt\) で、優収束定理により \(f(0)\int\psi=f(0)\) に収束するので、\(\varphi_\varepsilon\to\delta\) が超関数の意味で成り立ちます。速さはテイラーの定理が教えてくれます。2 次モーメント \(m_2=\int t^2\psi(t)\,dt\) をもつ偶関数の核では、誤差は \(\tfrac12m_2\varepsilon^2f''(0)+O(\varepsilon^4)\) です。ディリクレ核には 2 次モーメントがなく、別の仕組みで収束します。そのフーリエ変換は \(|\xi|<1/\varepsilon\) の指示関数なので、対は \(f\) の \(0\) でのフーリエ逆変換を打ち切ったものになり、滑らかな \(f\) では振動が打ち消し合います。

フーリエの見方で 4 つすべてが一度に説明できます。\(\varphi_\varepsilon\) の変換は \(\hat\psi(\varepsilon\xi)\) で、どの周波数でも \(\hat\psi(0)=1\) に近づきます。デルタのフーリエ変換は定数関数 \(1\) です。コンパクトな台をもつ滑らかな核は、たたみこむと何でも滑らかにするので軟化子と呼ばれます。どの超関数 \(T\) についても \(T*\varphi_\varepsilon\) は滑らかな関数で、\(T\) に収束します。""",
 [('Squeezed kernel','押しつぶした核',r"\varphi_\varepsilon(x)=\frac{1}{\varepsilon}\psi\Big(\frac{x}{\varepsilon}\Big)"),
  ('Convergence to the delta','デルタへの収束',r"\begin{aligned}\langle\varphi_\varepsilon,f\rangle&=\int\psi(t)\,f(\varepsilon t)\,dt\\&=f(0)+\tfrac12m_2\varepsilon^2f''(0)+O(\varepsilon^4)\\&\longrightarrow\ \langle\delta,f\rangle\end{aligned}"),
  ('Fourier transform','フーリエ変換',r"\hat\varphi_\varepsilon(\xi)=\hat\psi(\varepsilon\xi)\to1=\hat\delta(\xi)")],
 r"For the box kernel \(\psi=\tfrac12\mathbf 1_{[-1,1]}\) and \(f=\cos x\): \(\langle\varphi_\varepsilon,\cos\rangle=\frac{1}{2\varepsilon}\int_{-\varepsilon}^{\varepsilon}\cos x\,dx=\frac{\sin\varepsilon}{\varepsilon}\). At \(\varepsilon=0.3\) this is \(0.98507\), and the prediction \(1+\tfrac12\cdot\tfrac13\cdot0.09\cdot(-1)=0.985\) is right to \(7\times10^{-5}\).",
 r"箱型の核 \(\psi=\tfrac12\mathbf 1_{[-1,1]}\) と \(f=\cos x\) では、\(\langle\varphi_\varepsilon,\cos\rangle=\frac{1}{2\varepsilon}\int_{-\varepsilon}^{\varepsilon}\cos x\,dx=\frac{\sin\varepsilon}{\varepsilon}\) です。\(\varepsilon=0.3\) では \(0.98507\) で、予測 \(1+\tfrac12\cdot\tfrac13\cdot0.09\cdot(-1)=0.985\) は \(7\times10^{-5}\) の精度で合っています。",
 r"Convergence in the sense of distributions is weak: it says nothing about values at points, and a sequence can converge to \(\delta\) while its values at a fixed point oscillate or blow up. The pairing needs a test function, smooth and decaying; for a merely continuous \(f\) the bump, Gaussian and box kernels still converge to \(f(0)\), but the Dirichlet kernel can fail (this is the divergence of Fourier series of continuous functions). The second-order prediction needs \(f''\) and a finite second moment.",
 r"超関数の意味での収束は弱い収束です。点での値については何も述べず、ある点での値が振動したり発散したりしていても、列が \(\delta\) に収束することがあります。対にはテスト関数、つまり滑らかで減衰する関数が必要です。連続にすぎない \(f\) でも、山、ガウス関数、箱型の核は \(f(0)\) に収束しますが、ディリクレ核では収束しないことがあります（連続関数のフーリエ級数が発散することにあたります）。2 次の予測には \(f''\) と有限な 2 次モーメントが必要です。",
 'Why is there no function equal to the delta?','デルタに等しい関数が存在しないのはなぜですか？',
 r"If a locally integrable \(g\) satisfied \(\int g\varphi=\varphi(0)\) for every test function, then testing with \(\varphi\) supported away from \(0\) would force \(g=0\) almost everywhere on \(x\neq0\), hence everywhere up to a null set, and then \(\int g\varphi=0\neq\varphi(0)\) for a bump with \(\varphi(0)=1\).",
 r"局所可積分な \(g\) がすべてのテスト関数について \(\int g\varphi=\varphi(0)\) を満たすとすると、\(0\) から離れたところに台をもつ \(\varphi\) で調べることで \(x\neq0\) でほとんどいたるところ \(g=0\)、したがって零集合を除いて \(g=0\) となります。すると \(\varphi(0)=1\) の山について \(\int g\varphi=0\neq\varphi(0)\) となり、矛盾します。",
 [c('ker','Kernel','核',0,3,1,0,[['Smooth bump','滑らかな山'],['Gaussian','ガウス関数'],['Box','箱型'],['Dirichlet','ディリクレ核']]),p('eps',r'Width \(\varepsilon\)',r'幅 \(\varepsilon\)',0.02,1,0.01,0.3)]),
L('dist-derivative','2. Derivatives without derivatives: integration by parts as the definition','2. 導関数を使わない微分：定義としての部分積分',
 r"""For a continuously differentiable \(T\) and a test function \(\varphi\), integration by parts gives \(\int T'\varphi\,dx=-\int T\varphi'\,dx\), with no boundary terms because \(\varphi\) vanishes outside a bounded interval. The right side makes sense for any locally integrable \(T\), and for any distribution, so it becomes the definition: \(\langle T',\varphi\rangle=-\langle T,\varphi'\rangle\), and \(\langle T^{(k)},\varphi\rangle=(-1)^k\langle T,\varphi^{(k)}\rangle\).

Try: Play runs the difference quotients \(D_hT\), which are ordinary functions, as \(h\to0\): they converge to \(T'\) in the sense of distributions, the steps turning into ever taller and thinner spikes of constant area.

Every distribution therefore has derivatives of every order, and the computations are elementary. For the Heaviside step, \(-\int_0^\infty\varphi'(x)\,dx=\varphi(0)\), so \(H'=\delta\). For \(|x|\), the same computation on each half line gives \(|x|'=\operatorname{sgn}x\), whose jump of \(2\) at the origin gives \(|x|''=2\delta\).

The general rule: if \(T\) is smooth except for a jump of size \(J\) at \(a\), then \(T'\) is the ordinary derivative away from \(a\) plus \(J\,\delta_a\). A jump in \(T\) itself produces a dipole in \(T''\): \(\delta'\) acts by \(\langle\delta',\varphi\rangle=-\varphi'(0)\), measuring a slope rather than a value, and it is the limit of a positive spike just left of the origin and a negative one just right of it.

The left figure computes the definition, an area involving only \(T\) and \(\varphi^{(k)}\); the right figure computes the same number from the answer, the regular part paired with \(\varphi\) plus the point terms. They agree for every function, position and width.""",
 r"""連続微分可能な \(T\) とテスト関数 \(\varphi\) について、部分積分は \(\int T'\varphi\,dx=-\int T\varphi'\,dx\) を与えます。\(\varphi\) は有界な区間の外で消えるので、境界項はありません。右辺は任意の局所可積分な \(T\) について、さらに任意の超関数について意味をもつので、これを定義にします：\(\langle T',\varphi\rangle=-\langle T,\varphi'\rangle\)、\(\langle T^{(k)},\varphi\rangle=(-1)^k\langle T,\varphi^{(k)}\rangle\)。

試す：再生すると差分商 \(D_hT\) を \(h\to0\) として動かします。差分商はふつうの関数ですが、超関数の意味で \(T'\) に収束し、段差は面積を保ったまま、しだいに高く細い尖りになります。

したがってどの超関数も何階でも微分でき、計算は初等的です。ヘヴィサイドの階段関数では \(-\int_0^\infty\varphi'(x)\,dx=\varphi(0)\) なので \(H'=\delta\) です。\(|x|\) では、各半直線で同じ計算をすると \(|x|'=\operatorname{sgn}x\) となり、その原点での大きさ \(2\) の跳びから \(|x|''=2\delta\) が得られます。

一般の規則はこうです。\(T\) が点 \(a\) での大きさ \(J\) の跳びを除いて滑らかなら、\(T'\) は \(a\) から離れたところでのふつうの導関数に \(J\,\delta_a\) を加えたものです。\(T\) 自身の跳びは \(T''\) に双極子を生みます。\(\delta'\) は \(\langle\delta',\varphi\rangle=-\varphi'(0)\) として作用し、値ではなく傾きを測ります。これは原点のすぐ左の正の尖りとすぐ右の負の尖りの極限です。

左の図は定義を計算し、\(T\) と \(\varphi^{(k)}\) だけを使った面積を求めます。右の図は同じ数を答えから計算し、正則な部分と \(\varphi\) の対に点の項を加えます。どの関数、位置、幅でも両者は一致します。""",
 [('Definition of the derivative','導関数の定義',r"\langle T',\varphi\rangle:=-\langle T,\varphi'\rangle"),
  ('Examples','例',r"\begin{aligned}H'&=\delta\\|x|''&=2\delta\\H''&=\delta'\\\langle\delta',\varphi\rangle&=-\varphi'(0)\end{aligned}"),
  ('Rule for a jump','跳びの規則',r"\begin{aligned}&T=g+J\,H(x-a)\\&\quad\Rightarrow\ T'=g'+J\,\delta_a\end{aligned}")],
 r"Let \(g(x)=x^2+3H(x-1)\) and \(\varphi(x)=e^{-x^2}\). By the definition, \(\langle g',\varphi\rangle=-\int g\varphi'=\int2xe^{-x^2}dx+3\varphi(1)\). The first integral is \(0\) by symmetry, so \(\langle g',\varphi\rangle=3e^{-1}\approx1.1036\): the whole answer comes from the jump.",
 r"\(g(x)=x^2+3H(x-1)\)、\(\varphi(x)=e^{-x^2}\) とします。定義により \(\langle g',\varphi\rangle=-\int g\varphi'=\int2xe^{-x^2}dx+3\varphi(1)\) です。最初の積分は対称性から \(0\) なので \(\langle g',\varphi\rangle=3e^{-1}\approx1.1036\) で、答えはすべて跳びから来ています。",
 r"The pointwise derivative of \(H\) exists everywhere except at \(0\) and is zero, so the classical derivative misses the delta entirely; the fundamental theorem of calculus fails for it. Distributions cannot in general be multiplied: \(\delta\cdot\delta\) has no meaning, and even \(H\cdot\delta\) is ambiguous (Schwartz's impossibility theorem), although a distribution can be multiplied by a smooth function, with \(u\,\delta=u(0)\,\delta\).",
 r"\(H\) の各点での導関数は \(0\) 以外のすべての点で存在して \(0\) なので、古典的な導関数はデルタをまったくとらえられず、微分積分学の基本定理が成り立ちません。超関数どうしは一般にはかけ合わせられません。\(\delta\cdot\delta\) には意味がなく、\(H\cdot\delta\) さえあいまいです（シュワルツの不可能性定理）。ただし超関数に滑らかな関数をかけることはでき、\(u\,\delta=u(0)\,\delta\) です。",
 r"What is the second distributional derivative of \(|x-1|+|x+1|\)?",r"\(|x-1|+|x+1|\) の超関数としての 2 階導関数は何ですか？",
 r"\(2\delta_1+2\delta_{-1}\). The function is piecewise linear with slopes \(-2,0,2\); its first derivative jumps by \(2\) at \(x=-1\) and again at \(x=1\), and each jump becomes a delta of that size.",
 r"\(2\delta_1+2\delta_{-1}\) です。この関数は傾き \(-2,0,2\) の区分的に 1 次の関数で、1 階導関数は \(x=-1\) と \(x=1\) でそれぞれ \(2\) だけ跳び、各跳びがその大きさのデルタになります。",
 [c('fn','Function','関数',0,3,1,0,[[r'Step \(H\)',r'階段 \(H\)'],[r'\(|x|\)',r'\(|x|\)'],[r'Jump \(g\)',r'跳び \(g\)'],[r'Ramp \(x_+\)',r'ランプ \(x_+\)']]),c('k','Order','階数',1,2,1,1,[[r"\(T'\)",r"\(T'\)"],[r"\(T''\)",r"\(T''\)"]]),p('c',r'Center \(c\) of \(\varphi\)',r'\(\varphi\) の中心 \(c\)',-2,2,0.05,0.4),p('w',r'Half-width \(w\) of \(\varphi\)',r'\(\varphi\) の半幅 \(w\)',0.5,2,0.05,1.2),p('J',r'Jump \(J\) of \(g\)',r'\(g\) の跳び \(J\)',-1.5,1.5,0.1,1),p('a',r'Jump point \(a\) of \(g\)',r'\(g\) の跳びの位置 \(a\)',-1.5,1.5,0.1,0.5)]),
L('dist-green',"3. Green's functions: a membrane loaded at points","3. グリーン関数：点で荷重をかけた膜",
 r"""A taut membrane under a vertical load density \(f\) takes the shape \(u\) with \(-\Delta u=f\) (in units of the tension), and if it is fixed to a hoop, \(u=0\) on the rim.

Try: Move a rod toward the rim and watch its peak sink while the rim itself stays at zero.

Because the equation is linear, the response to any load is the superposition of responses to point loads: if \(G(x,s)\) solves \(-\Delta_xG=\delta_s\) in the disc with \(G=0\) on the rim, then \(u(x)=\int G(x,s)f(s)\,ds\), and for loads \(q_j\) at points \(s_j\), \(u=\sum_jq_jG(x,s_j)\). The point load only makes sense as a distribution, and so does the equation: \(\langle-\Delta G,\varphi\rangle=-\langle G,\Delta\varphi\rangle=\varphi(s)\).

The construction has two parts. In the whole plane the fundamental solution is \(\Phi(x)=-\frac{1}{2\pi}\ln|x|\): it is harmonic away from the origin and its flux through every circle around the origin is \(1\), which is exactly the statement \(-\Delta\Phi=\delta\). It is not zero on the rim, so a harmonic correction \(h\) is added that cancels it there. For the disc the correction is the potential of an image charge \(-q\) at the inverse point \(s^*=s/|s|^2\) outside, plus a constant, and the result is \(G(x,s)=\frac{1}{2\pi}\ln\frac{|s|\,|x-s^*|}{|x-s|}\).

The model is a real membrane: each source is a rod of radius 0.035 pushing up or pulling down, carrying its load uniformly over its end, so the peak heights stay finite, while outside the rods the surface is exactly the point-source solution. The readout checks Gauss's law (the flux of \(-\nabla u\) out through the rim equals \(\sum q_j\)) and the value \(G(0,s)=\frac{1}{2\pi}\ln\frac{1}{|s|}\) at the center.

The same idea on an interval: \(-u''=\delta_s\) on \([0,1]\) with \(u(0)=u(1)=0\) has the tent \(G(x,s)=x(1-s)\) for \(x\le s\) and \(s(1-x)\) for \(x\ge s\), a straight line on each side whose slope drops by exactly \(1\) at the load. In Fourier terms, \(-\Delta\) multiplies by \(|\xi|^2\) and \(\hat\delta=1\), so \(\hat\Phi=1/|\xi|^2\): the whole difficulty of the logarithm is the singularity of \(1/|\xi|^2\) at \(\xi=0\).""",
 r"""張った膜に鉛直方向の荷重密度 \(f\) がかかると、膜は（張力を単位として）\(-\Delta u=f\) を満たす形 \(u\) になり、輪に固定されていれば縁で \(u=0\) です。

試す：棒を縁の方へ動かし、縁は 0 のまま山が低くなる様子を見てください。

方程式が線形なので、どんな荷重への応答も点荷重への応答の重ね合わせです。\(G(x,s)\) が円板で \(-\Delta_xG=\delta_s\)、縁で \(G=0\) を満たすなら \(u(x)=\int G(x,s)f(s)\,ds\) であり、点 \(s_j\) での荷重 \(q_j\) に対しては \(u=\sum_jq_jG(x,s_j)\) です。点荷重は超関数としてしか意味をもたず、方程式もそうです：\(\langle-\Delta G,\varphi\rangle=-\langle G,\Delta\varphi\rangle=\varphi(s)\)。

構成は 2 段階です。平面全体での基本解は \(\Phi(x)=-\frac{1}{2\pi}\ln|x|\) です。原点の外で調和で、原点を囲むどの円を通る流束も \(1\) であり、これがちょうど \(-\Delta\Phi=\delta\) という主張です。\(\Phi\) は縁で 0 にならないので、そこで打ち消す調和関数の補正 \(h\) を加えます。円板では、この補正は外側の反転点 \(s^*=s/|s|^2\) に置いた鏡像電荷 \(-q\) のポテンシャルに定数を足したもので、結果は \(G(x,s)=\frac{1}{2\pi}\ln\frac{|s|\,|x-s^*|}{|x-s|}\) です。

模型は実際の膜です。各源は半径 0.035 の棒で、膜を押し上げるか引き下げ、荷重を先端に一様にかけるので山の高さは有限にとどまります。棒の外では、面は点源の解そのものです。読み取り欄ではガウスの法則（縁から出ていく \(-\nabla u\) の流束が \(\sum q_j\) に等しいこと）と、中心での値 \(G(0,s)=\frac{1}{2\pi}\ln\frac{1}{|s|}\) を確かめています。

同じ考えを区間で使うと、\([0,1]\) 上で \(u(0)=u(1)=0\) のもとの \(-u''=\delta_s\) は、\(x\le s\) で \(G(x,s)=x(1-s)\)、\(x\ge s\) で \(s(1-x)\) というテント形をもちます。両側で直線で、傾きは荷重の点でちょうど \(1\) だけ下がります。フーリエの言葉では、\(-\Delta\) は \(|\xi|^2\) をかけることで \(\hat\delta=1\) なので、\(\hat\Phi=1/|\xi|^2\) です。対数の難しさはすべて、\(\xi=0\) での \(1/|\xi|^2\) の特異性にあります。""",
 [('Point load on a hoop','輪の中の点荷重',r"\begin{aligned}&-\Delta_xG(x,s)=\delta_s\\&\ G|_{|x|=1}=0\end{aligned}"),
  ("Green's function of the disc",'円板のグリーン関数',r"\begin{aligned}&G(x,s)=\frac{1}{2\pi}\ln\frac{|s|\,|x-s^*|}{|x-s|}\\&\ s^*=\frac{s}{|s|^2}\end{aligned}"),
  ('Superposition','重ね合わせ',r"u=\sum_jq_jG(\cdot,s_j)"),
  ("Gauss's law",'ガウスの法則',r"-\oint\partial_ru\,d\theta=\sum_jq_j")],
 r"One source \(q=1\) at \(|s|=0.5\): the center rises to \(G(0,s)=\frac{1}{2\pi}\ln2\approx0.1103\). Add \(q_2=-1\) at \(|s_2|=0.25\): its contribution is \(-\frac{1}{2\pi}\ln4\approx-0.2206\), so \(u(0)\approx-0.1103\), and the total flux through the rim is \(1-1=0\).",
 r"\(|s|=0.5\) にある 1 つの源 \(q=1\) では、中心は \(G(0,s)=\frac{1}{2\pi}\ln2\approx0.1103\) まで上がります。\(|s_2|=0.25\) に \(q_2=-1\) を加えると、その寄与は \(-\frac{1}{2\pi}\ln4\approx-0.2206\) なので \(u(0)\approx-0.1103\) となり、縁を通る流束の合計は \(1-1=0\) です。",
 r"A point load on a real membrane would tear it: \(G\) is infinite at the source, though only logarithmically, so it is integrable and a perfectly good distribution. The rods of finite radius are what a physical experiment has. Heights in the model are scaled, and the image construction is special to the disc and the half-plane; other shapes need conformal maps or numerical methods. In three dimensions the fundamental solution is \(\frac{1}{4\pi|x|}\) and the image construction for a ball works the same way.",
 r"実際の膜に点荷重をかけると破れてしまいます。\(G\) は源で無限大になるからです。ただし対数的にすぎないので可積分で、超関数としてはまったく問題ありません。有限の半径をもつ棒は、物理的な実験で実際にあるものです。模型の高さは縮尺を変えており、鏡像による構成は円板と半平面に特有のものです。ほかの形には等角写像か数値的な方法が必要です。3 次元では基本解は \(\frac{1}{4\pi|x|}\) で、球に対する鏡像の構成も同じように働きます。",
 r"Why does adding the image term not change \(-\Delta u\) inside the disc?",r"鏡像の項を加えても円板の中で \(-\Delta u\) が変わらないのはなぜですか？",
 r"The image point \(s^*=s/|s|^2\) lies outside the unit disc, so \(\ln|x-s^*|\) is harmonic for \(|x|<1\): its Laplacian is a delta at \(s^*\), which is not in the disc. Adding it changes only the boundary values, which is exactly what it is for.",
 r"鏡像点 \(s^*=s/|s|^2\) は単位円板の外にあるので、\(\ln|x-s^*|\) は \(|x|<1\) で調和です。そのラプラシアンは \(s^*\) でのデルタで、それは円板の中にありません。加えても境界値しか変わらず、それこそが補正の役目です。",
 [p('n','Sources','源の数',1,3,1,3),p('q1',r'Load \(q_1\)',r'荷重 \(q_1\)',-2,2,0.1,1),p('q2',r'Load \(q_2\)',r'荷重 \(q_2\)',-2,2,0.1,-0.6),p('q3',r'Load \(q_3\)',r'荷重 \(q_3\)',-2,2,0.1,0.8),c('bc','Show','表示',0,2,1,0,[[r'Green: rim at \(0\)',r'グリーン関数：縁で \(0\)'],[r'Free space \(\Phi\)',r'自由空間 \(\Phi\)'],[r'Image part \(h\)',r'鏡像の部分 \(h\)']])])])
