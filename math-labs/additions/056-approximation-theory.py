# Addition by hand: approximation theory (exec'd by build.py). Lab 3 is 3D.
add_expansion('approximation-theory','Approximation theory: how well polynomials fit','近似理論：多項式はどこまで合うか',r"""Every continuous function on an interval can be approximated as closely as we like by polynomials: that is the Weierstrass theorem of 1885. Approximation theory asks the sharper questions.

Which polynomial of a given degree is the best, and how do we recognize it? How fast does the error fall as the degree grows, and what property of the function decides the speed? And why does the most obvious method, interpolating at equally spaced points, sometimes get worse the harder we try?

The answers are unexpectedly geometric. The best approximation is certified by an error curve that swings evenly between its extremes; convergence is a law of large numbers in disguise; and the fate of interpolation is decided by where the function has singularities in the complex plane, measured against a landscape built from the interpolation points themselves. These ideas sit under every numerical library that evaluates a special function.""",r"""区間上のどんな連続関数も、多項式でいくらでも近く近似できます。これが 1885 年のワイエルシュトラスの定理です。近似理論は、さらに鋭い問いを立てます。

与えられた次数の多項式のうちどれが最良で、それをどう見分けるのでしょうか。次数を上げると誤差はどれだけ速く減り、その速さを決めるのは関数のどんな性質でしょうか。そして、等間隔の点で補間するという最も素直な方法が、頑張るほど悪くなることがあるのはなぜでしょうか。

答えは意外なほど幾何学的です。最良近似は、両極端の間を均等に振れる誤差曲線によって証明されます。収束は姿を変えた大数の法則です。補間の運命は、関数が複素平面のどこに特異点をもつかで決まり、それは補間点そのものが作る地形に照らして測られます。特殊関数を計算するあらゆる数値計算ライブラリの土台に、これらの考え方があります。""",'analysis','Calculus, polynomials and uniform convergence; complex numbers for the last experiment','微分積分、多項式と一様収束。最後の実験では複素数','L. N. Trefethen · Approximation Theory and Approximation Practice, SIAM (2013; extended edition 2019)','https://people.maths.ox.ac.uk/trefethen/ATAP/',[
L('remez-equioscillation','1. The best polynomial: equioscillation','1. 最良の多項式：等振動',
 r"""Among all polynomials of degree at most \(n\), exactly one makes the largest error \(\lVert f-p\rVert_\infty\) on the interval as small as possible. Chebyshev found how to recognize it: \(p^{*}\) is the best approximation if and only if the error \(f-p^{*}\) reaches its largest size, with alternating signs, at \(n+2\) points or more.

Try: Level the error on the trial points, move the points, and watch the error curve swing evenly.

The reason is a counting argument. If another polynomial did better, its difference from \(p^{*}\) would have to change sign between each pair of those points, giving \(n+1\) roots to a polynomial of degree \(n\). The Remez algorithm turns this into a method: level the error on \(n+2\) trial points, move the points to where the error is really largest, and repeat.""",
 r"""次数が \(n\) 以下のすべての多項式のうち、区間での最大誤差 \(\lVert f-p\rVert_\infty\) を最小にするものはちょうど一つあります。チェビシェフはその見分け方を見つけました。\(p^{*}\) が最良近似であるのは、誤差 \(f-p^{*}\) が \(n+2\) 個以上の点で、符号を交互に変えながら最大の大きさに達するとき、かつそのときに限ります。

試す：試しの点で誤差をそろえて点を動かし、誤差曲線が均等に振れるようになる様子を見てください。

理由は数え上げです。もっと良い多項式があれば、それと \(p^{*}\) の差はこれらの点の間ごとに符号を変えなければならず、\(n\) 次の多項式が \(n+1\) 個の根をもつことになってしまいます。レメズのアルゴリズムはこれを計算法にしたものです。\(n+2\) 個の試しの点で誤差をそろえ、誤差が本当に最大になる場所へ点を動かし、これを繰り返します。""",
 [('Smallest possible error','最小の誤差',r"E_n(f)=\min_{\deg p\le n}\lVert f-p\rVert_\infty"),
  ('Equioscillation','等振動',r"\begin{aligned}&f(x_i)-p^{*}(x_i)=\sigma(-1)^iE_n(f)\\&x_0<x_1<\dots<x_{n+1},\ \sigma=\pm1\end{aligned}"),
  ("Chebyshev's example",'チェビシェフの例',r"\begin{aligned}E_n\bigl(x^{n+1}\bigr)&=2^{-n}\\p^{*}&=x^{n+1}-2^{-n}T_{n+1}(x)\end{aligned}")],
 r'For \(f(x)=|x|\) and degree 2 the best polynomial is \(p^{*}(x)=x^2+\tfrac18\): the error \(|x|-x^2-\tfrac18\) equals \(-\tfrac18\) at \(0\) and \(\pm1\) and \(+\tfrac18\) at \(\pm\tfrac12\), five alternations, so \(E_2=\tfrac18\). The interpolant at the three Chebyshev points has error 0.217, less than twice as large. For \(e^x\) and degree 1 the best line has slope \(\sinh 1\) and \(E_1=0.2788\).',
 r'\(f(x)=|x|\)、次数 2 のとき、最良の多項式は \(p^{*}(x)=x^2+\tfrac18\) です。誤差 \(|x|-x^2-\tfrac18\) は \(0\) と \(\pm1\) で \(-\tfrac18\)、\(\pm\tfrac12\) で \(+\tfrac18\) となり、5 回交代するので \(E_2=\tfrac18\) です。3 個のチェビシェフ点での補間の誤差は 0.217 で、2 倍にも届きません。\(e^x\)、次数 1 のとき、最良の直線の傾きは \(\sinh 1\) で、\(E_1=0.2788\) です。',
 r'Best in the uniform norm is not best in other norms: the least-squares polynomial is different. For an even or odd function the best polynomials of two consecutive degrees coincide. The algorithm works on a fine grid, so the last digits of \(E_n\) are limited by the grid and, for very small errors, by rounding.',
 r'一様ノルムで最良でも、他のノルムで最良とは限りません。最小二乗の多項式は別のものです。偶関数や奇関数では、連続する二つの次数の最良多項式が一致します。アルゴリズムは細かい格子の上で動くので、\(E_n\) の末尾の桁は格子によって、非常に小さな誤差では丸めによって制限されます。',
 'How can you tell that a polynomial is the best uniform approximation?','ある多項式が最良一様近似であることは、どうすれば分かりますか？',
 r'Look at its error curve. If the error reaches its largest absolute value at \(n+2\) points with alternating signs, no polynomial of degree at most \(n\) can do better, and that polynomial is the unique best approximation.',
 r'誤差曲線を見ます。誤差が \(n+2\) 個の点で符号を交互に変えながら最大の絶対値に達していれば、\(n\) 次以下のどの多項式もそれより良くはなれず、その多項式がただ一つの最良近似です。',
 [c('fn',r'Function \(f\)',r'関数 \(f\)',0,3,1,0,[[r'\(|x|\)',r'\(|x|\)'],[r'\(e^x\)',r'\(e^x\)'],[r'\(1/(1+25x^2)\)',r'\(1/(1+25x^2)\)'],[r'\(\sin 4x\)',r'\(\sin 4x\)']]),p('n',r'Degree \(n\)',r'次数 \(n\)',1,10,1,4),p('k',r'Perturb with \(T_k\): \(k\)',r'\(T_k\) で摂動：\(k\)',0,10,1,0),p('d',r'Perturbation \(d\) (units of \(E_n\))',r'摂動 \(d\)（\(E_n\) 単位）',-1,1,0.02,0)]),
L('bernstein-weierstrass','2. Bernstein polynomials: Weierstrass by coin tossing','2. ベルンシュタイン多項式：コイン投げによるワイエルシュトラスの定理',
 r"""Toss a coin that lands heads with probability \(x\), \(n\) times, and evaluate \(f\) at the fraction of heads. The expected value is a polynomial in \(x\) of degree \(n\), the Bernstein polynomial \(B_nf\). As \(n\) grows the fraction of heads concentrates around \(x\) with spread \(\sqrt{x(1-x)/n}\), so \(B_nf(x)\) tends to \(f(x)\), uniformly, for every continuous \(f\).

Try: Raise the number of tosses n and watch the Bernstein polynomial close in on f.

This is Bernstein’s 1912 proof of the Weierstrass theorem. It also shows the cost of so simple a construction: the error is governed by that spread, and falls only like \(1/n\) for smooth functions and \(1/\sqrt n\) at a corner, however smooth the function is elsewhere.""",
 r"""表が出る確率が \(x\) のコインを \(n\) 回投げ、表の出た割合での \(f\) の値を考えます。その期待値は \(x\) の \(n\) 次多項式で、これがベルンシュタイン多項式 \(B_nf\) です。\(n\) が大きくなると表の割合は \(x\) のまわりに広がり \(\sqrt{x(1-x)/n}\) で集中するので、どんな連続関数 \(f\) についても \(B_nf(x)\) は \(f(x)\) に一様に収束します。

試す：コインを投げる回数 n を増やし、ベルンシュタイン多項式が f に近づく様子を見てください。

これが 1912 年のベルンシュタインによるワイエルシュトラスの定理の証明です。同時に、これほど単純な作り方の代償も見えます。誤差はこの広がりに支配され、滑らかな関数でも \(1/n\)、角では \(1/\sqrt n\) でしか減りません。関数が他の場所でどれほど滑らかでも同じです。""",
 [('Bernstein polynomial','ベルンシュタイン多項式',r"\begin{aligned}B_nf(x)&=\sum_{k=0}^{n}f\!\left(\tfrac kn\right)\binom nk x^k(1-x)^{n-k}\\&=\mathbb E\,f\!\left(\tfrac{S_n}{n}\right)\end{aligned}"),
  ('Effect on a square','二乗への作用',r"B_n(t^2)(x)=x^2+\frac{x(1-x)}{n}"),
  ('Size of the error','誤差の大きさ',r"\begin{aligned}&\lim_{n\to\infty}n\bigl(B_nf(x)-f(x)\bigr)\\&\quad=\tfrac12x(1-x)f''(x)\end{aligned}")],
 r'For \(f(x)=|x-\tfrac12|\) at \(x=\tfrac12\), \(B_{100}f(\tfrac12)\) is the mean distance of the fraction of heads from one half, \(\binom{100}{50}/2^{101}=0.0398\), close to \(1/\sqrt{2\pi n}=0.0399\): the error at the corner. Halving it takes four times the degree. For \(\sin 2\pi x\) the largest error is 0.0385 at \(n=100\) and 0.0195 at \(n=200\), halving when the degree doubles.',
 r'\(f(x)=|x-\tfrac12|\)、\(x=\tfrac12\) のとき、\(B_{100}f(\tfrac12)\) は表の割合が 2 分の 1 から離れる距離の平均 \(\binom{100}{50}/2^{101}=0.0398\) で、\(1/\sqrt{2\pi n}=0.0399\) に近い値です。これが角での誤差です。これを半分にするには次数を 4 倍にしなければなりません。\(\sin 2\pi x\) の最大誤差は \(n=100\) で 0.0385、\(n=200\) で 0.0195 で、次数を 2 倍にすると半分になります。',
 r'Bernstein polynomials are not interpolants and not best approximations; they trade accuracy for guaranteed, shape-preserving convergence, which is why they are the basis of Bézier curves. The dashed guide lines show slopes only.',
 r'ベルンシュタイン多項式は補間でも最良近似でもありません。精度と引き換えに、確実で形を保つ収束を得ています。ベジエ曲線の基礎になっているのはそのためです。破線の補助線は傾きだけを示しています。',
 'Why do Bernstein polynomials converge so slowly?','ベルンシュタイン多項式の収束が遅いのはなぜですか？',
 r'\(B_nf(x)\) averages \(f\) over a window of width about \(\sqrt{x(1-x)/n}\) around \(x\). Averaging a curved function over such a window shifts it by an amount proportional to the variance, \(x(1-x)/n\), so the error cannot fall faster than \(1/n\) unless \(f\) is linear.',
 r'\(B_nf(x)\) は、\(x\) のまわりの幅およそ \(\sqrt{x(1-x)/n}\) の窓で \(f\) を平均します。曲がった関数をそのような窓で平均すると、分散 \(x(1-x)/n\) に比例する量だけ値がずれるので、\(f\) が 1 次式でないかぎり誤差は \(1/n\) より速くは減りません。',
 [c('fn',r'Function \(f\)',r'関数 \(f\)',0,2,1,0,[[r'\(|x-\frac12|\)',r'\(|x-\frac12|\)'],[r'\(\sin 2\pi x\)',r'\(\sin 2\pi x\)'],[r'narrow bump',r'細い山']]),p('n',r'Degree \(n\)',r'次数 \(n\)',1,200,1,24),p('x',r'Point \(x\)',r'点 \(x\)',0,1,0.01,0.5)]),
L('runge-potential','3. Runge’s phenomenon and the potential landscape','3. ルンゲ現象とポテンシャルの地形',
 r"""Interpolating a smooth function at more and more equally spaced points can diverge: the polynomials oscillate ever more wildly near the ends. The explanation lives in the complex plane. The size of the node polynomial \(\prod(z-x_j)\) grows like \(e^{nu(z)}\), where \(u\) is the logarithmic potential of the density of nodes, as if each node carried a charge.

Try: Switch from equally spaced nodes to Chebyshev nodes and watch the landscape level out along the interval.

The interpolation error at a point \(x\) behaves like \(e^{n(u(x)-u(z_0))}\), where \(z_0\) is the nearest singularity of \(f\). For equally spaced nodes the potential sags in the middle of the interval and is highest at its ends, so a pole near the middle lies lower than the ends and the error there grows. For Chebyshev nodes, which crowd towards the ends like \(1/\sqrt{1-x^2}\), the potential is constant along the interval and every singularity lies above it.""",
 r"""滑らかな関数を、等間隔の点を増やしながら補間していくと、発散することがあります。多項式は端の近くでますます激しく振動します。その説明は複素平面にあります。節点多項式 \(\prod(z-x_j)\) の大きさは \(e^{nu(z)}\) のように増えます。\(u\) は点の密度の対数ポテンシャルで、各点が電荷をもっているかのように考えます。

試す：等間隔の点からチェビシェフ点に切り替え、区間に沿って地形が平らになる様子を見てください。

点 \(x\) での補間誤差は \(e^{n(u(x)-u(z_0))}\) のようにふるまいます。\(z_0\) は \(f\) の最も近い特異点です。等間隔の点では、ポテンシャルは区間の中央でたるみ、端で最も高くなるので、中央の近くの極は端より低い位置にあり、端での誤差は増大します。端に向かって \(1/\sqrt{1-x^2}\) のように密になるチェビシェフ点では、ポテンシャルは区間に沿って一定で、どの特異点もそれより上にあります。""",
 [('Potential of the nodes','点のポテンシャル',r"u(z)=\int_{-1}^{1}\log|z-t|\,d\mu(t)"),
  ('Equally spaced nodes','等間隔の点',r"\begin{aligned}u_{\rm equi}(z)={}&\tfrac12\operatorname{Re}\bigl[(z+1)\log(z+1)\\&\quad{}-(z-1)\log(z-1)\bigr]-1\end{aligned}"),
  ('Chebyshev nodes','チェビシェフ点',r"u_{\rm Cheb}(z)=\log\bigl|z+\sqrt{z^2-1}\bigr|-\log2"),
  ('Interpolation error','補間誤差',r"|f(x)-p_n(x)|\approx e^{\,n\,(u(x)-u(z_0))}")],
 r'Runge’s function \(1/(1+25x^2)\) has poles at \(\pm0.2i\). For equally spaced nodes \(u(0.2i)=-0.706\), below the level \(u(\pm1)=\log2-1=-0.307\), so the error near the ends grows by a factor \(e^{0.399}=1.49\) per degree: it is 1.9 at degree 10, 60 at degree 20 and \(4.9\times10^{8}\) at degree 60. The danger region reaches \(\pm0.5255i\) on the imaginary axis. For Chebyshev nodes the same poles lie on the ellipse with \(\rho=0.2+\sqrt{1.04}=1.220\) and the error falls by that factor per degree: 0.018 at degree 20, \(6.3\times10^{-6}\) at degree 60.',
 r'ルンゲの関数 \(1/(1+25x^2)\) は \(\pm0.2i\) に極をもちます。等間隔の点では \(u(0.2i)=-0.706\) で、水準 \(u(\pm1)=\log2-1=-0.307\) より下にあるので、端の近くの誤差は次数 1 ごとに \(e^{0.399}=1.49\) 倍になります。次数 10 で 1.9、次数 20 で 60、次数 60 では \(4.9\times10^{8}\) です。危険な領域は虚軸上で \(\pm0.5255i\) まで広がっています。チェビシェフ点では、同じ極は \(\rho=0.2+\sqrt{1.04}=1.220\) の楕円の上にあり、誤差は次数 1 ごとにその割合で減ります。次数 20 で 0.018、次数 60 で \(6.3\times10^{-6}\) です。',
 r'The potentials are those of the limiting node densities, so the predicted slopes hold for large \(n\); at small \(n\) the curves wander. Heights are clipped far from the interval. Even where equally spaced interpolation converges in exact arithmetic, rounding errors are amplified by about \(2^n\), which is why the error curve turns upward near degree 50.',
 r'ポテンシャルは点の密度の極限のものなので、予測される傾きが成り立つのは \(n\) が大きいときです。\(n\) が小さいうちは曲線がふらつきます。区間から遠いところの高さは切り詰めています。等間隔の補間が厳密な計算では収束する場合でも、丸め誤差がおよそ \(2^n\) 倍に増幅されるので、誤差曲線は次数 50 のあたりで上向きに転じます。',
 'Why do Chebyshev points avoid Runge’s phenomenon?','チェビシェフ点がルンゲ現象を避けられるのはなぜですか？',
 r'Their density \(1/(\pi\sqrt{1-x^2})\) is the equilibrium distribution of charge on the interval: it makes the logarithmic potential constant there. With no point of the interval higher than another, any singularity off the interval lies above all of it, and the interpolants converge geometrically everywhere on the interval.',
 r'その密度 \(1/(\pi\sqrt{1-x^2})\) は、区間上の電荷の平衡分布です。この分布では対数ポテンシャルが区間の上で一定になります。区間のどの点も他の点より高くないので、区間の外のどの特異点も区間全体より上にあり、補間多項式は区間のいたるところで幾何級数的に収束します。',
 [c('nodes','Nodes','補間点',0,1,1,0,[['equally spaced','等間隔'],['Chebyshev','チェビシェフ']]),p('n',r'Degree \(n\)',r'次数 \(n\)',2,60,2,16),p('a',r'Pole: real part \(a\)',r'極の実部 \(a\)',-1.5,1.5,0.02,0),p('b',r'Pole: imaginary part \(b\)',r'極の虚部 \(b\)',0.06,1.1,0.02,0.2)])])
