# Addition by hand: ordinary differential equations, how to solve the linear ones (exec'd by build.py). All three labs are 2D.
add_expansion('ordinary-differential-equations','Ordinary differential equations: solving the linear ones','常微分方程式：線形方程式を解く',r"""An ordinary differential equation relates an unknown function of one variable to its derivatives. It is linear when the unknown and its derivatives appear only to the first power and are never multiplied together: \(y^{(n)}+a_{n-1}(t)\,y^{(n-1)}+\dots+a_1(t)\,y'+a_0(t)\,y=f(t)\). Linearity is the whole reason these equations can be solved by a method rather than by luck.

Write the left side as \(\mathcal L[y]\). Then \(\mathcal L[c_1y_1+c_2y_2]=c_1\mathcal L[y_1]+c_2\mathcal L[y_2]\), so solutions of the homogeneous equation \(\mathcal L[y]=0\) form a vector space, and any two solutions of \(\mathcal L[y]=f\) differ by a solution of \(\mathcal L[y]=0\). Every solution is therefore \(y=y_p+c_1y_1+\dots+c_ny_n\): one particular solution plus the general homogeneous solution. When the coefficients and \(f\) are continuous on an interval, the existence and uniqueness theorem gives exactly one solution for each choice of \(y(t_0),y'(t_0),\dots,y^{(n-1)}(t_0)\), so the homogeneous solutions form a space of dimension exactly \(n\), and \(n\) solutions are a basis precisely when their Wronskian \(\det\bigl(y_j^{(i)}\bigr)\) is not zero.

For a first-order equation \(y'+P(t)y=Q(t)\) an integrating factor \(e^{\int P}\) finishes the job. For higher order the decisive case is constant coefficients, where the trial solution \(y=e^{rt}\) turns calculus into algebra: \(\mathcal L[e^{rt}]=P(r)\,e^{rt}\) with \(P\) the characteristic polynomial, so every root gives a solution, a root of multiplicity \(m\) gives \(e^{rt},te^{rt},\dots,t^{m-1}e^{rt}\), and a complex pair \(\alpha\pm i\beta\) gives the real solutions \(e^{\alpha t}\cos\beta t\) and \(e^{\alpha t}\sin\beta t\).

The same idea, written for a vector \(x=(y,y',\dots)\), is the system \(x'=Ax\) with solution \(x(t)=e^{tA}x(0)\), and the characteristic polynomial reappears as \(\det(\lambda I-A)\). The Laplace transform packages all of this into one algebraic step that also handles switches and impulses in the forcing.

The experiments build a solution from its characteristic roots and initial values, then add a forcing and watch transient and steady state separate; follow \(e^{tA}\) on the plane with the trace-determinant classification beside it; and take a forced equation through the Laplace transform, partial fractions and back, with the convolution integral drawn as an area.""",r"""常微分方程式とは、1 変数の未知関数とその導関数の関係を表す式です。未知関数とその導関数が 1 乗でしか現れず、互いに掛け合わされることもないとき、方程式は線形であるといいます。形は \(y^{(n)}+a_{n-1}(t)\,y^{(n-1)}+\dots+a_1(t)\,y'+a_0(t)\,y=f(t)\) です。これらの方程式が、運に頼らず方法によって解けるのは、すべて線形性のおかげです。

左辺を \(\mathcal L[y]\) と書くと \(\mathcal L[c_1y_1+c_2y_2]=c_1\mathcal L[y_1]+c_2\mathcal L[y_2]\) なので、同次方程式 \(\mathcal L[y]=0\) の解はベクトル空間をなし、\(\mathcal L[y]=f\) の二つの解の差は \(\mathcal L[y]=0\) の解になります。したがって、どの解も \(y=y_p+c_1y_1+\dots+c_ny_n\)、つまり一つの特殊解と同次方程式の一般解の和です。係数と \(f\) がある区間で連続なら、存在と一意性の定理によって \(y(t_0),y'(t_0),\dots,y^{(n-1)}(t_0)\) の選び方ごとに解がちょうど一つあります。ですから同次方程式の解の空間はちょうど \(n\) 次元で、\(n\) 個の解が基底になるのは、ロンスキアン \(\det\bigl(y_j^{(i)}\bigr)\) が 0 でないときに限ります。

1 階の方程式 \(y'+P(t)y=Q(t)\) は積分因子 \(e^{\int P}\) で解けます。高階で決定的なのは定数係数の場合で、試しの解 \(y=e^{rt}\) が微積分を代数に変えます。特性多項式を \(P\) とすると \(\mathcal L[e^{rt}]=P(r)\,e^{rt}\) なので、根の一つ一つが解を与えます。重複度 \(m\) の根からは \(e^{rt},te^{rt},\dots,t^{m-1}e^{rt}\) が得られ、複素共役な根の対 \(\alpha\pm i\beta\) からは実数解 \(e^{\alpha t}\cos\beta t\) と \(e^{\alpha t}\sin\beta t\) が得られます。

同じ考えをベクトル \(x=(y,y',\dots)\) について書くと系 \(x'=Ax\) になり、解は \(x(t)=e^{tA}x(0)\)、特性多項式は \(\det(\lambda I-A)\) として再び現れます。ラプラス変換はこれらすべてを一度の代数的な操作にまとめ、外力のスイッチやインパルスも扱えます。

ここでの実験では、特性根と初期値から解を組み立て、外力を加えて過渡解と定常解が分かれる様子を見ます。次に、トレース・行列式による分類を横に置いて平面上の \(e^{tA}\) を追います。最後に、外力のある方程式をラプラス変換し、部分分数に分け、元に戻す過程を、面積として描いたたたみこみ積分とともにたどります。""",'analysis','Calculus (derivatives, integrals, the exponential function), complex numbers and Euler\'s formula, 2-by-2 matrices and their eigenvalues, partial fractions','微積分（導関数、積分、指数関数）、複素数とオイラーの公式、2 次正方行列とその固有値、部分分数分解','MIT OpenCourseWare · 18.03 Differential Equations','https://ocw.mit.edu/courses/18-03-differential-equations-spring-2010/',[
L('odes-characteristic-roots','1. Characteristic roots, initial values and forcing','1. 特性根、初期値、外力',
 r"""Take \(y''+py'+qy=0\) with constant \(p,q\). Substituting \(y=e^{rt}\) gives \((r^2+pr+q)e^{rt}=0\), so \(e^{rt}\) is a solution exactly when \(r\) is a root of the characteristic polynomial \(r^2+pr+q\). Two different roots give two independent solutions and \(y=c_1e^{r_1t}+c_2e^{r_2t}\).

Try: Drag the roots, set the initial values on the graph, and switch on the forcing.

A double root \(r\) gives only \(e^{rt}\); the second solution is \(te^{rt}\), because \(r\) is also a root of the derivative \(2r+p\). A complex pair \(\alpha\pm i\beta\) gives the complex solutions \(e^{(\alpha\pm i\beta)t}\), whose real and imaginary parts \(e^{\alpha t}\cos\beta t\), \(e^{\alpha t}\sin\beta t\) are real solutions.

So the position of the roots in the complex plane is the whole story: the real part is the growth or decay rate, the imaginary part the angular frequency. The two constants are then fixed by \(y(0)\) and \(y'(0)\).

With a forcing \(F\cos\omega t\) on the right, linearity splits the solution into the homogeneous part, the transient, and one particular solution. Undetermined coefficients finds it: try \(y_p=\operatorname{Re}(Ce^{i\omega t})\), which gives \(C\,P(i\omega)=F\). This works unless \(i\omega\) is itself a root, in which case the trial must be multiplied by \(t\): resonance.""",
 r"""定数 \(p,q\) をもつ \(y''+py'+qy=0\) を考えます。\(y=e^{rt}\) を代入すると \((r^2+pr+q)e^{rt}=0\) となるので、\(e^{rt}\) が解になるのは、\(r\) が特性多項式 \(r^2+pr+q\) の根であるとき、かつそのときに限ります。異なる二つの根からは独立な二つの解が得られ、\(y=c_1e^{r_1t}+c_2e^{r_2t}\) です。

試す：根をドラッグし、グラフ上で初期値を設定し、外力を加えてみてください。

重根 \(r\) からは \(e^{rt}\) しか得られませんが、\(r\) は導関数 \(2r+p\) の根でもあるので、二つ目の解は \(te^{rt}\) です。複素共役な根の対 \(\alpha\pm i\beta\) からは複素数解 \(e^{(\alpha\pm i\beta)t}\) が得られ、その実部と虚部 \(e^{\alpha t}\cos\beta t\)、\(e^{\alpha t}\sin\beta t\) が実数解です。

つまり、複素平面での根の位置がすべてを決めます。実部は増大や減衰の速さ、虚部は角振動数です。二つの定数は \(y(0)\) と \(y'(0)\) で決まります。

右辺に外力 \(F\cos\omega t\) があると、線形性によって解は同次方程式の解（過渡解）と一つの特殊解に分かれます。特殊解は未定係数法で求めます。\(y_p=\operatorname{Re}(Ce^{i\omega t})\) を試すと \(C\,P(i\omega)=F\) となります。これがうまくいかないのは \(i\omega\) 自身が根のときだけで、その場合は試す関数に \(t\) を掛けなければなりません。これが共振です。""",
 [('Equation','方程式',r"y''+py'+qy=F\cos\omega t"),
  ('Characteristic polynomial','特性多項式',r"P(r)=r^2+pr+q"),
  ('Homogeneous solution','同次方程式の解',r"y_h=\begin{cases}c_1e^{r_1t}+c_2e^{r_2t}\\(c_1+c_2t)e^{rt}\\e^{\alpha t}(c_1\cos\beta t+c_2\sin\beta t)\end{cases}"),
  ('Particular solution','特殊解',r"\begin{aligned}y_p&=\operatorname{Re}\frac{Fe^{i\omega t}}{P(i\omega)}\\&=\frac{F\bigl((q-\omega^2)\cos\omega t+p\omega\sin\omega t\bigr)}{(q-\omega^2)^2+p^2\omega^2}\end{aligned}")],
 r"Solve \(y''+2y'+5y=0\), \(y(0)=1\), \(y'(0)=0\). The roots of \(r^2+2r+5\) are \(-1\pm2i\), so \(y=e^{-t}(c_1\cos2t+c_2\sin2t)\). Then \(y(0)=c_1=1\) and \(y'(0)=-c_1+2c_2=0\) give \(c_2=\tfrac12\): \(y=e^{-t}(\cos2t+\tfrac12\sin2t)\). Now add the forcing \(3\cos t\): \(P(i)=5-1+2i=4+2i\), so \(y_p=\operatorname{Re}\frac{3e^{it}}{4+2i}=\tfrac35\cos t+\tfrac3{10}\sin t\), of amplitude \(3/|4+2i|=3/\sqrt{20}\approx0.671\).",
 r"\(y''+2y'+5y=0\)、\(y(0)=1\)、\(y'(0)=0\) を解きます。\(r^2+2r+5\) の根は \(-1\pm2i\) なので \(y=e^{-t}(c_1\cos2t+c_2\sin2t)\) です。\(y(0)=c_1=1\)、\(y'(0)=-c_1+2c_2=0\) から \(c_2=\tfrac12\) となり、\(y=e^{-t}(\cos2t+\tfrac12\sin2t)\) です。次に外力 \(3\cos t\) を加えます。\(P(i)=5-1+2i=4+2i\) なので \(y_p=\operatorname{Re}\frac{3e^{it}}{4+2i}=\tfrac35\cos t+\tfrac3{10}\sin t\) で、振幅は \(3/|4+2i|=3/\sqrt{20}\approx0.671\) です。",
 r"The initial conditions are imposed on the whole solution \(y_h+y_p\), not on \(y_h\) alone: fitting \(c_1,c_2\) before adding \(y_p\) is the most common mistake. The trial \(y_p=C\cos\omega t\) without a sine term fails whenever \(p\neq0\), since the damping term turns a cosine into a sine. The roots here are parametrized so that every case is exactly reachable; real equations rarely have an exact double root, which is why critical damping is a boundary rather than a region.",
 r"初期条件を課すのは解全体 \(y_h+y_p\) に対してで、\(y_h\) だけに対してではありません。\(y_p\) を加える前に \(c_1,c_2\) を決めてしまうのが最もよくある誤りです。正弦の項のない \(y_p=C\cos\omega t\) という試しは、\(p\neq0\) ならいつも失敗します。減衰の項が余弦を正弦に変えるからです。ここでは、どの場合もちょうど実現できるように根をパラメータにしています。現実の方程式がちょうど重根をもつことはまれで、臨界減衰が領域ではなく境界であるのはそのためです。",
 'Why does resonance require a factor t in the particular solution?','共振のとき、特殊解に t の因子が必要なのはなぜですか？',
 r"If \(i\omega\) is a root of \(P\), then \(P(i\omega)=0\), so \(\mathcal L[e^{i\omega t}]=P(i\omega)e^{i\omega t}=0\): the trial function solves the homogeneous equation and cannot produce a non-zero forcing. Differentiating \(\mathcal L[e^{rt}]=P(r)e^{rt}\) in \(r\) gives \(\mathcal L[te^{rt}]=\bigl(P'(r)+tP(r)\bigr)e^{rt}=P'(i\omega)e^{i\omega t}\) at \(r=i\omega\), which is not zero for a simple root.",
 r"\(i\omega\) が \(P\) の根なら \(P(i\omega)=0\) なので \(\mathcal L[e^{i\omega t}]=P(i\omega)e^{i\omega t}=0\) です。試す関数は同次方程式の解になり、0 でない外力を生み出せません。\(\mathcal L[e^{rt}]=P(r)e^{rt}\) を \(r\) で微分すると \(\mathcal L[te^{rt}]=\bigl(P'(r)+tP(r)\bigr)e^{rt}\) で、\(r=i\omega\) では \(P'(i\omega)e^{i\omega t}\) になり、単根なら 0 ではありません。",
 [p('sr',r'Mean of the roots \(\sigma\)',r'根の平均 \(\sigma\)',-2,1,0.05,-0.4),p('si',r'Imaginary part \(\beta\) (if negative: real roots \(\sigma\pm|\beta|\))',r'虚部 \(\beta\)（負のとき：実根 \(\sigma\pm|\beta|\)）',-2,3,0.05,2),p('y0',r'Initial value \(y(0)\)',r'初期値 \(y(0)\)',-2,2,0.05,1),p('v0',r"Initial slope \(y'(0)\)",r"初期の傾き \(y'(0)\)",-4,4,0.05,0),p('F',r'Forcing amplitude \(F\)',r'外力の振幅 \(F\)',0,3,0.05,0),p('w',r'Forcing frequency \(\omega\)',r'外力の角振動数 \(\omega\)',0,3,0.05,1.5)]),
L('odes-matrix-exponential','2. Linear systems and the matrix exponential','2. 線形系と行列指数関数',
 r"""A system \(x'=Ax\) with a constant matrix has the solution \(x(t)=e^{tA}x(0)\), where \(e^{tA}=\sum_k t^kA^k/k!\) is defined by the same series as the scalar exponential and satisfies \(\tfrac{d}{dt}e^{tA}=Ae^{tA}\). The series is not how one computes it.

Try: Edit \(A\), drag \(x(0)\), drag the point on the trace-determinant plane, and run the flow to watch \(e^{tA}\) carry the unit circle into an ellipse.

If \(Av=\lambda v\) then \(e^{tA}v=e^{\lambda t}v\), so in a basis of eigenvectors the system splits into scalar equations, and \(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\). For a \(2\times2\) matrix there is a closed form that never needs the eigenvectors: with \(\mu=\tfrac12\operatorname{tr}A\) and \(\delta=\mu^2-\det A\), Cayley-Hamilton gives \((A-\mu I)^2=\delta I\), and summing the series in even and odd powers yields \(e^{tA}=e^{\mu t}\bigl(C(t)I+S(t)(A-\mu I)\bigr)\), with \(C=\cosh\sqrt\delta\,t\), \(S=\sinh(\sqrt\delta\,t)/\sqrt\delta\) for \(\delta>0\), their trigonometric versions for \(\delta<0\), and \(C=1\), \(S=t\) for \(\delta=0\).

Everything therefore depends only on the trace \(\tau\) and the determinant \(\Delta\): the eigenvalues solve \(\lambda^2-\tau\lambda+\Delta=0\), and the point \((\tau,\Delta)\) on the trace-determinant plane names the picture. Below the axis is a saddle; above the parabola \(\tau^2=4\Delta\) are spirals; between them are nodes; on the positive \(\Delta\) axis are centers.""",
 r"""定数行列の系 \(x'=Ax\) の解は \(x(t)=e^{tA}x(0)\) です。ここで \(e^{tA}=\sum_k t^kA^k/k!\) は数の指数関数と同じ級数で定義され、\(\tfrac{d}{dt}e^{tA}=Ae^{tA}\) を満たします。ただし、実際に計算するときは級数を使いません。

試す：\(A\) を変え、\(x(0)\) をドラッグし、トレース・行列式平面の点をドラッグし、流れを動かして、\(e^{tA}\) が単位円を楕円に運ぶ様子を見てください。

\(Av=\lambda v\) なら \(e^{tA}v=e^{\lambda t}v\) なので、固有ベクトルの基底では系は数の方程式に分かれ、\(x(t)=c_1e^{\lambda_1t}v_1+c_2e^{\lambda_2t}v_2\) となります。\(2\times2\) 行列には、固有ベクトルを使わない閉じた式があります。\(\mu=\tfrac12\operatorname{tr}A\)、\(\delta=\mu^2-\det A\) とおくと、ケーリー・ハミルトンの定理から \((A-\mu I)^2=\delta I\) となり、級数を偶数次と奇数次に分けて足すと \(e^{tA}=e^{\mu t}\bigl(C(t)I+S(t)(A-\mu I)\bigr)\) が得られます。\(\delta>0\) なら \(C=\cosh\sqrt\delta\,t\)、\(S=\sinh(\sqrt\delta\,t)/\sqrt\delta\)、\(\delta<0\) ならその三角関数版、\(\delta=0\) なら \(C=1\)、\(S=t\) です。

したがってすべてはトレース \(\tau\) と行列式 \(\Delta\) だけで決まります。固有値は \(\lambda^2-\tau\lambda+\Delta=0\) の解で、トレース・行列式平面上の点 \((\tau,\Delta)\) が図の型を決めます。軸より下は鞍点、放物線 \(\tau^2=4\Delta\) より上は渦状点、その間は結節点、\(\Delta\) 軸の正の部分は中心です。""",
 [('System and solution','系とその解',r"\begin{aligned}&x'=Ax\\&x(t)=e^{tA}x(0)\end{aligned}"),
  ('Closed form','閉じた式',r"\begin{aligned}&e^{tA}=e^{\mu t}\Bigl(C(t)\,I+S(t)\,(A-\mu I)\Bigr)\\&\mu=\tfrac{\tau}{2},\ \ \delta=\mu^2-\Delta\end{aligned}"),
  ('Eigenvalues','固有値',r"\lambda^2-\tau\lambda+\Delta=0"),
  ('Growth of areas','面積の増え方',r"\det e^{tA}=e^{\tau t}")],
 r"Take \(A=\begin{pmatrix}1&1\\2&0\end{pmatrix}\): \(\tau=1\), \(\Delta=-2\), so \(\lambda^2-\lambda-2=(\lambda-2)(\lambda+1)\) and the origin is a saddle. The eigenvectors are \((1,1)\) for \(2\) and \((1,-2)\) for \(-1\). For \(x(0)=(0,3)=(1,1)-(1,-2)\) the solution is \(x(t)=e^{2t}(1,1)-e^{-t}(1,-2)\). The closed form agrees: \(\mu=\tfrac12\), \(\delta=\tfrac14+2=\tfrac94\), so \(e^{tA}=e^{t/2}\bigl(\cosh\tfrac{3t}2\,I+\tfrac23\sinh\tfrac{3t}2\,(A-\tfrac12I)\bigr)\), whose top-right entry \(\tfrac23e^{t/2}\sinh\tfrac{3t}{2}=\tfrac13(e^{2t}-e^{-t})\).",
 r"\(A=\begin{pmatrix}1&1\\2&0\end{pmatrix}\) とします。\(\tau=1\)、\(\Delta=-2\) なので \(\lambda^2-\lambda-2=(\lambda-2)(\lambda+1)\) で、原点は鞍点です。固有ベクトルは、\(2\) に対して \((1,1)\)、\(-1\) に対して \((1,-2)\) です。\(x(0)=(0,3)=(1,1)-(1,-2)\) なら解は \(x(t)=e^{2t}(1,1)-e^{-t}(1,-2)\) です。閉じた式とも一致します。\(\mu=\tfrac12\)、\(\delta=\tfrac14+2=\tfrac94\) なので \(e^{tA}=e^{t/2}\bigl(\cosh\tfrac{3t}2\,I+\tfrac23\sinh\tfrac{3t}2\,(A-\tfrac12I)\bigr)\) で、右上の成分は \(\tfrac23e^{t/2}\sinh\tfrac{3t}{2}=\tfrac13(e^{2t}-e^{-t})\) です。",
 r"\(e^{t(A+B)}=e^{tA}e^{tB}\) holds when \(A\) and \(B\) commute and fails in general, so the exponential of a matrix is not the matrix of exponentials of its entries. The trace-determinant classification describes the origin of a linear system; a nonlinear system looks like its linearization near a hyperbolic equilibrium, but centers and the boundary cases on the parabola are not decided by the linear part. Points of the trace-determinant plane outside the drawn window are shown as a ring at its edge.",
 r"\(e^{t(A+B)}=e^{tA}e^{tB}\) が成り立つのは \(A\) と \(B\) が可換なときで、一般には成り立ちません。ですから行列の指数関数は、成分ごとの指数関数を並べた行列ではありません。トレース・行列式による分類は線形系の原点を記述するものです。非線形系は双曲型の平衡点の近くでは線形化と同じに見えますが、中心や放物線上の境界の場合は線形部分だけでは決まりません。描いた範囲の外にあるトレース・行列式平面の点は、縁の輪で示します。",
 'Why is det e^{tA} equal to e^{t tr A}?','det e^{tA} が e^{t tr A} に等しいのはなぜですか？',
 r"The eigenvalues of \(e^{tA}\) are \(e^{t\lambda_1}\) and \(e^{t\lambda_2}\), and the determinant is their product \(e^{t(\lambda_1+\lambda_2)}=e^{t\operatorname{tr}A}\). Geometrically the flow multiplies every area by this factor, which is why the image of the unit circle has area \(\pi e^{t\operatorname{tr}A}\).",
 r"\(e^{tA}\) の固有値は \(e^{t\lambda_1}\) と \(e^{t\lambda_2}\) で、行列式はその積 \(e^{t(\lambda_1+\lambda_2)}=e^{t\operatorname{tr}A}\) です。幾何学的には、流れはどの面積もこの倍率で変えます。単位円の像の面積が \(\pi e^{t\operatorname{tr}A}\) になるのはそのためです。",
 [p('a',r'Entry \(a_{11}\)',r'成分 \(a_{11}\)',-3,3,0.1,1),p('b',r'Entry \(a_{12}\)',r'成分 \(a_{12}\)',-3,3,0.1,1),p('c',r'Entry \(a_{21}\)',r'成分 \(a_{21}\)',-3,3,0.1,2),p('d',r'Entry \(a_{22}\)',r'成分 \(a_{22}\)',-3,3,0.1,0),p('x0',r'Initial \(x_1(0)\)',r'初期値 \(x_1(0)\)',-3,3,0.1,-0.5),p('y0',r'Initial \(x_2(0)\)',r'初期値 \(x_2(0)\)',-3,3,0.1,1.5),p('t',r'Time \(t\)',r'時刻 \(t\)',0,3,0.05,0.4)]),
L('odes-laplace','3. The Laplace transform: algebra, poles and convolution','3. ラプラス変換：代数、極、たたみこみ',
 r"""The Laplace transform \(F(s)=\int_0^\infty e^{-st}f(t)\,dt\) turns differentiation into multiplication: integration by parts gives \(\mathcal L\{y'\}=sY-y(0)\) and \(\mathcal L\{y''\}=s^2Y-sy(0)-y'(0)\). Applied to \(y''+py'+qy=f\), the differential equation becomes the linear equation \((s^2+ps+q)Y=F(s)+(s+p)y(0)+y'(0)\), with the initial values already inside.

Try: Choose a forcing, watch the poles and the algebra update, and sweep \(t^*\) to see the convolution integral as an area.

Solve for \(Y\), split it into partial fractions, and read each piece back from a short table. Each pole of \(Y\) becomes one term of \(y\): a real pole \(a\) gives \(e^{at}\), a complex pair \(\alpha\pm i\beta\) gives \(e^{\alpha t}\cos\beta t\) and \(e^{\alpha t}\sin\beta t\), the pole \(1/s\) of a step gives a constant.

Switched forcing costs nothing extra: a step that starts at \(t=c\) has transform \(e^{-cs}/s\), and \(e^{-cs}\) is not a pole but a delay, \(\mathcal L\{u(t-c)g(t-c)\}=e^{-cs}G(s)\). An impulse \(\delta(t-c)\) has transform \(e^{-cs}\).

The deepest fact is the convolution theorem: \(1/(s^2+ps+q)\) is the transform of the impulse response \(g\), so the forced part of the solution is \(\mathcal L^{-1}\{G\,F\}=\int_0^tg(t-\tau)f(\tau)\,d\tau\), the forcing weighted by how strongly the system still remembers each past moment.""",
 r"""ラプラス変換 \(F(s)=\int_0^\infty e^{-st}f(t)\,dt\) は微分を掛け算に変えます。部分積分から \(\mathcal L\{y'\}=sY-y(0)\)、\(\mathcal L\{y''\}=s^2Y-sy(0)-y'(0)\) が得られます。これを \(y''+py'+qy=f\) に使うと、微分方程式は一次方程式 \((s^2+ps+q)Y=F(s)+(s+p)y(0)+y'(0)\) になり、初期値はすでに中に入っています。

試す：外力を選び、極と計算が変わる様子を見て、\(t^*\) を動かしてたたみこみ積分を面積として見てください。

\(Y\) について解き、部分分数に分け、短い表から一つずつ元に戻します。\(Y\) の極の一つ一つが \(y\) の一つの項になります。実数の極 \(a\) からは \(e^{at}\)、複素共役な対 \(\alpha\pm i\beta\) からは \(e^{\alpha t}\cos\beta t\) と \(e^{\alpha t}\sin\beta t\)、ステップの極 \(1/s\) からは定数が出てきます。

途中で入る外力も手間は変わりません。\(t=c\) で始まるステップの変換は \(e^{-cs}/s\) で、\(e^{-cs}\) は極ではなく遅れです。\(\mathcal L\{u(t-c)g(t-c)\}=e^{-cs}G(s)\) だからです。インパルス \(\delta(t-c)\) の変換は \(e^{-cs}\) です。

最も深い事実はたたみこみ定理です。\(1/(s^2+ps+q)\) はインパルス応答 \(g\) の変換なので、解のうち外力による部分は \(\mathcal L^{-1}\{G\,F\}=\int_0^tg(t-\tau)f(\tau)\,d\tau\)、つまり過去の各瞬間を系がどれだけ強く覚えているかで重みをつけた外力です。""",
 [('Second derivative','2 階導関数',r"\mathcal L\{y''\}=s^2Y-sy_0-y_0'"),
  ('Solving for Y','Y について解く',r"Y(s)=\frac{(s+p)y_0+y_0'}{s^2+ps+q}+\frac{F(s)}{s^2+ps+q}"),
  ('Step and impulse','ステップとインパルス',r"\begin{aligned}\mathcal L\{u(t-c)\}&=\frac{e^{-cs}}{s}\\\mathcal L\{\delta(t-c)\}&=e^{-cs}\end{aligned}"),
  ('Convolution','たたみこみ',r"y_f(t)=\int_0^tg(t-\tau)f(\tau)\,d\tau")],
 r"Solve \(y''+3y'+2y=u(t-1)\) from rest. Then \(Y=\dfrac{e^{-s}}{s(s+1)(s+2)}\), and \(\dfrac1{s(s+1)(s+2)}=\dfrac{1/2}{s}-\dfrac1{s+1}+\dfrac{1/2}{s+2}\) is the transform of \(h(t)=\tfrac12-e^{-t}+\tfrac12e^{-2t}\). The factor \(e^{-s}\) delays it: \(y(t)=u(t-1)\,h(t-1)\). At \(t=2\), \(y=\tfrac12-e^{-1}+\tfrac12e^{-2}\approx0.200\), on its way to the final value \(\lim_{s\to0}sY(s)=\tfrac12\).",
 r"\(y''+3y'+2y=u(t-1)\) を静止状態から解きます。\(Y=\dfrac{e^{-s}}{s(s+1)(s+2)}\) で、\(\dfrac1{s(s+1)(s+2)}=\dfrac{1/2}{s}-\dfrac1{s+1}+\dfrac{1/2}{s+2}\) は \(h(t)=\tfrac12-e^{-t}+\tfrac12e^{-2t}\) の変換です。因子 \(e^{-s}\) がこれを遅らせるので \(y(t)=u(t-1)\,h(t-1)\) です。\(t=2\) では \(y=\tfrac12-e^{-1}+\tfrac12e^{-2}\approx0.200\) で、最終値 \(\lim_{s\to0}sY(s)=\tfrac12\) に向かう途中です。",
 r"The transform sees only \(t\ge0\), and the initial values that enter are those just before \(t=0\): an impulse at \(t=0\) then shows up as a jump in \(y'\), not as a change of the given data. The final value theorem \(\lim_{t\to\infty}y=\lim_{s\to0}sY(s)\) is valid only when every pole of \(sY\) lies in the open left half-plane; with a pole on the imaginary axis the right side still has a value but the solution never settles. The pulse here has width 1, and the convolution readout is computed by Simpson's rule so that it can be compared with the closed form.",
 r"変換が見るのは \(t\ge0\) だけで、入ってくる初期値は \(t=0\) の直前の値です。そのため \(t=0\) のインパルスは、与えられたデータの変更ではなく \(y'\) の跳びとして現れます。最終値定理 \(\lim_{t\to\infty}y=\lim_{s\to0}sY(s)\) が成り立つのは、\(sY\) の極がすべて開いた左半平面にあるときだけです。虚軸上に極があると、右辺に値はあっても解は落ち着きません。ここでのパルスの幅は 1 で、たたみこみの値は閉じた式と比べられるようにシンプソンの公式で数値計算しています。",
 'What does the factor e^{-cs} do to a solution?','因子 e^{-cs} は解に何をしますか？',
 r"It delays it. Multiplying a transform by \(e^{-cs}\) shifts the function right by \(c\) and switches it off before \(t=c\): \(\mathcal L\{u(t-c)g(t-c)\}=e^{-cs}G(s)\). It is not a pole and adds no new term to the solution, which is why a delayed step has the same shape of response as an immediate one.",
 r"解を遅らせます。変換に \(e^{-cs}\) を掛けると、関数は右へ \(c\) だけずれ、\(t=c\) より前は 0 になります。\(\mathcal L\{u(t-c)g(t-c)\}=e^{-cs}G(s)\) です。これは極ではなく、解に新しい項を加えません。遅れて入るステップへの応答が、すぐ入るステップへの応答と同じ形になるのはそのためです。",
 [c('kind','Forcing','外力',0,2,1,0,[['Step','ステップ'],['Impulse','インパルス'],['Pulse','パルス']]),p('p',r'Damping \(p\)',r'減衰係数 \(p\)',0.2,4,0.1,0.8),p('q',r'Stiffness \(q\)',r'剛性 \(q\)',0.5,10,0.1,4),p('K',r'Forcing size \(K\)',r'外力の大きさ \(K\)',-6,6,0.5,4),p('c',r'Switch-on time \(c\)',r'作用し始める時刻 \(c\)',0,6,0.1,2),p('y0',r'Initial value \(y(0)\)',r'初期値 \(y(0)\)',-2,2,0.1,0.5),p('v0',r"Initial slope \(y'(0)\)",r"初期の傾き \(y'(0)\)",-3,3,0.1,0)])])
