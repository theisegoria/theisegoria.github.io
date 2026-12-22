
# Addition by hand: Poisson processes and queues (exec'd by build.py).
add_expansion('poisson-processes','Poisson processes and queues','ポアソン過程と待ち行列',r"""A Poisson process of rate \(\lambda\) is the mathematical model of events that arrive one at a time, independently, at a steady average rate: calls at an exchange, decays of a radioactive sample, customers at a counter, requests at a server. There are three equivalent definitions. The counts \(N(s,t]\) in disjoint intervals are independent and Poisson distributed with mean \(\lambda(t-s)\); or the gaps between arrivals are independent exponential variables with mean \(1/\lambda\); or, in a short interval \(h\), one arrival occurs with probability \(\lambda h+o(h)\) and two or more with probability \(o(h)\).

The exponential gaps make the process memoryless: whatever has happened, the time to the next arrival is again exponential with mean \(1/\lambda\). Two operations keep a process Poisson. Superposition of independent Poisson streams of rates \(\lambda_1,\lambda_2\) gives a Poisson stream of rate \(\lambda_1+\lambda_2\), and thinning, keeping each arrival independently with probability \(p\), gives a Poisson stream of rate \(p\lambda\), independent of the discarded one. Given that \(n\) arrivals fall in \([0,t]\), their times are distributed as \(n\) independent uniform points, sorted.

Queueing theory puts Poisson arrivals in front of servers. In Kendall's notation M/M/\(c\) means Poisson arrivals, exponential service and \(c\) servers; the number in the system is then a continuous-time Markov chain of birth–death type, with birth rate \(\lambda\) and death rate \(\mu\min(n,c)\). Its stationary law follows from detailed balance, \(\lambda\pi_n=\mu_{n+1}\pi_{n+1}\), and exists exactly when the traffic intensity \(\rho=\lambda/(c\mu)\) is below 1. Little's law \(L=\lambda W\), relating the mean number in a system to the mean time spent there, holds for any stationary queueing system whatever the distributions.

The experiments lay Poisson streams on a line to see exponential gaps, thinning, superposition and the inspection paradox, run an M/M/\(c\) queue against the Erlang C formula and Little's law, and solve the forward equations of birth–death chains to watch their laws relax to equilibrium.""",r"""率 \(\lambda\) のポアソン過程は、一定の平均の速さで 1 つずつ独立に起こる出来事のモデルです。交換機への呼び出し、放射性試料の崩壊、窓口に来る客、サーバーへの要求などです。同値な定義が 3 つあります。互いに素な区間での個数 \(N(s,t]\) は独立で、平均 \(\lambda(t-s)\) のポアソン分布に従う。あるいは、到着の間隔は平均 \(1/\lambda\) の独立な指数分布に従う。あるいは、短い区間 \(h\) で到着が 1 回起こる確率は \(\lambda h+o(h)\)、2 回以上起こる確率は \(o(h)\) である。

間隔が指数分布なので過程は無記憶です。何が起きていても、次の到着までの時間はやはり平均 \(1/\lambda\) の指数分布です。過程をポアソンのまま保つ操作が 2 つあります。率 \(\lambda_1,\lambda_2\) の独立なポアソン到着列の重ね合わせは率 \(\lambda_1+\lambda_2\) のポアソン到着列になり、各到着を独立に確率 \(p\) で残す間引きは率 \(p\lambda\) のポアソン到着列になり、捨てたほうとは独立です。\([0,t]\) に \(n\) 回の到着があったという条件のもとでは、到着時刻は \(n\) 個の独立な一様分布の点を並べたものと同じ分布です。

待ち行列理論はポアソン到着を窓口の前に置きます。ケンドールの記号で M/M/\(c\) は、ポアソン到着、指数分布のサービス、\(c\) 個の窓口を表します。このとき系内の客数は出生死滅型の連続時間マルコフ連鎖で、出生率は \(\lambda\)、死亡率は \(\mu\min(n,c)\) です。その定常分布は詳細つり合い \(\lambda\pi_n=\mu_{n+1}\pi_{n+1}\) から求まり、トラフィック密度 \(\rho=\lambda/(c\mu)\) が 1 より小さいときちょうど存在します。系内の平均客数と系内にいる平均時間を結ぶリトルの法則 \(L=\lambda W\) は、分布によらずどんな定常な待ち行列でも成り立ちます。

ここでの実験では、ポアソン到着列を直線上に並べて指数分布の間隔、間引き、重ね合わせ、検査のパラドックスを見て、M/M/\(c\) 待ち行列をアーランの C 式とリトルの法則に照らして動かし、出生死滅過程の前進方程式を解いて分布が平衡へ緩和する様子を見ます。""",'applications','Exponential, Poisson and geometric distributions; discrete-time Markov chains and stationary distributions; linear systems of differential equations','指数分布・ポアソン分布・幾何分布、離散時間マルコフ連鎖と定常分布、線形微分方程式系','R. G. Gallager · Discrete Stochastic Processes (MIT OpenCourseWare 6.262)','https://ocw.mit.edu/courses/6-262-discrete-stochastic-processes-spring-2011/',[
L('pp-arrivals','1. Arrivals on a line: exponential gaps, thinning, superposition and the inspection paradox','1. 直線上の到着：指数分布の間隔、間引き、重ね合わせ、検査のパラドックス',
 r"""Generate stream A by laying down independent exponential gaps of mean \(1/\lambda_A\), and stream B the same way with rate \(\lambda_B\). Merge them: the superposition is again a Poisson process, of rate \(\lambda_A+\lambda_B\), because the minimum of independent exponential clocks of rates \(\lambda_A\) and \(\lambda_B\) is exponential of rate \(\lambda_A+\lambda_B\), and each merged arrival comes from A with probability \(\lambda_A/(\lambda_A+\lambda_B)\), independently of the rest.

Try: Drag the gold inspection time along the timeline and watch the length of the gap that contains it.

Now thin the merged stream, keeping each arrival with probability \(p\) by an independent coin: the kept arrivals form a Poisson process of rate \(\Lambda=p(\lambda_A+\lambda_B)\). One way to see it is that a geometric number of exponential gaps, summed, is exponential again: \(\sum_{i=1}^{G}E_i\sim\mathrm{Exp}(p\lambda)\) when \(G\) is geometric with parameter \(p\). The left histogram confirms that the gaps of the kept stream have density \(\Lambda e^{-\Lambda x}\).

The inspection paradox appears when you ask a different question. Arrive at a fixed time \(t\) and look at the gap that contains it. Its length is not exponential with mean \(1/\Lambda\): a long gap covers more of the time line, so it is more likely to contain \(t\), in proportion to its length.

The covering gap has the length-biased density \(x\,\Lambda e^{-\Lambda x}/\mathbb E[\text{gap}]=\Lambda^2xe^{-\Lambda x}\), a Gamma(2) law with mean \(2/\Lambda\), twice the typical gap. This is why the bus you wait for seems to come from an unusually long interval. Split the covering gap at \(t\): the age (time since the last arrival) and the residual (time to the next) are independent exponentials of mean \(1/\Lambda\), so the residual alone is exactly the memoryless waiting time. Drag the gold inspection time along the timeline to see the covering gap, and compare the two histograms on the right.""",
 r"""平均 \(1/\lambda_A\) の独立な指数分布の間隔を並べて到着列 A を作り、率 \(\lambda_B\) で同じように到着列 B を作ります。2 つを合わせると、重ね合わせはやはり率 \(\lambda_A+\lambda_B\) のポアソン過程です。率 \(\lambda_A\) と \(\lambda_B\) の独立な指数分布の時計の最小値は率 \(\lambda_A+\lambda_B\) の指数分布で、合わせた到着のそれぞれは、ほかとは独立に確率 \(\lambda_A/(\lambda_A+\lambda_B)\) で A から来るからです。

試す：金色の観測時刻を時間軸に沿ってドラッグし、それを含む間隔の長さを見てください。

次に、合わせた到着列を間引きます。各到着を独立なコインで確率 \(p\) で残すと、残った到着は率 \(\Lambda=p(\lambda_A+\lambda_B)\) のポアソン過程になります。ひとつの見方は、幾何分布に従う個数の指数分布の間隔を足すと再び指数分布になる、ということです。\(G\) が母数 \(p\) の幾何分布なら \(\sum_{i=1}^{G}E_i\sim\mathrm{Exp}(p\lambda)\) です。左のヒストグラムは、残した到着列の間隔の密度が \(\Lambda e^{-\Lambda x}\) であることを確かめています。

検査のパラドックスは別の問いを立てると現れます。決まった時刻 \(t\) に来て、\(t\) を含む間隔を見ます。その長さは平均 \(1/\Lambda\) の指数分布ではありません。長い間隔ほど時間軸を多く覆うので、長さに比例して \(t\) を含みやすいのです。

\(t\) を含む間隔は長さで重みをつけた密度 \(x\,\Lambda e^{-\Lambda x}/\mathbb E[\text{間隔}]=\Lambda^2xe^{-\Lambda x}\) をもち、これは平均 \(2/\Lambda\) のガンマ（形状 2）分布で、典型的な間隔の 2 倍です。待っているバスがいつも特別に長い間隔から来るように感じるのはこのためです。\(t\) を含む間隔を \(t\) で分けると、経過時間（前の到着から）と残り時間（次の到着まで）は平均 \(1/\Lambda\) の独立な指数分布なので、残り時間だけを見るとまさに無記憶の待ち時間です。金色の観測時刻を時間軸に沿ってドラッグして \(t\) を含む間隔を見て、右の 2 つのヒストグラムを比べてください。""",
 [('Superposition','重ね合わせ',r"N_A+N_B\sim\mathrm{PP}(\lambda_A+\lambda_B)"),
  ('Thinning','間引き',r"\text{thinning}\sim\mathrm{PP}(p\lambda)"),
  ('Typical gap','典型的な間隔',r"f_{\text{gap}}(x)=\Lambda e^{-\Lambda x}"),
  ('Gap that covers t','t を含む間隔',r"\begin{aligned}f_{\text{covering gap}}(x)&=\Lambda^2xe^{-\Lambda x}\\\mathbb E&=\frac2\Lambda\end{aligned}")],
 r"With \(\lambda_A=1\), \(\lambda_B=0.5\) and \(p=0.6\), \(\Lambda=0.6\times1.5=0.9\): the mean gap is \(1/0.9\approx1.11\), but an inspector sees a gap of mean \(2/0.9\approx2.22\), and still waits on average only \(1.11\) for the next arrival.",
 r"\(\lambda_A=1\)、\(\lambda_B=0.5\)、\(p=0.6\) では \(\Lambda=0.6\times1.5=0.9\) です。平均の間隔は \(1/0.9\approx1.11\) ですが、観測者が見る間隔の平均は \(2/0.9\approx2.22\) で、それでも次の到着まで平均 \(1.11\) しか待ちません。",
 r"Thinning stays Poisson only when the coins are independent of the process; keeping every second arrival gives Erlang gaps, not exponential ones. The timeline shows thirty time units of a long run; the histograms use the whole run.",
 r"間引いてもポアソンのままなのは、コインが過程と独立なときだけです。1 つおきに残すと間隔はアーラン分布になり、指数分布になりません。時間軸は長い実行のうち 30 単位時間を示し、ヒストグラムは実行全体を使っています。",
 'Why is the gap containing a fixed time longer on average than a typical gap?','決まった時刻を含む間隔が、典型的な間隔より平均して長いのはなぜですか？',
 r"Long gaps cover more of the time axis, so a fixed time falls in a gap with probability proportional to its length. Weighting the exponential density by \(x\) gives \(\Lambda^2xe^{-\Lambda x}\), with mean \(2/\Lambda\).",
 r"長い間隔ほど時間軸を多く覆うので、決まった時刻がある間隔に入る確率はその長さに比例します。指数分布の密度に \(x\) の重みをつけると \(\Lambda^2xe^{-\Lambda x}\) となり、平均は \(2/\Lambda\) です。",
 [p('la',r'Rate of stream A \(\lambda_A\)',r'到着列 A の率 \(\lambda_A\)',0.1,3,0.1,1),p('lb',r'Rate of stream B \(\lambda_B\)',r'到着列 B の率 \(\lambda_B\)',0,3,0.1,0.5),p('p',r'Keep probability \(p\)',r'残す確率 \(p\)',0.05,1,0.05,0.6),p('t',r'Inspection time \(t\)',r'観測時刻 \(t\)',0,30,0.1,12.3),p('seed','Sample','標本',1,40,1,1)]),
L('pp-queue','2. M/M/1 and M/M/c queues: utilization, waiting and Little\'s law','2. M/M/1 と M/M/c 待ち行列：利用率、待ち時間、リトルの法則',
 r"""Customers arrive as a Poisson stream of rate \(\lambda\), wait in a single line and are served first come, first served by \(c\) identical servers, each taking an exponential time of mean \(1/\mu\). The number in the system \(N(t)\) is a birth–death chain with birth rate \(\lambda\) and death rate \(\mu\min(n,c)\): when \(n\le c\) everyone present is being served, and beyond that exactly \(c\) are.

Try: Press Run to watch the queue fill and drain; push \(\rho\) past 1 to see it grow without bound.

Detailed balance gives the stationary law. With offered load \(a=\lambda/\mu\) and utilization \(\rho=a/c\), \(\pi_n=\pi_0a^n/n!\) for \(n\le c\) and \(\pi_n=\pi_c\rho^{n-c}\) beyond, which can be normalized exactly when \(\rho<1\). The probability that an arriving customer has to wait is the Erlang C formula \(C(c,a)=\dfrac{a^c/(c!(1-\rho))}{\sum_{k<c}a^k/k!+a^c/(c!(1-\rho))}\), since Poisson arrivals see time averages (PASTA).

The mean queue length is \(L_q=C\rho/(1-\rho)\), the mean wait \(W_q=L_q/\lambda\), the mean time in the system \(W=W_q+1/\mu\), and the mean number in the system \(L=\lambda W\). For one server these collapse to \(L=\rho/(1-\rho)\) and \(W=1/(\mu-\lambda)\), and the factor \(1/(1-\rho)\) is the whole story of congestion: at 90% utilization the mean number present is 9, at 99% it is 99.

The last of those identities, Little's law \(L=\lambda W\), is far more general than the Erlang formulas. It holds for any system in equilibrium, any arrival and service distributions, any discipline, because the area under \(N(t)\) can be counted two ways: as time times the average number present, or as customers times the average time each spends. The experiment simulates the queue exactly and checks both: the time average of \(N\) against the Erlang value, and \(\hat\lambda\hat W\) against the time average of \(N\) on the same run.""",
 r"""客は率 \(\lambda\) のポアソン到着列として来て、1 列に並び、同じ \(c\) 個の窓口で先着順にサービスを受けます。サービス時間はそれぞれ平均 \(1/\mu\) の指数分布です。系内の客数 \(N(t)\) は、出生率 \(\lambda\)、死亡率 \(\mu\min(n,c)\) の出生死滅過程です。\(n\le c\) なら全員がサービスを受けていて、それを超えるとちょうど \(c\) 人がサービス中です。

試す：実行を押して待ち行列が増えたり減ったりする様子を見て、\(\rho\) を 1 より大きくすると際限なく増えていくのを見てください。

詳細つり合いから定常分布が得られます。呼量 \(a=\lambda/\mu\)、利用率 \(\rho=a/c\) として、\(n\le c\) で \(\pi_n=\pi_0a^n/n!\)、それより先は \(\pi_n=\pi_c\rho^{n-c}\) で、正規化できるのは \(\rho<1\) のときちょうどです。到着した客が待たされる確率はアーランの C 式 \(C(c,a)=\dfrac{a^c/(c!(1-\rho))}{\sum_{k<c}a^k/k!+a^c/(c!(1-\rho))}\) です。ポアソン到着は時間平均を見るからです（PASTA）。

平均の待ち行列の長さは \(L_q=C\rho/(1-\rho)\)、平均の待ち時間は \(W_q=L_q/\lambda\)、系内にいる平均時間は \(W=W_q+1/\mu\)、系内の平均客数は \(L=\lambda W\) です。窓口が 1 つなら \(L=\rho/(1-\rho)\)、\(W=1/(\mu-\lambda)\) となり、混雑のすべては因子 \(1/(1-\rho)\) にあります。利用率 90% で平均客数は 9、99% では 99 です。

最後の関係、リトルの法則 \(L=\lambda W\) はアーランの式よりずっと一般的です。平衡状態にあるどんな系でも、到着とサービスの分布やサービスの順序によらず成り立ちます。\(N(t)\) の下の面積を 2 通りに数えられるからです。時間と平均客数の積として、あるいは客の数と一人あたりの平均滞在時間の積としてです。実験では待ち行列を厳密にシミュレーションして両方を確かめます。\(N\) の時間平均をアーランの値と比べ、同じ実行で \(\hat\lambda\hat W\) を \(N\) の時間平均と比べます。""",
 [('Utilization','利用率',r"\rho=\frac{\lambda}{c\mu}"),
  ('Erlang C formula','アーランの C 式',r"C(c,a)=\frac{\frac{a^c}{c!(1-\rho)}}{\sum_{k=0}^{c-1}\frac{a^k}{k!}+\frac{a^c}{c!(1-\rho)}}"),
  ('Mean queue length','平均の待ち行列の長さ',r"L_q=\frac{C\rho}{1-\rho}"),
  ('Mean time in the system','系内にいる平均時間',r"W=\frac{L_q}{\lambda}+\frac1\mu"),
  ("Little's law",'リトルの法則',r"L=\lambda W")],
 r"With \(\lambda=2.4\), \(\mu=1\) and \(c=3\): \(a=2.4\), \(\rho=0.8\), \(C\approx0.647\), \(L_q\approx2.59\), \(W\approx2.08\) and \(L\approx4.99\). A single server three times as fast (\(\mu=3\)) has \(\rho=0.8\) too, \(L=4\) and \(W=1/(3-2.4)\approx1.67\): fewer customers in the system and a shorter stay, although its line is longer, \(L_q=3.2\) against \(2.59\).",
 r"\(\lambda=2.4\)、\(\mu=1\)、\(c=3\) では \(a=2.4\)、\(\rho=0.8\)、\(C\approx0.647\)、\(L_q\approx2.59\)、\(W\approx2.08\)、\(L\approx4.99\) です。3 倍速い窓口 1 つ（\(\mu=3\)）でも \(\rho=0.8\) で、\(L=4\)、\(W=1/(3-2.4)\approx1.67\) です。系内の客は少なく滞在も短くなりますが、列は \(L_q=3.2\) と、\(2.59\) より長くなります。",
 r"The Erlang formulas are stationary averages; a run that starts empty needs a warm-up, which is shaded and left out of the averages. Little's law needs only that the system is stable and the averages exist. The queue picture is schematic.",
 r"アーランの式は定常状態での平均です。空の状態から始める実行には立ち上がりの時間が必要で、そこは網掛けにして平均から除いています。リトルの法則に必要なのは、系が安定で平均が存在することだけです。待ち行列の図は模式図です。",
 'Why does the mean number in an M/M/1 queue blow up as the utilization approaches 1?','M/M/1 待ち行列の平均客数が、利用率が 1 に近づくと発散するのはなぜですか？',
 r"The stationary law is geometric, \(\pi_n=(1-\rho)\rho^n\), with mean \(\rho/(1-\rho)\). As \(\rho\to1\) the chain drifts down ever more weakly, so excursions away from 0 become longer and higher.",
 r"定常分布は幾何分布 \(\pi_n=(1-\rho)\rho^n\) で、平均は \(\rho/(1-\rho)\) です。\(\rho\to1\) では連鎖を下へ戻す力がますます弱くなるので、0 から離れる遠征が長く高くなります。",
 [p('lam',r'Arrival rate \(\lambda\)',r'到着率 \(\lambda\)',0.1,4,0.1,2.4),p('mu',r'Service rate per server \(\mu\)',r'窓口ごとのサービス率 \(\mu\)',0.2,3,0.1,1),p('c',r'Servers \(c\)',r'窓口の数 \(c\)',1,4,1,3),p('seed','Sample','標本',1,40,1,1)]),
L('pp-birthdeath','3. Continuous-time birth–death chains: the generator, detailed balance and the M/M/∞ queue','3. 連続時間の出生死滅過程：生成作用素、詳細つり合い、M/M/∞ 待ち行列',
 r"""A continuous-time Markov chain on \(\{0,1,2,\dots\}\) is described by its generator \(Q\): the off-diagonal entry \(q_{ij}\) is the rate of jumping from \(i\) to \(j\), and each row sums to zero. A birth–death chain jumps only to neighbors, up at rate \(\lambda_n\) and down at rate \(\mu_n\), so \(Q\) is tridiagonal.

Try: Drag the gold time slice across the picture.

The law \(p(t)\), with \(p_n(t)=P(N_t=n)\), solves the forward Kolmogorov equations \(p'=pQ\), that is \(p_n'=\lambda_{n-1}p_{n-1}+\mu_{n+1}p_{n+1}-(\lambda_n+\mu_n)p_n\): probability flows in from the two neighbors and out at the total rate. The experiment solves these equations numerically, truncated at 60 states, and shades \(p_n(t)\) over the \((t,n)\) plane.

A stationary law solves \(\pi Q=0\), and for a birth–death chain it satisfies the stronger detailed balance \(\lambda_n\pi_n=\mu_{n+1}\pi_{n+1}\): across each edge the flow up equals the flow down. Hence \(\pi_n=\pi_0\prod_{k<n}\lambda_k/\mu_{k+1}\), which exists exactly when the products are summable.

In the M/M/\(\infty\) queue every customer is served at once, so \(\lambda_n=\lambda\) and \(\mu_n=n\mu\), and detailed balance gives \(\pi_n=e^{-\rho}\rho^n/n!\), Poisson with \(\rho=\lambda/\mu\), for every \(\rho\). The transient law is explicit too: each customer present at time 0 is still there with probability \(e^{-\mu t}\), independently, and arrivals since then that are still present form a Poisson number with mean \(\rho(1-e^{-\mu t})\), so \(N_t\) is a binomial plus an independent Poisson, and the mean relaxes as \(\rho+(N_0-\rho)e^{-\mu t}\). The rings in the slice show this exact law on top of the numerical solution.

Switch to M/M/1, with \(\mu_n=\mu\): the stationary law is geometric when \(\rho<1\) and does not exist when \(\rho\ge1\), and relaxation slows dramatically as \(\rho\to1\).""",
 r"""\(\{0,1,2,\dots\}\) 上の連続時間マルコフ連鎖は生成作用素 \(Q\) で表されます。非対角成分 \(q_{ij}\) は \(i\) から \(j\) へ跳ぶ率で、各行の和は 0 です。出生死滅過程は隣にしか跳ばず、上へは率 \(\lambda_n\)、下へは率 \(\mu_n\) で跳ぶので、\(Q\) は三重対角です。

試す：金色の時刻の断面を図の上でドラッグしてください。

\(p_n(t)=P(N_t=n)\) を並べた分布 \(p(t)\) は前進コルモゴロフ方程式 \(p'=pQ\)、つまり \(p_n'=\lambda_{n-1}p_{n-1}+\mu_{n+1}p_{n+1}-(\lambda_n+\mu_n)p_n\) を満たします。確率は 2 つの隣から流れ込み、全体の率で流れ出ます。実験ではこの方程式を 60 状態で打ち切って数値的に解き、\(p_n(t)\) を \((t,n)\) 平面に濃淡で描きます。

定常分布は \(\pi Q=0\) を満たし、出生死滅過程ではさらに強い詳細つり合い \(\lambda_n\pi_n=\mu_{n+1}\pi_{n+1}\) を満たします。各辺で上への流れと下への流れが等しいのです。したがって \(\pi_n=\pi_0\prod_{k<n}\lambda_k/\mu_{k+1}\) で、積の和が有限のときちょうど存在します。

M/M/\(\infty\) 待ち行列ではどの客もすぐにサービスを受けるので \(\lambda_n=\lambda\)、\(\mu_n=n\mu\) で、詳細つり合いから、どんな \(\rho=\lambda/\mu\) でも \(\pi_n=e^{-\rho}\rho^n/n!\)、つまりポアソン分布が得られます。過渡的な分布も明示的です。時刻 0 にいた客はそれぞれ独立に確率 \(e^{-\mu t}\) でまだ残っていて、その後に来てまだ残っている客の数は平均 \(\rho(1-e^{-\mu t})\) のポアソン分布に従うので、\(N_t\) は二項分布と独立なポアソン分布の和で、平均は \(\rho+(N_0-\rho)e^{-\mu t}\) と緩和します。断面の輪は、この厳密な分布を数値解に重ねたものです。

\(\mu_n=\mu\) の M/M/1 に切り替えると、定常分布は \(\rho<1\) で幾何分布になり、\(\rho\ge1\) では存在せず、\(\rho\to1\) で緩和が極端に遅くなります。""",
 [('Forward equations','前進方程式',r"p'(t)=p(t)\,Q"),
  ('Generator','生成作用素',r"Q=\begin{pmatrix}-\lambda_0&\lambda_0&&\\ \mu_1&-(\lambda_1+\mu_1)&\lambda_1&\\ &\mu_2&-(\lambda_2+\mu_2)&\ddots\\ &&\ddots&\ddots\end{pmatrix}"),
  ('Detailed balance','詳細つり合い',r"\lambda_n\pi_n=\mu_{n+1}\pi_{n+1}"),
  ('Infinitely many servers','窓口が無限個のとき',r"\text{M/M/}\infty:\ \pi=\mathrm{Poisson}(\rho)")],
 r"With \(\lambda=4\), \(\mu=1\) and \(N_0=12\), the M/M/\(\infty\) queue has \(\rho=4\) and mean \(4+8e^{-t}\): about \(5.79\) at \(t=1.5\), and \(4.0004\) by \(t=10\). The stationary law is Poisson(4), with \(\pi_4=e^{-4}4^4/24\approx0.195\).",
 r"\(\lambda=4\)、\(\mu=1\)、\(N_0=12\) では M/M/\(\infty\) 待ち行列は \(\rho=4\) で、平均は \(4+8e^{-t}\) です。\(t=1.5\) で約 \(5.79\)、\(t=10\) では \(4.0004\) です。定常分布はポアソン(4) で、\(\pi_4=e^{-4}4^4/24\approx0.195\) です。",
 r"The numerical solution truncates the chain at 60 customers and forbids births there; for M/M/1 with \(\rho\ge1\) the truncated chain has a stationary law that the infinite chain does not. Detailed balance holds for every birth–death chain, but not for Markov chains in general.",
 r"数値解では連鎖を客 60 人で打ち切り、そこでの出生を禁じています。\(\rho\ge1\) の M/M/1 では、打ち切った連鎖には定常分布がありますが、無限の連鎖にはありません。詳細つり合いはすべての出生死滅過程で成り立ちますが、マルコフ連鎖一般では成り立ちません。",
 'Why is the stationary number in an M/M/∞ queue Poisson whatever the load?','M/M/∞ 待ち行列の定常状態での客数が、負荷によらずポアソン分布になるのはなぜですか？',
 r"Detailed balance gives \(\pi_{n+1}/\pi_n=\lambda/((n+1)\mu)=\rho/(n+1)\), the ratio of consecutive Poisson\((\rho)\) probabilities. Equivalently, customers never interact, so those present form a thinned Poisson stream.",
 r"詳細つり合いから \(\pi_{n+1}/\pi_n=\lambda/((n+1)\mu)=\rho/(n+1)\) となり、これはポアソン\((\rho)\) 分布の隣り合う確率の比です。言いかえると、客どうしは互いに影響しないので、いる客は間引かれたポアソン到着列になります。",
 [c('mode','Chain','連鎖',0,1,1,0,[['M/M/∞','M/M/∞'],['M/M/1','M/M/1']]),p('lam',r'Birth rate \(\lambda\)',r'出生率 \(\lambda\)',0.2,8,0.2,4),p('mu',r'Service rate \(\mu\)',r'サービス率 \(\mu\)',0.5,3,0.1,1),p('n0',r'Start \(N_0\)',r'初期値 \(N_0\)',0,25,1,12),p('t',r'Time slice \(t\)',r'時刻の断面 \(t\)',0,10,0.05,1.5)])])
