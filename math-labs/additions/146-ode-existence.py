# Addition by hand: existence and uniqueness for ordinary differential equations (exec'd by build.py). All three labs are 2D: the subject is curves in the (t, y) plane.
add_expansion('ode-existence','Existence and uniqueness for differential equations','微分方程式の解の存在と一意性',r"""An initial value problem \(y'=f(t,y)\), \(y(t_0)=y_0\) asks for a curve that starts at a given point and is tangent at every moment to a given direction field. Before any formula is sought, three questions come first: is there a solution at all, is there only one, and for how long does it last? The answers are theorems, and their proofs are some of the cleanest uses of the metric-space ideas of analysis.

The key step is to rewrite the problem as a fixed-point equation: a continuous \(y\) solves it exactly when \(y(t)=y_0+\int_{t_0}^t f(s,y(s))\,ds\), so the solutions are the fixed points of the Picard map \(P\) on a space of continuous functions with the sup norm, a complete metric space. If \(f\) is continuous and Lipschitz in \(y\), \(|f(t,y)-f(t,z)|\le L|y-z|\), then \(P\) is a contraction on a short enough interval, and Banach's fixed-point theorem gives exactly one solution, constructed by the successive approximations \(\varphi_{k+1}=P\varphi_k\) (the Picard–Lindelöf theorem); a weighted norm or the estimate \((LT)^k/k!\) for the iterates removes the restriction to short intervals.

Continuity alone still gives existence (Peano's theorem, through compactness rather than contraction), but not uniqueness: \(y'=\sqrt{|y|}\) has a solution that sits at \(0\) and leaves at any moment it likes. Osgood's test makes the borderline exact: the solution through a zero of \(f\) is unique when the time \(\int_0dy/f(y)\) needed to leave it is infinite. Even a smooth \(f\) guarantees a solution only for a while: \(y'=y^2\) blows up in finite time, every solution has a maximal interval of existence, and at a finite end of that interval it leaves every compact set.

Grönwall's inequality, finally, bounds how fast two solutions can separate, by the factor \(e^{L|t-t_0|}\), which gives continuous dependence on the initial data and underlies the error analysis of numerical methods. The experiments run Picard iteration and watch the contraction, follow the family of solutions through a point where uniqueness fails, and push solutions to blow-up while Grönwall's bound keeps their gap in check.""",r"""初期値問題 \(y'=f(t,y)\)、\(y(t_0)=y_0\) は、与えられた点から出発し、各時刻で与えられた方向場に接する曲線を求める問題です。式を探す前に、まず三つのことを問います。解はそもそも存在するのか、ただ一つなのか、そしてどれだけの間続くのか、です。答えは定理として得られ、その証明は解析学の距離空間の考え方の最もきれいな応用の一つです。

鍵となるのは、問題を不動点の方程式に書き直すことです。連続な \(y\) が解であるのは \(y(t)=y_0+\int_{t_0}^t f(s,y(s))\,ds\) を満たすときに限るので、解は、上限ノルムをもつ連続関数の空間（完備な距離空間）の上のピカール写像 \(P\) の不動点にほかなりません。\(f\) が連続で \(y\) についてリプシッツ連続、つまり \(|f(t,y)-f(t,z)|\le L|y-z|\) ならば、十分短い区間で \(P\) は縮小写像になり、バナッハの不動点定理から解がちょうど一つ得られます。その解は逐次近似 \(\varphi_{k+1}=P\varphi_k\) で構成されます（ピカール・リンデレフの定理）。重みつきノルムや、反復についての評価 \((LT)^k/k!\) を使えば、短い区間という制限は外せます。

連続性だけでも解は存在します（ペアノの定理。縮小ではなくコンパクト性を使います）が、一意性は保証されません。\(y'=\sqrt{|y|}\) には、\(0\) にとどまり、好きな時刻にそこを離れる解があります。オズグッドの判定法はこの境目を正確に述べます。\(f\) の零点を通る解が一意になるのは、そこを離れるのに必要な時間 \(\int_0dy/f(y)\) が無限大のときです。\(f\) が滑らかでも、解が保証されるのはしばらくの間だけです。\(y'=y^2\) の解は有限時間で爆発します。どの解にも最大存在区間があり、その区間の有限な端では、解はどんなコンパクト集合からも出ていきます。

最後に、グロンウォールの不等式は、二つの解が離れていく速さを \(e^{L|t-t_0|}\) 倍で抑えます。これが初期値への連続的な依存性を与え、数値解法の誤差解析の土台にもなります。ここでの実験では、ピカール反復を実行して縮小のようすを見たり、一意性が崩れる点を通る解の族をたどったり、解を爆発まで追いながらグロンウォールの上界でずれを抑えたりできます。""",'analysis',"Ordinary differential equations (separation of variables, linear equations); metric spaces, completeness and Banach's fixed-point theorem",'常微分方程式（変数分離、線形方程式）、距離空間、完備性とバナッハの不動点定理','G. Teschl · Ordinary Differential Equations and Dynamical Systems (University of Vienna)','https://www.mat.univie.ac.at/~gerald/ftp/book-ode/',[
L('oe-picard','1. Picard iteration: the solution as a fixed point','1. ピカール反復：不動点としての解',
 r"""Integrating the equation turns the initial value problem into the integral equation \(y=Py\) with \((P\varphi)(t)=y_0+\int_0^tf(s,\varphi(s))\,ds\), and Picard's method simply iterates \(P\): start from the constant \(\varphi_0=y_0\) and set \(\varphi_{k+1}=P\varphi_k\).

Try: Press Iterate to watch the iterates arrive one by one; drag the gold point to move \(y_0\) and the orange one to change \(T\).

If \(f\) is Lipschitz in \(y\) with constant \(L\), then \(|P\varphi-P\psi|(t)\le L\int_0^t|\varphi-\psi|\), so in the sup norm on \(C[0,T]\) the map shrinks distances by at least the factor \(LT\). When \(LT<1\) this is a contraction, and Banach's fixed-point theorem gives a unique fixed point together with the convergence of the iterates.

The restriction \(LT<1\) is not essential: applying the estimate \(k\) times gives \(\|\varphi_{k+1}-\varphi_k\|_\infty\le d_0(LT)^k/k!\), and the factorial eventually beats any power, so the iterates converge uniformly on any interval where \(f\) stays Lipschitz. Equivalently, in the weighted norm \(\|u\|_\lambda=\sup_t e^{-\lambda t}|u(t)|\), which is equivalent to the sup norm, \(P\) is a contraction with constant \(L/\lambda\), so \(\lambda=2L\) gives the constant \(\tfrac12\) on every interval.

The experiment shows three equations. For \(y'=y\) the iterates are the Taylor polynomials of \(y_0e^t\); for \(y'=-2ty\) they are those of \(y_0e^{-t^2}\), which swing far off before they settle when \(T\) is large; and for the nonlinear \(y'=\sin y+\cos t\) the limit of the iteration is the only description of the solution there is. The orange band is the gap \(|\varphi_k-y|\), and its tallest point is the sup-norm distance.""",
 r"""方程式を積分すると、初期値問題は \((P\varphi)(t)=y_0+\int_0^tf(s,\varphi(s))\,ds\) とした積分方程式 \(y=Py\) になります。ピカールの方法は \(P\) をくり返すだけです。定数 \(\varphi_0=y_0\) から始め、\(\varphi_{k+1}=P\varphi_k\) とおきます。

試す：「反復する」を押すと反復が一つずつ現れます。金色の点で \(y_0\) を、オレンジの点で \(T\) を変えられます。

\(f\) が \(y\) について定数 \(L\) でリプシッツ連続なら \(|P\varphi-P\psi|(t)\le L\int_0^t|\varphi-\psi|\) なので、\(C[0,T]\) の上限ノルムでは写像は距離を少なくとも \(LT\) 倍に縮めます。\(LT<1\) のときこれは縮小写像で、バナッハの不動点定理から不動点がただ一つ存在し、反復はそこへ収束します。

\(LT<1\) という制限は本質的ではありません。評価を \(k\) 回使うと \(\|\varphi_{k+1}-\varphi_k\|_\infty\le d_0(LT)^k/k!\) となり、階乗はいずれどんな累乗にも勝つので、\(f\) がリプシッツ連続であるどの区間でも反復は一様に収束します。同じことですが、上限ノルムと同値な重みつきノルム \(\|u\|_\lambda=\sup_t e^{-\lambda t}|u(t)|\) では \(P\) は定数 \(L/\lambda\) の縮小写像なので、\(\lambda=2L\) とすればどの区間でも定数は \(\tfrac12\) になります。

この実験では三つの方程式を扱います。\(y'=y\) では反復は \(y_0e^t\) のテイラー多項式になり、\(y'=-2ty\) では \(y_0e^{-t^2}\) のテイラー多項式になります。後者は \(T\) が大きいと、落ち着く前に大きく振れます。非線形の \(y'=\sin y+\cos t\) では、反復の極限が解を表す唯一の方法です。オレンジの帯はすき間 \(|\varphi_k-y|\) で、その一番高いところが上限ノルムでの距離です。""",
 [('Picard iteration','ピカール反復',r"\begin{aligned}&\varphi_0\equiv y_0\\&\varphi_{k+1}(t)=y_0+\int_0^t f\bigl(s,\varphi_k(s)\bigr)\,ds\end{aligned}"),
  ('Distance between iterates','反復の間の距離',r"\begin{aligned}&\|\varphi_{k+1}-\varphi_k\|_\infty\\&\quad\le\|\varphi_1-\varphi_0\|_\infty\frac{(LT)^k}{k!}\end{aligned}"),
  ('Weighted norm','重みつきノルム',r"\|P\varphi-P\psi\|_\lambda\le\frac{L}{\lambda}\|\varphi-\psi\|_\lambda")],
 r"For \(y'=y\), \(y(0)=1\): \(\varphi_1=1+t\), \(\varphi_2=1+t+t^2/2\), and in general \(\varphi_k=\sum_{j\le k}t^j/j!\). On \([0,1]\) we have \(L=1\), \(d_0=1\), so \(\|\varphi_4-\varphi_3\|_\infty\le1/3!\approx0.167\); the true step is \(1/4!\approx0.042\), and \(\|\varphi_4-e^t\|_\infty=e-2.7083\approx0.0099\).",
 r"\(y'=y\)、\(y(0)=1\) では \(\varphi_1=1+t\)、\(\varphi_2=1+t+t^2/2\)、一般に \(\varphi_k=\sum_{j\le k}t^j/j!\) です。\([0,1]\) では \(L=1\)、\(d_0=1\) なので \(\|\varphi_4-\varphi_3\|_\infty\le1/3!\approx0.167\) です。実際のステップは \(1/4!\approx0.042\) で、\(\|\varphi_4-e^t\|_\infty=e-2.7083\approx0.0099\) です。",
 r"The contraction argument needs a complete space: the iterates are Cauchy in \(C[0,T]\), and completeness of that space under the sup norm (a uniform limit of continuous functions is continuous) is what produces the limit. A Lipschitz constant that holds only on a bounded set of \(y\) gives the theorem only on the time interval \(\min(a,b/M)\) of a rectangle, as long as the iterates cannot leave it. The integrals in the figure are computed on a fine grid with a third-order quadrature rule, so the plotted steps are those of the discretized map; the grid error is far below what the figure can show.",
 r"縮小写像の議論には完備な空間が必要です。反復は \(C[0,T]\) のコーシー列であり、上限ノルムについてのこの空間の完備性（連続関数の一様収束極限は連続）が極限を生みます。リプシッツ定数が \(y\) の有界な範囲でしか成り立たないときは、定理が保証するのは反復が長方形から出られない時間区間 \(\min(a,b/M)\) だけです。図の積分は細かい格子の上で 3 次の求積法により計算しているので、描かれたステップは離散化した写像のものですが、格子による誤差は図に現れるよりはるかに小さいです。",
 r"Why do the iterates converge even when \(LT>1\), where the sup-norm estimate is not a contraction?",r"上限ノルムでの評価が縮小にならない \(LT>1\) でも、反復が収束するのはなぜですか？",
 r"Because the estimate improves with each application: by induction \(|\varphi_{k+1}-\varphi_k|(t)\le d_0(Lt)^k/k!\), so the \(k\)-th power of \(P\) is a contraction with constant \((LT)^k/k!\to0\), and \(\sum_k d_0(LT)^k/k!=d_0e^{LT}<\infty\) makes the iterates a Cauchy sequence.",
 r"評価が適用するたびに良くなるからです。帰納法により \(|\varphi_{k+1}-\varphi_k|(t)\le d_0(Lt)^k/k!\) なので、\(P\) の \(k\) 乗は定数 \((LT)^k/k!\to0\) の縮小写像です。さらに \(\sum_k d_0(LT)^k/k!=d_0e^{LT}<\infty\) なので、反復はコーシー列になります。",
 [c('mode','Equation','方程式',0,2,1,0,[[r"\(y'=y\)",r"\(y'=y\)"],[r"\(y'=-2ty\)",r"\(y'=-2ty\)"],[r"\(y'=\sin y+\cos t\)",r"\(y'=\sin y+\cos t\)"]]),p('y0',r'Initial value \(y_0\)',r'初期値 \(y_0\)',-1.5,1.5,.05,1),p('T',r'Interval length \(T\)',r'区間の長さ \(T\)',.25,3,.05,2),p('n',r'Number of iterations \(n\)',r'反復回数 \(n\)',0,12,1,4)]),
L('oe-nonunique','2. When uniqueness fails: a solution that can wait','2. 一意性が崩れるとき：待つことのできる解',
 r"""The equation \(y'=|y|^\alpha\) with \(0<\alpha<1\) has a continuous right side, so Peano's theorem gives a solution through every point, but the right side is not Lipschitz at \(y=0\): the difference quotient \(|y|^\alpha/|y|=|y|^{\alpha-1}\) is unbounded. Uniqueness fails in the most visible way.

Try: Drag the gold point to move \((t_0,y_0)\) and the orange point to choose when the highlighted solution leaves or reaches the axis.

With \(k=1-\alpha\), the function that is \(0\) up to time \(c\) and \((k(t-c))^{1/k}\) afterwards solves the equation for every \(c\), because its derivative is \(0\) where the two pieces meet; for \(\alpha=\tfrac12\) these are the curves \((t-c)^2/4\). A solution can therefore arrive at the axis from below, rest there for any length of time, and leave upward at any moment.

Through a point on the axis there are infinitely many solutions, and through a point above it the future is determined while the past is not. All of them together sweep out a region, the Peano funnel; Kneser's theorem says that its cross-section at each time is an interval.

Why is the exponent \(1\) the dividing line? A solution needs time \(dy/f(y)\) to climb through \(dy\), so leaving \(0\) and reaching \(y^*\) takes \(\int_0^{y^*}dy/y^\alpha\), finite exactly when \(\alpha<1\). Osgood's test turns this into a theorem: the solution through a zero of \(f\) is unique when \(\int_0dy/f(y)\) diverges, which covers every Lipschitz \(f\) and some that are not, such as \(y|\ln y|\).

Push \(\alpha\) to \(1\) and the family collapses to a single curve; beyond \(1\) the solutions are unique again but blow up in finite time, through the same integral finite at the other end.""",
 r"""\(0<\alpha<1\) の方程式 \(y'=|y|^\alpha\) は右辺が連続なので、ペアノの定理によりどの点を通る解も存在しますが、右辺は \(y=0\) でリプシッツ連続ではありません。差分商 \(|y|^\alpha/|y|=|y|^{\alpha-1}\) が有界でないからです。一意性は最も目に見える形で崩れます。

試す：金色の点で \((t_0,y_0)\) を動かし、オレンジの点で強調した解が軸を離れる時刻、または軸に着く時刻を選んでください。

\(k=1-\alpha\) とおくと、時刻 \(c\) までは \(0\)、それ以後は \((k(t-c))^{1/k}\) となる関数は、どの \(c\) についても方程式を満たします。二つの部分がつながる点で導関数が \(0\) だからです。\(\alpha=\tfrac12\) ではこれは曲線 \((t-c)^2/4\) です。したがって解は下から軸に着き、好きなだけそこにとどまり、好きな時刻に上へ離れることができます。

軸上の点を通る解は無数にあり、軸より上の点を通る解では、未来は決まっても過去は決まりません。これらすべての解が通る領域をペアノのじょうごといいます。クネーザーの定理によれば、各時刻でのその断面は区間です。

指数 \(1\) が境目になるのはなぜでしょうか。解が \(dy\) だけ上がるには時間 \(dy/f(y)\) がかかるので、\(0\) を離れて \(y^*\) に達するには \(\int_0^{y^*}dy/y^\alpha\) だけかかり、これが有限になるのはちょうど \(\alpha<1\) のときです。オズグッドの判定法はこれを定理にします。\(f\) の零点を通る解は \(\int_0dy/f(y)\) が発散するとき一意です。これはリプシッツ連続なすべての \(f\) と、\(y|\ln y|\) のようにそうでない一部の \(f\) を含みます。

\(\alpha\) を \(1\) まで上げると解の族は一本の曲線につぶれます。\(1\) を超えると解は再び一意になりますが、同じ積分がもう一方の端で有限になり、有限時間で爆発します。""",
 [('Equation','方程式',r"y'=|y|^\alpha"),
  ('A solution that waits','待つ解',r"y_c(t)=\begin{cases}0,&t\le c\\ \bigl((1-\alpha)(t-c)\bigr)^{1/(1-\alpha)},&t\ge c\end{cases}"),
  ('Time to climb','上がるのにかかる時間',r"\begin{aligned}&\text{time from }0\text{ to }y^*\\&\quad=\int_0^{y^*}\frac{dy}{y^\alpha}=\frac{(y^*)^{1-\alpha}}{1-\alpha}\end{aligned}")],
 r"For \(y'=\sqrt{|y|}\), \(y(0)=0\): \(y\equiv0\), \(y=t^2/4\) for \(t\ge0\), and \(y=(t-2)^2/4\) for \(t\ge2\) (zero before) are three different solutions. The solution through \((3,1)\) last left the axis at \(b=3-2\sqrt1=1\), since the climb to \(1\) takes \(\int_0^1y^{-1/2}dy=2\).",
 r"\(y'=\sqrt{|y|}\)、\(y(0)=0\) では、\(y\equiv0\)、\(t\ge0\) で \(y=t^2/4\)、そして \(t\ge2\) で \(y=(t-2)^2/4\)（それ以前は 0）の三つはどれも異なる解です。\((3,1)\) を通る解が最後に軸を離れたのは \(b=3-2\sqrt1=1\) です。\(1\) まで上がるのに \(\int_0^1y^{-1/2}dy=2\) かかるからです。",
 r"Non-uniqueness here is not a failure of existence: every point has solutions, and they are \(C^1\). Lipschitz continuity is sufficient for uniqueness, not necessary; Osgood's condition is sharper. For \(\alpha<1\) the right side is continuous, so the equation is a legitimate one, and in physics it appears for example as the outflow of a tank through a hole (Torricelli's law), where one cannot tell from an empty tank when it emptied. In the figure the family is drawn at a few departure times; every time in between gives another solution.",
 r"ここでの非一意性は存在が成り立たないということではありません。どの点にも解があり、それらは \(C^1\) 級です。リプシッツ連続性は一意性の十分条件ですが必要条件ではなく、オズグッドの条件のほうが鋭い条件です。\(\alpha<1\) でも右辺は連続なので、方程式としてまっとうなものであり、物理では、たとえば穴から水が流れ出るタンク（トリチェリの法則）として現れます。空になったタンクを見ても、いつ空になったかはわかりません。図ではいくつかの出発時刻の解だけを描いていますが、その間のどの時刻からも別の解が得られます。",
 r"Why does \(y'=\sqrt{|y|}\) have several solutions with \(y(0)=0\) while \(y'=|y|\) has only one?",r"\(y'=\sqrt{|y|}\) には \(y(0)=0\) を満たす解がいくつもあるのに、\(y'=|y|\) には一つしかないのはなぜですか？",
 r"Leaving \(0\) takes time \(\int_0^{\varepsilon}dy/f(y)\). For \(f=\sqrt y\) this is \(2\sqrt\varepsilon\), finite, so a solution can leave at any moment; for \(f=y\) it is \(\int_0^\varepsilon dy/y=\infty\), so it never leaves. Equivalently, \(|y|\) is Lipschitz and \(\sqrt{|y|}\) is not.",
 r"\(0\) を離れるには時間 \(\int_0^{\varepsilon}dy/f(y)\) がかかります。\(f=\sqrt y\) ではこれは有限の \(2\sqrt\varepsilon\) なので、解はいつでも離れられます。\(f=y\) では \(\int_0^\varepsilon dy/y=\infty\) なので、決して離れません。同じことですが、\(|y|\) はリプシッツ連続で、\(\sqrt{|y|}\) はそうではありません。",
 [p('alpha',r'Exponent \(\alpha\)',r'指数 \(\alpha\)',.25,1.5,.05,.5),p('t0',r'Initial time \(t_0\)',r'初期時刻 \(t_0\)',-2,2,.05,0),p('y0',r'Initial value \(y_0\)',r'初期値 \(y_0\)',-1.5,1.5,.05,0),p('c',r'Time \(c\) of leaving or reaching the axis',r'軸を離れる、または軸に着く時刻 \(c\)',-3,3,.05,1)]),
L('oe-blowup','3. Blow-up, the maximal interval and Grönwall’s bound','3. 爆発、最大存在区間、グロンウォールの上界',
 r"""Picard–Lindelöf is local: it guarantees a solution on some interval around \(t_0\), and a smooth right side does not make that interval infinite. The solution of \(y'=y^2\), \(y(0)=y_0>0\) is \(y_0/(1-y_0t)\), which runs off to infinity at \(t=1/y_0\): the larger the start, the sooner the end.

Try: Drag the two initial values, and the edge of the band.

Continuing a solution as long as possible gives the maximal interval of existence \((t_-,t_+)\), and the extension theorem describes what happens at a finite end: the solution leaves every compact set of the domain, so for an equation defined for all \(y\), \(|y(t)|\to\infty\). It cannot simply stop in the middle of the plane, because there the local theorem would extend it further. For \(y'=1+y^2\) every solution \(\tan(t+\arctan y_0)\) lives exactly a time \(\pi\); for \(y'=-y^3\) solutions shrink forward in time and exist for all \(t\ge0\), but blow up backward.

Grönwall's inequality says how solutions depend on their starting values: if \(f\) is Lipschitz with constant \(L\) on a region that both solutions stay in, their gap \(\delta\) satisfies \(\delta(t)\le\delta(0)+L\int_0^t\delta\), hence \(\delta(t)\le\delta(0)e^{Lt}\).

In the figure the region is the band \(|y|\le B\); the bound is valid up to the first time \(\tau\) a solution leaves it, and a solution that blows up must leave every band before its end. For \(y'=y^2\) the exact gap is \(\delta(0)/((1-at)(1-bt))=\delta(0)\exp\int_0^t(y_a+y_b)\), which is Grönwall's exponent with the true slope in place of the constant \(L\).""",
 r"""ピカール・リンデレフの定理は局所的な定理です。保証するのは \(t_0\) のまわりのある区間での解で、右辺が滑らかでもその区間が無限に長くなるわけではありません。\(y'=y^2\)、\(y(0)=y_0>0\) の解は \(y_0/(1-y_0t)\) で、\(t=1/y_0\) で無限大へ発散します。初期値が大きいほど、終わりは早く来ます。

試す：二つの初期値と帯の縁をドラッグしてください。

解をできるだけ延長すると最大存在区間 \((t_-,t_+)\) が得られ、延長定理は有限な端で何が起きるかを述べます。解は定義域のどんなコンパクト集合からも出ていくので、すべての \(y\) で定義された方程式なら \(|y(t)|\to\infty\) です。平面の途中で止まることはできません。そこでは局所的な定理によってさらに延長できるからです。\(y'=1+y^2\) では解 \(\tan(t+\arctan y_0)\) はどれもちょうど時間 \(\pi\) だけ生き、\(y'=-y^3\) では解は時間とともに小さくなってすべての \(t\ge0\) で存在しますが、時間をさかのぼると爆発します。

グロンウォールの不等式は、解が初期値にどう依存するかを述べます。二つの解がとどまる領域で \(f\) が定数 \(L\) でリプシッツ連続なら、ずれ \(\delta\) は \(\delta(t)\le\delta(0)+L\int_0^t\delta\) を満たし、したがって \(\delta(t)\le\delta(0)e^{Lt}\) です。

図ではその領域は帯 \(|y|\le B\) です。上界が成り立つのは解が初めて帯を出る時刻 \(\tau\) までで、爆発する解は終わりの前にどんな帯からも出ていきます。\(y'=y^2\) では正確なずれは \(\delta(0)/((1-at)(1-bt))=\delta(0)\exp\int_0^t(y_a+y_b)\) で、これは定数 \(L\) の代わりに実際の傾きを使ったグロンウォールの指数です。""",
 [('Blow-up in finite time','有限時間での爆発',r"y'=y^2:\ y(t)=\frac{y_0}{1-y_0t},\ \ t_+=\frac1{y_0}"),
  ('At a finite end','有限な端では',r"t_+<\infty\ \Rightarrow\ |y(t)|\to\infty\ (t\to t_+)"),
  ("Grönwall's bound",'グロンウォールの上界',r"|y_b(t)-y_a(t)|\le|y_b(0)-y_a(0)|\,e^{L t}")],
 r"Take \(y'=y^2\) with \(y_a(0)=0.5\), \(y_b(0)=1\) and the band \(|y|\le2\), where \(L=4\). The solution \(y_b\) leaves the band at \(\tau=1/1-1/2=0.5\) and blows up at \(t=1\). At \(t=0.4\) the gap is \(0.5/(0.8\cdot0.6)\approx1.042\), under Grönwall's \(0.5e^{1.6}\approx2.477\).",
 r"\(y'=y^2\) で \(y_a(0)=0.5\)、\(y_b(0)=1\)、帯を \(|y|\le2\) とすると \(L=4\) です。解 \(y_b\) は \(\tau=1/1-1/2=0.5\) で帯を出て、\(t=1\) で爆発します。\(t=0.4\) でのずれは \(0.5/(0.8\cdot0.6)\approx1.042\) で、グロンウォールの上界 \(0.5e^{1.6}\approx2.477\) を下回ります。",
 r"Blow-up is about the size of \(f\) for large \(y\), not about its smoothness: \(y'=y^2\) is analytic and still blows up, while \(y'=-y^3\), equally steep, does not, because it pushes solutions toward \(0\). A right side with \(|f(t,y)|\le a+b|y|\) (linear growth) can never blow up, by Grönwall applied to \(|y|\) itself. Grönwall's bound uses a single constant on the whole band and is often very pessimistic, as for \(y'=-y^3\), where the gap actually shrinks. The curves are drawn from the exact solutions; the direction field is normalized to show directions only.",
 r"爆発は \(f\) の滑らかさではなく、\(y\) が大きいときの \(f\) の大きさで決まります。\(y'=y^2\) は解析的なのに爆発し、同じくらい急な \(y'=-y^3\) は解を \(0\) へ押し戻すので爆発しません。\(|f(t,y)|\le a+b|y|\)（線形増大）を満たす右辺では、\(|y|\) そのものにグロンウォールの不等式を使えば、決して爆発しないことがわかります。グロンウォールの上界は帯全体で一つの定数を使うので、しばしば非常に悲観的です。たとえば \(y'=-y^3\) では、実際にはずれは小さくなります。曲線は厳密解から描いています。方向場は向きだけを示すように正規化しています。",
 r"Why must a solution that exists only up to a finite time \(t_+\) become unbounded there?",r"有限の時刻 \(t_+\) までしか存在しない解は、なぜそこで有界でなくなるのですか？",
 r"If it stayed in a bounded band \(|y|\le B\) as \(t\to t_+\), then \(|y'|=|f|\le M\) there, so \(y(t)\) would have a limit \(y_+\). The local existence theorem at \((t_+,y_+)\), with an interval length depending only on \(B\) and \(M\), would then continue the solution past \(t_+\), contradicting maximality.",
 r"\(t\to t_+\) で有界な帯 \(|y|\le B\) にとどまるとすると、そこでは \(|y'|=|f|\le M\) なので、\(y(t)\) は極限 \(y_+\) をもちます。すると \((t_+,y_+)\) での局所存在定理（区間の長さは \(B\) と \(M\) だけで決まります）により解は \(t_+\) より先へ延長でき、最大性に反します。",
 [c('mode','Equation','方程式',0,2,1,0,[[r"\(y'=y^2\)",r"\(y'=y^2\)"],[r"\(y'=1+y^2\)",r"\(y'=1+y^2\)"],[r"\(y'=-y^3\)",r"\(y'=-y^3\)"]]),p('ya',r'First initial value \(y_a(0)\)',r'一つ目の初期値 \(y_a(0)\)',-2,2,.05,.5),p('yb',r'Second initial value \(y_b(0)\)',r'二つ目の初期値 \(y_b(0)\)',-2,2,.05,1),p('B',r'Half-width \(B\) of the band',r'帯の半幅 \(B\)',.5,4,.1,2)])])
