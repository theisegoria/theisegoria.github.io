

# Addition by hand: linear models (exec'd by build.py). Lab 1 is 3D.
add_expansion('linear-models','Linear models: regression, ANOVA and the F-test','線形モデル：回帰、分散分析、F検定',r"""A linear model says that each observation is a known linear combination of unknown parameters plus noise: \(\mathbf y=X\boldsymbol\beta+\boldsymbol\varepsilon\), with \(\mathbf y\in\mathbb R^n\) the data, \(X\) an \(n\times p\) design matrix whose columns are the explanatory variables, and errors \(\varepsilon_i\) of mean zero and common variance \(\sigma^2\), uncorrelated with each other. Fitting a line, a polynomial, a plane, or comparing the means of several groups are all the same problem, because the model is linear in \(\boldsymbol\beta\), not necessarily in the variables.

Least squares chooses \(\hat{\boldsymbol\beta}\) to minimize \(|\mathbf y-X\boldsymbol\beta|^2\), and the geometry is the whole story: the fitted values \(\hat{\mathbf y}=X\hat{\boldsymbol\beta}\) are the orthogonal projection of \(\mathbf y\) onto the column space of \(X\), the residual \(\mathbf e=\mathbf y-\hat{\mathbf y}\) is perpendicular to that space, and the normal equations \(X^{\mathsf T}X\hat{\boldsymbol\beta}=X^{\mathsf T}\mathbf y\) say exactly that. The projection is the hat matrix \(H=X(X^{\mathsf T}X)^{-1}X^{\mathsf T}\), symmetric and idempotent, with trace \(p\).

Pythagoras in \(\mathbb R^n\) splits the total variation about the mean into an explained and an unexplained part, \(\text{SST}=\text{SSR}+\text{SSE}\), and every \(F\)-test in regression and analysis of variance compares the two pieces, each divided by the dimension of the subspace it lives in. Under the model, the Gauss–Markov theorem makes least squares the best linear unbiased estimator, with covariance \(\sigma^2(X^{\mathsf T}X)^{-1}\); with Gaussian errors, Cochran's theorem makes the two sums of squares independent chi-squared variables, which is why \(t\) and \(F\) statistics have exact distributions.

The experiments project a data vector in three dimensions onto the plane of a regression line, repeat an experiment hundreds of times to watch the sampling distribution of a slope and its \(t\) statistic, and split the variation of grouped data into between-group and within-group pieces to build the \(F\)-test.""",r"""線形モデルは、各観測値が未知のパラメータの既知の線形結合に雑音を加えたものだと考えます。\(\mathbf y=X\boldsymbol\beta+\boldsymbol\varepsilon\) で、\(\mathbf y\in\mathbb R^n\) はデータ、\(X\) は説明変数を列にもつ \(n\times p\) の計画行列、誤差 \(\varepsilon_i\) は平均 0、共通の分散 \(\sigma^2\) で、互いに無相関です。直線、多項式、平面の当てはめも、いくつかの群の平均の比較も、すべて同じ問題です。モデルは変数についてではなく、\(\boldsymbol\beta\) について線形だからです。

最小二乗法は \(|\mathbf y-X\boldsymbol\beta|^2\) を最小にする \(\hat{\boldsymbol\beta}\) を選び、幾何がすべてを語ります。当てはめ値 \(\hat{\mathbf y}=X\hat{\boldsymbol\beta}\) は \(\mathbf y\) の \(X\) の列空間への直交射影で、残差 \(\mathbf e=\mathbf y-\hat{\mathbf y}\) はその空間に垂直であり、正規方程式 \(X^{\mathsf T}X\hat{\boldsymbol\beta}=X^{\mathsf T}\mathbf y\) はまさにそのことを述べています。射影はハット行列 \(H=X(X^{\mathsf T}X)^{-1}X^{\mathsf T}\) で、対称かつべき等で、トレースは \(p\) です。

\(\mathbb R^n\) でのピタゴラスの定理は、平均のまわりの全変動を説明された部分と説明されない部分に分け、\(\text{SST}=\text{SSR}+\text{SSE}\) となります。回帰と分散分析のどの \(F\) 検定も、それぞれを住んでいる部分空間の次元で割って、この 2 つを比べるものです。モデルのもとで、ガウス・マルコフの定理は最小二乗法を最良線形不偏推定量とし、その共分散は \(\sigma^2(X^{\mathsf T}X)^{-1}\) です。誤差が正規分布なら、コクランの定理により 2 つの平方和は独立なカイ二乗変数になり、そのため \(t\) 統計量と \(F\) 統計量は厳密な分布をもちます。

ここでの実験では、3 次元のデータベクトルを回帰直線の平面に射影し、実験を何百回も繰り返して傾きとその \(t\) 統計量の標本分布を見て、群に分かれたデータの変動を群間と群内に分けて \(F\) 検定を組み立てます。""",'applications','Vectors, inner products and orthogonal projection; matrix inverse and transpose; the normal distribution, variance and sampling distributions; confidence intervals and hypothesis tests','ベクトル・内積・直交射影、逆行列と転置、正規分布・分散・標本分布、信頼区間と仮説検定','Penn State Eberly College of Science · STAT 501: Regression Methods','https://online.stat.psu.edu/stat501/',[
L('lm-projection','1. Least squares in 3D: the data vector and its shadow','1. 3 次元の最小二乗法：データベクトルとその影',
 r"""With three observations the data are a single vector \(\mathbf y=(y_1,y_2,y_3)\) in ordinary space, and a straight-line model \(y_i=\beta_0+\beta_1x_i\) can only produce vectors of the form \(\beta_0\mathbf 1+\beta_1\mathbf x\), where \(\mathbf 1=(1,1,1)\) and \(\mathbf x=(x_1,x_2,x_3)\). Those vectors fill a plane through the origin, the column space of \(X=[\mathbf 1\ \mathbf x]\).

Try: Drag the tip of \(\mathbf y\) in the 3D view, or the points in the scatter plot.

Unless the three points happen to lie on a line, \(\mathbf y\) is off the plane, and least squares asks for the point of the plane closest to it. That point is the foot of the perpendicular, \(\hat{\mathbf y}=H\mathbf y\), and the residual \(\mathbf e=\mathbf y-\hat{\mathbf y}\) is orthogonal to both \(\mathbf 1\) and \(\mathbf x\): \(\sum e_i=0\) and \(\sum x_ie_i=0\), which are the normal equations. The coefficients of \(\hat{\mathbf y}\) in the basis \(\mathbf 1,\mathbf x\) are the intercept and slope of the fitted line in the scatter plot beside it, so the same fit is seen twice: as a line through three points and as a shadow in three dimensions.

Inside the plane sits the line through \(\bar y\mathbf 1\), the model with no slope. Projecting onto it gives the mean, and three vectors make a right triangle: \(\mathbf y-\bar y\mathbf 1\), its part \(\hat{\mathbf y}-\bar y\mathbf 1\) in the plane, and the residual. Pythagoras gives \(\text{SST}=\text{SSR}+\text{SSE}\) and \(R^2=\text{SSR}/\text{SST}=\cos^2\theta\), where \(\theta\) is the angle between \(\mathbf y-\bar y\mathbf 1\) and the plane.

The diagonal entries \(h_{ii}\) of the hat matrix are the leverages: how strongly each observation pulls its own fitted value. They sum to \(p=2\), and an \(x_i\) far from the others has \(h_{ii}\) near 1.""",
 r"""観測が 3 つなら、データは普通の空間の 1 つのベクトル \(\mathbf y=(y_1,y_2,y_3)\) です。直線のモデル \(y_i=\beta_0+\beta_1x_i\) が作れるのは \(\beta_0\mathbf 1+\beta_1\mathbf x\) の形のベクトルだけで、\(\mathbf 1=(1,1,1)\)、\(\mathbf x=(x_1,x_2,x_3)\) です。これらのベクトルは原点を通る平面、つまり \(X=[\mathbf 1\ \mathbf x]\) の列空間を埋めます。

試す：3D 図で \(\mathbf y\) の先端を、または散布図の点をドラッグしてください。

3 点がたまたま一直線上にない限り \(\mathbf y\) は平面の外にあり、最小二乗法はそれに最も近い平面上の点を求めます。その点は垂線の足 \(\hat{\mathbf y}=H\mathbf y\) で、残差 \(\mathbf e=\mathbf y-\hat{\mathbf y}\) は \(\mathbf 1\) と \(\mathbf x\) の両方に直交します。\(\sum e_i=0\)、\(\sum x_ie_i=0\) で、これが正規方程式です。基底 \(\mathbf 1,\mathbf x\) での \(\hat{\mathbf y}\) の係数が、横の散布図の当てはめ直線の切片と傾きなので、同じ当てはめを 2 通りに見ることになります。3 点を通る直線として、そして 3 次元の影としてです。

平面の中には、傾きのないモデルである \(\bar y\mathbf 1\) を通る直線があります。そこへの射影が平均を与え、3 つのベクトルが直角三角形を作ります。\(\mathbf y-\bar y\mathbf 1\)、その平面内の部分 \(\hat{\mathbf y}-\bar y\mathbf 1\)、そして残差です。ピタゴラスの定理から \(\text{SST}=\text{SSR}+\text{SSE}\)、そして \(\theta\) を \(\mathbf y-\bar y\mathbf 1\) と平面のなす角として \(R^2=\text{SSR}/\text{SST}=\cos^2\theta\) です。

ハット行列の対角成分 \(h_{ii}\) はてこ比で、各観測値が自分の当てはめ値をどれだけ強く引くかを表します。合計は \(p=2\) で、ほかから離れた \(x_i\) は 1 に近い \(h_{ii}\) をもちます。""",
 [('Best coefficients','最良の係数',r"\hat{\boldsymbol\beta}=(X^{\mathsf T}X)^{-1}X^{\mathsf T}\mathbf y"),
  ('Projection','射影',r"\begin{aligned}\hat{\mathbf y}&=H\mathbf y\\H&=X(X^{\mathsf T}X)^{-1}X^{\mathsf T}\end{aligned}"),
  ('Normal equations','正規方程式',r"X^{\mathsf T}\mathbf e=\mathbf 0"),
  ('Pythagoras','ピタゴラスの定理',r"\begin{aligned}&|\mathbf y-\bar y\mathbf 1|^2\\&\quad=|\hat{\mathbf y}-\bar y\mathbf 1|^2+|\mathbf e|^2\end{aligned}")],
 r"With \(\mathbf x=(1,2,3)\) and \(\mathbf y=(1,3,2)\): \(\hat\beta_0=1\), \(\hat\beta_1=0.5\), \(\hat{\mathbf y}=(1.5,2,2.5)\), \(\mathbf e=(-0.5,1,-0.5)\). Then \(\text{SST}=2\), \(\text{SSR}=0.5\), \(\text{SSE}=1.5\), so \(R^2=0.25\). The leverages are \(\tfrac56,\tfrac13,\tfrac56\), summing to 2.",
 r"\(\mathbf x=(1,2,3)\)、\(\mathbf y=(1,3,2)\) とすると、\(\hat\beta_0=1\)、\(\hat\beta_1=0.5\)、\(\hat{\mathbf y}=(1.5,2,2.5)\)、\(\mathbf e=(-0.5,1,-0.5)\) です。すると \(\text{SST}=2\)、\(\text{SSR}=0.5\)、\(\text{SSE}=1.5\) なので \(R^2=0.25\) です。てこ比は \(\tfrac56,\tfrac13,\tfrac56\) で、合計は 2 です。",
 r"Three points leave a single residual degree of freedom, so this is a picture of the geometry, not a sensible sample size. The coordinate axes in the 3D view are the observations, not the variables: each axis is one data point. Least squares is the right projection when the errors are uncorrelated with equal variance; otherwise the inner product, and so the projection, must be changed (generalized least squares).",
 r"3 点では残差の自由度が 1 つしかないので、これは幾何の図解であって、妥当な標本の大きさではありません。3D 図の座標軸は変数ではなく観測です。各軸が 1 つのデータ点です。最小二乗法が正しい射影になるのは、誤差が無相関で分散が等しいときです。そうでなければ内積を、したがって射影を変える必要があります（一般化最小二乗法）。",
 r'Why must the residuals of a fit with an intercept sum to zero?',r'切片を含む当てはめの残差の和が 0 になるのはなぜですか？',
 r"The residual is orthogonal to every column of \(X\), and with an intercept one column is \(\mathbf 1\): \(\mathbf 1\cdot\mathbf e=\sum e_i=0\). Geometrically, if the residuals had a nonzero mean, shifting the line by that mean would move \(\hat{\mathbf y}\) closer to \(\mathbf y\).",
 r"残差は \(X\) のすべての列に直交し、切片があれば列の 1 つは \(\mathbf 1\) なので、\(\mathbf 1\cdot\mathbf e=\sum e_i=0\) です。幾何的には、残差の平均が 0 でなければ、直線をその平均だけずらすと \(\hat{\mathbf y}\) が \(\mathbf y\) に近づいてしまいます。",
 [c('design','Design points x','計画点 x',0,2,1,0,[['x = (1, 2, 3)','x = (1, 2, 3)'],['x = (0, 1, 4)','x = (0, 1, 4)'],['x = (1, 1.5, 6)','x = (1, 1.5, 6)']]),p('y1',r'\(y_1\)',r'\(y_1\)',-3,4,0.1,1),p('y2',r'\(y_2\)',r'\(y_2\)',-3,4,0.1,3),p('y3',r'\(y_3\)',r'\(y_3\)',-3,4,0.1,2)]),
L('lm-gauss-markov','2. Gauss–Markov and the t-test: a slope over a thousand experiments','2. ガウス・マルコフと t 検定：千回の実験での傾き',
 r"""A fitted slope is a random variable. Fix the design points \(x_1,\dots,x_n\), draw new errors, refit, and \(\hat\beta_1\) comes out different each time; its distribution over all the experiments that could have been run is what a standard error describes.

Try: The left panel shows the current experiment with both fitted lines; the right panels collect a thousand experiments. Play runs them one by one.

Least squares writes the slope as a fixed linear combination of the data, \(\hat\beta_1=\sum_i w_iy_i\) with \(w_i=(x_i-\bar x)/S_{xx}\) and \(S_{xx}=\sum(x_i-\bar x)^2\), so \(\mathbb E\hat\beta_1=\beta_1\) and \(\operatorname{Var}\hat\beta_1=\sigma^2/S_{xx}\). Many other linear combinations are also unbiased, for instance the slope through the two end points, \((y_n-y_1)/(x_n-x_1)\), with variance \(2\sigma^2/(x_n-x_1)^2\).

The Gauss–Markov theorem says none beats least squares: among all linear unbiased estimators of any \(\mathbf c^{\mathsf T}\boldsymbol\beta\), \(\mathbf c^{\mathsf T}\hat{\boldsymbol\beta}\) has the smallest variance, and it needs only uncorrelated errors with equal variance, not normality. The proof is again geometry: any other unbiased weights differ from \(\mathbf w\) by a vector orthogonal to the column space, which can only add variance.

To test or build an interval one must estimate \(\sigma\) as well, by \(s^2=\text{SSE}/(n-2)\), and the standardized slope \(t=(\hat\beta_1-\beta_1)/(s/\sqrt{S_{xx}})\) is no longer normal. With Gaussian errors it follows Student's \(t\) distribution with \(n-2\) degrees of freedom, whose heavier tails pay for the uncertainty in \(s\); the interval \(\hat\beta_1\pm t_{0.975,\,n-2}\,s/\sqrt{S_{xx}}\) then covers the true slope in 95% of experiments.""",
 r"""当てはめた傾きは確率変数です。計画点 \(x_1,\dots,x_n\) を固定して新しい誤差を引き、当てはめ直すと、\(\hat\beta_1\) は毎回違う値になります。実行されえたすべての実験にわたるその分布こそ、標準誤差が表すものです。

試す：左の図はいまの実験と 2 本の当てはめ直線を示し、右の図は千回の実験を集めたものです。再生すると 1 回ずつ実験が進みます。

最小二乗法は傾きをデータの固定した線形結合 \(\hat\beta_1=\sum_i w_iy_i\) として書き、\(w_i=(x_i-\bar x)/S_{xx}\)、\(S_{xx}=\sum(x_i-\bar x)^2\) なので、\(\mathbb E\hat\beta_1=\beta_1\)、\(\operatorname{Var}\hat\beta_1=\sigma^2/S_{xx}\) です。ほかにも不偏な線形結合はたくさんあり、たとえば両端の 2 点を通る傾き \((y_n-y_1)/(x_n-x_1)\) の分散は \(2\sigma^2/(x_n-x_1)^2\) です。

ガウス・マルコフの定理は、どれも最小二乗法に勝てないことを述べます。任意の \(\mathbf c^{\mathsf T}\boldsymbol\beta\) の線形不偏推定量の中で \(\mathbf c^{\mathsf T}\hat{\boldsymbol\beta}\) の分散が最小で、必要なのは誤差が無相関で分散が等しいことだけで、正規性はいりません。証明はやはり幾何です。ほかの不偏な重みは \(\mathbf w\) と列空間に直交するベクトルの分だけ違い、それは分散を増やすことしかできません。

検定や区間を作るには \(\sigma\) も \(s^2=\text{SSE}/(n-2)\) で推定する必要があり、標準化した傾き \(t=(\hat\beta_1-\beta_1)/(s/\sqrt{S_{xx}})\) はもはや正規分布ではありません。誤差が正規分布なら自由度 \(n-2\) のスチューデントの \(t\) 分布に従い、その重い裾が \(s\) の不確かさの代償です。区間 \(\hat\beta_1\pm t_{0.975,\,n-2}\,s/\sqrt{S_{xx}}\) は、実験の 95% で本当の傾きを含みます。""",
 [('Fitted slope','当てはめた傾き',r"\hat\beta_1=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{S_{xx}}"),
  ('Smallest variance','最小の分散',r"\begin{aligned}&\operatorname{Var}\hat\beta_1=\frac{\sigma^2}{S_{xx}}\le\operatorname{Var}\tilde\beta_1\\&(\text{any linear unbiased }\tilde\beta_1)\end{aligned}"),
  ('Test statistic','検定統計量',r"t=\frac{\hat\beta_1-\beta_1}{s/\sqrt{S_{xx}}}\sim t_{n-2}")],
 r"With \(n=10\) equally spaced points \(x=1,\dots,10\), \(S_{xx}=82.5\). For \(\sigma=1\) the least-squares slope has standard deviation \(1/\sqrt{82.5}=0.110\); the end-point slope has \(\sqrt{2/81}=0.157\), so its variance is about twice as large (ratio \(0.491\)). With \(8\) degrees of freedom the 95% multiplier is \(t_{0.975,8}=2.306\) instead of \(1.96\).",
 r"等間隔の \(n=10\) 点 \(x=1,\dots,10\) では \(S_{xx}=82.5\) です。\(\sigma=1\) なら最小二乗法の傾きの標準偏差は \(1/\sqrt{82.5}=0.110\) で、両端の傾きは \(\sqrt{2/81}=0.157\) なので、分散は約 2 倍です（比は \(0.491\)）。自由度 \(8\) では 95% の乗数は \(1.96\) ではなく \(t_{0.975,8}=2.306\) です。",
 r"Gauss–Markov compares only linear unbiased estimators: a biased estimator (ridge regression) or a nonlinear one (a robust fit) can have smaller mean squared error, especially with heavy-tailed noise. The \(t\) distribution is exact only for Gaussian errors; for other errors it holds approximately once \(n\) is moderate. The thousand experiments are simulated with Gaussian errors from a fixed random seed.",
 r"ガウス・マルコフの定理が比べるのは線形不偏推定量だけです。偏りのある推定量（リッジ回帰）や非線形の推定量（ロバストな当てはめ）は、とくに裾の重い雑音では、平均二乗誤差がより小さくなりえます。\(t\) 分布が厳密なのは誤差が正規分布のときだけで、ほかの誤差では \(n\) がある程度大きければ近似的に成り立ちます。千回の実験は、固定した乱数の種から正規分布の誤差でシミュレーションしています。",
 r'Doubling the spread of the design points around their mean does what to the standard error of the slope?',r'計画点の平均のまわりの広がりを 2 倍にすると、傾きの標準誤差はどうなりますか？',
 r"It halves it: \(S_{xx}\) grows by a factor of 4 and the standard error is \(\sigma/\sqrt{S_{xx}}\). Spreading the \(x\) values is the cheapest way to pin down a slope, as long as the line stays straight over the wider range.",
 r"半分になります。\(S_{xx}\) が 4 倍になり、標準誤差は \(\sigma/\sqrt{S_{xx}}\) だからです。広い範囲でも直線が保たれる限り、\(x\) の値を広げることが傾きを決める最も安上がりな方法です。",
 [p('n',r'Points per experiment \(n\)',r'1 回の実験の点の数 \(n\)',4,30,1,10),p('sigma',r'Noise \(\sigma\)',r'雑音 \(\sigma\)',0.2,3,0.1,1),p('spread',r'Design spread (range of \(x\))',r'計画点の広がり（\(x\) の範囲）',2,20,1,9),p('seed','Random seed','乱数の種',1,30,1,1)]),
L('lm-anova','3. One-way ANOVA: between and within, and the F statistic','3. 一元配置分散分析：群間と群内、そして F 統計量',
 r"""Analysis of variance asks whether several groups share a mean. Write the data as \(y_{gi}\), observation \(i\) of group \(g\), with \(k\) groups of \(n\) each and \(N=kn\) in all.

Try: Drag the true means of the groups up and down and watch the between-group bar grow, the within-group bar stay put, and \(F\) cross its critical value.

Each observation differs from the grand mean \(\bar y\) by its group's offset plus its own scatter within the group, \(y_{gi}-\bar y=(\bar y_g-\bar y)+(y_{gi}-\bar y_g)\), and the two pieces are orthogonal as vectors in \(\mathbb R^N\): the first is constant within each group, the second sums to zero within each group. So the total sum of squares splits exactly, \(\text{SST}=\text{SSB}+\text{SSW}\), with \(\text{SSB}=n\sum_g(\bar y_g-\bar y)^2\) between groups and \(\text{SSW}=\sum_g\sum_i(y_{gi}-\bar y_g)^2\) within.

This is the same projection as in regression: the group means are least-squares fitted values for a design matrix with one indicator column per group. The pieces live in subspaces of dimension \(k-1\) and \(N-k\), and dividing by these degrees of freedom gives two estimates of \(\sigma^2\): \(\text{MSW}=\text{SSW}/(N-k)\) is unbiased whatever the means, while \(\text{MSB}=\text{SSB}/(k-1)\) has expectation \(\sigma^2+n\sum_g(\mu_g-\bar\mu)^2/(k-1)\), inflated by any real differences.

Their ratio \(F=\text{MSB}/\text{MSW}\) is near 1 when the means agree and large when they do not, and under the null hypothesis with Gaussian errors it follows the \(F_{k-1,\,N-k}\) distribution exactly, so a value beyond the 95th percentile rejects equal means at the 5% level. One \(F\)-test replaces many pairwise \(t\)-tests and keeps the chance of a false alarm at 5%.""",
 r"""分散分析は、いくつかの群が同じ平均をもつかどうかを問います。データを群 \(g\) の観測値 \(i\) として \(y_{gi}\) と書き、各 \(n\) 個の \(k\) 群、全部で \(N=kn\) 個とします。

試す：群の本当の平均を上下にドラッグして、群間の棒が伸び、群内の棒は変わらず、\(F\) が臨界値を越える様子を見てください。

各観測値と全体の平均 \(\bar y\) との差は、群のずれと群の中での自分のばらつきの和 \(y_{gi}-\bar y=(\bar y_g-\bar y)+(y_{gi}-\bar y_g)\) で、この 2 つは \(\mathbb R^N\) のベクトルとして直交します。1 つめは各群の中で一定で、2 つめは各群の中で和が 0 だからです。したがって全平方和はちょうど \(\text{SST}=\text{SSB}+\text{SSW}\) に分かれ、群間は \(\text{SSB}=n\sum_g(\bar y_g-\bar y)^2\)、群内は \(\text{SSW}=\sum_g\sum_i(y_{gi}-\bar y_g)^2\) です。

これは回帰と同じ射影です。群の平均は、群ごとに 1 本の指示変数の列をもつ計画行列での最小二乗の当てはめ値です。2 つの部分は次元 \(k-1\) と \(N-k\) の部分空間に住み、この自由度で割ると \(\sigma^2\) の 2 つの推定値が得られます。\(\text{MSW}=\text{SSW}/(N-k)\) は平均によらず不偏ですが、\(\text{MSB}=\text{SSB}/(k-1)\) の期待値は \(\sigma^2+n\sum_g(\mu_g-\bar\mu)^2/(k-1)\) で、本当の差があればその分ふくらみます。

比 \(F=\text{MSB}/\text{MSW}\) は平均が等しければ 1 に近く、そうでなければ大きくなり、帰無仮説のもとで誤差が正規分布なら厳密に \(F_{k-1,\,N-k}\) 分布に従います。そのため 95 パーセント点を超える値は、5% 水準で平均が等しいことを棄却します。1 回の \(F\) 検定が多くの 2 群ずつの \(t\) 検定に代わり、誤報の確率を 5% に保ちます。""",
 [('Splitting the variation','変動の分解',r"\begin{aligned}&\underbrace{\sum_{g,i}(y_{gi}-\bar y)^2}_{\text{SST}}=\underbrace{n\sum_g(\bar y_g-\bar y)^2}_{\text{SSB}}\\&\quad{}+\underbrace{\sum_{g,i}(y_{gi}-\bar y_g)^2}_{\text{SSW}}\end{aligned}"),
  ('F statistic','F 統計量',r"\begin{aligned}F&=\frac{\text{SSB}/(k-1)}{\text{SSW}/(N-k)}\\&\sim F_{k-1,\,N-k}\quad\text{under }H_0\end{aligned}")],
 r"Three groups of \(10\) with sample means \(5,6,7\) and \(\text{SSW}=54\): \(\text{SSB}=10(1+0+1)=20\), \(\text{MSB}=20/2=10\), \(\text{MSW}=54/27=2\), so \(F=5.0\). The 5% critical value of \(F_{2,27}\) is \(3.35\) and the \(p\)-value is \(0.014\): the means differ.",
 r"各 \(10\) 個の 3 群で、標本平均が \(5,6,7\)、\(\text{SSW}=54\) とします。\(\text{SSB}=10(1+0+1)=20\)、\(\text{MSB}=20/2=10\)、\(\text{MSW}=54/27=2\) なので \(F=5.0\) です。\(F_{2,27}\) の 5% 臨界値は \(3.35\) で、\(p\) 値は \(0.014\) です。平均は異なります。",
 r"A significant \(F\) says that the means are not all equal, not which ones differ; follow-up comparisons need their own correction (Tukey's method, for instance). The \(F\)-test assumes independent errors with equal variance in every group; with very unequal variances and group sizes it can mislead, and Welch's version is safer. The simulated data are Gaussian with the chosen \(\sigma\).",
 r"有意な \(F\) がわかるのは平均がすべて等しくはないことで、どれが違うかではありません。その後の比較には、それぞれの補正（たとえばテューキーの方法）が必要です。\(F\) 検定は、誤差が独立で、どの群でも分散が等しいことを仮定します。分散と群の大きさが大きく異なると誤りやすく、ウェルチの方法のほうが安全です。シミュレーションのデータは、選んだ \(\sigma\) の正規分布です。",
 r'If all group means are truly equal, what value does F take on average, roughly?',r'群の平均が本当にすべて等しいとき、\(F\) は平均しておよそいくらになりますか？',
 r"About 1: both mean squares then estimate \(\sigma^2\). Exactly, \(\mathbb E F=(N-k)/(N-k-2)\), slightly above 1, for example \(27/25=1.08\) with \(27\) within-group degrees of freedom.",
 r"およそ 1 です。そのとき 2 つの平均平方はどちらも \(\sigma^2\) を推定するからです。厳密には \(\mathbb E F=(N-k)/(N-k-2)\) で 1 より少し大きく、たとえば群内の自由度が \(27\) なら \(27/25=1.08\) です。",
 [p('k',r'Groups \(k\)',r'群の数 \(k\)',2,4,1,3),p('n',r'Observations per group \(n\)',r'1 群あたりの観測数 \(n\)',3,30,1,10),p('sigma',r'Within-group \(\sigma\)',r'群内の \(\sigma\)',0.3,3,0.1,1.4),p('mu1',r'True mean \(\mu_1\)',r'本当の平均 \(\mu_1\)',2,10,0.1,5),p('mu2',r'True mean \(\mu_2\)',r'本当の平均 \(\mu_2\)',2,10,0.1,6),p('mu3',r'True mean \(\mu_3\)',r'本当の平均 \(\mu_3\)',2,10,0.1,7),p('mu4',r'True mean \(\mu_4\)',r'本当の平均 \(\mu_4\)',2,10,0.1,6),p('seed','Random sample','ランダムな標本',1,30,1,1)])])
