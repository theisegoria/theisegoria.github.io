# Addition by hand: special functions and Sturm-Liouville problems (exec'd by build.py). Labs 3 and 5 are 3D; the drum lives on /linear-waves/.
add_expansion('special-functions','Special functions and Sturm–Liouville: the eigenfunctions physics keeps finding','特殊関数とスツルム・リウヴィル理論：物理が何度も出会う固有関数',r"""Separate the variables in the heat, wave or Schrödinger equation on an interval, a disc or a sphere, and every time the same kind of problem is left over: a second-order equation \(-(p\,y')'+q\,y=\lambda\,w\,y\) on an interval, with a condition at each end. This is a Sturm–Liouville problem. The coefficient \(p>0\) is a stiffness, \(w>0\) a density or weight, and \(\lambda\) is the unknown.

Solutions that satisfy both end conditions exist only for special values \(\lambda_1<\lambda_2<\cdots\to\infty\), the eigenvalues, and the theory says four things about them. They are real and simple. The \(n\)-th eigenfunction \(y_n\) has exactly \(n-1\) zeros inside the interval (Sturm's oscillation theorem). Eigenfunctions for different eigenvalues are orthogonal with the weight, \(\int y_my_n\,w\,dx=0\). And they are complete: any square-integrable function is a convergent series \(f=\sum c_ny_n\) with \(c_n=\int f\,y_n\,w\,dx\big/\int y_n^2\,w\,dx\), convergent in the mean, which is Fourier series in general. For large \(n\) the eigenvalues grow like \(n^2\): \(\sqrt{\lambda_n}\int\sqrt{w/p}\,dx\approx n\pi\).

The special functions of mathematical physics are what this machine produces when the interval or the coefficients are singular at an end. Legendre's equation \(\bigl((1-x^2)y'\bigr)'=-\lambda y\) on \([-1,1]\) has polynomial eigenfunctions exactly when \(\lambda=l(l+1)\); Chebyshev and Hermite polynomials come from other weights; Bessel's equation is the radial part of the Laplacian on a disc, with weight \(r\); spherical harmonics \(Y_l^m\) are the eigenfunctions of the Laplacian on the sphere, eigenvalue \(-l(l+1)\).

The six experiments find eigenvalues by shooting and watch the zeros appear one at a time, expand functions in three families of orthogonal polynomials and read smoothness off the coefficients, turn the spherical harmonics in 3D beside the Bessel functions, pluck a string and read its expansion in eigenfunctions, walk over the Gamma function in the complex plane, and bounce a quantum particle off a mirror with the Airy function.""",r"""熱方程式、波動方程式、シュレーディンガー方程式を、区間、円板、球面の上で変数分離すると、いつも同じ種類の問題が残ります。区間上の 2 階の方程式 \(-(p\,y')'+q\,y=\lambda\,w\,y\) に、両端でそれぞれ条件をつけたものです。これがスツルム・リウヴィル問題です。係数 \(p>0\) は硬さ、\(w>0\) は密度または重みで、\(\lambda\) が未知数です。

両端の条件を満たす解は、特別な値 \(\lambda_1<\lambda_2<\cdots\to\infty\)、つまり固有値に対してだけ存在し、理論はそれについて四つのことを述べます。固有値は実数で単純です。第 \(n\) 固有関数 \(y_n\) は区間の内部にちょうど \(n-1\) 個の零点をもちます（スツルムの振動定理）。異なる固有値の固有関数は重みについて直交し、\(\int y_my_n\,w\,dx=0\) です。そして完全です。2 乗可積分な関数はどれも、\(c_n=\int f\,y_n\,w\,dx\big/\int y_n^2\,w\,dx\) を係数とする級数 \(f=\sum c_ny_n\) として平均収束の意味で表せます。これは一般化されたフーリエ級数です。\(n\) が大きいと固有値は \(n^2\) のように増え、\(\sqrt{\lambda_n}\int\sqrt{w/p}\,dx\approx n\pi\) が成り立ちます。

数理物理の特殊関数は、区間や係数が端で特異になるときに、この仕組みが生み出すものです。\([-1,1]\) 上のルジャンドルの方程式 \(\bigl((1-x^2)y'\bigr)'=-\lambda y\) は、ちょうど \(\lambda=l(l+1)\) のときに多項式の固有関数をもちます。チェビシェフ多項式とエルミート多項式は別の重みから生まれます。ベッセルの方程式は円板上のラプラシアンの動径方向の部分で、重みは \(r\) です。球面調和関数 \(Y_l^m\) は球面上のラプラシアンの固有関数で、固有値は \(-l(l+1)\) です。

六つの実験では、試し打ちで固有値を見つけて零点が一つずつ現れる様子を見たり、関数を三つの直交多項式の族で展開して係数から滑らかさを読み取ったり、球面調和関数を 3D で回してその横でベッセル関数を曲面として見たり、弦をはじいて固有関数展開を読み取ったり、複素平面のガンマ関数の上を歩いたり、エアリー関数で量子的な粒子を鏡ではずませたりできます。""",'analysis','Ordinary differential equations of second order, Fourier series, inner products and orthogonality, partial derivatives and the Laplacian in polar coordinates','2 階の常微分方程式、フーリエ級数、内積と直交性、偏微分と極座標のラプラシアン','NIST · Digital Library of Mathematical Functions (DLMF)','https://dlmf.nist.gov/',[
L('specfn-sturm-shooting','1. Sturm–Liouville problems: eigenvalues by shooting','1. スツルム・リウヴィル問題：試し打ちで固有値を求める',
 r"""A string of density \(\rho(x)\) under unit tension, held at \(x=0\), vibrates in modes \(y(x)\cos(\sqrt\lambda\,t)\) where \(-y''=\lambda\rho(x)\,y\). At \(x=1\) the end may be fixed (\(y=0\)), free (\(y'=0\)) or attached to a spring (\(y'+hy=0\)).

Try: Drag the gold point to shoot by hand, or press the button to watch bisection close in.

Shooting turns the boundary value problem into an initial value problem: start every trial at \(y(0)=0\), \(y'(0)=1\), integrate to \(x=1\), and adjust \(\lambda\) until the far condition holds. The tool that makes this reliable is the Prüfer angle: write \(y=r\sin\theta\), \(y'=k\,r\cos\theta\), and \(\theta\) obeys a first-order equation, increases with \(\lambda\), and passes a multiple of \(\pi\) exactly at each zero of \(y\). So the \(n\)-th eigenvalue is the one where \(\theta(1)\) first reaches its target in the \(n\)-th band, and its eigenfunction has \(n-1\) zeros.

Every second-order eigenproblem on an interval can be brought to this form, so the picture is general: a heavier stretch of string slows the waves there and packs the oscillations closer together, and the law \(\sqrt{\lambda_n}\int_0^1\sqrt\rho\,dx\approx n\pi\) says that for the high modes only the travel time of a wave across the string matters. Change the density and watch the eigenfunctions bunch toward the heavy end; the two matrices show that they stay orthogonal with the weight \(\rho\), and only with it.""",
 r"""張力 1 のもとにある密度 \(\rho(x)\) の弦を \(x=0\) で固定すると、\(-y''=\lambda\rho(x)\,y\) を満たすモード \(y(x)\cos(\sqrt\lambda\,t)\) で振動します。\(x=1\) の端は、固定（\(y=0\)）、自由（\(y'=0\)）、ばねにつながれた状態（\(y'+hy=0\)）のどれかです。

試す：金色の点をドラッグして手で試し打ちするか、ボタンを押して二分法が答えに迫る様子を見てください。

試し打ち法は、境界値問題を初期値問題に変えます。どの試しも \(y(0)=0\)、\(y'(0)=1\) から始めて \(x=1\) まで積分し、遠い端の条件が満たされるまで \(\lambda\) を調整します。これを確実にするのがプリューファー角です。\(y=r\sin\theta\)、\(y'=k\,r\cos\theta\) と書くと、\(\theta\) は 1 階の方程式に従い、\(\lambda\) とともに増え、\(y\) の零点のところでちょうど \(\pi\) の倍数を通過します。したがって第 \(n\) 固有値は、\(\theta(1)\) が第 \(n\) の帯の目標に初めて届く値で、その固有関数は \(n-1\) 個の零点をもちます。

区間上の 2 階の固有値問題はどれもこの形に直せるので、この図は一般的です。弦の重い部分では波が遅くなって振動が詰まり、法則 \(\sqrt{\lambda_n}\int_0^1\sqrt\rho\,dx\approx n\pi\) は、高いモードでは弦を横切る波の所要時間だけが効くことを示しています。密度を変えると、固有関数が重い側に詰まっていく様子が見えます。二つの行列は、固有関数が重み \(\rho\) について、しかもそれについてだけ直交し続けることを示します。""",
 [('String equation','弦の方程式',r"-y''=\lambda\,\rho(x)\,y,\quad y(0)=0"),
  ('Prüfer angle','プリューファー角',r"\begin{aligned}&y=r\sin\theta,\ \ y'=k\,r\cos\theta:\\&\theta'=k\cos^2\theta+\frac{\lambda\rho}{k}\sin^2\theta\end{aligned}"),
  ('Eigenvalue condition','固有値の条件',r"\theta(1;\lambda_n)=(n-1)\pi+\varphi"),
  ('Orthogonality','直交性',r"\int_0^1\rho\,y_my_n\,dx=0\quad(m\ne n)"),
  ('Large eigenvalues','大きい固有値',r"\lambda_n\sim\Bigl(\frac{n\pi}{\int_0^1\!\sqrt\rho\,dx}\Bigr)^2")],
 r"Density \(\rho=(1+x)^{-2}\), both ends fixed. Try \(y=(1+x)^s\): \(-s(s-1)(1+x)^{s-2}=\lambda(1+x)^{s-2}\), so \(s^2-s+\lambda=0\) and \(s=\tfrac12\pm i\mu\) with \(\lambda=\tfrac14+\mu^2\). The real solution vanishing at \(0\) is \(y=\sqrt{1+x}\,\sin(\mu\ln(1+x))\), and \(y(1)=0\) needs \(\mu\ln2=n\pi\). Hence \(\lambda_n=\tfrac14+(n\pi/\ln2)^2\): \(\lambda_1=20.79\), \(\lambda_2=82.42\). The zeros of \(y_n\) sit at \(x=2^{k/n}-1\), \(k=1,\dots,n-1\), crowded toward \(x=0\) where the string is heavy. The asymptotic law with \(\int_0^1\sqrt\rho\,dx=\ln2\) gives \((n\pi/\ln2)^2\), wrong only by the constant \(\tfrac14\).",
 r"密度 \(\rho=(1+x)^{-2}\) で両端を固定します。\(y=(1+x)^s\) を試すと \(-s(s-1)(1+x)^{s-2}=\lambda(1+x)^{s-2}\) なので \(s^2-s+\lambda=0\)、つまり \(\lambda=\tfrac14+\mu^2\) として \(s=\tfrac12\pm i\mu\) です。\(0\) で 0 になる実の解は \(y=\sqrt{1+x}\,\sin(\mu\ln(1+x))\) で、\(y(1)=0\) には \(\mu\ln2=n\pi\) が必要です。したがって \(\lambda_n=\tfrac14+(n\pi/\ln2)^2\) で、\(\lambda_1=20.79\)、\(\lambda_2=82.42\) です。\(y_n\) の零点は \(x=2^{k/n}-1\)（\(k=1,\dots,n-1\)）にあり、弦が重い \(x=0\) の側に詰まっています。\(\int_0^1\sqrt\rho\,dx=\ln2\) を使った漸近則は \((n\pi/\ln2)^2\) を与え、ずれは定数 \(\tfrac14\) だけです。",
 r"Shooting needs a good integrator and a safe bracket: plain bisection on \(y(1)\) can jump from one eigenvalue to another, which is why the angle \(\theta\), monotone in \(\lambda\), is used to count. The spring condition here has \(h\ge0\); with \(h<0\) the lowest eigenvalue can become negative. The orthogonality matrices are computed by quadrature on 400 intervals, so the weighted overlaps are zero only to about \(10^{-7}\).",
 r"試し打ち法には、よい積分法と安全な挟み込みが必要です。\(y(1)\) に単純な二分法を使うと、ある固有値から別の固有値へ飛ぶことがあります。\(\lambda\) について単調な角 \(\theta\) で数えるのはそのためです。ここでのばねの条件は \(h\ge0\) です。\(h<0\) では最低固有値が負になることがあります。直交性の行列は 400 区間の求積で計算しているので、重みつきの重なりが 0 になるのは \(10^{-7}\) 程度までです。",
 'Why does the fourth eigenfunction have exactly three interior zeros?','第 4 固有関数の内部の零点がちょうど 3 個なのはなぜですか？',
 r"The Prüfer angle \(\theta(x)\) starts at \(0\), increases through every multiple of \(\pi\) it reaches (at a zero \(\theta'=k>0\)), and at the fourth eigenvalue ends at \(x=1\) in the band \((3\pi,4\pi]\). It has therefore crossed \(\pi\), \(2\pi\) and \(3\pi\) inside the interval: three zeros.",
 r"プリューファー角 \(\theta(x)\) は \(0\) から始まり、届いた \(\pi\) の倍数はどれも増えながら通過します（零点では \(\theta'=k>0\) です）。第 4 固有値では \(x=1\) で帯 \((3\pi,4\pi]\) に入って終わります。したがって区間の内部で \(\pi\)、\(2\pi\)、\(3\pi\) を横切っていて、零点は 3 個です。",
 [c('dens',r'Density \(\rho(x)\)',r'密度 \(\rho(x)\)',0,2,1,1,[['Uniform','一様'],['Linear ramp','直線的に増加'],['Inverse square','逆 2 乗']]),p('kap',r'Density contrast \(\kappa\)',r'密度の変化 \(\kappa\)',0,4,0.1,2),c('bc',r'End at \(x=1\)',r'\(x=1\) の端',0,2,1,0,[['Fixed','固定'],['Free','自由'],['Spring','ばね']]),p('h',r'Spring constant \(h\)',r'ばね定数 \(h\)',0,10,0.1,2),p('n',r'Mode \(n\)',r'モード \(n\)',1,8,1,3)]),
L('specfn-orthogonal-series','2. Orthogonal polynomials: Legendre, Chebyshev, Hermite','2. 直交多項式：ルジャンドル、チェビシェフ、エルミート',
 r"""Three singular Sturm–Liouville problems have polynomial eigenfunctions. Legendre's \(\bigl((1-x^2)y'\bigr)'+n(n+1)y=0\) on \([-1,1]\) gives \(P_n\), orthogonal with weight \(1\). Chebyshev's \((1-x^2)y''-xy'+n^2y=0\) gives \(T_n(\cos\theta)=\cos n\theta\), orthogonal with weight \(1/\sqrt{1-x^2}\). Hermite's \(y''-2xy'+2ny=0\) on the whole line gives \(H_n\), orthogonal with weight \(e^{-x^2}\), the shapes of the quantum harmonic oscillator.

Try: Drag the five gold points to make your own target, change the basis and the degree, and read the coefficient chart: how fast \(c_k\) falls is how smooth \(f\) is.

Each family has a Rodrigues formula and a three-term recurrence, and each is a complete orthogonal basis, so a function expands as \(f=\sum c_k\varphi_k\) with \(c_k=\int f\varphi_k w\,dx\) in the orthonormal version \(\varphi_k\). The partial sum \(S_N\) is the best approximation of degree \(N\) in the weighted norm, and the error is what the missing coefficients carry: \(\|f-S_N\|_w^2=\sum_{k>N}c_k^2\).

The classical families live on three kinds of interval: a finite one (Legendre and Chebyshev are both Jacobi polynomials), the half line (Laguerre, weight \(e^{-x}\)) and the whole line (Hermite). Gauss quadrature, the most accurate way to integrate against a weight, samples at the zeros of these same polynomials.""",
 r"""三つの特異なスツルム・リウヴィル問題は多項式の固有関数をもちます。\([-1,1]\) 上のルジャンドルの方程式 \(\bigl((1-x^2)y'\bigr)'+n(n+1)y=0\) からは、重み \(1\) で直交する \(P_n\) が得られます。チェビシェフの方程式 \((1-x^2)y''-xy'+n^2y=0\) からは、重み \(1/\sqrt{1-x^2}\) で直交する \(T_n(\cos\theta)=\cos n\theta\) が得られます。実数全体でのエルミートの方程式 \(y''-2xy'+2ny=0\) からは、重み \(e^{-x^2}\) で直交する \(H_n\) が得られ、これは量子調和振動子の形です。

試す：金色の 5 点をドラッグして自分の目標を作り、基底と次数を変えて、係数の図を読んでください。\(c_k\) が減る速さが \(f\) の滑らかさです。

どの族にもロドリゲスの公式と三項漸化式があり、どれも完全な直交基底なので、正規直交化した \(\varphi_k\) を使って関数を \(f=\sum c_k\varphi_k\)、\(c_k=\int f\varphi_k w\,dx\) と展開できます。部分和 \(S_N\) は重みつきノルムでの \(N\) 次の最良近似で、誤差は欠けている係数が担うもの、\(\|f-S_N\|_w^2=\sum_{k>N}c_k^2\) です。

古典的な族が住む区間は三種類です。有限の区間（ルジャンドルもチェビシェフもヤコビ多項式です）、半直線（ラゲール、重み \(e^{-x}\)）、実数全体（エルミート）です。重みつきの積分の最も精度の高い方法であるガウス求積は、これらの多項式の零点で標本をとります。""",
 [('Legendre','ルジャンドル',r"\begin{aligned}&P_n(x)=\frac{1}{2^nn!}\frac{d^n}{dx^n}(x^2-1)^n\\&(n+1)P_{n+1}=(2n+1)xP_n-nP_{n-1}\end{aligned}"),
  ('Chebyshev','チェビシェフ',r"\begin{aligned}&T_n(\cos\theta)=\cos n\theta\\&T_{n+1}=2xT_n-T_{n-1}\end{aligned}"),
  ('Hermite','エルミート',r"\begin{aligned}&H_n=(-1)^ne^{x^2}\frac{d^n}{dx^n}e^{-x^2}\\&H_{n+1}=2xH_n-2nH_{n-1}\end{aligned}"),
  ('Coefficients','係数',r"c_k=\int f\,\varphi_k\,w\,dx"),
  ('Error of the partial sum','部分和の誤差',r"\|f-S_N\|_w^2=\|f\|_w^2-\sum_{k\le N}c_k^2")],
 r"Expand \(f(x)=|x|\) in Legendre polynomials. Odd coefficients vanish. \(a_0=\tfrac12\int_{-1}^1|x|\,dx=\tfrac12\), and \(a_2=\tfrac52\int_{-1}^1|x|\,\tfrac{3x^2-1}{2}\,dx=\tfrac52\cdot\tfrac14=\tfrac58\). So \(S_2=\tfrac12+\tfrac58\cdot\tfrac{3x^2-1}{2}=\tfrac{15x^2+3}{16}\), the parabola closest to \(|x|\) in the mean. Its error: \(\|f\|^2=\int_{-1}^1x^2\,dx=\tfrac23\), the captured part is \(a_0^2\cdot2+a_2^2\cdot\tfrac25=\tfrac12+\tfrac{5}{32}\), so \(\|f-S_2\|^2=\tfrac23-\tfrac{21}{32}=\tfrac{1}{96}\) and \(\|f-S_2\|\approx0.102\).",
 r"\(f(x)=|x|\) をルジャンドル多項式で展開します。奇数番目の係数は 0 です。\(a_0=\tfrac12\int_{-1}^1|x|\,dx=\tfrac12\)、\(a_2=\tfrac52\int_{-1}^1|x|\,\tfrac{3x^2-1}{2}\,dx=\tfrac52\cdot\tfrac14=\tfrac58\) です。したがって \(S_2=\tfrac12+\tfrac58\cdot\tfrac{3x^2-1}{2}=\tfrac{15x^2+3}{16}\) で、これが平均の意味で \(|x|\) に最も近い放物線です。誤差は、\(\|f\|^2=\int_{-1}^1x^2\,dx=\tfrac23\)、とらえた部分が \(a_0^2\cdot2+a_2^2\cdot\tfrac25=\tfrac12+\tfrac{5}{32}\) なので、\(\|f-S_2\|^2=\tfrac23-\tfrac{21}{32}=\tfrac{1}{96}\)、\(\|f-S_2\|\approx0.102\) です。",
 r"Best in the weighted mean is not best everywhere: near a jump the partial sums overshoot by a fixed fraction however large \(N\) is, and the Chebyshev sums, which weight the ends heavily, are much closer to the best uniform approximation than the Legendre sums are. For Hermite, the target is stretched to \([-3,3]\) and held constant outside; coefficients are computed by Gauss–Legendre quadrature on pieces that end at the target's kinks.",
 r"重みつきの平均で最良でも、至るところで最良とは限りません。跳びの近くでは、\(N\) をどれほど大きくしても部分和は一定の割合だけ行き過ぎます。また、端に大きな重みをおくチェビシェフの部分和は、ルジャンドルの部分和よりずっと最良一様近似に近くなります。エルミートでは、目標を \([-3,3]\) に引き伸ばし、その外では一定にしています。係数は、目標の折れ目で区切った各部分でのガウス・ルジャンドル求積で計算しています。",
 'Why must the partial sum never get worse in the weighted norm when a term is added?','項を加えたとき、部分和が重みつきノルムで悪くなることが決してないのはなぜですか？',
 r"Because \(S_N\) is the orthogonal projection of \(f\) onto the polynomials of degree at most \(N\), and that space grows with \(N\). The error is \(\|f\|_w^2-\sum_{k\le N}c_k^2\), and each new term subtracts \(c_{N+1}^2\ge0\).",
 r"\(S_N\) は \(N\) 次以下の多項式の空間への \(f\) の直交射影で、その空間は \(N\) とともに大きくなるからです。誤差は \(\|f\|_w^2-\sum_{k\le N}c_k^2\) で、新しい項はそれぞれ \(c_{N+1}^2\ge0\) を引きます。",
 [c('basis','Basis','基底',0,2,1,0,[['Legendre','ルジャンドル'],['Chebyshev','チェビシェフ'],['Hermite','エルミート']]),c('tgt','Target','目標の関数',0,3,1,0,[['Your curve','あなたの曲線'],['Absolute value','絶対値'],['Step','階段'],['Runge','ルンゲ']]),p('N',r'Degree \(N\)',r'次数 \(N\)',0,40,1,8)]),
L('specfn-harmonics-bessel','3. Spherical harmonics and Bessel functions','3. 球面調和関数とベッセル関数',
 r"""Two special functions come from separating the Laplacian in curved coordinates. On the sphere, \(\Delta_{S^2}Y=-\lambda Y\) separates as \(Y=\Theta(\theta)\cos m\varphi\), and \(\Theta(\theta)\) satisfies the associated Legendre equation. It has a solution regular at both poles only when \(\lambda=l(l+1)\) with \(l\ge m\), the polynomial-type function \(P_l^m(\cos\theta)\): the spherical harmonic \(Y_l^m\) has \(l-m\) nodal circles of latitude and \(m\) nodal great circles, and every \(Y_l^m\) with the same \(l\) shares the eigenvalue \(-l(l+1)\).

Try: Turn the harmonic, drag the probe, then switch to Bessel functions and see \(J_\nu(x)\) as a surface over the order and the argument.

In the plane, polar coordinates give Bessel's equation \(x^2y''+xy'+(x^2-\nu^2)y=0\). It has two solutions: \(J_\nu\), regular at the origin, and \(Y_\nu\), which is not. For large \(x\) both behave like a damped cosine, \(J_m\approx\sqrt{2/\pi x}\cos(x-m\pi/2-\pi/4)\), so their zeros \(j_{mn}\) end up spaced by \(\pi\); for \(x<\nu\) they are not yet oscillating at all.

On \([0,1]\) the functions \(J_m(j_{mn}r)\) are the eigenfunctions of a singular Sturm–Liouville problem with weight \(r\), orthogonal with that weight and no other; they are the radial modes of a circular membrane, which the linear waves page plays as a drum. In quantum mechanics the integer \(l\) is the orbital angular momentum, \(|\mathbf L|^2=\hbar^2l(l+1)\).""",
 r"""曲がった座標でラプラシアンを変数分離すると、二つの特殊関数が現れます。球面上では \(\Delta_{S^2}Y=-\lambda Y\) が \(Y=\Theta(\theta)\cos m\varphi\) と分離し、\(\Theta(\theta)\) はルジャンドルの陪微分方程式を満たします。両極で正則な解をもつのは \(\lambda=l(l+1)\)、\(l\ge m\) のときだけで、その解が \(P_l^m(\cos\theta)\) です。球面調和関数 \(Y_l^m\) には緯線の節円が \(l-m\) 本、節線の大円が \(m\) 本あり、同じ \(l\) の \(Y_l^m\) はすべて固有値 \(-l(l+1)\) を共有します。

試す：調和関数を回してプローブをドラッグし、次にベッセル関数に切り替えて、\(J_\nu(x)\) を次数 \(\nu\) と変数 \(x\) の上の曲面として見てください。

平面では、極座標からベッセルの方程式 \(x^2y''+xy'+(x^2-\nu^2)y=0\) が得られます。解は二つあり、原点で正則な \(J_\nu\) と、そうでない \(Y_\nu\) です。\(x\) が大きいとどちらも減衰する余弦のようにふるまい、\(J_m\approx\sqrt{2/\pi x}\cos(x-m\pi/2-\pi/4)\) なので、零点 \(j_{mn}\) の間隔はやがて \(\pi\) になります。\(x<\nu\) ではまだまったく振動しません。

\([0,1]\) 上の関数 \(J_m(j_{mn}r)\) は、重み \(r\) の特異なスツルム・リウヴィル問題の固有関数で、その重みについてだけ直交します。これらは円形の膜の動径方向のモードで、線形波動のページでは太鼓として鳴らしています。量子力学では整数 \(l\) は軌道角運動量で、\(|\mathbf L|^2=\hbar^2l(l+1)\) です。""",
 [('Spherical harmonics','球面調和関数',r"\begin{aligned}&\Delta_{S^2}Y_l^m=-l(l+1)\,Y_l^m\\&Y_l^m\propto P_l^m(\cos\theta)\cos m\varphi\end{aligned}"),
  ("Bessel's equation",'ベッセルの方程式',r"x^2y''+xy'+(x^2-\nu^2)y=0:\ J_\nu,\ Y_\nu"),
  ('Integral and asymptotic form','積分表示と漸近形',r"\begin{aligned}J_m(x)&=\frac1{2\pi}\int_0^{2\pi}\cos(m\tau-x\sin\tau)\,d\tau\\&\sim\sqrt{\frac{2}{\pi x}}\cos\Bigl(x-\frac{m\pi}2-\frac\pi4\Bigr)\end{aligned}"),
  ('Orthogonality','直交性',r"\begin{aligned}&\int_0^1J_m(j_{ma}r)J_m(j_{mb}r)\,r\,dr\\&\quad{}=\frac{\delta_{ab}}2J_{m+1}(j_{ma})^2\end{aligned}")],
 r"For \(J_0\) the asymptotic form predicts zeros where \(x-\pi/4=(n-\tfrac12)\pi\), that is \(x=(n-\tfrac14)\pi\): \(2.356\), \(5.498\), \(8.639\). The true zeros are \(2.405\), \(5.520\), \(8.654\), and the error \(0.049\), \(0.022\), \(0.015\) shrinks like \(1/(8x)\), the next term of McMahon's expansion. For the sphere, \(Y_3^1\propto P_3^1(\cos\theta)\cos\varphi\) with \(P_3^1(x)=\tfrac32(5x^2-1)\sqrt{1-x^2}\): its polar factor vanishes where \(\cos^2\theta=\tfrac15\), \(\theta=63.4^\circ\) and \(116.6^\circ\), two nodal latitudes, plus the great circle \(\varphi=\pm90^\circ\); the sphere is cut into \(3\times2=6\) regions of alternating sign.",
 r"\(J_0\) の漸近形は、\(x-\pi/4=(n-\tfrac12)\pi\)、つまり \(x=(n-\tfrac14)\pi\) に零点を予測します。\(2.356\)、\(5.498\)、\(8.639\) です。真の零点は \(2.405\)、\(5.520\)、\(8.654\) で、誤差 \(0.049\)、\(0.022\)、\(0.015\) は、マクマホンの展開の次の項 \(1/(8x)\) のように小さくなります。球面では \(Y_3^1\propto P_3^1(\cos\theta)\cos\varphi\)、\(P_3^1(x)=\tfrac32(5x^2-1)\sqrt{1-x^2}\) です。極角方向の因子は \(\cos^2\theta=\tfrac15\)、つまり \(\theta=63.4^\circ\) と \(116.6^\circ\) で 0 になり、緯線の節円が 2 本、それに大円 \(\varphi=\pm90^\circ\) が加わります。球面は符号が交互に変わる \(3\times2=6\) 個の領域に分かれます。",
 r"The spherical harmonics here are the real ones, \(\cos m\varphi\) only; the \(\sin m\varphi\) versions are the same shapes turned by \(\pi/2m\), and the complex \(Y_l^m\propto e^{im\varphi}\) of quantum mechanics are their combinations. The lobe picture \(r=|Y|\) shows the angular function, not a probability cloud. \(J_\nu\) for non-integer \(\nu\) is computed from its power series, accurate to about \(10^{-9}\) on this range; \(Y_m\) goes to \(-\infty\) at the origin and is cut off below \(-1.15\).",
 r"ここでの球面調和関数は \(\cos m\varphi\) だけの実のものです。\(\sin m\varphi\) の版は同じ形を \(\pi/2m\) だけ回したもので、量子力学の複素の \(Y_l^m\propto e^{im\varphi}\) はそれらの組み合わせです。花びらの図 \(r=|Y|\) は角度の関数を表すもので、確率の雲ではありません。非整数の \(\nu\) の \(J_\nu\) はべき級数から計算していて、この範囲での精度は約 \(10^{-9}\) です。\(Y_m\) は原点で \(-\infty\) に向かうので、\(-1.15\) より下は切っています。",
 'Why do the zeros of every Bessel function end up spaced by almost exactly pi?','どのベッセル関数でも、零点の間隔がやがてほぼちょうど π になるのはなぜですか？',
 r"With \(y=u/\sqrt x\), Bessel's equation becomes \(u''+\bigl(1-(\nu^2-\tfrac14)/x^2\bigr)u=0\). For large \(x\) the correction dies away and \(u''+u\approx0\), whose solutions are \(\sin\) and \(\cos\) with zeros \(\pi\) apart.",
 r"\(y=u/\sqrt x\) とおくと、ベッセルの方程式は \(u''+\bigl(1-(\nu^2-\tfrac14)/x^2\bigr)u=0\) になります。\(x\) が大きいと補正項は消えて \(u''+u\approx0\) となり、その解は零点の間隔が \(\pi\) の \(\sin\) と \(\cos\) です。",
 [c('kind','Functions','関数',0,1,1,0,[['Spherical harmonics','球面調和関数'],['Bessel functions','ベッセル関数']]),p('l',r'Degree \(l\) (sphere)',r'次数 \(l\)（球面）',0,6,1,3),p('m',r'Order \(m\)',r'位数 \(m\)',0,6,1,1),p('xq',r'Point \(x\) (Bessel)',r'点 \(x\)（ベッセル）',0.5,20,0.1,8)]),
L('specfn-plucked-string','4. Eigenfunction expansion: the plucked string','4. 固有関数展開：はじいた弦',
 r"""The simplest Sturm–Liouville problem, \(-y''=\lambda y\) with \(y(0)=y(1)=0\), has eigenfunctions \(\sin(n\pi x)\) and eigenvalues \((n\pi)^2\), and it is the whole story of a vibrating string. A string of unit length, tension and density obeys \(u_{tt}=u_{xx}\).

Try: Drag the plucking point, add modes, and press release.

Pull it into a shape \(f(x)\) and let go: each eigenfunction is a standing wave that keeps its shape and oscillates as \(\cos(n\pi t)\), so \(u(x,t)=\sum b_n\sin(n\pi x)\cos(n\pi t)\), where completeness and orthogonality give the coefficients \(b_n=2\int_0^1 f(x)\sin(n\pi x)\,dx\). The \(n\)-th mode sounds at \(n\) times the fundamental, so the \(b_n\) are the loudness of the harmonics, the timbre.

Pluck at \(a\) and \(b_n\propto\sin(n\pi a)/n^2\): every harmonic with a node at the plucking point is missing, which is why a guitarist plucking at the middle gets a hollow sound with no even harmonics. How fast \(b_n\) decays is how smooth the shape is: \(n^{-1}\) for a jump, \(n^{-2}\) for a kink, \(n^{-3}\) for a jump in curvature. The same sum is d'Alembert's two traveling copies, \(\tfrac12\bigl(F(x-t)+F(x+t)\bigr)\).""",
 r"""最も簡単なスツルム・リウヴィル問題、\(y(0)=y(1)=0\) のもとでの \(-y''=\lambda y\) は、固有関数 \(\sin(n\pi x)\) と固有値 \((n\pi)^2\) をもち、これが振動する弦のすべてです。長さ、張力、密度がどれも 1 の弦は \(u_{tt}=u_{xx}\) に従います。

試す：はじく位置をドラッグし、モードを加え、弦を放してみてください。

弦を形 \(f(x)\) に引いて放すと、各固有関数は形を保ったまま \(\cos(n\pi t)\) で振動する定在波になるので、\(u(x,t)=\sum b_n\sin(n\pi x)\cos(n\pi t)\) です。係数は完全性と直交性から \(b_n=2\int_0^1 f(x)\sin(n\pi x)\,dx\) と決まります。第 \(n\) モードは基本音の \(n\) 倍の高さで鳴るので、\(b_n\) は倍音の大きさ、つまり音色です。

位置 \(a\) ではじくと \(b_n\propto\sin(n\pi a)/n^2\) となり、はじいた点に節をもつ倍音はすべて欠けます。ギターの弦を真ん中ではじくと偶数倍音のないうつろな音になるのはそのためです。\(b_n\) の減り方は形の滑らかさで、跳びなら \(n^{-1}\)、折れ目なら \(n^{-2}\)、曲率の跳びなら \(n^{-3}\) です。同じ和は、ダランベールの二つの進行するコピー \(\tfrac12\bigl(F(x-t)+F(x+t)\bigr)\) でもあります。""",
 [('Wave equation','波動方程式',r"\begin{aligned}&u_{tt}=u_{xx}\\&u(0,t)=u(1,t)=0\end{aligned}"),
  ('Sum of modes','モードの和',r"u(x,t)=\sum_{n\ge1}b_n\sin(n\pi x)\cos(n\pi t)"),
  ('Coefficients','係数',r"b_n=2\int_0^1f(x)\sin(n\pi x)\,dx"),
  ('Plucked shape','はじいた形',r"\text{pluck at }a:\ b_n=\frac{2\sin(n\pi a)}{n^2\pi^2a(1-a)}"),
  ('Energy','エネルギー',r"\tfrac12\int_0^1f'^2\,dx=\sum_{n\ge1}\frac{(n\pi b_n)^2}{4}")],
 r"Pluck at \(a=\tfrac13\) to height \(1\). Then \(a(1-a)=\tfrac29\) and \(b_n=9\sin(n\pi/3)/(n^2\pi^2)\). So \(b_1=9\cdot\tfrac{\sqrt3}{2}/\pi^2\approx0.790\), \(b_2=9\cdot\tfrac{\sqrt3}{2}/(4\pi^2)\approx0.197\), and \(b_3=0\): the third, sixth, ninth harmonics are silent. The energy is \(\tfrac12\int f'^2\,dx=\tfrac12\bigl(\tfrac1a+\tfrac1{1-a}\bigr)=\tfrac94\); the fundamental alone carries \((\pi b_1)^2/4\approx1.539\), which is \(68\%\) of it, and the first two modes \(85\%\).",
 r"高さ \(1\) まで \(a=\tfrac13\) ではじきます。\(a(1-a)=\tfrac29\) なので \(b_n=9\sin(n\pi/3)/(n^2\pi^2)\) です。したがって \(b_1=9\cdot\tfrac{\sqrt3}{2}/\pi^2\approx0.790\)、\(b_2=9\cdot\tfrac{\sqrt3}{2}/(4\pi^2)\approx0.197\)、そして \(b_3=0\) で、第 3、第 6、第 9 倍音は鳴りません。エネルギーは \(\tfrac12\int f'^2\,dx=\tfrac12\bigl(\tfrac1a+\tfrac1{1-a}\bigr)=\tfrac94\) で、基本音だけで \((\pi b_1)^2/4\approx1.539\)、つまりその \(68\%\) を担い、最初の二つのモードで \(85\%\) です。",
 r"This is the ideal string: no stiffness, no damping, small slopes. A real string's stiffness raises the high harmonics slightly sharp, damping removes them first, and the finger rounds the kink, so a real pluck has fewer high harmonics than \(n^{-2}\) predicts. The block shape is a displacement with jumps, which no real string can hold; it is here to show the Gibbs overshoot and an infinite energy.",
 r"これは理想的な弦です。硬さも減衰もなく、傾きは小さいとしています。実際の弦では硬さのために高い倍音がわずかに高くずれ、減衰は高い倍音から先に消し、指が折れ目を丸めるので、実際のはじきの高い倍音は \(n^{-2}\) の予測より少なくなります。箱形は跳びのある変位で、本物の弦では保てません。ギブスの行き過ぎと無限大のエネルギーを見せるために置いています。",
 'Why does plucking exactly at the middle of a string silence every even harmonic?','弦のちょうど真ん中ではじくと、偶数倍音がすべて鳴らなくなるのはなぜですか？',
 r"The coefficient of the \(n\)-th mode is proportional to \(\sin(n\pi a)\), the value of that mode's shape at the plucking point. At \(a=\tfrac12\), \(\sin(n\pi/2)=0\) for every even \(n\): each even mode has a node at the middle, so a pull applied there does not excite it.",
 r"第 \(n\) モードの係数は \(\sin(n\pi a)\)、つまりはじいた点でのそのモードの形の値に比例します。\(a=\tfrac12\) では、偶数の \(n\) すべてについて \(\sin(n\pi/2)=0\) です。偶数番目のモードはどれも真ん中に節があるので、そこを引いても励起されません。",
 [c('kind','Initial shape','初期の形',0,2,1,0,[['Plucked','はじく'],['Block','箱形'],['Smooth bump','滑らかなこぶ']]),p('a',r'Position \(a\)',r'位置 \(a\)',0.05,0.95,0.01,0.3),p('N',r'Modes \(N\)',r'モードの数 \(N\)',1,60,1,8),p('t',r'Time \(t\)',r'時刻 \(t\)',0,2,0.01,0)]),
L('specfn-gamma','5. The Gamma function in the complex plane','5. 複素平面のガンマ関数',
 r"""The factorial \(n!\) has a smooth extension, Euler's \(\Gamma(z)=\int_0^\infty t^{z-1}e^{-t}\,dt\), which converges for \(\operatorname{Re}z>0\). Integrating by parts gives \(\Gamma(z+1)=z\,\Gamma(z)\), and with \(\Gamma(1)=1\) that makes \(\Gamma(n+1)=n!\).

Try: Drag the point over the surface or the phase portrait beside it.

The same recurrence, run backward as \(\Gamma(z)=\Gamma(z+1)/z\), extends \(\Gamma\) to the whole plane except \(0,-1,-2,\dots\), where it has simple poles with residues \((-1)^k/k!\). The surface \(|\Gamma(x+iy)|\) is the relief that Jahnke and Emde drew by hand for their tables of functions: a ridge rising along the positive real axis like the factorials, a row of towers on the poles, and a valley between them that sinks fast in the imaginary direction.

Two exact formulas tie the halves of the plane together. Euler's reflection formula \(\Gamma(z)\Gamma(1-z)=\pi/\sin\pi z\) puts the poles at the zeros of \(\sin\pi z\) and gives \(\Gamma(\tfrac12)=\sqrt\pi\). On the imaginary axis it becomes \(|\Gamma(iy)|^2=\pi/(y\sinh\pi y)\). For large \(|z|\), away from the negative real axis, Stirling's formula \(\Gamma(z)\approx\sqrt{2\pi/z}\,(z/e)^z\) takes over. \(\Gamma\) has no zeros at all, so \(1/\Gamma\) is entire, which is why it, not \(\Gamma\), appears in the series for Bessel functions.""",
 r"""階乗 \(n!\) には滑らかな拡張があります。オイラーの \(\Gamma(z)=\int_0^\infty t^{z-1}e^{-t}\,dt\) で、\(\operatorname{Re}z>0\) で収束します。部分積分により \(\Gamma(z+1)=z\,\Gamma(z)\) が得られ、\(\Gamma(1)=1\) とあわせて \(\Gamma(n+1)=n!\) となります。

試す：曲面の上か、横の位相の図の上で点をドラッグしてください。

同じ漸化式を \(\Gamma(z)=\Gamma(z+1)/z\) と逆向きに使うと、\(\Gamma\) は \(0,-1,-2,\dots\) を除く平面全体に延び、そこでは留数 \((-1)^k/k!\) の単純な極をもちます。曲面 \(|\Gamma(x+iy)|\) は、ヤーンケとエムデが関数表のために手で描いた起伏の図そのものです。正の実軸に沿って階乗のように立ち上がる尾根、極の上に並ぶ塔、そしてそのあいだで虚軸方向に急に沈む谷があります。

二つの厳密な公式が平面の左右を結びます。オイラーの反転公式 \(\Gamma(z)\Gamma(1-z)=\pi/\sin\pi z\) は極を \(\sin\pi z\) の零点に置き、\(\Gamma(\tfrac12)=\sqrt\pi\) を与えます。虚軸上ではこれが \(|\Gamma(iy)|^2=\pi/(y\sinh\pi y)\) になります。\(|z|\) が大きく、負の実軸から離れたところではスターリングの公式 \(\Gamma(z)\approx\sqrt{2\pi/z}\,(z/e)^z\) が支配します。\(\Gamma\) には零点がまったくないので \(1/\Gamma\) は整関数で、ベッセル関数の級数に \(\Gamma\) ではなく \(1/\Gamma\) が現れるのはそのためです。""",
 [('Definition','定義',r"\Gamma(z)=\int_0^\infty t^{z-1}e^{-t}\,dt\quad(\operatorname{Re}z>0)"),
  ('Recurrence and factorial','漸化式と階乗',r"\begin{aligned}\Gamma(z+1)&=z\,\Gamma(z)\\\Gamma(n+1)&=n!\end{aligned}"),
  ('Reflection formula','反転公式',r"\Gamma(z)\,\Gamma(1-z)=\frac{\pi}{\sin\pi z}"),
  ('On the imaginary axis','虚軸上の大きさ',r"|\Gamma(iy)|^2=\frac{\pi}{y\sinh\pi y}"),
  ("Stirling's formula",'スターリングの公式',r"\Gamma(z)\sim\sqrt{\frac{2\pi}{z}}\Bigl(\frac ze\Bigr)^z")],
 r"Find \(\Gamma(-\tfrac32)\). Run the recurrence backward: \(\Gamma(-\tfrac12)=\Gamma(\tfrac12)/(-\tfrac12)=-2\sqrt\pi\approx-3.545\), then \(\Gamma(-\tfrac32)=\Gamma(-\tfrac12)/(-\tfrac32)=\tfrac43\sqrt\pi\approx2.363\). Check with reflection at \(z=-\tfrac32\): \(\Gamma(1-z)=\Gamma(\tfrac52)=\tfrac34\sqrt\pi\) and \(\sin(-\tfrac{3\pi}2)=1\), so \(\Gamma(-\tfrac32)=\pi/(\tfrac34\sqrt\pi)=\tfrac43\sqrt\pi\). The signs alternate between the poles: \(\Gamma\) is positive on \((-2,-1)\), negative on \((-1,0)\).",
 r"\(\Gamma(-\tfrac32)\) を求めます。漸化式を逆に使うと、\(\Gamma(-\tfrac12)=\Gamma(\tfrac12)/(-\tfrac12)=-2\sqrt\pi\approx-3.545\)、続いて \(\Gamma(-\tfrac32)=\Gamma(-\tfrac12)/(-\tfrac32)=\tfrac43\sqrt\pi\approx2.363\) です。\(z=-\tfrac32\) での反転公式で確かめます。\(\Gamma(1-z)=\Gamma(\tfrac52)=\tfrac34\sqrt\pi\)、\(\sin(-\tfrac{3\pi}2)=1\) なので、\(\Gamma(-\tfrac32)=\pi/(\tfrac34\sqrt\pi)=\tfrac43\sqrt\pi\) です。極と極のあいだで符号は交互に変わり、\(\Gamma\) は \((-2,-1)\) で正、\((-1,0)\) で負です。",
 r"Values come from Lanczos's approximation with the reflection formula, accurate to about \(10^{-13}\) relative; the surface is cut flat at height \(6\), so the towers are really infinitely tall. Stirling's formula is asymptotic, not convergent: it improves as \(|z|\) grows but fails near the negative real axis, where the poles sit.",
 r"値は、反転公式を組み合わせたランチョスの近似から計算していて、相対精度は約 \(10^{-13}\) です。曲面は高さ \(6\) で平らに切ってあり、塔の本当の高さは無限大です。スターリングの公式は収束級数ではなく漸近公式で、\(|z|\) が大きくなるほどよくなりますが、極の並ぶ負の実軸の近くでは使えません。",
 'Why does the Gamma function have no zeros anywhere?','ガンマ関数が複素平面のどこにも零点をもたないのはなぜですか？',
 r"The reflection formula \(\Gamma(z)\Gamma(1-z)=\pi/\sin\pi z\) has a right side that is never zero. If \(\Gamma(z_0)=0\), the left side would vanish unless \(\Gamma(1-z_0)\) were infinite, which happens only when \(1-z_0\) is \(0,-1,-2,\dots\), that is when \(z_0\) is a positive integer; but there \(\Gamma(z_0)=(z_0-1)!\) is not zero.",
 r"反転公式 \(\Gamma(z)\Gamma(1-z)=\pi/\sin\pi z\) の右辺は決して 0 になりません。もし \(\Gamma(z_0)=0\) なら、\(\Gamma(1-z_0)\) が無限大でない限り左辺は 0 になります。\(\Gamma(1-z_0)\) が無限大になるのは \(1-z_0\) が \(0,-1,-2,\dots\)、つまり \(z_0\) が正の整数のときだけですが、そこでは \(\Gamma(z_0)=(z_0-1)!\) は 0 ではありません。",
 [c('view','Function','関数',0,1,1,0,[['Gamma','ガンマ'],['Reciprocal','逆数']]),p('zx',r'\(\operatorname{Re}z\)',r'\(\operatorname{Re}z\)',-4.5,4.5,0.05,1.5),p('zy',r'\(\operatorname{Im}z\)',r'\(\operatorname{Im}z\)',-3,3,0.05,1)]),
L('specfn-airy','6. Airy functions: the turning point and the quantum bouncer','6. エアリー関数：転回点と量子バウンサー',
 r"""Airy's equation \(y''=xy\) is the simplest equation that changes character: for \(x<0\) the solutions oscillate, for \(x>0\) they grow or decay exponentially, and the switch happens at the turning point \(x=0\). Its decaying solution \(\operatorname{Ai}(x)\) is what every Schrödinger wavefunction looks like near a classical turning point, which is why it appears in rainbows, caustics and the WKB connection formulas.

Try: Drag the energy until the wavefunction reaches zero at the mirror, at height \(0\).

Far from the turning point the WKB forms \(\operatorname{Ai}(-s)\approx\pi^{-1/2}s^{-1/4}\sin(\tfrac23s^{3/2}+\tfrac\pi4)\) and \(\operatorname{Ai}(s)\approx e^{-2s^{3/2}/3}/(2\sqrt\pi\,s^{1/4})\) are excellent, but both blow up at \(s=0\), and \(\operatorname{Ai}\) is the exact bridge between them.

A clean physical case is the quantum bouncer: a particle above a mirror in gravity, \(-\tfrac{\hbar^2}{2m}\psi''+mgz\,\psi=E\psi\). Measuring height in \(\ell_0=(\hbar^2/2m^2g)^{1/3}\) and energy in \(mg\ell_0\) turns it into \(\psi''=(z-E)\psi\), solved by \(\psi=\operatorname{Ai}(z-E)\). The mirror demands \(\psi(0)=\operatorname{Ai}(-E)=0\), so the levels are \(E_n=-a_n\), the zeros of \(\operatorname{Ai}\) with their signs flipped; their spacing shrinks as \(n\) grows, where in a box it widens. For neutrons \(\ell_0=5.87\,\mu\text{m}\), and these levels were observed at the Institut Laue–Langevin in 2002.""",
 r"""エアリーの方程式 \(y''=xy\) は、性質が切り替わる最も簡単な方程式です。\(x<0\) では解は振動し、\(x>0\) では指数関数的に増えるか減り、切り替わりは転回点 \(x=0\) で起こります。減衰する解 \(\operatorname{Ai}(x)\) は、古典的な転回点の近くでのあらゆるシュレーディンガー波動関数の姿で、虹や火線、WKB の接続公式に現れるのはそのためです。

試す：波動関数が高さ \(0\) の鏡のところでちょうど0になるまで、エネルギーをドラッグしてください。

転回点から遠いところでは WKB の形 \(\operatorname{Ai}(-s)\approx\pi^{-1/2}s^{-1/4}\sin(\tfrac23s^{3/2}+\tfrac\pi4)\) と \(\operatorname{Ai}(s)\approx e^{-2s^{3/2}/3}/(2\sqrt\pi\,s^{1/4})\) は非常によい近似ですが、どちらも \(s=0\) で発散し、\(\operatorname{Ai}\) がその二つを厳密につなぎます。

わかりやすい物理の例は量子バウンサー、つまり重力のもとで鏡の上にある粒子 \(-\tfrac{\hbar^2}{2m}\psi''+mgz\,\psi=E\psi\) です。高さを \(\ell_0=(\hbar^2/2m^2g)^{1/3}\)、エネルギーを \(mg\ell_0\) で測ると \(\psi''=(z-E)\psi\) になり、解は \(\psi=\operatorname{Ai}(z-E)\) です。鏡は \(\psi(0)=\operatorname{Ai}(-E)=0\) を要求するので、準位は \(\operatorname{Ai}\) の零点の符号を変えた \(E_n=-a_n\) です。間隔は、\(n\) とともに広がる箱の中とは逆に、だんだん縮みます。中性子では \(\ell_0=5.87\,\mu\text{m}\) で、これらの準位は 2002 年にラウエ・ランジュバン研究所で観測されました。""",
 [("Airy's equation",'エアリーの方程式',r"y''=xy:\ \operatorname{Ai},\ \operatorname{Bi}"),
  ('Far from the turning point','転回点から遠いところ',r"\begin{aligned}\operatorname{Ai}(-s)&\approx\frac{\sin\bigl(\tfrac23s^{3/2}+\tfrac\pi4\bigr)}{\sqrt\pi\,s^{1/4}}\\\operatorname{Ai}(s)&\approx\frac{e^{-2s^{3/2}/3}}{2\sqrt\pi\,s^{1/4}}\quad(s\to\infty)\end{aligned}"),
  ('Bouncer levels','バウンサーの準位',r"\begin{aligned}&\psi''=(z-E)\,\psi,\ \ \psi(0)=0:\\&\quad\ E_n=-a_n\approx\Bigl(\frac{3\pi}{2}\bigl(n-\tfrac14\bigr)\Bigr)^{2/3}\end{aligned}"),
  ('Length unit','長さの単位',r"\ell_0=\Bigl(\frac{\hbar^2}{2m^2g}\Bigr)^{1/3}")],
 r"For the neutron, \(\hbar=1.0546\times10^{-34}\,\text{J s}\), \(m=1.6749\times10^{-27}\,\text{kg}\), \(g=9.807\,\text{m/s}^2\) give \(\ell_0=5.87\,\mu\text{m}\) and \(mg\ell_0=9.64\times10^{-32}\,\text{J}=0.602\,\text{peV}\). The first zero is \(a_1=-2.3381\), so \(E_1=2.338\,mg\ell_0=1.41\,\text{peV}\) and the neutron's classical turning height is \(2.338\,\ell_0=13.7\,\mu\text{m}\). The WKB rule gives \(\bigl(\tfrac{3\pi}{2}\cdot\tfrac34\bigr)^{2/3}=2.320\), only \(0.8\%\) low even for the ground state.",
 r"中性子では \(\hbar=1.0546\times10^{-34}\,\text{J s}\)、\(m=1.6749\times10^{-27}\,\text{kg}\)、\(g=9.807\,\text{m/s}^2\) から \(\ell_0=5.87\,\mu\text{m}\)、\(mg\ell_0=9.64\times10^{-32}\,\text{J}=0.602\,\text{peV}\) です。最初の零点は \(a_1=-2.3381\) なので \(E_1=2.338\,mg\ell_0=1.41\,\text{peV}\) で、中性子の古典的な折り返しの高さは \(2.338\,\ell_0=13.7\,\mu\text{m}\) です。WKB の規則は \(\bigl(\tfrac{3\pi}{2}\cdot\tfrac34\bigr)^{2/3}=2.320\) を与え、基底状態でさえ \(0.8\%\) 低いだけです。",
 r"The mirror is taken as a perfectly hard wall and gravity as uniform; real neutron mirrors have a finite Fermi potential, which shifts the levels very slightly. \(\operatorname{Ai}\) here is integrated numerically from its asymptotic series and agrees with tabulated values to about \(10^{-10}\). The amplitude of \(\psi\) on the left is scaled to fit the picture.",
 r"鏡は完全に硬い壁、重力は一様としています。実際の中性子の鏡には有限のフェルミ・ポテンシャルがあり、準位はごくわずかにずれます。ここでの \(\operatorname{Ai}\) は漸近級数から数値積分したもので、数表の値と約 \(10^{-10}\) まで一致します。左の図の \(\psi\) の振幅は図に収まるように拡大縮小しています。",
 'Why are the quantum bouncer levels closer together as the energy rises, unlike a particle in a box?','量子バウンサーの準位が、箱の中の粒子とは違って、エネルギーが上がるほど詰まっていくのはなぜですか？',
 r"A higher energy lets the particle rise higher, so the classically allowed region \(0<z<E\) grows with \(E\). The Bohr–Sommerfeld rule fixes the action \(\int_0^E\sqrt{E-z}\,dz=\tfrac23E^{3/2}\) at about \((n-\tfrac14)\pi\), so \(E_n\propto n^{2/3}\), whose steps shrink. In a box the width is fixed and \(E_n\propto n^2\).",
 r"エネルギーが高いほど粒子は高く上がれるので、古典的に許される領域 \(0<z<E\) は \(E\) とともに広がります。ボーア・ゾンマーフェルトの規則は作用 \(\int_0^E\sqrt{E-z}\,dz=\tfrac23E^{3/2}\) をおよそ \((n-\tfrac14)\pi\) に固定するので \(E_n\propto n^{2/3}\) となり、その間隔は縮みます。箱では幅が一定で \(E_n\propto n^2\) です。",
 [p('E',r'Energy \(E\)',r'エネルギー \(E\)',0.2,10,0.01,3.2),c('wkb','Approximation','近似',0,1,1,1,[['Exact only','厳密解のみ'],['With WKB','WKB も表示']])])])
