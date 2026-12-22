
# Addition by hand: asymptotic methods (exec'd by build.py). Lab 2 is 3D.
add_expansion('asymptotic-methods','Asymptotic methods: steepest descent and stationary phase','漸近解析：最急降下法と停留位相法',r"""Many of the integrals that physics and probability produce cannot be done in closed form, but when a large parameter is present their value is concentrated near a few points, and expanding around those points gives approximations that get better, not worse, as the problem gets harder.

An integral \(I(\lambda)=\int g(t)\,e^{\lambda f(t)}\,dt\) with \(\lambda\) large is dominated by the neighborhood of the maximum of \(f\): there \(f(t)\approx f(t_0)+\tfrac12f''(t_0)(t-t_0)^2\), the integrand is a narrow Gaussian of width \(1/\sqrt{\lambda|f''|}\), and Laplace's method gives \(I\sim g(t_0)\,e^{\lambda f(t_0)}\sqrt{2\pi/\lambda|f''(t_0)|}\). Applied to \(n!=\int_0^\infty t^ne^{-t}dt\) it is Stirling's formula.

When \(f\) is complex the same idea works after moving the contour: by Cauchy's theorem the path can be deformed through a saddle point of \(f\), where \(f'=0\), along the direction in which \(\operatorname{Re}f\) falls fastest. On that path of steepest descent \(\operatorname{Im}f\) is constant, so there is no oscillation left to cancel, and the integral is again a Gaussian; this is the method of steepest descent, due in this form to Debye (1909) after Riemann.

When \(f\) is purely imaginary, \(I=\int g\,e^{i\lambda\phi}\), the rapid oscillation cancels everywhere except where the phase is stationary, \(\phi'=0\), which is Kelvin's principle of stationary phase and explains ship wakes, rainbows and the group velocity of waves. What these methods produce are asymptotic expansions \(f(x)\sim\sum a_kx^{-k}\): for each fixed number of terms the error is smaller than the last term kept as \(x\to\infty\), but for fixed \(x\) the series usually diverges. Poincaré made the notion precise in 1886, and Stokes had already seen how to use such series: stop at the smallest term, where the error is often exponentially small.

The experiments narrow the integral for \(n!\) onto its Gaussian and measure Stirling's error, follow the steepest descent path over the saddle of the Airy integral as the saddle moves, and sum a divergent series to find the point where adding terms starts to hurt.""",r"""物理や確率に現れる積分の多くは閉じた形では計算できませんが、大きなパラメータがあると、その値はいくつかの点の近くに集中します。その点のまわりで展開すると、問題が難しくなるほど悪くなるのではなく良くなる近似が得られます。

\(\lambda\) が大きいときの積分 \(I(\lambda)=\int g(t)\,e^{\lambda f(t)}\,dt\) は、\(f\) の最大点の近くが支配します。そこでは \(f(t)\approx f(t_0)+\tfrac12f''(t_0)(t-t_0)^2\) で、被積分関数は幅 \(1/\sqrt{\lambda|f''|}\) の細いガウス関数になり、ラプラスの方法により \(I\sim g(t_0)\,e^{\lambda f(t_0)}\sqrt{2\pi/\lambda|f''(t_0)|}\) となります。これを \(n!=\int_0^\infty t^ne^{-t}dt\) に使ったものがスターリングの公式です。

\(f\) が複素数値のときも、積分路を動かせば同じ考えが使えます。コーシーの定理によって、積分路は \(f\) の鞍点（\(f'=0\) の点）を通るように、しかも \(\operatorname{Re}f\) が最も速く下がる方向に変形できます。この最急降下路の上では \(\operatorname{Im}f\) が一定なので打ち消し合う振動が残らず、積分はやはりガウス積分になります。これが最急降下法で、リーマンののち、この形にしたのはデバイ（1909 年）です。

\(f\) が純虚数 \(I=\int g\,e^{i\lambda\phi}\) のときは、速い振動が位相が停留する \(\phi'=0\) の点以外のいたるところで打ち消し合います。これがケルビンの停留位相の原理で、船の航跡、虹、波の群速度を説明します。これらの方法がつくるのは漸近展開 \(f(x)\sim\sum a_kx^{-k}\) です。項の数を固定すれば \(x\to\infty\) で誤差は最後に残した項より小さくなりますが、\(x\) を固定すると級数はたいてい発散します。ポアンカレが 1886 年にこの概念を厳密にし、ストークスはそれ以前に、このような級数の使い方を見抜いていました。最小の項で止めるのです。そこでの誤差はしばしば指数関数的に小さくなります。

ここでの実験では、\(n!\) の積分がガウス関数へと細くなる様子を見てスターリングの誤差を測り、鞍点が動くのに合わせてエアリー積分の鞍点を越える最急降下路をたどり、発散級数を足していって項を加えると悪くなりはじめる点を見つけます。""",'analysis','Complex analysis: contour integrals, Cauchy\'s theorem and analytic continuation; Taylor series and the Gaussian integral; convergent and divergent series','複素解析（周回積分、コーシーの定理、解析接続）、テイラー級数とガウス積分、収束級数と発散級数','NIST Digital Library of Mathematical Functions · Chapter 2, Asymptotic Approximations','https://dlmf.nist.gov/2',[
L('am-stirling',"1. Laplace's method: Stirling's formula",'1. ラプラスの方法：スターリングの公式',
 r"""Write \(n!=\Gamma(n+1)=\int_0^\infty t^ne^{-t}\,dt\) and substitute \(t=ns\): \(n!=n^{n+1}\int_0^\infty e^{n(\ln s-s)}\,ds\). The exponent \(n\,f(s)\) with \(f(s)=\ln s-s\) has a single maximum at \(s=1\), where \(f=-1\) and \(f''=-1\). As \(n\) grows the factor \(e^{n(f(s)+1)}\), drawn normalized to height \(1\) in the upper chart, narrows around \(s=1\) and becomes indistinguishable from the Gaussian \(e^{-n(s-1)^2/2}\) of width \(1/\sqrt n\) (dashed). Replacing it by that Gaussian, whose integral is \(\sqrt{2\pi/n}\), gives Stirling's formula \(n!\sim\sqrt{2\pi n}\,(n/e)^n\).

Try: Drag the gold point along the error curve to change \(n\).

The approximation is asymptotic: the ratio tends to \(1\), but the difference \(n!-\sqrt{2\pi n}(n/e)^n\) grows without bound. The corrections come from the cubic and quartic terms of \(f\) around its maximum and from the skewness of the true integrand, visible at small \(n\), and they form Stirling's series \(n!\sim\sqrt{2\pi n}(n/e)^n\big(1+\tfrac{1}{12n}+\tfrac{1}{288n^2}-\tfrac{139}{51840n^3}-\tfrac{571}{2488320n^4}+\cdots\big)\).

The lower chart is the relative error of the formula with \(K\) correction terms against \(n\), on logarithmic axes: each added term makes the error fall faster, like \(n^{-K-1}\), and with no corrections it is \(1/12n\) to leading order. The series looks harmless, but its coefficients eventually grow like \((k-1)!/(2\pi)^{k}\), up to a constant factor, and it diverges for every \(n\); the third lab shows what that means. Exact values come from \(\ln\Gamma\) by Lanczos's approximation.""",
 r"""\(n!=\Gamma(n+1)=\int_0^\infty t^ne^{-t}\,dt\) と書いて \(t=ns\) と置き換えると、\(n!=n^{n+1}\int_0^\infty e^{n(\ln s-s)}\,ds\) です。指数 \(n\,f(s)\)（\(f(s)=\ln s-s\)）は \(s=1\) でただ一つの最大をとり、そこで \(f=-1\)、\(f''=-1\) です。\(n\) が大きくなると、因子 \(e^{n(f(s)+1)}\)（上の図では高さ \(1\) にそろえて描いています）は \(s=1\) のまわりで細くなり、幅 \(1/\sqrt n\) のガウス関数 \(e^{-n(s-1)^2/2}\)（破線）と見分けがつかなくなります。それを積分が \(\sqrt{2\pi/n}\) のガウス関数で置き換えると、スターリングの公式 \(n!\sim\sqrt{2\pi n}\,(n/e)^n\) が得られます。

試す：誤差の曲線に沿って金色の点をドラッグすると \(n\) が変わります。

この近似は漸近的です。比は \(1\) に近づきますが、差 \(n!-\sqrt{2\pi n}(n/e)^n\) は限りなく大きくなります。補正は、最大点のまわりでの \(f\) の 3 次と 4 次の項と、小さな \(n\) で見える本当の被積分関数のゆがみから来て、スターリングの級数 \(n!\sim\sqrt{2\pi n}(n/e)^n\big(1+\tfrac{1}{12n}+\tfrac{1}{288n^2}-\tfrac{139}{51840n^3}-\tfrac{571}{2488320n^4}+\cdots\big)\) をつくります。

下の図は、補正の項を \(K\) 個加えた公式の相対誤差を \(n\) に対して両対数で描いたものです。項を 1 つ加えるごとに誤差は速く、\(n^{-K-1}\) のように減り、補正なしでは主要項は \(1/12n\) です。級数は無害に見えますが、その係数はやがて定数倍を除いて \((k-1)!/(2\pi)^{k}\) のように増え、どの \(n\) でも発散します。それが何を意味するかは 3 つ目の実験で見ます。厳密な値はランチョスの近似による \(\ln\Gamma\) から求めています。""",
 [r"\begin{aligned}n!&=n^{n+1}\int_0^\infty e^{n(\ln s-s)}\,ds\\&\sim\sqrt{2\pi n}\left(\frac ne\right)^{\!n}\\&\quad\left(1+\frac{1}{12n}+\frac{1}{288n^2}-\frac{139}{51840n^3}-\cdots\right)\end{aligned}"],
 r"For \(n=10\), \(10!=3\,628\,800\) and \(\sqrt{20\pi}\,(10/e)^{10}=3\,598\,696\), a relative error of \(0.83\%\), close to \(1/120\). With the factor \(1+\tfrac{1}{120}\) the formula gives \(3\,628\,685\), off by \(3.2\times10^{-5}\), and with \(\tfrac{1}{28800}\) as well it gives \(3\,628\,810\), off by \(2.7\times10^{-6}\). Already at \(n=1\) the plain formula gives \(0.922\) for \(1!=1\).",
 r"\(n=10\) では \(10!=3\,628\,800\)、\(\sqrt{20\pi}\,(10/e)^{10}=3\,598\,696\) で、相対誤差は \(0.83\%\)、\(1/120\) に近い値です。因子 \(1+\tfrac{1}{120}\) を掛けると \(3\,628\,685\) で誤差は \(3.2\times10^{-5}\)、さらに \(\tfrac{1}{28800}\) を加えると \(3\,628\,810\) で誤差は \(2.7\times10^{-6}\) です。\(n=1\) でさえ、補正なしの公式は \(1!=1\) に対して \(0.922\) を与えます。",
 r"Laplace's method needs an interior maximum with \(f''\neq0\); a maximum at an end point gives a different power of \(\lambda\), and a degenerate one, \(f''=0\), a fractional power. The symbol \(\sim\) means the ratio tends to \(1\), not that the difference tends to \(0\). The normalized integrand in the upper chart hides the factor \(n^{n+1}e^{-n}\), which is where all the size of \(n!\) lives.",
 r"ラプラスの方法には、\(f''\neq0\) の内部の最大点が必要です。端点での最大は \(\lambda\) の別のべきを、退化した \(f''=0\) の最大は分数のべきを与えます。記号 \(\sim\) は比が \(1\) に近づくことを意味し、差が \(0\) に近づくことは意味しません。上の図のそろえた被積分関数では、\(n!\) の大きさのすべてを担う因子 \(n^{n+1}e^{-n}\) を隠しています。",
 "Why does the width of the peak of t^n e^(-t) grow like the square root of n, while the relative width shrinks?",'t^n e^(-t) の山の幅は n の平方根のように広がるのに、相対的な幅が縮むのはなぜですか？',
 r"Around its maximum \(t=n\) the logarithm is \(n\ln t-t\approx\text{const}-(t-n)^2/2n\), a Gaussian of standard deviation \(\sqrt n\). Relative to the position \(n\) of the peak this is \(1/\sqrt n\), which tends to \(0\): that is why Laplace's method becomes exact in the limit.",
 r"最大点 \(t=n\) のまわりでは対数は \(n\ln t-t\approx\text{定数}-(t-n)^2/2n\) で、標準偏差 \(\sqrt n\) のガウス関数です。山の位置 \(n\) に対しては \(1/\sqrt n\) で、\(0\) に近づきます。ラプラスの方法が極限で正確になるのはこのためです。",
 [p('n',r'\(n\)',r'\(n\)',1,100,1,10),p('K',r'Correction terms \(K\)',r'補正の項数 \(K\)',0,4,1,0)]),
L('am-saddle','2. Steepest descent over the saddle of the Airy integral','2. エアリー積分の鞍点を越える最急降下',
 r"""The Airy function, which describes light near a caustic and a quantum particle near a turning point, is the contour integral \(\operatorname{Ai}(x)=\frac{1}{2\pi i}\int_{\infty e^{-i\pi/3}}^{\infty e^{i\pi/3}}e^{\varphi(t)}\,dt\) with \(\varphi(t)=t^3/3-xt\). The contour starts and ends in the valleys where \(t^3\) is large and negative.

Try: Drag the saddle through 0 to negative \(x\) and watch the gold path run over two saddles instead of one.

The 3D view is the landscape of \(\operatorname{Re}\varphi\) over the complex \(t\) plane, colored by height: three valleys, three ridges, and between them saddle points where \(\varphi'(t)=t^2-x=0\), at \(t=\pm\sqrt x\). The original contour (blue) wanders through regions where \(e^\varphi\) is huge and oscillates, with enormous cancellation.

Cauchy's theorem lets it slide, with fixed ends, until it runs over the saddle \(t_0=\sqrt x\) along the path of steepest descent (gold), the curve on which \(\operatorname{Im}\varphi\) is constant and \(\operatorname{Re}\varphi\) falls as fast as possible on either side. On it the integrand never oscillates and is concentrated at the saddle, where \(\varphi\approx\varphi(t_0)+\tfrac12\varphi''(t_0)(t-t_0)^2\) with \(\varphi(t_0)=-\tfrac23x^{3/2}\) and \(\varphi''(t_0)=2\sqrt x\). The Gaussian integral gives \(\operatorname{Ai}(x)\sim e^{-\zeta}/2\sqrt\pi\,x^{1/4}\) with \(\zeta=\tfrac23x^{3/2}\), exponentially small.

Now drag the saddle through \(0\) to negative \(x\): the two saddles move onto the imaginary axis at \(\pm i\sqrt{|x|}\), both lie on the deformed path, \(\operatorname{Re}\varphi\) is the same at both, and their contributions, of equal size and opposite phase, add to \(\operatorname{Ai}(x)\sim\sin(\zeta+\pi/4)/\sqrt\pi\,|x|^{1/4}\), the oscillation on the bright side of a caustic. At \(x=0\) the saddles merge and the method in this form fails, which is why Airy's function is needed as the uniform answer. The chart compares the exact \(\operatorname{Ai}\), computed by integrating along a vertical line, with these saddle-point approximations.""",
 r"""エアリー関数は、焦線の近くの光や転回点の近くの量子力学的な粒子を記述する関数で、周回積分 \(\operatorname{Ai}(x)=\frac{1}{2\pi i}\int_{\infty e^{-i\pi/3}}^{\infty e^{i\pi/3}}e^{\varphi(t)}\,dt\)（\(\varphi(t)=t^3/3-xt\)）で与えられます。積分路は、\(t^3\) が大きな負の値をとる谷で始まり、谷で終わります。

試す：鞍点を \(0\) を越えて負の \(x\) までドラッグし、金色の路が越える鞍点が 1 つから 2 つに変わる様子を見てください。

3D 図は複素 \(t\) 平面上の \(\operatorname{Re}\varphi\) の地形で、高さで色をつけています。3 つの谷と 3 つの尾根があり、その間に \(\varphi'(t)=t^2-x=0\) となる鞍点が \(t=\pm\sqrt x\) にあります。もとの積分路（青）は、\(e^\varphi\) が巨大で振動する領域を通り、大きな打ち消し合いを伴います。

コーシーの定理により、端を固定したまま積分路をすべらせて、鞍点 \(t_0=\sqrt x\) を最急降下路（金色）に沿って越えるようにできます。最急降下路は \(\operatorname{Im}\varphi\) が一定で、\(\operatorname{Re}\varphi\) が両側にできるだけ速く下がる曲線です。その上では被積分関数はまったく振動せず、鞍点に集中しています。鞍点では \(\varphi\approx\varphi(t_0)+\tfrac12\varphi''(t_0)(t-t_0)^2\)、\(\varphi(t_0)=-\tfrac23x^{3/2}\)、\(\varphi''(t_0)=2\sqrt x\) です。ガウス積分から、\(\zeta=\tfrac23x^{3/2}\) として \(\operatorname{Ai}(x)\sim e^{-\zeta}/2\sqrt\pi\,x^{1/4}\) が得られ、指数関数的に小さくなります。

次に鞍点を \(0\) を越えて負の \(x\) へドラッグしてください。2 つの鞍点は虚軸上の \(\pm i\sqrt{|x|}\) に移り、どちらも変形した積分路の上にあり、\(\operatorname{Re}\varphi\) は両方で等しくなります。大きさが等しく位相が逆の 2 つの寄与が足し合わされて \(\operatorname{Ai}(x)\sim\sin(\zeta+\pi/4)/\sqrt\pi\,|x|^{1/4}\) となります。焦線の明るい側の振動です。\(x=0\) では鞍点が合体し、この形の方法は破綻します。一様な答えとしてエアリー関数そのものが必要になるのはこのためです。図では、縦の直線に沿って積分して求めた厳密な \(\operatorname{Ai}\) と、これらの鞍点近似を比べています。""",
 [('Airy integral and its limits','エアリー積分とその極限',r"\begin{aligned}&\operatorname{Ai}(x)=\frac{1}{2\pi i}\int e^{t^3/3-xt}\,dt\\&\ \sim\ \begin{cases}\dfrac{e^{-\zeta}}{2\sqrt\pi\,x^{1/4}},&x\to+\infty\\[2mm]\dfrac{\sin(\zeta+\pi/4)}{\sqrt\pi\,|x|^{1/4}},&x\to-\infty\end{cases}\end{aligned}"),
  ('Exponent','指数',r"\zeta=\tfrac23|x|^{3/2}")],
 r"At \(x=2\), \(\zeta=\tfrac23\cdot2^{3/2}=1.886\) and the saddle formula gives \(e^{-1.886}/(2\sqrt\pi\cdot2^{1/4})=0.03599\), against the exact \(\operatorname{Ai}(2)=0.034924\): \(3\%\) too large, and the next term of the expansion, \(1-\tfrac{5}{72\zeta}\), brings it to \(0.03466\). At \(x=-5\), \(\zeta=7.454\) and the two-saddle formula gives \(0.3497\) against \(\operatorname{Ai}(-5)=0.35076\).",
 r"\(x=2\) では \(\zeta=\tfrac23\cdot2^{3/2}=1.886\) で、鞍点の公式は \(e^{-1.886}/(2\sqrt\pi\cdot2^{1/4})=0.03599\) を与えます。厳密な値は \(\operatorname{Ai}(2)=0.034924\) で、\(3\%\) 大きすぎます。展開の次の項 \(1-\tfrac{5}{72\zeta}\) を掛けると \(0.03466\) になります。\(x=-5\) では \(\zeta=7.454\) で、2 つの鞍点の公式は \(0.3497\) を与え、\(\operatorname{Ai}(-5)=0.35076\) です。",
 r"Deforming the contour is allowed because \(e^{\varphi}\) is entire and decays in the end valleys; the ends cannot move to another valley. Which saddles contribute is decided by the topology of the landscape, not by which saddle is highest, and as \(x\) crosses \(0\) the relevant set changes: this is the simplest instance of the Stokes phenomenon. Heights in the 3D view are \(\operatorname{Re}\varphi\) compressed by a hyperbolic tangent so that valleys and ridges fit; the saddle and the paths are exact.",
 r"積分路を変形してよいのは、\(e^{\varphi}\) が整関数で、端の谷で減衰するからです。端を別の谷へ動かすことはできません。どの鞍点が寄与するかは地形の位相で決まり、どの鞍点が高いかでは決まりません。\(x\) が \(0\) を横切ると、寄与する鞍点の組が変わります。これはストークス現象の最も簡単な例です。3D 図の高さは、谷と尾根が収まるように \(\operatorname{Re}\varphi\) を双曲線正接で圧縮したものです。鞍点と道は正確です。",
 'Why is Im φ constant along a path of steepest descent?','最急降下路に沿って Im φ が一定なのはなぜですか？',
 r"\(\varphi\) is analytic, so by the Cauchy–Riemann equations \(\nabla\operatorname{Re}\varphi\) and \(\nabla\operatorname{Im}\varphi\) are perpendicular. The path of steepest descent follows \(-\nabla\operatorname{Re}\varphi\), which is therefore tangent to the level curves of \(\operatorname{Im}\varphi\).",
 r"\(\varphi\) は解析的なので、コーシー・リーマンの方程式から \(\nabla\operatorname{Re}\varphi\) と \(\nabla\operatorname{Im}\varphi\) は直交します。最急降下路は \(-\nabla\operatorname{Re}\varphi\) に沿うので、\(\operatorname{Im}\varphi\) の等高線に接しています。",
 [p('x',r'\(x\)',r'\(x\)',-6,5,0.05,2)]),
L('am-series','3. Divergent but useful: optimal truncation','3. 発散するが役に立つ：最適な打ち切り',
 r"""The function \(F(x)=\int_0^\infty\frac{e^{-t}}{x+t}\,dt=e^{x}E_1(x)\) appears in radiative transfer and in the theory of the exponential integral. Expanding \(1/(x+t)\) in powers of \(t/x\) and integrating term by term with \(\int_0^\infty t^ke^{-t}dt=k!\) gives \(F(x)\sim\sum_{k\ge0}(-1)^kk!/x^{k+1}\).

Try: Play adds terms one at a time; drag the gold point along the error line to choose \(N\).

The ratio test shows that this series diverges for every \(x\): the terms \(k!/x^{k+1}\) shrink while \(k<x\) and grow without bound after. Yet it is an excellent description of \(F\). For each fixed number of terms \(N\), the error \(F-S_N\) is smaller than the first term left out, by Stieltjes's theorem for series of this kind, and so tends to \(0\) faster than \(x^{-N}\) as \(x\to\infty\); that is what asymptotic means.

For fixed \(x\) the best one can do is stop where the terms are smallest, near \(N\approx x\). The error there is about half the smallest term, which by Stirling's formula is \(\sqrt{2\pi/x}\,e^{-x}\): exponentially small, far better than any fixed number of terms.

The left chart plots, on a logarithmic scale, the size of each term (bars) and the error \(|F-S_N|\) (line) against \(N\): the error follows the terms down, bottoms out, and climbs with them. The right chart shows \(F(x)\) and the partial sum \(S_N\) as functions of \(x\): for small \(x\) the partial sums are wild, and the region where \(S_N\) is accurate grows with \(N\) only as far as \(x\approx N\).

Beyond optimal truncation lies resurgence: the exponentially small remainder itself has an asymptotic expansion, linked to the divergence of the original series, and the methods of Dingle and Berry extract it.""",
 r"""関数 \(F(x)=\int_0^\infty\frac{e^{-t}}{x+t}\,dt=e^{x}E_1(x)\) は、放射伝達や指数積分の理論に現れます。\(1/(x+t)\) を \(t/x\) のべきに展開し、\(\int_0^\infty t^ke^{-t}dt=k!\) を使って項別に積分すると、\(F(x)\sim\sum_{k\ge0}(-1)^kk!/x^{k+1}\) が得られます。

試す：再生すると項を 1 つずつ加えます。誤差の線に沿って金色の点をドラッグして \(N\) を選んでください。

比判定法から、この級数はどんな \(x\) でも発散します。項 \(k!/x^{k+1}\) は \(k<x\) のあいだは小さくなり、その後は限りなく大きくなります。それでも、これは \(F\) のすぐれた記述です。項の数 \(N\) を固定するごとに、誤差 \(F-S_N\) は最初に省いた項より小さく（この種の級数についてのスティルチェスの定理です）、したがって \(x\to\infty\) で \(x^{-N}\) より速く \(0\) に近づきます。これが漸近的ということの意味です。

\(x\) を固定したときにできる最善のことは、項が最も小さくなるところ、\(N\approx x\) の近くで止めることです。そこでの誤差は最小の項のおよそ半分で、スターリングの公式によればそれは \(\sqrt{2\pi/x}\,e^{-x}\) です。指数関数的に小さく、項の数を固定したどんな場合よりもはるかに良いのです。

左の図は、各項の大きさ（棒）と誤差 \(|F-S_N|\)（線）を \(N\) に対して対数目盛で描いています。誤差は項に従って下がり、底を打ち、項とともに上がっていきます。右の図は \(F(x)\) と部分和 \(S_N\) を \(x\) の関数として示しています。\(x\) が小さいと部分和は暴れ、\(S_N\) が正確な領域は \(N\) とともに広がりますが、それも \(x\approx N\) までです。

最適な打ち切りの先にはリサージェンスがあります。指数関数的に小さい残りそのものが漸近展開をもち、それはもとの級数の発散と結びついていて、ディングルやベリーの方法がそれを取り出します。""",
 [('Divergent expansion','発散する展開',r"\begin{aligned}F(x)&=\int_0^\infty\frac{e^{-t}}{x+t}\,dt\\&\sim\sum_{k=0}^{\infty}\frac{(-1)^kk!}{x^{k+1}}\end{aligned}"),
  ('Bound on the error','誤差の上界',r"|F-S_N|<\frac{N!}{x^{N+1}}"),
  ('Smallest error','最小の誤差',r"\begin{aligned}&\min_N|F-S_N|\\&\quad\approx\tfrac12\sqrt{\frac{2\pi}{x}}\,e^{-x}\quad(N\approx x)\end{aligned}")],
 r"At \(x=10\), \(F(10)=0.0915633339\). The terms are \(0.1,\ -0.01,\ 0.002,\ -0.0006,\dots\); the smallest, \(9!/10^{10}=10!/10^{11}=3.6\times10^{-5}\), come at \(k=9\) and \(10\). Stopping after the term \(k=9\) leaves an error of \(1.8\times10^{-5}\), about half the next term. With \(30\) terms the error is \(6.6\), about \(70\) times the answer itself.",
 r"\(x=10\) では \(F(10)=0.0915633339\) です。項は \(0.1,\ -0.01,\ 0.002,\ -0.0006,\dots\) で、最小の項 \(9!/10^{10}=10!/10^{11}=3.6\times10^{-5}\) は \(k=9\) と \(10\) に現れます。\(k=9\) の項で止めると誤差は \(1.8\times10^{-5}\) で、次の項のおよそ半分です。\(30\) 項とると誤差は \(6.6\) で、答えそのもののおよそ \(70\) 倍にもなります。",
 r"Optimal truncation gives a definite error only up to a factor of order one; better estimates need the remainder's own expansion. Divergence does not mean the series is ambiguous: \(F\) is the unique function with this expansion that is analytic in a sector, and Borel summation recovers it from the coefficients. The vertical axis of the right chart is clipped, so wild partial sums leave the frame.",
 r"最適な打ち切りは、誤差を 1 程度の因子の範囲でしか決めません。よりよい見積もりには、残りそのものの展開が必要です。発散するからといって級数があいまいなわけではありません。\(F\) は、ある扇形で解析的でこの展開をもつただ一つの関数で、ボレル和によって係数から復元できます。右の図の縦軸は切っているので、暴れる部分和は枠の外に出ます。",
 'At x = 4, roughly how many terms of the series should be kept, and why not more?','x = 4 では級数の項をおよそいくつとるべきですか？ それ以上とらないのはなぜですか？',
 r"About four. The ratio of successive terms is \(k/x\), so the terms shrink while \(k<4\) and grow after; once they grow, each added term adds more error than it removes. The best error is about \(\tfrac12\sqrt{2\pi/4}\,e^{-4}\approx0.01\).",
 r"およそ 4 項です。続く項の比は \(k/x\) なので、\(k<4\) のあいだは項が小さくなり、その後は大きくなります。項が大きくなりはじめると、項を加えるたびに減らす誤差より加える誤差のほうが大きくなります。最良の誤差はおよそ \(\tfrac12\sqrt{2\pi/4}\,e^{-4}\approx0.01\) です。",
 [p('x',r'\(x\)',r'\(x\)',2,20,0.5,10),p('N',r'Terms \(N\)',r'項数 \(N\)',1,30,1,10)])])
