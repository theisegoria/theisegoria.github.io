# Addition by hand: sequences of functions, pointwise and uniform convergence (exec'd by build.py). Lab 2 is 3D.
add_expansion('uniform-convergence','Sequences of functions: pointwise and uniform convergence','関数列：各点収束と一様収束',
 r"""A sequence of functions can converge in two very different ways. Pointwise convergence asks each point separately whether \(f_n(x)\) settles down. Uniform convergence asks for a single stage after which the whole graph of \(f_n\) lies within \(\varepsilon\) of the limit, which is to say \(\sup_x|f_n(x)-f(x)|\to0\). Only the second kind is strong enough to carry continuity to the limit and to let a limit pass through an integral, and even it says nothing about derivatives.

These experiments make the difference visible. Dini’s theorem shows when compactness and monotonicity upgrade pointwise convergence to uniform convergence for free, and what goes wrong on a half-open interval.

The Weierstrass M-test bounds the error of a power series on a disc of the complex plane by a single number, drawn as a lid over the error surface that touches it at exactly one point. And Weierstrass’s own function, a uniformly convergent sum of smooth cosine waves that has no tangent anywhere, shows a limit and a derivative refusing to commute at every magnification.""",
 r"""関数列の収束には、まったく異なる 2 つの意味があります。各点収束は、各点ごとに別々に \(f_n(x)\) が落ち着くかどうかを問います。一様収束は、ある一つの段階から先で \(f_n\) のグラフ全体が極限から \(\varepsilon\) 以内に入ること、つまり \(\sup_x|f_n(x)-f(x)|\to0\) を求めます。連続性を極限へ受け渡し、極限と積分を入れ替えられるのは後者だけで、それでも導関数については何も言えません。

ここでの実験は、この違いを目に見えるようにします。ディニの定理は、コンパクト性と単調性があれば各点収束が自動的に一様収束になることと、半開区間では何がうまくいかないかを示します。

ワイエルシュトラスの M 判定法は、複素平面の円板の上でのべき級数の誤差を一つの数で抑えます。その数を誤差曲面の上のふたとして描くと、ふたは曲面にちょうど 1 点で触れます。そしてワイエルシュトラス自身の関数は、滑らかな余弦波の一様収束する和なのにどこにも接線をもたず、極限と微分が入れ替わらないことを、どの倍率でも見せてくれます。""",
 'analysis','Sequences and series, limits and continuity','数列と級数、極限と連続性',
 'Jiří Lebl · Basic Analysis I: Pointwise and uniform convergence','https://www.jirka.org/ra/html/sec_puconv.html',[
L('uc-dini','1. Dini’s theorem: when pointwise is already uniform','1. ディニの定理：各点収束がすでに一様収束であるとき',
 r"""Pointwise convergence on a set \(K\) gives, for each \(\varepsilon\) and each point \(x\), a stage \(N_\varepsilon(x)\) after which \(|f_n(x)-f(x)|<\varepsilon\). The convergence is uniform exactly when these stages are bounded, so that \(N=\sup_xN_\varepsilon(x)\) serves every point at once.

Try: Choose the powers \(x^n\) on \([0,1)\) or the sliding bump \(nxe^{-nx}\), and watch \(N_\varepsilon(x)\) grow without bound.

Dini’s theorem names a common situation where this comes free: if \(K\) is compact, every \(f_n\) and the limit \(f\) are continuous, and the sequence is monotone in \(n\) at every point, then the convergence is uniform. The proof is a covering argument. The sets \(U_n=\{x:|f_n(x)-f(x)|<\varepsilon\}\) are open because the functions are continuous, they grow with \(n\) because the sequence is monotone, and they cover \(K\) because the sequence converges; compactness picks finitely many of them, and so the largest single one.

The right-hand plot shows \(N_\varepsilon(x)\) and the bar beneath it shows \(U_n\). Drop compactness (the powers \(x^n\) on \([0,1)\)) or monotonicity (a bump \(nxe^{-nx}\) sliding into \(0\)) and \(N_\varepsilon\) becomes unbounded.""",
 r"""集合 \(K\) 上の各点収束は、各 \(\varepsilon\) と各点 \(x\) に対して、そこから先で \(|f_n(x)-f(x)|<\varepsilon\) となる段階 \(N_\varepsilon(x)\) を与えます。収束が一様であるのは、これらの段階が有界で、\(N=\sup_xN_\varepsilon(x)\) がすべての点に同時に通用するときに限ります。

試す：\([0,1)\) 上のべき \(x^n\) か、すべり込むこぶ \(nxe^{-nx}\) を選び、\(N_\varepsilon(x)\) が限りなく大きくなる様子を見てください。

ディニの定理は、それが自動的に成り立つよくある状況を示します。\(K\) がコンパクトで、すべての \(f_n\) と極限 \(f\) が連続で、各点で列が \(n\) について単調なら、収束は一様です。証明は被覆の議論です。集合 \(U_n=\{x:|f_n(x)-f(x)|<\varepsilon\}\) は関数が連続なので開集合で、列が単調なので \(n\) とともに大きくなり、列が収束するので \(K\) を覆います。コンパクト性からそのうち有限個、したがって最も大きい一つだけで覆えます。

右の図は \(N_\varepsilon(x)\) を、その下の帯は \(U_n\) を示します。コンパクト性（\([0,1)\) 上のべき \(x^n\)）や単調性（\(0\) へすべり込むこぶ \(nxe^{-nx}\)）を外すと、\(N_\varepsilon\) は有界でなくなります。""",
 [('Uniform convergence','一様収束',r"\begin{aligned}&f_n\to f\ \text{uniformly on }K\\&\quad\iff\sup_{x\in K}|f_n(x)-f(x)|\to0\end{aligned}"),
  ('Stage at a point','点ごとの段階',r"\begin{aligned}N_\varepsilon(x)=\min\{N:{}&|f_n(x)-f(x)|<\varepsilon\\&\forall n\ge N\}\end{aligned}"),
  ('Bounded stages','段階の有界性',r"\text{uniform}\iff\sup_{x\in K}N_\varepsilon(x)<\infty\ \ \forall\varepsilon>0")],
 r'For \(f_n(x)=\sqrt{x^2+1/n}\) the error \(\frac{1/n}{\sqrt{x^2+1/n}+|x|}\) is largest at \(x=0\), where it equals \(1/\sqrt n\). With \(\varepsilon=0.1\) the uniform stage is \(N=101\), while at \(x=0.5\) the pointwise stage is only \(N_\varepsilon(0.5)=10\). For \(x^n\) on \([0,0.9]\) and \(\varepsilon=0.1\), \(N=\lfloor\ln0.1/\ln0.9\rfloor+1=22\). On \([0,1)\) the stage \(N_\varepsilon(x)=\lfloor\ln\varepsilon/\ln x\rfloor+1\) grows without bound as \(x\to1\).',
 r'\(f_n(x)=\sqrt{x^2+1/n}\) の誤差 \(\frac{1/n}{\sqrt{x^2+1/n}+|x|}\) は \(x=0\) で最大で、その値は \(1/\sqrt n\) です。\(\varepsilon=0.1\) なら一様な段階は \(N=101\) ですが、\(x=0.5\) での各点の段階は \(N_\varepsilon(0.5)=10\) にすぎません。\([0,0.9]\) 上の \(x^n\) と \(\varepsilon=0.1\) では \(N=\lfloor\ln0.1/\ln0.9\rfloor+1=22\) です。\([0,1)\) では段階 \(N_\varepsilon(x)=\lfloor\ln\varepsilon/\ln x\rfloor+1\) が \(x\to1\) で限りなく大きくなります。',
 r'Dini’s theorem needs all of its hypotheses. The powers \(x^n\) on the closed interval \([0,1]\) decrease on a compact set, but their limit jumps at \(x=1\), so the theorem does not apply and the convergence is not uniform. The stages \(N_\varepsilon(x)\) are computed exactly from the formulas, not by searching; for the bump they use the two roots of \(te^{-t}=\varepsilon\). Values above 10 000 run off the top of the plot.',
 r'ディニの定理には、すべての仮定が必要です。閉区間 \([0,1]\) 上のべき \(x^n\) はコンパクトな集合の上で減少しますが、極限が \(x=1\) で跳ぶので定理は使えず、収束は一様ではありません。段階 \(N_\varepsilon(x)\) は探索ではなく式から厳密に計算しています。こぶについては \(te^{-t}=\varepsilon\) の 2 つの根を使います。10 000 を超える値は図の上端からはみ出します。',
 'Why does compactness matter in Dini’s theorem?','ディニの定理でコンパクト性が重要なのはなぜですか？',
 r'The open sets \(U_n\) increase and cover the domain, and compactness says that finitely many of them, hence the largest one alone, already cover it. On \([0,1)\) the sets \(U_n=[0,\varepsilon^{1/n})\) cover the interval, but no finite number of them does.',
 r'開集合 \(U_n\) は増大して定義域を覆い、コンパクト性から、そのうち有限個、したがって最も大きい一つだけで覆えます。\([0,1)\) では集合 \(U_n=[0,\varepsilon^{1/n})\) が区間を覆いますが、有限個では覆えません。',
 [c('fam','Sequence','関数列',0,2,1,0,[['Smoothed corner','角をならした関数'],['Powers','べき'],['Traveling bump','動くこぶ']]),p('n',r'Stage \(n\)',r'段階 \(n\)',1,400,1,12),p('eps',r'Tube half-width \(\varepsilon\)',r'管の半幅 \(\varepsilon\)',0.01,0.5,0.01,0.1),p('b',r'Right end \(b\) for the powers (\(b=1\) means \([0,1)\))',r'べきの右端 \(b\)（\(b=1\) は \([0,1)\)）',0.5,1,0.01,1)]),
L('uc-mtest','2. The Weierstrass M-test on discs of the complex plane','2. 複素平面の円板とワイエルシュトラスの M 判定法',
 r"""The Weierstrass M-test turns the uniform convergence of a series of functions into the convergence of a series of numbers. If \(|g_k(z)|\le M_k\) for every \(z\) in a set and \(\sum M_k<\infty\), then \(\sum g_k\) converges uniformly there, and the error after \(n\) terms is at most the tail \(\sum_{k>n}M_k\), whatever \(z\) is.

Try: Choose one of the four series, change \(r\) and \(n\), and see where the lid touches the error surface.

For a power series \(\sum c_kz^k\) on the closed disc \(|z|\le r\) take \(M_k=|c_k|r^k\), which is summable whenever \(r\) is less than the radius of convergence \(R\). So a power series converges uniformly on every closed disc inside its disc of convergence.

The surface is the error \(|f(z)-S_n(z)|\) over the disc. For these four series the terms of the tail all point the same way at one point of the circle \(|z|=r\), so the bound is attained there and the lid touches the surface. Uniform convergence on the whole open disc is a different question: for \(\sum z^k\) it fails, while for \(\sum z^k/(k(k+1))\) it holds even on the closed disc, because \(\sum|c_k|\) itself converges.""",
 r"""ワイエルシュトラスの M 判定法は、関数項級数の一様収束を、数の級数の収束に置き換えます。集合のすべての \(z\) で \(|g_k(z)|\le M_k\) かつ \(\sum M_k<\infty\) なら、\(\sum g_k\) はその集合で一様収束し、\(n\) 項の後の誤差は \(z\) によらず残り \(\sum_{k>n}M_k\) 以下です。

試す：4 つの級数から一つを選び、\(r\) と \(n\) を変えて、ふたが誤差曲面に触れる場所を確かめてください。

べき級数 \(\sum c_kz^k\) を閉円板 \(|z|\le r\) で考えるなら \(M_k=|c_k|r^k\) とおけばよく、これは \(r\) が収束半径 \(R\) より小さければ和をもちます。したがってべき級数は、収束円板の内側のどの閉円板の上でも一様収束します。

曲面は円板の上の誤差 \(|f(z)-S_n(z)|\) です。ここでの 4 つの級数では、残りの項が円 \(|z|=r\) の 1 点ですべて同じ向きを向くので、そこで上界に達し、ふたが曲面に触れます。開円板全体での一様収束は別の問題です。\(\sum z^k\) では成り立ちませんが、\(\sum z^k/(k(k+1))\) では \(\sum|c_k|\) そのものが収束するので、閉円板の上でも成り立ちます。""",
 [('Bound on each term','各項の評価',r"|c_kz^k|\le|c_k|\,r^k=M_k\ \ (|z|\le r)"),
  ('Error after n terms','n 項の後の誤差',r"\begin{aligned}&\sup_{|z|\le r}\Bigl|f(z)-\sum_{k\le n}c_kz^k\Bigr|\\&\quad\le\sum_{k>n}|c_k|\,r^k\end{aligned}"),
  ('Two exact tails','正確に求まる残り',r"\begin{aligned}\sum_{k>n}r^k&=\frac{r^{n+1}}{1-r}\\\sum_{k>n}\frac1{k(k+1)}&=\frac1{n+1}\end{aligned}")],
 r'For \(\sum z^k\) on \(|z|\le0.8\) with \(n=6\), \(M_6=0.8^7/0.2=1.049\), reached at \(z=0.8\), where \(1/(1-z)=5\) and \(S_6(0.8)=3.951\). For \(\sum z^k/(k(k+1))\) on \(|z|\le1\), \(M_n=1/(n+1)\), so \(n=100\) terms bring the error below \(0.01\) on the whole closed disc, boundary included. For \(e^z\) on \(|z|\le3\) with \(n=10\), \(M_{10}=\sum_{k>10}3^k/k!=0.00587\).',
 r'\(|z|\le0.8\) 上の \(\sum z^k\) で \(n=6\) なら \(M_6=0.8^7/0.2=1.049\) で、\(z=0.8\) で到達します。そこでは \(1/(1-z)=5\)、\(S_6(0.8)=3.951\) です。\(|z|\le1\) 上の \(\sum z^k/(k(k+1))\) では \(M_n=1/(n+1)\) なので、\(n=100\) 項で境界を含む閉円板全体の誤差が \(0.01\) 未満になります。\(|z|\le3\) 上の \(e^z\) で \(n=10\) なら \(M_{10}=\sum_{k>10}3^k/k!=0.00587\) です。',
 r'Heights above a fixed cut-off are flattened so that the rest of the surface stays readable, and the lid is hidden when \(M_n(r)\) lies above it. The geometric series and \(\log(1+z)\) are drawn on \(|z|\le0.95\) because they blow up on the unit circle. The M-test is sufficient, not necessary: \(\sum(-1)^{k+1}x^k/k\) converges uniformly on \([0,1]\) although \(\sum1/k\) diverges.',
 r'曲面の残りが読みやすいように、一定の高さを超える部分は平らにしてあり、\(M_n(r)\) がその高さを超えるときはふたを隠します。等比級数と \(\log(1+z)\) は単位円上で発散するので、\(|z|\le0.95\) の範囲だけを描いています。M 判定法は十分条件で、必要条件ではありません。\(\sum1/k\) は発散しますが、\(\sum(-1)^{k+1}x^k/k\) は \([0,1]\) 上で一様収束します。',
 'Why does the M-test bound equal the true supremum of the error for these series?','これらの級数で、M 判定法の上界が誤差の本当の上限に等しいのはなぜですか？',
 r'On \(|z|=r\) the triangle inequality \(\bigl|\sum_{k>n}c_kz^k\bigr|\le\sum_{k>n}|c_k|r^k\) becomes an equality exactly when all the terms point in the same direction. With positive coefficients that happens at \(z=r\), and for \(\log(1+z)\) at \(z=-r\). By the maximum principle the supremum over the disc sits on its boundary circle.',
 r'\(|z|=r\) の上で三角不等式 \(\bigl|\sum_{k>n}c_kz^k\bigr|\le\sum_{k>n}|c_k|r^k\) が等号になるのは、すべての項が同じ向きを向くときに限ります。係数が正なら \(z=r\) で、\(\log(1+z)\) なら \(z=-r\) でそうなります。最大値原理により、円板での上限は境界の円の上にあります。',
 [c('ser','Series','級数',0,3,1,0,[['Geometric','等比級数'],['Telescoping','部分分数型'],['Logarithm','対数'],['Exponential','指数関数']]),p('n',r'Partial sum \(n\)',r'部分和 \(n\)',0,40,1,6),p('r',r'Radius \(r\)',r'半径 \(r\)',0.05,3,0.01,0.8)]),
L('uc-weierstrass','3. Limits that do not commute: the Weierstrass function','3. 入れ替わらない極限：ワイエルシュトラス関数',
 r"""Uniform convergence protects continuity and integrals, but not derivatives. The simplest witness is \(f_n(x)=\sin(n^2x)/n\): \(\sup|f_n|=1/n\to0\), so \(f_n\to0\) uniformly, yet \(f_n^{\prime}(x)=n\cos(n^2x)\) has amplitude \(n\), and \(f_n^{\prime}(0)=n\) runs away although the limit has derivative \(0\).

Try: Zoom in and compare a partial sum \(W_N\), which straightens into a line, with \(W\), which stays rough.

Weierstrass stacked such waves into \(W(x)=\sum_{k\ge0}a^k\cos(\pi b^kx)\) with \(0<a<1\) and \(b\) an odd integer. The M-test with \(M_k=a^k\) makes the partial sums converge uniformly, so \(W\) is continuous.

Differentiating term by term gives terms of size \(\pi(ab)^k\). When \(ab<1\) they are summable, the differentiated series converges uniformly too, and \(W\) is continuously differentiable. When \(ab\ge1\), Hardy proved in 1916 that \(W\) has a derivative at no point at all.

Zoom in: every partial sum \(W_N\) turns into a straight line under enough magnification, while \(W\) stays rough at every scale, with increments of size \(h^\alpha\), \(\alpha=\log(1/a)/\log b\), so its difference quotients can grow like \(h^{\alpha-1}\).""",
 r"""一様収束は連続性と積分を守りますが、導関数は守りません。最も簡単な例は \(f_n(x)=\sin(n^2x)/n\) です。\(\sup|f_n|=1/n\to0\) なので \(f_n\to0\) は一様収束ですが、\(f_n^{\prime}(x)=n\cos(n^2x)\) の振幅は \(n\) で、極限の導関数は \(0\) なのに \(f_n^{\prime}(0)=n\) は発散します。

試す：拡大して、直線に近づく部分和 \(W_N\) と、ぎざぎざのままの \(W\) を見比べてください。

ワイエルシュトラスはこうした波を積み重ねて、\(0<a<1\)、\(b\) を奇数として \(W(x)=\sum_{k\ge0}a^k\cos(\pi b^kx)\) を作りました。\(M_k=a^k\) とする M 判定法により部分和は一様収束するので、\(W\) は連続です。

項別に微分すると項の大きさは \(\pi(ab)^k\) になります。\(ab<1\) ならこれは和をもち、微分した級数も一様収束して、\(W\) は連続微分可能です。\(ab\ge1\) のときは、\(W\) がどの点でも微分できないことを 1916 年にハーディが証明しました。

拡大してみてください。どの部分和 \(W_N\) も十分に拡大すれば直線になりますが、\(W\) はどの尺度でもぎざぎざのままです。増分の大きさは \(\alpha=\log(1/a)/\log b\) として \(h^\alpha\) 程度なので、差分商は \(h^{\alpha-1}\) のように大きくなりえます。""",
 [('Weierstrass function','ワイエルシュトラス関数',r"W(x)=\sum_{k\ge0}a^k\cos(\pi b^kx)"),
  ('Uniform error','一様な誤差',r"\sup_x|W-W_N|=\sum_{k\ge N}a^k=\frac{a^N}{1-a}"),
  ('Slope of a partial sum','部分和の傾き',r"|W_N'(x)|\le\pi\sum_{k<N}(ab)^k"),
  ('Roughness','粗さ',r"\begin{aligned}&|W(x+h)-W(x)|\le C|h|^{\alpha}\\&\alpha=\frac{\log(1/a)}{\log b}<1\end{aligned}")],
 r'With \(a=0.6\) and \(b=3\), \(ab=1.8\ge1\), so \(W\) is nowhere differentiable, with Hölder exponent \(\alpha=\ln(1/0.6)/\ln3=0.465\). Three terms already put \(W_3\) within \(a^3/(1-a)=0.54\) of \(W\) everywhere, while the slope bound \(\pi(1+1.8+3.24)=18.98\) keeps growing with \(N\). Since \(b\) is odd, \(W(0)=1/(1-a)=2.5\), \(W(1)=-2.5\) and \(W(1/2)=0\).',
 r'\(a=0.6\)、\(b=3\) なら \(ab=1.8\ge1\) なので \(W\) はどこでも微分できず、ヘルダー指数は \(\alpha=\ln(1/0.6)/\ln3=0.465\) です。3 項だけで \(W_3\) は至るところで \(W\) から \(a^3/(1-a)=0.54\) 以内に入りますが、傾きの上界 \(\pi(1+1.8+3.24)=18.98\) は \(N\) とともに増え続けます。\(b\) が奇数なので \(W(0)=1/(1-a)=2.5\)、\(W(1)=-2.5\)、\(W(1/2)=0\) です。',
 r'\(W\) is computed exactly at the points \(x=m/2^{30}\): the integers \(b^km\) are reduced modulo \(2^{31}\) before the cosine is taken, so the fast terms carry no accumulated rounding error, and the series is cut off once \(a^k<10^{-13}\). The envelope \(h^{\alpha-1}\) bounds the difference quotients from above; at a given point they jump about beneath it. At \(ab=1\) the function is still nowhere differentiable, but the Hölder estimate needs a logarithmic correction.',
 r'\(W\) は点 \(x=m/2^{30}\) で厳密に計算しています。余弦をとる前に整数 \(b^km\) を \(2^{31}\) で割った余りにするので、速く振動する項にも丸め誤差がたまりません。級数は \(a^k<10^{-13}\) となったところで打ち切ります。包絡線 \(h^{\alpha-1}\) は差分商の上からの評価で、ある点での差分商はその下で跳ね回ります。\(ab=1\) でも関数はどこでも微分できませんが、ヘルダー評価には対数の補正が必要です。',
 'If every partial sum is smooth and they converge uniformly, why can the limit fail to be differentiable?','どの部分和も滑らかで一様収束するのに、極限が微分できないことがあるのはなぜですか？',
 r'Uniform convergence controls the values, \(\sup|W-W_N|\to0\), but not the slopes. Term-by-term differentiation needs the derivatives \(W_N^{\prime}\) to converge uniformly as well, and their M-test bound \(\pi\sum(ab)^k\) diverges when \(ab\ge1\).',
 r'一様収束が抑えるのは値 \(\sup|W-W_N|\to0\) で、傾きではありません。項別に微分するには導関数 \(W_N^{\prime}\) も一様収束する必要がありますが、その M 判定法の上界 \(\pi\sum(ab)^k\) は \(ab\ge1\) で発散します。',
 [p('a',r'Amplitude ratio \(a\)',r'振幅の比 \(a\)',0.2,0.95,0.01,0.6),c('b',r'Frequency ratio \(b\)',r'振動数の比 \(b\)',3,7,2,3,[['3','3'],['5','5'],['7','7']]),p('N',r'Terms \(N\) in the partial sum',r'部分和の項数 \(N\)',1,12,1,3),p('z',r'Zoom depth \(d\) (window width \(2^{-d}\))',r'拡大の深さ \(d\)（窓の幅 \(2^{-d}\)）',0,14,1,8),p('x0',r'Zoom center \(x_0\)',r'拡大の中心 \(x_0\)',0.02,0.98,0.001,0.3)])])
