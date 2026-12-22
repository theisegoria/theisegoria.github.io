
# Addition by hand: Numerical linear algebra (exec'd by build.py). Lab 3 is 3D.
add_expansion('numerical-linear-algebra','Numerical linear algebra: LU, QR, conditioning and Krylov methods','数値線形代数：LU分解、QR分解、条件数、クリロフ部分空間法',r"""Numerical linear algebra is the study of how to solve \(Ax=b\), least squares and eigenvalue problems on a computer, where every number carries a relative rounding error of about \(u\approx1.1\times10^{-16}\) and the matrices may have millions of rows.

Two separate questions decide whether an answer can be trusted. The first is about the problem: its condition number \(\kappa(A)=\|A\|\,\|A^{-1}\|=\sigma_{\max}/\sigma_{\min}\) bounds how far a relative change in the data can move the solution, \(\|\delta x\|/\|x\|\le\kappa(A)\,\|\delta b\|/\|b\|\), so about \(\log_{10}\kappa\) digits are at risk whatever method is used. The second is about the algorithm: a backward stable method returns the exact solution of a nearby problem, \((A+\delta A)\hat x=b\) with \(\|\delta A\|/\|A\|\) a modest multiple of \(u\), and then the forward error is at most about \(\kappa(A)\,u\).

Gaussian elimination factors \(PA=LU\) in \(\tfrac23n^3\) operations. Without row exchanges it can fail on a perfectly well conditioned matrix; with partial pivoting it is backward stable in practice, and its error is controlled by the growth of the entries of \(U\). Householder reflections or Givens rotations give \(A=QR\) with an orthogonal \(Q\) that cannot amplify errors, the standard route to least squares.

For large sparse matrices, where a factorization would fill in, Krylov methods work only with products \(Av\) and look for the best approximation in \(\mathcal K_k=\operatorname{span}\{r_0,Ar_0,\dots,A^{k-1}r_0\}\). For a symmetric positive definite \(A\) the conjugate gradient method finds it with a few vectors of memory, minimizing the error in the energy norm at a rate set by \(\sqrt\kappa\).

The experiments solve a \(2\times2\) system in short decimal arithmetic with and without pivoting and by a rotation, perturb the right-hand side of a matrix whose condition number you choose, and race conjugate gradients against steepest descent inside a level surface of a quadratic in three dimensions.""",r"""数値線形代数は、\(Ax=b\)、最小二乗問題、固有値問題を計算機で解く方法を調べる分野です。計算機ではすべての数が約 \(u\approx1.1\times10^{-16}\) の相対的な丸め誤差をもち、行列は数百万行に及ぶこともあります。

答えを信頼できるかどうかは、別々の 2 つの問いで決まります。1 つ目は問題についての問いです。条件数 \(\kappa(A)=\|A\|\,\|A^{-1}\|=\sigma_{\max}/\sigma_{\min}\) は、データの相対的な変化が解をどこまで動かしうるかを \(\|\delta x\|/\|x\|\le\kappa(A)\,\|\delta b\|/\|b\|\) と抑えます。したがって、どんな方法を使っても約 \(\log_{10}\kappa\) 桁が危うくなります。2 つ目はアルゴリズムについての問いです。後退安定な方法は、近くの問題 \((A+\delta A)\hat x=b\) の厳密解を返します。ここで \(\|\delta A\|/\|A\|\) は \(u\) のほどよい倍数で、このとき前進誤差は高々およそ \(\kappa(A)\,u\) です。

ガウスの消去法は \(\tfrac23n^3\) 回の演算で \(PA=LU\) と分解します。行の交換をしないと、条件のまったく良い行列でも失敗することがあります。部分ピボット選択を行えば実用上は後退安定で、その誤差は \(U\) の成分の増大で決まります。ハウスホルダー鏡映やギブンス回転は、誤差を増幅しえない直交行列 \(Q\) による \(A=QR\) を与え、最小二乗法の標準的な道具です。

分解するとフィルインが起こる大きな疎行列では、クリロフ部分空間法は積 \(Av\) だけを使い、\(\mathcal K_k=\operatorname{span}\{r_0,Ar_0,\dots,A^{k-1}r_0\}\) の中で最良の近似を探します。対称正定値な \(A\) に対しては、共役勾配法がわずかなベクトルの記憶だけでそれを見つけ、\(\sqrt\kappa\) で決まる速さでエネルギーノルムの誤差を最小化します。

ここでの実験では、\(2\times2\) の連立方程式を短い 10 進演算で、ピボット選択なし・ありと回転の 3 通りで解き、条件数を選べる行列の右辺を摂動し、3 次元の 2 次関数の等位面の中で共役勾配法と最急降下法を競わせます。""",'applications','Matrices, determinants and inverses; eigenvalues and eigenvectors of symmetric matrices; the singular value decomposition; floating-point numbers and rounding','行列・行列式・逆行列、対称行列の固有値と固有ベクトル、特異値分解、浮動小数点数と丸め','MIT OpenCourseWare · 18.335J Introduction to Numerical Methods (Spring 2019)','https://ocw.mit.edu/courses/18-335j-introduction-to-numerical-methods-spring-2019/',[
L('nla-pivot','1. Pivoting: the growth factor and the error it causes','1. ピボット選択：成長因子とそれが生む誤差',
 r"""Elimination solves \(Ax=b\) by subtracting multiples of one row from the others until the matrix is upper triangular, which is the same as factoring \(A=LU\). Take the system \(\varepsilon x_1+x_2=1\), \(x_1+x_2=2\) with a tiny \(\varepsilon\). Its solution is \(x_1=1/(1-\varepsilon)\), \(x_2=(1-2\varepsilon)/(1-\varepsilon)\), both very close to \(1\), and the matrix is perfectly well conditioned, \(\kappa_\infty(A)\approx4\).

Try: Drag the gold point along the \(\varepsilon\) axis on the right and change the number of digits: the error without pivoting follows the line \(u/\varepsilon\) until it saturates at \(100\%\).

Eliminate with the tiny entry as the pivot and the multiplier is \(\ell_{21}=1/\varepsilon\). The new corner entry \(u_{22}=1-1/\varepsilon\) and the new right side \(2-1/\varepsilon\) are huge, and in arithmetic that keeps \(t\) significant digits the \(1\) and the \(2\) are rounded away once \(1/\varepsilon\) exceeds \(10^t\). Back substitution still finds \(x_2\approx1\), but then \(x_1=(1-x_2)/\varepsilon\) divides the leftover rounding error by \(\varepsilon\), and the computed \(x_1\) can come out as \(0\). Nothing about the problem caused this: the algorithm created entries of size \(1/\varepsilon\), and the information in the small entries was lost beside them.

Swapping the two rows first, partial pivoting, makes the pivot the largest entry in its column, so every multiplier has \(|\ell_{ij}|\le1\), the entries of \(U\) stay the size of those of \(A\), and the error falls to the level of the unit roundoff \(u=\tfrac12\cdot10^{1-t}\). The growth factor \(\rho=\max|u_{ij}|/\max|a_{ij}|\) measures the danger: Wilkinson's analysis bounds the backward error of elimination by a modest multiple of \(\rho\,u\). With partial pivoting \(\rho\le2^{n-1}\), a bound reached only by contrived matrices. The orthogonal route, a rotation that zeros \(a_{21}\) to give \(A=QR\), keeps \(\rho\le\sqrt2\) here with no pivoting at all, at about twice the cost.""",
 r"""消去法は、ある行の定数倍を他の行から引いていき、行列を上三角にすることで \(Ax=b\) を解きます。これは \(A=LU\) と分解するのと同じことです。\(\varepsilon\) をごく小さくして連立方程式 \(\varepsilon x_1+x_2=1\)、\(x_1+x_2=2\) を考えます。解は \(x_1=1/(1-\varepsilon)\)、\(x_2=(1-2\varepsilon)/(1-\varepsilon)\) で、どちらも \(1\) にごく近く、行列の条件はまったく良好で \(\kappa_\infty(A)\approx4\) です。

試す：右の図の金色の点を \(\varepsilon\) 軸に沿ってドラッグし、桁数を変えてみてください。ピボット選択なしの誤差は、\(100\%\) で頭打ちになるまで直線 \(u/\varepsilon\) に沿って増えます。

小さな成分をピボットにして消去すると、乗数は \(\ell_{21}=1/\varepsilon\) になります。新しい右下の成分 \(u_{22}=1-1/\varepsilon\) と新しい右辺 \(2-1/\varepsilon\) は巨大で、有効数字 \(t\) 桁を保つ演算では、\(1/\varepsilon\) が \(10^t\) を超えたとたんに \(1\) と \(2\) が丸めで消えます。後退代入でも \(x_2\approx1\) は求まりますが、そのあと \(x_1=(1-x_2)/\varepsilon\) は残った丸め誤差を \(\varepsilon\) で割るので、計算した \(x_1\) は \(0\) になることさえあります。原因は問題のほうにはありません。アルゴリズムが大きさ \(1/\varepsilon\) の成分を作り出し、その横で小さな成分の情報が失われたのです。

先に 2 つの行を入れ替える部分ピボット選択を行うと、ピボットはその列で最大の成分になるので、乗数はすべて \(|\ell_{ij}|\le1\) を満たし、\(U\) の成分は \(A\) の成分と同じ程度の大きさにとどまり、誤差は単位丸め誤差 \(u=\tfrac12\cdot10^{1-t}\) の程度まで下がります。危険の度合いを測るのが成長因子 \(\rho=\max|u_{ij}|/\max|a_{ij}|\) で、ウィルキンソンの解析は消去法の後退誤差を \(\rho\,u\) のほどよい倍数で抑えます。部分ピボット選択では \(\rho\le2^{n-1}\) で、この上界に達するのはわざと作った行列だけです。直交変換による方法、つまり \(a_{21}\) を消す回転で \(A=QR\) とする方法では、ピボット選択なしでもここでは \(\rho\le\sqrt2\) に保たれ、費用は約 2 倍です。""",
 [('Multiplier','乗数',r"\ell_{21}=\frac{a_{21}}{a_{11}}"),
  ('New corner entry','新しい右下の成分',r"u_{22}=a_{22}-\ell_{21}a_{12}"),
  ('Growth factor','成長因子',r"\rho=\frac{\max|u_{ij}|}{\max|a_{ij}|}"),
  ('Error in the solution','解の誤差',r"\frac{\|\hat x-x\|}{\|x\|}\lesssim\kappa(A)\,\rho\,u")],
 r"With \(t=4\) digits and \(\varepsilon=10^{-5}\), elimination without pivoting has \(\ell_{21}=10^5\) and \(u_{22}=\mathrm{fl}(1-10^5)=-1.000\times10^5\), so \(x_2=1\) and \(x_1=(1-1)/10^{-5}=0\): an error of \(100\%\). With the rows swapped, \(\ell_{21}=10^{-5}\) and \(u_{22}=\mathrm{fl}(1-10^{-5})=1.000\), and the computed \(x=(1,1)\) is correct to all four digits.",
 r"\(t=4\) 桁、\(\varepsilon=10^{-5}\) では、ピボット選択なしの消去で \(\ell_{21}=10^5\)、\(u_{22}=\mathrm{fl}(1-10^5)=-1.000\times10^5\) となるので、\(x_2=1\)、\(x_1=(1-1)/10^{-5}=0\) で、誤差は \(100\%\) です。行を入れ替えると \(\ell_{21}=10^{-5}\)、\(u_{22}=\mathrm{fl}(1-10^{-5})=1.000\) で、計算した \(x=(1,1)\) は 4 桁すべて正しくなります。",
 r"The arithmetic here keeps \(t\) significant decimal digits and rounds after every operation, a model of floating point; IEEE double precision has \(t\approx16\), where the same mechanism costs \(\log_{10}(1/\varepsilon)\) digits. Pivoting cures instability, not ill conditioning: on a nearly singular matrix every method loses about \(\log_{10}\kappa\) digits.",
 r"ここでの演算は有効数字 \(t\) 桁の 10 進数で、演算ごとに丸める浮動小数点の模型です。IEEE 倍精度は \(t\approx16\) で、同じしくみで \(\log_{10}(1/\varepsilon)\) 桁が失われます。ピボット選択が治すのは不安定性で、悪条件ではありません。ほとんど特異な行列では、どの方法でも約 \(\log_{10}\kappa\) 桁が失われます。",
 r'Why is the computed \(x_2\) accurate without pivoting while \(x_1\) is wrong?',r'ピボット選択なしでも \(x_2\) は正確なのに、\(x_1\) が誤っているのはなぜですか？',
 r"\(x_2\) is the ratio of two huge numbers, each rounded with relative error about \(u\), so it is right to about \(u\). Then \(x_1=(1-x_2)/\varepsilon\) cancels the leading digits and divides the remaining absolute error by the tiny pivot, giving an error of about \(u/\varepsilon\).",
 r"\(x_2\) は、それぞれ相対誤差約 \(u\) で丸められた 2 つの巨大な数の比なので、およそ \(u\) の精度で正しくなります。そのあと \(x_1=(1-x_2)/\varepsilon\) は上位の桁を打ち消し合い、残った絶対誤差を小さなピボットで割るので、誤差は約 \(u/\varepsilon\) になります。",
 [p('le',r'Small entry \(\log_{10}\varepsilon\)',r'小さな成分 \(\log_{10}\varepsilon\)',-12,-0.5,0.1,-5),p('t',r'Significant digits \(t\)',r'有効数字 \(t\)',3,12,1,4)]),
L('nla-condition','2. The condition number: how far an answer can move','2. 条件数：答えがどこまで動きうるか',
 r"""For a square invertible \(A\), the singular value decomposition \(A=U\Sigma V^{\mathsf T}\) says that \(A\) turns the unit circle into an ellipse with semi-axes \(\sigma_1\mathbf u_1\) and \(\sigma_2\mathbf u_2\), drawn on the left. Solving \(Ax=b\) runs the map backwards, and \(A^{-1}\) stretches by \(1/\sigma_2\) along \(\mathbf u_2\), the short axis of that ellipse, but only by \(1/\sigma_1\) along \(\mathbf u_1\).

Try: Drag \(b\) and \(\delta b\), and look for the directions that make the ratio in the readout as large as possible.

Now perturb the data: \(b\) becomes \(b+\delta b\) with \(\|\delta b\|=r\|b\|\), anywhere on the small orange circle around \(b\). The solutions fill an ellipse around \(x=A^{-1}b\) with semi-axes \(r\|b\|/\sigma_1\) along \(\mathbf v_1\) and \(r\|b\|/\sigma_2\) along \(\mathbf v_2\). The relative change in the answer divided by the relative change in the data is the amplification factor, and it lies between \(1/\kappa\) and \(\kappa=\sigma_1/\sigma_2\).

The worst case needs two things at once: \(b\) along \(\mathbf u_1\), so that \(x\) is as small as it can be for its \(\|b\|\), and \(\delta b\) along \(\mathbf u_2\), so that its preimage is as large as it can be. Drag \(b\) and \(\delta b\) to find it: the readout's ratio reaches \(\kappa\) exactly there. This is the meaning of \(\kappa(A)=\|A\|\,\|A^{-1}\|\), a statement about the problem made before any algorithm is chosen.

In floating point \(b\) is already uncertain in its last digit, \(r\approx u\), so a solution can lose up to \(\log_{10}\kappa\) decimal digits however it is computed, and a backward stable method loses no more than that. The same bound holds to first order for perturbations of \(A\) itself, \(\|\delta x\|/\|x\|\lesssim\kappa\,\|\delta A\|/\|A\|\). Turn \(\kappa\) up to \(1000\) and the ellipse of possible answers becomes a long needle along \(\mathbf v_2\): the data pin down the component of \(x\) along \(\mathbf v_1\) well and the component along \(\mathbf v_2\) badly, which is what an ill conditioned problem looks like.""",
 r"""正方で正則な \(A\) について、特異値分解 \(A=U\Sigma V^{\mathsf T}\) は、\(A\) が単位円を半軸 \(\sigma_1\mathbf u_1\) と \(\sigma_2\mathbf u_2\) の楕円に変えることを示しています（左の図）。\(Ax=b\) を解くのはこの写像を逆にたどることで、\(A^{-1}\) はその楕円の短軸 \(\mathbf u_2\) の方向には \(1/\sigma_2\) 倍に伸ばしますが、\(\mathbf u_1\) の方向には \(1/\sigma_1\) 倍しか伸ばしません。

試す：\(b\) と \(\delta b\) をドラッグして、読み取り欄の比が最も大きくなる向きを探してください。

ここでデータを摂動します。\(b\) が \(\|\delta b\|=r\|b\|\) の \(b+\delta b\) になり、\(\delta b\) は \(b\) のまわりの小さなオレンジの円の上のどこでもよいとします。解は \(x=A^{-1}b\) のまわりの楕円を埋め、その半軸は \(\mathbf v_1\) 方向に \(r\|b\|/\sigma_1\)、\(\mathbf v_2\) 方向に \(r\|b\|/\sigma_2\) です。答えの相対的な変化をデータの相対的な変化で割ったものが増幅率で、\(1/\kappa\) と \(\kappa=\sigma_1/\sigma_2\) の間にあります。

最悪の場合には 2 つの条件が同時に必要です。\(b\) が \(\mathbf u_1\) の方向にあって、\(\|b\|\) に対して \(x\) ができるだけ小さくなること、そして \(\delta b\) が \(\mathbf u_2\) の方向にあって、その逆像ができるだけ大きくなることです。\(b\) と \(\delta b\) をドラッグして探してみてください。読み取り欄の比はちょうどそこで \(\kappa\) に達します。これが \(\kappa(A)=\|A\|\,\|A^{-1}\|\) の意味で、アルゴリズムを選ぶ前の、問題についての主張です。

浮動小数点では \(b\) はすでに最後の桁が不確かで \(r\approx u\) なので、どう計算しても解は最大 \(\log_{10}\kappa\) 桁を失いえて、後退安定な方法が失うのはそれ以下です。\(A\) 自体の摂動についても 1 次の近似で同じ評価 \(\|\delta x\|/\|x\|\lesssim\kappa\,\|\delta A\|/\|A\|\) が成り立ちます。\(\kappa\) を \(1000\) まで上げると、ありうる答えの楕円は \(\mathbf v_2\) 方向の細長い針になります。データは \(x\) の \(\mathbf v_1\) 方向の成分をよく決めますが、\(\mathbf v_2\) 方向の成分はほとんど決めません。これが悪条件の問題の姿です。""",
 [('Singular value decomposition','特異値分解',r"A=U\Sigma V^{\mathsf T}"),
  ('Condition number','条件数',r"\kappa(A)=\|A\|_2\,\|A^{-1}\|_2=\frac{\sigma_1}{\sigma_2}"),
  ('Bound on the change','変化の上界',r"\frac{\|\delta x\|}{\|x\|}\le\kappa(A)\,\frac{\|\delta b\|}{\|b\|}")],
 r"The matrix with rows \((1,1)\) and \((1,1.001)\) has \(\sigma_1\approx2.0005\) and \(\sigma_2\approx5.0\times10^{-4}\), so \(\kappa\approx4002\). With \(b=(2,2.001)\) the solution is \(x=(1,1)\). Changing \(b_2\) to \(2.002\), a relative change of \(3.5\times10^{-4}\), gives \(x=(0,2)\), a relative change of \(1\): an amplification of about \(2829\).",
 r"行が \((1,1)\) と \((1,1.001)\) の行列は \(\sigma_1\approx2.0005\)、\(\sigma_2\approx5.0\times10^{-4}\) なので \(\kappa\approx4002\) です。\(b=(2,2.001)\) なら解は \(x=(1,1)\) です。\(b_2\) を \(2.002\) に変える相対変化 \(3.5\times10^{-4}\) で解は \(x=(0,2)\) になり、相対変化は \(1\) です。増幅率は約 \(2829\) です。",
 r"The bound is about the worst direction; for a particular \(b\) and \(\delta b\) the actual amplification can be far smaller. Conditioning is not a small determinant: \(10^{-3}I\) has determinant \(10^{-6}\) in two dimensions yet \(\kappa=1\). The \(x\) panel is rescaled to fit, so its scale changes with \(\kappa\).",
 r"この評価は最悪の方向についてのもので、特定の \(b\) と \(\delta b\) では実際の増幅率はずっと小さいこともあります。悪条件は行列式が小さいことではありません。2 次元の \(10^{-3}I\) の行列式は \(10^{-6}\) ですが、\(\kappa=1\) です。\(x\) の図は収まるように縮尺を変えるので、\(\kappa\) によって縮尺が変わります。",
 r'For a fixed \(b\), which direction of \(\delta b\) does the least damage?',r'\(b\) を固定したとき、どの方向の \(\delta b\) が最も害が少ないですか？',
 r"Along \(\mathbf u_1\): its preimage \(\delta x=(\|\delta b\|/\sigma_1)\,\mathbf v_1\) is as short as possible, \(\|\delta x\|=\|\delta b\|/\sigma_1\).",
 r"\(\mathbf u_1\) の方向です。その逆像 \(\delta x=(\|\delta b\|/\sigma_1)\,\mathbf v_1\) は可能な限り短く、\(\|\delta x\|=\|\delta b\|/\sigma_1\) です。",
 [p('lk',r'Condition number \(\log_{10}\kappa\)',r'条件数 \(\log_{10}\kappa\)',0,3,0.05,1.3),p('th',r'Output axis angle \(\theta\) of \(\mathbf u_1\) (°)',r'\(\mathbf u_1\) の向き \(\theta\)（°）',0,180,1,25),p('bang',r'Direction of \(b\) (°)',r'\(b\) の向き（°）',0,360,1,30),p('dang',r'Direction of \(\delta b\) (°)',r'\(\delta b\) の向き（°）',0,360,1,125),p('r',r'Relative size \(r=\|\delta b\|/\|b\|\)',r'相対的な大きさ \(r=\|\delta b\|/\|b\|\)',0.02,0.3,0.01,0.12)]),
L('nla-cg','3. Conjugate gradients against steepest descent','3. 共役勾配法と最急降下法',
 r"""For a symmetric positive definite \(A\), solving \(Ax=b\) is the same as minimizing the quadratic \(f(x)=\tfrac12x^{\mathsf T}Ax-b^{\mathsf T}x\), whose gradient is the residual with a minus sign, \(\nabla f=Ax-b=-r\). Its level sets are ellipsoids with axes along the eigenvectors of \(A\) and semi-axes proportional to \(1/\sqrt{\lambda_i}\); the scene shows one of them in three dimensions, with the solution at its center.

Try: Drag the gold starting point over the outer level surface, and press Play to run the iterations.

Steepest descent moves along \(r_k\) to the lowest point on that line, \(\alpha_k=r_k^{\mathsf T}r_k/r_k^{\mathsf T}Ar_k\). Each new gradient is orthogonal to the last, so in a long thin ellipsoid the path zigzags across the valley, and the error in the energy norm \(\|e\|_A=\sqrt{e^{\mathsf T}Ae}\) shrinks per step by at most \((\kappa-1)/(\kappa+1)\), with \(\kappa=\lambda_{\max}/\lambda_{\min}\).

Conjugate gradients, published by Hestenes and Stiefel in 1952, keeps one more vector. Each search direction is made \(A\)-conjugate to all the previous ones, \(p_i^{\mathsf T}Ap_j=0\), by adding to the residual a multiple \(\beta_k=r_{k+1}^{\mathsf T}r_{k+1}/r_k^{\mathsf T}r_k\) of the old direction. Conjugacy means that a minimization along \(p_k\) never spoils the earlier ones, so \(x_k\) minimizes \(\|e\|_A\) over the whole Krylov space \(x_0+\operatorname{span}\{r_0,Ar_0,\dots,A^{k-1}r_0\}\). In exact arithmetic it therefore finishes in at most \(n\) steps, three in the scene, and with many unknowns it reaches a useful accuracy far sooner.

The error is \(\min_p\|p(A)e_0\|_A\) over polynomials of degree \(k\) with \(p(0)=1\), and a scaled Chebyshev polynomial on \([\lambda_{\min},\lambda_{\max}]\) gives \(\|e_k\|_A\le2\bigl(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^k\|e_0\|_A\). The number of steps for a fixed accuracy grows like \(\sqrt\kappa\) instead of \(\kappa\): for \(\kappa=10^4\), about a hundred times fewer. The right panel runs both methods on a \(200\times200\) diagonal matrix with eigenvalues spread evenly over \([1,\kappa]\) and compares them with the two bounds.""",
 r"""対称正定値な \(A\) について、\(Ax=b\) を解くことは 2 次関数 \(f(x)=\tfrac12x^{\mathsf T}Ax-b^{\mathsf T}x\) を最小化することと同じで、その勾配は残差の符号を変えたもの \(\nabla f=Ax-b=-r\) です。等位集合は、\(A\) の固有ベクトルの方向に軸をもち、半軸が \(1/\sqrt{\lambda_i}\) に比例する楕円体です。3D の図はその 1 つを 3 次元で示していて、解はその中心にあります。

試す：金色の出発点を外側の等位面の上でドラッグし、再生を押すと反復が進みます。

最急降下法は \(r_k\) の方向に進み、その直線上の最も低い点 \(\alpha_k=r_k^{\mathsf T}r_k/r_k^{\mathsf T}Ar_k\) で止まります。新しい勾配はいつも直前の勾配と直交するので、細長い楕円体の中では道筋は谷を横切ってジグザグに進み、エネルギーノルム \(\|e\|_A=\sqrt{e^{\mathsf T}Ae}\) の誤差は 1 ステップで高々 \((\kappa-1)/(\kappa+1)\) 倍にしか縮みません。ここで \(\kappa=\lambda_{\max}/\lambda_{\min}\) です。

1952 年にヘステネスとスティーフェルが発表した共役勾配法は、ベクトルをもう 1 つ覚えておきます。残差に古い方向の \(\beta_k=r_{k+1}^{\mathsf T}r_{k+1}/r_k^{\mathsf T}r_k\) 倍を加えることで、各探索方向をそれまでのすべての方向と \(A\) 共役 \(p_i^{\mathsf T}Ap_j=0\) にします。共役であるため、\(p_k\) に沿った最小化がそれまでの最小化を台無しにすることはなく、\(x_k\) はクリロフ空間 \(x_0+\operatorname{span}\{r_0,Ar_0,\dots,A^{k-1}r_0\}\) 全体で \(\|e\|_A\) を最小化します。したがって厳密な演算では高々 \(n\) ステップで終わり（図では 3 ステップ）、未知数が多いときにはずっと早く実用的な精度に達します。

誤差は \(p(0)=1\) を満たす \(k\) 次の多項式についての \(\min_p\|p(A)e_0\|_A\) で、\([\lambda_{\min},\lambda_{\max}]\) に合わせて縮尺したチェビシェフ多項式から \(\|e_k\|_A\le2\bigl(\tfrac{\sqrt\kappa-1}{\sqrt\kappa+1}\bigr)^k\|e_0\|_A\) が得られます。一定の精度に必要なステップ数は \(\kappa\) ではなく \(\sqrt\kappa\) のように増え、\(\kappa=10^4\) ならおよそ 100 分の 1 です。右の図は、固有値が \([1,\kappa]\) に等間隔に並ぶ \(200\times200\) の対角行列で両方の方法を走らせ、2 つの上界と比べています。""",
 [('Step','反復の一歩',r"\begin{aligned}x_{k+1}&=x_k+\alpha_kp_k\\\alpha_k&=\frac{r_k^{\mathsf T}r_k}{p_k^{\mathsf T}Ap_k}\end{aligned}"),
  ('Next direction','次の方向',r"p_{k+1}=r_{k+1}+\beta_kp_k"),
  ('Bound on the error','誤差の上界',r"\|e_k\|_A\le2\Bigl(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\Bigr)^k\|e_0\|_A")],
 r"With \(\kappa=100\), steepest descent's factor is \(99/101\approx0.980\), so reducing the error by \(10^{-6}\) can take \(\ln10^6/\ln(101/99)\approx691\) steps. The conjugate gradient factor is \(9/11\approx0.818\), and \(\ln(2\cdot10^6)/\ln(11/9)\approx73\) steps suffice.",
 r"\(\kappa=100\) では最急降下法の係数は \(99/101\approx0.980\) なので、誤差を \(10^{-6}\) 倍にするには \(\ln10^6/\ln(101/99)\approx691\) ステップかかることがあります。共役勾配法の係数は \(9/11\approx0.818\) で、\(\ln(2\cdot10^6)/\ln(11/9)\approx73\) ステップで足ります。",
 r"In floating point the directions slowly lose conjugacy, so conjugate gradients does not stop exactly at step \(n\), but it still converges, and on large problems \(n\) steps are never wanted. The bound depends only on \(\kappa\); clustered eigenvalues make the method much faster than the bound, which is what preconditioning aims for when it replaces \(A\) by \(M^{-1}A\).",
 r"浮動小数点では方向が少しずつ共役性を失うので、共役勾配法はちょうど \(n\) ステップでは止まりませんが、それでも収束します。大きな問題で \(n\) ステップも回すことはありません。上界は \(\kappa\) だけで決まります。固有値が集まっているとこの方法は上界よりずっと速くなり、\(A\) を \(M^{-1}A\) に置き換える前処理が狙うのはそれです。",
 r'Why does conjugate gradients solve the \(3\times3\) problem in three steps from any starting point?',r'共役勾配法が \(3\times3\) の問題を、どの出発点からでも 3 ステップで解くのはなぜですか？',
 r"The three directions are \(A\)-conjugate, hence linearly independent and a basis of \(\mathbb R^3\). Writing \(e_0\) in that basis, each exact line minimization removes exactly one component, so after three steps the error is zero.",
 r"3 つの方向は \(A\) 共役なので一次独立で、\(\mathbb R^3\) の基底になります。\(e_0\) をその基底で書くと、各ステップの厳密な直線上の最小化がちょうど 1 つの成分を取り除くので、3 ステップで誤差は 0 になります。",
 [p('lk',r'Condition number \(\log_{10}\kappa\)',r'条件数 \(\log_{10}\kappa\)',0.3,3,0.05,1.4),p('az',r'Starting point: longitude (°)',r'出発点：経度（°）',-180,180,1,35),p('el',r'Starting point: latitude (°)',r'出発点：緯度（°）',-80,80,1,25)])])
