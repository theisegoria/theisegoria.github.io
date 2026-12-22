# Addition by hand: linear operators, inner products and the spectral theorem (exec'd by build.py). Labs 1 and 2 are 3D.
add_expansion('linear-operators','Linear algebra II: operators, inner products and the spectral theorem','線形代数 II：作用素、内積、スペクトル定理',r"""The first course in linear algebra is about matrices as transformations of the plane: bases, determinants as areas, eigenvectors, projection and the singular value decomposition. The second course asks what changes when a vector space carries an inner product, and which linear operators can be understood completely.

An inner product \(\langle u,v\rangle\) on a real or complex vector space gives lengths \(|v|=\sqrt{\langle v,v\rangle}\), angles and orthogonality, and with them orthonormal bases, in which coordinates are inner products, \(v=\sum_i\langle q_i,v\rangle q_i\). Gram-Schmidt turns any basis into an orthonormal one by subtracting projections, and recording what it subtracted gives the factorization \(A=QR\). Each operator \(T\) then has an adjoint \(T^*\), defined by \(\langle Tu,v\rangle=\langle u,T^*v\rangle\); for matrices in an orthonormal basis it is the conjugate transpose.

The operators that commute with their adjoints, \(TT^*=T^*T\), are called normal, and the spectral theorem says they are exactly the operators that have an orthonormal basis of eigenvectors: over \(\mathbb C\) every normal operator is \(U\Lambda U^*\) with \(U\) unitary, and over \(\mathbb R\) every symmetric matrix is \(Q\Lambda Q^{\mathsf T}\) with \(Q\) orthogonal and \(\Lambda\) real. For such operators everything is read off the eigenvalues: the norm is the largest \(|\lambda|\), the numerical range \(\{\langle Tx,x\rangle:|x|=1\}\) is the convex hull of the spectrum, and a perturbation of size \(\varepsilon\) moves no eigenvalue further than \(\varepsilon\).

Operators that are not normal can still be brought to Jordan form \(A=VJV^{-1}\) over \(\mathbb C\), where \(J\) is block diagonal with blocks \(\lambda I+N\), \(N\) nilpotent; a block of size \(k\) belongs to a chain of generalized eigenvectors, and it makes \(e^{tA}\) grow like \(t^{k-1}e^{\lambda t}\).

The experiments run Gram-Schmidt in space, draw the spectral theorem as the perpendicular axes of a quadric surface and show what is lost when the matrix stops being normal, and watch a Jordan block form as two eigenvalues and their eigenvectors collide.""",r"""線形代数の最初の授業では、行列を平面の変換として扱います。基底、面積としての行列式、固有ベクトル、射影、特異値分解です。2 番目の授業では、ベクトル空間に内積が入ると何が変わるのか、そしてどの線形作用素なら完全に理解できるのかを問います。

実または複素ベクトル空間の内積 \(\langle u,v\rangle\) は、長さ \(|v|=\sqrt{\langle v,v\rangle}\)、角度、直交性を与え、それとともに正規直交基底を与えます。正規直交基底では座標が内積になり、\(v=\sum_i\langle q_i,v\rangle q_i\) です。グラム・シュミットの直交化は、射影を引いていくことで任意の基底を正規直交基底に変え、引いたものを記録すると分解 \(A=QR\) が得られます。次に、各作用素 \(T\) には \(\langle Tu,v\rangle=\langle u,T^*v\rangle\) で定まる随伴作用素 \(T^*\) があり、正規直交基底での行列については共役転置です。

随伴と可換な作用素、つまり \(TT^*=T^*T\) を満たすものを正規作用素といいます。スペクトル定理によれば、正規作用素とは固有ベクトルからなる正規直交基底をもつ作用素にほかなりません。\(\mathbb C\) 上ではすべての正規作用素が \(U\) をユニタリとして \(U\Lambda U^*\) と書け、\(\mathbb R\) 上ではすべての対称行列が \(Q\) を直交行列、\(\Lambda\) を実対角行列として \(Q\Lambda Q^{\mathsf T}\) と書けます。このような作用素では、すべてが固有値から読み取れます。ノルムは \(|\lambda|\) の最大値、数域 \(\{\langle Tx,x\rangle:|x|=1\}\) はスペクトルの凸包で、大きさ \(\varepsilon\) の摂動ではどの固有値も \(\varepsilon\) より遠くへは動きません。

正規でない作用素も、\(\mathbb C\) 上ではジョルダン標準形 \(A=VJV^{-1}\) に直せます。\(J\) はブロック対角で、各ブロックは \(N\) を冪零として \(\lambda I+N\) の形です。大きさ \(k\) のブロックは一般化固有ベクトルの鎖に対応し、\(e^{tA}\) を \(t^{k-1}e^{\lambda t}\) のように増加させます。

ここでの実験では、空間でグラム・シュミットの直交化を実行し、スペクトル定理を 2 次曲面の直交する軸として描いて、行列が正規でなくなると何が失われるかを見たうえで、二つの固有値とその固有ベクトルが衝突してジョルダン細胞ができる様子を追います。""",'foundations','Linear algebra (matrices, determinants, eigenvalues and eigenvectors, orthogonal projection), complex numbers, the exponential function and linear differential equations','線形代数（行列、行列式、固有値と固有ベクトル、直交射影）、複素数、指数関数と線形微分方程式','S. Axler · Linear Algebra Done Right, 4th ed. (open access)','https://linear.axler.net/',[
L('linop-gram-schmidt','1. Gram-Schmidt and the QR factorization','1. グラム・シュミットの直交化と QR 分解',
 r"""An orthonormal basis makes every computation with lengths and angles trivial, since the coordinates of \(v\) are just \(\langle q_i,v\rangle\). Gram-Schmidt produces one from any linearly independent list \(a_1,a_2,a_3\) by one idea used repeatedly: subtract from \(a_j\) its projection onto the span of the vectors already made, and normalize what is left.

Try: Drag the three blue end points and step through the process; the matrix \(R\) fills in column by column.

So \(q_1=a_1/|a_1|\), then \(u_2=a_2-\langle q_1,a_2\rangle q_1\) and \(q_2=u_2/|u_2|\), then \(u_3=a_3-\langle q_1,a_3\rangle q_1-\langle q_2,a_3\rangle q_2\) and \(q_3=u_3/|u_3|\). Each \(q_j\) lies in the span of \(a_1,\dots,a_j\) and each \(a_j\) is a combination of \(q_1,\dots,q_j\), so the bookkeeping is an upper triangular matrix: with \(r_{ij}=\langle q_i,a_j\rangle\) for \(i<j\) and \(r_{jj}=|u_j|\), \(A=QR\).

The diagonal of \(R\) measures the box: \(r_{11}\) is the length of \(a_1\), \(r_{22}\) the distance from \(a_2\) to the line of \(a_1\), \(r_{33}\) the height of \(a_3\) above the plane of \(a_1,a_2\), and \(|\det A|=r_{11}r_{22}r_{33}\).""",
 r"""正規直交基底を使うと、長さや角度の計算はすべて簡単になります。\(v\) の座標がただの \(\langle q_i,v\rangle\) になるからです。グラム・シュミットの直交化は、一次独立な \(a_1,a_2,a_3\) からそれを作ります。使う考えは一つだけで、それを繰り返します。\(a_j\) から、すでに作ったベクトルが張る空間への射影を引き、残りを正規化するのです。

試す：三つの青い先端をドラッグし、手順を一つずつ進めてください。行列 \(R\) が列ごとに埋まっていきます。

つまり \(q_1=a_1/|a_1|\)、次に \(u_2=a_2-\langle q_1,a_2\rangle q_1\)、\(q_2=u_2/|u_2|\)、さらに \(u_3=a_3-\langle q_1,a_3\rangle q_1-\langle q_2,a_3\rangle q_2\)、\(q_3=u_3/|u_3|\) です。各 \(q_j\) は \(a_1,\dots,a_j\) の張る空間にあり、各 \(a_j\) は \(q_1,\dots,q_j\) の一次結合なので、記録は上三角行列になります。\(i<j\) について \(r_{ij}=\langle q_i,a_j\rangle\)、また \(r_{jj}=|u_j|\) とおくと \(A=QR\) です。

\(R\) の対角成分は箱の大きさを測ります。\(r_{11}\) は \(a_1\) の長さ、\(r_{22}\) は \(a_2\) から \(a_1\) の直線までの距離、\(r_{33}\) は \(a_1,a_2\) の平面からの \(a_3\) の高さで、\(|\det A|=r_{11}r_{22}r_{33}\) です。""",
 [('Subtract the projections','射影を引く',r"u_j=a_j-\sum_{i<j}\langle q_i,a_j\rangle\,q_i"),
  ('Normalize','正規化',r"q_j=\frac{u_j}{|u_j|}"),
  ('QR factorization','QR 分解',r"\begin{aligned}&A=QR,\quad R=\begin{pmatrix}r_{11}&r_{12}&r_{13}\\0&r_{22}&r_{23}\\0&0&r_{33}\end{pmatrix}\\&r_{ij}=\langle q_i,a_j\rangle,\ r_{jj}=|u_j|\end{aligned}"),
  ('Volume of the box','箱の体積',r"|\det A|=r_{11}r_{22}r_{33}")],
 r"Take \(a_1=(3,0,4)\), \(a_2=(1,1,0)\), \(a_3=(0,0,1)\). Then \(r_{11}=5\) and \(q_1=(0.6,0,0.8)\). Next \(r_{12}=q_1\cdot a_2=0.6\), so \(u_2=(1,1,0)-0.6\,(0.6,0,0.8)=(0.64,1,-0.48)\) with \(r_{22}=|u_2|=\sqrt{1.64}\approx1.281\). For \(a_3\): \(r_{13}=0.8\), \(r_{23}=q_2\cdot a_3=-0.48/1.281\approx-0.375\), and \(r_{33}=\sqrt{1-0.64-0.1405}\approx0.469\). Check: \(r_{11}r_{22}r_{33}\approx5\cdot1.281\cdot0.469\approx3.00\), and \(\det A=3\).",
 r"\(a_1=(3,0,4)\)、\(a_2=(1,1,0)\)、\(a_3=(0,0,1)\) とします。\(r_{11}=5\)、\(q_1=(0.6,0,0.8)\) です。次に \(r_{12}=q_1\cdot a_2=0.6\) なので、\(u_2=(1,1,0)-0.6\,(0.6,0,0.8)=(0.64,1,-0.48)\)、\(r_{22}=|u_2|=\sqrt{1.64}\approx1.281\) です。\(a_3\) については \(r_{13}=0.8\)、\(r_{23}=q_2\cdot a_3=-0.48/1.281\approx-0.375\)、\(r_{33}=\sqrt{1-0.64-0.1405}\approx0.469\) です。検算すると \(r_{11}r_{22}r_{33}\approx5\cdot1.281\cdot0.469\approx3.00\) で、\(\det A=3\) と一致します。",
 r"In exact arithmetic the order of subtraction does not matter, but in floating point it does: when \(a_j\) is nearly in the span of the earlier vectors, \(u_j\) is a small difference of large vectors and the computed \(q_j\) can lose orthogonality badly. Modified Gram-Schmidt (subtract each projection from the running remainder) and Householder reflections are the stable versions. If the columns are dependent, some \(r_{jj}=0\) and the process stops: \(Q\) then has fewer columns and \(R\) is not invertible.",
 r"厳密な計算では引く順序は関係ありませんが、浮動小数点ではそうではありません。\(a_j\) がそれまでのベクトルの張る空間にほとんど入っているとき、\(u_j\) は大きなベクトルどうしの小さな差になり、計算した \(q_j\) は直交性を大きく失うことがあります。安定な方法は、修正グラム・シュミット法（各射影を、その時点の残りから引く）とハウスホルダー鏡映です。列が一次従属なら、ある \(r_{jj}\) が 0 になって手続きは止まります。このとき \(Q\) の列は少なくなり、\(R\) は可逆ではありません。",
 'Why is R upper triangular?','なぜ R は上三角行列なのですか？',
 r"Because \(a_j=\sum_{i\le j}r_{ij}q_i\): the \(j\)th column of \(A\) only needs the first \(j\) orthonormal vectors, since \(q_1,\dots,q_j\) span the same space as \(a_1,\dots,a_j\). The coefficients of \(q_{j+1},\dots\) in \(a_j\) are zero, and those are the entries below the diagonal.",
 r"\(a_j=\sum_{i\le j}r_{ij}q_i\) だからです。\(q_1,\dots,q_j\) は \(a_1,\dots,a_j\) と同じ空間を張るので、\(A\) の第 \(j\) 列には最初の \(j\) 個の正規直交ベクトルしか必要ありません。\(a_j\) における \(q_{j+1},\dots\) の係数は 0 で、それが対角より下の成分です。",
 [c('step','Gram-Schmidt step','グラム・シュミットの手順',0,3,1,3,[['Start','開始'],['Step 1','手順 1'],['Step 2','手順 2'],['Step 3','手順 3']]),
  p('a1x',r'Column \(a_1\): \(x\)',r'列 \(a_1\)：\(x\)',-3,3,0.1,2),p('a1y',r'Column \(a_1\): \(y\)',r'列 \(a_1\)：\(y\)',-3,3,0.1,0.4),p('a1z',r'Column \(a_1\): \(z\)',r'列 \(a_1\)：\(z\)',-3,3,0.1,0.2),
  p('a2x',r'Column \(a_2\): \(x\)',r'列 \(a_2\)：\(x\)',-3,3,0.1,1.2),p('a2y',r'Column \(a_2\): \(y\)',r'列 \(a_2\)：\(y\)',-3,3,0.1,2),p('a2z',r'Column \(a_2\): \(z\)',r'列 \(a_2\)：\(z\)',-3,3,0.1,0.3),
  p('a3x',r'Column \(a_3\): \(x\)',r'列 \(a_3\)：\(x\)',-3,3,0.1,0.6),p('a3y',r'Column \(a_3\): \(y\)',r'列 \(a_3\)：\(y\)',-3,3,0.1,1),p('a3z',r'Column \(a_3\): \(z\)',r'列 \(a_3\)：\(z\)',-3,3,0.1,2.2)]),
L('linop-spectral','2. The spectral theorem, and what fails without normality','2. スペクトル定理と、正規性がないと失われるもの',
 r"""A real symmetric matrix \(S\) has real eigenvalues and an orthonormal basis of eigenvectors: \(S=Q\Lambda Q^{\mathsf T}\). The proof is short. The maximum of the Rayleigh quotient \(x^{\mathsf T}Sx/x^{\mathsf T}x\) is attained at some \(q_1\), and there the gradient condition reads \(Sq_1=\lambda_1q_1\); symmetry means \(S\) maps the plane \(q_1^\perp\) into itself, and induction does the rest.

Try: Raise the antisymmetric part \(g\) from zero and watch the eigenvectors leave the axes while the quadric stays still.

Geometry makes the theorem visible. The quadric \(x^{\mathsf T}Sx=1\) becomes \(\mu_1u_1^2+\mu_2u_2^2+\mu_3u_3^2=1\) in the eigenvector coordinates \(u=Q^{\mathsf T}x\), so its principal axes are the eigenvectors and the semi-axes are \(1/\sqrt{\mu_i}\); the signs of the \(\mu_i\) decide whether it is an ellipsoid or a hyperboloid of one or two sheets. Change the six entries and the axes turn but stay perpendicular.

Then add an antisymmetric part: \(A=S+gK\) with \(K^{\mathsf T}=-K\). The quadric does not move, since \(x^{\mathsf T}Kx=0\), but \(A\) is no longer normal, its eigenvectors leave the axes and stop being perpendicular, and the complex plane beside it shows the cost: the numerical range \(W(A)\) grows beyond the convex hull of the eigenvalues, and the \(\varepsilon\)-pseudospectra, the sets where \(\|(A-zI)^{-1}\|>1/\varepsilon\), are no longer discs of radius \(\varepsilon\).""",
 r"""実対称行列 \(S\) の固有値は実数で、固有ベクトルからなる正規直交基底があります。つまり \(S=Q\Lambda Q^{\mathsf T}\) です。証明は短いものです。レイリー商 \(x^{\mathsf T}Sx/x^{\mathsf T}x\) の最大値はある \(q_1\) でとられ、そこでの勾配の条件が \(Sq_1=\lambda_1q_1\) です。対称性から \(S\) は平面 \(q_1^\perp\) をそれ自身に写すので、あとは帰納法で終わります。

試す：反対称部分 \(g\) を 0 から大きくして、2 次曲面は動かないのに、固有ベクトルが軸から離れていくのを見てください。

幾何を使うと定理が目に見えます。2 次曲面 \(x^{\mathsf T}Sx=1\) は、固有ベクトルの座標 \(u=Q^{\mathsf T}x\) では \(\mu_1u_1^2+\mu_2u_2^2+\mu_3u_3^2=1\) となるので、主軸は固有ベクトルで、半軸の長さは \(1/\sqrt{\mu_i}\) です。\(\mu_i\) の符号によって、楕円面、一葉双曲面、二葉双曲面のどれになるかが決まります。六つの成分を変えると軸は回りますが、直交したままです。

次に反対称部分を加えます。\(K^{\mathsf T}=-K\) として \(A=S+gK\) です。\(x^{\mathsf T}Kx=0\) なので 2 次曲面は動きませんが、\(A\) はもう正規ではなく、固有ベクトルは軸から離れて直交しなくなります。横の複素平面がその代償を示します。数域 \(W(A)\) は固有値の凸包より大きくなり、\(\|(A-zI)^{-1}\|>1/\varepsilon\) となる集合である \(\varepsilon\) 擬スペクトルは、もう半径 \(\varepsilon\) の円板ではありません。""",
 [('Spectral theorem','スペクトル定理',r"S=S^{\mathsf T}\ \Rightarrow\ S=Q\Lambda Q^{\mathsf T},\ Q^{\mathsf T}Q=I"),
  ('Principal axes','主軸',r"x^{\mathsf T}Sx=\sum_i\mu_i\langle q_i,x\rangle^2"),
  ('Largest eigenvalue','最大の固有値',r"\lambda_{\max}=\max_{|x|=1}x^{\mathsf T}Sx"),
  ('Failure of normality','正規性の破れ',r"\begin{aligned}&A=S+gK:\\&\ AA^{\mathsf T}-A^{\mathsf T}A=2g\,(KS-SK)\end{aligned}"),
  ('Range and pseudospectrum','数域と擬スペクトル',r"\begin{aligned}W(A)&=\{x^*Ax:|x|=1\}\\\sigma_\varepsilon(A)&=\{z:\sigma_{\min}(A-zI)<\varepsilon\}\end{aligned}")],
 r"For \(S=\begin{pmatrix}2&1&0\\1&2&1\\0&1&2\end{pmatrix}\) the eigenvalues are \(2+\sqrt2\), \(2\), \(2-\sqrt2\), with eigenvectors \((1,\sqrt2,1)/2\), \((1,0,-1)/\sqrt2\), \((1,-\sqrt2,1)/2\), which are pairwise perpendicular. All three eigenvalues are positive, so \(x^{\mathsf T}Sx=1\) is an ellipsoid with semi-axes \(1/\sqrt{2+\sqrt2}\approx0.541\), \(1/\sqrt2\approx0.707\) and \(1/\sqrt{2-\sqrt2}\approx1.307\). The numerical range is the segment \([2-\sqrt2,\,2+\sqrt2]\) and \(\sigma_{\min}(S-zI)\) is the distance from \(z\) to the nearest eigenvalue.",
 r"\(S=\begin{pmatrix}2&1&0\\1&2&1\\0&1&2\end{pmatrix}\) の固有値は \(2+\sqrt2\)、\(2\)、\(2-\sqrt2\) で、固有ベクトルは \((1,\sqrt2,1)/2\)、\((1,0,-1)/\sqrt2\)、\((1,-\sqrt2,1)/2\) です。これらは互いに直交しています。三つの固有値はすべて正なので、\(x^{\mathsf T}Sx=1\) は半軸の長さが \(1/\sqrt{2+\sqrt2}\approx0.541\)、\(1/\sqrt2\approx0.707\)、\(1/\sqrt{2-\sqrt2}\approx1.307\) の楕円面です。数域は線分 \([2-\sqrt2,\,2+\sqrt2]\) で、\(\sigma_{\min}(S-zI)\) は \(z\) から最も近い固有値までの距離です。",
 r"The quadric only sees the symmetric part of a matrix, so it cannot show a non-symmetric \(A\); that is why the eigenvectors of \(A\) are drawn as separate lines. Eigenvectors of \(A\) that belong to complex eigenvalues are complex and do not appear in the real picture. The theorem needs symmetry (over \(\mathbb C\), normality); orthogonality of eigenvectors is not true for general matrices even when all the eigenvalues are real and distinct. The quadric is clipped to a ball of radius 3, and the pseudospectra are computed from the exact smallest singular value of \(A-zI\).",
 r"2 次曲面は行列の対称部分しか見ないので、対称でない \(A\) を表すことはできません。\(A\) の固有ベクトルを別の線として描いているのはこのためです。複素固有値に属する \(A\) の固有ベクトルは複素ベクトルで、実の図には現れません。定理には対称性（\(\mathbb C\) 上では正規性）が必要です。一般の行列では、固有値がすべて実数で相異なっていても、固有ベクトルは直交しません。2 次曲面は半径 3 の球で切ってあり、擬スペクトルは \(A-zI\) の最小特異値を厳密に計算して描いています。",
 'Why are eigenvectors of a symmetric matrix for different eigenvalues perpendicular?','対称行列の異なる固有値に属する固有ベクトルが直交するのはなぜですか？',
 r"If \(Su=\lambda u\) and \(Sv=\mu v\), then \(\lambda\,u^{\mathsf T}v=(Su)^{\mathsf T}v=u^{\mathsf T}Sv=\mu\,u^{\mathsf T}v\), using \(S^{\mathsf T}=S\) in the middle. With \(\lambda\ne\mu\) this forces \(u^{\mathsf T}v=0\).",
 r"\(Su=\lambda u\)、\(Sv=\mu v\) なら、途中で \(S^{\mathsf T}=S\) を使って \(\lambda\,u^{\mathsf T}v=(Su)^{\mathsf T}v=u^{\mathsf T}Sv=\mu\,u^{\mathsf T}v\) です。\(\lambda\ne\mu\) なら \(u^{\mathsf T}v=0\) でなければなりません。",
 [p('a11',r'Entry \(s_{11}\)',r'成分 \(s_{11}\)',-2,4,0.1,2.6),p('a22',r'Entry \(s_{22}\)',r'成分 \(s_{22}\)',-2,4,0.1,1.4),p('a33',r'Entry \(s_{33}\)',r'成分 \(s_{33}\)',-2,4,0.1,0.5),
  p('a12',r'Entry \(s_{12}=s_{21}\)',r'成分 \(s_{12}=s_{21}\)',-2,2,0.1,0.5),p('a13',r'Entry \(s_{13}=s_{31}\)',r'成分 \(s_{13}=s_{31}\)',-2,2,0.1,0.3),p('a23',r'Entry \(s_{23}=s_{32}\)',r'成分 \(s_{23}=s_{32}\)',-2,2,0.1,-0.4),
  p('g',r'Antisymmetric part \(g\)',r'反対称部分 \(g\)',0,2,0.05,0)]),
L('linop-jordan','3. Jordan blocks and the matrix exponential','3. ジョルダン細胞と行列の指数関数',
 r"""The solution of \(x'=Ax\) is \(x(t)=e^{tA}x(0)\) with \(e^{tA}=\sum_k t^kA^k/k!\). If \(A=V\Lambda V^{-1}\) is diagonalizable, \(e^{tA}=Ve^{t\Lambda}V^{-1}\) and every solution is a combination of \(e^{\lambda_it}v_i\). The family \(A=\begin{pmatrix}\lambda&c\\0&\lambda+\delta\end{pmatrix}\) shows what happens when diagonalization fails.

Try: Drag the starting point, move the time marker, and press the button to see the flow carry points along the exact solutions.

Its eigenvectors are \(v_1=(1,0)\) and \(v_2=(c,\delta)\), so as \(\delta\to0\) the second swings onto the first; the matrix of eigenvectors becomes ill-conditioned, with \(\kappa(V)=\cot(\theta/2)\) for the angle \(\theta\) between them. At \(\delta=0\) with \(c\ne0\) only one eigenvector is left. \(A-\lambda I\) is then a nonzero nilpotent matrix, and the missing direction is supplied by a generalized eigenvector \(w\) with \((A-\lambda I)w=v_1\): a chain of length 2, a Jordan block.

The exponential stays perfectly smooth through the crossing. Its corner entry \(c\,(e^{(\lambda+\delta)t}-e^{\lambda t})/\delta\) is a divided difference of \(e^{\mu t}\), and its limit is the derivative \(c\,t\,e^{\lambda t}\): this is the factor \(t\) a Jordan block contributes. With \(c=0\) the eigenvalues still meet, but \(A=\lambda I\) and nothing is defective.""",
 r"""\(x'=Ax\) の解は、\(e^{tA}=\sum_k t^kA^k/k!\) として \(x(t)=e^{tA}x(0)\) です。\(A=V\Lambda V^{-1}\) と対角化できれば \(e^{tA}=Ve^{t\Lambda}V^{-1}\) で、どの解も \(e^{\lambda_it}v_i\) の一次結合になります。行列の族 \(A=\begin{pmatrix}\lambda&c\\0&\lambda+\delta\end{pmatrix}\) は、対角化ができなくなると何が起こるかを示します。

試す：出発点をドラッグし、時刻の目印を動かし、ボタンを押して、流れが厳密解に沿って点を運ぶ様子を見てください。

固有ベクトルは \(v_1=(1,0)\) と \(v_2=(c,\delta)\) なので、\(\delta\to0\) のとき 2 本目が 1 本目に重なっていきます。固有ベクトルの行列は条件が悪くなり、両者のなす角を \(\theta\) とすると \(\kappa(V)=\cot(\theta/2)\) です。\(\delta=0\)、\(c\ne0\) では固有ベクトルは 1 本しか残りません。このとき \(A-\lambda I\) は 0 でない冪零行列で、欠けた方向は \((A-\lambda I)w=v_1\) を満たす一般化固有ベクトル \(w\) が補います。長さ 2 の鎖、つまりジョルダン細胞です。

指数関数は、この交差を通してまったく滑らかです。右上の成分 \(c\,(e^{(\lambda+\delta)t}-e^{\lambda t})/\delta\) は \(e^{\mu t}\) の差分商で、その極限は微分 \(c\,t\,e^{\lambda t}\) です。これがジョルダン細胞のもたらす因子 \(t\) です。\(c=0\) でも固有値は重なりますが、\(A=\lambda I\) なので欠陥はありません。""",
 [('Family of matrices','行列の族',r"A=\begin{pmatrix}\lambda&c\\0&\lambda+\delta\end{pmatrix}"),
  ('Exponential and its limit','指数関数とその極限',r"\begin{aligned}&e^{tA}=e^{\lambda t}\begin{pmatrix}1&c\,\dfrac{e^{\delta t}-1}{\delta}\\[6pt]0&e^{\delta t}\end{pmatrix}\\&\ \xrightarrow{\ \delta\to0\ }\ e^{\lambda t}\begin{pmatrix}1&ct\\0&1\end{pmatrix}\end{aligned}"),
  ('Generalized eigenvector','一般化固有ベクトル',r"(A-\lambda I)w=v_1,\ (A-\lambda I)^2w=0"),
  ('One Jordan block','一つのジョルダン細胞',r"e^{t(\lambda I+N)}=e^{\lambda t}\sum_{k<m}\frac{t^k}{k!}N^k")],
 r"Take \(\lambda=-0.5\), \(c=1\), \(\delta=0\). Then \(N=A-\lambda I=\begin{pmatrix}0&1\\0&0\end{pmatrix}\), \(N^2=0\), and \(e^{tA}=e^{-t/2}(I+tN)\), with corner entry \(t\,e^{-t/2}\). It is largest at \(t=2\), where it equals \(2/e\approx0.736\), and \(\|e^{2A}\|_2=e^{-1}(1+\sqrt2)\approx0.888\). With \(w=(0,1)\) the solution from \(w\) is \(e^{-t/2}(t,1)\): it moves along \(v_1\) at a rate proportional to \(t\) before the decay wins.",
 r"\(\lambda=-0.5\)、\(c=1\)、\(\delta=0\) とします。\(N=A-\lambda I=\begin{pmatrix}0&1\\0&0\end{pmatrix}\)、\(N^2=0\) で、\(e^{tA}=e^{-t/2}(I+tN)\) です。右上の成分は \(t\,e^{-t/2}\) で、\(t=2\) で最大値 \(2/e\approx0.736\) をとり、\(\|e^{2A}\|_2=e^{-1}(1+\sqrt2)\approx0.888\) です。\(w=(0,1)\) から出る解は \(e^{-t/2}(t,1)\) で、減衰が勝つまでは \(t\) に比例する速さで \(v_1\) の方向へ動きます。",
 r"Jordan form is exact algebra but unstable numerics: an arbitrarily small perturbation (here any \(\delta\ne0\)) makes the matrix diagonalizable, so the Jordan structure of a computed matrix cannot be trusted. What is stable is the behavior of \(e^{tA}\), which depends continuously on \(A\). Transient growth, \(\|e^{tA}\|>1\) for a while although every eigenvalue has negative real part, is a property of non-normal matrices in general, not only of exactly defective ones.",
 r"ジョルダン標準形は厳密な代数としては正しくても、数値的には不安定です。どんなに小さな摂動（ここでは \(\delta\ne0\)）でも行列は対角化可能になるので、計算した行列のジョルダン構造は信頼できません。安定なのは \(e^{tA}\) のふるまいで、これは \(A\) に連続的に依存します。すべての固有値の実部が負なのにしばらく \(\|e^{tA}\|>1\) となる一時的増加は、ちょうど欠陥的な行列だけでなく、正規でない行列一般の性質です。",
 'For a 3 by 3 Jordan block, how does the top right entry of its exponential depend on time?','3 次ジョルダン細胞について、その指数関数の右上隅の成分は時刻にどう依存しますか？',
 r"It is \(\tfrac{t^2}{2}e^{\lambda t}\). Writing \(J=\lambda I+N\) with \(N^3=0\) gives \(e^{tJ}=e^{\lambda t}(I+tN+\tfrac{t^2}{2}N^2)\), and only \(N^2\) reaches the corner.",
 r"\(\tfrac{t^2}{2}e^{\lambda t}\) です。\(N^3=0\) として \(J=\lambda I+N\) と書くと \(e^{tJ}=e^{\lambda t}(I+tN+\tfrac{t^2}{2}N^2)\) で、右上隅に届くのは \(N^2\) だけです。",
 [p('lam',r'Eigenvalue \(\lambda\)',r'固有値 \(\lambda\)',-1.5,0.5,0.05,-0.4),p('del',r'Gap \(\delta\) between the eigenvalues',r'固有値の差 \(\delta\)',-1,1,0.01,0.3),p('c',r'Coupling \(c\)',r'結合 \(c\)',0,2,0.1,1),p('tt',r'Time \(t\)',r'時刻 \(t\)',0,8,0.1,2.5)])])
