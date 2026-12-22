# Addition by hand: random matrices (exec'd by build.py). Lab 2 is 3D.
add_expansion('random-matrices','Random matrices: order in the eigenvalues of noise','ランダム行列：雑音の固有値に現れる秩序','Fill a large symmetric matrix with independent random numbers and compute its eigenvalues. The entries are pure noise, yet the eigenvalues are not: they fill an exact semicircle, they keep their distance from one another as if they repelled, and the largest of them sits at a sharply predictable edge. Eugene Wigner found the semicircle in the 1950s while modeling the energy levels of heavy nuclei, whose Hamiltonians were too complicated to write down; the same laws now describe zeros of the Riemann zeta function, the spacings of buses in Cuernavaca, and the noise floor that every principal component analysis has to beat. These experiments watch the semicircle assemble itself, look at the geometry that makes eigenvalues avoid each other, and find the exact signal strength below which a real pattern in data is invisible to the sample covariance.','大きな対称行列を独立な乱数で埋めて、その固有値を計算してみます。成分はただの雑音ですが、固有値はそうではありません。固有値はぴったり半円の形に分布し、互いに反発するかのように距離を保ち、最大のものは鋭く予言できる端に位置します。ユージン・ウィグナーは 1950 年代、ハミルトニアンを書き下せないほど複雑な重い原子核のエネルギー準位をモデル化する中で、この半円を見つけました。同じ法則は今では、リーマンのゼータ関数の零点、クエルナバカのバスの間隔、そしてどんな主成分分析も越えなければならない雑音の床を記述しています。ここでの実験では、半円がひとりでに組み上がる様子を見て、固有値が互いを避ける理由となる幾何を調べ、データの中の本物のパターンが標本共分散から見えなくなる、ちょうどの信号の強さを求めます。','applications','Linear algebra (eigenvalues of symmetric matrices), probability (variance, the central limit theorem)','線形代数（対称行列の固有値）、確率（分散、中心極限定理）','Alan Edelman and N. Raj Rao · Random matrix theory, Acta Numerica 14, 233–297 (2005)','https://math.mit.edu/~edelman/publications/random_matrix_theory.pdf',[
L('rmt-semicircle','1. The semicircle law','1. 半円則',
 r"""Take an \(n\times n\) matrix \(A\) of independent entries with mean 0 and variance 1, and symmetrize it, \(H=(A+A^{\mathsf T})/\sqrt{2n}\). Its \(n\) real eigenvalues are random, but their histogram is not: as \(n\) grows it converges to Wigner’s semicircle on \([-2,2]\).

Try: Add matrices and watch the histogram fill the curve.

The proof by moments shows why. The \(k\)th moment of the histogram is \(\frac1n\operatorname{tr}H^k\), a sum over closed walks of length \(k\) on the indices, and only the walks that retrace a tree survive the averaging; there are Catalan-many of them. That count does not care whether the entries are Gaussian or coin flips, which is universality.""",
 r"""平均 0、分散 1 の独立な成分をもつ \(n\times n\) 行列 \(A\) をとり、対称化して \(H=(A+A^{\mathsf T})/\sqrt{2n}\) とします。その \(n\) 個の実固有値はランダムですが、ヒストグラムはそうではありません。\(n\) が大きくなると、\([-2,2]\) 上のウィグナーの半円に収束します。

試す：行列を追加して、ヒストグラムが曲線を埋めていく様子を見てください。

モーメント法による証明がその理由を示します。ヒストグラムの \(k\) 次モーメントは \(\frac1n\operatorname{tr}H^k\) で、添字の上の長さ \(k\) の閉じた歩みについての和です。平均をとると、木をたどって戻ってくる歩みだけが生き残り、その数はカタラン数です。この数え方は成分がガウスか硬貨投げかを気にしません。これが普遍性です。""",
 [('Semicircle density','半円の密度',r"\rho_{sc}(x)=\frac{\sqrt{4-x^2}}{2\pi}\ (|x|\le2)"),
  ('Catalan moments','カタラン数のモーメント',r"\begin{aligned}&\frac1n\,\mathbb E\operatorname{tr}H^{2m}\longrightarrow C_m\\&\quad=\frac{1}{m+1}\binom{2m}{m}=1,2,5,14,\dots\end{aligned}"),
  ('Second moment','二次モーメント',r"\frac1n\,\mathbb E\operatorname{tr}H^{2}=1+\frac1n"),
  ('Largest eigenvalue','最大固有値',r"\begin{aligned}\lambda_{\max}&\to2\\\lambda_{\max}-2&=O(n^{-2/3})\end{aligned}")],
 r'For \(n=100\) Gaussian entries the expected second moment is exactly \(1+1/n=1.01\), and the fourth tends to the Catalan number 2. The fraction of eigenvalues in \([-1,1]\) is \(\int_{-1}^1\rho_{sc}=\frac13+\frac{\sqrt3}{2\pi}=0.609\), far more than the \(1/2\) a uniform spread on \([-2,2]\) would give. The largest eigenvalue of a \(100\times100\) matrix is typically within about \(n^{-2/3}=0.046\) of 2, which is the Tracy–Widom scale.',
 r'\(n=100\) のガウス成分では、2 次モーメントの期待値はちょうど \(1+1/n=1.01\) で、4 次はカタラン数 2 に近づきます。\([-1,1]\) に入る固有値の割合は \(\int_{-1}^1\rho_{sc}=\frac13+\frac{\sqrt3}{2\pi}=0.609\) で、\([-2,2]\) に一様に広がった場合の \(1/2\) よりずっと多くなります。\(100\times100\) 行列の最大固有値は、ふつう 2 から \(n^{-2/3}=0.046\) 程度しか離れません。これがトレイシー・ウィドムの尺度です。',
 r'The semicircle needs entries of finite variance scaled by \(1/\sqrt n\). With infinite variance, the third choice, a few huge entries dominate and the limit is a different, heavy-tailed law. The histogram converges for each large matrix almost surely, not just on average; the animation adds matrices only to make the bars smooth.',
 r'半円には、有限の分散をもち \(1/\sqrt n\) で尺度をそろえた成分が必要です。三つ目の選択肢のように分散が無限大だと、少数の巨大な成分が支配し、極限は裾の重い別の法則になります。ヒストグラムは平均としてだけでなく、一つ一つの大きな行列についてほとんど確実に収束します。アニメーションで行列を追加するのは、棒をなめらかにするためにすぎません。',
 'Why are the even moments of the semicircle Catalan numbers?','半円の偶数次モーメントがカタラン数になるのはなぜですか？',
 r'The moment \(\frac1n\mathbb E\operatorname{tr}H^{2m}\) sums \(\mathbb E\,H_{i_1i_2}H_{i_2i_3}\cdots H_{i_{2m}i_1}\) over closed walks. Each entry has mean zero, so every edge must be used at least twice, and to leading order in \(n\) each exactly twice, along a tree with \(m\) edges walked out and back. Such walks correspond to non-crossing pairings of \(2m\) points, which number \(C_m\).',
 r'モーメント \(\frac1n\mathbb E\operatorname{tr}H^{2m}\) は、閉じた歩みについての \(\mathbb E\,H_{i_1i_2}H_{i_2i_3}\cdots H_{i_{2m}i_1}\) の和です。どの成分も平均がゼロなので、どの辺も少なくとも 2 回使われなければならず、\(n\) の主要項ではちょうど 2 回ずつ、\(m\) 本の辺をもつ木を行って帰る歩みになります。そのような歩みは \(2m\) 点の交差しない対の作り方に対応し、その数は \(C_m\) です。',
 [p('n',r'Matrix size \(n\)',r'行列の大きさ \(n\)',10,150,10,80),c('kind','Entries','成分',0,2,1,0,[['Gaussian','ガウス'],['coin flips ±1','硬貨 ±1'],['heavy tails','裾が重い']])]),
L('rmt-repulsion','2. Level repulsion: why eigenvalues keep apart','2. 準位反発：固有値が離れている理由',
 r"""Independent random points cluster and leave gaps: their spacings follow the Poisson law \(e^{-s}\), whose most likely spacing is zero. Eigenvalues of random symmetric matrices almost never come close. The reason is geometric and is visible already in \(2\times2\): the traceless real symmetric matrices \(\bigl(\begin{smallmatrix}a&b\\b&-a\end{smallmatrix}\bigr)\) have eigenvalues \(\pm\sqrt{a^2+b^2}\), a double cone whose tip is the only degenerate matrix.

Try: Near zero, compare the spacings of independent points with the spacings of eigenvalues.

A degeneracy costs two conditions, so the chance of a gap below \(s\) shrinks like the area of a disc, and the density like \(s\). Wigner’s surmise turns this into a formula that fits large matrices remarkably well.""",
 r"""独立なランダムな点は群がったり隙間を空けたりします。その間隔はポアソン則 \(e^{-s}\) に従い、最も起こりやすい間隔はゼロです。ランダムな対称行列の固有値は、まず近づきません。理由は幾何学的で、\(2\times2\) ですでに見えます。トレースがゼロの実対称行列 \(\bigl(\begin{smallmatrix}a&b\\b&-a\end{smallmatrix}\bigr)\) の固有値は \(\pm\sqrt{a^2+b^2}\) で、二重円錐をなし、その先端だけが縮退した行列です。

試す：ゼロの近くで、独立な点の間隔と固有値の間隔を比べてください。

縮退には二つの条件が必要なので、間隔が \(s\) 以下になる確率は円の面積のように、密度は \(s\) のように小さくなります。ウィグナーの推測式はこれを公式にしたもので、大きな行列にも驚くほどよく合います。""",
 [('Eigenvalues of a 2 by 2 matrix','2 次行列の固有値',r"\lambda_\pm=\pm\sqrt{a^2+b^2}"),
  ("Wigner's surmise",'ウィグナーの推測式',r"\begin{aligned}&a,b\sim N(0,\tfrac12)\\&\quad\Rightarrow\ P_1(s)=\frac{\pi}{2}\,s\,e^{-\pi s^2/4}\end{aligned}"),
  ('Complex Hermitian matrices','複素エルミート行列',r"P_2(s)=\frac{32}{\pi^2}\,s^2e^{-4s^2/\pi}"),
  ('Independent points','独立な点',r"P_{\rm Poisson}(s)=e^{-s}"),
  ('Chance of a small gap','小さな間隔の確率',r"\Pr(S<s)\big|_{\beta=1}=1-e^{-\pi s^2/4}")],
 r'For the matrix with \(a=0.6,\ b=0.4\) the eigenvalues are \(\pm0.721\), a gap of \(1.442\); the mean gap of the \(2\times2\) ensemble is \(\sqrt\pi=1.772\), so \(s=0.814\). A gap at least this small has probability \(1-e^{-\pi(0.814)^2/4}=0.405\) for real symmetric matrices and \(1-e^{-0.814}=0.557\) for independent levels. Near zero the difference is dramatic: \(\Pr(S<0.1)\) is \(0.0078\) with repulsion and \(0.095\) without, twelve times larger.',
 r'\(a=0.6,\ b=0.4\) の行列の固有値は \(\pm0.721\) で、間隔は \(1.442\) です。\(2\times2\) のアンサンブルの平均間隔は \(\sqrt\pi=1.772\) なので、\(s=0.814\) です。間隔がこれ以下になる確率は、実対称行列では \(1-e^{-\pi(0.814)^2/4}=0.405\)、独立な準位では \(1-e^{-0.814}=0.557\) です。ゼロの近くでは違いが劇的で、\(\Pr(S<0.1)\) は反発があると \(0.0078\)、なければ \(0.095\) で 12 倍も大きくなります。',
 r'The surmise is exact for \(2\times2\) matrices and only an excellent approximation for large ones; the exact large-\(n\) law (Gaudin) differs from it by under one percent. Spacings of large matrices are measured after unfolding, rescaling by the local semicircle density so the mean spacing is 1. The 3D cone shows only the real symmetric case; the Hermitian case needs a third real parameter.',
 r'推測式は \(2\times2\) 行列では厳密ですが、大きな行列では非常によい近似にすぎません。\(n\) が大きいときの厳密な法則（ゴーダン）との差は 1% 未満です。大きな行列の間隔は、局所的な半円の密度で尺度を直して平均間隔を 1 にする「展開」のあとで測ります。3D の円錐は実対称の場合だけを示しています。エルミートの場合には三つ目の実パラメータが必要です。',
 'Why does a complex Hermitian matrix repel its levels quadratically?','複素エルミート行列の準位反発が 2 次になるのはなぜですか？',
 r'Its traceless \(2\times2\) part is \(\bigl(\begin{smallmatrix}a&b_1+ib_2\\b_1-ib_2&-a\end{smallmatrix}\bigr)\) with eigenvalues \(\pm\sqrt{a^2+b_1^2+b_2^2}\). A degeneracy now needs three conditions, so the matrices with gap below \(s\) fill a ball whose volume grows as \(s^3\), and the density of gaps grows as \(s^2\).',
 r'トレースがゼロの \(2\times2\) 部分は \(\bigl(\begin{smallmatrix}a&b_1+ib_2\\b_1-ib_2&-a\end{smallmatrix}\bigr)\) で、固有値は \(\pm\sqrt{a^2+b_1^2+b_2^2}\) です。縮退には三つの条件が必要になるので、間隔が \(s\) 以下の行列は体積が \(s^3\) で増える球を埋め、間隔の密度は \(s^2\) で増えます。',
 [p('a',r'Diagonal entry \(a\)',r'対角成分 \(a\)',-1.6,1.6,0.01,0.6),p('b',r'Off-diagonal entry \(b\)',r'非対角成分 \(b\)',-1.6,1.6,0.01,0.4),c('ens','Large-matrix histogram','大きな行列のヒストグラム',0,2,1,0,[['real symmetric','実対称'],['complex Hermitian','複素エルミート'],['independent levels','独立な準位']])]),
L('rmt-mp','3. Marchenko–Pastur and the hidden signal','3. マルチェンコ・パストゥールと隠れた信号',
 r"""Collect \(n\) samples of \(p\) variables that are pure noise of variance 1. The true covariance is the identity, yet the sample covariance \(S=XX^{\mathsf T}/n\) has eigenvalues spread over a whole interval, the Marchenko–Pastur law, wider the closer \(\gamma=p/n\) is to 1.

Try: Raise the signal strength θ past √γ and watch an outlier leave the bulk.

Now hide one real direction of variance \(1+\theta\). For a weak signal the top eigenvalue does not move: the signal is lost in the noise. At \(\theta=\sqrt\gamma\) a phase transition occurs (Baik, Ben Arous and Péché, 2005), and above it an outlier separates from the bulk at an exactly predictable place, biased above the truth.""",
 r"""分散 1 の純粋な雑音である \(p\) 個の変数について、\(n\) 個の標本を集めます。真の共分散は単位行列ですが、標本共分散 \(S=XX^{\mathsf T}/n\) の固有値は区間全体に広がります。これがマルチェンコ・パストゥール則で、\(\gamma=p/n\) が 1 に近いほど広くなります。

試す：信号の強さ θ を √γ より大きくし、外れ値が塊から離れる様子を見てください。

ここに分散 \(1+\theta\) の本物の方向を一つ隠します。信号が弱いと最大固有値は動かず、信号は雑音に埋もれます。\(\theta=\sqrt\gamma\) で相転移が起こり（バイク、ベン・アルース、ペシェ、2005 年）、それより上では外れ値が塊から離れ、ちょうど予言どおりの、真の値より上に偏った位置に現れます。""",
 [('Marchenko–Pastur law','マルチェンコ・パストゥール則',r"\begin{aligned}\rho_{MP}(x)&=\frac{\sqrt{(\lambda_+-x)(x-\lambda_-)}}{2\pi\gamma x}\\\lambda_\pm&=(1\pm\sqrt\gamma)^2\end{aligned}"),
  ('Top eigenvalue','最大固有値',r"\lambda_{\max}\to\begin{cases}(1+\theta)\Bigl(1+\dfrac{\gamma}{\theta}\Bigr),&\theta>\sqrt\gamma\\[4pt](1+\sqrt\gamma)^2,&\theta\le\sqrt\gamma\end{cases}"),
  ('Overlap with the signal','信号との重なり',r"|\langle\hat v,e_1\rangle|^2\to\frac{1-\gamma/\theta^2}{1+\gamma/\theta}")],
 r'With \(p=100\) variables and \(n=400\) samples, \(\gamma=0.25\) and the noise eigenvalues spread from \(0.25\) to \(2.25\), although every true variance is 1. A signal of variance \(1+\theta=2.5\) is well above the threshold \(\theta=\sqrt{0.25}=0.5\), and its eigenvalue appears at \(2.5\times(1+0.25/1.5)=2.917\), not 2.5; its eigenvector overlaps the true direction with \(|\langle\hat v,e_1\rangle|^2=0.762\). A signal of variance 1.4 (\(\theta=0.4\)) leaves no trace in the spectrum at all.',
 r'\(p=100\) 変数、\(n=400\) 標本では \(\gamma=0.25\) で、真の分散はどれも 1 なのに、雑音の固有値は \(0.25\) から \(2.25\) まで広がります。分散 \(1+\theta=2.5\) の信号はしきい値 \(\theta=\sqrt{0.25}=0.5\) を十分に上回り、その固有値は 2.5 ではなく \(2.5\times(1+0.25/1.5)=2.917\) に現れます。その固有ベクトルと真の方向の重なりは \(|\langle\hat v,e_1\rangle|^2=0.762\) です。分散 1.4（\(\theta=0.4\)）の信号は、スペクトルにまったく痕跡を残しません。',
 r'The formulas are limits as \(p,n\to\infty\) with \(p/n\to\gamma\); at the sizes used here the edge and the transition are visibly blurred. Data are Gaussian; the bulk law holds for any entries of finite variance, while the outlier location also needs some regularity. For \(\gamma>1\) the matrix has \(p-n\) zero eigenvalues in addition to the bulk.',
 r'公式は \(p/n\to\gamma\) を保って \(p,n\to\infty\) としたときの極限です。ここで使う大きさでは、端も転移も目に見えてぼやけます。データはガウスです。塊の法則は有限の分散をもつどんな成分でも成り立ちますが、外れ値の位置にはさらにある程度の正則性が必要です。\(\gamma>1\) では塊に加えて \(p-n\) 個のゼロ固有値が現れます。',
 'Why is it a mistake to treat every sample eigenvalue above 1 as signal?','1 より大きい標本固有値をすべて信号とみなすのが誤りなのはなぜですか？',
 r'Pure noise of variance 1 already produces sample eigenvalues up to \((1+\sqrt\gamma)^2\), for example 2.25 when \(p/n=1/4\). Only an eigenvalue clearly beyond that edge indicates structure, and even then its size overstates the true variance, which can be recovered by inverting \(\lambda=(1+\theta)(1+\gamma/\theta)\).',
 r'分散 1 の純粋な雑音だけでも、標本固有値は \((1+\sqrt\gamma)^2\) まで、たとえば \(p/n=1/4\) なら 2.25 まで現れます。その端をはっきり越えた固有値だけが構造を示し、その場合でも大きさは真の分散を過大に見せます。真の分散は \(\lambda=(1+\theta)(1+\gamma/\theta)\) を逆に解けば求められます。',
 [p('g',r'Aspect ratio \(\gamma=p/n\)',r'縦横比 \(\gamma=p/n\)',0.1,1,0.05,0.25),p('p',r'Variables \(p\)',r'変数の数 \(p\)',40,120,20,80),p('th',r'Spike strength \(\theta\)',r'スパイクの強さ \(\theta\)',0,4,0.05,1.5)])])
