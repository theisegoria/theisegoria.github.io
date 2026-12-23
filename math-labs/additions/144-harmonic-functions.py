# Addition by hand: harmonic functions and potential theory (exec'd by build.py). Lab 2 is 3D.
add_expansion('harmonic-functions','Harmonic functions and potential theory','調和関数とポテンシャル論',r"""A function \(u\) of two or more variables is harmonic when it satisfies Laplace's equation \(\Delta u=u_{xx}+u_{yy}=0\). Harmonic functions are everywhere in physics: the electrostatic potential in a region free of charge, the steady temperature in a plate, the velocity potential of an ideal fluid, the shape of a soap film or a drumhead pulled slightly out of its plane. In the plane they are exactly the real parts of holomorphic functions, locally, so \(x^2-y^2=\mathrm{Re}\,z^2\), \(e^x\cos y=\mathrm{Re}\,e^z\) and \(\log|z|\) are all harmonic.

The whole theory rests on one property. A harmonic function equals its own average over every circle, and over every disc, that fits in its domain: \(u(a)=\frac1{2\pi}\int_0^{2\pi}u(a+re^{i\theta})\,d\theta\). Conversely a continuous function with this mean value property is harmonic. Three consequences follow at once. The maximum principle: a non-constant harmonic function has no interior maximum or minimum, so on a bounded region it takes its extreme values on the boundary. Uniqueness: two harmonic functions with the same boundary values coincide. And smoothness: harmonic functions are infinitely differentiable, even real analytic.

Existence is the Dirichlet problem: given continuous data \(g\) on the boundary, find the harmonic \(u\) inside that equals \(g\) there. On the disc the answer is explicit: \(u\) is a weighted average of \(g\), with the Poisson kernel \(P(z,\theta)=\frac{1-|z|^2}{|e^{i\theta}-z|^2}\) as the weight. In Fourier terms each mode \(\cos n\theta\) of the data is damped to \(r^n\cos n\theta\) inside.

The weights have a probabilistic meaning that works on any domain: \(P(z,\theta)\,d\theta/2\pi\) is the distribution of the point where a Brownian motion started at \(z\) first leaves the disc, called harmonic measure, so \(u(z)\) is the expected boundary value at the exit point. The same idea on a grid makes a random walk solve the discrete Laplace equation, and it underlies Monte Carlo solvers, Kakutani's theorem, and the potential theory of Markov chains.

The experiments test the mean value property and the maximum principle on harmonic and non-harmonic functions, solve the Dirichlet problem on the disc as a film stretched over a wire you bend yourself, and release thousands of random walkers whose exit points converge to the Poisson kernel.""",r"""2 変数以上の関数 \(u\) がラプラス方程式 \(\Delta u=u_{xx}+u_{yy}=0\) を満たすとき、\(u\) は調和であるといいます。調和関数は物理のいたるところに現れます。電荷のない領域の静電ポテンシャル、板の定常温度、理想流体の速度ポテンシャル、そして平面からわずかに引き出された石けん膜や太鼓の膜の形です。平面では、調和関数は局所的にはちょうど正則関数の実部なので、\(x^2-y^2=\mathrm{Re}\,z^2\)、\(e^x\cos y=\mathrm{Re}\,e^z\)、\(\log|z|\) はどれも調和です。

理論全体はひとつの性質の上に立っています。調和関数は、定義域に収まるどの円周の上でも、どの円板の上でも、その平均に等しいのです：\(u(a)=\frac1{2\pi}\int_0^{2\pi}u(a+re^{i\theta})\,d\theta\)。逆に、この平均値の性質をもつ連続関数は調和です。ここからすぐに三つのことが従います。最大値原理：定数でない調和関数は内部に最大値も最小値ももたないので、有界な領域では極値を境界でとります。一意性：境界値が同じ二つの調和関数は一致します。滑らかさ：調和関数は無限回微分可能で、実解析的でさえあります。

存在の問題がディリクレ問題です。境界上の連続なデータ \(g\) が与えられたとき、内部で調和で境界で \(g\) に等しい \(u\) を求めます。円板では答えが明示的に書けます。\(u\) は \(g\) の重みつき平均で、重みはポアソン核 \(P(z,\theta)=\frac{1-|z|^2}{|e^{i\theta}-z|^2}\) です。フーリエ級数で言えば、データの各モード \(\cos n\theta\) は内部で \(r^n\cos n\theta\) に減衰します。

この重みには、どんな領域でも通用する確率的な意味があります。\(P(z,\theta)\,d\theta/2\pi\) は、\(z\) から出発したブラウン運動が初めて円板を出る点の分布、つまり調和測度で、\(u(z)\) は出口での境界値の期待値です。同じ考え方を格子の上で使うと、ランダムウォークが離散ラプラス方程式を解きます。これはモンテカルロ法による解法、角谷の定理、マルコフ連鎖のポテンシャル論の土台です。

ここでの実験では、調和関数とそうでない関数で平均値の性質と最大値原理を確かめ、自分で曲げた針金に張った膜として円板のディリクレ問題を解き、何千ものランダムウォーカーを放して、その出口の点がポアソン核に収束する様子を見ます。""",'analysis','Partial derivatives and the Laplacian; holomorphic functions and the Cauchy-Riemann equations; Fourier series; basic probability','偏微分とラプラシアン、正則関数とコーシー・リーマン方程式、フーリエ級数、確率の基礎','S. Axler, P. Bourdon and W. Ramey · Harmonic Function Theory (Springer GTM 137, free edition)','https://www.axler.net/HFT.html',[
L('hf-mean-value','1. The mean value property and the maximum principle','1. 平均値の性質と最大値原理',
 r"""Pick a function and a circle. For a harmonic function the average of \(u\) around the circle is exactly \(u(a)\), the value at the center, for every center and every radius, as long as the closed disc stays inside the domain.

Try: Choose \(\log|z-s|\) and enlarge the circle until it encloses \(s\): the circle mean leaves the value at the center.

The middle graph shows why this is not obvious: \(u\) swings up and down around the circle, and the areas above and below the mean cancel exactly at the height \(u(a)\). The lower graph plots the circle mean \(M(\rho)\) against the radius. Differentiating under the integral and using the divergence theorem gives \(M'(\rho)=\frac1{2\pi\rho}\iint_{|z-a|<\rho}\Delta u\), so \(M\) is flat when \(\Delta u=0\). The function \(x^2+y^2\) has \(\Delta u=4\): its circle means rise like \(u(a)+\rho^2\), the mark of a subharmonic function.

The function \(\log|z-s|\) is harmonic except at \(s\). While the circle does not enclose \(s\), the mean is \(\log|a-s|=u(a)\); once it does, Jensen's formula gives \(\log\rho\), and \(M\) bends upward at \(\rho=|a-s|\).

The maximum principle comes from the same average: if \(u\) had an interior maximum at \(a\), every small circle around \(a\) would have mean at most \(u(a)\) with equality, forcing \(u\) to be constant near \(a\). The orange and blue dots mark the largest and smallest values on the circle, and the readout confirms they are also the extremes over the whole disc.""",
 r"""関数と円を一つ選んでください。調和関数なら、円周上での \(u\) の平均は、閉円板が定義域に収まっている限り、どの中心、どの半径でもちょうど中心の値 \(u(a)\) になります。

試す：\(\log|z-s|\) を選び、\(s\) を囲むまで円を大きくしてください。円周平均が中心の値から離れていきます。

中段のグラフを見ると、これが当たり前でないことが分かります。\(u\) は円周に沿って上下に揺れますが、平均より上と下の面積は高さ \(u(a)\) でぴったり打ち消し合います。下段のグラフは円周平均 \(M(\rho)\) を半径に対して描いたものです。積分記号下で微分して発散定理を使うと \(M'(\rho)=\frac1{2\pi\rho}\iint_{|z-a|<\rho}\Delta u\) が得られるので、\(\Delta u=0\) なら \(M\) は平らです。関数 \(x^2+y^2\) は \(\Delta u=4\) で、その円周平均は \(u(a)+\rho^2\) のように増えます。これが劣調和関数の特徴です。

関数 \(\log|z-s|\) は \(s\) を除いて調和です。円が \(s\) を囲まない間は平均は \(\log|a-s|=u(a)\) ですが、囲むとイェンセンの公式により \(\log\rho\) になり、\(M\) は \(\rho=|a-s|\) で上へ折れ曲がります。

最大値原理も同じ平均から出てきます。もし \(u\) が内部の点 \(a\) で最大になれば、\(a\) を囲む小さな円の平均はどれも \(u(a)\) 以下で、しかも等号が成り立つので、\(u\) は \(a\) の近くで定数でなければなりません。オレンジと青の点は円周上の最大値と最小値を示し、表示欄でそれが円板全体での極値でもあることを確かめられます。""",
 [('Mean value property','平均値の性質',r"\begin{aligned}u(a)&=\frac1{2\pi}\int_0^{2\pi}u(a+re^{i\theta})\,d\theta\\&=\frac1{\pi r^2}\iint_{|z-a|<r}u\,dA\end{aligned}"),
  ('Slope of the circle mean','円周平均の傾き',r"M'(\rho)=\frac{1}{2\pi\rho}\iint_{|z-a|<\rho}\Delta u\,dA"),
  ('Maximum principle','最大値原理',r"\max_{\overline{D}}u=\max_{\partial D}u")],
 r"Take \(u=x^2-y^2\) and the circle of center \((1,0)\) and radius \(1\). On it \(x=1+\cos\theta\), \(y=\sin\theta\), so \(u=1+2\cos\theta+\cos^2\theta-\sin^2\theta=1+2\cos\theta+\cos2\theta\), whose average is \(1=u(1,0)\). Its largest value is \(4\), at \(\theta=0\), the point \((2,0)\) on the circle; the largest value on the disc is also \(4\), and it is never attained inside.",
 r"\(u=x^2-y^2\) と、中心 \((1,0)\)、半径 \(1\) の円をとります。円周上では \(x=1+\cos\theta\)、\(y=\sin\theta\) なので \(u=1+2\cos\theta+\cos^2\theta-\sin^2\theta=1+2\cos\theta+\cos2\theta\) で、その平均は \(1=u(1,0)\) です。最大値は \(\theta=0\)、つまり円周上の点 \((2,0)\) での \(4\) です。円板全体での最大値も \(4\) で、内部でとられることはありません。",
 r"The closed disc must lie inside the region where \(u\) is harmonic: a single singular point inside the circle, like \(s\) for \(\log|z-s|\), breaks the property. A subharmonic function (\(\Delta u\ge0\)) still has its maximum on the boundary, but its minimum may be inside. The extremes in the readout are found on a polar grid of 30 by 240 points.",
 r"閉円板は \(u\) が調和な領域の中になければなりません。\(\log|z-s|\) に対する \(s\) のように、円の内側に特異点が一つでもあると性質は崩れます。劣調和関数（\(\Delta u\ge0\)）も最大値は境界でとりますが、最小値は内部に来ることがあります。表示欄の極値は 30 × 240 点の極座標の格子で求めています。",
 'Why can a harmonic function not have a strict local maximum?','調和関数が狭義の極大をもてないのはなぜですか？',
 r"At a strict local maximum \(a\), every small circle around \(a\) would carry values below \(u(a)\), so its average would be less than \(u(a)\), contradicting the mean value property.",
 r"\(a\) が狭義の極大なら、\(a\) を囲む小さな円の上の値はすべて \(u(a)\) より小さいので、その平均も \(u(a)\) より小さくなり、平均値の性質に反します。",
 [c('fn',r'Function \(u\)',r'関数 \(u\)',0,4,1,2,[[r'\(x^2-y^2\)',r'\(x^2-y^2\)'],[r'\(x^3-3xy^2\)',r'\(x^3-3xy^2\)'],[r'\(e^x\cos y\)',r'\(e^x\cos y\)'],[r'\(\log|z-s|\)',r'\(\log|z-s|\)'],[r'\(x^2+y^2\)',r'\(x^2+y^2\)']]),p('ax',r'Center \(a\): \(x\)',r'中心 \(a\)：\(x\)',-1.2,1.2,.05,.2),p('ay',r'Center \(a\): \(y\)',r'中心 \(a\)：\(y\)',-1.2,1.2,.05,-.3),p('r',r'Radius \(r\)',r'半径 \(r\)',.1,1.2,.05,.9)]),
L('hf-poisson','2. The Dirichlet problem on the disc: the Poisson kernel','2. 円板のディリクレ問題：ポアソン核',
 r"""Bend a wire into a closed curve above the unit circle, its height over the angle \(\theta\) given by data \(g(\theta)\), and stretch a soap film across it. For small slopes the film's height \(u\) satisfies Laplace's equation, so the film is the solution of the Dirichlet problem.

Try: The eight orange posts set the data: drag them up and down.

In the smooth mode \(g\) is the trigonometric polynomial of degree 4 through the eight values; in the piecewise mode it is constant on eight arcs, and the wire has steps. The solution is the Poisson integral, a weighted average of \(g\). The weight \(P(z_0,\theta)\) is drawn under the data for the gold probe \(z_0=\rho e^{i\varphi}\). At the center it is identically \(1\), so \(u(0)\) is the plain mean of \(g\). As \(z_0\) moves toward the boundary, the weight concentrates near \(\theta=\varphi\), between the Harnack values \(\frac{1-\rho}{1+\rho}\) and \(\frac{1+\rho}{1-\rho}\), and \(u(z_0)\) approaches \(g(\varphi)\).

In Fourier terms, \(P=1+2\sum_{n\ge1}\rho^n\cos n(\theta-\varphi)\), so each mode \(\cos n\theta\) of the data is damped to \(r^n\cos n\theta\) inside: high frequencies die fast, which is why the film is smooth inside even when the wire has jumps. The readout compares \(u(z_0)\) from the closed form with a direct numerical Poisson integral, and shows that \(u\) never leaves the range of the data.""",
 r"""単位円の上に、角度 \(\theta\) での高さがデータ \(g(\theta)\) で与えられるように針金を曲げて閉じた曲線を作り、そこに石けん膜を張ります。傾きが小さければ膜の高さ \(u\) はラプラス方程式を満たすので、膜はディリクレ問題の解です。

試す：8 本のオレンジの支柱がデータを決めます。上下にドラッグしてください。

滑らかなモードでは \(g\) は 8 個の値を通る 4 次の三角多項式で、区分的なモードでは 8 本の弧の上でそれぞれ一定で、針金に段差ができます。解はポアソン積分、つまり \(g\) の重みつき平均です。金色の調べる点 \(z_0=\rho e^{i\varphi}\) に対する重み \(P(z_0,\theta)\) がデータの下に描かれています。中心では重みは恒等的に \(1\) なので、\(u(0)\) は \(g\) のただの平均です。\(z_0\) が境界に近づくと、重みは \(\theta=\varphi\) の近くに集中し、ハルナックの値 \(\frac{1-\rho}{1+\rho}\) と \(\frac{1+\rho}{1-\rho}\) の間に収まり、\(u(z_0)\) は \(g(\varphi)\) に近づきます。

フーリエ級数で書くと \(P=1+2\sum_{n\ge1}\rho^n\cos n(\theta-\varphi)\) なので、データの各モード \(\cos n\theta\) は内部で \(r^n\cos n\theta\) に減衰します。高い周波数ほど速く消えるので、針金に段差があっても膜は内部で滑らかです。表示欄では、閉じた式による \(u(z_0)\) と数値的なポアソン積分を比べ、\(u\) がデータの範囲から出ないことも確かめられます。""",
 [('Poisson integral','ポアソン積分',r"\begin{aligned}&u(\rho e^{i\varphi})\\&\ =\frac1{2\pi}\int_0^{2\pi}\frac{1-\rho^2}{1-2\rho\cos(\theta-\varphi)+\rho^2}\,g(\theta)\,d\theta\end{aligned}"),
  ('Mode by mode','モードごとの解',r"\begin{aligned}&g=\sum_n\bigl(a_n\cos n\theta+b_n\sin n\theta\bigr)\\&\Longrightarrow\ u=\sum_n r^n\bigl(a_n\cos n\theta+b_n\sin n\theta\bigr)\end{aligned}")],
 r"For \(g(\theta)=\cos^2\theta=\frac12+\frac12\cos2\theta\) the solution is \(u=\frac12+\frac12r^2\cos2\theta=\frac12+\frac12(x^2-y^2)\). At the center \(u=\frac12\), the mean of \(g\); at \(z_0=0.5\) it is \(\frac12+\frac18=0.625\). Harnack's inequality for this non-negative \(u\) at \(\rho=0.5\) allows any value between \(\frac13\cdot\frac12\) and \(3\cdot\frac12\), and \(0.625\) lies inside.",
 r"\(g(\theta)=\cos^2\theta=\frac12+\frac12\cos2\theta\) なら、解は \(u=\frac12+\frac12r^2\cos2\theta=\frac12+\frac12(x^2-y^2)\) です。中心では \(u=\frac12\) で \(g\) の平均に等しく、\(z_0=0.5\) では \(\frac12+\frac18=0.625\) です。この非負の \(u\) に対するハルナックの不等式は \(\rho=0.5\) で \(\frac13\cdot\frac12\) から \(3\cdot\frac12\) までの値を許し、\(0.625\) はその間にあります。",
 r"The Poisson integral solves the problem for any continuous data, and for piecewise continuous data it is the bounded harmonic function with those boundary values away from the jumps. A real soap film is a minimal surface, which agrees with the harmonic graph only when the slopes are small; the heights are drawn scaled. The probe snaps to multiples of 0.05 in radius and \(5^\circ\) in angle.",
 r"ポアソン積分は任意の連続なデータに対して問題を解き、区分的に連続なデータに対しては、跳びの点を除いてその境界値をとる有界な調和関数を与えます。実際の石けん膜は極小曲面で、調和関数のグラフと一致するのは傾きが小さいときだけです。高さは縮めて描いています。調べる点は半径 0.05 刻み、角度 \(5^\circ\) 刻みに合わせます。",
 'Why is the solution at the center equal to the average of the boundary data?','中心での解が境界値の平均に等しいのはなぜですか？',
 r"At \(z=0\) the Poisson kernel is identically \(1\), so the Poisson integral is \(\frac1{2\pi}\int g\,d\theta\). Equivalently, this is the mean value property of \(u\) on the circle \(|z|=1\).",
 r"\(z=0\) ではポアソン核が恒等的に \(1\) なので、ポアソン積分は \(\frac1{2\pi}\int g\,d\theta\) になります。言いかえれば、円 \(|z|=1\) での \(u\) の平均値の性質です。",
 [c('mode','Boundary data','境界値',0,1,1,0,[['Smooth','滑らか'],['Piecewise constant','区分的に定数']]),c('data','Data','データ',0,5,1,0,[['Your own','自分で決める'],[r'\(\cos\theta\)',r'\(\cos\theta\)'],[r'\(\cos^2\theta\)',r'\(\cos^2\theta\)'],[r'\(\sin\theta\cos\theta\)',r'\(\sin\theta\cos\theta\)'],[r'\(\cos3\theta\)',r'\(\cos3\theta\)'],['One hot arc','熱い弧 1 本']]),p('rho',r'Probe radius \(\rho\)',r'調べる点の半径 \(\rho\)',0,.95,.05,.55),p('phi',r'Probe angle \(\varphi\) (degrees)',r'調べる点の角度 \(\varphi\)（度）',0,355,5,60)]),
L('hf-random-walk','3. Random walks solve Laplace\'s equation','3. ランダムウォークがラプラス方程式を解く',
 r"""Heat the orange arc of the circle to \(g=1\) and keep the rest at \(g=0\). The steady temperature \(u\) inside is harmonic, and it has a second description: release a random walker at \(z_0\), let it wander until it hits the circle, and record \(g\) where it lands. The expected value is \(u(z_0)\).

Try: Press Play to release the walkers one batch at a time; drag the gold start point to move the source.

The reason is the mean value property. On a lattice of step \(h\) the probability \(u_h(x)\) that a walker from \(x\) lands on the hot arc is the average of the same probability from the four neighbors, since the first step goes to each with probability \(\frac14\); that is the discrete Laplace equation, and \(u_h\) tends to \(u\) as \(h\to0\).

Brownian motion is the limit of these walks, and the walk on circles samples it exactly and fast: from any point, Brownian motion first meets the largest circle around it at a uniformly distributed point, so the walk jumps straight there, and stops within \(\varepsilon\) of the boundary after about \(\log(1/\varepsilon)\) jumps instead of \(1/h^2\) steps.

The upper graph shows the running fraction of hot landings closing in on the exact harmonic measure \(\omega(z_0,\text{arc})\), inside a band of two standard errors that narrows like \(1/\sqrt n\). The lower graph shows where the walkers leave: the histogram of exit angles fills in the Poisson kernel density \(P(z_0,\theta)/2\pi\), the same weights as in the previous experiment.""",
 r"""円周のオレンジの弧を \(g=1\) に熱し、残りを \(g=0\) に保ちます。内部の定常温度 \(u\) は調和で、もう一つの見方があります。\(z_0\) からランダムウォーカーを放し、円周に当たるまでさまよわせ、着いた場所の \(g\) を記録します。その期待値が \(u(z_0)\) です。

試す：再生ボタンでウォーカーを少しずつ放せます。金色の出発点をドラッグすると出発点が動きます。

理由は平均値の性質です。刻み \(h\) の格子の上では、\(x\) から出発したウォーカーが熱い弧に着く確率 \(u_h(x)\) は、最初の一歩がそれぞれ確率 \(\frac14\) で 4 つの隣接点へ進むので、隣接点からの同じ確率の平均に等しくなります。これが離散ラプラス方程式で、\(h\to0\) で \(u_h\) は \(u\) に近づきます。

ブラウン運動はこれらのウォークの極限で、円上のウォークはそれを正確かつ速く再現します。ブラウン運動は、どの点からでも、その点を中心とする最大の円に一様分布の点で初めて出会うので、ウォークはそこへ直接跳びます。そして \(1/h^2\) 回のステップではなく、およそ \(\log(1/\varepsilon)\) 回のジャンプで境界から \(\varepsilon\) 以内に達して止まります。

上のグラフは、熱い弧に着いた割合の推移が厳密な調和測度 \(\omega(z_0,\text{弧})\) に近づく様子を、\(1/\sqrt n\) のように狭まる標準誤差 2 個分の帯とともに示します。下のグラフはウォーカーが出ていく場所です。出口の角度のヒストグラムが、前の実験と同じ重みであるポアソン核の密度 \(P(z_0,\theta)/2\pi\) を埋めていきます。""",
 [('Expected value at the exit','出口での期待値',r"u(z_0)=\mathbb E_{z_0}\big[g(B_\tau)\big]=\int g\,d\omega(z_0,\cdot)"),
  ('Harmonic measure','調和測度',r"\frac{d\omega(z_0,\theta)}{d\theta}=\frac{P(z_0,\theta)}{2\pi}"),
  ('Average of the neighbors','隣接点の平均',r"u_h(x)=\tfrac14\!\!\sum_{y\sim x}\!u_h(y)"),
  ('Estimate from n walkers','n 人のウォーカーによる推定',r"\hat u_n=\frac1n\sum_{k=1}^n g(X^{(k)}_\tau)")],
 r"Let the hot arc be the upper half of the circle. By symmetry \(u(0)=\frac12\). At \(z_0=0.5i\) the ends \(\pm1\) of the arc are seen at an angle \(\pi+2\arctan0.5\) through the upper side, so \(u=\frac12+\frac2\pi\arctan0.5\approx0.795\). With 2000 walkers the standard error is \(\sqrt{0.795\cdot0.205/2000}\approx0.009\), so the estimate typically lands within \(0.018\) of the exact value.",
 r"熱い弧を円周の上半分とします。対称性から \(u(0)=\frac12\) です。\(z_0=0.5i\) からは弧の両端 \(\pm1\) が上側に \(\pi+2\arctan0.5\) の角で見えるので、\(u=\frac12+\frac2\pi\arctan0.5\approx0.795\) です。ウォーカー 2000 人なら標準誤差は \(\sqrt{0.795\cdot0.205/2000}\approx0.009\) なので、推定値はたいてい厳密な値から \(0.018\) 以内に入ります。",
 r"The lattice walk estimates the discrete solution \(u_h\), which differs from \(u\) by an amount of order \(h\) (here \(h=0.05\)), so with many walkers its estimate settles slightly off the exact value. The walk on circles is stopped within \(\varepsilon=10^{-3}\) of the circle and its exit point is the nearest boundary point. Both use a fixed pseudo-random seed, so the pictures are reproducible.",
 r"格子のウォークが推定するのは離散解 \(u_h\) で、これは \(u\) と \(h\) 程度（ここでは \(h=0.05\)）異なるので、ウォーカーを増やすと推定値は厳密な値から少しずれたところに落ち着きます。円上のウォークは円周から \(\varepsilon=10^{-3}\) 以内で止め、出口の点を最も近い境界の点とします。どちらも決まった擬似乱数の種を使うので、図は再現できます。",
 'Why does the error of the Monte Carlo estimate shrink only like one over the square root of n?','モンテカルロ推定の誤差が n の平方根に反比例してしか小さくならないのはなぜですか？',
 r"Each walker gives an independent 0 or 1 with mean \(u\) and variance \(u(1-u)\). The average of \(n\) of them has variance \(u(1-u)/n\), so its standard deviation is \(\sqrt{u(1-u)/n}\).",
 r"各ウォーカーは平均 \(u\)、分散 \(u(1-u)\) の独立な 0 か 1 を与えます。\(n\) 個の平均の分散は \(u(1-u)/n\) なので、標準偏差は \(\sqrt{u(1-u)/n}\) です。",
 [c('mode','Walk','ウォーク',0,1,1,0,[['Lattice','格子'],['Walk on circles','円上のウォーク']]),p('w','Hot arc (degrees)','熱い弧（度）',30,330,10,120),p('x0',r'Start \(x_0\)',r'出発点 \(x_0\)',-.9,.9,.01,.35),p('y0',r'Start \(y_0\)',r'出発点 \(y_0\)',-.9,.9,.01,-.3),p('N','Walkers','ウォーカー数',100,5000,100,2000),p('seed','Random seed','乱数の種',1,20,1,1)])])
