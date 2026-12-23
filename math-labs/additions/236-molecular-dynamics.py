# Addition by hand: molecular dynamics and N-body simulation (exec'd by build.py). Lab 2 is 3D.
add_expansion('molecular-dynamics','Molecular dynamics and N-body simulation','分子動力学とN体シミュレーション',r"Molecular dynamics and N-body simulation compute the motion of many interacting particles, atoms in a liquid or stars in a cluster, by integrating Newton's equations step by step, and whether the answer can be trusted depends on the integrator conserving what the real system conserves, on the time step resolving the fastest encounter, and on the space derivatives being accurate enough not to invent motion of their own.",r"分子動力学と N 体シミュレーションは、液体中の原子や星団の中の星のような、相互作用する多数の粒子の運動を、ニュートンの方程式を一歩ずつ積分して求めます。その答えが信頼できるかどうかは、積分法が実際の系の保存量を保つか、時間刻みが最も速い遭遇を分解できるか、そして空間微分が独自の運動を作り出さないほど正確かにかかっています。",'physics',r"Newton's laws and Hamiltonian mechanics, potentials and forces, Taylor series and numerical integration of ODEs, Fourier series",r"ニュートンの法則とハミルトン力学、ポテンシャルと力、テイラー級数と常微分方程式の数値積分、フーリエ級数",r"MIT OpenCourseWare · 3.320 Atomistic Computer Modeling of Materials (N. Marzari and G. Ceder)",'https://ocw.mit.edu/courses/3-320-atomistic-computer-modeling-of-materials-sma-5107-spring-2005/',[
L('md-lennard-jones','1. Lennard-Jones fluid: velocity Verlet, energy conservation and the pair correlation function','1. レナード・ジョーンズ流体：速度ベルレ法、エネルギー保存、対相関関数',
 r"""The simplest model of a simple liquid is a collection of atoms that repel strongly at short range and attract weakly at long range, the Lennard-Jones potential \(U=4\varepsilon[(\sigma/r)^{12}-(\sigma/r)^6]\), whose minimum sits at \(r=2^{1/6}\sigma\). Molecular dynamics computes every pair force, then advances positions and velocities by a small time step with velocity Verlet: half a kick, a drift, a new force, another half kick.

Try: Watch the lattice melt, and see the first shell of neighbors appear as a peak in \(g(r)\).

The method is time-reversible and symplectic, so instead of drifting it conserves a slightly perturbed energy almost exactly, and the error in the true energy stays bounded and scales as \(\Delta t^2\). That is why a step of a few thousandths of \(\sigma\sqrt{m/\varepsilon}\) can run for millions of steps.

Nothing else is imposed: start the atoms on a lattice and the lattice melts by itself, kinetic energy flowing into potential until equipartition sets the temperature. Structure is read from the pair correlation function \(g(r)\), the density of neighbors at distance \(r\) relative to an ideal gas: a liquid shows a sharp first shell near \(2^{1/6}\sigma\), weaker outer shells and \(g\to1\); a crystal shows split, persistent peaks; a gas almost nothing. The simulation here is two-dimensional, which keeps every atom in view; the physics is the same as in three.""",
 r"""単純な液体の最も単純な模型は、近距離では強く反発し、遠距離では弱く引き合う原子の集まりで、そのポテンシャルはレナード・ジョーンズ・ポテンシャル \(U=4\varepsilon[(\sigma/r)^{12}-(\sigma/r)^6]\) です。最小は \(r=2^{1/6}\sigma\) にあります。分子動力学は、すべての対の力を計算し、速度ベルレ法で位置と速度を小さな時間刻みだけ進めます。半分の蹴り、移動、新しい力、もう半分の蹴りです。

試す：格子が融けていく様子と、隣の原子の第 1 の殻が \(g(r)\) の山として現れる様子を見てください。

この方法は時間反転可能でシンプレクティックなので、エネルギーがずれていく代わりに、わずかに摂動したエネルギーをほぼ厳密に保存し、真のエネルギーの誤差は有界にとどまって \(\Delta t^2\) に比例します。数千分の 1 \(\sigma\sqrt{m/\varepsilon}\) の刻みで数百万ステップ走らせられるのはこのためです。

ほかには何も課しません。原子を格子に置いて始めると、格子はひとりでに融け、運動エネルギーがポテンシャルエネルギーに流れ込み、等分配が温度を決めます。構造は、距離 \(r\) にある隣の原子の密度を理想気体と比べた対相関関数 \(g(r)\) から読み取ります。液体では \(2^{1/6}\sigma\) の近くに鋭い第 1 の殻、弱い外側の殻があり、\(g\to1\) となります。結晶では分かれた持続する山が現れ、気体ではほとんど何も現れません。ここでのシミュレーションは 2 次元で、すべての原子が見えるようにしていますが、物理は 3 次元と同じです。""",
 [('Lennard-Jones potential','レナード・ジョーンズ・ポテンシャル',r"U(r)=4\varepsilon\Bigl[\Bigl(\frac{\sigma}{r}\Bigr)^{12}-\Bigl(\frac{\sigma}{r}\Bigr)^{6}\Bigr]"),
  ('Velocity Verlet','速度ベルレ法',r"\begin{aligned}\mathbf v_{n+\frac12}&=\mathbf v_n+\frac{\Delta t}{2m}\mathbf F_n\\[4pt]\mathbf r_{n+1}&=\mathbf r_n+\Delta t\,\mathbf v_{n+\frac12}\\[4pt]\mathbf v_{n+1}&=\mathbf v_{n+\frac12}+\frac{\Delta t}{2m}\mathbf F_{n+1}\end{aligned}"),
  ('Pair correlation','対相関関数',r"g(r)=\frac{\langle n(r)\rangle}{\rho\,2\pi r\,dr}")],
 r"At density \(\rho=0.7\,\sigma^{-2}\), starting from \(T_0=1.0\), 100 atoms melt their lattice and settle at \(T\approx0.78\) with potential energy \(-1.85\varepsilon\) per atom and virial pressure about \(1.1\,\varepsilon/\sigma^2\). With \(\Delta t=0.005\) the total energy per atom wanders by at most \(6\times10^{-4}\varepsilon\); doubling the step to 0.01 raises that to \(2.6\times10^{-3}\), about four times, as \(\Delta t^2\) predicts. \(g(r)\) peaks at \(r=1.10\sigma\), close to \(2^{1/6}\sigma=1.12\sigma\), at about 2.9.",
 r"密度 \(\rho=0.7\,\sigma^{-2}\)、最初の温度 \(T_0=1.0\) から始めると、100 個の原子は格子を融かし、\(T\approx0.78\)、原子あたりのポテンシャルエネルギー \(-1.85\varepsilon\)、ビリアル圧力約 \(1.1\,\varepsilon/\sigma^2\) に落ち着きます。\(\Delta t=0.005\) では、原子あたりの全エネルギーのずれは最大でも \(6\times10^{-4}\varepsilon\) です。刻みを 2 倍の 0.01 にすると、それは \(2.6\times10^{-3}\) となり、\(\Delta t^2\) の予想どおり約 4 倍になります。\(g(r)\) は \(r=1.10\sigma\) で約 2.9 の山をもち、\(2^{1/6}\sigma=1.12\sigma\) に近い位置です。",
 r"Units are reduced (\(\sigma=\varepsilon=m=k_B=1\)); the potential is cut at \(2.5\sigma\) and shifted to zero there, which leaves a small jump in the force and so a little extra energy noise. With only 100 atoms in two dimensions, phase boundaries are blurred by finite size, and \(g(r)\) is averaged over the second half of a single run. No thermostat is used, so the temperature is an outcome, not an input.",
 r"単位は換算単位（\(\sigma=\varepsilon=m=k_B=1\)）です。ポテンシャルは \(2.5\sigma\) で切り、そこでゼロになるようにずらしているので、力にわずかな跳びが残り、エネルギーに少し余分なゆらぎが生じます。2 次元で原子が 100 個しかないので、相の境界は有限サイズ効果でぼやけています。\(g(r)\) は 1 回の試行の後半で平均しています。熱浴は使っていないので、温度は入力ではなく結果です。",
 'Why does velocity Verlet keep the energy bounded when a fourth-order Runge–Kutta method, more accurate per step, lets it drift?','1 ステップあたりはより正確な 4 次のルンゲ・クッタ法ではエネルギーがずれていくのに、速度ベルレ法ではエネルギーが有界にとどまるのはなぜですか？',
 r"Velocity Verlet is symplectic: each step is an exact canonical map of a nearby Hamiltonian, so it conserves that shadow energy and the true energy only oscillates about it. Runge–Kutta is not symplectic, and its small errors accumulate in one direction.",
 r"速度ベルレ法はシンプレクティックです。各ステップは近くのハミルトニアンの厳密な正準写像なので、その「影の」エネルギーを保存し、真のエネルギーはその周りで振動するだけです。ルンゲ・クッタ法はシンプレクティックではなく、小さな誤差が一方向に積み重なります。",
 [p('rho',r'Density \(\rho\sigma^2\)',r'密度 \(\rho\sigma^2\)',0.2,0.95,0.05,0.7),p('T0',r'Starting temperature \(T_0\)',r'最初の温度 \(T_0\)',0.3,2,0.1,1),p('dt',r'Time step \(\Delta t\)',r'時間刻み \(\Delta t\)',0.002,0.025,0.001,0.005),p('seed','Random seed','乱数の種',1,20,1,1)]),
L('md-nbody-cluster','2. Gravitational N-body: a cluster relaxing, with softening and timestep','2. 重力 N 体：緩和する星団、ソフトニングと時間刻み',
 r"""A star cluster is molecular dynamics with the force law changed to gravity, and the change matters. Gravity has no short-range repulsion, so two stars can pass arbitrarily close and their acceleration diverges as \(1/r^2\); a fixed time step would then fling them apart with energy they never had.

Try: Start the cluster hotter or colder than equilibrium, and watch it expand, or collapse and settle.

Collisionless simulations soften every pair force, replacing \(1/r^2\) by \(r/(r^2+\varepsilon^2)^{3/2}\), which removes the singularity at the price of blurring structure smaller than \(\varepsilon\). The integrator is the gravitational twin of velocity Verlet, kick-drift-kick leapfrog, and its energy error again stays bounded and shrinks as \(\Delta t^2\).

The cluster starts as a Plummer sphere, an exact equilibrium of the collisionless equations, in units with \(G=M=1\) and total energy \(-\tfrac14\). The virial theorem says that in equilibrium \(2K+W=0\): start hotter and the cluster expands, start colder and it collapses, bounces and settles in a few crossing times through violent relaxation, the rapidly changing mean field.

Even in equilibrium a cluster of \(N\) stars is not static: close encounters exchange energy on the relaxation time \(t_{\rm rh}\approx0.138N r_h^{3/2}/\ln(0.4N)\), and the core contracts while the halo swells. With 128 stars that takes about one crossing time; for a globular cluster of \(10^6\) stars it takes billions of years.""",
 r"""星団は、力の法則を重力に変えた分子動力学であり、その違いが重要です。重力には近距離の反発がないので、2 つの星はいくらでも近くを通れて、加速度は \(1/r^2\) で発散します。すると一定の時間刻みでは、星はもともと持っていなかったエネルギーで飛び散ってしまいます。

試す：平衡より熱く、または冷たく出発させて、星団が膨張する様子や、崩壊して落ち着く様子を見てください。

無衝突のシミュレーションでは、すべての対の力をなまらせ、\(1/r^2\) を \(r/(r^2+\varepsilon^2)^{3/2}\) に置き換えます。これで特異点はなくなりますが、\(\varepsilon\) より小さな構造はぼやけます。積分法は速度ベルレ法の重力版であるキック・ドリフト・キックのリープフロッグ法で、そのエネルギー誤差はやはり有界にとどまり、\(\Delta t^2\) に比例して小さくなります。

星団は、無衝突の方程式の厳密な平衡であるプラマー球から、\(G=M=1\)、全エネルギー \(-\tfrac14\) の単位系で出発します。ビリアル定理によれば、平衡では \(2K+W=0\) です。熱く出発すると星団は膨張し、冷たく出発すると崩壊し、跳ね返り、急速に変化する平均場による激しい緩和によって、数横断時間で落ち着きます。

平衡にあっても \(N\) 個の星の星団は静止していません。近接遭遇が緩和時間 \(t_{\rm rh}\approx0.138N r_h^{3/2}/\ln(0.4N)\) でエネルギーを交換し、中心核は縮み、外側の部分は膨らみます。星が 128 個ならそれは約 1 横断時間ですが、星が \(10^6\) 個の球状星団では数十億年かかります。""",
 [('Softened gravity','なまらせた重力',r"\ddot{\mathbf r}_i=\sum_{j\ne i}\frac{Gm_j(\mathbf r_j-\mathbf r_i)}{\bigl(|\mathbf r_j-\mathbf r_i|^2+\varepsilon^2\bigr)^{3/2}}"),
  ('Virial theorem','ビリアル定理',r"2K+W=0"),
  ('Total energy','全エネルギー',r"E=K+W=-\frac14\ (G=M=1)"),
  ('Crossing time','横断時間',r"t_{\rm cr}=\frac{GM^{5/2}}{(-2E)^{3/2}}=2\sqrt2"),
  ('Relaxation time','緩和時間',r"t_{\rm rh}\approx\frac{0.138\,N\,r_h^{3/2}}{\ln(0.4N)}")],
 r"With 128 stars, \(\varepsilon=0.05\) and \(\Delta t=0.01\), the sampled sphere starts with half-mass radius 0.753 (the Plummer value is 0.769) and virial ratio exactly 1. Over 12 time units, about four crossing times, the half-mass radius stays near 0.78, but the 90% radius grows from 1.79 to 2.68 as encounters push stars into the halo: \(t_{\rm rh}\approx2.9\) here. The energy is conserved to \(1.6\times10^{-4}\); with \(\Delta t=0.02\) the error is \(6.0\times10^{-4}\), about four times larger.",
 r"星が 128 個、\(\varepsilon=0.05\)、\(\Delta t=0.01\) のとき、抽出した球は半質量半径 0.753（プラマー球の値は 0.769）、ビリアル比ちょうど 1 で出発します。12 時間単位、約 4 横断時間の間に、半質量半径は 0.78 の近くにとどまりますが、遭遇が星を外側へ押し出すので、質量 90% の半径は 1.79 から 2.68 に大きくなります。ここでは \(t_{\rm rh}\approx2.9\) です。エネルギーは \(1.6\times10^{-4}\) の精度で保存されます。\(\Delta t=0.02\) では誤差は \(6.0\times10^{-4}\) で、約 4 倍になります。",
 r"Forces are summed directly over all pairs, which is exact but costs \(N^2\); production codes use trees or fast multipole methods for large \(N\). The stars have equal masses, there is no stellar evolution, no binaries form deliberately, and the initial velocities of all stars are scaled by one factor to set the virial ratio. Radii are measured from the center of mass, so stars that escape still count.",
 r"力はすべての対について直接足し合わせています。これは厳密ですが \(N^2\) の手間がかかり、大きな \(N\) の実用コードではツリー法や高速多重極法を使います。星の質量は等しく、恒星進化はなく、連星を意図的には作らず、すべての星の最初の速度は 1 つの因子で一様に変えてビリアル比を決めています。半径は質量中心から測るので、逃げ出した星も数に入ります。",
 'What happens to the energy error if the softening length is made much smaller at a fixed time step?','時間刻みを固定したまま、ソフトニングの長さをずっと小さくすると、エネルギー誤差はどうなりますか？',
 r"It grows. Close passes now produce accelerations up to \(1/\varepsilon^2\) that change in a time of order \(\varepsilon/v\); once that is shorter than \(\Delta t\) the leapfrog cannot follow the encounter and energy jumps at every close pass.",
 r"大きくなります。近接通過では最大 \(1/\varepsilon^2\) の加速度が、\(\varepsilon/v\) 程度の時間で変化します。それが \(\Delta t\) より短くなると、リープフロッグ法は遭遇を追えず、近接通過のたびにエネルギーが跳びます。",
 [p('Q',r'Starting virial ratio \(K/|W|\)',r'最初のビリアル比 \(K/|W|\)',0.05,0.8,0.05,0.5),p('eps',r'Softening \(\varepsilon\)',r'ソフトニング \(\varepsilon\)',0.005,0.2,0.005,0.05),p('dt',r'Time step \(\Delta t\)',r'時間刻み \(\Delta t\)',0.005,0.04,0.005,0.01),p('seed','Random seed','乱数の種',1,10,1,1)]),
L('md-spectral-solver','3. Spectral solver for the wave equation against finite differences','3. 波動方程式のスペクトル法と差分法の比較',
 r"""Every particle code also needs space derivatives somewhere: in a field solver for long-range forces, or in the continuum equations that the particles are meant to reproduce. The plainest test is the wave equation \(u_{tt}=c^2u_{xx}\) on a periodic domain.

Try: Let the pulse go round the domain, and compare the trailing ripples left by each method.

On a grid of spacing \(h\), the second-order difference \((u_{j+1}-2u_j+u_{j-1})/h^2\) acts on a Fourier mode \(e^{ikx}\) as multiplication by \(-\tilde k^2\) with \(\tilde k=(2/h)\sin(kh/2)\), not by \(-k^2\). Short waves therefore travel too slowly, a pulse sheds trailing ripples, and the phase error grows with every pass round the domain. A fourth-order stencil pushes the error to \((kh)^4\).

A spectral method transforms to Fourier space, multiplies by \(-k^2\) exactly and transforms back: for a smooth periodic function every resolved mode is differentiated without error, and the only error left comes from modes beyond the grid's Nyquist wavenumber, which for a smooth pulse fall faster than any power of \(h\). Here each method is advanced exactly in time, mode by mode, so the error you see is purely spatial. The price of spectral accuracy is a global, FFT-sized cost per step and trouble with shocks and non-periodic boundaries, which is why both kinds of method survive.""",
 r"""どんな粒子コードも、どこかで空間微分を必要とします。遠距離力の場を解く部分や、粒子が再現しようとする連続体の方程式です。最も素直な試験は、周期的な領域上の波動方程式 \(u_{tt}=c^2u_{xx}\) です。

試す：パルスに領域を周回させ、それぞれの方法で後ろに残るさざ波を比べてください。

間隔 \(h\) の格子では、2 次の差分 \((u_{j+1}-2u_j+u_{j-1})/h^2\) はフーリエモード \(e^{ikx}\) に、\(-k^2\) ではなく、\(\tilde k=(2/h)\sin(kh/2)\) として \(-\tilde k^2\) を掛ける操作としてはたらきます。そのため短い波は遅く進みすぎ、パルスは後ろにさざ波を残し、位相の誤差は領域を 1 周するたびに大きくなります。4 次の差分は誤差を \((kh)^4\) まで押し下げます。

スペクトル法はフーリエ空間に変換し、厳密に \(-k^2\) を掛けて戻します。滑らかな周期関数なら、分解できるモードはすべて誤差なく微分され、残る誤差は格子のナイキスト波数を超えるモードからだけで、滑らかなパルスではそれが \(h\) のどんなべきよりも速く小さくなります。ここではどの方法も時間方向はモードごとに厳密に進めているので、見える誤差は純粋に空間的なものです。スペクトル法の精度の代価は、1 ステップごとの FFT 規模の大域的な手間と、衝撃波や周期的でない境界での困難で、そのため両方の方法が生き残っています。""",
 [('Second-order difference','2 次の差分',r"\begin{aligned}\tilde k_2^2&=\frac{2-2\cos kh}{h^2}\\&=k^2\Bigl(1-\frac{(kh)^2}{12}+\dots\Bigr)\end{aligned}"),
  ('Fourth-order difference','4 次の差分',r"\begin{aligned}\tilde k_4^2&=\frac{30-32\cos kh+2\cos2kh}{12h^2}\\&=k^2\Bigl(1-\frac{(kh)^4}{90}+\dots\Bigr)\end{aligned}"),
  ('Motion of one mode','1 つのモードの運動',r"\hat u_k(t)=\hat u_k(0)\cos(c\tilde kt)")],
 r"A Gaussian pulse of width \(w=0.4\) travels 1.3 times round a domain of length \(2\pi\). With \(N=32\) points (\(w/h=2.0\)) the largest errors are 0.127 for second-order differences, 0.017 for fourth-order and \(5\times10^{-11}\) for the spectral method. Doubling to \(N=64\) cuts the finite-difference errors by about 3.5 and 15, approaching the factors 4 and 16 of second and fourth order, while the spectral error falls to rounding level, about \(2\times10^{-15}\).",
 r"幅 \(w=0.4\) のガウス型パルスが、長さ \(2\pi\) の領域を 1.3 周します。\(N=32\) 点（\(w/h=2.0\)）では、最大誤差は 2 次の差分で 0.127、4 次の差分で 0.017、スペクトル法で \(5\times10^{-11}\) です。\(N=64\) に倍にすると、差分法の誤差は約 3.5 分の 1 と 15 分の 1 になり、2 次と 4 次の因子 4 と 16 に近づきます。一方、スペクトル法の誤差は丸め誤差の水準、約 \(2\times10^{-15}\) まで下がります。",
 r"Time is integrated exactly for every scheme so that only the spatial error remains; a real code also has a time-stepping error and a stability limit on \(\Delta t\). The spectral transform here is a direct discrete Fourier sum, which gives the same numbers as an FFT. The exact solution is the sum of the two half-pulses, made periodic by adding the images in the neighboring periods.",
 r"どの方法でも時間は厳密に積分して、空間の誤差だけが残るようにしています。実際のコードには、時間刻みの誤差と \(\Delta t\) の安定性の限界もあります。ここでのスペクトル変換は離散フーリエ和を直接計算していて、FFT と同じ数値になります。厳密解は 2 つの半分のパルスの和で、隣の周期の像を足して周期的にしています。",
 'Why does a second-order difference make a pulse leave ripples behind it rather than ahead of it?','2 次の差分では、パルスのさざ波が前ではなく後ろに残るのはなぜですか？',
 r"Its modified wavenumber \(\tilde k=(2/h)\sin(kh/2)\) is smaller than \(k\), so every Fourier component travels at \(c\tilde k/k<c\), and the shorter the wave the slower. The pulse's short-wave content falls behind and appears as a trailing wave train.",
 r"修正波数 \(\tilde k=(2/h)\sin(kh/2)\) は \(k\) より小さいので、すべてのフーリエ成分は \(c\tilde k/k<c\) で進み、波が短いほど遅くなります。パルスの短い波の成分が遅れ、後ろに続く波列として現れます。",
 [p('N',r'Grid points \(N\)',r'格子点の数 \(N\)',8,128,4,32),p('w',r'Pulse width \(w\)',r'パルスの幅 \(w\)',0.2,1,0.05,0.4),p('tt',r'Time \(ct/2\pi\)',r'時間 \(ct/2\pi\)',0,5,0.05,1.3)])])
