
# Addition by hand: Numerical PDEs (exec'd by build.py). Lab 3 is 3D.
add_expansion('numerical-pdes','Numerical PDEs: finite differences, stability and finite elements','偏微分方程式の数値解法：差分法、安定性、有限要素法',r"""Numerical methods for partial differential equations replace a continuous field by finitely many numbers and the equation by algebra, and the central question is when the algebra still describes the field. Finite differences put the unknowns at grid points and replace derivatives by difference quotients, \(u_{xx}\approx(u_{j+1}-2u_j+u_{j-1})/\Delta x^2\).

A scheme is consistent if its truncation error vanishes as the grid is refined, and stable if it does not amplify errors without bound. The Lax equivalence theorem says that for a well-posed linear problem a consistent scheme converges exactly when it is stable, so stability is the whole game. Von Neumann's test checks it one Fourier mode at a time: the scheme multiplies \(e^{ij\theta}\) by an amplification factor \(G(\theta)\) each step, and stability needs \(|G|\le1+O(\Delta t)\).

For the heat equation the explicit scheme needs \(\Delta t\le\Delta x^2/2\), while implicit schemes are stable for any step at the cost of solving a linear system. For hyperbolic equations the Courant–Friedrichs–Lewy condition says that the numerical domain of dependence must contain the true one, \(|a|\Delta t\le\Delta x\), and the leading error terms show up as numerical diffusion or dispersion.

Finite elements start instead from the weak form of the equation, look for the solution among piecewise polynomials on a mesh of triangles, and produce a sparse symmetric linear system whose solution is the best approximation in the energy norm. They handle curved boundaries, varying materials and local refinement naturally, which is why structural, thermal and electromagnetic engineering software is built on them.

The experiments run explicit and implicit schemes on the heat equation against their amplification factors, move a pulse with three advection schemes at a Courant number you choose, and solve Poisson's equation for a loaded membrane with hat functions on a triangulated square, shown as a surface in 3D.""",r"""偏微分方程式の数値解法は、連続な場を有限個の数に、方程式を代数に置き換えます。中心となる問いは、その代数がいつ場をなお正しく記述するかです。差分法は未知数を格子点に置き、微分を差分商 \(u_{xx}\approx(u_{j+1}-2u_j+u_{j-1})/\Delta x^2\) に置き換えます。

格子を細かくすると打ち切り誤差が 0 に近づくスキームは適合的、誤差を際限なく増幅しないスキームは安定であるといいます。ラックスの同等定理によれば、適切に設定された線形問題では、適合的なスキームが収束するのは安定なときちょうどなので、安定性がすべてを決めます。フォン・ノイマンの方法はそれをフーリエモードごとに調べます。スキームは 1 ステップごとに \(e^{ij\theta}\) に増幅因子 \(G(\theta)\) を掛け、安定であるには \(|G|\le1+O(\Delta t)\) が必要です。

熱方程式では陽解法に \(\Delta t\le\Delta x^2/2\) が必要で、陰解法は連立一次方程式を解く代わりにどんな時間刻みでも安定です。双曲型方程式では、クーラン・フリードリッヒス・レヴィの条件が、数値的な依存領域は真の依存領域を含まなければならないこと、つまり \(|a|\Delta t\le\Delta x\) を求め、主要な誤差項は数値拡散や数値分散として現れます。

有限要素法はそれに対して方程式の弱形式から出発し、三角形のメッシュ上の区分的な多項式の中で解を探し、疎で対称な連立一次方程式を作ります。その解はエネルギーノルムで最良の近似です。曲がった境界、場所によって変わる材料、局所的な細分を自然に扱えるので、構造、熱、電磁気の工学ソフトウェアはその上に作られています。

ここでの実験では、熱方程式に陽解法と陰解法を適用して増幅因子と比べ、選んだクーラン数で 3 つの移流スキームによりパルスを運び、荷重を受けた膜のポアソン方程式を三角形分割した正方形上のハット関数で解いて 3D の曲面として示します。""",'applications','Partial differential equations: the heat, wave and Laplace equations; Fourier series; numerical analysis: Taylor series errors and stability of ODE solvers; linear systems','偏微分方程式（熱方程式・波動方程式・ラプラス方程式）、フーリエ級数、数値解析（テイラー展開による誤差、常微分方程式の解法の安定性）、連立一次方程式','MIT OpenCourseWare · 18.336 Numerical Methods for Partial Differential Equations (Spring 2009)','https://ocw.mit.edu/courses/18-336-numerical-methods-for-partial-differential-equations-spring-2009/',[
L('npde-heat','1. The heat equation: explicit and implicit schemes and their stability','1. 熱方程式：陽解法と陰解法、その安定性',
 r"""Replace the heat equation \(u_t=u_{xx}\) on \([0,1]\), with the ends held at zero, by values \(u_j^n\approx u(j\Delta x,n\Delta t)\) on a grid of 20 intervals. The simplest scheme, forward in time and centered in space, is explicit: \(u_j^{n+1}=u_j^n+r\,(u_{j+1}^n-2u_j^n+u_{j-1}^n)\) with \(r=\Delta t/\Delta x^2\). It is consistent, with truncation error \(O(\Delta t+\Delta x^2)\), but consistency is not enough.

Try: Choose a scheme, drag the gold point on the curve of \(G\) at \(\theta=\pi\) to set \(r\), and press Play to run the steps.

Von Neumann's test feeds the scheme a single Fourier mode \(u_j^n=G^ne^{ij\theta}\), \(\theta=k\Delta x\), and finds the amplification factor per step \(G(\theta)=1-4r\sin^2(\theta/2)\). The exact solution damps the same mode by \(e^{-r\theta^2}\) per step, always between 0 and 1. The scheme agrees for smooth modes, small \(\theta\), but the sawtooth \(\theta=\pi\), the shortest wave the grid can carry, gets \(G=1-4r\), which falls below \(-1\) as soon as \(r>\tfrac12\).

The corners of the initial data contain that mode, and so does every rounding error; once \(|1-4r|>1\) it is multiplied by that factor at every step, and the solution explodes into a growing zigzag however fine the grid, as long as the ratio \(\Delta t/\Delta x^2\) is wrong. By the Lax equivalence theorem a consistent linear scheme converges exactly when it is stable, so \(r\le\tfrac12\) is the price of the explicit method: halving \(\Delta x\) costs four times as many steps.

Implicit schemes pay instead by solving a tridiagonal system at each step. Backward Euler has \(G=1/(1+4r\sin^2\tfrac\theta2)\), always in \((0,1]\), so any \(r\) is stable. Crank–Nicolson, the average of the two, has \(G=(1-2r\sin^2\tfrac\theta2)/(1+2r\sin^2\tfrac\theta2)\) and second-order accuracy in time, but at large \(r\) its \(G(\pi)\) approaches \(-1\), so sharp features decay slowly and flicker from step to step.""",
 r"""両端を 0 に保った \([0,1]\) 上の熱方程式 \(u_t=u_{xx}\) を、20 区間の格子上の値 \(u_j^n\approx u(j\Delta x,n\Delta t)\) に置き換えます。時間に前進、空間に中心差分をとる最も簡単なスキームは陽解法で、\(r=\Delta t/\Delta x^2\) として \(u_j^{n+1}=u_j^n+r\,(u_{j+1}^n-2u_j^n+u_{j-1}^n)\) です。打ち切り誤差は \(O(\Delta t+\Delta x^2)\) で適合的ですが、適合性だけでは足りません。

試す：スキームを選び、\(\theta=\pi\) での \(G\) の曲線上の金色の点をドラッグして \(r\) を決め、再生を押してステップを進めてください。

フォン・ノイマンの方法では、スキームにフーリエモード 1 つ \(u_j^n=G^ne^{ij\theta}\)（\(\theta=k\Delta x\)）を入れ、1 ステップあたりの増幅因子 \(G(\theta)=1-4r\sin^2(\theta/2)\) を求めます。厳密解は同じモードを 1 ステップあたり \(e^{-r\theta^2}\) 倍に減衰させ、この値はいつも 0 と 1 の間です。滑らかなモード、つまり小さな \(\theta\) ではスキームは厳密解と合いますが、格子が運べる最も短い波であるのこぎり波 \(\theta=\pi\) には \(G=1-4r\) が掛かり、これは \(r>\tfrac12\) になったとたんに \(-1\) を下回ります。

初期データの角にはこのモードが含まれ、丸め誤差にも必ず含まれます。\(|1-4r|>1\) になるとそれが毎ステップこの倍率で掛けられ、比 \(\Delta t/\Delta x^2\) が誤っている限り、格子をどれだけ細かくしても解は増大するジグザグとなって爆発します。ラックスの同等定理により、適合的な線形スキームが収束するのは安定なときちょうどなので、\(r\le\tfrac12\) が陽解法の代価です。\(\Delta x\) を半分にすると 4 倍のステップが必要になります。

陰解法は代わりに、毎ステップ三重対角の連立方程式を解くことで支払います。後退オイラー法は \(G=1/(1+4r\sin^2\tfrac\theta2)\) でいつも \((0,1]\) にあるので、どんな \(r\) でも安定です。両者の平均であるクランク・ニコルソン法は \(G=(1-2r\sin^2\tfrac\theta2)/(1+2r\sin^2\tfrac\theta2)\) で時間について 2 次の精度をもちますが、\(r\) が大きいと \(G(\pi)\) が \(-1\) に近づくので、鋭い特徴はゆっくりとしか減衰せず、ステップごとにちらつきます。""",
 [('Explicit scheme','陽解法',r"\begin{aligned}u_j^{n+1}&=u_j^n+r\,(u_{j+1}^n-2u_j^n+u_{j-1}^n)\\r&=\frac{\Delta t}{\Delta x^2}\end{aligned}"),
  ('Amplification factor','増幅因子',r"G(\theta)=1-4r\sin^2\frac\theta2"),
  ('Stability','安定性',r"|G|\le1\iff r\le\frac12")],
 r"With \(\Delta x=0.05\) the explicit scheme needs \(\Delta t\le0.00125\), so 80 steps to reach \(t=0.1\). At \(r=0.6\), \(\Delta t=0.0015\) and the sawtooth has \(G=-1.4\); in the 67 steps to \(t=0.1\) it grows by \(1.4^{67}\approx6\times10^9\). Backward Euler with \(r=5\) gets there in 8 steps.",
 r"\(\Delta x=0.05\) では陽解法に \(\Delta t\le0.00125\) が必要なので、\(t=0.1\) までに 80 ステップかかります。\(r=0.6\) では \(\Delta t=0.0015\) で、のこぎり波は \(G=-1.4\) となり、\(t=0.1\) までの 67 ステップで \(1.4^{67}\approx6\times10^9\) 倍に増えます。\(r=5\) の後退オイラー法なら 8 ステップで届きます。",
 r"Stability is necessary but not sufficient for accuracy: backward Euler at large \(r\) is stable but only first-order accurate in time, and its smooth modes decay at the wrong rate. The reference curve is the exact solution of the continuous problem, computed from its Fourier series.",
 r"安定性は精度の必要条件ですが十分条件ではありません。\(r\) の大きな後退オイラー法は安定ですが時間について 1 次の精度しかなく、滑らかなモードも誤った速さで減衰します。比較の曲線は連続な問題の厳密解で、フーリエ級数から計算しています。",
 r'Why does the sawtooth mode, not a smooth one, decide the stability of the explicit scheme?',r'陽解法の安定性を決めるのが、滑らかなモードではなくのこぎり波のモードなのはなぜですか？',
 r"\(G(\theta)=1-4r\sin^2(\theta/2)\) is smallest at \(\theta=\pi\), where it equals \(1-4r\). Smooth modes have \(G\) close to 1 for any \(r\); only the shortest wave can reach \(G<-1\), and it does so first, exactly when \(r>\tfrac12\).",
 r"\(G(\theta)=1-4r\sin^2(\theta/2)\) は \(\theta=\pi\) で最小になり、そこで \(1-4r\) に等しくなります。滑らかなモードはどんな \(r\) でも \(G\) が 1 に近く、\(G<-1\) に達しうるのは最も短い波だけで、それは \(r>\tfrac12\) のときちょうど最初に起こります。",
 [c('scheme','Scheme','スキーム',0,2,1,0,[['Explicit','陽解法'],['Backward Euler','後退オイラー'],['Crank–Nicolson','クランク・ニコルソン']]),p('r',r'\(r=\Delta t/\Delta x^2\)',r'\(r=\Delta t/\Delta x^2\)',0.1,3,0.01,0.55),p('T',r'Final time \(t\)',r'終了時刻 \(t\)',0.005,0.1,0.005,0.03)]),
L('npde-cfl','2. Advection and the CFL condition: diffusion and dispersion','2. 移流と CFL 条件：数値拡散と数値分散',
 r"""The advection equation \(u_t+au_x=0\) carries any profile at speed \(a\) without changing its shape. On a grid the information must travel the same way: the exact value at \(x_j\) after one step comes from the point \(x_j-a\Delta t\), and a scheme that combines \(u_{j-1},u_j,u_{j+1}\) can only reach it if \(a\Delta t\le\Delta x\). This is the Courant–Friedrichs–Lewy condition on the Courant number, \(\nu=a\Delta t/\Delta x\le1\): the numerical domain of dependence must contain the true one, or no refinement can converge.

Try: Choose a scheme and a shape, set \(\nu\), and press Play to send the pulse once around the periodic domain.

The three schemes here all respect it and fail in different ways. Upwind, \(u_j^{n+1}=u_j^n-\nu(u_j^n-u_{j-1}^n)\), takes its difference from the side the wave comes from. Its modified equation \(u_t+au_x=\tfrac12a\Delta x(1-\nu)u_{xx}\) shows that it really solves an advection and diffusion problem, so the pulse spreads and its peak drops: numerical diffusion.

Lax–Friedrichs replaces \(u_j^n\) by the average of its two neighbors, which is stable but more diffusive still, with coefficient \(\tfrac{\Delta x^2}{2\Delta t}(1-\nu^2)\). Lax–Wendroff adds the next term of the Taylor series, \(u_j^{n+1}=u_j^n-\tfrac\nu2(u_{j+1}^n-u_{j-1}^n)+\tfrac{\nu^2}2(u_{j+1}^n-2u_j^n+u_{j-1}^n)\), and is second-order accurate. Its leading error is dispersive, \(-\tfrac16a\Delta x^2(1-\nu^2)u_{xxx}\): short waves travel too slowly and trail behind a steep front as wiggles.

The right panel shows, for each Fourier mode \(\theta=k\Delta x\), the amplitude kept per step \(|G|\) and the ratio of the numerical to the true phase speed. At \(\nu=1\) all three become exact, each value copied one cell along. Above \(\nu=1\), \(|G|>1\) for some modes and the solution blows up.""",
 r"""移流方程式 \(u_t+au_x=0\) は、どんな形も変えずに速さ \(a\) で運びます。格子の上でも情報は同じように伝わらなければなりません。1 ステップ後の \(x_j\) での厳密な値は点 \(x_j-a\Delta t\) から来るので、\(u_{j-1},u_j,u_{j+1}\) を組み合わせるスキームがそこに届くのは \(a\Delta t\le\Delta x\) のときだけです。これがクーラン数 \(\nu=a\Delta t/\Delta x\le1\) に対するクーラン・フリードリッヒス・レヴィの条件です。数値的な依存領域が真の依存領域を含まなければ、格子をどう細かくしても収束しません。

試す：スキームと形を選び、\(\nu\) を決め、再生を押して周期的な領域をパルスに一周させてください。

ここでの 3 つのスキームはどれもこれを守ったうえで、別々の形で失敗します。風上差分 \(u_j^{n+1}=u_j^n-\nu(u_j^n-u_{j-1}^n)\) は、波がやって来る側から差分をとります。その修正方程式 \(u_t+au_x=\tfrac12a\Delta x(1-\nu)u_{xx}\) は、実際には移流と拡散の問題を解いていることを示していて、パルスは広がり、ピークは下がります。これが数値拡散です。

ラックス・フリードリッヒス法は \(u_j^n\) を 2 つの隣の平均に置き換えます。安定ですが拡散はさらに強く、係数は \(\tfrac{\Delta x^2}{2\Delta t}(1-\nu^2)\) です。ラックス・ヴェンドロフ法はテイラー級数の次の項を加えて \(u_j^{n+1}=u_j^n-\tfrac\nu2(u_{j+1}^n-u_{j-1}^n)+\tfrac{\nu^2}2(u_{j+1}^n-2u_j^n+u_{j-1}^n)\) とし、2 次の精度をもちます。主要な誤差は分散的で \(-\tfrac16a\Delta x^2(1-\nu^2)u_{xxx}\) です。短い波は遅すぎる速さで進み、急な波面の後ろに振動として取り残されます。

右の図は、各フーリエモード \(\theta=k\Delta x\) について、1 ステップで残る振幅 \(|G|\) と、数値的な位相速度と真の位相速度の比を示しています。\(\nu=1\) では 3 つとも厳密になり、各値が 1 セルずつ写されます。\(\nu\) が 1 を超えると一部のモードで \(|G|>1\) となり、解は爆発します。""",
 [('CFL condition','CFL 条件',r"\nu=\frac{a\Delta t}{\Delta x}\le1"),
  ('Upwind','風上差分',r"G_{\rm up}=1-\nu\bigl(1-e^{-i\theta}\bigr)"),
  ('Lax–Wendroff','ラックス・ヴェンドロフ法',r"G_{\rm LW}=1-i\nu\sin\theta-\nu^2(1-\cos\theta)")],
 r"A smooth wave with 20 points per wavelength, \(\theta=2\pi/20\), at \(\nu=0.5\): upwind keeps \(|G|=0.9877\) per step, so after one period of 40 steps only \(0.609\) of the amplitude is left. Lax–Wendroff keeps \(|G|=0.99978\) per step, \(0.991\) after the same 40 steps.",
 r"1 波長に 20 点ある滑らかな波（\(\theta=2\pi/20\)）を \(\nu=0.5\) で運ぶと、風上差分は 1 ステップで \(|G|=0.9877\) を残すので、40 ステップの 1 周期の後には振幅は \(0.609\) しか残りません。ラックス・ヴェンドロフ法は 1 ステップで \(|G|=0.99978\) を残し、同じ 40 ステップの後で \(0.991\) です。",
 r"The CFL condition is necessary for convergence, not sufficient: the centered scheme \(u_j^{n+1}=u_j^n-\tfrac\nu2(u_{j+1}^n-u_{j-1}^n)\) satisfies it and is unstable for every \(\nu>0\). The domain is periodic with 80 cells, and the exact solution is the initial shape moved a distance \(at\).",
 r"CFL 条件は収束の必要条件ですが、十分条件ではありません。中心差分のスキーム \(u_j^{n+1}=u_j^n-\tfrac\nu2(u_{j+1}^n-u_{j-1}^n)\) はこれを満たしますが、どんな \(\nu>0\) でも不安定です。領域は 80 セルの周期的なもので、厳密解は初期の形を距離 \(at\) だけ動かしたものです。",
 r'Why are all three schemes exact at \(\nu=1\)?',r'\(\nu=1\) で 3 つのスキームがすべて厳密になるのはなぜですか？',
 r"At \(\nu=1\) the foot of the characteristic, \(x_j-a\Delta t\), lands exactly on the grid point \(x_{j-1}\). Upwind and Lax–Wendroff reduce to \(u_j^{n+1}=u_{j-1}^n\), and Lax–Friedrichs also gives \(u_{j-1}^n\), so the profile is copied one cell per step with no error.",
 r"\(\nu=1\) では特性曲線の足 \(x_j-a\Delta t\) がちょうど格子点 \(x_{j-1}\) に乗ります。風上差分とラックス・ヴェンドロフ法は \(u_j^{n+1}=u_{j-1}^n\) となり、ラックス・フリードリッヒス法も \(u_{j-1}^n\) を与えるので、形は 1 ステップに 1 セルずつ誤差なく写されます。",
 [c('scheme','Scheme','スキーム',0,2,1,0,[['Upwind','風上差分'],['Lax–Friedrichs','ラックス・フリードリッヒス'],['Lax–Wendroff','ラックス・ヴェンドロフ']]),c('shape','Initial shape','初期の形',0,1,1,1,[['Gaussian','ガウス形'],['Square','矩形']]),p('nu',r'Courant number \(\nu=a\Delta t/\Delta x\)',r'クーラン数 \(\nu=a\Delta t/\Delta x\)',0.1,1.2,0.01,0.6)]),
L('npde-fem','3. Finite elements: hat functions and a loaded membrane','3. 有限要素法：ハット関数と荷重を受けた膜',
 r"""The finite element method starts from the weak form. Instead of asking for \(-\Delta u=f\) at every point, ask that \(\int\nabla u\cdot\nabla v\,dA=\int fv\,dA\) for every test function \(v\) that vanishes on the boundary, which is what one gets by multiplying by \(v\) and integrating by parts. For a membrane stretched with tension \(T\) over a square frame and loaded by a pressure \(Tf\), \(u\) is the deflection, and the left side is the work done by the tension.

Try: Drag the gold load over the membrane, switch to a uniform pressure, and refine the mesh.

Now triangulate the square and look for \(u_h=\sum_iU_i\varphi_i\) among the continuous functions that are linear on every triangle. The natural basis is the hat functions: \(\varphi_i\) is 1 at node \(i\) and 0 at every other node, a tent over the six triangles around it, drawn in gold over the node nearest the load. Taking \(v=\varphi_j\) gives a linear system \(KU=F\) with stiffness matrix \(K_{ij}=\int\nabla\varphi_i\cdot\nabla\varphi_j\,dA\) and load vector \(F_j=\int f\varphi_j\,dA\).

Each triangle contributes a \(3\times3\) block \(\tfrac1{4A}(b_ib_j+c_ic_j)\) built from its edge vectors. Because a hat overlaps only its neighbors, \(K\) is sparse: on this mesh every interior row has \(4\) on the diagonal and \(-1\) for the four nodes joined to it along the grid, the same five-point stencil as finite differences, while the diagonal edges contribute zero because the angles facing them are right angles. \(K\) is symmetric positive definite, so conjugate gradients solves the system using only products with \(K\).

The finite element solution is the best approximation to \(u\) from the space of hat functions in the energy norm (Céa's lemma), and for a smooth solution the error at the nodes falls like \(h^2\). For a uniform load on the unit square the exact center deflection is \(0.0736714\,f\), from a double Fourier series, and the graph shows the finite element value approaching it at slope 2 on logarithmic axes.""",
 r"""有限要素法は弱形式から出発します。各点で \(-\Delta u=f\) を求める代わりに、境界で 0 になるすべての試験関数 \(v\) に対して \(\int\nabla u\cdot\nabla v\,dA=\int fv\,dA\) を求めます。\(v\) を掛けて部分積分すると得られる式です。張力 \(T\) で正方形の枠に張られ、圧力 \(Tf\) を受ける膜では、\(u\) はたわみで、左辺は張力のする仕事です。

試す：金色の荷重を膜の上でドラッグし、一様な圧力に切り替え、メッシュを細かくしてみてください。

次に正方形を三角形に分割し、各三角形上で 1 次式になる連続関数の中から \(u_h=\sum_iU_i\varphi_i\) を探します。自然な基底がハット関数です。\(\varphi_i\) は節点 \(i\) で 1、他のすべての節点で 0 になる、まわりの 6 つの三角形の上に張ったテントで、荷重に最も近い節点の上に金色で描いています。\(v=\varphi_j\) とすると、剛性行列 \(K_{ij}=\int\nabla\varphi_i\cdot\nabla\varphi_j\,dA\) と荷重ベクトル \(F_j=\int f\varphi_j\,dA\) による連立一次方程式 \(KU=F\) が得られます。

各三角形は、辺のベクトルから作った \(3\times3\) のブロック \(\tfrac1{4A}(b_ib_j+c_ic_j)\) を寄与します。ハット関数は隣どうしとしか重ならないので \(K\) は疎です。このメッシュでは内部の各行の対角成分は \(4\) で、格子に沿って結ばれた 4 つの節点に \(-1\) が並び、差分法と同じ 5 点ステンシルになります。斜めの辺の寄与は、それに向かい合う角が直角なので 0 です。\(K\) は対称正定値なので、共役勾配法が \(K\) との積だけを使って解きます。

有限要素解はハット関数の空間の中でエネルギーノルムについて \(u\) の最良近似であり（セアの補題）、解が滑らかなら節点での誤差は \(h^2\) のように減ります。単位正方形に一様な荷重をかけたときの中心の厳密なたわみは、2 重フーリエ級数から \(0.0736714\,f\) で、グラフは有限要素の値が両対数で傾き 2 でそれに近づく様子を示しています。""",
 [('Weak form','弱形式',r"\int_\Omega\nabla u_h\cdot\nabla\varphi_j\,dA=\int_\Omega f\varphi_j\,dA"),
  ('Stiffness matrix','剛性行列',r"K_{ij}=\int_\Omega\nabla\varphi_i\cdot\nabla\varphi_j\,dA"),
  ('Linear system','連立一次方程式',r"KU=F"),
  ('Error','誤差',r"u-u_h=O(h^2)")],
 r"With a uniform load \(f=1\) on the unit square, the \(4\times4\) mesh (9 interior nodes) gives a center deflection of \(0.07031\), the \(8\times8\) mesh \(0.07278\) and the \(16\times16\) mesh \(0.07345\), against the exact \(0.07367\). The errors \(0.00336\), \(0.00089\) and \(0.00023\) fall by about 4 each time \(h\) is halved.",
 r"単位正方形に一様な荷重 \(f=1\) をかけると、\(4\times4\) のメッシュ（内部の節点 9 個）では中心のたわみは \(0.07031\)、\(8\times8\) では \(0.07278\)、\(16\times16\) では \(0.07345\) で、厳密な値は \(0.07367\) です。誤差 \(0.00336\)、\(0.00089\)、\(0.00023\) は、\(h\) を半分にするごとに約 4 分の 1 になります。",
 r"A real plate resists bending and obeys the fourth-order biharmonic equation; the stretched membrane modeled here is the second-order case. Deflections are drawn exaggerated and scaled to a fixed height. A load concentrated at a single point would give a logarithmic singularity that no mesh resolves, so the load is spread over a small Gaussian patch.",
 r"実際の板は曲げに抵抗し、4 階の重調和方程式に従います。ここで扱う張られた膜はその 2 階の場合です。たわみは誇張し、一定の高さに縮尺して描いています。1 点に集中した荷重は、どんなメッシュでも分解できない対数的な特異性を生むので、荷重は小さなガウス形の範囲に広げています。",
 r'Why is the stiffness matrix sparse?',r'剛性行列が疎なのはなぜですか？',
 r"\(K_{ij}\) integrates \(\nabla\varphi_i\cdot\nabla\varphi_j\), which is zero unless the two hats overlap, that is, unless nodes \(i\) and \(j\) share a triangle. Each node has at most six neighbors on this mesh, so each row has at most seven nonzeros however fine the mesh.",
 r"\(K_{ij}\) は \(\nabla\varphi_i\cdot\nabla\varphi_j\) を積分したもので、2 つのハット関数が重ならない限り、つまり節点 \(i\) と \(j\) が三角形を共有しない限り 0 です。このメッシュでは各節点の隣は高々 6 個なので、メッシュをどれだけ細かくしても、各行の 0 でない成分は高々 7 個です。",
 [c('load','Load','荷重',0,1,1,0,[['Gaussian patch','ガウス形の局所荷重'],['Uniform pressure','一様な圧力']]),p('n',r'Mesh: intervals per side \(n\)',r'メッシュ：1 辺の分割数 \(n\)',2,24,2,8),p('lx',r'Load position \(x\)',r'荷重の位置 \(x\)',0.1,0.9,0.01,0.36),p('ly',r'Load position \(y\)',r'荷重の位置 \(y\)',0.1,0.9,0.01,0.6)])])
