

# Addition by hand: critical phenomena (exec'd by build.py). Lab 1 is 3D.
add_expansion('critical-phenomena','Critical phenomena: Landau theory, universality and renormalization','臨界現象：ランダウ理論・普遍性・くりこみ',r"""Heat a magnet and its magnetization falls, slowly at first and then steeply, to vanish at the Curie temperature; heat a liquid and its vapor along their coexistence curve and the difference between liquid and vapor densities vanishes at the critical point, where the fluid turns milky with critical opalescence. Near such a continuous transition the order parameter, the susceptibility and the correlation length follow power laws in \(t=(T-T_c)/T_c\): \(m\sim(-t)^\beta\), \(\chi\sim|t|^{-\gamma}\), \(\xi\sim|t|^{-\nu}\), and the exponents are strikingly universal.

Iron, nickel and the liquid-gas point of xenon do not share a single microscopic detail, yet their exponents agree to the precision of the measurements, because they depend only on the dimension of space and the symmetry of the order parameter. Landau's theory expands the free energy in powers of the order parameter, \(f=\tfrac12a\,t\,m^2+\tfrac14b\,m^4-hm\), and gets the qualitative picture right: a single minimum splitting into two, \(\beta=\tfrac12\), \(\gamma=1\).

It gets the numbers wrong below four dimensions, because it ignores fluctuations, and near \(T_c\) the fluctuations are everything: the correlation length diverges and every length scale from the lattice spacing to \(\xi\) is involved at once. Onsager's exact solution of the two-dimensional Ising model gave \(\beta=\tfrac18\), not \(\tfrac12\).

Kadanoff's block spins and Wilson's renormalization group explained why: averaging out short-distance fluctuations maps the system onto one with fewer degrees of freedom and new couplings, and the flow of couplings under repeated coarse-graining has fixed points. Systems flowing to the same fixed point share their critical behavior, and the exponents are read from how the flow leaves it, \(\nu=\ln b/\ln\lambda\) for a scale factor \(b\) and an eigenvalue \(\lambda\) of the linearized flow.

The experiments draw the Landau free energy as a surface and follow its minima through second-order and first-order transitions, measure \(\beta/\nu\) and \(\gamma/\nu\) by finite-size scaling of a simulated Ising model at \(T_c\), and coarse-grain configurations block by block to watch the flow to the ordered and disordered fixed points.""",r"""磁石を熱すると磁化は下がり、はじめはゆっくり、やがて急に落ちて、キュリー温度で消えます。液体とその蒸気を共存曲線に沿って熱すると、液体と蒸気の密度の差は臨界点で消え、流体は臨界タンパク光で乳白色になります。このような連続転移の近くでは、秩序変数、感受率、相関長が \(t=(T-T_c)/T_c\) のべき乗則 \(m\sim(-t)^\beta\)、\(\chi\sim|t|^{-\gamma}\)、\(\xi\sim|t|^{-\nu}\) に従い、その指数は驚くほど普遍的です。

鉄、ニッケル、キセノンの気液臨界点は微視的には何ひとつ共通していませんが、指数は測定の精度で一致します。指数は空間の次元と秩序変数の対称性だけで決まるからです。ランダウの理論は自由エネルギーを秩序変数のべきで展開し、\(f=\tfrac12a\,t\,m^2+\tfrac14b\,m^4-hm\) として、定性的な描像を正しく与えます。1 つの極小が 2 つに分かれ、\(\beta=\tfrac12\)、\(\gamma=1\) となります。

しかし 4 次元より低い次元では数値を誤ります。揺らぎを無視しているからで、\(T_c\) の近くでは揺らぎこそがすべてです。相関長が発散し、格子間隔から \(\xi\) までのあらゆる長さのスケールが同時に関わります。オンサーガーによる 2 次元イジング模型の厳密解は \(\beta=\tfrac12\) ではなく \(\beta=\tfrac18\) を与えました。

カダノフのブロックスピンとウィルソンのくりこみ群がその理由を説明しました。短い距離の揺らぎを平均してしまうと、系は自由度が少なく結合の値が新しい系に写されます。粗視化を繰り返したときの結合の流れには固定点があります。同じ固定点に流れる系は同じ臨界的なふるまいを示し、指数は流れが固定点から離れていく様子から、尺度因子 \(b\) と線形化した流れの固有値 \(\lambda\) を使って \(\nu=\ln b/\ln\lambda\) のように読み取れます。

ここでの実験では、ランダウの自由エネルギーを曲面として描いて 2 次転移と 1 次転移での極小を追い、\(T_c\) でのイジング模型のシミュレーションの有限サイズスケーリングで \(\beta/\nu\) と \(\gamma/\nu\) を測り、配置をブロックごとに粗視化して、秩序と無秩序の固定点への流れを見ます。""",'physics','The Ising model and the Boltzmann distribution; free energy and its minimization; Taylor expansion; power laws on log-log plots; Monte Carlo sampling','イジング模型とボルツマン分布、自由エネルギーとその最小化、テイラー展開、両対数グラフでのべき乗則、モンテカルロ法','M. Kardar · Statistical Mechanics II: Statistical Physics of Fields (MIT OpenCourseWare 8.334)','https://ocw.mit.edu/courses/8-334-statistical-mechanics-ii-statistical-physics-of-fields-spring-2014/',[
L('cp-landau','1. The Landau free energy: one minimum becomes two','1. ランダウの自由エネルギー：1 つの極小が 2 つになる',
 r"""Landau's idea is that near a transition the free energy per unit volume can be written as a smooth function of the order parameter \(m\), and that its symmetry decides which powers appear. For an Ising magnet, flipping every spin leaves the energy unchanged, so only even powers enter in zero field: \(f(m)=\tfrac12a\,t\,m^2+\tfrac14b\,m^4\), with \(t=(T-T_c)/T_c\) and \(a,b>0\).

Try: The 3D view draws \(f\) over the plane of \(m\) and \(t\), with the equilibrium minima as a gold track; drag the gold knob along the temperature axis to move the slice that the 2D panels show.

Above \(T_c\) the quadratic coefficient is positive and the single minimum sits at \(m=0\). As \(t\) changes sign the bottom of the well flattens and then rises into a hump, and two minima at \(m_0=\pm\sqrt{-a t/b}\) take over: the order parameter grows from zero continuously, as \((-t)^{1/2}\), so \(\beta=\tfrac12\). The curvature of \(f\) at the minimum is the inverse susceptibility, \(\chi^{-1}=f''(m_0)\), which is \(a t\) above \(T_c\) and \(2a|t|\) below: \(\chi\) diverges with \(\gamma=1\) on both sides, with amplitudes in the ratio \(2:1\).

A field \(h\) adds \(-hm\), tilting the surface so that one minimum wins and the transition is smoothed away; at \(T_c\) itself \(m\propto h^{1/3}\), so \(\delta=3\). If symmetry or the coupling to other degrees of freedom makes the quartic coefficient negative, a sixth-order term is needed for stability, \(f=\tfrac12a\,t\,m^2-\tfrac14|b|m^4+\tfrac16c\,m^6\), and the picture changes: new minima appear away from zero while \(m=0\) is still stable, they become as deep as it at \(a t=3b^2/16c\), and the order parameter jumps there. That is a first-order transition, with latent heat, hysteresis between the spinodal points and coexisting phases.""",
 r"""ランダウの考えは、転移の近くでは単位体積あたりの自由エネルギーを秩序変数 \(m\) の滑らかな関数として書けて、どのべきが現れるかは対称性が決めるというものです。イジング磁石では、すべてのスピンを反転してもエネルギーは変わらないので、外場がなければ偶数のべきだけが入ります。\(t=(T-T_c)/T_c\)、\(a,b>0\) として \(f(m)=\tfrac12a\,t\,m^2+\tfrac14b\,m^4\) です。

試す：3D 図は \(m\) と \(t\) の平面の上に \(f\) を描いたもので、平衡の極小を金色の軌跡で示しています。金色のつまみを温度の軸に沿ってドラッグすると、2D の図が示す切り口が動きます。

\(T_c\) より上では 2 次の係数が正で、ただ 1 つの極小が \(m=0\) にあります。\(t\) の符号が変わると井戸の底が平らになり、やがて盛り上がってこぶになり、\(m_0=\pm\sqrt{-a t/b}\) の 2 つの極小が代わりに現れます。秩序変数は 0 から連続的に \((-t)^{1/2}\) のように増えるので、\(\beta=\tfrac12\) です。極小での \(f\) の曲率は感受率の逆数 \(\chi^{-1}=f''(m_0)\) で、\(T_c\) より上では \(a t\)、下では \(2a|t|\) です。\(\chi\) は両側で \(\gamma=1\) で発散し、振幅の比は \(2:1\) です。

外場 \(h\) は \(-hm\) を加えて曲面を傾け、一方の極小が勝つので、転移はならされて消えます。\(T_c\) そのものでは \(m\propto h^{1/3}\) となり、\(\delta=3\) です。対称性やほかの自由度との結合のために 4 次の係数が負になると、安定のために 6 次の項が必要になり、\(f=\tfrac12a\,t\,m^2-\tfrac14|b|m^4+\tfrac16c\,m^6\) となって描像が変わります。\(m=0\) がまだ安定なうちに 0 から離れたところに新しい極小が現れ、\(a t=3b^2/16c\) でそれと同じ深さになり、秩序変数はそこで跳びます。これが 1 次転移で、潜熱と、スピノーダル点の間の履歴と、相の共存を伴います。""",
 [('Free energy','自由エネルギー',r"f(m)=\tfrac12a\,t\,m^2+\tfrac14b\,m^4-hm"),
  ('Order parameter','秩序変数',r"m_0=\pm\sqrt{-at/b}\quad(t<0)"),
  ('Inverse susceptibility','感受率の逆数',r"\chi^{-1}=f''(m_0)=\begin{cases}a\,t&t>0\\2a|t|&t<0\end{cases}"),
  ('Exponents','臨界指数',r"\begin{aligned}\beta&=\tfrac12\\\gamma&=1\\\delta&=3\end{aligned}")],
 r"With \(a=b=1\), at \(t=-0.25\) the minima are at \(m_0=\pm0.5\) with depth \(f(m_0)=-t^2/4b=-0.0156\) and susceptibility \(\chi=1/(2|t|)=2\); at \(t=+0.25\), \(\chi=4\). In the first-order case with \(a=|b|=c=1\), the ordered minima appear at \(t=\tfrac14\), match the disordered one at \(t=\tfrac{3}{16}\) with \(m^2=\tfrac34\), and the disordered state stays metastable down to \(t=0\).",
 r"\(a=b=1\) とすると、\(t=-0.25\) で極小は \(m_0=\pm0.5\) にあり、深さは \(f(m_0)=-t^2/4b=-0.0156\)、感受率は \(\chi=1/(2|t|)=2\) です。\(t=+0.25\) では \(\chi=4\) です。1 次転移の場合に \(a=|b|=c=1\) とすると、秩序のある極小は \(t=\tfrac14\) で現れ、\(t=\tfrac{3}{16}\)、\(m^2=\tfrac34\) で無秩序の極小と同じ深さになり、無秩序の状態は \(t=0\) まで準安定にとどまります。",
 r"Landau theory is a mean-field theory: it replaces the fluctuating order parameter by its average. It is quantitatively right above four dimensions (and for superconductors, whose correlation length is so long that the critical region is unobservably narrow) but gives the wrong exponents in two and three dimensions; the shape of the surface, not the numbers, is the lasting lesson. The coefficients are set to one, so the axes are in reduced units.",
 r"ランダウの理論は平均場理論で、揺らぐ秩序変数をその平均で置き換えます。4 次元より上では定量的にも正しく（相関長がとても長く、臨界領域が観測できないほど狭い超伝導体でも正しく）なりますが、2 次元と 3 次元では指数を誤ります。残る教訓は数値ではなく曲面の形です。係数は 1 にしているので、軸は換算単位です。",
 r'Why can no odd power of \(m\) appear in the Landau expansion of an Ising magnet in zero field?',r'外場のないイジング磁石のランダウ展開に、\(m\) の奇数べきが現れえないのはなぜですか？',
 r"Reversing every spin maps a state with magnetization \(m\) to one with \(-m\) and the same energy, so \(f(m)=f(-m)\). An odd term would make the two orientations unequal, which only an applied field, the \(-hm\) term, can do.",
 r"すべてのスピンを反転すると、磁化 \(m\) の状態は同じエネルギーの \(-m\) の状態に写されるので、\(f(m)=f(-m)\) です。奇数べきの項は 2 つの向きを不平等にしますが、それができるのは加えた外場、つまり \(-hm\) の項だけです。",
 [c('mode','Transition','転移',0,1,1,0,[['Second order, positive quartic term','2 次転移、4 次の項が正'],['First order, negative quartic term','1 次転移、4 次の項が負']]),p('t',r'Reduced temperature \(t\)',r'換算温度 \(t\)',-1,1,0.01,-0.25),p('h',r'Field \(h\)',r'外場 \(h\)',-0.3,0.3,0.01,0)]),
L('cp-exponents','2. Critical exponents from a simulated Ising model','2. イジング模型のシミュレーションから臨界指数を求める',
 r"""The two-dimensional Ising model, spins \(s_i=\pm1\) on a square lattice with energy \(-J\sum_{\langle ij\rangle}s_is_j\), is the classic interacting model whose critical point is known exactly. Onsager found \(T_c=2J/k_B\ln(1+\sqrt2)\approx2.269\,J/k_B\), and Yang the spontaneous magnetization \(M=\big(1-\sinh^{-4}(2J/k_BT)\big)^{1/8}\), so \(\beta=\tfrac18\); the other exponents are \(\gamma=\tfrac74\), \(\nu=1\).

Try: Choose temperatures below, at and above \(T_c\), press Play and compare the lattice on the left.

A simulation can measure them, but not by approaching \(T_c\) directly: in a finite box of side \(L\) the correlation length cannot exceed \(L\), and the singularities are rounded off. Finite-size scaling turns this limitation into the method. At \(T_c\) the only length left is \(L\), so every quantity scales as a power of it set by its exponent: \(\langle|m|\rangle\propto L^{-\beta/\nu}\) and \(\chi=L^2\langle m^2\rangle/T\propto L^{\gamma/\nu}\). Simulating several sizes at \(T_c\) and fitting straight lines on log-log plots gives \(\beta/\nu\) and \(\gamma/\nu\), and here the fits land near \(0.125\) and \(1.75\), not the mean-field values \(1\) and \(2\).

Near \(T_c\) the ordinary single-spin Metropolis algorithm crawls, because flipping one spin inside a large correlated domain is almost always rejected; this is critical slowing down. The simulation uses Wolff's cluster algorithm instead: grow a cluster from a random spin, adding each aligned neighbor with probability \(1-e^{-2J/k_BT}\), and flip it whole. This satisfies detailed balance with no rejection, and at \(T_c\) the clusters are fractal, with the same dimension \(2-\beta/\nu=\tfrac{15}{8}\) as the critical domains themselves.

The lattice on the left is a \(128\times128\) system at the chosen temperature: below \(T_c\) one orientation fills it, above it the domains are small, and at \(T_c\) there are islands within lakes within islands on every scale. Play keeps the cluster updates running.""",
 r"""正方格子上のスピン \(s_i=\pm1\) でエネルギーが \(-J\sum_{\langle ij\rangle}s_is_j\) の 2 次元イジング模型は、相互作用がありながら臨界点が厳密にわかっている古典的な模型です。オンサーガーは \(T_c=2J/k_B\ln(1+\sqrt2)\approx2.269\,J/k_B\) を、ヤンは自発磁化 \(M=\big(1-\sinh^{-4}(2J/k_BT)\big)^{1/8}\) を求めたので、\(\beta=\tfrac18\) です。ほかの指数は \(\gamma=\tfrac74\)、\(\nu=1\) です。

試す：\(T_c\) より下、ちょうど \(T_c\)、\(T_c\) より上の温度を選び、再生を押して左の格子を比べてください。

シミュレーションでもこれらを測れますが、\(T_c\) に直接近づく方法ではうまくいきません。一辺 \(L\) の有限の箱では相関長は \(L\) を超えられず、特異性が丸められてしまうからです。有限サイズスケーリングは、この制約を逆に方法にします。\(T_c\) では残る長さは \(L\) だけなので、どの量もその指数で決まる \(L\) のべきに比例します。\(\langle|m|\rangle\propto L^{-\beta/\nu}\)、\(\chi=L^2\langle m^2\rangle/T\propto L^{\gamma/\nu}\) です。\(T_c\) でいくつかの大きさをシミュレーションし、両対数グラフで直線を当てはめると \(\beta/\nu\) と \(\gamma/\nu\) が得られ、ここでの当てはめは平均場の値 \(1\) と \(2\) ではなく、\(0.125\) と \(1.75\) の近くに来ます。

\(T_c\) の近くでは、ふつうの 1 スピンずつのメトロポリス法はほとんど進みません。大きな相関した領域の中の 1 つのスピンを反転する試みは、ほぼ必ず棄却されるからです。これが臨界減速です。そこでこのシミュレーションはウォルフのクラスター法を使います。ランダムに選んだスピンからクラスターを育て、向きのそろった隣を確率 \(1-e^{-2J/k_BT}\) で加え、まるごと反転します。これは棄却なしに詳細つり合いを満たし、\(T_c\) ではクラスターはフラクタルで、その次元は臨界的な領域そのものと同じ \(2-\beta/\nu=\tfrac{15}{8}\) です。

左の格子は、選んだ温度での \(128\times128\) の系です。\(T_c\) より下では一方の向きが全体を占め、上では領域は小さく、\(T_c\) ではあらゆるスケールで島の中の湖の中の島があります。再生するとクラスターの更新が続きます。""",
 [('Critical temperature','臨界温度',r"T_c=\frac{2J}{k_B\ln(1+\sqrt2)}"),
  ('Magnetization','磁化',r"M(T)=\Big(1-\sinh^{-4}\tfrac{2J}{k_BT}\Big)^{1/8}"),
  ('Finite-size scaling','有限サイズスケーリング',r"\begin{aligned}\langle|m|\rangle_{T_c}&\propto L^{-\beta/\nu}\\\chi_{T_c}&\propto L^{\gamma/\nu}\end{aligned}"),
  ('Exact ratios','厳密な比',r"\begin{aligned}\tfrac{\beta}{\nu}&=\tfrac18\\\tfrac{\gamma}{\nu}&=\tfrac74\end{aligned}")],
 r"At \(T=2.0\,J/k_B\) Onsager's formula gives \(M=0.911\), and the simulated \(128\times128\) lattice agrees to about a percent. At \(T_c\), going from \(L=8\) to \(L=64\) multiplies the size by \(8\), so \(\langle|m|\rangle\) should fall by \(8^{1/8}=1.30\) and \(\chi\) should grow by \(8^{7/4}=38\).",
 r"\(T=2.0\,J/k_B\) ではオンサーガーの式は \(M=0.911\) を与え、\(128\times128\) の格子のシミュレーションは約 1 パーセントで一致します。\(T_c\) では \(L=8\) から \(L=64\) へ大きさが \(8\) 倍になるので、\(\langle|m|\rangle\) は \(8^{1/8}=1.30\) 分の 1 になり、\(\chi\) は \(8^{7/4}=38\) 倍になるはずです。",
 r"The fits use sizes from 8 to 64 and a few hundred cluster updates each, so they carry statistical errors of a few percent and small corrections to scaling; \(\gamma/\nu\) is usually better determined than \(\beta/\nu\), whose effect is small. Temperatures are in units of \(J/k_B\). Below \(T_c\) a finite system still flips between \(+M\) and \(-M\) over long times, which is why \(\langle|m|\rangle\), not \(\langle m\rangle\), is measured.",
 r"当てはめには 8 から 64 までの大きさを、それぞれ数百回のクラスター更新で使っているので、数パーセントの統計誤差とスケーリングへの小さな補正を含みます。効果の小さい \(\beta/\nu\) よりも、\(\gamma/\nu\) のほうがたいていよく決まります。温度の単位は \(J/k_B\) です。\(T_c\) より下でも、有限の系は長い時間のうちに \(+M\) と \(-M\) の間を行き来するので、\(\langle m\rangle\) ではなく \(\langle|m|\rangle\) を測ります。",
 r'If the magnetization at \(T_c\) falls only as \(L^{-1/8}\), why is the infinite system at \(T_c\) unmagnetized?',r'\(T_c\) での磁化が \(L\) のマイナス 8 分の 1 乗でしか減らないなら、\(T_c\) の無限の系が磁化をもたないのはなぜですか？',
 r"Because \(L^{-1/8}\to0\) as \(L\to\infty\), however slowly: a box \(10^{8}\) sites on a side still has \(\langle|m|\rangle\) a tenth of its value for \(L=1\). The slow decay is the fingerprint of \(\beta/\nu=\tfrac18\), and it is why critical magnets look magnetized in small samples.",
 r"どんなにゆっくりでも、\(L\to\infty\) で \(L^{-1/8}\to0\) となるからです。一辺 \(10^{8}\) サイトの箱でも、\(\langle|m|\rangle\) は \(L=1\) での値の 10 分の 1 あります。このゆっくりした減り方が \(\beta/\nu=\tfrac18\) のしるしであり、臨界状態の磁石が小さな試料では磁化しているように見える理由です。",
 [p('T',r'Temperature \(k_BT/J\)',r'温度 \(k_BT/J\)',1.5,3.5,0.01,2.27),p('seed','Random run','ランダムな試行',1,20,1,1)]),
L('cp-block-spin','3. Block spins and the renormalization-group flow','3. ブロックスピンとくりこみ群の流れ',
 r"""Kadanoff's insight was that near \(T_c\) one can stop looking at single spins. Group the lattice into \(3\times3\) blocks and replace each block by one spin pointing the way of its majority: the lattice shrinks by \(b=3\), and the new configuration looks like an Ising configuration at some new effective temperature. Repeat, and the effective temperature flows.

Try: Drag the starting point of the cobweb and see which way the flow runs, to order or to disorder.

Below \(T_c\) each step makes the picture more uniform: the flow runs to the zero-temperature fixed point, perfect order. Above \(T_c\) each step makes it more random: the flow runs to infinite temperature, where neighboring blocks are uncorrelated. Exactly at \(T_c\) the picture looks statistically the same at every step, because the correlation length is infinite and nothing sets a scale: \(T_c\) is an unstable fixed point between the two basins. The panels show a \(243\times243\) configuration and three generations of blocks, and the graph tracks the correlation of neighboring block spins step by step, rising, falling or holding steady.

To turn the flow into numbers one needs the recursion for the coupling \(K=J/k_BT\) itself. In one dimension decimating every other spin gives it exactly, \(K'=\tfrac12\ln\cosh2K\), whose only fixed points are \(0\) and \(\infty\): no transition. In two dimensions Migdal and Kadanoff's bond-moving approximation gives \(K'=\tfrac12\ln\cosh4K\) for \(b=2\). Its nontrivial fixed point \(K^*=0.305\) is a critical point, and linearizing there, \(K'-K^*\approx\lambda(K-K^*)\) with \(\lambda=2\tanh4K^*=1.68\), gives \(\nu=\ln2/\ln\lambda=1.34\), against the exact \(K_c=0.441\) and \(\nu=1\). The cobweb shows the iteration from \(K_0=J/k_BT\); drag its starting point.""",
 r"""カダノフの洞察は、\(T_c\) の近くでは 1 つ 1 つのスピンを見るのをやめてよいということでした。格子を \(3\times3\) のブロックにまとめ、各ブロックをその多数派の向きを向いた 1 つのスピンで置き換えます。格子は \(b=3\) 分の 1 に縮み、新しい配置は、ある新しい有効温度でのイジング配置のように見えます。これを繰り返すと有効温度が流れます。

試す：くもの巣図の出発点をドラッグし、流れが秩序と無秩序のどちらに向かうかを見てください。

\(T_c\) より下では、各段階で絵はより一様になり、流れは完全な秩序である温度 0 の固定点に向かいます。\(T_c\) より上では各段階でよりでたらめになり、隣り合うブロックが無相関になる無限大の温度に向かいます。ちょうど \(T_c\) では、どの段階でも絵は統計的に同じに見えます。相関長が無限大で、スケールを決めるものが何もないからです。\(T_c\) は 2 つの流域の間の不安定な固定点です。パネルは \(243\times243\) の配置と 3 世代のブロックを示し、グラフは隣り合うブロックスピンの相関を段階ごとに追います。相関は上がるか、下がるか、一定に保たれます。

流れを数値にするには、結合 \(K=J/k_BT\) そのものの漸化式が必要です。1 次元では 1 つおきのスピンを消去すると厳密に \(K'=\tfrac12\ln\cosh2K\) が得られ、その固定点は \(0\) と \(\infty\) だけで、転移はありません。2 次元では、ミグダルとカダノフのボンド移動近似が \(b=2\) で \(K'=\tfrac12\ln\cosh4K\) を与えます。その非自明な固定点 \(K^*=0.305\) が臨界点で、そこで線形化すると \(\lambda=2\tanh4K^*=1.68\) として \(K'-K^*\approx\lambda(K-K^*)\) となり、\(\nu=\ln2/\ln\lambda=1.34\) が得られます。厳密な値は \(K_c=0.441\)、\(\nu=1\) です。くもの巣図は \(K_0=J/k_BT\) からの反復を示します。出発点をドラッグしてください。""",
 [('Majority rule','多数決の規則',r"s'_{B}=\operatorname{sign}\sum_{i\in B}s_i"),
  ('Flow of the coupling','結合の流れ',r"\begin{aligned}&K'=\tfrac12\ln\cosh4K\\&(\text{Migdal–Kadanoff},\ b=2)\end{aligned}"),
  ('Slope at the fixed point','固定点での傾き',r"\lambda=\frac{dK'}{dK}\Big|_{K^*}=2\tanh4K^*"),
  ('Exponent','臨界指数',r"\nu=\frac{\ln b}{\ln\lambda}")],
 r"Starting from \(K_0=0.33\), slightly above \(K^*=0.3047\), the recursion gives \(K_1=0.3479\), \(K_2=0.3792\), \(K_3=0.4354\) and runs off to strong coupling, the ordered phase; starting from \(K_0=0.28\) it falls to \(0.2640\), \(0.2385\), \(0.1997\) and on to zero. The distance from \(K^*\) grows by about \(\lambda=1.68\) per step at first.",
 r"\(K^*=0.3047\) より少し大きい \(K_0=0.33\) から始めると、漸化式は \(K_1=0.3479\)、\(K_2=0.3792\)、\(K_3=0.4354\) を与え、強結合、つまり秩序相へ流れていきます。\(K_0=0.28\) から始めると \(0.2640\)、\(0.2385\)、\(0.1997\) と下がり、0 へ向かいます。\(K^*\) からの距離は、はじめは 1 段階ごとに約 \(\lambda=1.68\) 倍になります。",
 r"Majority-rule blocking does not map the Ising model exactly onto another nearest-neighbor Ising model: it generates further-neighbor and multi-spin couplings, and a quantitative renormalization group must follow them all. The Migdal–Kadanoff recursion is one cheap approximation; it places the critical point at \(k_BT/J=3.28\) instead of \(2.27\), so the cobweb and the lattices, which use the exact model, do not change basin at the same temperature.",
 r"多数決によるブロック化は、イジング模型を別の最近接イジング模型に厳密には写しません。もっと遠い隣との結合や多体の結合を生み出すので、定量的なくりこみ群はそれらすべてを追う必要があります。ミグダル・カダノフの漸化式は手軽な近似の 1 つで、臨界点を \(2.27\) ではなく \(k_BT/J=3.28\) に置きます。そのため、厳密な模型を使う格子と、くもの巣図とは、流域が変わる温度が一致しません。",
 r'Why does the one-dimensional recursion \(K^\prime=\tfrac12\ln\cosh2K\) rule out a phase transition at any positive temperature?',r'1 次元の漸化式 \(K^\prime=\tfrac12\ln\cosh2K\) が、正のどの温度でも相転移を否定するのはなぜですか？',
 r"For every finite \(K>0\), \(\tfrac12\ln\cosh2K<K\), so the coupling shrinks at every step and flows to \(0\): on long scales any finite-temperature chain looks disordered. The only other fixed point is \(K=\infty\), zero temperature, so the correlation length is finite at every \(T>0\).",
 r"有限のどの \(K>0\) についても \(\tfrac12\ln\cosh2K<K\) なので、結合は各段階で小さくなり、0 に流れます。長いスケールでは、有限温度のどんな鎖も無秩序に見えます。ほかの固定点は \(K=\infty\)、つまり温度 0 だけなので、相関長はどの \(T>0\) でも有限です。",
 [p('T',r'Temperature \(k_BT/J\)',r'温度 \(k_BT/J\)',1.5,3.5,0.01,2.27),p('seed','Random configuration','ランダムな配置',1,20,1,1)])])
