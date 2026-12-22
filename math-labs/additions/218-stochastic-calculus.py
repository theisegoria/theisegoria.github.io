# Addition by hand: stochastic calculus, Ito's lemma and Black-Scholes (exec'd by build.py). Lab 3 is 3D.
add_expansion('stochastic-calculus','Stochastic calculus: Itô\'s lemma and Black–Scholes','確率解析：伊藤の補題とブラック–ショールズ方程式',
 r"""Stochastic calculus is the calculus of quantities driven by Brownian motion, where the square of a small increment is as large as the time step and the chain rule gains an extra term. A Brownian path is continuous but nowhere differentiable, and over a step \(\Delta t\) its increment \(\Delta W\) has size \(\sqrt{\Delta t}\), so \((\Delta W)^2\) behaves like \(\Delta t\) rather than like a negligible second-order quantity.

Integrals \(\int H\,dW\) against such a path cannot be defined path by path as Riemann–Stieltjes integrals: the answer depends on where in each step the integrand is evaluated. Itô's choice, the left end point, makes the integral a martingale with variance \(\int\mathbb E[H^2]\,dt\), and its chain rule is Itô's lemma, \(df(X)=f'(X)\,dX+\tfrac12f''(X)\,(dX)^2\) with \((dW)^2=dt\).

With it one solves stochastic differential equations such as geometric Brownian motion, the standard model of a stock price, and one prices derivatives: a portfolio that holds \(\partial V/\partial S\) shares of the stock cancels the random term exactly, and the price of an option must then satisfy the Black–Scholes partial differential equation, whatever the stock's expected return.

The experiments evaluate the Riemann sums of one Brownian path at every point of each step and watch the extra term appear, simulate geometric Brownian motion with the Euler–Maruyama and Milstein schemes and measure their strong and weak orders, and build the Black–Scholes price surface in 3D before hedging a simulated path with it.""",
 r"""確率解析は、ブラウン運動に駆動される量の微積分です。そこでは小さな増分の 2 乗が時間の刻みと同じ大きさになり、連鎖律に余分な項が加わります。ブラウン運動の道は連続ですがどこでも微分できず、刻み \(\Delta t\) の間の増分 \(\Delta W\) の大きさは \(\sqrt{\Delta t}\) なので、\((\Delta W)^2\) は無視できる 2 次の量ではなく \(\Delta t\) のようにふるまいます。

このような道に対する積分 \(\int H\,dW\) は、道ごとのリーマン・スティルチェス積分としては定義できません。各刻みのどこで被積分関数を評価するかで答えが変わるからです。伊藤の選び方、つまり左端点で評価すると、積分は分散 \(\int\mathbb E[H^2]\,dt\) のマルチンゲールになり、その連鎖律が伊藤の補題 \(df(X)=f'(X)\,dX+\tfrac12f''(X)\,(dX)^2\)（ただし \((dW)^2=dt\)）です。

これを使うと、株価の標準モデルである幾何ブラウン運動のような確率微分方程式を解くことができ、デリバティブの価格も決まります。株を \(\partial V/\partial S\) 株だけもつポートフォリオはランダムな項をちょうど打ち消し、オプションの価格は、株の期待収益率がいくらであっても、ブラック・ショールズの偏微分方程式を満たさなければなりません。

ここでの実験では、1 本のブラウン運動の道のリーマン和を各刻みのあらゆる点で評価して余分な項が現れるのを見て、幾何ブラウン運動をオイラー・丸山法とミルスタイン法でシミュレーションして強収束と弱収束の次数を測り、ブラック・ショールズの価格曲面を 3D で組み立ててから、それを使ってシミュレーションした株価の道をヘッジします。""",
 'applications','Brownian motion and its quadratic variation; martingales and conditional expectation; Taylor expansion to second order; the heat equation','ブラウン運動とその 2 次変分、マルチンゲールと条件付き期待値、2 次までのテイラー展開、熱方程式',
 'MIT OpenCourseWare · 18.S096 Topics in Mathematics with Applications in Finance (Itô calculus and Black–Scholes lectures)','https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/',[
L('sc-ito-lemma','1. Itô against ordinary calculus: where the extra term comes from','1. 伊藤の微積分と通常の微積分：余分な項はどこから来るか',
 r"""In ordinary calculus a Riemann sum \(\sum f'(x_k^*)\,\Delta x_k\) converges to the same integral wherever the point \(x_k^*\) is chosen in each interval, because changing it alters each term by about \(f''\,(\Delta x)^2\), and these add up to nothing. For a Brownian path that is false. Its increments over a step \(\Delta t=1/n\) are independent with variance \(\Delta t\), so the quadratic variation \(\sum(\Delta W_k)^2\) does not vanish but tends to the elapsed time.

Try: Drag the gold point to move \(\lambda\).

The experiment takes one path and a function \(f\), and forms the sums \(S_\lambda=\sum f'\big(W_{t_k}+\lambda\Delta W_k\big)\Delta W_k\), evaluating \(f'\) a fraction \(\lambda\) of the way along each chord. Expanding \(f'\) to first order, moving the evaluation point from \(\lambda=0\) to \(\lambda\) adds \(\lambda f''(W_{t_k})(\Delta W_k)^2\approx\lambda f''(W_{t_k})\,\Delta t\) to each term, so in the limit \(S_\lambda\to\int f'(W)\,dW+\lambda\int f''(W)\,dt\): the sums lie on a straight line in \(\lambda\), not on the constant of ordinary calculus.

The left end point \(\lambda=0\) is the Itô integral. Its integrand is fixed before the increment is drawn, so each term has mean zero and the integral is a martingale, with the Itô isometry \(\mathbb E\big[(\int H\,dW)^2\big]=\int\mathbb E[H^2]\,dt\). It satisfies Itô's lemma: \(f(W_t)-f(W_0)\) equals \(\int_0^t f'(W)\,dW+\tfrac12\int_0^t f''(W)\,ds\), which is Taylor's theorem with \((dW)^2\) replaced by \(dt\).

The midpoint \(\lambda=\tfrac12\) is the Stratonovich integral, which keeps the ordinary chain rule but loses the martingale property. For \(f=W^2\) the bookkeeping is exact on every mesh: \(S_\lambda=W_1^2+(2\lambda-1)\sum(\Delta W_k)^2\), and the Itô integral \(\int_0^1W\,dW\) is \(\tfrac12(W_1^2-1)\), not \(\tfrac12W_1^2\). The lower right panel refines the same path from 4 to 16384 steps: the error of Itô's formula shrinks like \(n^{-1/2}\), while the ordinary chain rule stays wrong by about \(\tfrac12\int f''\,dt\).""",
 r"""通常の微積分では、リーマン和 \(\sum f'(x_k^*)\,\Delta x_k\) は各区間で点 \(x_k^*\) をどこに選んでも同じ積分に収束します。点を動かしても各項は \(f''\,(\Delta x)^2\) 程度しか変わらず、それを足し合わせても 0 になるからです。ブラウン運動の道ではこれが成り立ちません。刻み \(\Delta t=1/n\) での増分は独立で分散が \(\Delta t\) なので、2 次変分 \(\sum(\Delta W_k)^2\) は 0 にならず、経過時間に近づきます。

試す：金色の点をドラッグして \(\lambda\) を動かしてください。

実験では 1 本の道と関数 \(f\) をとり、各弦を割合 \(\lambda\) だけ進んだ点で \(f'\) を評価した和 \(S_\lambda=\sum f'\big(W_{t_k}+\lambda\Delta W_k\big)\Delta W_k\) を作ります。\(f'\) を 1 次まで展開すると、評価点を \(\lambda=0\) から \(\lambda\) に動かすことで各項に \(\lambda f''(W_{t_k})(\Delta W_k)^2\approx\lambda f''(W_{t_k})\,\Delta t\) が加わるので、極限では \(S_\lambda\to\int f'(W)\,dW+\lambda\int f''(W)\,dt\) となります。和は通常の微積分のような定数ではなく、\(\lambda\) の直線上に並ぶのです。

左端点 \(\lambda=0\) が伊藤積分です。被積分関数は増分が引かれる前に決まっているので各項の平均は 0 で、積分はマルチンゲールになり、伊藤の等長性 \(\mathbb E\big[(\int H\,dW)^2\big]=\int\mathbb E[H^2]\,dt\) が成り立ちます。伊藤積分は伊藤の補題を満たします。つまり \(f(W_t)-f(W_0)\) は \(\int_0^t f'(W)\,dW+\tfrac12\int_0^t f''(W)\,ds\) に等しくなります。これは \((dW)^2\) を \(dt\) に置きかえたテイラーの定理です。

中点 \(\lambda=\tfrac12\) はストラトノビッチ積分で、通常の連鎖律を保つ代わりにマルチンゲールではなくなります。\(f=W^2\) ではどの分割でも勘定が厳密に合い、\(S_\lambda=W_1^2+(2\lambda-1)\sum(\Delta W_k)^2\) です。伊藤積分 \(\int_0^1W\,dW\) は \(\tfrac12W_1^2\) ではなく \(\tfrac12(W_1^2-1)\) です。右下の図では同じ道の分割を 4 から 16384 まで細かくします。伊藤の公式の誤差は \(n^{-1/2}\) のように縮みますが、通常の連鎖律は \(\tfrac12\int f''\,dt\) 程度ずれたままです。""",
 [('Limit of the sums','和の極限',r"\begin{aligned}S_\lambda&=\sum_k f'\big(W_{t_k}+\lambda\,\Delta W_k\big)\Delta W_k\\&\longrightarrow\ \int_0^1 f'(W_t)\,dW_t+\lambda\int_0^1 f''(W_t)\,dt\end{aligned}"),
  ("Itô's lemma",'伊藤の補題',r"\begin{aligned}&f(W_1)-f(W_0)\\&\quad=\int_0^1 f'(W_t)\,dW_t+\tfrac12\int_0^1 f''(W_t)\,dt\end{aligned}")],
 r"Take \(f(x)=x^2\) and a path with \(W_1=0.8\). Ordinary calculus would give \(\int_0^1W\,dW=\tfrac12W_1^2=0.32\). Itô's lemma gives \(\tfrac12(W_1^2-1)=0.32-0.5=-0.18\). The answer must have mean zero over all paths, and it does, since \(\mathbb E[W_1^2]=1\). Its variance by the Itô isometry is \(\int_0^1\mathbb E[W_t^2]\,dt=\int_0^1t\,dt=\tfrac12\).",
 r"\(f(x)=x^2\) と、\(W_1=0.8\) となる道をとります。通常の微積分なら \(\int_0^1W\,dW=\tfrac12W_1^2=0.32\) です。伊藤の補題では \(\tfrac12(W_1^2-1)=0.32-0.5=-0.18\) となります。答えはすべての道で平均すると 0 にならなければならず、実際 \(\mathbb E[W_1^2]=1\) なのでそうなっています。分散は伊藤の等長性により \(\int_0^1\mathbb E[W_t^2]\,dt=\int_0^1t\,dt=\tfrac12\) です。",
 r"The points on the chord, \(W_{t_k}+\lambda\Delta W_k\), are a convenient family; evaluating at the path's own value at the middle time \(t_k+\tfrac12\Delta t\) gives the same Stratonovich limit. Itô's lemma needs \(f\) twice continuously differentiable, and the \(\tfrac12f''\,dt\) term is not a small correction: it is of the same order as the drift of any equation. Both panels on the right use one fixed path; another seed gives other numbers but the same slope.",
 r"弦上の点 \(W_{t_k}+\lambda\Delta W_k\) は扱いやすい族です。道自身の中間時刻 \(t_k+\tfrac12\Delta t\) での値で評価しても、同じストラトノビッチの極限が得られます。伊藤の補題には \(f\) が 2 回連続微分可能であることが必要で、\(\tfrac12f''\,dt\) の項は小さな補正ではなく、どの方程式のドリフトとも同じ大きさです。右の 2 つの図は 1 本の固定した道を使っています。別のシードでは数値は変わりますが、傾きは同じです。",
 r'Why does the Itô integral \(\int_0^tW\,dW\) have mean zero while \(\tfrac12W_t^2\) has mean \(\tfrac12t\)?',r'伊藤積分 \(\int_0^tW\,dW\) の平均は 0 なのに、\(\tfrac12W_t^2\) の平均が \(\tfrac12t\) なのはなぜですか？',
 r"Each term \(W_{t_k}\Delta W_k\) multiplies a value known at \(t_k\) by an increment independent of it with mean zero, so every term has mean zero. Itô's lemma says \(\tfrac12W_t^2=\int_0^tW\,dW+\tfrac12t\): the difference is the deterministic correction \(\tfrac12t\), the accumulated quadratic variation.",
 r"各項 \(W_{t_k}\Delta W_k\) は、時刻 \(t_k\) でわかっている値に、それと独立で平均 0 の増分を掛けたものなので、どの項も平均は 0 です。伊藤の補題によれば \(\tfrac12W_t^2=\int_0^tW\,dW+\tfrac12t\) で、差は決定的な補正 \(\tfrac12t\)、つまり積み重なった 2 次変分です。",
 [c('fn',r'Function \(f\)',r'関数 \(f\)',0,3,1,0,[[r'\(W^2\)',r'\(W^2\)'],[r'\(W^3\)',r'\(W^3\)'],[r'\(e^W\)',r'\(e^W\)'],[r'\(\sin W\)',r'\(\sin W\)']]),p('lam',r'Evaluation point \(\lambda\)',r'評価点 \(\lambda\)',0,1,0.05,0),p('m',r'Mesh \(n=2^m\): \(m\)',r'分割 \(n=2^m\)：\(m\)',2,14,1,8),p('seed','Path','道',1,30,1,3)]),
L('sc-gbm-schemes','2. Geometric Brownian motion: the log-normal law, Euler–Maruyama and Milstein','2. 幾何ブラウン運動：対数正規分布、オイラー・丸山法とミルスタイン法',
 r"""A stock whose returns over short times are normal with mean \(\mu\,dt\) and standard deviation \(\sigma\sqrt{dt}\) obeys the stochastic differential equation \(dS=\mu S\,dt+\sigma S\,dW\). Itô's lemma for \(\ln S\) gives \(d\ln S=(\mu-\tfrac12\sigma^2)\,dt+\sigma\,dW\), with the second-order term \(-\tfrac12\sigma^2\,dt\) coming from \(f''=-1/S^2\) and \((dS)^2=\sigma^2S^2\,dt\).

Try: Play grows the paths from a finished frame; change the scheme and the number of steps \(N=2^k\).

Integrating, \(S_t=S_0\exp\big((\mu-\tfrac12\sigma^2)t+\sigma W_t\big)\): the price is log-normal, never negative, with mean \(S_0e^{\mu t}\) but median \(S_0e^{(\mu-\sigma^2/2)t}\). The gap between the two, the volatility drag, is why a typical path ends below the average one and why, for \(\mu<\tfrac12\sigma^2\), almost every path tends to zero although the mean grows.

Most equations have no such formula and are solved numerically. The Euler–Maruyama scheme freezes the coefficients over each step, \(X_{n+1}=X_n+\mu X_nh+\sigma X_n\Delta W_n\), with \(\Delta W_n\sim\mathcal N(0,h)\). Two kinds of accuracy matter. Strong error \(\mathbb E|X_N-S_T|\) measures how well one simulated path follows the true path driven by the same noise; Euler–Maruyama converges with strong order \(\tfrac12\) only, because it ignores the Itô term in the expansion of \(\sigma(X)\) over the step. Milstein's scheme restores it, adding \(\tfrac12\sigma\sigma'\big((\Delta W)^2-h\big)\), here \(\tfrac12\sigma^2X_n\big((\Delta W_n)^2-h\big)\), and reaches strong order \(1\).

Weak error \(|\mathbb E\,g(X_N)-\mathbb E\,g(S_T)|\) measures only distributions, which is what option prices and averages need, and Euler–Maruyama already has weak order \(1\); for geometric Brownian motion its mean is exactly \(S_0(1+\mu h)^N\). The paths shown are driven by the same fine Brownian increments at every step size, so the orange approximation can be compared with its own exact path.""",
 r"""短い時間での収益率が平均 \(\mu\,dt\)、標準偏差 \(\sigma\sqrt{dt}\) の正規分布にしたがう株は、確率微分方程式 \(dS=\mu S\,dt+\sigma S\,dW\) を満たします。\(\ln S\) に伊藤の補題を使うと \(d\ln S=(\mu-\tfrac12\sigma^2)\,dt+\sigma\,dW\) となり、2 次の項 \(-\tfrac12\sigma^2\,dt\) は \(f''=-1/S^2\) と \((dS)^2=\sigma^2S^2\,dt\) から来ます。

試す：再生すると完成した図から道が伸びていきます。スキームとステップ数 \(N=2^k\) を変えてください。

積分すると \(S_t=S_0\exp\big((\mu-\tfrac12\sigma^2)t+\sigma W_t\big)\) です。価格は対数正規分布にしたがい、決して負にならず、平均は \(S_0e^{\mu t}\) ですが中央値は \(S_0e^{(\mu-\sigma^2/2)t}\) です。この 2 つの差、つまりボラティリティ・ドラッグのために、典型的な道は平均の道より下で終わり、\(\mu<\tfrac12\sigma^2\) なら平均は増えるのにほとんどすべての道は 0 に近づきます。

ほとんどの方程式にはこのような公式がなく、数値的に解きます。オイラー・丸山法は各ステップで係数を固定し、\(\Delta W_n\sim\mathcal N(0,h)\) として \(X_{n+1}=X_n+\mu X_nh+\sigma X_n\Delta W_n\) とします。精度には 2 種類あります。強誤差 \(\mathbb E|X_N-S_T|\) は、シミュレーションした 1 本の道が、同じノイズで駆動される真の道をどれだけよく追うかを測ります。オイラー・丸山法はステップ内での \(\sigma(X)\) の展開の伊藤項を無視するので、強収束の次数は \(\tfrac12\) しかありません。ミルスタイン法は \(\tfrac12\sigma\sigma'\big((\Delta W)^2-h\big)\)、ここでは \(\tfrac12\sigma^2X_n\big((\Delta W_n)^2-h\big)\) を加えてそれを取り戻し、強収束の次数 \(1\) に達します。

弱誤差 \(|\mathbb E\,g(X_N)-\mathbb E\,g(S_T)|\) は分布だけを測り、オプション価格や平均に必要なのはこちらです。オイラー・丸山法はすでに弱収束の次数 \(1\) をもち、幾何ブラウン運動では平均はちょうど \(S_0(1+\mu h)^N\) です。示している道は、どの刻み幅でも同じ細かいブラウン増分で駆動しているので、オレンジの近似をそれ自身の厳密な道と比べられます。""",
 [('Geometric Brownian motion','幾何ブラウン運動',r"dS_t=\mu S_t\,dt+\sigma S_t\,dW_t"),
  ('Exact solution','厳密解',r"S_t=S_0\,e^{(\mu-\sigma^2/2)t+\sigma W_t}"),
  ('Milstein scheme','ミルスタイン法',r"\begin{aligned}X_{n+1}={}&X_n\big(1+\mu h+\sigma\Delta W_n\big)\\&{}+\tfrac12\sigma^2X_n\big((\Delta W_n)^2-h\big)\end{aligned}")],
 r"With \(S_0=100\), \(\mu=0.08\) and \(\sigma=0.35\), the mean after one year is \(100e^{0.08}\approx108.33\) and the median \(100e^{0.08-0.06125}\approx101.89\). Euler–Maruyama with \(N=16\) steps has mean \(100(1.005)^{16}\approx108.31\), a weak error of about \(0.022\) that halves each time \(N\) doubles.",
 r"\(S_0=100\)、\(\mu=0.08\)、\(\sigma=0.35\) のとき、1 年後の平均は \(100e^{0.08}\approx108.33\)、中央値は \(100e^{0.08-0.06125}\approx101.89\) です。\(N=16\) ステップのオイラー・丸山法の平均は \(100(1.005)^{16}\approx108.31\) で、弱誤差は約 \(0.022\) であり、\(N\) を 2 倍にするたびに半分になります。",
 r"Strong errors are Monte Carlo estimates over 400 paths and wobble slightly; the weak error of Euler–Maruyama shown is the exact value. Milstein's scheme improves the strong order, not the weak order, which stays \(1\). For several independent noises Milstein's correction needs iterated integrals that are not simple functions of the increments.",
 r"強誤差は 400 本の道でのモンテカルロ推定なので、少しゆらぎます。示しているオイラー・丸山法の弱誤差は厳密値です。ミルスタイン法が改善するのは強収束の次数で、弱収束の次数は \(1\) のままです。独立なノイズが複数あるときは、ミルスタイン法の補正に、増分の単純な関数では書けない反復積分が必要になります。",
 r'Why is the median of \(S_T\) below its mean?',r'\(S_T\) の中央値が平均より小さいのはなぜですか？',
 r"\(\ln S_T\) is normal with mean \(\ln S_0+(\mu-\tfrac12\sigma^2)T\), and the median of \(S_T\) is the exponential of that. The mean of \(S_T\) is larger by the factor \(e^{\sigma^2T/2}\), the mean of \(e^{\sigma W_T}\): the long right tail of the log-normal pulls the mean up.",
 r"\(\ln S_T\) は平均 \(\ln S_0+(\mu-\tfrac12\sigma^2)T\) の正規分布にしたがい、\(S_T\) の中央値はその指数です。\(S_T\) の平均は \(e^{\sigma W_T}\) の平均である因子 \(e^{\sigma^2T/2}\) だけ大きくなります。対数正規分布の長い右の裾が平均を引き上げるのです。",
 [p('mu',r'Drift \(\mu\)',r'ドリフト \(\mu\)',-0.3,0.6,0.01,0.08),p('sigma',r'Volatility \(\sigma\)',r'ボラティリティ \(\sigma\)',0.05,0.8,0.01,0.35),p('k',r'Steps \(N=2^k\): \(k\)',r'ステップ数 \(N=2^k\)：\(k\)',1,8,1,4),c('scheme','Scheme','スキーム',0,1,1,0,[['Euler–Maruyama','オイラー・丸山法'],['Milstein','ミルスタイン法']])]),
L('sc-black-scholes','3. Black–Scholes: the price surface and a delta hedge','3. ブラック・ショールズ：価格曲面とデルタ・ヘッジ',
 r"""A European call gives the right to buy a stock for the strike \(K\) at the expiry \(T\), so it pays \((S_T-K)^+\). Its price before expiry is some function \(V(S,t)\), and Itô's lemma applied to \(V(S_t,t)\) with \(dS=\mu S\,dt+\sigma S\,dW\) gives \(dV=\big(\Theta+\tfrac12\sigma^2S^2\Gamma\big)\,dt+\Delta\,dS\), where \(\Delta=\partial V/\partial S\), \(\Gamma=\partial^2V/\partial S^2\) and \(\Theta=\partial V/\partial t\).

Try: Drag the gold point on the surface or the slice.

A portfolio short one option and long \(\Delta\) shares has no \(dS\) term at all: the randomness, and with it the expected return \(\mu\), cancels. A riskless portfolio must earn the riskless rate \(r\), or there is an arbitrage, and that gives the Black–Scholes equation \(\Theta+\tfrac12\sigma^2S^2\Gamma+rS\Delta-rV=0\) with the final condition \(V(S,T)=(S-K)^+\). With \(x=\ln S\) and time reversed it becomes the heat equation, and its solution is \(V=S\,\Phi(d_1)-Ke^{-r\tau}\Phi(d_2)\), \(\tau=T-t\), the same as the discounted mean payoff for a stock that grows at \(r\) instead of \(\mu\).

The 3D view draws this surface over \(S\) and \(t\). Far from expiry it is smooth; as \(t\to T\) it sharpens into the kinked payoff, and the color, the delta, changes from 0 to 1 across a band that narrows like \(\sigma\sqrt\tau\).

The equation is a statement about hedging, and the right column tests it. A path of the stock is simulated with the real drift \(\mu\), and a seller of the call who received \(V(S_0,0)\) holds \(\Delta\) shares, rebalancing \(N\) times and keeping the rest in cash at rate \(r\). If rebalancing were continuous, the portfolio would end exactly at the payoff on every path. With \(N\) dates each step leaves an error of order \(\tfrac12\Gamma S^2\big((\Delta S/S)^2-\sigma^2h\big)\), these errors are nearly independent, and the final error has mean about zero and standard deviation close to Derman and Kamal's \(\sqrt{\pi/4}\,\sigma\mathcal V/\sqrt N\), with \(\mathcal V\) the vega. Change \(\mu\): the price and the error spread do not move.""",
 r"""ヨーロピアン・コールは、満期 \(T\) に行使価格 \(K\) で株を買う権利なので、\((S_T-K)^+\) を支払います。満期前の価格はある関数 \(V(S,t)\) で、\(dS=\mu S\,dt+\sigma S\,dW\) のもとで \(V(S_t,t)\) に伊藤の補題を使うと \(dV=\big(\Theta+\tfrac12\sigma^2S^2\Gamma\big)\,dt+\Delta\,dS\) となります。ここで \(\Delta=\partial V/\partial S\)、\(\Gamma=\partial^2V/\partial S^2\)、\(\Theta=\partial V/\partial t\) です。

試す：曲面上または断面上の金色の点をドラッグしてください。

オプション 1 単位を売り、株を \(\Delta\) 株買ったポートフォリオには \(dS\) の項がまったくありません。ランダムさも、それとともに期待収益率 \(\mu\) も打ち消されます。リスクのないポートフォリオは安全利子率 \(r\) を稼がなければならず、さもなければ裁定機会があります。これからブラック・ショールズ方程式 \(\Theta+\tfrac12\sigma^2S^2\Gamma+rS\Delta-rV=0\) と終端条件 \(V(S,T)=(S-K)^+\) が得られます。\(x=\ln S\) とおいて時間を反転すると熱方程式になり、解は \(V=S\,\Phi(d_1)-Ke^{-r\tau}\Phi(d_2)\)、\(\tau=T-t\) です。これは、株が \(\mu\) ではなく \(r\) で成長するときのペイオフの割引期待値と同じです。

3D 図はこの曲面を \(S\) と \(t\) の上に描きます。満期から遠いところでは滑らかで、\(t\to T\) につれて折れ曲がったペイオフへと鋭くなり、色、つまりデルタは、\(\sigma\sqrt\tau\) のように狭まる帯をはさんで 0 から 1 に変わります。

この方程式はヘッジについての主張で、右の列はそれを試します。株価の道を本当のドリフト \(\mu\) でシミュレーションし、\(V(S_0,0)\) を受け取ったコールの売り手が \(\Delta\) 株を保有して \(N\) 回組み替え、残りは利子率 \(r\) の現金でもちます。組み替えが連続的なら、ポートフォリオはどの道でもちょうどペイオフで終わります。\(N\) 回の組み替えでは、各ステップが \(\tfrac12\Gamma S^2\big((\Delta S/S)^2-\sigma^2h\big)\) 程度の誤差を残し、これらはほぼ独立なので、最終的な誤差は平均がほぼ 0 で、標準偏差はダーマンとカマルの \(\sqrt{\pi/4}\,\sigma\mathcal V/\sqrt N\) に近くなります。\(\mathcal V\) はベガです。\(\mu\) を変えても、価格も誤差の広がりも動きません。""",
 [('Black–Scholes equation','ブラック・ショールズ方程式',r"\Theta+\tfrac12\sigma^2S^2\,\Gamma+rS\,\Delta-rV=0"),
  ('Price of a call','コールの価格',r"V=S\,\Phi(d_1)-Ke^{-r\tau}\,\Phi(d_2)"),
  ('The two arguments','2 つの引数',r"d_{1,2}=\frac{\ln(S/K)+(r\pm\tfrac12\sigma^2)\tau}{\sigma\sqrt\tau}")],
 r"For \(S=K=100\), \(r=0.05\), \(\sigma=0.2\) and \(\tau=1\): \(d_1=0.35\), \(d_2=0.15\), \(\Phi(d_1)\approx0.6368\) and \(\Phi(d_2)\approx0.5596\). So \(V=63.68-95.12\times0.5596\approx10.45\), and the hedge holds \(\Delta\approx0.64\) shares. With the lab's defaults, \(r=0.03\) and \(\sigma=0.25\), the price is about \(11.35\) and the vega about \(38.7\); hedging 32 times gives an error spread near \(0.886\times0.25\times38.7/\sqrt{32}\approx1.52\).",
 r"\(S=K=100\)、\(r=0.05\)、\(\sigma=0.2\)、\(\tau=1\) のとき、\(d_1=0.35\)、\(d_2=0.15\)、\(\Phi(d_1)\approx0.6368\)、\(\Phi(d_2)\approx0.5596\) です。したがって \(V=63.68-95.12\times0.5596\approx10.45\) で、ヘッジでは \(\Delta\approx0.64\) 株を保有します。実験の初期値 \(r=0.03\)、\(\sigma=0.25\) では、価格は約 \(11.35\)、ベガは約 \(38.7\) で、32 回ヘッジすると誤差の広がりは \(0.886\times0.25\times38.7/\sqrt{32}\approx1.52\) 程度になります。",
 r"The model assumes constant volatility and interest rate, no transaction costs and trading at any time; real option markets show a volatility smile instead of one \(\sigma\). The surface's vertical scale is compressed to fit, and the stock path is drawn only while it stays between 20 and 220. The hedge-error histogram is not exactly normal: its tails are slightly heavier.",
 r"このモデルは、ボラティリティと利子率が一定で、取引費用がなく、いつでも取引できることを仮定しています。実際のオプション市場では、1 つの \(\sigma\) ではなくボラティリティ・スマイルが見られます。曲面の縦の縮尺は収まるように縮めていて、株価の道は 20 から 220 の間にあるあいだだけ描いています。ヘッジ誤差のヒストグラムは正確には正規分布ではなく、裾が少し重くなります。",
 r'Why does the expected return \(\mu\) of the stock not appear in the Black–Scholes price?',r'株の期待収益率 \(\mu\) がブラック・ショールズ価格に現れないのはなぜですか？',
 r"Holding \(\Delta\) shares against the option cancels the \(dS\) term, and \(\mu\) enters only through \(dS\). What remains is riskless and must earn \(r\). Any investor, optimistic or not, can replicate the option at the same cost, so its price cannot depend on beliefs about \(\mu\).",
 r"オプションに対して \(\Delta\) 株をもつと \(dS\) の項が打ち消され、\(\mu\) は \(dS\) を通してしか入ってきません。残る部分はリスクがなく、\(r\) を稼がなければなりません。楽観的であってもなくても、どの投資家も同じ費用でオプションを複製できるので、価格は \(\mu\) についての見通しによりえません。",
 [p('sigma',r'Volatility \(\sigma\)',r'ボラティリティ \(\sigma\)',0.05,0.8,0.01,0.25),p('r',r'Interest rate \(r\)',r'利子率 \(r\)',0,0.1,0.005,0.03),p('mu',r'Stock drift \(\mu\)',r'株のドリフト \(\mu\)',-0.2,0.4,0.01,0.1),p('spot',r'Stock price \(S\)',r'株価 \(S\)',40,180,1,100),p('t',r'Time \(t\)',r'時刻 \(t\)',0,0.95,0.01,0.5),p('k',r'Rebalances \(N=2^k\): \(k\)',r'組み替え回数 \(N=2^k\)：\(k\)',2,8,1,5),p('path','Path shown','表示する道',1,20,1,1)])])
