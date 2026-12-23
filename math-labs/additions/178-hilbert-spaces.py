# Addition by hand: Hilbert spaces and compact operators (exec'd by build.py). Lab 2 is 3D.
add_expansion('hilbert-spaces','Hilbert spaces and compact operators: the spectral theorem in infinite dimensions','ヒルベルト空間とコンパクト作用素：無限次元のスペクトル定理',r"""A Hilbert space is a complete inner-product space, the setting in which the geometry of the plane, with orthogonal projection, Pythagoras and coordinates in an orthonormal basis, carries over to infinitely many dimensions. The square-integrable functions \(L^2\) with \(\langle f,g\rangle=\int f\bar g\) and the square-summable sequences \(\ell^2\) are the models, and every separable infinite-dimensional Hilbert space is isometric to \(\ell^2\): choose an orthonormal basis and send each vector to its sequence of coefficients. The closest point of a closed subspace is the orthogonal projection, which is why least squares, Fourier series and the finite element method all work.

Three facts separate this setting from linear algebra. Bases are infinite, so a vector is a convergent series and its coefficients must be square-summable (Bessel, Parseval, Riesz–Fischer). Bounded sequences need not have convergent subsequences, since the closed unit ball is not compact, and weak convergence takes their place.

And the spectral theorem survives only for special operators: a compact self-adjoint operator is diagonal in an orthonormal basis, with real eigenvalues that can accumulate only at \(0\). Integral operators with square-integrable kernels are compact, and this theorem is behind the eigenfunction expansions of Sturm–Liouville problems, the Karhunen–Loève expansion of random processes and the normal modes of vibrating systems.

The experiments project functions onto Fourier, Legendre and Haar bases and watch Bessel's inequality become Parseval's identity, diagonalize a discretized integral operator and watch its eigenvalues settle onto \(1/(k\pi)^2\) while Mercer's expansion rebuilds the kernel in three dimensions, and follow the orthonormal sequence \(\sqrt2\sin(n\pi x)\), which converges weakly to \(0\) but keeps norm \(1\).""",r"""ヒルベルト空間とは完備な内積空間のことで、直交射影、ピタゴラスの定理、正規直交基底での座標といった平面の幾何が、そのまま無限次元へ持ち込まれる舞台です。\(\langle f,g\rangle=\int f\bar g\) を内積とする 2 乗可積分関数の空間 \(L^2\) と、2 乗総和可能な数列の空間 \(\ell^2\) がその模型で、可分な無限次元ヒルベルト空間はすべて \(\ell^2\) と等長です。正規直交基底を選び、各ベクトルをその係数の列へ送ればよいからです。閉部分空間の中の最も近い点は直交射影で与えられ、最小二乗法、フーリエ級数、有限要素法が機能するのはこのためです。

線形代数との違いは 3 つあります。基底は無限個なので、ベクトルは収束する級数で表され、その係数は 2 乗総和可能でなければなりません（ベッセル、パーセバル、リース–フィッシャー）。閉単位球はコンパクトでないので、有界な列が収束する部分列をもつとは限らず、その役割を弱収束が担います。

そしてスペクトル定理は特別な作用素でしか生き残りません。コンパクトな自己共役作用素は正規直交基底で対角化され、その実固有値が集積できるのは \(0\) だけです。2 乗可積分な核をもつ積分作用素はコンパクトで、この定理はスチュルム–リウヴィル問題の固有関数展開、確率過程のカルーネン–レーヴェ展開、振動系の基準振動の背後にあります。

ここでの実験では、関数をフーリエ、ルジャンドル、ハールの基底に射影してベッセルの不等式がパーセバルの等式になるのを見て、離散化した積分作用素を対角化して固有値が \(1/(k\pi)^2\) に落ち着き、マーサー展開が 3 次元で核を組み立て直すのを見て、弱収束で \(0\) に近づくのにノルムは \(1\) のままである正規直交列 \(\sqrt2\sin(n\pi x)\) を追います。""",'analysis',r'Inner products and orthogonality; the Lebesgue integral and \(L^2\); Fourier series; normed spaces and bounded linear operators; eigenvalues of symmetric matrices',r'内積と直交性、ルベーグ積分と \(L^2\)、フーリエ級数、ノルム空間と有界線形作用素、対称行列の固有値','MIT OpenCourseWare · 18.102 Introduction to Functional Analysis (R. Melrose)','https://ocw.mit.edu/courses/18-102-introduction-to-functional-analysis-spring-2021/',[
L('hs-parseval','1. Orthonormal bases: Bessel, Parseval and three ways to converge','1. 正規直交基底：ベッセル、パーセバル、3 通りの収束',
 r"""An orthonormal family \(e_0,e_1,\dots\) in a Hilbert space \(H\) gives every vector coordinates \(c_j=\langle f,e_j\rangle\). The closest point to \(f\) in the span of \(e_0,\dots,e_{N-1}\) is the orthogonal projection \(P_Nf=\sum_{j<N}c_je_j\), and since \(f-P_Nf\) is orthogonal to that span, Pythagoras gives \(\|f\|^2=\sum_{j<N}|c_j|^2+\|f-P_Nf\|^2\).

Try: Drag the knots of \(f\) to draw your own polygon, and drag the gold point along the residual curve to change \(N\).

So the coefficients can never carry more energy than \(f\) has: this is Bessel's inequality \(\sum_j|c_j|^2\le\|f\|^2\). Because the family is orthonormal, adding \(e_N\) leaves the earlier coefficients unchanged, which is what makes orthogonal expansions so convenient.

The family is complete, an orthonormal basis, exactly when the residual tends to zero for every \(f\), and then Bessel becomes Parseval's identity \(\sum_j|c_j|^2=\|f\|^2\). Completeness of the space works in the other direction: by the Riesz–Fischer theorem every square-summable sequence is the coefficient sequence of some \(f\in L^2\), so \(L^2[-1,1]\) is a copy of \(\ell^2\).

The experiment projects a function on \([-1,1]\) onto three classical bases of \(L^2[-1,1]\): the trigonometric system \(\tfrac1{\sqrt2},\cos k\pi x,\sin k\pi x\); the normalized Legendre polynomials \(\sqrt{(2j+1)/2}\,P_j\), which are what Gram–Schmidt makes of \(1,x,x^2,\dots\); and the Haar wavelets, rescaled and shifted copies of a single step. All three are complete, yet on the same function they converge at very different rates, because the decay of the coefficients measures how well the features of \(f\) match the basis.

A jump makes the Fourier and Legendre coefficients decay like \(1/k\), so the residual falls like \(1/N\) and the projections overshoot beside the jump; the Haar basis captures a jump at a dyadic point exactly with a finite sum. A kink, as in \(|x|\), makes the trigonometric coefficients decay like \(1/k^2\) and the residual like \(1/N^3\).""",
 r"""ヒルベルト空間 \(H\) の正規直交系 \(e_0,e_1,\dots\) は、各ベクトルに座標 \(c_j=\langle f,e_j\rangle\) を与えます。\(e_0,\dots,e_{N-1}\) の張る空間の中で \(f\) に最も近い点は直交射影 \(P_Nf=\sum_{j<N}c_je_j\) で、\(f-P_Nf\) はその空間に直交するので、ピタゴラスの定理から \(\|f\|^2=\sum_{j<N}|c_j|^2+\|f-P_Nf\|^2\) が得られます。

試す：\(f\) の節点をドラッグして自分の折れ線を描き、金色の点を残差の曲線に沿ってドラッグして \(N\) を変えてみてください。

したがって係数が \(f\) のもつエネルギーより多くを運ぶことはありません。これがベッセルの不等式 \(\sum_j|c_j|^2\le\|f\|^2\) です。系が正規直交なので、\(e_N\) を加えてもそれまでの係数は変わりません。直交展開が便利なのはこのためです。

系が完全、つまり正規直交基底であるのは、すべての \(f\) で残差が 0 に近づくときであり、そのときベッセルの不等式はパーセバルの等式 \(\sum_j|c_j|^2=\|f\|^2\) になります。空間の完備性は逆向きに効きます。リース–フィッシャーの定理により、2 乗総和可能な数列はすべてある \(f\in L^2\) の係数列なので、\(L^2[-1,1]\) は \(\ell^2\) の写しです。

実験では、\([-1,1]\) 上の関数を \(L^2[-1,1]\) の 3 つの古典的な基底に射影します。三角関数系 \(\tfrac1{\sqrt2},\cos k\pi x,\sin k\pi x\)、グラム–シュミットが \(1,x,x^2,\dots\) から作る正規化ルジャンドル多項式 \(\sqrt{(2j+1)/2}\,P_j\)、そして 1 つの段差を縮小し平行移動したハールウェーブレットです。3 つとも完全ですが、同じ関数でも収束の速さは大きく異なります。係数の減衰は、\(f\) の特徴が基底にどれだけ合っているかを測っているからです。

跳びがあるとフーリエとルジャンドルの係数は \(1/k\) のように減衰するので、残差は \(1/N\) のように減り、射影は跳びの脇で行き過ぎます。ハール基底は 2 進点での跳びを有限和で厳密にとらえます。\(|x|\) のような折れ目では三角関数の係数は \(1/k^2\) のように減衰し、残差は \(1/N^3\) のように減ります。""",
 [('Orthogonal projection','直交射影',r"P_Nf=\sum_{j<N}\langle f,e_j\rangle e_j"),
  ('From Pythagoras to Parseval','ピタゴラスからパーセバルへ',r"\begin{aligned}&\|f\|^2=\sum_{j<N}|\langle f,e_j\rangle|^2+\|f-P_Nf\|^2\\&\quad\xrightarrow{\ N\to\infty\ }\ \|f\|^2=\sum_{j}|\langle f,e_j\rangle|^2\end{aligned}")],
 r"For the step \(f=\operatorname{sgn}x\), \(\|f\|^2=2\). Its Fourier coefficients are \(\langle f,\sin k\pi x\rangle=4/(k\pi)\) for odd \(k\) and \(0\) otherwise, so with \(N=11\) (frequencies up to \(5\)) Bessel's sum is \(\tfrac{16}{\pi^2}(1+\tfrac19+\tfrac1{25})\approx1.8661\) and the residual is \(0.1339\), about \(6.7\%\). Parseval as \(N\to\infty\) gives \(\sum_{k\ \text{odd}}\tfrac1{k^2}=\tfrac{\pi^2}8\). In the Legendre basis \(c_1^2=\tfrac32\) and \(c_3^2=\tfrac7{32}\), so \(N=4\) leaves \(0.28125\). In the Haar basis one wavelet, with coefficient \(-\sqrt2\), carries all of \(\|f\|^2\).",
 r"階段関数 \(f=\operatorname{sgn}x\) では \(\|f\|^2=2\) です。フーリエ係数は奇数の \(k\) で \(\langle f,\sin k\pi x\rangle=4/(k\pi)\)、それ以外は \(0\) なので、\(N=11\)（周波数 \(5\) まで）でのベッセルの和は \(\tfrac{16}{\pi^2}(1+\tfrac19+\tfrac1{25})\approx1.8661\)、残差は \(0.1339\)、約 \(6.7\%\) です。\(N\to\infty\) のパーセバルの等式から \(\sum_{k\ \text{奇数}}\tfrac1{k^2}=\tfrac{\pi^2}8\) が得られます。ルジャンドル基底では \(c_1^2=\tfrac32\)、\(c_3^2=\tfrac7{32}\) なので、\(N=4\) で残るのは \(0.28125\) です。ハール基底では係数 \(-\sqrt2\) のウェーブレット 1 つが \(\|f\|^2\) をすべて担います。",
 r"Convergence in \(L^2\) is not pointwise or uniform convergence: beside a jump the Fourier projections overshoot by about \(9\%\) of the jump for every large \(N\) (the Gibbs phenomenon), while the \(L^2\) error still tends to \(0\). Orthonormality refers to \(\langle f,g\rangle=\int_{-1}^1f\bar g\,dx\); on another interval or with a weight the bases must be rescaled. A complete orthonormal family is not a Hamel basis: almost no element of \(L^2\) is a finite combination of the \(e_j\).",
 r"\(L^2\) での収束は各点収束でも一様収束でもありません。跳びの脇では、大きなどの \(N\) でもフーリエ射影が跳びの約 \(9\%\) だけ行き過ぎますが（ギブズ現象）、\(L^2\) 誤差はやはり \(0\) に近づきます。正規直交性は \(\langle f,g\rangle=\int_{-1}^1f\bar g\,dx\) についてのもので、別の区間や重みでは基底を縮尺し直す必要があります。完全な正規直交系はハメル基底ではありません。\(L^2\) のほとんどの元は \(e_j\) の有限個の一次結合ではないからです。",
 r'Why can the coefficients \(c_j=\langle f,e_j\rangle\) be computed one at a time, without solving a linear system?',r'係数 \(c_j=\langle f,e_j\rangle\) を連立方程式を解かずに 1 つずつ計算できるのはなぜですか？',
 r"The best approximation from a span solves the normal equations \(\sum_iG_{ji}c_i=\langle f,e_j\rangle\) with the Gram matrix \(G_{ji}=\langle e_i,e_j\rangle\). For an orthonormal family \(G\) is the identity, so \(c_j=\langle f,e_j\rangle\), and adding a function changes no earlier coefficient. With \(1,x,x^2,\dots\) every coefficient changes when a term is added.",
 r"張る空間からの最良近似は、グラム行列 \(G_{ji}=\langle e_i,e_j\rangle\) による正規方程式 \(\sum_iG_{ji}c_i=\langle f,e_j\rangle\) を解きます。正規直交系では \(G\) が単位行列なので \(c_j=\langle f,e_j\rangle\) で、関数を加えてもそれまでの係数は変わりません。\(1,x,x^2,\dots\) では、項を加えるたびにすべての係数が変わります。",
 [c('basis','Basis','基底',0,2,1,0,[['Fourier','フーリエ'],['Legendre','ルジャンドル'],['Haar','ハール']]),p('N',r'Terms \(N\)',r'項数 \(N\)',1,64,1,11),c('fn',r'Function \(f\)',r'関数 \(f\)',0,2,1,0,[[r'Step \(\operatorname{sgn}x\)',r'階段関数 \(\operatorname{sgn}x\)'],[r'Tent \(|x|\)',r'山形 \(|x|\)'],['Your polygon','自分の折れ線']])]),
L('hs-compact','2. A compact integral operator: eigenvalues that pile up only at zero','2. コンパクトな積分作用素：0 にだけ集積する固有値',
 r"""An operator \(T\) on a Hilbert space is compact if it maps the unit ball into a set with compact closure; in a Hilbert space this is the same as being a norm limit of operators of finite rank. Integral operators \((Tf)(x)=\int_0^1K(x,y)f(y)\,dy\) with a square-integrable kernel are the basic example.

Try: Drag the gold point over the square to compare \(K\) and \(K_m\) there, and raise \(m\) to watch the ridge along the diagonal sharpen.

They are Hilbert–Schmidt, \(\sum_k\lambda_k^2=\iint|K|^2<\infty\), and the eigenvalues must therefore tend to \(0\). For a symmetric kernel the operator is self-adjoint, and the spectral theorem for compact self-adjoint operators says exactly how much of linear algebra survives: the nonzero spectrum consists of real eigenvalues of finite multiplicity that can accumulate only at \(0\), and the eigenvectors form an orthonormal basis of the closure of the range, so \(T=\sum_k\lambda_k\langle\cdot,e_k\rangle e_k\), a diagonal matrix whose entries tend to zero.

Two kernels are shown. \(K(x,y)=\min(x,y)-xy\) is the Green's function of \(-u''=f\) with \(u(0)=u(1)=0\), and also the covariance of the Brownian bridge; its eigenpairs are \(\lambda_k=1/(k\pi)^2\) and \(e_k=\sqrt2\sin k\pi x\), so diagonalizing \(T\) recovers the Fourier sine basis. \(K(x,y)=\min(x,y)\) is the Green's function for \(u(0)=0\), \(u'(1)=0\) and the covariance of Brownian motion, with \(\lambda_k=1/((k-\tfrac12)\pi)^2\) and \(e_k=\sqrt2\sin((k-\tfrac12)\pi x)\); this is the Karhunen–Loève expansion of Brownian motion.

The experiment discretizes \(T\) by the midpoint rule on \(n\) points, the Nyström method, giving the symmetric matrix \(A_{ij}=K(x_i,x_j)/n\), and diagonalizes it. The top eigenvalues settle onto the exact ones with an error that shrinks like \(1/n^2\), while the rest crowd toward \(0\): refining the grid adds eigenvalues, but none ever appears away from the sequence that accumulates at \(0\).

The surface is Mercer's partial sum \(K_m(x,y)=\sum_{k\le m}\lambda_ke_k(x)e_k(y)\), built from the computed eigenvectors extended between the grid points by the Nyström formula \(e_k(x)=\tfrac1{\lambda_kn}\sum_jK(x,x_j)e_k(x_j)\). Mercer's theorem says that for a continuous positive semidefinite kernel the full sum converges uniformly to \(K\).""",
 r"""ヒルベルト空間上の作用素 \(T\) は、単位球を閉包がコンパクトな集合へ写すときコンパクトといいます。ヒルベルト空間では、これは有限階数の作用素の作用素ノルム極限であることと同じです。2 乗可積分な核をもつ積分作用素 \((Tf)(x)=\int_0^1K(x,y)f(y)\,dy\) がその基本例です。

試す：金色の点を正方形の上でドラッグしてそこでの \(K\) と \(K_m\) を比べ、\(m\) を大きくして対角線に沿った尾根が鋭くなるのを見てください。

これはヒルベルト–シュミット作用素で \(\sum_k\lambda_k^2=\iint|K|^2<\infty\) なので、固有値は \(0\) に近づかなければなりません。核が対称なら作用素は自己共役で、コンパクト自己共役作用素のスペクトル定理が、線形代数のどれだけが生き残るかを正確に述べます。0 でないスペクトルは有限重複度の実固有値からなり、それが集積できるのは \(0\) だけで、固有ベクトルは値域の閉包の正規直交基底をなします。したがって \(T=\sum_k\lambda_k\langle\cdot,e_k\rangle e_k\) で、対角成分が 0 に近づく対角行列です。

2 つの核を示します。\(K(x,y)=\min(x,y)-xy\) は \(u(0)=u(1)=0\) のもとでの \(-u''=f\) のグリーン関数で、ブラウン橋の共分散でもあります。固有対は \(\lambda_k=1/(k\pi)^2\)、\(e_k=\sqrt2\sin k\pi x\) なので、\(T\) を対角化するとフーリエ正弦基底が現れます。\(K(x,y)=\min(x,y)\) は \(u(0)=0\)、\(u'(1)=0\) のグリーン関数でブラウン運動の共分散であり、\(\lambda_k=1/((k-\tfrac12)\pi)^2\)、\(e_k=\sqrt2\sin((k-\tfrac12)\pi x)\) です。これはブラウン運動のカルーネン–レーヴェ展開です。

実験では \(T\) を \(n\) 点の中点則、つまりナイストローム法で離散化して対称行列 \(A_{ij}=K(x_i,x_j)/n\) を作り、対角化します。上位の固有値は \(1/n^2\) のように縮む誤差で厳密値に落ち着き、残りは \(0\) の近くに詰まります。格子を細かくすると固有値は増えますが、\(0\) に集積する列から離れたところに現れることはありません。

曲面はマーサーの部分和 \(K_m(x,y)=\sum_{k\le m}\lambda_ke_k(x)e_k(y)\) で、計算した固有ベクトルを格子点の間でナイストロームの公式 \(e_k(x)=\tfrac1{\lambda_kn}\sum_jK(x,x_j)e_k(x_j)\) により延長して作っています。マーサーの定理によれば、連続で半正定値な核では全体の和が \(K\) に一様収束します。""",
 [('Integral operator','積分作用素',r"\begin{aligned}(Tf)(x)&=\int_0^1K(x,y)f(y)\,dy\\&=\sum_k\lambda_k\langle f,e_k\rangle e_k(x)\end{aligned}"),
  ("Mercer's expansion",'マーサー展開',r"K(x,y)=\sum_k\lambda_ke_k(x)e_k(y)"),
  ('Eigenvalues','固有値',r"\begin{aligned}&\lambda_k\to0\\&\sum_k\lambda_k^2=\iint|K|^2\end{aligned}")],
 r"For the bridge kernel, \(\lambda_1=1/\pi^2\approx0.101321\), \(\lambda_2\approx0.025330\), \(\lambda_3\approx0.011258\). With \(n=24\) the matrix gives \(\lambda_1\approx0.101466\), off by \(0.14\%\). The trace is \(\int_0^1x(1-x)\,dx=\tfrac16=\sum_k\tfrac1{k^2\pi^2}\), which is Euler's \(\sum1/k^2=\pi^2/6\) again; the matrix trace is \(\tfrac16+\tfrac1{12n^2}=0.166811\). The Hilbert–Schmidt norm is \(\iint K^2=\tfrac1{90}=\sum_k\tfrac1{k^4\pi^4}\), and truncating after \(m\) terms leaves an operator of norm \(\lambda_{m+1}\).",
 r"ブラウン橋の核では \(\lambda_1=1/\pi^2\approx0.101321\)、\(\lambda_2\approx0.025330\)、\(\lambda_3\approx0.011258\) です。\(n=24\) の行列では \(\lambda_1\approx0.101466\) で、ずれは \(0.14\%\) です。トレースは \(\int_0^1x(1-x)\,dx=\tfrac16=\sum_k\tfrac1{k^2\pi^2}\) で、これはオイラーの \(\sum1/k^2=\pi^2/6\) そのものです。行列のトレースは \(\tfrac16+\tfrac1{12n^2}=0.166811\) です。ヒルベルト–シュミットノルムは \(\iint K^2=\tfrac1{90}=\sum_k\tfrac1{k^4\pi^4}\) で、\(m\) 項で打ち切ると残る作用素のノルムは \(\lambda_{m+1}\) です。",
 r"Not every compact operator has eigenvalues: the Volterra operator \((Vf)(x)=\int_0^xf\) is compact with spectrum \(\{0\}\) and no eigenvalue at all, so self-adjointness (or normality) is essential to the spectral theorem. The high discrete modes, with fewer than about two grid points per half-wavelength, approximate nothing; only the top of the matrix spectrum is meaningful. Heights in the 3D view are scaled to fit.",
 r"コンパクト作用素がいつも固有値をもつわけではありません。ヴォルテラ作用素 \((Vf)(x)=\int_0^xf\) はコンパクトで、スペクトルは \(\{0\}\) ですが、固有値は 1 つもありません。スペクトル定理には自己共役性（または正規性）が欠かせません。半波長あたりの格子点が 2 つほどに満たない高次の離散モードは何も近似していません。意味があるのは行列のスペクトルの上の方だけです。3D 図の高さは収まるように縮尺しています。",
 r'Why can a compact operator on an infinite-dimensional space never have a bounded inverse?',r'無限次元空間上のコンパクト作用素が有界な逆作用素をもてないのはなぜですか？',
 r"If \(T^{-1}\) were bounded, \(I=T^{-1}T\) would be compact, so the closed unit ball would be compact, which happens only in finite dimensions. For a compact self-adjoint \(T\) this is visible directly: \(\|T^{-1}e_k\|=1/\lambda_k\to\infty\).",
 r"\(T^{-1}\) が有界なら \(I=T^{-1}T\) がコンパクトになり、閉単位球がコンパクトになりますが、それは有限次元でしか起こりません。コンパクト自己共役な \(T\) では、これは \(\|T^{-1}e_k\|=1/\lambda_k\to\infty\) として直接見えます。",
 [c('ker',r'Kernel \(K\)',r'核 \(K\)',0,1,1,0,[[r'Bridge \(\min(x,y)-xy\)',r'ブラウン橋 \(\min(x,y)-xy\)'],[r'Brownian \(\min(x,y)\)',r'ブラウン運動 \(\min(x,y)\)']]),p('n',r'Grid points \(n\)',r'格子点の数 \(n\)',4,64,1,24),p('m',r'Mercer terms \(m\)',r'マーサーの項数 \(m\)',1,12,1,3)]),
L('hs-weak','3. Weak against strong convergence, and the Riesz representation','3. 弱収束と強収束、リースの表現定理',
 r"""In infinite dimensions a bounded sequence need not have a norm-convergent subsequence, and weak convergence is what takes its place. A sequence \(f_n\) converges weakly to \(f\), written \(f_n\rightharpoonup f\), if \(\langle f_n,g\rangle\to\langle f,g\rangle\) for every \(g\in H\).

Try: Drag the ends \(a\) and \(b\), and press Play to run \(n\) up from \(1\) to the chosen value.

By the Riesz representation theorem every bounded linear functional on a Hilbert space has the form \(\varphi(f)=\langle f,g\rangle\) for exactly one \(g\), with \(\|\varphi\|=\|g\|\): the representer is found by projecting onto the orthogonal complement of the kernel of \(\varphi\). So weak convergence is convergence under every bounded functional.

The orthonormal sequence \(e_n=\sqrt2\sin(n\pi x)\) in \(L^2[0,1]\) is the standard example. It has \(\|e_n\|=1\) and \(\|e_n-e_m\|=\sqrt2\) for \(n\ne m\), so no subsequence converges in norm, yet \(e_n\rightharpoonup0\), because Bessel's inequality \(\sum_n|\langle e_n,g\rangle|^2\le\|g\|^2\) forces the terms of a convergent series to zero. The picture is cancellation: \(e_n\) oscillates faster and faster, and against a fixed \(g\) the positive and negative lobes of \(e_ng\) cancel.

Here \(g\) is the Riesz representer of the averaging functional \(\varphi(f)=\tfrac1{b-a}\int_a^bf\), namely \(g=\mathbf 1_{[a,b]}/(b-a)\), so \(\|\varphi\|=\|g\|=1/\sqrt{b-a}\). The pairings have the closed form \(\langle e_n,g\rangle=\sqrt2\,(\cos n\pi a-\cos n\pi b)/(n\pi(b-a))\); they decay like \(1/n\), and since the sine system is complete their squares sum exactly to \(\|g\|^2\). The norm is only lower semicontinuous under weak limits, \(\|f\|\le\liminf\|f_n\|\), and here \(0<1\): the norm has escaped to ever higher frequencies.

Two things restore norm convergence. Weak convergence together with \(\|f_n\|\to\|f\|\) implies \(\|f_n-f\|\to0\), by expanding \(\|f_n-f\|^2\). And a compact operator maps weakly convergent sequences to norm-convergent ones: with the bridge kernel of experiment 2, \(\|Te_n\|=1/(n\pi)^2\to0\).""",
 r"""無限次元では有界な列がノルムで収束する部分列をもつとは限らず、その代わりを務めるのが弱収束です。列 \(f_n\) が \(f\) に弱収束する、\(f_n\rightharpoonup f\) と書くのは、すべての \(g\in H\) について \(\langle f_n,g\rangle\to\langle f,g\rangle\) となるときです。

試す：端 \(a\) と \(b\) をドラッグし、再生ボタンで \(n\) を \(1\) から選んだ値まで増やしてみてください。

リースの表現定理により、ヒルベルト空間上の有界線形汎関数はすべて、ただ 1 つの \(g\) によって \(\varphi(f)=\langle f,g\rangle\) と表され、\(\|\varphi\|=\|g\|\) です。表現する元は、\(\varphi\) の核の直交補空間への射影で見つかります。したがって弱収束とは、すべての有界汎関数のもとでの収束です。

\(L^2[0,1]\) の正規直交列 \(e_n=\sqrt2\sin(n\pi x)\) が標準的な例です。\(\|e_n\|=1\) で、\(n\ne m\) なら \(\|e_n-e_m\|=\sqrt2\) なので、ノルムで収束する部分列はありません。それでも \(e_n\rightharpoonup0\) です。ベッセルの不等式 \(\sum_n|\langle e_n,g\rangle|^2\le\|g\|^2\) により、収束する級数の項として 0 に近づかざるをえないからです。図で見えるのは打ち消し合いです。\(e_n\) はどんどん速く振動し、固定した \(g\) に対して \(e_ng\) の正と負の山が打ち消し合います。

ここで \(g\) は平均の汎関数 \(\varphi(f)=\tfrac1{b-a}\int_a^bf\) のリース表現 \(g=\mathbf 1_{[a,b]}/(b-a)\) なので、\(\|\varphi\|=\|g\|=1/\sqrt{b-a}\) です。内積は閉じた形 \(\langle e_n,g\rangle=\sqrt2\,(\cos n\pi a-\cos n\pi b)/(n\pi(b-a))\) をもち、\(1/n\) のように減衰します。正弦関数系は完全なので、その 2 乗の和はちょうど \(\|g\|^2\) になります。ノルムは弱極限のもとで下半連続であるにすぎず、\(\|f\|\le\liminf\|f_n\|\) です。ここでは \(0<1\) で、ノルムはどんどん高い周波数へ逃げています。

ノルム収束を取り戻すものが 2 つあります。弱収束に \(\|f_n\|\to\|f\|\) が加われば、\(\|f_n-f\|^2\) を展開して \(\|f_n-f\|\to0\) が得られます。またコンパクト作用素は弱収束する列をノルム収束する列へ写します。実験 2 のブラウン橋の核では \(\|Te_n\|=1/(n\pi)^2\to0\) です。""",
 [('Weak convergence','弱収束',r"\begin{aligned}&f_n\rightharpoonup f\iff\\&\quad\langle f_n,g\rangle\to\langle f,g\rangle\quad\forall g\in H\end{aligned}"),
  ('Riesz representation','リースの表現',r"\begin{aligned}\varphi(f)&=\langle f,g_\varphi\rangle\\\|\varphi\|&=\|g_\varphi\|\end{aligned}"),
  ('Sine sequence','正弦関数の列',r"\begin{aligned}\langle e_n,g\rangle&=\frac{\sqrt2\,(\cos n\pi a-\cos n\pi b)}{n\pi(b-a)}\\&\to0\end{aligned}")],
 r"With \(a=0.2\), \(b=0.55\) and \(n=7\): \(\cos1.4\pi\approx-0.30902\) and \(\cos3.85\pi\approx0.89101\), so \(\langle e_7,g\rangle=\sqrt2(-1.20002)/(7\pi\cdot0.35)\approx-0.22049\). The functional has norm \(\|g\|=1/\sqrt{0.35}\approx1.6903\), and the squares of all the pairings add up to \(\|g\|^2=1/0.35\approx2.8571\). Meanwhile \(\|e_7-0\|=1\): weakly small, strongly not.",
 r"\(a=0.2\)、\(b=0.55\)、\(n=7\) とします。\(\cos1.4\pi\approx-0.30902\)、\(\cos3.85\pi\approx0.89101\) なので、\(\langle e_7,g\rangle=\sqrt2(-1.20002)/(7\pi\cdot0.35)\approx-0.22049\) です。汎関数のノルムは \(\|g\|=1/\sqrt{0.35}\approx1.6903\) で、すべての内積の 2 乗の和は \(\|g\|^2=1/0.35\approx2.8571\) になります。一方で \(\|e_7-0\|=1\) です。弱い意味では小さく、強い意味ではそうではありません。",
 r"Weak convergence is not pointwise convergence: \(\sin(n\pi x)\) converges at no point of \((0,1)\). The weak topology of an infinite-dimensional space is not given by any norm, and although the closed unit ball is weakly compact (in a Hilbert space a diagonal argument on the coefficients proves it), it is not norm compact. A weakly convergent sequence is always bounded, by the uniform boundedness principle.",
 r"弱収束は各点収束ではありません。\(\sin(n\pi x)\) は \((0,1)\) のどの点でも収束しません。無限次元空間の弱位相はどんなノルムからも得られず、閉単位球は弱コンパクトですが（ヒルベルト空間では係数についての対角線論法で証明できます）、ノルムではコンパクトではありません。弱収束する列は、一様有界性原理により常に有界です。",
 r'Show that \(e_n=\sqrt2\sin(n\pi x)\) has no norm-convergent subsequence.',r'\(e_n=\sqrt2\sin(n\pi x)\) がノルム収束する部分列をもたないことを示してください。',
 r"By orthogonality \(\|e_n-e_m\|^2=\|e_n\|^2+\|e_m\|^2=2\) for \(n\ne m\), so no subsequence is Cauchy.",
 r"直交性から \(n\ne m\) で \(\|e_n-e_m\|^2=\|e_n\|^2+\|e_m\|^2=2\) なので、どの部分列もコーシー列ではありません。",
 [p('n',r'Index \(n\)',r'番号 \(n\)',1,60,1,7),p('a',r'Left end \(a\)',r'左端 \(a\)',0,0.95,0.01,0.2),p('b',r'Right end \(b\)',r'右端 \(b\)',0.05,1,0.01,0.55)])])
