# Addition by hand: Monte Carlo methods (exec'd by build.py). All three labs are 2D.
add_expansion('monte-carlo-methods','Monte Carlo methods: Metropolis sampling and importance sampling','モンテカルロ法：メトロポリス法と重点サンプリング',r"Monte Carlo methods replace an integral or a thermal average by the mean over random samples, with an error that falls as one over the square root of the number of samples whatever the dimension, and the craft lies in making those samples cheap, independent and concentrated where the answer lives: this is why Metropolis chains, cluster updates and importance sampling exist.",r"モンテカルロ法は、積分や熱平均をランダムな標本の平均で置き換える方法で、その誤差は次元によらず標本数の平方根に反比例して小さくなります。技術の要は、標本を安く、独立に、答えのある場所に集中させて作ることにあり、メトロポリス連鎖、クラスター更新、重点サンプリングはそのためにあります。",'physics',r"Probability and expectation, the central limit theorem, Markov chains and detailed balance, the Boltzmann distribution and the Ising model",r"確率と期待値、中心極限定理、マルコフ連鎖と詳細つり合い、ボルツマン分布とイジング模型",r"A. B. Owen · Monte Carlo theory, methods and examples (Stanford University)",'https://artowen.su.domains/mc/',[
L('mcm-sqrt-n','1. Estimating pi and integrals: error falling as one over root N','1. 円周率と積分の推定：誤差は N の平方根に反比例する',
 r"""Any integral is an expectation in disguise. Write \(\pi=\int_0^1 4\sqrt{1-x^2}\,dx\), draw \(x\) uniformly and average \(4\sqrt{1-x^2}\): by the law of large numbers the average converges to \(\pi\), and by the central limit theorem its error after \(N\) samples is a normal variable of standard deviation \(\sigma/\sqrt N\), where \(\sigma\) is the standard deviation of one sample.

Try: Play the darts, then watch twelve independent runs scatter about the \(\sigma/\sqrt N\) line.

Two consequences follow. First, the rate \(N^{-1/2}\) is slow, a hundred times the work for one more digit, but it does not depend on the dimension: a grid with \(n\) points per axis needs \(n^d\) evaluations, which is hopeless for the hundreds or millions of variables of a statistical-mechanics integral.

Second, the only lever left is \(\sigma\). The hit-or-miss estimator throws darts at the square and keeps only a yes or no, with \(\sigma=4\sqrt{p(1-p)}=1.642\); the sample-mean estimator uses the height of the curve and has \(\sigma=0.893\), worth 3.4 times as many samples. Every refinement of Monte Carlo, from stratification to importance sampling, is a way to shrink \(\sigma\).""",
 r"""どんな積分も、姿を変えた期待値です。\(\pi=\int_0^1 4\sqrt{1-x^2}\,dx\) と書き、\(x\) を一様に引いて \(4\sqrt{1-x^2}\) を平均すると、大数の法則により平均は \(\pi\) に収束し、中心極限定理により \(N\) 個の標本の後の誤差は、標準偏差 \(\sigma/\sqrt N\) の正規変数になります。ここで \(\sigma\) は 1 標本の標準偏差です。

試す：ダーツを再生し、独立な 12 回の試行が直線 \(\sigma/\sqrt N\) の周りに散らばる様子を見てください。

ここから 2 つのことが従います。第一に、\(N^{-1/2}\) という速さは遅く、1 桁よくするのに 100 倍の仕事が必要ですが、次元によりません。各軸 \(n\) 点の格子では \(n^d\) 回の評価が必要で、統計力学の積分の数百、数百万の変数では見込みがありません。

第二に、残された手段は \(\sigma\) だけです。当たり外れ法は正方形にダーツを投げて当たりか外れかだけを記録し、\(\sigma=4\sqrt{p(1-p)}=1.642\) です。標本平均法は曲線の高さを使い、\(\sigma=0.893\) で、標本 3.4 倍分の価値があります。層別化から重点サンプリングまで、モンテカルロ法の改良はすべて \(\sigma\) を小さくする方法です。""",
 [('Monte Carlo estimate','モンテカルロ推定',r"\hat\pi_N=\frac1N\sum_{i=1}^N f(U_i)"),
  ('Mean and spread','平均とばらつき',r"\begin{aligned}\mathrm{E}\,\hat\pi_N&=\pi\\\mathrm{SD}\,\hat\pi_N&=\frac{\sigma}{\sqrt N}\end{aligned}"),
  ('Hit or miss','当たり外れ法',r"\sigma_{\rm hit}^2=16\,\frac\pi4\Bigl(1-\frac\pi4\Bigr)"),
  ('Sample mean','標本平均法',r"\sigma_{\rm mean}^2=\frac{32}{3}-\pi^2")],
 r"With \(N=10^4\) darts the hit-or-miss estimate has standard error \(1.642/100=0.0164\), so about 95% of runs land within \(\pm0.033\) of \(\pi\). The sample mean on the same budget has standard error \(0.0089\). To get the fourth decimal right with 95% confidence, the hit-or-miss estimator needs \((2\times1.642/0.00005)^2\approx4.3\times10^9\) darts.",
 r"ダーツが \(N=10^4\) 本のとき、当たり外れ法の推定値の標準誤差は \(1.642/100=0.0164\) なので、試行のおよそ 95% が \(\pi\) の \(\pm0.033\) 以内に入ります。同じ予算の標本平均法では、標準誤差は \(0.0089\) です。95% の信頼度で小数第 4 位まで正しく得るには、当たり外れ法では \((2\times1.642/0.00005)^2\approx4.3\times10^9\) 本のダーツが必要です。",
 r"The samples come from a seeded pseudo-random generator (mulberry32), so a seed reproduces a run exactly; the twelve runs in the error plot use their own seeds and stop at \(10^5\) samples. The \(\pm2\sigma/\sqrt n\) band is the asymptotic normal interval and is rough for small \(n\).",
 r"標本は種付きの擬似乱数生成器（mulberry32）から作るので、同じ種なら試行は正確に再現されます。誤差の図の 12 回の試行は、それぞれ別の種を使い、\(10^5\) 標本で止めています。帯 \(\pm2\sigma/\sqrt n\) は漸近的な正規区間で、\(n\) が小さいときは粗い近似です。",
 'Why does Monte Carlo beat a grid for a ten-dimensional integral?','10 次元の積分で、モンテカルロ法が格子に勝つのはなぜですか？',
 r"A grid with error \(h^2\) needs \(h^{-10}\) points, so its error falls only as \(N^{-1/5}\); the Monte Carlo error falls as \(N^{-1/2}\) in any dimension.",
 r"誤差が \(h^2\) の格子は \(h^{-10}\) 個の点を必要とするので、誤差は \(N^{-1/5}\) でしか下がりません。モンテカルロ法の誤差は、どの次元でも \(N^{-1/2}\) で下がります。",
 [c('method','Estimator','推定量',0,1,1,0,[['Hit or miss','当たり外れ法'],['Sample mean','標本平均法']]),p('logN',r'Samples \(\log_{10}N\)',r'標本数 \(\log_{10}N\)',1,6,0.1,4),p('seed','Random seed','乱数の種',1,50,1,1)]),
L('mcm-ising-autocorr','2. Metropolis on the Ising model: equilibration, autocorrelation and critical slowing','2. イジング模型のメトロポリス法：平衡化、自己相関、臨界緩和',
 r"""A thermal average \(\langle A\rangle=\sum_s A(s)e^{-E(s)/T}/Z\) over the \(2^{L^2}\) states of an Ising lattice cannot be summed, and uniform random states almost all have negligible weight. Metropolis builds a Markov chain whose stationary distribution is the Boltzmann distribution itself: propose flipping one spin, accept with probability \(\min(1,e^{-\Delta E/T})\).

Try: Compare Metropolis with the Wolff algorithm near the critical temperature, and watch how slowly single flips change the pattern.

Detailed balance guarantees the right distribution in the long run, but the price is paid twice. The chain must first forget its starting point (the burn-in), and successive states are correlated, so \(N\) sweeps contain only about \(N/2\tau\) independent samples, where \(\tau=\tfrac12+\sum_{t\ge1}C(t)\) is the integrated autocorrelation time. The honest error bar on a mean is \(\sigma\sqrt{2\tau/N}\), not \(\sigma/\sqrt N\).

Near the critical temperature \(T_c=2/\ln(1+\sqrt2)=2.269\) the correlation length becomes as large as the lattice, single flips can only move domain walls by diffusion, and \(\tau\) grows as \(L^{z}\) with \(z\approx2.17\): critical slowing down. The Wolff algorithm builds a cluster with bond probability \(1-e^{-2/T}\), exactly the probability that makes flipping the whole cluster satisfy detailed balance, and \(\tau\) collapses to about one sweep.""",
 r"""イジング格子の \(2^{L^2}\) 個の状態にわたる熱平均 \(\langle A\rangle=\sum_s A(s)e^{-E(s)/T}/Z\) は和をとることができず、一様にランダムな状態は、ほとんどすべての重みが無視できるほど小さいものです。メトロポリス法は、ボルツマン分布そのものを定常分布とするマルコフ連鎖を作ります。1 つのスピンの反転を提案し、確率 \(\min(1,e^{-\Delta E/T})\) で受け入れます。

試す：臨界温度の近くでメトロポリス法とウォルフ法を比べ、1 スピンずつの反転では模様がどれほどゆっくり変わるかを見てください。

詳細つり合いにより、長い目で見れば正しい分布が保証されますが、その代価は 2 度払うことになります。連鎖はまず出発点を忘れなければならず（助走期間）、また続く状態どうしに相関があるので、\(N\) スイープには約 \(N/2\tau\) 個の独立な標本しか含まれません。ここで \(\tau=\tfrac12+\sum_{t\ge1}C(t)\) は積分自己相関時間です。平均の正直な誤差棒は \(\sigma/\sqrt N\) ではなく \(\sigma\sqrt{2\tau/N}\) です。

臨界温度 \(T_c=2/\ln(1+\sqrt2)=2.269\) の近くでは相関長が格子と同じくらい大きくなり、1 つずつの反転では磁区の壁を拡散でしか動かせず、\(\tau\) は \(z\approx2.17\) として \(L^{z}\) に比例して増えます。これが臨界緩和です。ウォルフ法は、ボンドを確率 \(1-e^{-2/T}\) でつないでクラスターを作ります。これは、クラスター全体の反転が詳細つり合いを満たすようにちょうど選んだ確率で、\(\tau\) は約 1 スイープまで小さくなります。""",
 [('Acceptance probability','採択確率',r"P(s\to s')=\min\bigl(1,e^{-\Delta E/T}\bigr)"),
  ('Autocorrelation','自己相関',r"C(t)=\frac{\langle A_iA_{i+t}\rangle-\langle A\rangle^2}{\langle A^2\rangle-\langle A\rangle^2}"),
  ('Autocorrelation time','自己相関時間',r"\tau=\frac12+\sum_{t\ge1}C(t)"),
  ('Error of the mean','平均の誤差',r"\delta\bar A=\sigma_A\sqrt{\frac{2\tau}{N}}"),
  ('Critical slowing down','臨界緩和',r"\tau\propto L^{z},\ z\approx2.17")],
 r"On a \(24\times24\) lattice at \(T=2.0\), Metropolis equilibrates within a few hundred sweeps to \(|m|\approx0.91\), Onsager's exact \(0.911\), with \(\tau\) of about 5 sweeps; 1600 sweeps then hold about 160 independent samples. At \(T_c\) the same lattice gives \(\tau\) of about 25 sweeps and only about 30 independent samples, and the naive error bar is too small by \(\sqrt{2\tau}\approx7\). Switching to Wolff brings \(\tau\) below one sweep at every temperature.",
 r"\(24\times24\) 格子、\(T=2.0\) では、メトロポリス法は数百スイープで \(|m|\approx0.91\) に平衡化し、オンサーガーの厳密値 \(0.911\) と一致します。\(\tau\) は約 5 スイープで、1600 スイープには約 160 個の独立な標本が含まれます。\(T_c\) では同じ格子で \(\tau\) は約 25 スイープになり、独立な標本は約 30 個しかなく、素朴な誤差棒は \(\sqrt{2\tau}\approx7\) 倍小さすぎます。ウォルフ法に切り替えると、どの温度でも \(\tau\) は 1 スイープ未満になります。",
 r"\(\tau\) is estimated from a single run of 2000 sweeps (the \(16\times16\) curves from 4000) with Sokal's self-consistent window, so it fluctuates from seed to seed by tens of percent near \(T_c\). For Wolff, one step is counted as enough clusters to flip about one lattice's worth of spins, so its time is comparable to a sweep. \(|m|\) on a finite lattice is not zero above \(T_c\).",
 r"\(\tau\) は 2000 スイープ（\(16\times16\) の曲線は 4000 スイープ）の 1 回の試行から、ソーカルの自己無撞着な窓を使って推定しているので、\(T_c\) の近くでは種によって数十 % ゆらぎます。ウォルフ法では、格子 1 枚分ほどのスピンを反転させるだけのクラスターを 1 ステップと数えるので、その時間はスイープと比べられます。有限の格子では、\(T_c\) より上でも \(|m|\) はゼロになりません。",
 'Why does a single-spin update slow down near the critical point?','1 つずつのスピンの更新が臨界点の近くで遅くなるのはなぜですか？',
 r"Near \(T_c\) the spins form correlated domains of every size up to the lattice. Flipping one spin inside a domain costs energy and is undone; only the domain walls move, by a random walk, so decorrelating a region of size \(L\) takes about \(L^2\) sweeps.",
 r"\(T_c\) の近くでは、スピンは格子の大きさまでのあらゆる大きさの相関した磁区を作ります。磁区の内側の 1 つのスピンを反転させるとエネルギーがかかり、元に戻されます。動くのは磁区の壁だけで、それもランダムウォークなので、大きさ \(L\) の領域の相関を失わせるのに約 \(L^2\) スイープかかります。",
 [p('T',r'Temperature \(T\)',r'温度 \(T\)',1.5,3.5,0.01,2.26),p('Ln',r'Lattice size \(L\)',r'格子の大きさ \(L\)',16,40,8,24),c('algo','Algorithm','アルゴリズム',0,1,1,0,[['Metropolis','メトロポリス法'],['Wolff cluster','ウォルフのクラスター法']]),p('seed','Random seed','乱数の種',1,20,1,1)]),
L('mcm-importance','3. Importance sampling: variance with and without a good proposal','3. 重点サンプリング：よい提案分布の有無による分散',
 r"""Some probabilities are tiny but matter: the chance that a reactor component fails, that a portfolio loses everything, that a molecule crosses a high barrier. To estimate \(p=P(X>a)\) for a standard normal \(X\) by plain sampling, one counts how often a draw exceeds \(a\); the relative error per draw is \(\sqrt{(1-p)/p}\), so for \(a=4\), where \(p=3.17\times10^{-5}\), a 1% answer takes about \(3\times10^8\) draws.

Try: Drag the proposal and watch the variance curve.

Importance sampling draws from a different density \(q\) that puts its samples where the answer lives, and corrects with the weight \(w=\varphi(x)/q(x)\). The estimate stays unbiased for any \(q\) that covers the tail; only its variance changes, and for a shifted normal \(q=N(\mu,1)\) it is exactly \(e^{\mu^2}Q(a+\mu)-p^2\).

The best shift is close to \(a\) itself, which is exponential tilting: about half the draws now land in the tail, the weights there are nearly constant, and the relative error per draw falls from 178 to 2.1. Overshoot and the variance grows again as \(e^{\mu^2}\). The same principle, sampling from \(e^{-E/T}\) rather than uniformly, is what makes Metropolis work.""",
 r"""とても小さいのに重要な確率があります。原子炉の部品が壊れる確率、ポートフォリオがすべてを失う確率、分子が高い障壁を越える確率です。標準正規分布の \(X\) について \(p=P(X>a)\) をそのままの抽出で推定するには、抽出が \(a\) を超える回数を数えます。1 回あたりの相対誤差は \(\sqrt{(1-p)/p}\) なので、\(p=3.17\times10^{-5}\) となる \(a=4\) では、1% の答えに約 \(3\times10^8\) 回の抽出が必要です。

試す：提案分布をドラッグし、分散の曲線を見てください。

重点サンプリングは、答えのある場所に標本を置く別の密度 \(q\) から抽出し、重み \(w=\varphi(x)/q(x)\) で補正します。裾を覆うどんな \(q\) でも推定は不偏のままで、変わるのは分散だけです。ずらした正規分布 \(q=N(\mu,1)\) では、分散は厳密に \(e^{\mu^2}Q(a+\mu)-p^2\) です。

最良のずらし方は \(a\) そのものに近く、これを指数的傾斜といいます。抽出の約半分が裾に入り、そこでの重みはほぼ一定で、1 回あたりの相対誤差は 178 から 2.1 に下がります。行き過ぎると、分散は \(e^{\mu^2}\) で再び大きくなります。一様にではなく \(e^{-E/T}\) から抽出するという同じ原理が、メトロポリス法を機能させています。""",
 [('Weighted estimate','重みつきの推定',r"\hat p=\frac1N\sum_{i=1}^N\mathbf 1[X_i>a]\,\frac{\varphi(X_i)}{q(X_i)},\ X_i\sim q"),
  ('Weight for a shifted normal','ずらした正規分布の重み',r"\frac{\varphi(x)}{\varphi(x-\mu)}=e^{-\mu x+\mu^2/2}"),
  ('Variance of the weight','重みの分散',r"\mathrm{Var}_q\,w=e^{\mu^2}Q(a+\mu)-p^2"),
  ('Best shift','最良のずらし方',r"2\mu^*=\frac{\varphi(a+\mu^*)}{Q(a+\mu^*)}")],
 r"For \(a=4\), \(p=Q(4)=3.167\times10^{-5}\). Plain sampling has relative error \(177.7/\sqrt N\) per estimate, so 1% needs \(3.2\times10^8\) draws. The best shift solves \(2\mu=\varphi(a+\mu)/Q(a+\mu)\), giving \(\mu^*=4.12\) and relative error \(2.11/\sqrt N\): 1% now takes about \(4.5\times10^4\) draws, seven thousand times fewer. With \(\mu=a=4\) the error per draw is \(2.12\), almost as good.",
 r"\(a=4\) では \(p=Q(4)=3.167\times10^{-5}\) です。そのままの抽出では推定の相対誤差が \(177.7/\sqrt N\) なので、1% には \(3.2\times10^8\) 回の抽出が必要です。最良のずらし方は \(2\mu=\varphi(a+\mu)/Q(a+\mu)\) を解いて \(\mu^*=4.12\)、相対誤差 \(2.11/\sqrt N\) となり、1% に必要なのは約 \(4.5\times10^4\) 回で、7000 分の 1 です。\(\mu=a=4\) では 1 回あたりの誤差は \(2.12\) で、ほぼ同じくらいよい値です。",
 r"Only the normal tail and normal proposals are treated, so every variance on the curve is exact; the running estimate comes from one seeded run and its error band is the sample standard error, itself unreliable while few draws have landed in the tail. In more dimensions a poor proposal can have infinite variance while looking fine for a long time.",
 r"扱うのは正規分布の裾と正規分布の提案だけなので、曲線上の分散はすべて厳密です。推定値の推移は種付きの 1 回の試行から求め、その誤差の帯は標本標準誤差ですが、裾に入った抽出が少ないうちは、それ自体が当てになりません。次元が高いと、悪い提案分布は長い間よく見えながら、分散が無限大であることがあります。",
 'Is the importance-sampling estimate biased when the proposal is badly chosen?','提案分布の選び方が悪いとき、重点サンプリングの推定は偏りますか？',
 r"No. Its expectation is \(\int_a^\infty q(x)\,\varphi(x)/q(x)\,dx=p\) for any \(q\) that is positive on the tail. A bad proposal ruins the variance, not the mean.",
 r"いいえ。裾で正であるどんな \(q\) についても、期待値は \(\int_a^\infty q(x)\,\varphi(x)/q(x)\,dx=p\) です。悪い提案分布が損なうのは分散で、平均ではありません。",
 [p('a',r'Threshold \(a\)',r'しきい値 \(a\)',1,6,0.1,4),p('mu',r'Proposal mean \(\mu\)',r'提案分布の平均 \(\mu\)',0,7,0.05,2.5),p('logN',r'Draws \(\log_{10}N\)',r'抽出回数 \(\log_{10}N\)',2,5,0.1,3),p('seed','Random seed','乱数の種',1,50,1,1)])])
