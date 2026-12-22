
# Addition by hand: Estimation and testing (exec'd by build.py). Lab 1 is 3D.
add_expansion('statistical-estimation','Estimation and testing: likelihood, Cramér–Rao and Neyman–Pearson','推定と検定：尤度、クラメール–ラオの不等式、ネイマン–ピアソンの補題',r"""Statistical inference turns data into statements about the distribution that produced them. In a parametric model the data \(x_1,\dots,x_n\) are independent draws from a density \(f(x;\theta)\) with an unknown parameter \(\theta\), and everything the data say about \(\theta\) is carried by the likelihood \(L(\theta)=\prod f(x_i;\theta)\), or its logarithm \(\ell(\theta)\). Fisher's proposal was to estimate \(\theta\) by the value \(\hat\theta\) that makes the observed data most probable, the maximum-likelihood estimate.

Its precision is read from the curvature of \(\ell\) at the peak: the observed information \(J(\hat\theta)=-\ell''(\hat\theta)\), whose expectation per observation is the Fisher information \(I(\theta)=\mathbb E[(\partial_\theta\log f)^2]\). For large \(n\), \(\hat\theta\) is approximately normal with mean \(\theta\) and variance \(1/(nI(\theta))\), which gives the Wald interval \(\hat\theta\pm1.96/\sqrt{J}\); the likelihood-ratio interval \(\{\theta:\ 2(\hat\ell-\ell(\theta))\le3.84\}\) uses the whole curve instead of its quadratic approximation, and by Wilks' theorem has the same coverage.

The information also bounds every unbiased estimator: the Cramér–Rao inequality \(\mathrm{Var}\,T\ge1/(nI(\theta))\) says no unbiased procedure can beat the curvature of the likelihood, and the maximum-likelihood estimator attains the bound asymptotically.

Testing asks a yes-or-no question. To decide between two simple hypotheses \(H_0\) and \(H_1\) with probability at most \(\alpha\) of rejecting \(H_0\) wrongly, the Neyman–Pearson lemma says the most powerful test rejects when the likelihood ratio \(L_1/L_0\) exceeds a threshold; sweeping the threshold traces the ROC curve of power against size, and no other test lies above it.

The experiments put a log-likelihood surface over the mean and standard deviation of a normal sample and let you drag the data, compare the variances of several estimators of a center with the Cramér–Rao bound for normal, Laplace and Cauchy data, and move the threshold of a likelihood-ratio test along its ROC curve.""",r"""統計的推測は、データを、それを生んだ分布についての主張に変えます。パラメトリックモデルでは、データ \(x_1,\dots,x_n\) は未知のパラメータ \(\theta\) をもつ密度 \(f(x;\theta)\) からの独立な標本で、データが \(\theta\) について語ることはすべて尤度 \(L(\theta)=\prod f(x_i;\theta)\)、またはその対数 \(\ell(\theta)\) に含まれます。フィッシャーは、観測したデータを最も起こりやすくする値 \(\hat\theta\)、つまり最尤推定量で \(\theta\) を推定することを提案しました。

その精度は山頂での \(\ell\) の曲がり具合から読み取れます。観測情報量 \(J(\hat\theta)=-\ell''(\hat\theta)\) で、その 1 観測あたりの期待値がフィッシャー情報量 \(I(\theta)=\mathbb E[(\partial_\theta\log f)^2]\) です。\(n\) が大きいと \(\hat\theta\) は近似的に平均 \(\theta\)、分散 \(1/(nI(\theta))\) の正規分布に従い、ここからワルド区間 \(\hat\theta\pm1.96/\sqrt{J}\) が得られます。尤度比区間 \(\{\theta:\ 2(\hat\ell-\ell(\theta))\le3.84\}\) は 2 次近似の代わりに曲線全体を使い、ウィルクスの定理により同じ被覆確率をもちます。

情報量はすべての不偏推定量にも限界を与えます。クラメール・ラオの不等式 \(\mathrm{Var}\,T\ge1/(nI(\theta))\) は、どんな不偏な手続きも尤度の曲がり具合を超えられないことを述べ、最尤推定量は漸近的にこの下界を達成します。

検定は、はいかいいえの問いを立てます。2 つの単純仮説 \(H_0\) と \(H_1\) のどちらかを、\(H_0\) を誤って棄却する確率を \(\alpha\) 以下にして決めるとき、ネイマン・ピアソンの補題は、尤度比 \(L_1/L_0\) がしきい値を超えたら棄却する検定が最強力だと述べます。しきい値を動かすと検出力と有意水準の ROC 曲線が描かれ、ほかのどんな検定もその上には来ません。

ここでの実験では、正規標本の平均と標準偏差の上に対数尤度曲面を描いてデータをドラッグし、正規・ラプラス・コーシーのデータで中心のいくつかの推定量の分散をクラメール・ラオの下界と比べ、尤度比検定のしきい値を ROC 曲線に沿って動かします。""",'applications','Random variables, expectation and variance; the normal distribution and the central limit theorem; derivatives and Taylor expansion; confidence intervals and hypothesis tests at an introductory level','確率変数・期待値・分散、正規分布と中心極限定理、微分とテイラー展開、入門的な信頼区間と仮説検定','P. Rigollet · Statistics for Applications (MIT OpenCourseWare 18.650)','https://ocw.mit.edu/courses/18-650-statistics-for-applications-fall-2016/',[
L('se-likelihood','1. Likelihood surfaces: the estimate, the information and two kinds of interval','1. 尤度曲面：推定値、情報量、2 種類の区間',
 r"""Take \(n\) observations and the model \(X_i\sim N(\mu,\sigma^2)\). Up to a constant the log-likelihood is \(\ell(\mu,\sigma)=-n\log\sigma-\sum(x_i-\mu)^2/2\sigma^2\), a surface over the half-plane of parameters, drawn here relative to its maximum.

Try: Drag the gold point on the surface to test a hypothesis \((\mu_0,\sigma_0)\), and drag the data to see the surface, the estimate and the intervals respond.

Setting the gradient to zero gives the maximum-likelihood estimates \(\hat\mu=\bar x\) and \(\hat\sigma^2=\tfrac1n\sum(x_i-\bar x)^2\), the peak of the surface, which moves as you drag the data. How sharply the surface falls away from the peak is the information: the Hessian of \(-\ell\) at the peak is diagonal, with entries \(n/\hat\sigma^2\) for \(\mu\) and \(2n/\hat\sigma^2\) for \(\sigma\). A narrow ridge means the data pin the parameter down; a flat one means they do not.

Two kinds of 95% interval come from this picture. The Wald interval replaces \(\ell\) by its quadratic approximation at the peak and reads off \(\hat\theta\pm1.96\,J^{-1/2}\), symmetric by construction. The likelihood-ratio interval keeps the values of \(\theta\) at which the profile log-likelihood, maximized over the other parameter, is within \(1.92=3.84/2\) of its peak.

For \(\mu\) the profile is \(-\tfrac n2\log\big(1+(\bar x-\mu)^2/\hat\sigma^2\big)\), very nearly a parabola, and the two intervals almost agree. For \(\sigma\) the profile \(-n\big(\log(\sigma/\hat\sigma)+\hat\sigma^2/2\sigma^2-\tfrac12\big)\) is skewed, steep on the small side and long on the large side, and the likelihood-ratio interval follows it while the Wald interval does not; the gap is largest for small \(n\).

Jointly, Wilks' theorem says \(2(\hat\ell-\ell(\theta_0))\) is approximately \(\chi^2_2\) at the true \(\theta_0\), so the violet loop where it equals \(5.99\) is a 95% confidence region for \((\mu,\sigma)\) together.""",
 r"""\(n\) 個の観測値とモデル \(X_i\sim N(\mu,\sigma^2)\) を考えます。定数を除くと対数尤度は \(\ell(\mu,\sigma)=-n\log\sigma-\sum(x_i-\mu)^2/2\sigma^2\) で、パラメータの半平面の上の曲面です。ここでは最大値を基準に描いています。

試す：曲面上の金色の点をドラッグして仮説 \((\mu_0,\sigma_0)\) を検定し、データをドラッグして曲面、推定値、区間がどう変わるかを見てください。

勾配を 0 とおくと最尤推定値 \(\hat\mu=\bar x\)、\(\hat\sigma^2=\tfrac1n\sum(x_i-\bar x)^2\) が得られ、これが曲面の山頂で、データをドラッグすると動きます。山頂から曲面がどれだけ急に下がるかが情報量です。山頂での \(-\ell\) のヘッセ行列は対角で、成分は \(\mu\) について \(n/\hat\sigma^2\)、\(\sigma\) について \(2n/\hat\sigma^2\) です。尾根が細ければデータはパラメータをよく絞り込み、平らなら絞り込めません。

この図から 2 種類の 95% 区間が得られます。ワルド区間は \(\ell\) を山頂での 2 次近似で置きかえて \(\hat\theta\pm1.96\,J^{-1/2}\) を読み取り、作り方から対称です。尤度比区間は、ほかのパラメータについて最大化したプロファイル対数尤度が山頂から \(1.92=3.84/2\) 以内にある \(\theta\) を集めます。

\(\mu\) のプロファイルは \(-\tfrac n2\log\big(1+(\bar x-\mu)^2/\hat\sigma^2\big)\) でほとんど放物線なので、2 つの区間はほぼ一致します。\(\sigma\) のプロファイル \(-n\big(\log(\sigma/\hat\sigma)+\hat\sigma^2/2\sigma^2-\tfrac12\big)\) はゆがんでいて、小さい側で急、大きい側で長く伸びます。尤度比区間はそれに従いますが、ワルド区間は従いません。差は \(n\) が小さいほど大きくなります。

2 つを同時に考えると、ウィルクスの定理により真の \(\theta_0\) で \(2(\hat\ell-\ell(\theta_0))\) は近似的に \(\chi^2_2\) に従うので、これが \(5.99\) に等しい紫のループは \((\mu,\sigma)\) をまとめた 95% 信頼領域です。""",
 [('Best estimates','最尤推定値',r"\begin{aligned}\hat\mu&=\bar x\\\hat\sigma^2&=\frac1n\sum(x_i-\bar x)^2\end{aligned}"),
  ('Observed information','観測情報量',r"J=\mathrm{diag}\Big(\frac{n}{\hat\sigma^2},\frac{2n}{\hat\sigma^2}\Big)"),
  ('Wald interval','ワルド区間',r"\hat\theta\pm\frac{1.96}{\sqrt{J}}"),
  ('Likelihood-ratio interval','尤度比区間',r"2(\hat\ell-\ell_p(\theta))\le3.84")],
 r"With \(n=10\) and \(\hat\sigma=1\), the Wald interval for \(\sigma\) is \(1\pm1.96/\sqrt{20}=[0.56,1.44]\), while the likelihood-ratio interval is about \([0.68,1.67]\): shifted to the right, because a large \(\sigma\) is harder to rule out than a small one. For \(\mu\) the two intervals are \(\bar x\pm0.620\) and \(\bar x\pm0.684\).",
 r"\(n=10\)、\(\hat\sigma=1\) のとき、\(\sigma\) のワルド区間は \(1\pm1.96/\sqrt{20}=[0.56,1.44]\) ですが、尤度比区間はおよそ \([0.68,1.67]\) で右にずれています。大きい \(\sigma\) は小さい \(\sigma\) より否定しにくいからです。\(\mu\) では 2 つの区間は \(\bar x\pm0.620\) と \(\bar x\pm0.684\) です。",
 r"These intervals use \(\hat\sigma\) with divisor \(n\) and normal (or \(\chi^2\)) approximations; for small samples the exact \(t\) interval for \(\mu\) is wider than both. The surface is cut off 8 units below the peak, and its height is the log-likelihood relative to the maximum, not a probability.",
 r"これらの区間は除数 \(n\) の \(\hat\sigma\) と正規（または \(\chi^2\)）近似を使っています。小さな標本では、\(\mu\) の厳密な \(t\) 区間はどちらよりも広くなります。曲面は山頂から 8 下で切っていて、高さは最大値を基準にした対数尤度であり、確率ではありません。",
 'Why is the likelihood-ratio interval for σ not symmetric about the estimate?','σ の尤度比区間が推定値について対称でないのはなぜですか？',
 r"The profile log-likelihood in \(\sigma\) is not a parabola: it falls steeply as \(\sigma\to0\), where the data would be very unlikely, and slowly for large \(\sigma\). The interval follows the curve, so it extends further to the right; the Wald interval ignores this skew.",
 r"\(\sigma\) のプロファイル対数尤度は放物線ではありません。データがとても起こりにくくなる \(\sigma\to0\) の側では急に下がり、大きい \(\sigma\) の側ではゆっくり下がります。区間は曲線に従うので右側に長く伸びます。ワルド区間はこのゆがみを無視します。",
 [p('n',r'Observations \(n\)',r'観測値の数 \(n\)',3,30,1,10),p('seed','Sample','標本',1,40,1,9),p('mu0',r'Hypothesis \(\mu_0\)',r'仮説 \(\mu_0\)',-3,3,0.05,0.5),p('s0',r'Hypothesis \(\sigma_0\)',r'仮説 \(\sigma_0\)',0.3,3,0.05,1.4)]),
L('se-cramer-rao','2. The Cramér–Rao bound: how good can an unbiased estimator be?','2. クラメール–ラオの下界：不偏推定量はどこまで良くなれるか',
 r"""To estimate the center \(\theta\) of a symmetric distribution from \(n\) observations there are many unbiased candidates: the sample mean, the median, the interquartile mean (the average of the middle half). Which is best depends on the shape of the distribution, and the Cramér–Rao inequality says how good any of them can possibly be: \(\mathrm{Var}\,T\ge1/(nI)\), where \(I=\mathbb E[(\partial_\theta\log f(X-\theta))^2]\) is the Fisher information for location.

Try: Play draws the samples and builds the histograms of the three estimators against the normal law with the Cramér–Rao variance.

The proof is one application of the Cauchy–Schwarz inequality: the score \(\partial_\theta\ell\) has mean 0 and variance \(nI\), and an unbiased \(T\) has covariance exactly 1 with it, so \(1\le\mathrm{Var}\,T\cdot nI\). Equality needs \(T\) to be an affine function of the score, which happens only in exponential families.

The experiment plots \(n\,\mathrm{Var}\) for each estimator against \(n\), so the bound becomes the horizontal line \(1/I\). For normal data \(I=1\) and the mean sits exactly on the line: it is efficient at every \(n\). The median needs \(\pi/2\approx1.57\) times as many observations to do as well, and the interquartile mean about 1.2 times.

For the Laplace law \(f=\tfrac12e^{-|x-\theta|}\), \(I=1\) again, but now the mean has \(n\,\mathrm{Var}=2\), twice the bound, and the median, which is the maximum-likelihood estimator here, approaches the bound. For the Cauchy law \(I=\tfrac12\), so the bound is 2; the sample mean of Cauchy variables is again standard Cauchy for every \(n\), so averaging gains nothing and its variance is infinite, while the median has \(n\,\mathrm{Var}\to\pi^2/4\approx2.47\).

The lesson is that efficiency is relative to a model: the mean is optimal for normal data and useless for Cauchy data, and the information \(I\) measures how much each observation can tell you.""",
 r"""対称な分布の中心 \(\theta\) を \(n\) 個の観測値から推定する不偏な候補はたくさんあります。標本平均、中央値、四分位平均（中央の半分の平均）などです。どれが最良かは分布の形によって決まり、クラメール・ラオの不等式は、どれもどこまで良くなれるかを示します。\(\mathrm{Var}\,T\ge1/(nI)\) で、\(I=\mathbb E[(\partial_\theta\log f(X-\theta))^2]\) は位置についてのフィッシャー情報量です。

試す：再生すると標本を引き、3 つの推定量のヒストグラムを、クラメール・ラオの分散をもつ正規分布と比べながら作っていきます。

証明はコーシー・シュワルツの不等式を 1 回使うだけです。スコア \(\partial_\theta\ell\) は平均 0、分散 \(nI\) で、不偏な \(T\) とスコアの共分散はちょうど 1 なので、\(1\le\mathrm{Var}\,T\cdot nI\) となります。等号には \(T\) がスコアの 1 次関数であることが必要で、それが起きるのは指数型分布族だけです。

実験では各推定量の \(n\,\mathrm{Var}\) を \(n\) に対して描くので、下界は水平線 \(1/I\) になります。正規データでは \(I=1\) で、平均はちょうど線の上にあり、どの \(n\) でも有効です。中央値が同じ精度を出すには \(\pi/2\approx1.57\) 倍、四分位平均は約 1.2 倍の観測値が必要です。

ラプラス分布 \(f=\tfrac12e^{-|x-\theta|}\) でも \(I=1\) ですが、こんどは平均の \(n\,\mathrm{Var}\) が 2 で下界の 2 倍になり、ここでの最尤推定量である中央値が下界に近づきます。コーシー分布では \(I=\tfrac12\) なので下界は 2 です。コーシー分布に従う変数の標本平均はどの \(n\) でも再び標準コーシー分布に従うので、平均しても何も得られず分散は無限大ですが、中央値は \(n\,\mathrm{Var}\to\pi^2/4\approx2.47\) です。

教訓は、有効性はモデルに相対的だということです。平均は正規データには最適で、コーシーデータには役に立ちません。情報量 \(I\) は、1 つの観測値がどれだけのことを教えてくれるかを測ります。""",
 [('Bound on the variance','分散の下界',r"\mathrm{Var}_\theta T\ge\frac{1}{nI(\theta)}"),
  ('Fisher information','フィッシャー情報量',r"\begin{aligned}I&=\mathbb E\big[(\partial_\theta\log f(X;\theta))^2\big]:\\I_{\text{normal}}&=\frac1{\sigma^2}\\\ I_{\text{Laplace}}&=\frac1{b^2}\\\ I_{\text{Cauchy}}&=\frac1{2\gamma^2}\end{aligned}")],
 r"With 20 normal observations the bound on the variance is \(1/20=0.05\), which the mean attains; the median's variance is about \(0.075\). With 20 Laplace observations the mean has variance \(2/20=0.1\) and the median about \(0.06\), close to the bound \(0.05\).",
 r"正規分布の観測値 20 個では分散の下界は \(1/20=0.05\) で、平均がこれを達成します。中央値の分散は約 \(0.075\) です。ラプラス分布の観測値 20 個では、平均の分散は \(2/20=0.1\)、中央値は約 \(0.06\) で、下界 \(0.05\) に近くなります。",
 r"The bound applies to unbiased estimators under regularity conditions (the support must not depend on \(\theta\)); biased estimators can have smaller variance, and for the uniform distribution on \([0,\theta]\) the variance falls like \(1/n^2\), faster than the bound suggests. The plotted variances are simulated, so they wobble around their true values.",
 r"この下界は、正則条件（台が \(\theta\) によらないことなど）のもとでの不偏推定量に当てはまります。偏りのある推定量は分散がもっと小さいこともあり、\([0,\theta]\) 上の一様分布では分散は \(1/n^2\) のように、下界が示すより速く減ります。描いた分散はシミュレーションなので、真の値のまわりで揺れています。",
 'Why does averaging Cauchy observations not improve the estimate of their center?','コーシー分布の観測値を平均しても中心の推定が良くならないのはなぜですか？',
 r"The characteristic function of a standard Cauchy variable is \(e^{-|t|}\), so the mean of \(n\) of them has characteristic function \((e^{-|t|/n})^n=e^{-|t|}\): the same distribution as one observation. The law of large numbers needs a finite mean, which the Cauchy law lacks.",
 r"標準コーシー分布の特性関数は \(e^{-|t|}\) なので、\(n\) 個の平均の特性関数は \((e^{-|t|/n})^n=e^{-|t|}\) で、観測値 1 個と同じ分布です。大数の法則には有限の平均が必要ですが、コーシー分布にはそれがありません。",
 [c('fam','Distribution','分布',0,2,1,0,[['Normal','正規'],['Laplace','ラプラス'],['Cauchy','コーシー']]),p('n',r'Sample size \(n\)',r'標本の大きさ \(n\)',5,200,1,20),p('seed','Sample','標本',1,40,1,1)]),
L('se-neyman-pearson','3. Neyman–Pearson: size, power and the ROC curve','3. ネイマン–ピアソン：有意水準、検出力、ROC 曲線',
 r"""A test of \(H_0\) against \(H_1\) is a rule for rejecting \(H_0\), and it can go wrong in two ways: rejecting a true \(H_0\), with probability \(\alpha\), the size, or accepting a false one, with probability \(\beta\); \(1-\beta\) is the power. Lowering one error raises the other.

Try: Drag the threshold on the densities and watch the point move along the curve.

The Neyman–Pearson lemma settles the trade-off for two simple hypotheses with densities \(f_0\) and \(f_1\): among all tests of size at most \(\alpha\), the most powerful rejects when the likelihood ratio \(\Lambda(x)=f_1(x)/f_0(x)\) exceeds the threshold \(k\) that gives size \(\alpha\). The proof is a one-line comparison: for any other region \(R'\) of size \(\le\alpha\), \(\int(\mathbf 1_R-\mathbf 1_{R'})(f_1-kf_0)\ge0\), because the integrand is never negative.

In the first case, \(n\) normal observations with mean 0 under \(H_0\) and \(\mu_1>0\) under \(H_1\), the ratio is \(\exp(\sqrt n\mu_1z-n\mu_1^2/2)\) in terms of \(Z=\sqrt n\bar X\), increasing in \(z\), so the best test rejects when \(Z>c\), with size \(1-\Phi(c)\) and power \(1-\Phi(c-\sqrt n\mu_1)\). The same test is best against every \(\mu_1>0\), so it is uniformly most powerful.

In the second case the alternative changes the spread, \(N(0,\sigma_1^2)\) with \(\sigma_1>1\); the ratio depends on \(x^2\), so the best region is both tails, \(|x|>c\). Sweeping \(c\) traces the receiver operating characteristic, power against size, and the lemma says the likelihood-ratio test's curve lies above that of every other test; the dashed curve shows a reasonable-looking competitor (a two-sided test in the first case, a one-sided test in the second) falling short.

The area under the ROC curve is the probability that a draw from \(H_1\) scores higher than an independent draw from \(H_0\): \(\Phi(\sqrt n\mu_1/\sqrt2)\) in the first case and \(\tfrac2\pi\arctan\sigma_1\) in the second.""",
 r"""\(H_0\) と \(H_1\) の検定とは、\(H_0\) を棄却する規則のことで、2 通りに誤りえます。正しい \(H_0\) を棄却する確率 \(\alpha\)（有意水準）と、誤った \(H_0\) を受け入れる確率 \(\beta\) です。\(1-\beta\) が検出力です。一方の誤りを減らすと他方が増えます。

試す：密度の上のしきい値をドラッグして、点が曲線に沿って動く様子を見てください。

密度 \(f_0\) と \(f_1\) をもつ 2 つの単純仮説について、ネイマン・ピアソンの補題がこの兼ね合いに決着をつけます。有意水準 \(\alpha\) 以下のすべての検定のうちで最強力なのは、尤度比 \(\Lambda(x)=f_1(x)/f_0(x)\) が有意水準 \(\alpha\) を与えるしきい値 \(k\) を超えたら棄却する検定です。証明は 1 行の比較です。有意水準 \(\alpha\) 以下のほかの棄却域 \(R'\) に対して、被積分関数が負にならないので \(\int(\mathbf 1_R-\mathbf 1_{R'})(f_1-kf_0)\ge0\) となります。

1 つ目の場合、\(H_0\) で平均 0、\(H_1\) で平均 \(\mu_1>0\) の \(n\) 個の正規観測値では、\(Z=\sqrt n\bar X\) を使って比は \(\exp(\sqrt n\mu_1z-n\mu_1^2/2)\) と書け、\(z\) について増加するので、最良の検定は \(Z>c\) で棄却し、有意水準は \(1-\Phi(c)\)、検出力は \(1-\Phi(c-\sqrt n\mu_1)\) です。同じ検定がすべての \(\mu_1>0\) に対して最良なので、一様最強力検定です。

2 つ目の場合、対立仮説は広がりを変え、\(\sigma_1>1\) の \(N(0,\sigma_1^2)\) です。比は \(x^2\) によるので、最良の棄却域は両側の裾 \(|x|>c\) です。\(c\) を動かすと、検出力と有意水準の受信者動作特性（ROC）曲線が描かれ、補題は、尤度比検定の曲線がほかのどの検定の曲線よりも上にあると述べます。破線は、もっともらしく見える競合する検定（1 つ目の場合は両側検定、2 つ目の場合は片側検定）が及ばない様子を示します。

ROC 曲線の下の面積は、\(H_1\) からの値が独立な \(H_0\) からの値より大きくなる確率で、1 つ目の場合は \(\Phi(\sqrt n\mu_1/\sqrt2)\)、2 つ目の場合は \(\tfrac2\pi\arctan\sigma_1\) です。""",
 [('Most powerful test','最強力検定',r"\text{reject }H_0\iff\Lambda(x)=\frac{f_1(x)}{f_0(x)}>k"),
  ('Size and power','有意水準と検出力',r"\begin{aligned}\alpha&=P_0(\Lambda>k)\\1-\beta&=P_1(\Lambda>k)\end{aligned}"),
  ('Power for a shifted mean','平均がずれるときの検出力',r"1-\beta=1-\Phi(c-\sqrt n\mu_1)")],
 r"With \(n=9\) and \(\mu_1=0.5\), \(\sqrt n\mu_1=1.5\). At size \(\alpha=0.05\), \(c=1.645\) and the power is \(1-\Phi(0.145)\approx0.442\); the two-sided test at the same size has power about \(0.323\). Doubling \(n\) to 36 makes \(\sqrt n\mu_1=3\) and the power \(\approx0.912\).",
 r"\(n=9\)、\(\mu_1=0.5\) では \(\sqrt n\mu_1=1.5\) です。有意水準 \(\alpha=0.05\) では \(c=1.645\) で、検出力は \(1-\Phi(0.145)\approx0.442\) です。同じ有意水準の両側検定の検出力は約 \(0.323\) です。\(n\) を 36 にすると \(\sqrt n\mu_1=3\) で、検出力は \(\approx0.912\) になります。",
 r"The lemma is about two simple hypotheses; for composite alternatives a uniformly most powerful test exists only in special cases, such as one-sided tests in families with monotone likelihood ratio. A small p-value is not the probability that \(H_0\) is true.",
 r"この補題は 2 つの単純仮説についてのものです。複合対立仮説では、単調尤度比をもつ族での片側検定のような特別な場合にしか一様最強力検定は存在しません。小さな p 値は \(H_0\) が正しい確率ではありません。",
 'Why does the most powerful test for a shift in the mean reject in one tail, but the test for a change in spread in both?','平均のずれに対する最強力検定は片側で棄却するのに、広がりの変化に対する検定が両側で棄却するのはなぜですか？',
 r"The best region is where the likelihood ratio is large. For a shift the ratio \(e^{\sqrt n\mu_1z-n\mu_1^2/2}\) grows with \(z\), so it is one tail; for a larger spread the ratio grows with \(x^2\), large in both tails.",
 r"最良の棄却域は尤度比が大きいところです。ずれでは比 \(e^{\sqrt n\mu_1z-n\mu_1^2/2}\) が \(z\) とともに増えるので片側の裾、広がりが大きくなる場合は比が \(x^2\) とともに増えるので両側の裾で大きくなります。",
 [c('kind','Alternative','対立仮説',0,1,1,0,[['Shifted mean','平均のずれ'],['Larger spread','大きい広がり']]),p('d',r'Alternative mean \(\mu_1\)',r'対立仮説の平均 \(\mu_1\)',0,3,0.05,0.5),p('s1',r'Alternative standard deviation \(\sigma_1\)',r'対立仮説の標準偏差 \(\sigma_1\)',1,4,0.05,2),p('n',r'Observations \(n\)',r'観測値の数 \(n\)',1,25,1,9),p('c',r'Threshold \(c\)',r'しきい値 \(c\)',-3,6,0.01,1.64)])])
