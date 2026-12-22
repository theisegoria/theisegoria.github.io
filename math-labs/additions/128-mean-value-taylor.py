

# Addition by hand: the mean value theorem and Taylor's theorem (exec'd by build.py). All three labs are flat: the objects are graphs of one variable and a plane curve.
add_expansion('mean-value-taylor','The mean value theorem and Taylor\'s theorem','平均値の定理とテイラーの定理',r"""The derivative is defined at a single point, as a limit, yet almost everything it is used for is a statement about a whole interval: a function with positive derivative is increasing, a function with zero derivative is constant, a bound on the speed bounds the distance traveled. The bridge from the point to the interval is the mean value theorem.

If \(f\) is continuous on \([a,b]\) and differentiable on \((a,b)\), then somewhere in between the tangent is parallel to the chord, \(f\prime(c)=\frac{f(b)-f(a)}{b-a}\). Its proof is a change of viewpoint: subtract the chord, and the endpoints become equal, so the tilted function has a peak or a trough where its derivative vanishes, which is Rolle's theorem.

Applied to a curve \(t\mapsto(g(t),f(t))\) instead of a graph, the same idea gives Cauchy's mean value theorem, \(\frac{f(b)-f(a)}{g(b)-g(a)}=\frac{f\prime(c)}{g\prime(c)}\), and squeezing \(c\) to one end gives L'Hôpital's rule for limits of the form \(\frac00\). Applied repeatedly, it gives Taylor's theorem: a function with \(n+1\) derivatives is its Taylor polynomial \(P_n\) plus a remainder \(\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}\), the Lagrange form, with \(\xi\) somewhere between \(a\) and \(x\).

Every hypothesis matters, and each has a counterexample here: a jump or a cusp destroys the mean value point, a curve whose derivative ratio oscillates still has a limiting chord, and a perfectly smooth function can have a Taylor series that converges to the wrong function, or a series that stops converging for a reason that lives in the complex plane.

These experiments tilt a graph until its chord is level, draw Taylor polynomials inside the band the Lagrange remainder guarantees, and slide a chord along a parametric curve until it becomes a tangent. The material rests on limits and continuity, and it is the foundation of approximation theory and numerical analysis, where every error estimate is a remainder term.""",r"""微分係数は一点で極限として定義されますが、その使い道のほとんどは区間全体についての主張です。導関数が正の関数は増加し、導関数が \(0\) の関数は定数で、速さの上限は進んだ距離の上限を与えます。一点から区間への橋渡しをするのが平均値の定理です。

\(f\) が \([a,b]\) で連続、\((a,b)\) で微分可能なら、その間のどこかで接線が弦に平行になり、\(f\prime(c)=\frac{f(b)-f(a)}{b-a}\) となります。証明は見方を変えることです。弦を引き去ると両端の値が等しくなるので、傾けた関数はどこかに山か谷をもち、そこで導関数は \(0\) になります。これがロルの定理です。

グラフの代わりに曲線 \(t\mapsto(g(t),f(t))\) に同じ考えを使うとコーシーの平均値の定理 \(\frac{f(b)-f(a)}{g(b)-g(a)}=\frac{f\prime(c)}{g\prime(c)}\) が得られ、\(c\) を一方の端に追い込むと、\(\frac00\) の形の極限に対するロピタルの定理になります。繰り返し使うとテイラーの定理が得られます。\(n+1\) 回微分できる関数は、テイラー多項式 \(P_n\) と剰余 \(\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}\)（ラグランジュの形、\(\xi\) は \(a\) と \(x\) の間のどこか）の和です。

どの仮定にも意味があり、ここではそれぞれに反例があります。跳びや尖点があると平均値の点は失われ、導関数の比が振動する曲線にも極限の弦はあり、完全に滑らかな関数でも、テイラー級数が違う関数に収束したり、複素平面に原因のある理由で収束しなくなったりします。

ここでの実験では、弦が水平になるまでグラフを傾け、ラグランジュの剰余が保証する帯の中にテイラー多項式を描き、媒介変数表示の曲線に沿って弦を滑らせて接線に変えます。この内容は極限と連続性の上に成り立ち、近似理論と数値解析の土台になっています。そこでは、どの誤差評価も剰余項なのです。""",'analysis','Calculus: limits, continuity and derivatives','微積分：極限、連続性、微分','MIT OpenCourseWare · 18.100A Real Analysis (Casey Rodriguez)','https://ocw.mit.edu/courses/18-100a-real-analysis-fall-2020/',[
L('mvt-rolle','1. Rolle and the mean value theorem: tilt the chord level','1. ロルの定理と平均値の定理：弦を水平に傾ける',
 r"""Choose two points \(A=(a,f(a))\) and \(B=(b,f(b))\) on a graph. The chord between them has slope \(m=\frac{f(b)-f(a)}{b-a}\), the average rate of change. The mean value theorem says that if \(f\) is continuous on the closed interval \([a,b]\) and differentiable on the open interval \((a,b)\), some point \(c\) strictly between \(a\) and \(b\) has a tangent parallel to the chord, \(f\prime(c)=m\). The figure finds every such point.

Try: Choose the points \(A\) and \(B\) on the graph and see where the tangent is parallel to the chord.

The proof is the panel on the right. Subtract the chord: \(g(x)=f(x)-f(a)-m(x-a)\) is continuous, vanishes at both ends and has \(g\prime=f\prime-m\). A continuous function on a closed interval attains its maximum and its minimum; if both were at the ends, \(g\) would be identically \(0\), and otherwise one of them is inside, where a differentiable \(g\) has \(g\prime(c)=0\). That is Rolle's theorem, and \(g\prime(c)=0\) is exactly \(f\prime(c)=m\). Press Play to watch the graph tilt, from \(f\) to \(g\), while the parallel tangents become horizontal.

The other functions break the hypotheses one at a time. \(|x|^{2/3}\) has a cusp at \(0\); on an interval around it \(f\prime\) runs from negative to positive without passing through \(0\). The sawtooth \(x-\lfloor x\rfloor\) has slope \(1\) wherever it is differentiable, but a jump pulls the chord down. The semicircle has vertical tangents at \(\pm2\), which do no harm, because the theorem only asks for differentiability inside.""",
 r"""グラフ上に二点 \(A=(a,f(a))\) と \(B=(b,f(b))\) をとります。その間の弦の傾きは \(m=\frac{f(b)-f(a)}{b-a}\) で、平均変化率です。平均値の定理によると、\(f\) が閉区間 \([a,b]\) で連続、開区間 \((a,b)\) で微分可能なら、\(a\) と \(b\) の間のある点 \(c\) で接線が弦に平行になり、\(f\prime(c)=m\) となります。図はそのような点をすべて求めます。

試す：グラフ上の点 \(A\) と \(B\) を選び、接線が弦に平行になる場所を確かめてください。

右の図が証明です。弦を引き去ると、\(g(x)=f(x)-f(a)-m(x-a)\) は連続で両端で \(0\) になり、\(g\prime=f\prime-m\) です。閉区間上の連続関数は最大値と最小値をとります。両方が端にあれば \(g\) は恒等的に \(0\) で、そうでなければどちらかが内部にあり、微分可能な \(g\) はそこで \(g\prime(c)=0\) となります。これがロルの定理で、\(g\prime(c)=0\) はちょうど \(f\prime(c)=m\) のことです。再生を押すと、グラフが \(f\) から \(g\) へと傾き、平行な接線が水平になる様子が見られます。

他の関数は仮定を一つずつ破ります。\(|x|^{2/3}\) は \(0\) に尖点をもち、それを含む区間では \(f\prime\) は \(0\) を通らずに負から正へ移ります。のこぎり波 \(x-\lfloor x\rfloor\) は微分可能なところではいつも傾き \(1\) ですが、跳びが弦を引き下げます。半円は \(\pm2\) で接線が垂直になりますが、問題はありません。定理が求めるのは内部での微分可能性だけだからです。""",
 [('Mean value theorem','平均値の定理',r"\begin{aligned}&f\in C[a,b],\ f\text{ differentiable on }(a,b)\\&\quad\Rightarrow\ \exists c\in(a,b):\ f'(c)=\frac{f(b)-f(a)}{b-a}\end{aligned}"),
  ('Chord subtracted','弦を引いた関数',r"\begin{aligned}g(x)={}&f(x)-f(a)\\&{}-\frac{f(b)-f(a)}{b-a}(x-a)\\\ g(a)={}&g(b)=0\end{aligned}")],
 r'For \(f(x)=\tfrac14x^4-x^2+0.3x\) on \([-2,2]\), \(f(-2)=-0.6\) and \(f(2)=0.6\), so \(m=0.3\). The equation \(f\prime(c)=c^3-2c+0.3=0.3\) gives \(c(c^2-2)=0\): three points, \(c=0\) and \(c=\pm\sqrt2=\pm1.41421\). On \([-1.8,2.1]\), \(m=0.57375\) and the points are \(c=-1.34004,\ -0.13819,\ 1.47824\). For \(|x|^{2/3}\) on \([-1,1]\), \(m=0\) but \(f\prime(x)=\tfrac23x^{-1/3}\) is never \(0\). For the sawtooth on \([0.2,1]\), \(f(1)=0\) and \(m=-0.25\), while \(f\prime=1\) everywhere inside.',
 r'\(f(x)=\tfrac14x^4-x^2+0.3x\) を \([-2,2]\) で考えると、\(f(-2)=-0.6\)、\(f(2)=0.6\) なので \(m=0.3\) です。\(f\prime(c)=c^3-2c+0.3=0.3\) から \(c(c^2-2)=0\) となり、点は三つ、\(c=0\) と \(c=\pm\sqrt2=\pm1.41421\) です。\([-1.8,2.1]\) では \(m=0.57375\) で、点は \(c=-1.34004,\ -0.13819,\ 1.47824\) です。\([-1,1]\) 上の \(|x|^{2/3}\) では \(m=0\) ですが、\(f\prime(x)=\tfrac23x^{-1/3}\) は決して \(0\) になりません。\([0.2,1]\) 上ののこぎり波では \(f(1)=0\)、\(m=-0.25\) ですが、内部ではいたるところ \(f\prime=1\) です。',
 r'The points \(c\) are computed, not read off: the figure scans \(f\prime-m\) for sign changes and bisects each one, never across a cusp or a jump. The theorem guarantees that \(c\) exists, not where it is, and there may be many. The hypotheses are sufficient, not necessary: with a cusp inside, a mean value point can still exist by luck. The sawtooth is right-continuous, so a jump at \(a\) is harmless but a jump at \(b\) breaks continuity on \([a,b]\).',
 r'点 \(c\) は目で読み取るのではなく計算しています。図は \(f\prime-m\) の符号の変化を調べ、それぞれを二分法で求めます。尖点や跳びをまたぐことはありません。定理が保証するのは \(c\) の存在であって位置ではなく、点がたくさんあることもあります。仮定は十分条件であって必要条件ではありません。内部に尖点があっても、たまたま平均値の点が存在することはあります。のこぎり波は右連続なので、\(a\) での跳びは問題になりませんが、\(b\) での跳びは \([a,b]\) での連続性を壊します。',
 r"If \(f\prime(x)=0\) for every \(x\) in an interval, must \(f\) be constant there?",r'区間のすべての \(x\) で \(f\prime(x)=0\) なら、\(f\) はそこで定数でなければなりませんか？',
 r'Yes. For any two points \(x<y\) of the interval the mean value theorem gives \(f(y)-f(x)=f\prime(c)(y-x)=0\). On a set that is not an interval this fails: \(f=0\) on \((0,1)\) and \(f=1\) on \((2,3)\) has \(f\prime=0\) everywhere it is defined.',
 r'はい。区間の任意の二点 \(x<y\) について、平均値の定理から \(f(y)-f(x)=f\prime(c)(y-x)=0\) です。区間でない集合ではこれは成り立ちません。\((0,1)\) で \(f=0\)、\((2,3)\) で \(f=1\) とすると、定義されているところではいたるところ \(f\prime=0\) です。',
 [c('fn','Function','関数',0,4,1,0,[[r'\(\tfrac14x^4-x^2+0.3x\)',r'\(\tfrac14x^4-x^2+0.3x\)'],[r'\(\sin2x+\tfrac x4\)',r'\(\sin2x+\tfrac x4\)'],[r'\(|x|^{2/3}\)',r'\(|x|^{2/3}\)'],['Sawtooth','のこぎり波'],[r'\(\sqrt{4-x^2}\)',r'\(\sqrt{4-x^2}\)']]),p('a',r'Left end \(a\)',r'左端 \(a\)',-3,3,0.01,-2),p('b',r'Right end \(b\)',r'右端 \(b\)',-3,3,0.01,2)]),
L('mvt-taylor','2. Taylor polynomials and the Lagrange remainder','2. テイラー多項式とラグランジュの剰余',
 r"""The Taylor polynomial of degree \(n\) about \(a\) is the polynomial that matches \(f\) and its first \(n\) derivatives at \(a\), \(P_n(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k\). How good is it away from \(a\)? Taylor's theorem answers exactly: the remainder \(R_n(x)=f(x)-P_n(x)\) equals \(\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}\) for some \(\xi\) between \(a\) and \(x\).

Try: Raise \(n\) and watch the orange band close around the graph, then move the probe point.

This is the mean value theorem one level up, and the figure locates \(\xi\) for the probe point (violet). Replacing \(f^{(n+1)}(\xi)\) by the largest value of \(|f^{(n+1)}|\) between \(a\) and \(x\) gives a bound that can be computed without knowing \(\xi\), drawn as the orange band around \(P_n\); the true graph never leaves it. Below on the left the error is shown on a logarithmic scale, so that near \(a\) it is a straight line of slope \(n+1\) in \(\log|x-a|\).

For \(e^x\) and \(\sin x\) the factorial in the denominator wins for every \(x\), and the band closes everywhere as \(n\) grows. For \(\ln(1+x)\) and \(\frac1{1+x^2}\) it does not: outside an interval \(|x-a|<R\) the polynomials get worse as \(n\) grows. The radius \(R\) is the distance to the nearest singularity in the complex plane, shown on the right: the point \(-1\) for the logarithm, but the invisible poles \(\pm i\) for \(\frac1{1+x^2}\), a function smooth on the whole real line.

Finally \(e^{-1/x^2}\) has every derivative \(0\) at \(0\): its Taylor series there is \(0\), which converges everywhere and to the wrong function.""",
 r"""\(a\) のまわりの \(n\) 次のテイラー多項式は、\(a\) で \(f\) とその \(n\) 階までの導関数に一致する多項式 \(P_n(x)=\sum_{k=0}^n\frac{f^{(k)}(a)}{k!}(x-a)^k\) です。\(a\) から離れるとどのくらい良いのでしょうか。テイラーの定理が正確に答えます。剰余 \(R_n(x)=f(x)-P_n(x)\) は、\(a\) と \(x\) の間のある \(\xi\) で \(\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}\) に等しくなります。

試す：\(n\) を増やしてオレンジの帯がグラフのまわりで閉じていくのを見てから、調べる点を動かしてください。

これは一段上の平均値の定理で、図は調べる点に対する \(\xi\) の位置を示します（紫）。\(f^{(n+1)}(\xi)\) を \(a\) と \(x\) の間での \(|f^{(n+1)}|\) の最大値で置き換えると、\(\xi\) を知らなくても計算できる評価が得られ、\(P_n\) のまわりのオレンジの帯として描いています。本当のグラフはこの帯から出ません。左下の図は誤差を対数目盛りで示し、\(a\) の近くでは \(\log|x-a|\) について傾き \(n+1\) の直線になります。

\(e^x\) と \(\sin x\) では、どの \(x\) でも分母の階乗が勝ち、\(n\) を増やすと帯はいたるところで閉じていきます。\(\ln(1+x)\) と \(\frac1{1+x^2}\) ではそうなりません。区間 \(|x-a|<R\) の外では、\(n\) を増やすほど多項式は悪くなります。半径 \(R\) は複素平面で最も近い特異点までの距離で、右の図に示しています。対数では点 \(-1\) ですが、\(\frac1{1+x^2}\) では目に見えない極 \(\pm i\) で、この関数は実軸全体で滑らかです。

最後に \(e^{-1/x^2}\) は \(0\) でのすべての導関数が \(0\) です。そこでのテイラー級数は \(0\) で、いたるところで収束しますが、収束先は違う関数です。""",
 [("Taylor's theorem",'テイラーの定理',r"\begin{aligned}f(x)={}&\sum_{k=0}^{n}\frac{f^{(k)}(a)}{k!}(x-a)^k\\&{}+\frac{f^{(n+1)}(\xi)}{(n+1)!}(x-a)^{n+1}\end{aligned}"),
  ('Bound on the remainder','剰余の評価',r"|R_n(x)|\le\max_{t\in[a,x]}|f^{(n+1)}(t)|\,\frac{|x-a|^{n+1}}{(n+1)!}"),
  ('Radius of convergence','収束半径',r"R=\operatorname{dist}(a,\text{singularities})")],
 r'For \(e^x\) about \(0\) with \(n=5\) at \(x=2\): \(P_5(2)=1+2+2+\tfrac43+\tfrac23+\tfrac4{15}=7.26667\), against \(e^2=7.38906\), so \(R_5(2)=0.12239\). The Lagrange bound is \(e^2\cdot\frac{2^6}{720}=0.65680\), and the exact \(\xi\) solves \(e^\xi=R_5(2)\cdot\frac{720}{64}=1.37688\), so \(\xi=0.31982\). For \(\frac1{1+x^2}\) about \(0\), \(R=1\): at \(x=0.8\) the errors for \(n=5,10,20\) are \(-0.15984,\ 0.04190,\ -0.00450\), while at \(x=1.2\) they are \(-1.22376,\ 3.65414,\ -22.62547\).',
 r'\(e^x\) を \(0\) のまわりで \(n=5\)、\(x=2\) とすると、\(P_5(2)=1+2+2+\tfrac43+\tfrac23+\tfrac4{15}=7.26667\) で、\(e^2=7.38906\) なので \(R_5(2)=0.12239\) です。ラグランジュ評価は \(e^2\cdot\frac{2^6}{720}=0.65680\) で、正確な \(\xi\) は \(e^\xi=R_5(2)\cdot\frac{720}{64}=1.37688\) を解いて \(\xi=0.31982\) です。\(\frac1{1+x^2}\) の \(0\) のまわりでは \(R=1\) です。\(x=0.8\) での \(n=5,10,20\) の誤差は \(-0.15984,\ 0.04190,\ -0.00450\) ですが、\(x=1.2\) では \(-1.22376,\ 3.65414,\ -22.62547\) です。',
 r'Every derivative is exact: closed forms for \(e^x\), \(\sin x\), \(\ln(1+x)\) and \(\frac1{1+x^2}=\operatorname{Im}\frac1{x-i}\), and for \(e^{-1/x^2}\) the recursion \(f^{(k)}=P_k(1/x)e^{-1/x^2}\), \(P_{k+1}(u)=2u^3P_k(u)-u^2P_k\prime(u)\). The maximum in the bound is taken over a fine grid between \(a\) and \(x\) together with both ends. The bound is only a bound: for \(e^{-1/x^2}\) at \(a=0\) it is true but useless, and a remainder that tends to \(0\) is exactly what makes a function analytic.',
 r'導関数はすべて正確です。\(e^x\)、\(\sin x\)、\(\ln(1+x)\)、\(\frac1{1+x^2}=\operatorname{Im}\frac1{x-i}\) は閉じた式で、\(e^{-1/x^2}\) は漸化式 \(f^{(k)}=P_k(1/x)e^{-1/x^2}\)、\(P_{k+1}(u)=2u^3P_k(u)-u^2P_k\prime(u)\) で求めています。評価の最大値は、\(a\) と \(x\) の間の細かい格子と両端でとっています。評価はあくまで評価です。\(a=0\) での \(e^{-1/x^2}\) では正しいのに役に立たず、剰余が \(0\) に近づくことこそが、関数が解析的であるということなのです。',
 r'The Maclaurin series of \(\frac1{1+x^2}\) is \(1-x^2+x^4-\dots\). Why does it diverge at \(x=1.5\), where the function is perfectly smooth?',r'\(\frac1{1+x^2}\) のマクローリン級数は \(1-x^2+x^4-\dots\) です。関数が完全に滑らかな \(x=1.5\) で、なぜ発散するのですか？',
 r'Because the radius of convergence is the distance from \(0\) to the nearest complex singularity, and \(\frac1{1+z^2}\) has poles at \(z=\pm i\), at distance \(1\). Beyond \(|x|=1\) the terms \((-x^2)^k\) do not tend to \(0\).',
 r'収束半径は \(0\) から最も近い複素数の特異点までの距離で、\(\frac1{1+z^2}\) は距離 \(1\) の \(z=\pm i\) に極をもつからです。\(|x|=1\) より外では項 \((-x^2)^k\) が \(0\) に近づきません。',
 [c('fn','Function','関数',0,4,1,0,[[r'\(e^x\)',r'\(e^x\)'],[r'\(\sin x\)',r'\(\sin x\)'],[r'\(\ln(1+x)\)',r'\(\ln(1+x)\)'],[r'\(\frac1{1+x^2}\)',r'\(\frac1{1+x^2}\)'],[r'\(e^{-1/x^2}\)',r'\(e^{-1/x^2}\)']]),p('a',r'Center \(a\)',r'中心 \(a\)',-3,3,0.05,0),p('n',r'Degree \(n\)',r'次数 \(n\)',0,20,1,5),p('x',r'Probe \(x\)',r'調べる点 \(x\)',-8,8,0.01,2)]),
L('mvt-lhopital','3. Cauchy\'s mean value theorem and L\'Hôpital\'s rule','3. コーシーの平均値の定理とロピタルの定理',
 r"""Two functions \(f\) and \(g\) that both vanish at \(0\) trace a curve \(t\mapsto(g(t),f(t))\) that starts at the origin \(O\). The chord from \(O\) to the point \(Q\) at \(t=x\) has slope \(\frac{f(x)}{g(x)}\), and the tangent at \(t=c\) has slope \(\frac{f\prime(c)}{g\prime(c)}\).

Try: Now drag \(Q\) toward \(O\).

Cauchy's mean value theorem says that if \(f,g\) are continuous on \([0,x]\), differentiable on \((0,x)\) and \(g\prime\ne0\) there, then some \(c\in(0,x)\) has a tangent parallel to the chord. The proof is Rolle's theorem applied to \(h(t)=f(t)g(x)-g(t)f(x)\), which vanishes at both ends.

The point \(c\) is trapped between \(0\) and \(x\), so if \(\frac{f\prime}{g\prime}\) has a limit \(L\) at \(0\), the chord slopes \(\frac{f(x)}{g(x)}=\frac{f\prime(c)}{g\prime(c)}\) are forced to the same limit. That is L'Hôpital's rule, and the picture shows why it works: the limit of \(\frac fg\) is the slope of the curve at the origin.

On the right both ratios are plotted against \(t\); the level of the current chord slope meets the curve of \(\frac{f\prime}{g\prime}\) exactly at the Cauchy points. The last pair shows that the rule cannot be reversed: \(\frac{t^2\sin(1/t)}{\sin t}\to0\), while \(\frac{f\prime}{g\prime}\) oscillates forever.""",
 r"""\(0\) でともに \(0\) になる二つの関数 \(f\) と \(g\) は、原点 \(O\) から出発する曲線 \(t\mapsto(g(t),f(t))\) を描きます。\(O\) から \(t=x\) の点 \(Q\) への弦の傾きは \(\frac{f(x)}{g(x)}\) で、\(t=c\) での接線の傾きは \(\frac{f\prime(c)}{g\prime(c)}\) です。

試す：では \(Q\) を \(O\) に近づけてください。

コーシーの平均値の定理によると、\(f,g\) が \([0,x]\) で連続、\((0,x)\) で微分可能で、そこで \(g\prime\ne0\) なら、ある \(c\in(0,x)\) で接線が弦に平行になります。証明は、両端で \(0\) になる \(h(t)=f(t)g(x)-g(t)f(x)\) にロルの定理を使うことです。

点 \(c\) は \(0\) と \(x\) の間に閉じ込められているので、\(\frac{f\prime}{g\prime}\) が \(0\) で極限 \(L\) をもてば、弦の傾き \(\frac{f(x)}{g(x)}=\frac{f\prime(c)}{g\prime(c)}\) も同じ極限に追い込まれます。これがロピタルの定理で、図はそれがなぜ成り立つかを示しています。\(\frac fg\) の極限は、原点での曲線の傾きなのです。

右の図は両方の比を \(t\) に対して描いたもので、いまの弦の傾きの高さが \(\frac{f\prime}{g\prime}\) の曲線とちょうどコーシーの点で交わります。最後の組は、定理を逆にはできないことを示します。\(\frac{t^2\sin(1/t)}{\sin t}\to0\) ですが、\(\frac{f\prime}{g\prime}\) はいつまでも振動します。""",
 [("Cauchy's mean value theorem",'コーシーの平均値の定理',r"\begin{aligned}&\frac{f(x)-f(a)}{g(x)-g(a)}=\frac{f'(c)}{g'(c)}\\&\quad\text{ for some }c\in(a,x)\end{aligned}"),
  ("L'Hôpital's rule",'ロピタルの定理',r"\begin{aligned}&f(a)=g(a)=0,\ \lim_{t\to a}\frac{f'(t)}{g'(t)}=L\\&\quad\Rightarrow\ \lim_{x\to a}\frac{f(x)}{g(x)}=L\end{aligned}")],
 r'For \(f(t)=1-\cos t\) and \(g(t)=t^2\) with \(x=2.5\), the chord slope is \(\frac{1-\cos2.5}{6.25}=0.28818\), and \(\frac{\sin c}{2c}=0.28818\) gives the single Cauchy point \(c=1.71660\); at \(x=0.3\) the slope is \(0.49626\) and \(c=0.21205\), close to \(\frac{x}{\sqrt2}\). Both ratios tend to \(\tfrac12\). For \(\frac{t-\sin t}{t^3}\) the rule is needed three times, giving \(\frac{\cos t}{6}\to\tfrac16\). For \(\frac{t^2\sin(1/t)}{\sin t}\) at \(x=0.5\) the chord slope is \(0.47416\) and the Cauchy points include \(c=0.26235,\ 0.12367,\ 0.09688\) and infinitely many more.',
 r'\(f(t)=1-\cos t\)、\(g(t)=t^2\)、\(x=2.5\) では、弦の傾きは \(\frac{1-\cos2.5}{6.25}=0.28818\) で、\(\frac{\sin c}{2c}=0.28818\) からコーシーの点はただ一つ \(c=1.71660\) です。\(x=0.3\) では傾きは \(0.49626\)、\(c=0.21205\) で、\(\frac{x}{\sqrt2}\) に近くなります。どちらの比も \(\tfrac12\) に近づきます。\(\frac{t-\sin t}{t^3}\) では定理を三回使う必要があり、\(\frac{\cos t}{6}\to\tfrac16\) となります。\(\frac{t^2\sin(1/t)}{\sin t}\) で \(x=0.5\) とすると、弦の傾きは \(0.47416\) で、コーシーの点は \(c=0.26235,\ 0.12367,\ 0.09688\) をはじめ無限個あります。',
 r'Near \(t=0\) the differences \(1-\cos t\), \(t-\sin t\), \(\tan t-t\) and \(e^t-1-t\) lose all their digits to cancellation, so the figure evaluates them by their Taylor series there. The axes of the curve have different scales; parallel lines stay parallel under such a rescaling, but angles do not. The rule needs \(g\prime\ne0\) near the point, and it needs the form \(\frac00\) (or \(\frac\infty\infty\)): applied to \(\frac{\sin t}{t+1}\) at \(0\) it would give the wrong answer \(1\).',
 r'\(t=0\) の近くでは、差 \(1-\cos t\)、\(t-\sin t\)、\(\tan t-t\)、\(e^t-1-t\) は桁落ちで精度をすべて失うので、そこではテイラー級数で計算しています。曲線の縦軸と横軸は目盛りが異なります。このような拡大縮小で平行な直線は平行のままですが、角度は保たれません。定理には点の近くで \(g\prime\ne0\) であることと、\(\frac00\)（または \(\frac\infty\infty\)）の形であることが必要です。\(0\) での \(\frac{\sin t}{t+1}\) に使うと、誤った答え \(1\) が出てしまいます。',
 r'Find \(\lim_{x\to0}\frac{e^x-1-x}{x^2}\).',r'\(\lim_{x\to0}\frac{e^x-1-x}{x^2}\) を求めてください。',
 r'\(\tfrac12\). The rule twice: \(\frac{e^x-1}{2x}\), still \(\frac00\), then \(\frac{e^x}{2}\to\tfrac12\). Equivalently, \(e^x-1-x=\frac{x^2}{2}+O(x^3)\).',
 r'\(\tfrac12\) です。定理を二回使います。\(\frac{e^x-1}{2x}\) はまだ \(\frac00\) で、次に \(\frac{e^x}{2}\to\tfrac12\) となります。同じことですが、\(e^x-1-x=\frac{x^2}{2}+O(x^3)\) です。',
 [c('fn','Pair','組',0,4,1,0,[[r'\(\frac{1-\cos t}{t^2}\)',r'\(\frac{1-\cos t}{t^2}\)'],[r'\(\frac{t-\sin t}{t^3}\)',r'\(\frac{t-\sin t}{t^3}\)'],[r'\(\frac{\tan t-t}{t-\sin t}\)',r'\(\frac{\tan t-t}{t-\sin t}\)'],[r'\(\frac{e^t-1-t}{1-\cos t}\)',r'\(\frac{e^t-1-t}{1-\cos t}\)'],[r'\(\frac{t^2\sin(1/t)}{\sin t}\)',r'\(\frac{t^2\sin(1/t)}{\sin t}\)']]),p('x',r'Parameter \(x\)',r'パラメータ \(x\)',0.02,3,0.01,2.5)])])
