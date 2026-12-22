
# Addition by hand: Martingales (exec'd by build.py). Lab 1 is 3D.
add_expansion('martingales','Martingales: fair games, optional stopping and convergence','マルチンゲール：公平なゲーム、任意停止定理、収束定理',r"""A martingale is the mathematical form of a fair game. A sequence of integrable random variables \(X_0,X_1,\dots\), adapted to a filtration \(\mathcal F_n\) that records what is known at time \(n\), is a martingale when \(\mathbb E[X_{n+1}\mid\mathcal F_n]=X_n\): given the whole past, the expected next value is the present one.

Sums of independent mean-zero steps are martingales, and so are many quantities built from a process that are not sums at all: \(S_n^2-n\) for a fair \(\pm1\) walk, \((q/p)^{S_n}\) for a biased one, the fraction of red balls in Pólya's urn, a likelihood ratio under the null hypothesis, \(u(B_t)\) for Brownian motion \(B\) and a harmonic function \(u\).

A stopping time \(\tau\) is a random time whose occurrence can be decided from the information available at that time, such as the first visit to a set. The optional stopping theorem says that a fair game stays fair when you choose when to stop by such a rule, \(\mathbb E X_\tau=\mathbb E X_0\), provided some control holds: \(\tau\) bounded, or the stopped process \(X_{\tau\wedge n}\) bounded, or more generally uniformly integrable. With it one computes hitting probabilities and expected durations in a line or two, and the conditions are not a technicality: the doubling strategy wins with probability one and still has expected gain zero at every finite horizon.

Doob's convergence theorem says that a martingale bounded in \(L^1\) converges almost surely, so a bounded martingale cannot oscillate forever; its limit is random and carries the memory of the early steps. Martingales run through modern probability: Doob's maximal inequality, the Azuma and Hoeffding concentration bounds, the martingale central limit theorem, the stochastic integral, and the pricing of derivatives, where a price is an expectation under which discounted prices are martingales.

The experiments stop planar Brownian motion on leaving an annulus or a disc and read off exit probabilities and times from harmonic functions, watch optional stopping fail for the doubling strategy, and run Pólya's urn until each urn settles at its own Beta-distributed limit.""",r"""マルチンゲールは公平なゲームを数学の形にしたものです。時刻 \(n\) までにわかっていることを表すフィルトレーション \(\mathcal F_n\) に適合した可積分な確率変数の列 \(X_0,X_1,\dots\) は、\(\mathbb E[X_{n+1}\mid\mathcal F_n]=X_n\) を満たすときマルチンゲールといいます。過去をすべて知ったうえでの次の値の期待値が、いまの値に等しいということです。

平均 0 の独立な歩みの和はマルチンゲールで、和ではない多くの量もそうです。公平な \(\pm1\) 歩行の \(S_n^2-n\)、偏った歩行の \((q/p)^{S_n}\)、ポリアの壺の赤い球の割合、帰無仮説のもとでの尤度比、ブラウン運動 \(B\) と調和関数 \(u\) から作る \(u(B_t)\) などです。

停止時刻 \(\tau\) とは、起きたかどうかをその時点までの情報で判定できる確率的な時刻で、ある集合に初めて入る時刻がその例です。任意停止定理は、そのような規則でやめる時を選んでも公平なゲームは公平なままで \(\mathbb E X_\tau=\mathbb E X_0\) となる、と述べます。ただし何らかの制御が必要です。\(\tau\) が有界であるか、止めた過程 \(X_{\tau\wedge n}\) が有界であるか、より一般に一様可積分であることです。これを使うと、到達確率や平均の継続時間が 1 行か 2 行で計算できます。条件は単なる技術的なものではありません。倍賭け戦略は確率 1 で勝ちますが、どの有限の期限でも期待利得は 0 です。

ドゥーブの収束定理は、\(L^1\) で有界なマルチンゲールはほとんど確実に収束すると述べます。有界なマルチンゲールは振動し続けることができません。極限は確率的で、最初のほうの歩みの記憶をもっています。マルチンゲールは現代確率論のいたるところに現れます。ドゥーブの最大不等式、アズマとヘフディングの集中不等式、マルチンゲール中心極限定理、確率積分、そしてデリバティブの価格付けです。価格付けでは、割り引いた価格がマルチンゲールになる期待値として価格を求めます。

ここでの実験では、平面のブラウン運動を環状領域や円板から出たところで止めて調和関数から出口の確率と時間を読み取り、倍賭け戦略で任意停止定理が破れる様子を見て、ポリアの壺を走らせてそれぞれの壺がベータ分布に従う自分の極限に落ち着くのを見ます。""",'applications','Conditional expectation and independence; random walks and Markov chains; the Laplacian and harmonic functions in the plane; the Beta and binomial distributions','条件付き期待値と独立性、ランダムウォークとマルコフ連鎖、平面のラプラシアンと調和関数、ベータ分布と二項分布','R. Durrett · Probability: Theory and Examples, 5th edition (Cambridge)','https://services.math.duke.edu/~rtd/PTE/pte.html',[
L('mg-exit','1. Optional stopping in the plane: exit probabilities and exit times','1. 平面での任意停止：出口の確率と出るまでの時間',
 r"""Start a planar Brownian motion \(B_t\) at a point \(x_0\) of the annulus \(a<|x|<R\) and stop it at the time \(\tau\) it first touches one of the two circles. Which one does it hit first? Look for a function \(u\) that makes \(u(B_t)\) a martingale.

Try: Drag the gold starting point across the domain and watch the share of paths that reach the outer circle change.

By Itô's formula \(du(B_t)=\nabla u\cdot dB_t+\tfrac12\Delta u\,dt\), so any harmonic \(u\), one with \(\Delta u=0\), will do, and the radial harmonic functions in the plane are \(\alpha+\beta\log|x|\). Choose the one equal to 0 on the inner circle and 1 on the outer: \(u(x)=\log(|x|/a)/\log(R/a)\). The stopped martingale \(u(B_{t\wedge\tau})\) stays between 0 and 1, so optional stopping applies, and \(u(x_0)=\mathbb E\,u(B_\tau)=P(\text{outer circle first})\). The same argument works in any domain: the exit distribution of Brownian motion, the harmonic measure, solves the Dirichlet problem, which is Kakutani's probabilistic solution of it.

For the exit time use a function with constant Laplacian. In the disc \(|x|<R\), \(|B_t|^2-2t\) is a martingale, since \(\tfrac12\Delta|x|^2=2\) in two dimensions; stopping it gives \(\mathbb E|B_\tau|^2-2\,\mathbb E\tau=|x_0|^2\), and \(|B_\tau|=R\) yields \(\mathbb E\tau=(R^2-|x_0|^2)/2\). In \(d\) dimensions the 2 becomes \(d\).

The 3D view draws each path on the graph of \(u\) or of \(v=(R^2-|x|^2)/2\), so the height of a path is the martingale itself: it wanders, but on average it neither climbs nor falls. Drag the gold starting point across the domain and compare the share of paths that reach the outer circle with \(u(x_0)\). Let \(a\) shrink: \(u(x_0)\to1\), which is the statement that planar Brownian motion never hits a fixed point, although it comes arbitrarily close to every point.""",
 r"""平面のブラウン運動 \(B_t\) を環状領域 \(a<|x|<R\) の点 \(x_0\) から出発させ、2 つの円のどちらかに初めて触れる時刻 \(\tau\) で止めます。どちらに先に当たるでしょうか。\(u(B_t)\) をマルチンゲールにする関数 \(u\) を探します。

試す：金色の出発点を領域の中でドラッグし、外側の円に着く経路の割合が変わる様子を見てください。

伊藤の公式より \(du(B_t)=\nabla u\cdot dB_t+\tfrac12\Delta u\,dt\) なので、\(\Delta u=0\) を満たす調和関数ならどれでもよく、平面の動径方向の調和関数は \(\alpha+\beta\log|x|\) です。内側の円で 0、外側の円で 1 となるものを選ぶと \(u(x)=\log(|x|/a)/\log(R/a)\) です。止めたマルチンゲール \(u(B_{t\wedge\tau})\) は 0 と 1 の間にあるので任意停止定理が使え、\(u(x_0)=\mathbb E\,u(B_\tau)=P(\text{外側の円が先})\) となります。同じ議論はどんな領域でも使えます。ブラウン運動の出口の分布、つまり調和測度がディリクレ問題を解くというのが、角谷による確率論的な解法です。

出るまでの時間には、ラプラシアンが一定の関数を使います。円板 \(|x|<R\) では 2 次元で \(\tfrac12\Delta|x|^2=2\) なので \(|B_t|^2-2t\) がマルチンゲールで、止めると \(\mathbb E|B_\tau|^2-2\,\mathbb E\tau=|x_0|^2\) となり、\(|B_\tau|=R\) から \(\mathbb E\tau=(R^2-|x_0|^2)/2\) が得られます。\(d\) 次元では 2 が \(d\) になります。

3D 図では各経路を \(u\) または \(v=(R^2-|x|^2)/2\) のグラフの上に描いているので、経路の高さがマルチンゲールそのものです。高さはさまよいますが、平均すると上りも下りもしません。金色の出発点を領域の中でドラッグし、外側の円に着いた経路の割合を \(u(x_0)\) と比べてください。\(a\) を小さくすると \(u(x_0)\to1\) となります。平面のブラウン運動は、どの点にもいくらでも近づくのに、決まった 1 点には当たらないということです。""",
 [('Which circle comes first','どちらの円が先か',r"\begin{aligned}&u(x)=\frac{\log(|x|/a)}{\log(R/a)}\\&\Delta u=0\\&\quad\Rightarrow\ P_{x_0}(|B_\tau|=R)=u(x_0)\end{aligned}"),
  ('Mean exit time','出るまでの平均時間',r"\begin{aligned}&|B_t|^2-2t\ \text{martingale}\\&\quad\Rightarrow\ \mathbb E_{x_0}\tau=\frac{R^2-|x_0|^2}{2}\end{aligned}")],
 r"With \(a=0.5\), \(R=2\) and \(|x_0|=1\), \(u(x_0)=\log 2/\log 4=0.5\): the point midway in the logarithmic sense is a fair coin, although it is nearer the inner circle. In the disc of radius 2 a path started at the center leaves after \(\mathbb E\tau=2\) on average, and one started at \(|x_0|=1\) after \(1.5\).",
 r"\(a=0.5\)、\(R=2\)、\(|x_0|=1\) では \(u(x_0)=\log 2/\log 4=0.5\) です。この点は内側の円に近いのに、対数の意味での中点なので、どちらに着くかは五分五分です。半径 2 の円板では、中心から出発した経路は平均 \(\mathbb E\tau=2\) で出ていき、\(|x_0|=1\) から出発すると \(1.5\) です。",
 r"Optional stopping needs control: here the stopped martingales are bounded, so it holds. The paths are simulated with a small time step and stopped at the first step outside the domain, which detects each exit slightly late; the shares and means agree with the formulas within sampling error. The 3D heights for the disc are scaled to fit.",
 r"任意停止定理には制御が必要です。ここでは止めたマルチンゲールが有界なので成り立ちます。経路は小さな時間刻みでシミュレーションし、初めて領域の外に出た刻みで止めているので、出たことの検出はわずかに遅れます。割合と平均は標本誤差の範囲で公式と一致します。円板の 3D 図の高さは収まるように縮尺しています。",
 'Why does the probability of reaching the outer circle tend to 1 as the inner radius shrinks to 0?','内側の半径を 0 に近づけると、外側の円に着く確率が 1 に近づくのはなぜですか？',
 r"Because \(u(x_0)=\log(|x_0|/a)/\log(R/a)\) and both logarithms grow like \(\log(1/a)\), so their ratio tends to 1. Planar Brownian motion is neighborhood recurrent but does not hit points.",
 r"\(u(x_0)=\log(|x_0|/a)/\log(R/a)\) で、2 つの対数はどちらも \(\log(1/a)\) のように増えるので、比は 1 に近づきます。平面のブラウン運動は近傍再帰的ですが、点には当たりません。",
 [c('mode','Domain','領域',0,1,1,0,[['Annulus: which circle first','環状領域：どちらの円が先か'],['Disc: time to exit','円板：出るまでの時間']]),p('ri',r'Inner radius \(a\)',r'内側の半径 \(a\)',0.2,1.2,0.05,0.5),p('x0',r'Start \(x_0\): first coordinate',r'出発点 \(x_0\)：第 1 座標',-1.95,1.95,0.05,1),p('y0',r'Start \(x_0\): second coordinate',r'出発点 \(x_0\)：第 2 座標',-1.95,1.95,0.05,0.3),p('seed','Sample','標本',1,40,1,1)]),
L('mg-doubling','2. When optional stopping fails: the doubling strategy','2. 任意停止定理が破れるとき：倍賭け戦略',
 r"""Bet 1 on a fair coin. If you lose, bet 2; if you lose again, bet 4, doubling after every loss, and stop at the first win. Whenever the win comes, at round \(\tau\), it repays all the losses \(1+2+\dots+2^{\tau-2}=2^{\tau-1}-1\) and leaves exactly 1 over.

Try: The figure shows every possible history at once, with widths by probability; Play runs the rounds.

Since a fair coin comes up heads eventually with probability one, \(X_\tau=1\) almost surely. Yet the fortune \(X_k\) is a martingale, a sum of fair bets, and it starts at 0. Optional stopping would give \(\mathbb E X_\tau=0\), so it must fail here, and the experiment shows why.

Suppose the bankroll allows at most \(n\) rounds. Then the gambler stops at \(\tau\wedge n\), a bounded stopping time, the theorem applies, and indeed \(\mathbb E X_{\tau\wedge n}=(1-q^n)\cdot1-q^n(2^n-1)=1-(2q)^n\), which is exactly 0 when \(p=q=\tfrac12\). The rare ruin, with probability \(2^{-n}\), costs \(2^n-1\) and balances the near-certain gain.

As \(n\to\infty\) the loss is ever rarer and ever larger: \(X_{\tau\wedge n}\to1\) almost surely while \(\mathbb E X_{\tau\wedge n}=0\) for every \(n\), so the family is not uniformly integrable and the limit cannot be taken inside the expectation. The theorem needs \(\mathbb E\tau<\infty\) together with bounded increments, or a bounded stopped process, and the doubling strategy has bounded \(\mathbb E\tau=2\) but increments \(2^{k-1}\) that are not bounded. At a roulette table, where red wins with probability \(18/37\) or \(18/38\), \(2q>1\) and the expected result of a bounded doubling run is negative and grows in size with the bankroll.""",
 r"""公平なコインに 1 賭けます。負けたら 2 を、また負けたら 4 を賭け、負けるたびに倍にして、初めて勝ったところでやめます。勝ちが \(\tau\) 回目に来れば、それまでの損失 \(1+2+\dots+2^{\tau-2}=2^{\tau-1}-1\) を取り戻し、ちょうど 1 が残ります。

試す：図はありうる履歴をすべて同時に、確率に応じた太さで描いています。再生すると回が進みます。

公平なコインはいつか確率 1 で表を出すので、ほとんど確実に \(X_\tau=1\) です。しかし資産 \(X_k\) は公平な賭けの和なのでマルチンゲールで、0 から始まります。任意停止定理を使えば \(\mathbb E X_\tau=0\) となるはずなので、ここでは定理が破れているはずです。実験でその理由がわかります。

資金で賭けられるのが最大 \(n\) 回だとします。すると賭けをやめるのは有界な停止時刻 \(\tau\wedge n\) で、定理が使え、実際 \(\mathbb E X_{\tau\wedge n}=(1-q^n)\cdot1-q^n(2^n-1)=1-(2q)^n\) となり、\(p=q=\tfrac12\) ならちょうど 0 です。確率 \(2^{-n}\) のまれな破産で \(2^n-1\) を失い、ほぼ確実な勝ちと釣り合います。

\(n\to\infty\) とすると損失はますますまれに、ますます大きくなります。ほとんど確実に \(X_{\tau\wedge n}\to1\) なのに、どの \(n\) でも \(\mathbb E X_{\tau\wedge n}=0\) です。この族は一様可積分でなく、極限を期待値の中に入れられません。定理には、増分が有界で \(\mathbb E\tau<\infty\) であることか、止めた過程が有界であることが必要です。倍賭け戦略では \(\mathbb E\tau=2\) は有限ですが、増分 \(2^{k-1}\) が有界ではありません。赤が確率 \(18/37\) や \(18/38\) で勝つルーレットでは \(2q>1\) で、回数に上限のある倍賭けの期待値は負になり、資金が大きいほどその大きさも増えます。""",
 [('Mean with a finite bankroll','資金が有限のときの平均',r"\begin{aligned}\mathbb E X_{\tau\wedge n}&=(1-q^n)-q^n(2^n-1)\\&=1-(2q)^n\end{aligned}"),
  ('Limit of the fortune','資産の極限',r"X_{\tau\wedge n}\to X_\tau=1\ \text{a.s.}"),
  ('Mean for a fair coin','公平なコインでの平均',r"\mathbb E X_{\tau\wedge n}=0\ne1\quad(p=\tfrac12)")],
 r"With a fair coin and room for \(n=10\) rounds, the gambler wins 1 with probability \(1-2^{-10}\approx0.99902\) and loses \(1023\) with probability \(2^{-10}\approx0.00098\): \(0.99902-1023\times0.00098=0\). At European roulette, \(q=19/37\), the same run has mean \(1-(38/37)^{10}\approx-0.306\).",
 r"公平なコインで \(n=10\) 回まで賭けられるとき、確率 \(1-2^{-10}\approx0.99902\) で 1 勝ち、確率 \(2^{-10}\approx0.00098\) で \(1023\) 負けます。\(0.99902-1023\times0.00098=0\) です。ヨーロッパ式ルーレット（\(q=19/37\)）では、同じ賭け方の平均は \(1-(38/37)^{10}\approx-0.306\) です。",
 r"The conclusion \(X_\tau=1\) uses an unlimited bankroll and unlimited time; any real limit makes the stopping time bounded and the expected gain at most zero. The logarithmic vertical scale makes the doubling losses equally spaced.",
 r"\(X_\tau=1\) という結論は、無限の資金と無限の時間を前提にしています。現実の上限があれば停止時刻は有界になり、期待利得は 0 以下です。縦軸を対数目盛にしているので、倍々に増える損失が等間隔に並びます。",
 'Which hypothesis of the optional stopping theorem does the unlimited doubling strategy violate?','上限のない倍賭け戦略は、任意停止定理のどの仮定を破っていますか？',
 r"The stopped fortunes \(X_{\tau\wedge n}\) are not uniformly integrable: their negative parts, \(2^n-1\) with probability \(2^{-n}\), keep mass at infinity. Equivalently the stakes are unbounded, so \(\mathbb E\tau<\infty\) with bounded increments does not hold.",
 r"止めた資産 \(X_{\tau\wedge n}\) が一様可積分でありません。負の部分は確率 \(2^{-n}\) で \(2^n-1\) となり、無限遠に質量を残します。言いかえると賭け金が有界でないので、増分が有界で \(\mathbb E\tau<\infty\) という条件が成り立ちません。",
 [c('game','Game','賭け',0,2,1,0,[['Fair coin','公平なコイン'],['European roulette, red','ヨーロッパ式ルーレット、赤'],['American roulette, red','アメリカ式ルーレット、赤']]),p('n',r'Rounds the bankroll allows \(n\)',r'資金で賭けられる回数 \(n\)',1,20,1,10)]),
L('mg-polya','3. Pólya\'s urn: a martingale that converges to a random limit','3. ポリアの壺：確率的な極限に収束するマルチンゲール',
 r"""An urn holds \(r\) red and \(b\) blue balls. Draw one at random, put it back together with another of the same color, and repeat. After \(n\) draws there are \(r+b+n\) balls, and the red fraction \(X_n\) satisfies \(\mathbb E[X_{n+1}\mid X_n]=X_n\): with \(R\) red among \(N\), the fraction becomes \((R+1)/(N+1)\) with probability \(R/N\) and \(R/(N+1)\) otherwise, which averages to \(R/N\).

Try: Drag the slice to compare the histogram of \(X_n\) with the limit density, and press Run to watch the urns settle.

So \(X_n\) is a martingale with values in \([0,1]\), and Doob's convergence theorem says it converges almost surely. The paths in the experiment show it: each wanders early on and then freezes. What is striking is that the limit is not a constant. Success breeds success, so the first few draws push each urn toward its own long-run mix, and the limit \(X_\infty\) has the \(\mathrm{Beta}(r,b)\) distribution.

The reason is exchangeability: the probability of any particular sequence of draws with \(k\) reds in \(n\) depends only on \(k\), and equals \(B(r+k,b+n-k)/B(r,b)\), which is what one gets by first choosing \(p\) from \(\mathrm{Beta}(r,b)\) and then tossing a \(p\)-coin \(n\) times. By de Finetti's theorem the urn is exactly such a mixture, and the number of red draws is beta-binomial.

Starting from one ball of each color, every count \(0,\dots,n\) of red draws is equally likely and the limit is uniform. Being a martingale, \(X_n\) keeps the mean \(r/(r+b)\) at every \(n\), while its variance grows as \(\mathrm{Var}\,X_n=\mathrm{Var}\,X_\infty\cdot n/(n+r+b)\): the spread is decided early.""",
 r"""壺に赤い球が \(r\) 個、青い球が \(b\) 個入っています。1 個を無作為に取り出し、同じ色の球をもう 1 個添えて戻し、これを繰り返します。\(n\) 回取り出すと球は \(r+b+n\) 個になり、赤の割合 \(X_n\) は \(\mathbb E[X_{n+1}\mid X_n]=X_n\) を満たします。\(N\) 個のうち赤が \(R\) 個なら、確率 \(R/N\) で割合は \((R+1)/(N+1)\) に、それ以外は \(R/(N+1)\) になり、平均すると \(R/N\) です。

試す：断面をドラッグして \(X_n\) のヒストグラムを極限の密度と比べ、実行を押して壺が落ち着く様子を見てください。

したがって \(X_n\) は \([0,1]\) に値をとるマルチンゲールで、ドゥーブの収束定理によりほとんど確実に収束します。実験の経路がそれを示しています。どの経路も初めはさまよい、やがて動かなくなります。目を引くのは、極限が定数でないことです。成功が成功を呼ぶので、最初の数回の取り出しがそれぞれの壺を自分の長期的な配合へ押しやり、極限 \(X_\infty\) は \(\mathrm{Beta}(r,b)\) 分布に従います。

理由は交換可能性です。\(n\) 回のうち赤が \(k\) 回となる特定の取り出し方の確率は \(k\) だけによって \(B(r+k,b+n-k)/B(r,b)\) となり、これはまず \(\mathrm{Beta}(r,b)\) から \(p\) を選び、次に確率 \(p\) のコインを \(n\) 回投げたときの確率と同じです。デ・フィネッティの定理により壺はちょうどそのような混合で、赤の回数はベータ二項分布に従います。

各色 1 個から始めると、赤の回数 \(0,\dots,n\) はどれも同じ確率で、極限は一様分布です。マルチンゲールなので \(X_n\) はどの \(n\) でも平均 \(r/(r+b)\) を保ち、分散は \(\mathrm{Var}\,X_n=\mathrm{Var}\,X_\infty\cdot n/(n+r+b)\) と増えていきます。広がりは早い段階で決まるのです。""",
 [('Martingale property','マルチンゲールの性質',r"\mathbb E[X_{n+1}\mid\mathcal F_n]=X_n"),
  ('Random limit','確率的な極限',r"X_n\to X_\infty\sim\mathrm{Beta}(r,b)\ \text{a.s.}"),
  ('Variance','分散',r"\mathrm{Var}\,X_n=\frac{rb}{(r+b)^2(r+b+1)}\cdot\frac{n}{n+r+b}")],
 r"From \(r=2\) red and \(b=3\) blue the mean stays at \(0.4\) and the limit has variance \(6/(25\cdot6)=0.04\), a standard deviation of \(0.2\). After \(n=400\) draws the variance is already \(0.04\cdot400/405\approx0.0395\).",
 r"赤 \(r=2\) 個、青 \(b=3\) 個から始めると、平均は \(0.4\) のままで、極限の分散は \(6/(25\cdot6)=0.04\)、標準偏差は \(0.2\) です。\(n=400\) 回のあとで分散はすでに \(0.04\cdot400/405\approx0.0395\) です。",
 r"Each urn converges, but to its own limit: the convergence is almost sure, path by path, and the limit is a random variable rather than \(r/(r+b)\). Adding more than one ball per draw changes the Beta parameters but not the picture.",
 r"どの壺も収束しますが、極限は壺ごとに違います。収束は経路ごとのほとんど確実な収束で、極限は \(r/(r+b)\) ではなく確率変数です。1 回に 2 個以上の球を添えるとベータ分布の母数は変わりますが、様子は変わりません。",
 'Starting from one red and one blue ball, what is the probability that exactly 3 of the first 5 draws are red?','赤 1 個、青 1 個から始めるとき、最初の 5 回のうちちょうど 3 回が赤である確率はいくつですか？',
 r"\(1/6\). With one ball of each color the number of red draws in \(n\) draws is uniform on \(\{0,\dots,n\}\), so each of the six values has probability \(1/6\).",
 r"\(1/6\) です。各色 1 個から始めると、\(n\) 回のうちの赤の回数は \(\{0,\dots,n\}\) 上で一様なので、6 つの値はどれも確率 \(1/6\) です。",
 [p('r0',r'Red balls at the start \(r\)',r'はじめの赤い球 \(r\)',1,6,1,2),p('b0',r'Blue balls at the start \(b\)',r'はじめの青い球 \(b\)',1,6,1,3),p('n',r'Slice \(n\)',r'断面 \(n\)',1,400,1,400),p('seed','Sample','標本',1,40,1,1)])])
