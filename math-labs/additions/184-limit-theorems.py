# Addition by hand: the limit theorems of probability (exec'd by build.py). No lab is 3D: the subject is not spatial.
add_expansion('limit-theorems','Limit theorems: the laws of large numbers and the central limit theorem','極限定理：大数の法則と中心極限定理',r"""The limit theorems of probability say what becomes certain when many independent random quantities are added: their average settles at the mean, by the laws of large numbers, and their fluctuations around it, scaled by \(\sqrt n\), become normal, by the central limit theorem. To state them one first needs to say what it means for random variables to converge, and there are four standard answers, not all of them comparable.

Almost sure convergence asks that \(X_n(\omega)\to X(\omega)\) for every outcome \(\omega\) outside a set of probability zero. Convergence in probability asks only that \(P(|X_n-X|>\varepsilon)\to0\) for each \(\varepsilon>0\). Convergence in \(L^p\) asks that \(E|X_n-X|^p\to0\). Convergence in distribution asks only that the laws approach each other, \(P(X_n\le x)\to P(X\le x)\) at continuity points, and says nothing about the random variables themselves. Almost sure and \(L^p\) convergence each imply convergence in probability, which implies convergence in distribution, and no other implication holds in general.

The weak law of large numbers is a statement in probability and follows from Chebyshev's inequality when the variance is finite. The strong law, due to Kolmogorov under a finite mean alone, is almost sure, and the Borel–Cantelli lemma is its engine: if \(\sum_nP(A_n)<\infty\) then almost surely only finitely many \(A_n\) occur.

The central limit theorem is a statement in distribution, and its natural proof goes through characteristic functions: the characteristic function of a sum of independent variables is the product of theirs, and Lévy's continuity theorem turns pointwise convergence of characteristic functions into convergence in distribution. The Berry–Esseen theorem then measures how fast, at rate \(1/\sqrt n\), with a constant set by the third moment.

The experiments separate the four modes of convergence with explicit sequences on \([0,1]\), multiply characteristic functions and compare exact distributions with the Berry–Esseen bound, and follow many running averages into a shrinking band.""",r"""確率論の極限定理は、独立な確率的な量をたくさん足したときに何が確実になるかを述べます。平均は期待値に落ち着き（大数の法則）、そのまわりのゆらぎは \(\sqrt n\) で縮尺すると正規分布になります（中心極限定理）。これを述べるには、確率変数が収束するとはどういうことかをまず言う必要があり、4 つの標準的な答えがあります（強さを比べられない組もあります）。

概収束は、確率 0 の集合の外のすべての結果 \(\omega\) で \(X_n(\omega)\to X(\omega)\) となることを求めます。確率収束は、各 \(\varepsilon>0\) について \(P(|X_n-X|>\varepsilon)\to0\) となることだけを求めます。\(L^p\) 収束は \(E|X_n-X|^p\to0\) を求めます。分布収束は、連続点で \(P(X_n\le x)\to P(X\le x)\) となること、つまり法則どうしが近づくことだけを求め、確率変数そのものについては何も述べません。概収束と \(L^p\) 収束はそれぞれ確率収束を導き、確率収束は分布収束を導きますが、一般にはそれ以外の含意は成り立ちません。

大数の弱法則は確率収束についての主張で、分散が有限ならチェビシェフの不等式から従います。強法則は概収束についての主張で、平均が有限であることだけを仮定したものはコルモゴロフによります。その原動力がボレル–カンテリの補題で、\(\sum_nP(A_n)<\infty\) なら概確実に有限個の \(A_n\) しか起こりません。

中心極限定理は分布収束についての主張で、自然な証明は特性関数を通ります。独立な変数の和の特性関数はそれぞれの特性関数の積で、レヴィの連続性定理が特性関数の各点収束を分布収束に変えます。そしてベリー–エシーンの定理が、収束の速さが \(1/\sqrt n\) で、その定数が 3 次モーメントで決まることを示します。

ここでの実験では、\([0,1]\) 上の具体的な列で 4 つの収束の様式を区別し、特性関数を掛け合わせて正確な分布をベリー–エシーンの上界と比べ、たくさんの移動平均が縮んでいく帯の中へ入っていくのを追います。""",'applications','Probability spaces, random variables and expectation; independence; the Lebesgue integral and measure; Chebyshev\'s inequality; complex exponentials','確率空間・確率変数・期待値、独立性、ルベーグ積分と測度、チェビシェフの不等式、複素指数関数','MIT OpenCourseWare · 18.175 Theory of Probability (S. Sheffield)','https://ocw.mit.edu/courses/18-175-theory-of-probability-spring-2014/',[
L('lt-modes','1. Four modes of convergence and the typewriter','1. 4 つの収束の様式とタイプライター',
 r"""The cleanest place to see the modes of convergence apart is the probability space \(\Omega=[0,1]\) with length as probability, where a random variable is just a function of \(\omega\). The typewriter sequence numbers the dyadic intervals level by level: writing \(n=2^k+j\) with \(0\le j<2^k\), \(f_n\) is the indicator of \(I_n=[j/2^k,(j+1)/2^k)\).

Try: Drag the gold point to follow one outcome \(\omega\), and press Play to watch the sequence sweep.

Each level sweeps the whole of \([0,1]\) with intervals of length \(2^{-k}\), so \(P(f_n\ne0)=E f_n=2^{-k}\to0\): the sequence converges to \(0\) in probability and in every \(L^p\). Yet every \(\omega\) is covered exactly once at every level, so \(f_n(\omega)=1\) infinitely often and the path \(n\mapsto f_n(\omega)\) converges for no \(\omega\) at all. Convergence in probability does not imply almost sure convergence; what it does imply, by the Riesz subsequence theorem, is almost sure convergence along a subsequence, here \(n=2^k\).

The moving spike \(n\mathbf 1_{[0,1/n)}\) shows the opposite failure. Every \(\omega>0\) is eventually outside the spike, so it converges to \(0\) almost surely, but \(E f_n=1\) for every \(n\): the mass escapes into a set of vanishing probability, and almost sure convergence does not imply \(L^1\) convergence. This is exactly the situation the dominated convergence theorem rules out, since no integrable function bounds all the spikes.

The tall typewriter \(2^k\mathbf 1_{I_n}\) fails both, converging only in probability. The fading typewriter \(\mathbf 1_{I_n}/(k+1)\) converges uniformly, so every mode holds. And the alternating halves, \(\mathbf 1_{[0,1/2)}\) and \(\mathbf 1_{[1/2,1)}\) in turn, are all fair coins: the laws never change, so the sequence converges in distribution, while \(|f_n-f_{n+1}|=1\) everywhere.""",
 r"""収束の様式の違いを最もはっきり見られるのは、長さを確率とする確率空間 \(\Omega=[0,1]\) で、そこでは確率変数は単に \(\omega\) の関数です。タイプライター列は 2 進区間をレベルごとに番号づけます。\(n=2^k+j\)（\(0\le j<2^k\)）と書くと、\(f_n\) は \(I_n=[j/2^k,(j+1)/2^k)\) の指示関数です。

試す：金色の点をドラッグして 1 つの結果 \(\omega\) を追い、再生ボタンで列が掃引する様子を見てください。

各レベルは長さ \(2^{-k}\) の区間で \([0,1]\) 全体を掃引するので \(P(f_n\ne0)=E f_n=2^{-k}\to0\) で、列は \(0\) に確率収束し、どの \(L^p\) でも収束します。しかしどの \(\omega\) も各レベルでちょうど 1 回覆われるので、\(f_n(\omega)=1\) が無限回起こり、経路 \(n\mapsto f_n(\omega)\) はどの \(\omega\) でも収束しません。確率収束は概収束を導きません。導くのは、リースの部分列定理による部分列に沿った概収束で、ここでは \(n=2^k\) です。

高くなるとげ \(n\mathbf 1_{[0,1/n)}\) は逆の失敗を示します。どの \(\omega>0\) もいずれとげの外に出るので \(0\) に概収束しますが、どの \(n\) でも \(E f_n=1\) です。質量は確率が消えていく集合の中へ逃げ、概収束は \(L^1\) 収束を導きません。すべてのとげを抑える可積分関数はないので、これはまさに優収束定理が排除する状況です。

背の高いタイプライター \(2^k\mathbf 1_{I_n}\) は両方に失敗し、確率収束だけをします。低くなるタイプライター \(\mathbf 1_{I_n}/(k+1)\) は一様収束するので、すべての様式が成り立ちます。そして交互の半分 \(\mathbf 1_{[0,1/2)}\) と \(\mathbf 1_{[1/2,1)}\) はどれも公平な硬貨です。法則は変わらないので列は分布収束しますが、いたるところ \(|f_n-f_{n+1}|=1\) です。""",
 [('Which mode implies which','収束の様式の関係',r"\begin{aligned}&X_n\xrightarrow{\text{a.s.}}X\ \text{or}\ X_n\xrightarrow{L^p}X\\&\quad\Longrightarrow\ X_n\xrightarrow{P}X\\&\quad\Longrightarrow\ X_n\xrightarrow{d}X\end{aligned}"),
  ('Typewriter sequence','タイプライター列',r"f_n=\mathbf 1_{[j2^{-k},(j+1)2^{-k})},\ n=2^k+j")],
 r"For \(n=12=2^3+4\), \(I_{12}=[\tfrac12,\tfrac58)\), so \(P(f_{12}\ne0)=E f_{12}=\tfrac18\). The outcome \(\omega=0.3\) is hit at \(n=1,2,5,10,20,41,\dots\), once on every level, so its path never settles. For the spike, \(\omega=0.3\) is hit only while \(1/n>0.3\), at \(n=1,2,3\), and \(f_n(0.3)=0\) from \(n=4\) on, although \(E f_n=1\) always.",
 r"\(n=12=2^3+4\) では \(I_{12}=[\tfrac12,\tfrac58)\) なので、\(P(f_{12}\ne0)=E f_{12}=\tfrac18\) です。結果 \(\omega=0.3\) は \(n=1,2,5,10,20,41,\dots\) で、各レベルに 1 回ずつ当たるので、その経路は決して落ち着きません。とげでは \(\omega=0.3\) に当たるのは \(1/n>0.3\) の間、つまり \(n=1,2,3\) だけで、\(n=4\) 以降 \(f_n(0.3)=0\) ですが、\(E f_n=1\) はいつも成り立ちます。",
 r"Convergence in distribution to a constant is the same as convergence in probability to it, which is why the alternating example needs a nonconstant limit. Each implication can be reversed under extra hypotheses: uniform integrability turns convergence in probability into \(L^1\) convergence, and Skorokhod's theorem realizes convergence in distribution as almost sure convergence on another probability space.",
 r"定数への分布収束は、その定数への確率収束と同じです。交互の例で定数でない極限が必要なのはこのためです。どの含意も追加の仮定のもとでは逆にできます。一様可積分性は確率収束を \(L^1\) 収束に変え、スコロホッドの定理は分布収束を別の確率空間の上での概収束として実現します。",
 r'Why does the typewriter sequence converge in probability but not almost surely?',r'タイプライター列が確率収束するのに概収束しないのはなぜですか？',
 r"\(P(f_n\ne0)=2^{-k}\to0\), but each level covers every \(\omega\) once, so \(f_n(\omega)=1\) for infinitely many \(n\) at every \(\omega\).",
 r"\(P(f_n\ne0)=2^{-k}\to0\) ですが、各レベルはどの \(\omega\) も 1 回覆うので、どの \(\omega\) でも無限に多くの \(n\) で \(f_n(\omega)=1\) です。",
 [c('type','Sequence','列',0,4,1,0,[['Typewriter','タイプライター'],['Spike','とげ'],['Tall','高い'],['Fading','低くなる'],['Alternating','交互']]),p('N',r'Index \(n\)',r'番号 \(n\)',1,64,1,12),p('eps',r'Threshold \(\varepsilon\)',r'しきい値 \(\varepsilon\)',0.1,0.9,0.05,0.5)]),
L('lt-charfn','2. Characteristic functions, the central limit theorem and Berry–Esseen','2. 特性関数、中心極限定理、ベリー–エシーンの定理',
 r"""The characteristic function \(\varphi_X(t)=E\,e^{itX}\) is the Fourier transform of a law, and it turns the hardest operation on laws, convolution, into multiplication: for independent summands \(\varphi_{X_1+\dots+X_n}=\varphi_{X_1}\cdots\varphi_{X_n}\). Standardize the summands to mean \(0\) and variance \(1\).

Try: Watch the imaginary part of \(\varphi_{Z_n}\), the trace of the skewness, fade as \(n\) grows, and drag along the curve of distances to see it stay under the Berry–Esseen line with the slope \(-\tfrac12\) on log scales.

Then the standardized sum \(Z_n=S_n/\sqrt n\) has \(\varphi_{Z_n}(t)=\varphi(t/\sqrt n)^n\), and Taylor's theorem at \(0\), where \(\varphi(u)=1-\tfrac{u^2}2+o(u^2)\), gives \(n\log\varphi(t/\sqrt n)\to-\tfrac{t^2}2\), so \(\varphi_{Z_n}(t)\to e^{-t^2/2}\), the characteristic function of the standard normal. Lévy's continuity theorem converts this pointwise limit into convergence in distribution: that is the central limit theorem, and it needs only a finite variance.

The next term of the expansion shows how fast. With a finite third moment, \(\log\varphi_{Z_n}(t)=-\tfrac{t^2}2-\tfrac{i\kappa_3t^3}{6\sqrt n}+O(1/n)\), where \(\kappa_3\) is the skewness, so the error is of order \(1/\sqrt n\). The Berry–Esseen theorem makes this a uniform bound on the distribution functions: \(\sup_z|P(Z_n\le z)-\Phi(z)|\le C\rho/\sqrt n\), where \(\rho=E|X|^3\) for the standardized summand and the best known constant is \(C\le0.4748\) (Shevtsova, 2011). The rate cannot be improved in general: for fair coin flips the distribution of \(Z_n\) jumps by about \(0.8/\sqrt n\) at its central atom, so no smooth law can be closer than half of that.

The experiment computes everything exactly. For Bernoulli summands the law of \(S_n\) is binomial, for exponential summands it is the gamma law with shape \(n\), and the distance to \(\Phi\) is taken as a true supremum, at the jumps of the binomial and by a refined search for the gamma.""",
 r"""特性関数 \(\varphi_X(t)=E\,e^{itX}\) は法則のフーリエ変換で、法則についての最も難しい操作である畳み込みを掛け算に変えます。独立な項の和では \(\varphi_{X_1+\dots+X_n}=\varphi_{X_1}\cdots\varphi_{X_n}\) です。項を平均 \(0\)、分散 \(1\) に標準化します。

試す：\(n\) が大きくなるにつれて、歪度の名残である \(\varphi_{Z_n}\) の虚部が消えていくのを見て、距離の曲線に沿ってドラッグし、それが対数目盛で傾き \(-\tfrac12\) のベリー–エシーンの直線の下にとどまるのを確かめてください。

すると標準化した和 \(Z_n=S_n/\sqrt n\) は \(\varphi_{Z_n}(t)=\varphi(t/\sqrt n)^n\) をもち、\(0\) でのテイラーの定理 \(\varphi(u)=1-\tfrac{u^2}2+o(u^2)\) から \(n\log\varphi(t/\sqrt n)\to-\tfrac{t^2}2\)、したがって \(\varphi_{Z_n}(t)\to e^{-t^2/2}\) が得られます。これは標準正規分布の特性関数です。レヴィの連続性定理がこの各点収束を分布収束に変えます。これが中心極限定理で、必要なのは分散が有限であることだけです。

展開の次の項が収束の速さを示します。3 次モーメントが有限なら \(\log\varphi_{Z_n}(t)=-\tfrac{t^2}2-\tfrac{i\kappa_3t^3}{6\sqrt n}+O(1/n)\) で、\(\kappa_3\) は歪度なので、誤差は \(1/\sqrt n\) の程度です。ベリー–エシーンの定理はこれを分布関数の一様な上界にします。標準化した項について \(\rho=E|X|^3\) として \(\sup_z|P(Z_n\le z)-\Phi(z)|\le C\rho/\sqrt n\) で、知られている最良の定数は \(C\le0.4748\)（シェフツォワ、2011 年）です。この速さは一般には改善できません。公平な硬貨投げでは \(Z_n\) の分布は中央の原子で約 \(0.8/\sqrt n\) だけ跳ぶので、どんな滑らかな法則もその半分より近くにはなれません。

実験ではすべてを正確に計算します。ベルヌーイ分布の項では \(S_n\) の法則は二項分布、指数分布の項では形状 \(n\) のガンマ分布で、\(\Phi\) との距離は本当の上限として、二項分布では跳びの点で、ガンマ分布では精密化した探索でとります。""",
 [('Central limit theorem','中心極限定理',r"\varphi_{Z_n}(t)=\varphi\!\left(\tfrac{t}{\sqrt n}\right)^{\!n}\longrightarrow e^{-t^2/2}"),
  ('Berry–Esseen bound','ベリー–エシーンの上界',r"\begin{aligned}&\sup_z\big|P(Z_n\le z)-\Phi(z)\big|\\&\quad\le\ \frac{C\,E|X|^3}{\sqrt n}\\&C\le0.4748\end{aligned}")],
 r"For a fair coin (\(X=\pm1\), so \(\rho=1\)) and \(n=1\) the distance is \(\Phi(1)-\tfrac12\approx0.34134\), against the bound \(0.4748\). At \(n=10\), \(\varphi_{Z_{10}}(1)=\cos(1/\sqrt{10})^{10}\approx0.60136\) against \(e^{-1/2}\approx0.60653\). For exponential summands \(\rho=12/e-2\approx2.4146\), and at \(n=10\) the exact distance is \(0.04211\), well under the bound \(0.3625\): the theorem holds for every law at once and is far from tight for smooth ones.",
 r"公平な硬貨（\(X=\pm1\) なので \(\rho=1\)）で \(n=1\) のとき、距離は \(\Phi(1)-\tfrac12\approx0.34134\) で、上界は \(0.4748\) です。\(n=10\) では \(\varphi_{Z_{10}}(1)=\cos(1/\sqrt{10})^{10}\approx0.60136\) で、\(e^{-1/2}\approx0.60653\) と比べられます。指数分布の項では \(\rho=12/e-2\approx2.4146\) で、\(n=10\) での正確な距離は \(0.04211\) と、上界 \(0.3625\) を大きく下回ります。この定理はすべての法則について同時に成り立つので、滑らかな法則に対してはかなり甘いのです。",
 r"Pointwise convergence of characteristic functions gives convergence in distribution only when the limit is continuous at \(t=0\) (Lévy). The central limit theorem says nothing about the tails beyond the \(1/\sqrt n\) uniform error: relative errors in \(P(Z_n>z)\) for large \(z\) are the subject of large deviations. Without a finite variance the limit need not be normal at all.",
 r"特性関数の各点収束が分布収束を導くのは、極限が \(t=0\) で連続なときだけです（レヴィ）。中心極限定理は、\(1/\sqrt n\) の一様な誤差を超えて裾について何も述べません。大きな \(z\) での \(P(Z_n>z)\) の相対誤差は大偏差の主題です。分散が有限でなければ、極限が正規分布になるとは限りません。",
 r'Why is the characteristic function of a sum of independent variables the product of theirs?',r'独立な変数の和の特性関数が、それぞれの特性関数の積になるのはなぜですか？',
 r"\(e^{it(X+Y)}=e^{itX}e^{itY}\), and the expectation of a product of independent random variables is the product of their expectations.",
 r"\(e^{it(X+Y)}=e^{itX}e^{itY}\) で、独立な確率変数の積の期待値はそれぞれの期待値の積だからです。",
 [c('dist','Summands','項の分布',0,1,1,0,[['Bernoulli','ベルヌーイ'],['Exponential','指数']]),p('p',r'Bernoulli \(p\)',r'ベルヌーイの \(p\)',0.05,0.95,0.05,0.5),p('n',r'Summands \(n\)',r'項数 \(n\)',1,200,1,10)]),
L('lt-strong','3. Borel–Cantelli and the strong law of large numbers','3. ボレル–カンテリの補題と大数の強法則',
 r"""The weak law says that for each fixed large \(k\) the running average \(\bar X_k=S_k/k\) is probably close to the mean. The strong law says more: almost every path \(k\mapsto\bar X_k\) eventually enters any band \(|\bar X_k-\mu|\le\varepsilon\) and never leaves it again.

Try: Drag the edge of the band to change \(\varepsilon\), change the seed to draw new paths, and switch to Cauchy steps to watch the law break.

The bridge between the two is the first Borel–Cantelli lemma: if events \(A_k\) have \(\sum_kP(A_k)<\infty\), then with probability one only finitely many of them occur, because \(P(\bigcup_{k\ge K}A_k)\le\sum_{k\ge K}P(A_k)\to0\). For bounded steps the tail probabilities are tiny. Hoeffding's inequality for steps in \([-1,1]\) gives \(P(|\bar X_k|\ge\varepsilon)\le2e^{-k\varepsilon^2/2}\), a geometric series, so Borel–Cantelli applies to \(A_k=\{|\bar X_k|\ge\varepsilon\}\) directly: almost surely each path leaves the band only finitely often, and since this holds for every \(\varepsilon=1/m\), \(\bar X_k\to0\) almost surely.

The same sum also says how long one must wait: after the time \(K\) where \(\sum_{j\ge K}2e^{-j\varepsilon^2/2}\) drops below \(\delta\), a path leaves the band again with probability at most \(\delta\). The experiment draws many independent paths with fair coin or uniform steps on a log time axis, the band \(\pm\varepsilon\), and the envelope \(\pm\sigma\sqrt{2\log\log k/k}\) of the law of the iterated logarithm, which is the exact size of the largest fluctuations: almost surely the path touches that envelope again and again, but anything wider eventually contains it for good.

Below, the fraction of paths that stay inside the band from time \(k\) on is compared with the Borel–Cantelli guarantee. With Cauchy steps the mean does not exist, \(\bar X_k\) is again standard Cauchy for every \(k\), and the paths never settle: the strong law needs \(E|X|<\infty\), and this is the counterexample.""",
 r"""弱法則は、固定した大きな \(k\) ごとに移動平均 \(\bar X_k=S_k/k\) がおそらく平均に近いことを述べます。強法則はそれ以上を述べます。ほとんどすべての経路 \(k\mapsto\bar X_k\) は、どんな帯 \(|\bar X_k-\mu|\le\varepsilon\) にもいずれ入り、二度と出ません。

試す：帯の縁をドラッグして \(\varepsilon\) を変え、シードを変えて新しい経路を描き、コーシー分布の歩みに切り替えて法則が崩れるのを見てください。

両者の橋渡しをするのが第一ボレル–カンテリの補題です。事象 \(A_k\) が \(\sum_kP(A_k)<\infty\) を満たせば、\(P(\bigcup_{k\ge K}A_k)\le\sum_{k\ge K}P(A_k)\to0\) なので、確率 1 でそのうち有限個しか起こりません。有界な歩みでは裾の確率は非常に小さくなります。\([-1,1]\) に値をとる歩みについてのヘフディングの不等式は \(P(|\bar X_k|\ge\varepsilon)\le2e^{-k\varepsilon^2/2}\) を与え、これは等比級数なので、ボレル–カンテリの補題は \(A_k=\{|\bar X_k|\ge\varepsilon\}\) に直接使えます。概確実に各経路が帯を出るのは有限回だけで、これがどの \(\varepsilon=1/m\) でも成り立つので、\(\bar X_k\to0\) は概収束です。

同じ和は、どれだけ待てばよいかも教えます。\(\sum_{j\ge K}2e^{-j\varepsilon^2/2}\) が \(\delta\) を下回る時刻 \(K\) 以降、経路が再び帯を出る確率は高々 \(\delta\) です。実験では、公平な硬貨か一様分布の歩みからなる独立な経路をたくさん対数の時間軸に描き、帯 \(\pm\varepsilon\) と重複対数の法則の包絡線 \(\pm\sigma\sqrt{2\log\log k/k}\) を示します。包絡線は最大のゆらぎのちょうどの大きさで、経路は概確実に何度もこれに触れますが、それより広いものはいずれ経路を永久に含みます。

下の図では、時刻 \(k\) 以降ずっと帯の中にとどまる経路の割合を、ボレル–カンテリの保証と比べます。コーシー分布の歩みでは平均が存在せず、どの \(k\) でも \(\bar X_k\) は再び標準コーシー分布に従い、経路は決して落ち着きません。強法則には \(E|X|<\infty\) が必要で、これがその反例です。""",
 [('Borel–Cantelli lemma','ボレル–カンテリの補題',r"\sum_kP(A_k)<\infty\ \Rightarrow\ P(A_k\ \text{i.o.})=0"),
  ("Hoeffding's bound",'ヘフディングの上界',r"P(|\bar X_k|\ge\varepsilon)\le2e^{-k\varepsilon^2/2}"),
  ('Strong law','大数の強法則',r"\bar X_k=\frac{S_k}{k}\xrightarrow{\text{a.s.}}\mu")],
 r"For coin flips and \(\varepsilon=0.1\): \(\sum_{j\ge1}2e^{-0.005j}\approx399\), finite, so Borel–Cantelli applies. The tail \(\sum_{j\ge K}2e^{-0.005j}\) drops below \(0.05\) at \(K=1798\), after which a path leaves the band with probability under \(5\%\). At a single time \(k=1000\), Chebyshev gives \(P(|\bar X_k|\ge0.1)\le0.1\), Hoeffding gives \(2e^{-5}\approx0.0135\), and the normal approximation gives about \(0.0016\).",
 r"硬貨投げで \(\varepsilon=0.1\) とします。\(\sum_{j\ge1}2e^{-0.005j}\approx399\) は有限なので、ボレル–カンテリの補題が使えます。裾 \(\sum_{j\ge K}2e^{-0.005j}\) は \(K=1798\) で \(0.05\) を下回り、それ以降に経路が帯を出る確率は \(5\%\) 未満です。1 つの時刻 \(k=1000\) では、チェビシェフの不等式は \(P(|\bar X_k|\ge0.1)\le0.1\)、ヘフディングの不等式は \(2e^{-5}\approx0.0135\) を与え、正規近似では約 \(0.0016\) です。",
 r"The simulation stops at \(k=4000\), so staying inside from \(k\) on means staying inside up to that horizon; Borel–Cantelli is the statement about all later times. The union bound over \(j\ge k\) is crude, since the events overlap heavily, which is why the guarantee curve lies well below the observed fractions. The strong law itself needs only \(E|X|<\infty\), not bounded steps; Hoeffding is used here because it makes the sums explicit.",
 r"シミュレーションは \(k=4000\) で終わるので、「\(k\) 以降ずっと中にとどまる」はその範囲内での意味です。ボレル–カンテリの補題はそれ以降のすべての時刻についての主張です。\(j\ge k\) についての和による上界は粗く、事象が大きく重なっているので、保証の曲線は観測された割合よりかなり下にあります。強法則そのものに必要なのは \(E|X|<\infty\) だけで、有界な歩みではありません。ここでヘフディングの不等式を使うのは、和を具体的に書けるからです。",
 r'What is the difference between the weak and the strong law of large numbers?',r'大数の弱法則と強法則の違いは何ですか？',
 r"The weak law: for each \(\varepsilon\), \(P(|\bar X_k-\mu|>\varepsilon)\to0\). The strong law: with probability one the whole path converges, \(\bar X_k\to\mu\), so each path eventually stays within \(\varepsilon\).",
 r"弱法則：各 \(\varepsilon\) について \(P(|\bar X_k-\mu|>\varepsilon)\to0\)。強法則：確率 1 で経路全体が収束し \(\bar X_k\to\mu\) となるので、各経路はいずれ \(\varepsilon\) 以内にとどまります。",
 [c('dist','Steps','歩み',0,2,1,0,[['Coin','硬貨'],['Uniform','一様'],['Cauchy','コーシー']]),p('eps',r'Band \(\varepsilon\)',r'帯 \(\varepsilon\)',0.02,0.4,0.01,0.1),p('M','Paths','経路の数',20,200,10,80),p('seed','Seed','シード',1,30,1,1)])])
