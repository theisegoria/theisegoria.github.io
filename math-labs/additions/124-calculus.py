
# Addition by hand: single-variable calculus (exec'd by build.py). All three labs are flat: graphs of one variable read best on the page.
add_expansion('calculus','Calculus: limits, derivatives and integrals','微積分：極限、微分、積分',r"""Calculus is the mathematics of change and accumulation, and all of it rests on one idea: the limit. To say that \(f(x)\) tends to \(L\) as \(x\) tends to \(a\) is to promise that \(f(x)\) can be kept within any tolerance \(\varepsilon\) of \(L\) by keeping \(x\) within some distance \(\delta\) of \(a\).

With that definition in hand, two problems that look unrelated become precise. The slope of a curve at a point is the limit of the slopes of secant lines through nearby points, the derivative \(f\prime(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}\). The area under a curve is the limit of sums of thin rectangles, the integral \(\int_a^bf(x)\,dx\).

The fundamental theorem of calculus says that these are inverse operations: the rate at which the area \(A(x)=\int_a^xf(t)\,dt\) grows is the height \(f(x)\) of the curve. The theorems that make this work need hypotheses, and each has a counterexample when the hypothesis fails: a jump defeats the intermediate value theorem, a corner defeats the derivative and the mean value theorem, and a jump in the integrand puts a corner in its accumulation.

These experiments play the \(\varepsilon\) and \(\delta\) game against continuous and badly behaved functions, slide a secant into a tangent while its slope traces a curve, and refine Riemann sums while the area function and its slope are drawn beside them. This is the foundation that sequences and series, differential equations and vector calculus build on.""",r"""微積分は変化と蓄積の数学で、そのすべてが一つの考え、極限の上に成り立っています。\(x\) が \(a\) に近づくとき \(f(x)\) が \(L\) に近づくとは、\(x\) を \(a\) からある距離 \(\delta\) 以内にとどめれば、\(f(x)\) を \(L\) から任意の許容誤差 \(\varepsilon\) 以内にとどめられる、という約束です。

この定義があれば、関係がなさそうに見える二つの問題が正確になります。点における曲線の傾きは、近くの点を通る割線の傾きの極限、つまり微分係数 \(f\prime(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}\) です。曲線の下の面積は、細い長方形の和の極限、つまり積分 \(\int_a^bf(x)\,dx\) です。

微積分学の基本定理は、この二つが互いに逆の操作であることを述べます。面積 \(A(x)=\int_a^xf(t)\,dt\) の増える速さは、曲線の高さ \(f(x)\) なのです。これを支える定理には仮定が必要で、仮定が崩れるとそれぞれに反例があります。跳びがあると中間値の定理は成り立たず、角があると微分係数も平均値の定理も成り立たず、被積分関数に跳びがあるとその蓄積関数に角ができます。

ここでの実験では、連続な関数と行儀の悪い関数を相手に \(\varepsilon\) と \(\delta\) のゲームを行い、割線を接線へと滑らせながらその傾きが描く曲線を見て、リーマン和を細かくしながら、そのそばに面積関数とその傾きを描きます。数列と級数、微分方程式、ベクトル解析は、この土台の上に築かれています。""",'analysis','Algebra, functions and their graphs, and inequalities with absolute values','代数、関数とそのグラフ、絶対値を含む不等式','MIT OpenCourseWare · 18.01SC Single Variable Calculus (David Jerison)','https://ocw.mit.edu/courses/18-01sc-single-variable-calculus-fall-2010/',[
L('calc1-limits','1. Limits and continuity: the epsilon and delta game','1. 極限と連続性：ε と δ のゲーム',
 r"""The limit of \(f(x)\) as \(x\to a\) is defined by a game. The skeptic names a tolerance \(\varepsilon>0\), drawn as a band around a candidate limit \(L\). You must answer with a distance \(\delta>0\) such that every \(x\) with \(0<|x-a|<\delta\) has \(f(x)\) inside the band. The value \(f(a)\) itself plays no part, which is why \(\frac{\sin x}{x}\) has the limit \(1\) at \(0\) although it is undefined there.

Try: Narrow the tolerance \(\varepsilon\) and see how small \(\delta\) must become, first for \(x^2\), then for the functions that fail at \(0\).

The figure finds the largest \(\delta\) exactly: it is the distance from \(a\) to the nearest point where the graph leaves the band. For \(x^2\) the answer has a formula, and it shrinks as the graph gets steeper.

Three functions show what can fail at \(0\). A jump has different one-sided limits, so no band narrower than the jump wins. \(\sin(1/x)\) oscillates through every value in \([-1,1]\) in every neighborhood of \(0\), so it has no limit at all. \(x\sin(1/x)\) oscillates just as often, but its wiggles are squeezed between \(-|x|\) and \(|x|\), so its limit is \(0\).

A function is continuous at \(a\) when its limit there equals \(f(a)\). The panel on the right shows why that matters: bisection keeps halving an interval on which \(f-c\) changes sign, and for a continuous function the intervals close in on a solution of \(f(x)=c\), which is the intermediate value theorem. For the jump, bisection homes in on \(0\), where no solution exists.""",
 r"""\(x\to a\) のときの \(f(x)\) の極限は、ゲームによって定義されます。疑う人が許容誤差 \(\varepsilon>0\) を指定し、それが候補の極限 \(L\) のまわりの帯として描かれます。あなたは距離 \(\delta>0\) で答え、\(0<|x-a|<\delta\) を満たすすべての \(x\) で \(f(x)\) が帯に入るようにしなければなりません。値 \(f(a)\) そのものは何の役も果たしません。\(\frac{\sin x}{x}\) が \(0\) で定義されていないのに、そこでの極限が \(1\) なのはそのためです。

試す：許容誤差 \(\varepsilon\) を狭めて、\(\delta\) をどこまで小さくしなければならないかを、まず \(x^2\) で、次に \(0\) でうまくいかない関数で確かめてください。

図は最大の \(\delta\) を正確に求めます。それは \(a\) から、グラフが帯を出る最も近い点までの距離です。\(x^2\) では答えが式で書け、グラフが急になるほど小さくなります。

三つの関数が、\(0\) で何がうまくいかなくなりうるかを示します。跳びでは片側極限が異なるので、跳びより狭い帯ではだれも勝てません。\(\sin(1/x)\) は \(0\) のどんな近傍でも \([-1,1]\) のすべての値をとって振動するので、極限はまったくありません。\(x\sin(1/x)\) も同じくらい頻繁に振動しますが、ゆれが \(-|x|\) と \(|x|\) にはさまれているので、極限は \(0\) です。

関数が \(a\) で連続であるとは、そこでの極限が \(f(a)\) に等しいことです。右の図はそれがなぜ大事かを示します。二分法は \(f-c\) の符号が変わる区間を半分にし続け、連続な関数ではその区間が \(f(x)=c\) の解に迫ります。これが中間値の定理です。跳びのある関数では、二分法は解の存在しない \(0\) に迫ります。""",
 [('Definition of the limit','極限の定義',r"\begin{aligned}&\lim_{x\to a}f(x)=L\iff\forall\varepsilon>0\ \exists\delta>0:\\&\quad 0<|x-a|<\delta\Rightarrow|f(x)-L|<\varepsilon\end{aligned}"),
  ('Largest distance','最大の距離',r"\begin{aligned}\delta_{\max}=\inf\{&|x-a|:x\ne a,\\&|f(x)-L|\ge\varepsilon\}\end{aligned}"),
  ('The square function','二乗の関数',r"\begin{aligned}f(x)=x^2:\ \delta_{\max}=\min\bigl(&\sqrt{a^2+\varepsilon}-|a|,\\&|a|-\sqrt{a^2-\varepsilon}\bigr)\end{aligned}")],
 r'For \(x^2\) at \(a=1\) with \(\varepsilon=0.3\), the graph leaves the band at \(x=\sqrt{1.3}=1.14018\) on the right and at \(x=\sqrt{0.7}=0.83666\) on the left, so \(\delta=0.14018\), close to \(\varepsilon/(2a)=0.15\). For \(\frac{\sin x}{x}\) at \(0\) with \(\varepsilon=0.1\), \(\delta=0.78668\), close to \(\sqrt{6\varepsilon}=0.775\). For the jump with \(L=\tfrac12\), \(\varepsilon=0.6\) gives \(\delta=0.2\), but every \(\varepsilon\le\tfrac12\) gives none. For \(x\sin(1/x)\) at \(0\) with \(\varepsilon=0.2\), \(\delta=0.20382\), a little more than the \(\delta=\varepsilon\) that squeezing guarantees. Bisection for \(x^2=2\) on \([0,2]\) gives \([1.41406,1.42188]\) after 8 steps.',
 r'\(x^2\) で \(a=1\)、\(\varepsilon=0.3\) のとき、グラフは右では \(x=\sqrt{1.3}=1.14018\)、左では \(x=\sqrt{0.7}=0.83666\) で帯を出るので、\(\delta=0.14018\) です。これは \(\varepsilon/(2a)=0.15\) に近い値です。\(\frac{\sin x}{x}\) で \(0\)、\(\varepsilon=0.1\) なら \(\delta=0.78668\) で、\(\sqrt{6\varepsilon}=0.775\) に近くなります。跳びのある関数で \(L=\tfrac12\) とすると、\(\varepsilon=0.6\) では \(\delta=0.2\) ですが、\(\varepsilon\le\tfrac12\) ではどれも \(\delta\) がありません。\(x\sin(1/x)\) で \(0\)、\(\varepsilon=0.2\) なら \(\delta=0.20382\) で、はさみうちが保証する \(\delta=\varepsilon\) より少し大きくなります。\([0,2]\) で \(x^2=2\) を二分法で解くと、8 歩後の区間は \([1.41406,1.42188]\) です。',
 r'The largest \(\delta\) is computed, not estimated by eye: the figure scans outward from \(a\) with steps that shrink like \(x^2\) where \(\sin(1/x)\) oscillates, bisects the first crossing, and uses the bounds \(|\sin(1/x)|\le1\) and \(|x\sin(1/x)|\le|x|\) where a scan could never finish. The definition only asks for some \(\delta\); any smaller one also works. Near \(0\) the oscillations of \(\sin(1/x)\) are finer than a pixel, so they are drawn as the region they fill.',
 r'最大の \(\delta\) は目で見積もるのではなく計算しています。図は \(a\) から外へ向かって調べ、\(\sin(1/x)\) が振動するところでは刻みを \(x^2\) のように小さくし、最初の交差を二分法で求めます。調べ終わらないところでは、評価 \(|\sin(1/x)|\le1\) と \(|x\sin(1/x)|\le|x|\) を使います。定義が求めるのはある \(\delta\) であり、それより小さい \(\delta\) でもかまいません。\(0\) の近くでの \(\sin(1/x)\) の振動は画素より細かいので、それが埋め尽くす領域として描いています。',
 r'Does every continuous function on \([0,1]\) with \(f(0)<0<f(1)\) have a zero in \((0,1)\)?',r'\([0,1]\) で連続で \(f(0)<0<f(1)\) を満たす関数には、必ず \((0,1)\) に零点がありますか？',
 r'Yes, by the intermediate value theorem. Bisection proves it: the nested intervals on which \(f\) changes sign shrink to a point \(c\); continuity makes \(f(c)\) the limit of both the negative and the positive endpoint values, so \(f(c)=0\).',
 r'はい、中間値の定理によります。二分法が証明になります。\(f\) の符号が変わる縮小区間は一点 \(c\) に縮み、連続性により \(f(c)\) は負の端点の値と正の端点の値の両方の極限になるので、\(f(c)=0\) です。',
 [c('fn','Function','関数',0,4,1,0,[[r'\(x^2\)',r'\(x^2\)'],[r'\(\frac{\sin x}{x}\)',r'\(\frac{\sin x}{x}\)'],['Jump at 0','0 で跳ぶ関数'],[r'\(\sin\frac1x\)',r'\(\sin\frac1x\)'],[r'\(x\sin\frac1x\)',r'\(x\sin\frac1x\)']]),p('a',r'Point \(a\)',r'点 \(a\)',-1.5,1.5,0.05,1),p('eps',r'Tolerance \(\varepsilon\)',r'許容誤差 \(\varepsilon\)',0.01,1.5,0.01,0.3),p('off',r'Candidate \(L\) minus the limit',r'候補 \(L\) と極限との差',-1,1,0.01,0),p('steps','Bisection steps','二分法の回数',0,20,1,8)]),
L('calc1-derivative','2. The derivative: secants become the tangent','2. 微分：割線が接線になる',
 r"""The slope of a straight line is rise over run. A curve has no single slope, but through two of its points \(P=(x_0,f(x_0))\) and \(Q=(x_0+h,f(x_0+h))\) there is a secant line, with slope \(D(h)=\frac{f(x_0+h)-f(x_0)}{h}\).

Try: Drag \(Q\) towards \(P\) and the secant pivots into the tangent.

The panel on the right plots \(D(h)\) against \(h\): it is undefined at \(h=0\), where it would read \(0/0\), but it runs along a curve towards a definite height, and that limit is the derivative \(f\prime(x_0)\). For a smooth function the approach is linear, \(D(h)\approx f\prime(x_0)+\tfrac12f\prime\prime(x_0)h\).

Below, the derivative is drawn as a function in its own right: it crosses zero at the turning points of \(f\), and the sign of \(f\prime\prime\) tells whether \(f\) is concave up or concave down. The violet segments are the mean value theorem at work: if \(f\) is differentiable between \(P\) and \(Q\), some point \(c\) between them has a tangent exactly parallel to the secant, \(f\prime(c)=D(h)\).

The last function, \(|x^2-1|\), has corners at \(\pm1\). There the secants from the two sides settle on different slopes, the curve on the right breaks into two pieces, and no derivative exists; an interval containing a corner can also have no point \(c\) at all.""",
 r"""直線の傾きは、上がった量を進んだ量で割ったものです。曲線にはただ一つの傾きはありませんが、その上の二点 \(P=(x_0,f(x_0))\) と \(Q=(x_0+h,f(x_0+h))\) を通る割線があり、その傾きは \(D(h)=\frac{f(x_0+h)-f(x_0)}{h}\) です。

試す：\(Q\) を \(P\) に近づけると、割線は回転して接線になります。

右の図は \(D(h)\) を \(h\) に対して描いたものです。\(h=0\) では \(0/0\) となって定義されませんが、曲線に沿ってある決まった高さに近づき、その極限が微分係数 \(f\prime(x_0)\) です。滑らかな関数では近づき方は一次で、\(D(h)\approx f\prime(x_0)+\tfrac12f\prime\prime(x_0)h\) です。

下の図では、導関数をそれ自身一つの関数として描いています。\(f\) の極値をとる点で \(0\) を横切り、\(f\prime\prime\) の符号が \(f\) が下に凸か上に凸かを教えてくれます。紫の線分は平均値の定理の働きです。\(P\) と \(Q\) の間で \(f\) が微分可能なら、その間のある点 \(c\) で接線が割線にちょうど平行になり、\(f\prime(c)=D(h)\) となります。

最後の関数 \(|x^2-1|\) は \(\pm1\) に角をもちます。そこでは両側からの割線が異なる傾きに落ち着き、右の曲線は二つに分かれ、微分係数は存在しません。角を含む区間では、点 \(c\) がまったくないこともあります。""",
 [('Derivative','微分係数',r"f'(x_0)=\lim_{h\to0}\frac{f(x_0+h)-f(x_0)}{h}"),
  ('Slope of the secant','割線の傾き',r"\begin{aligned}&\frac{f(x_0+h)-f(x_0)}{h}\\&\quad=f'(x_0)+\tfrac12f''(x_0)\,h+O(h^2)\end{aligned}"),
  ('Mean value theorem','平均値の定理',r"\begin{aligned}f(b)-f(a)&=f'(c)\,(b-a)\\&\quad\text{for some }c\in(a,b)\end{aligned}")],
 r'For \(f(x)=\tfrac13x^3-x\) at \(x_0=-1.2\), \(f\prime(x_0)=0.44\). With \(h=2\), \(Q=(0.8,-0.62933)\) and the secant slope is \(D(2)=-0.62667\); the quotient is exactly \(x_0^2-1+x_0h+\tfrac13h^2\). The mean value theorem asks for \(c^2-1=-0.62667\), and both \(c=\pm0.61101\) lie in \((-1.2,0.8)\). With \(h=0.01\), \(D=0.42803\), off by \(x_0h+\tfrac13h^2=-0.01197\). For \(|x^2-1|\) on \([0.5,1.5]\) the secant slope is \(0.5\), but \(f\prime\) takes only values in \((-2,-1)\cup(2,3)\) there: no \(c\) exists.',
 r'\(f(x)=\tfrac13x^3-x\) で \(x_0=-1.2\) のとき \(f\prime(x_0)=0.44\) です。\(h=2\) では \(Q=(0.8,-0.62933)\) で、割線の傾きは \(D(2)=-0.62667\) です。商は正確に \(x_0^2-1+x_0h+\tfrac13h^2\) となります。平均値の定理は \(c^2-1=-0.62667\) を求め、\(c=\pm0.61101\) はどちらも \((-1.2,0.8)\) にあります。\(h=0.01\) では \(D=0.42803\) で、ずれは \(x_0h+\tfrac13h^2=-0.01197\) です。\(|x^2-1|\) の \([0.5,1.5]\) では割線の傾きは \(0.5\) ですが、そこで \(f\prime\) がとる値は \((-2,-1)\cup(2,3)\) だけなので、\(c\) は存在しません。',
 r'Every slope on these pages is exact: \(f\prime\) and \(f\prime\prime\) come from differentiating the formulas, and the points \(c\) are found by bisection on \(f\prime(c)-D(h)\), never on a jump of \(f\prime\). A zero of \(f\prime\) is a turning point only if \(f\prime\) changes sign there: \(x^3\) has \(f\prime(0)=0\) and no turning point. The mean value theorem gives no way to locate \(c\), only a guarantee that it exists.',
 r'このページの傾きはすべて正確です。\(f\prime\) と \(f\prime\prime\) は式を微分して求め、点 \(c\) は \(f\prime(c)-D(h)\) の二分法で求めます。\(f\prime\) の跳びで探すことはありません。\(f\prime\) の零点が極値の点になるのは、そこで \(f\prime\) の符号が変わるときだけです。\(x^3\) は \(f\prime(0)=0\) ですが極値をとりません。平均値の定理は \(c\) の位置を求める方法を与えず、存在を保証するだけです。',
 r'Is a function that is continuous at a point always differentiable there?',r'ある点で連続な関数は、そこで必ず微分可能ですか？',
 r'No. \(|x|\) is continuous at \(0\), but \(D(h)=|h|/h\) is \(1\) for \(h>0\) and \(-1\) for \(h<0\), so it has no limit. The converse does hold: differentiability at a point implies continuity there, since \(f(x_0+h)-f(x_0)=h\,D(h)\to0\cdot f\prime(x_0)=0\).',
 r'いいえ。\(|x|\) は \(0\) で連続ですが、\(D(h)=|h|/h\) は \(h>0\) で \(1\)、\(h<0\) で \(-1\) なので極限をもちません。逆は成り立ちます。ある点で微分可能なら、\(f(x_0+h)-f(x_0)=h\,D(h)\to0\cdot f\prime(x_0)=0\) なので、そこで連続です。',
 [c('fn','Function','関数',0,3,1,0,[[r'\(\tfrac13x^3-x\)',r'\(\tfrac13x^3-x\)'],[r'\(e^{-x^2}\)',r'\(e^{-x^2}\)'],[r'\(\sin2x\)',r'\(\sin2x\)'],[r'\(|x^2-1|\)',r'\(|x^2-1|\)']]),p('x0',r'Point \(x_0\)',r'点 \(x_0\)',-2.5,2.5,0.01,-1.2),p('h',r'Step \(h\)',r'幅 \(h\)',-2,2,0.01,2)]),
L('calc1-integral','3. The integral and the fundamental theorem','3. 積分と微積分学の基本定理',
 r"""The area under a curve between \(0\) and \(X\) is defined as a limit. Cut \([0,X]\) into \(n\) strips of width \(h=X/n\), replace \(f\) on each strip by a constant (its value at the left end, the right end or the middle) or by the chord (the trapezoid rule), and add up.

Try: Raise \(n\) and watch the sums close in on the integral, then drag \(X\) and watch the area change.

As \(n\) grows the sums converge to the integral, and the panel at the bottom right shows how fast: on logarithmic scales the error falls along a straight line, of slope \(-1\) for the left and right sums and \(-2\) for the midpoint and trapezoid rules, exactly where the Euler and Maclaurin formula predicts. Area below the axis counts as negative.

Now let the upper limit move. The area so far is a function of \(X\), the accumulation function \(A(X)=\int_0^Xf(t)\,dt\), drawn at the top right. Drag \(X\) and compare: the slope of \(A\) at \(X\) is always the height of \(f\) at \(X\).

Widening the region by a sliver \(\Delta X\) adds a strip of area about \(f(X)\,\Delta X\), so \(\Delta A/\Delta X\to f(X)\). That is the fundamental theorem of calculus, and its second half follows: any antiderivative \(F\) with \(F\prime=f\) gives \(\int_a^bf=F(b)-F(a)\). The Gaussian \(e^{-t^2}\) has no antiderivative built from elementary functions, yet its accumulation function exists all the same. For the step function, \(A\) has a corner at the jump, where \(A\prime\) fails to exist.""",
 r"""\(0\) から \(X\) までの曲線の下の面積は、極限として定義されます。\([0,X]\) を幅 \(h=X/n\) の \(n\) 本の帯に切り、各帯の上で \(f\) を定数（左端、右端、または中点での値）か弦（台形則）で置き換えて足し合わせます。

試す：\(n\) を増やして和が積分に近づくのを見てから、\(X\) をドラッグして面積の変化を確かめてください。

\(n\) が大きくなると和は積分に収束します。右下の図はその速さを示します。対数目盛りでは誤差はまっすぐ下がり、傾きは左端点和と右端点和で \(-1\)、中点則と台形則で \(-2\) で、オイラー・マクローリンの公式の予測どおりです。軸より下の面積は負に数えます。

次に上端を動かしてみます。ここまでの面積は \(X\) の関数、蓄積関数 \(A(X)=\int_0^Xf(t)\,dt\) で、右上に描いてあります。\(X\) をドラッグして見比べてください。\(X\) での \(A\) の傾きは、いつも \(X\) での \(f\) の高さです。

領域をわずか \(\Delta X\) だけ広げると、面積がおよそ \(f(X)\,\Delta X\) の帯が加わるので、\(\Delta A/\Delta X\to f(X)\) となります。これが微積分学の基本定理で、その後半もここから従います。\(F\prime=f\) となる任意の原始関数 \(F\) について \(\int_a^bf=F(b)-F(a)\) です。ガウス関数 \(e^{-t^2}\) には初等関数で書ける原始関数がありませんが、その蓄積関数はちゃんと存在します。階段関数では、\(A\) は跳びのところで角をもち、そこで \(A\prime\) は存在しません。""",
 [('Integral as a limit','極限としての積分',r"\int_0^Xf(t)\,dt=\lim_{n\to\infty}\sum_{k=1}^nf(t_k^*)\,h,\quad h=\tfrac Xn"),
  ('Fundamental theorem','基本定理',r"A(x)=\int_0^xf(t)\,dt\ \Rightarrow\ A'(x)=f(x)"),
  ('Midpoint error','中点則の誤差',r"M_n-I\approx-\tfrac{h^2}{24}\bigl(f'(X)-f'(0)\bigr)")],
 r'For \(\cos t\) on \([0,3]\) the area is \(A(3)=\sin3=0.14112\). With \(n=8\) the left sum is \(0.51259\), wrong by \(0.37147\) (the prediction \(\tfrac h2(1-\cos3)\) gives \(0.37312\)), and doubling \(n\) to 16 halves the error to \(0.18615\). The midpoint sum with \(n=8\) is \(0.14195\), wrong by \(8.303\times10^{-4}\) against the predicted \(8.269\times10^{-4}\); with \(n=16\) the error is \(2.069\times10^{-4}\), a quarter. The trapezoid error for \(n=8\) is \(-1.658\times10^{-3}\), minus twice the midpoint error. The step function at \(X=3\) has \(A(3)=1.5\); the midpoint sum is exact for \(n=6\), where a grid point falls on the jump, but off by \(0.21429\) for \(n=7\).',
 r'\([0,3]\) 上の \(\cos t\) の面積は \(A(3)=\sin3=0.14112\) です。\(n=8\) の左端点和は \(0.51259\) で誤差は \(0.37147\)（予測 \(\tfrac h2(1-\cos3)\) は \(0.37312\)）、\(n\) を 16 に倍にすると誤差は半分の \(0.18615\) になります。\(n=8\) の中点和は \(0.14195\) で、誤差 \(8.303\times10^{-4}\) は予測 \(8.269\times10^{-4}\) とよく合い、\(n=16\) では誤差は 4 分の 1 の \(2.069\times10^{-4}\) です。\(n=8\) の台形則の誤差は \(-1.658\times10^{-3}\) で、中点則の誤差のほぼ \(-2\) 倍です。階段関数は \(X=3\) で \(A(3)=1.5\) です。中点和は格子点が跳びに重なる \(n=6\) では正確ですが、\(n=7\) では \(0.21429\) ずれます。',
 r'The exact areas are closed forms (\(\sin x\), \(\ln(1+x)\), and \(\tfrac{\sqrt\pi}{2}\operatorname{erf}x\) computed to full double precision), not finer Riemann sums. The predicted error lines are the leading terms only and need a smooth integrand; for the step function there is no such line. The fundamental theorem needs \(f\) continuous at \(X\): an integrable \(f\) always gives a continuous \(A\), but \(A\prime(X)=f(X)\) can fail where \(f\) jumps.',
 r'厳密な面積は、より細かいリーマン和ではなく閉じた式（\(\sin x\)、\(\ln(1+x)\)、倍精度いっぱいまで計算した \(\tfrac{\sqrt\pi}{2}\operatorname{erf}x\)）です。予測した誤差の直線は主要項だけのもので、滑らかな被積分関数が必要です。階段関数にはそのような直線はありません。基本定理には \(f\) が \(X\) で連続であることが必要です。積分可能な \(f\) からはいつも連続な \(A\) が得られますが、\(f\) が跳ぶところでは \(A\prime(X)=f(X)\) が成り立たないことがあります。',
 r'What is \(\frac{d}{dx}\int_0^{x^2}\cos t\,dt\)?',r'\(\frac{d}{dx}\int_0^{x^2}\cos t\,dt\) はいくらですか？',
 r'\(2x\cos(x^2)\). The integral is \(A(x^2)\) with \(A\prime=\cos\), so the chain rule gives \(A\prime(x^2)\cdot2x\).',
 r'\(2x\cos(x^2)\) です。積分は \(A\prime=\cos\) となる \(A\) を使って \(A(x^2)\) と書けるので、連鎖律により \(A\prime(x^2)\cdot2x\) となります。',
 [c('fn','Integrand','被積分関数',0,3,1,0,[[r'\(\cos t\)',r'\(\cos t\)'],[r'\(\frac{1}{1+t}\)',r'\(\frac{1}{1+t}\)'],[r'\(e^{-t^2}\)',r'\(e^{-t^2}\)'],['Step at 2','2 で跳ぶ階段関数']]),c('rule','Rule','規則',0,3,1,2,[['Left','左端点'],['Right','右端点'],['Midpoint','中点'],['Trapezoid','台形']]),p('X',r'Upper limit \(X\)',r'上端 \(X\)',0,4,0.01,3),p('n',r'Strips \(n\)',r'帯の数 \(n\)',1,64,1,8)])])
