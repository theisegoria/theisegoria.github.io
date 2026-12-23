

# Addition by hand: measurement and uncertainty (exec'd by build.py). Lab 1 is 3D.
add_expansion('measurement-uncertainty','Measurement and uncertainty: errors, fits and chi-squared','測定と不確かさ：誤差・フィット・カイ二乗',r"""A measured number without an uncertainty says almost nothing: \(g=9.76\ \mathrm{m/s^2}\) agrees with the accepted value if it is uncertain by \(0.1\) and contradicts it if it is uncertain by \(0.001\). Physics treats every reading as a random variable. Repeating a measurement scatters the results about some center, and the standard uncertainty \(\sigma\) is the standard deviation of that scatter; it is estimated either from the repeats themselves (a Type A evaluation, in the language of the international Guide to the Expression of Uncertainty in Measurement) or from what is known about the instrument (Type B).

Uncertainties in the inputs of a formula carry into its result. For small, independent errors the rule is linear propagation, \(\sigma_f^2=\sum_i(\partial f/\partial x_i)^2\sigma_i^2\), which for products and powers says that relative errors add in quadrature, weighted by the exponents; when errors are large or the formula strongly curved, a Monte Carlo simulation that draws the inputs at random and recomputes the result is the honest check. Random errors shrink when measurements are repeated or combined; systematic errors, from a miscalibrated rule or an approximation in the formula, do not, and must be found by thinking about the apparatus.

When the measurements are a whole curve, the parameters are found by least squares: minimize \(\chi^2=\sum_i((y_i-f(x_i))/\sigma_i)^2\). This gives the parameters, their uncertainties and their correlations, and the minimum value of \(\chi^2\) itself tests the model, since for a correct model with honest error bars it follows the \(\chi^2\) distribution with as many degrees of freedom as there are data points minus parameters.

The experiments measure \(g\) with a pendulum and trace each source of error, fit a straight line and draw the covariance ellipse of its slope and intercept, and use \(\chi^2\) to catch a model that is too simple, one that is too elaborate, and error bars that are wrong.""",r"""不確かさのない測定値はほとんど何も語りません。\(g=9.76\ \mathrm{m/s^2}\) は、不確かさが \(0.1\) なら認められた値と一致し、\(0.001\) なら矛盾します。物理学では、あらゆる測定値を確率変数として扱います。測定を繰り返すと結果はある中心の周りにばらつき、標準不確かさ \(\sigma\) はそのばらつきの標準偏差です。これは繰り返しそのものから見積もるか（国際的な「測定における不確かさの表現のガイド」の用語で A タイプの評価）、測定器についてわかっていることから見積もります（B タイプ）。

式の入力の不確かさは結果に持ち込まれます。小さく独立な誤差では線形の伝播則 \(\sigma_f^2=\sum_i(\partial f/\partial x_i)^2\sigma_i^2\) が成り立ち、積やべきでは、相対誤差が指数で重みづけされて二乗和で合わさることになります。誤差が大きいときや式が強く曲がっているときには、入力を乱数で引いて結果を計算し直すモンテカルロ法が正直な確認になります。ランダムな誤差は測定を繰り返したり組み合わせたりすると小さくなりますが、目盛りの狂った物差しや式の近似から来る系統誤差は小さくならず、装置について考えることで見つけるしかありません。

測定値が曲線全体であるときは、最小二乗法でパラメータを求めます。\(\chi^2=\sum_i((y_i-f(x_i))/\sigma_i)^2\) を最小にするのです。これでパラメータと、その不確かさと相関が得られます。そして \(\chi^2\) の最小値そのものがモデルの検定になります。モデルが正しく誤差棒が正直なら、それはデータ点の数からパラメータの数を引いた自由度の \(\chi^2\) 分布に従うからです。

ここでの実験では、振り子で \(g\) を測って誤差の源を一つずつたどり、直線を当てはめて傾きと切片の共分散楕円を描き、\(\chi^2\) を使って、単純すぎるモデル、凝りすぎたモデル、間違った誤差棒を見つけます。""",'physics','Probability and statistics: mean, variance, the normal distribution, independence; partial derivatives; solving linear systems','確率と統計（平均、分散、正規分布、独立性）、偏微分、連立一次方程式の解法','JCGM 100:2008 · Evaluation of measurement data: Guide to the expression of uncertainty in measurement (BIPM)','https://www.bipm.org/en/committees/jc/jcgm/publications',[
L('mu-pendulum-g','1. Measuring g with a pendulum: propagation and Monte Carlo','1. 振り子で g を測る：誤差伝播とモンテカルロ法',
 r"""The period of a simple pendulum of length \(L\) swinging through a small angle is \(T=2\pi\sqrt{L/g}\), so measuring \(L\) and \(T\) gives \(g=4\pi^2L/T^2\). Each input carries an uncertainty.

Try: Drag the gold release point to change \(L\) and \(\theta_0\) and compare the error budget.

The length is read off a rule to perhaps a millimeter or two, from the point of suspension to the center of the bob. The period comes from a stopwatch, and the dominant error is human reaction time, a spread \(\sigma_t\) of about a tenth of a second at both the start and the stop. Timing \(n\) swings in one go divides that error by \(n\): \(\sigma_T=\sqrt2\,\sigma_t/n\).

Linear propagation through \(g\propto LT^{-2}\) gives \((\sigma_g/g)^2=(\sigma_L/L)^2+(2\sigma_T/T)^2\): the period enters squared, so its relative error counts double, and the two contributions add in quadrature because they are independent. The histogram checks the formula by brute force, repeating the whole measurement four thousand times with random errors drawn from the stated spreads; for errors this small the propagated Gaussian and the simulation agree.

There is also an error the simulation cannot reduce. The formula \(T=2\pi\sqrt{L/g}\) holds only for small amplitudes. The real period is \(T=4\sqrt{L/g}\,K(\sin\tfrac{\theta_0}2)\), with \(K\) the complete elliptic integral of the first kind, about \(1+\theta_0^2/16\) times longer, so a pendulum released from \(\theta_0\) and analyzed with the simple formula gives a \(g\) that is low by about \(\theta_0^2/8\). That is a systematic error: repeating the measurement makes the histogram narrower but leaves it centered in the wrong place.""",
 r"""長さ \(L\) の単振り子が小さな角度で振れるときの周期は \(T=2\pi\sqrt{L/g}\) なので、\(L\) と \(T\) を測れば \(g=4\pi^2L/T^2\) が得られます。どの入力にも不確かさがあります。

試す：金色の放す位置をドラッグして \(L\) と \(\theta_0\) を変え、誤差の内訳を比べてください。

長さは支点からおもりの中心までを物差しで読み、1 から 2 mm 程度の不確かさがあります。周期はストップウォッチで測り、主な誤差は人の反応時間で、開始と停止のそれぞれに 0.1 秒ほどのばらつき \(\sigma_t\) があります。\(n\) 回の振動をまとめて測ると、この誤差は \(n\) 分の 1 になり、\(\sigma_T=\sqrt2\,\sigma_t/n\) です。

\(g\propto LT^{-2}\) を通した線形の伝播から \((\sigma_g/g)^2=(\sigma_L/L)^2+(2\sigma_T/T)^2\) が得られます。周期は 2 乗で入るので相対誤差は 2 倍に効き、2 つの寄与は独立なので二乗和で合わさります。ヒストグラムは、示したばらつきから乱数で誤差を引いて測定全体を 4000 回繰り返し、この式を力ずくで確かめるものです。誤差がこのくらい小さければ、伝播したガウス分布と模擬は一致します。

模擬では減らせない誤差もあります。式 \(T=2\pi\sqrt{L/g}\) は振幅が小さいときにしか成り立ちません。本当の周期は第 1 種完全楕円積分 \(K\) を使って \(T=4\sqrt{L/g}\,K(\sin\tfrac{\theta_0}2)\) で、約 \(1+\theta_0^2/16\) 倍長くなります。そのため \(\theta_0\) から放した振り子を単純な式で解析すると、\(g\) は約 \(\theta_0^2/8\) だけ小さく出ます。これが系統誤差です。測定を繰り返すとヒストグラムは細くなりますが、中心は間違った場所のままです。""",
 [('Measured gravity','測定した重力加速度',r"g=\frac{4\pi^2L}{T^2}"),
  ('Error propagation','誤差の伝播',r"\Big(\frac{\sigma_g}{g}\Big)^2=\Big(\frac{\sigma_L}{L}\Big)^2+\Big(\frac{2\sigma_T}{T}\Big)^2"),
  ('Timing error','計時の誤差',r"\sigma_T=\frac{\sqrt2\,\sigma_t}{n}"),
  ('True period','本当の周期',r"\begin{aligned}T&=4\sqrt{\frac Lg}\,K\!\Big(\sin\frac{\theta_0}{2}\Big)\\&\approx2\pi\sqrt{\frac Lg}\Big(1+\frac{\theta_0^2}{16}\Big)\end{aligned}")],
 r"With \(L=1.000\pm0.002\ \mathrm m\), ten swings timed with \(\sigma_t=0.1\ \mathrm s\) and a release at \(10^\circ\): \(T=2.0109\ \mathrm s\), \(\sigma_T=0.0141\ \mathrm s\), so \(\sigma_L/L=0.20\%\) and \(2\sigma_T/T=1.41\%\), giving \(\sigma_g/g=1.42\%\) and \(g=9.76\pm0.14\ \mathrm{m/s^2}\). The timing dominates completely. The amplitude makes the result low by \(0.037\ \mathrm{m/s^2}\), a quarter of \(\sigma_g\): harmless here, but it would dominate if fifty swings were timed.",
 r"\(L=1.000\pm0.002\ \mathrm m\)、\(\sigma_t=0.1\ \mathrm s\) で 10 回の振動を測り、\(10^\circ\) から放すと、\(T=2.0109\ \mathrm s\)、\(\sigma_T=0.0141\ \mathrm s\) なので \(\sigma_L/L=0.20\%\)、\(2\sigma_T/T=1.41\%\) となり、\(\sigma_g/g=1.42\%\)、\(g=9.76\pm0.14\ \mathrm{m/s^2}\) です。時間の誤差が完全に支配しています。振幅のせいで結果は \(0.037\ \mathrm{m/s^2}\) 小さくなります。これは \(\sigma_g\) の 4 分の 1 で、ここでは無害ですが、50 回の振動を測れば支配的になります。",
 r"Linear propagation assumes the errors are small compared with the quantities and independent of each other; correlated inputs need the covariance terms. Reaction-time errors are not always unbiased: people anticipate a swing they can see coming, which is why timing is better started and stopped as the bob passes the lowest point, where it moves fastest. The bob is drawn enlarged.",
 r"線形の伝播は、誤差が量に比べて小さく、互いに独立であることを仮定しています。相関のある入力には共分散の項が必要です。反応時間の誤差には偏りがないとは限りません。人は見えている振れを先読みするからです。そのため、おもりが最も速く動く最下点を通るときに計測を始め、止めるのがよいのです。おもりは大きく描いています。",
 'Why does timing ten swings instead of one reduce the error in g about tenfold, while reading the length ten times more carefully barely helps?','1 回ではなく 10 回の振動を測ると g の誤差がほぼ 10 分の 1 になるのに、長さを 10 倍丁寧に読んでもほとんど改善しないのはなぜですか？',
 r"The reaction-time error is made once at the start and once at the stop, whatever the number of swings, so the error per period is \(\sqrt2\sigma_t/n\). The length term was already about seven times smaller than the timing term, and errors add in quadrature, so shrinking the smaller one changes the total very little.",
 r"反応時間の誤差は振動の回数によらず開始と停止で 1 回ずつ入るので、1 周期あたりの誤差は \(\sqrt2\sigma_t/n\) です。長さの項は時間の項よりもともと 7 分の 1 ほど小さく、誤差は二乗和で合わさるので、小さい方を縮めても全体はほとんど変わりません。",
 [p('L',r'Length \(L\) (m)',r'長さ \(L\)（m）',0.2,2,0.01,1),p('sL',r'Length uncertainty \(\sigma_L\) (mm)',r'長さの不確かさ \(\sigma_L\)（mm）',0.5,20,0.5,2),p('n',r'Swings timed \(n\)',r'測る振動の回数 \(n\)',1,50,1,10),p('st',r'Reaction-time spread \(\sigma_t\) (s)',r'反応時間のばらつき \(\sigma_t\)（s）',0.02,0.3,0.01,0.1),p('amp',r'Amplitude \(\theta_0\) (°)',r'振幅 \(\theta_0\)（°）',2,60,1,10)]),
L('mu-line-fit','2. A straight-line fit: error bars, residuals and the covariance ellipse','2. 直線の当てはめ：誤差棒、残差、共分散楕円',
 r"""Hang loads \(x_i\) on a spring and read the extensions \(y_i\), each with uncertainty \(\sigma_i\). Hooke's law predicts a straight line \(y=a+bx\), where the slope \(b\) is the compliance \(1/k\) and the intercept \(a\) absorbs the zero offset of the scale.

Try: Drag the last reading to make an outlier and watch it pull the line, raise \(\chi^2\) and leave the quoted uncertainties untouched.

The best line in the least-squares sense minimizes \(\chi^2(a,b)=\sum_i(y_i-a-bx_i)^2/\sigma_i^2\). Because \(\chi^2\) is quadratic in \(a\) and \(b\), setting its two derivatives to zero gives two linear equations with an explicit solution in terms of the sums \(S=\sum1/\sigma_i^2\), \(S_x\), \(S_y\), \(S_{xx}\) and \(S_{xy}\). The parameters are linear combinations of the readings, so their uncertainties follow from propagation, and the result is the covariance matrix \(C=\Delta^{-1}\begin{pmatrix}S_{xx}&-S_x\\-S_x&S\end{pmatrix}\) with \(\Delta=SS_{xx}-S_x^2\).

Its off-diagonal term matters: the intercept and the slope are correlated, strongly and negatively whenever all the loads are positive, since a steeper line through the same points must start lower. The picture of this is the ellipse \(\Delta\chi^2=1\) in the \((a,b)\) plane: its shadows on the two axes are the one-sigma ranges \(\pm\sigma_a\) and \(\pm\sigma_b\), its tilt is the correlation, and the slightly larger ellipse \(\Delta\chi^2=2.30\) contains the true pair in 68% of repeated experiments.

Press Play to repeat the experiment two hundred times and watch the fitted points fill that ellipse. The residuals, normalized by \(\sigma\), should look like noise: about two thirds within \(\pm1\) and no trend.""",
 r"""ばねに荷重 \(x_i\) をつるし、伸び \(y_i\) をそれぞれ不確かさ \(\sigma_i\) で読み取ります。フックの法則は直線 \(y=a+bx\) を予言し、傾き \(b\) はコンプライアンス \(1/k\)、切片 \(a\) は目盛りの零点のずれを吸収します。

試す：最後の測定値をドラッグして外れ値をつくり、それが直線を引っ張り、\(\chi^2\) を上げ、示す不確かさは変えないことを確かめてください。

最小二乗の意味で最良の直線は \(\chi^2(a,b)=\sum_i(y_i-a-bx_i)^2/\sigma_i^2\) を最小にします。\(\chi^2\) は \(a\) と \(b\) について 2 次式なので、2 つの導関数を 0 とおくと 2 本の一次方程式になり、和 \(S=\sum1/\sigma_i^2\)、\(S_x\)、\(S_y\)、\(S_{xx}\)、\(S_{xy}\) を使った陽な解が得られます。パラメータは測定値の一次結合なので、その不確かさは伝播から求まり、結果は \(\Delta=SS_{xx}-S_x^2\) として共分散行列 \(C=\Delta^{-1}\begin{pmatrix}S_{xx}&-S_x\\-S_x&S\end{pmatrix}\) になります。

非対角の項が重要です。切片と傾きには相関があり、荷重がすべて正なら強い負の相関になります。同じ点を通るより急な直線は、より低いところから始まらなければならないからです。これを図にしたものが \((a,b)\) 平面の楕円 \(\Delta\chi^2=1\) です。2 つの軸への影が 1 シグマの範囲 \(\pm\sigma_a\) と \(\pm\sigma_b\)、傾きが相関で、少し大きな楕円 \(\Delta\chi^2=2.30\) は、実験を繰り返したときの 68% で真の組を含みます。

再生すると実験を 200 回繰り返し、当てはめた点がその楕円を埋めていく様子が見られます。\(\sigma\) で規格化した残差は雑音のように見えるはずです。約 3 分の 2 が \(\pm1\) の範囲に入り、傾向はありません。""",
 [('Chi-squared','カイ二乗',r"\chi^2(a,b)=\sum_i\frac{(y_i-a-bx_i)^2}{\sigma_i^2}"),
  ('Slope and intercept','傾きと切片',r"\begin{aligned}b&=\frac{SS_{xy}-S_xS_y}{\Delta}\\a&=\frac{S_{xx}S_y-S_xS_{xy}}{\Delta}\end{aligned}"),
  ('Variances and covariance','分散と共分散',r"\begin{aligned}\sigma_a^2&=\frac{S_{xx}}{\Delta}\\\sigma_b^2&=\frac{S}{\Delta}\\\operatorname{cov}(a,b)&=-\frac{S_x}{\Delta}\end{aligned}")],
 r"Eight loads evenly spaced from \(0.5\) to \(5\ \mathrm N\), each extension read to \(\sigma=1\ \mathrm{mm}\): the mean load is \(\bar x=2.75\ \mathrm N\) and \(\sum(x_i-\bar x)^2=17.36\ \mathrm N^2\), so \(\sigma_b=1/\sqrt{17.36}=0.240\ \mathrm{mm/N}\), \(\sigma_a=\sqrt{1/8+\bar x^2/17.36}=0.749\ \mathrm{mm}\) and the correlation is \(\rho_{ab}=-0.88\). These numbers do not depend on the readings at all, only on where the loads were placed and how precisely each was read.",
 r"\(0.5\) から \(5\ \mathrm N\) まで等間隔の 8 つの荷重で、各伸びを \(\sigma=1\ \mathrm{mm}\) で読むとします。荷重の平均は \(\bar x=2.75\ \mathrm N\)、\(\sum(x_i-\bar x)^2=17.36\ \mathrm N^2\) なので、\(\sigma_b=1/\sqrt{17.36}=0.240\ \mathrm{mm/N}\)、\(\sigma_a=\sqrt{1/8+\bar x^2/17.36}=0.749\ \mathrm{mm}\)、相関は \(\rho_{ab}=-0.88\) です。これらの数は測定値にはまったくよらず、荷重をどこに置いたかと、各測定値をどれだけ精密に読んだかだけで決まります。",
 r"The formulas assume the error bars are right and the errors are independent and only in \(y\). If the loads themselves are uncertain, or the error bars are guesses, the uncertainties must be rescaled, for instance by \(\sqrt{\chi^2/\nu}\), and an outlier must be explained, not quietly removed. Least squares is the maximum-likelihood fit only for Gaussian errors.",
 r"これらの式は、誤差棒が正しく、誤差が独立で \(y\) だけにあることを仮定しています。荷重そのものに不確かさがあったり、誤差棒が推測にすぎなかったりするときは、たとえば \(\sqrt{\chi^2/\nu}\) で不確かさを尺度し直す必要があり、外れ値は黙って除くのではなく説明しなければなりません。最小二乗法が最尤推定になるのは、誤差がガウス分布のときだけです。",
 'Why are the intercept and slope negatively correlated when every load is positive?','荷重がすべて正のとき、切片と傾きに負の相関があるのはなぜですか？',
 r"The line must pass close to the data's center of mass \((\bar x,\bar y)\) with \(\bar x>0\). Pivoting about that point, a steeper line meets the axis \(x=0\) lower down, so errors that raise \(b\) lower \(a\): \(\operatorname{cov}(a,b)=-\bar x\,\sigma_b^2\).",
 r"直線はデータの重心 \((\bar x,\bar y)\)（\(\bar x>0\)）の近くを通らなければなりません。その点を軸に回すと、急な直線ほど軸 \(x=0\) と低いところで交わるので、\(b\) を上げる誤差は \(a\) を下げます。\(\operatorname{cov}(a,b)=-\bar x\,\sigma_b^2\) です。",
 [p('n','Number of loads','荷重の数',4,20,1,8),p('sig',r'Reading uncertainty \(\sigma\) (mm)',r'読み取りの不確かさ \(\sigma\)（mm）',0.2,3,0.1,1),p('seed','Data set','データセット',1,40,1,7)]),
L('mu-chi-squared','3. Chi-squared per degree of freedom: overfitting, underfitting and a p-value','3. 自由度あたりのカイ二乗：過剰適合、過少適合、p 値',
 r"""A ball thrown upward and filmed gives heights \(y_i\) at times \(t_i\), each uncertain by about \(2\ \mathrm{cm}\). Physics says the path is a parabola, \(y=y_0+v_0t-\tfrac12gt^2\), but suppose the model were unknown and polynomials of increasing degree \(d\) were tried.

Try: Drag the gold end of an error bar to change the assumed uncertainty, and change the degree.

Each is fitted by minimizing \(\chi^2\), and the minimum value is the test. If the model is right and the error bars honest, each normalized residual is roughly a standard normal variable, and the sum of the squares of \(n\) of them, less one for each of the \(d+1\) fitted parameters, follows the \(\chi^2\) distribution with \(\nu=n-(d+1)\) degrees of freedom, of mean \(\nu\) and standard deviation \(\sqrt{2\nu}\). So \(\chi^2/\nu\) should be near 1, and the p-value \(P(\chi^2_\nu\ge\chi^2_{\rm obs})\) should look like a uniform random number.

Three failures show up at once. A straight line cannot bend, its residuals form an arch, and \(\chi^2/\nu\) is in the hundreds: underfitting, with a p-value indistinguishable from zero. A degree-five polynomial follows the parabola and also the noise; its \(\chi^2\) is a little lower, but it has used up three extra degrees of freedom to get there, so \(\chi^2/\nu\) does not improve and the extra coefficients are meaningless: overfitting.

And error bars that are too small make even the right model fail, while error bars that are too large make every model pass with a p-value near 1. A \(\chi^2\) that is too good is as suspicious as one that is too bad.""",
 r"""上に投げたボールを撮影すると、時刻 \(t_i\) での高さ \(y_i\) が、それぞれ約 \(2\ \mathrm{cm}\) の不確かさで得られます。物理学によれば軌道は放物線 \(y=y_0+v_0t-\tfrac12gt^2\) ですが、モデルがわからないとして、次数 \(d\) を上げながら多項式を試すとします。

試す：誤差棒の金色の端をドラッグして仮定する不確かさを変え、次数を変えてみてください。

それぞれ \(\chi^2\) を最小にして当てはめ、その最小値が検定になります。モデルが正しく誤差棒が正直なら、規格化した各残差はおおよそ標準正規変数で、\(n\) 個の 2 乗の和は、当てはめた \(d+1\) 個のパラメータの分だけ減って、自由度 \(\nu=n-(d+1)\)、平均 \(\nu\)、標準偏差 \(\sqrt{2\nu}\) の \(\chi^2\) 分布に従います。したがって \(\chi^2/\nu\) は 1 に近く、p 値 \(P(\chi^2_\nu\ge\chi^2_{\rm obs})\) は一様な乱数のように見えるはずです。

ここで 3 つの失敗がすぐにわかります。直線は曲がれないので残差はアーチ形になり、\(\chi^2/\nu\) は数百になります。これが過少適合で、p 値は 0 と区別できません。5 次の多項式は放物線を追うと同時に雑音も追います。\(\chi^2\) は少し下がりますが、そのために余分な自由度を 3 つ使っているので \(\chi^2/\nu\) はよくならず、余分な係数には意味がありません。これが過剰適合です。

そして誤差棒が小さすぎると正しいモデルでさえ不合格になり、大きすぎるとどのモデルも p 値 1 近くで合格します。よすぎる \(\chi^2\) は悪すぎる \(\chi^2\) と同じくらい疑わしいのです。""",
 [('Chi-squared','カイ二乗',r"\chi^2=\sum_{i=1}^{n}\frac{(y_i-f(t_i))^2}{\sigma_i^2}"),
  ('Degrees of freedom','自由度',r"\nu=n-(d+1)"),
  ('Mean and spread','平均とばらつき',r"\begin{aligned}\langle\chi^2\rangle&=\nu\\\operatorname{sd}(\chi^2)&=\sqrt{2\nu}\end{aligned}"),
  ('P-value','p 値',r"\begin{aligned}p&=P(\chi^2_\nu\ge\chi^2_{\rm obs})\\&=1-\frac{\gamma(\nu/2,\chi^2_{\rm obs}/2)}{\Gamma(\nu/2)}\end{aligned}")],
 r"Twelve frames with the true scatter of \(2\ \mathrm{cm}\): the parabola gives \(\chi^2=7.55\) with \(\nu=9\), so \(\chi^2/\nu=0.84\) and \(p=0.58\), a good fit, and its quadratic term gives \(g=9.9\ \mathrm{m/s^2}\). A straight line gives \(\chi^2/\nu\approx830\). If the error bars are wrongly halved, the same parabola has \(\chi^2=30.2\) and \(p=0.0004\), and would be rejected for no fault of its own.",
 r"本当のばらつき \(2\ \mathrm{cm}\) で 12 コマを使うと、放物線は \(\nu=9\) で \(\chi^2=7.55\)、つまり \(\chi^2/\nu=0.84\)、\(p=0.58\) でよい当てはめになり、2 次の項から \(g=9.9\ \mathrm{m/s^2}\) が得られます。直線では \(\chi^2/\nu\approx830\) です。誤差棒を誤って半分にすると、同じ放物線で \(\chi^2=30.2\)、\(p=0.0004\) となり、放物線に何の非もないのに棄却されてしまいます。",
 r"The \(\chi^2\) distribution applies when the errors are independent and Gaussian and the model is linear in its parameters, as polynomials are; for nonlinear models it holds approximately. A p-value is the probability of data this discrepant if the model were true, not the probability that the model is true. Choosing the degree that gives the best p-value after looking at the data biases the test.",
 r"\(\chi^2\) 分布が当てはまるのは、誤差が独立でガウス分布に従い、モデルがパラメータについて線形（多項式はそうです）のときです。非線形のモデルでは近似的に成り立ちます。p 値は、モデルが正しいとしたときにこれだけ食い違うデータが得られる確率で、モデルが正しい確率ではありません。データを見てから p 値が最もよくなる次数を選ぶと、検定に偏りが入ります。",
 'A fit returns chi-squared per degree of freedom of 0.1 with 20 degrees of freedom. Is that good news?','自由度 20 の当てはめで、自由度あたりのカイ二乗が 0.1 になりました。よい知らせですか？',
 r"No. With \(\nu=20\) the chance of \(\chi^2\le2\) is about \(10^{-7}\). Either the error bars are overestimated by about a factor of three, or the errors are correlated, or the model has been tuned to the noise.",
 r"いいえ。\(\nu=20\) で \(\chi^2\le2\) となる確率は約 \(10^{-7}\) です。誤差棒を 3 倍ほど過大に見積もっているか、誤差に相関があるか、モデルを雑音に合わせ込んでいるかのどれかです。",
 [p('deg',r'Polynomial degree \(d\)',r'多項式の次数 \(d\)',0,6,1,2),p('sc','Assumed error bar ÷ true scatter','仮定した誤差棒 ÷ 本当のばらつき',0.5,2,0.05,1),p('n','Number of frames','コマの数',8,30,1,12),p('seed','Data set','データセット',1,40,1,3)])])
