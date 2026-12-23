# Addition by hand: mathematical biology, populations, epidemics and Turing patterns (exec'd by build.py). Lab 1 is 3D.
add_expansion('mathematical-biology','Mathematical biology: populations, epidemics and Turing patterns','数理生物学：個体群、感染症、チューリングパターン',
 r"""Mathematical biology writes down how living things grow, meet, infect and signal to one another, and asks what the equations force to happen. Three models carry most of its ideas.

Lotka and Volterra, in the 1920s, coupled a prey population that grows on its own to a predator population that grows only by eating it, \(\dot x=\alpha x-\beta xy\), \(\dot y=\delta xy-\gamma y\), and found that the two must oscillate, the predators a quarter of a cycle behind, round an equilibrium where each species exactly holds the other in check. The system conserves a quantity, so every cycle is closed; adding a ceiling to the prey turns the same quantity into a Lyapunov function and the cycles into a spiral that settles.

Kermack and McKendrick in 1927 divided a population into susceptible, infectious and removed people, \(\dot S=-\beta SI\), \(\dot I=\beta SI-\gamma I\), and showed that one number, the basic reproduction number \(R_0=\beta/\gamma\), decides whether an outbreak grows, that the epidemic stops before everyone is infected, at a final size fixed by \(z=1-e^{-R_0z}\), and that vaccinating a fraction \(1-1/R_0\) of the population prevents it altogether.

Turing in 1952 showed that diffusion, which smooths everything on its own, can destabilize a uniform mixture of two reacting chemicals when the inhibitor spreads faster than the activator, and that the instability picks out a band of wavelengths: spots and stripes with a spacing set by the chemistry, a candidate mechanism for the patterns on animal coats and the spacing of hair follicles and digits.

The common method is the one from dynamical systems: find the equilibria, linearize, read stability from the eigenvalues, then look for what the nonlinear terms conserve or dissipate. The experiments ride the predator and prey orbit on the surface of its conserved quantity, run an epidemic with vaccination against its final-size equation, and grow a Turing pattern from noise beside the dispersion relation that predicts its spacing.""",
 r"""数理生物学は、生き物が増え、出会い、感染し、互いに信号を送るしくみを式に書き、その式が何を必然的に起こすかを問います。その考え方の大部分は 3 つのモデルが担っています。

ロトカとヴォルテラは 1920 年代に、自分で増える被食者の個体群と、それを食べることでしか増えない捕食者の個体群を \(\dot x=\alpha x-\beta xy\)、\(\dot y=\delta xy-\gamma y\) と結びつけ、両者は必ず振動し、捕食者は 4 分の 1 周期遅れて、それぞれが互いをちょうど抑え合う平衡点のまわりを回ることを見いだしました。この系にはある量が保存されるので、どの周期軌道も閉じています。被食者に上限を加えると、同じ量がリャプノフ関数に変わり、周期軌道は落ち着くらせんに変わります。

カーマックとマッケンドリックは 1927 年に、集団を感受性者・感染者・除去者に分けて \(\dot S=-\beta SI\)、\(\dot I=\beta SI-\gamma I\) と書き、基本再生産数 \(R_0=\beta/\gamma\) というただ 1 つの数が流行の拡大を決めること、流行は全員が感染する前に止まり、その最終規模は \(z=1-e^{-R_0z}\) で決まること、集団の \(1-1/R_0\) にワクチンを接種すれば流行そのものを防げることを示しました。

チューリングは 1952 年に、それだけならすべてをならす拡散が、抑制因子が活性化因子より速く広がるとき、反応する 2 つの化学物質の一様な混合を不安定にしうること、そしてその不安定性がある帯域の波長を選び出すことを示しました。化学が決める間隔をもつ斑点や縞で、動物の毛皮の模様や毛包・指の間隔を生むしくみの候補です。

共通の方法は力学系の方法です。平衡点を見つけ、線形化し、固有値から安定性を読み取り、それから非線形項が何を保存し、何を散逸させるかを探します。ここでの実験では、捕食者と被食者の軌道を保存量の曲面に乗せてたどり、ワクチン接種のある流行を最終規模の方程式と並べて走らせ、チューリングパターンをノイズから成長させて、その間隔を予言する分散関係と並べます。""",
 'applications','Ordinary differential equations, phase planes and linearization at an equilibrium; eigenvalues of a 2 by 2 matrix; partial derivatives and the Fourier series of a periodic function','常微分方程式、相平面と平衡点での線形化、2 行 2 列の行列の固有値、偏微分と周期関数のフーリエ級数',
 'J. D. Murray · Mathematical Biology I: An Introduction, 3rd edition (Springer)','https://link.springer.com/book/10.1007/b98868',[
L('mbio-predator-prey','1. Predator and prey: cycles, a conserved quantity and a Lyapunov function','1. 捕食者と被食者：周期、保存量、リャプノフ関数',
 r"""Scale the populations so that the interaction coefficients are \(1\): prey \(x\) grow at rate \(\alpha\) and are eaten at rate \(xy\), predators \(y\) grow at rate \(xy\) and die at rate \(\gamma\), so \(\dot x=\alpha x-xy\), \(\dot y=xy-\gamma y\). The nullclines \(y=\alpha\) and \(x=\gamma\) cross at the coexistence equilibrium \((x_*,y_*)=(\gamma,\alpha)\), and the linearization there has matrix \(\begin{pmatrix}0&-\gamma\\\alpha&0\end{pmatrix}\) with eigenvalues \(\pm i\sqrt{\alpha\gamma}\): a center, which linear theory cannot classify, because the nonlinear terms might turn it into a slow spiral.

Try: Drag the gold bead, on the bowl or in the phase plane, to change the starting populations.

Lotka and Volterra's system settles the question by itself. Dividing the two equations gives \(dy/dx=y(x-\gamma)/x(\alpha-y)\), which separates, and \(H=x-\gamma\ln x+y-\alpha\ln y\) is constant along every solution. \(H\) is convex with its minimum at the equilibrium, so its level sets are closed curves round it and every orbit is periodic.

The 3D view draws \(H-H_*\) as a bowl over the quadrant: the orbit is a level loop, and its size depends only on the starting state. Small loops have period \(2\pi/\sqrt{\alpha\gamma}\), larger ones take longer, and over a cycle the averages of \(x\) and \(y\) are exactly \(\gamma\) and \(\alpha\) (integrate \(\dot y/y=x-\gamma\) over a period).

A model whose cycles are set by the initial condition is structurally fragile, and a small change of the equations destroys the family. Give the prey a carrying capacity, \(\dot x=\alpha x(1-x/K)-xy\): the equilibrium moves to \((\gamma,\alpha(1-\gamma/K))\), the trace of the Jacobian becomes \(-\alpha\gamma/K<0\), and the same kind of function \(V=(x-x_*\ln x)+(y-y_*\ln y)\) now decreases, \(\dot V=-(\alpha/K)(x-x_*)^2\le0\). By LaSalle's invariance principle every orbit with \(x,y>0\) spirals into the equilibrium: the bowl becomes a funnel.""",
 r"""相互作用の係数が \(1\) になるように個体数の単位を選びます。被食者 \(x\) は率 \(\alpha\) で増えて率 \(xy\) で食べられ、捕食者 \(y\) は率 \(xy\) で増えて率 \(\gamma\) で死ぬので、\(\dot x=\alpha x-xy\)、\(\dot y=xy-\gamma y\) です。ヌルクライン \(y=\alpha\) と \(x=\gamma\) は共存平衡点 \((x_*,y_*)=(\gamma,\alpha)\) で交わり、そこでの線形化の行列 \(\begin{pmatrix}0&-\gamma\\\alpha&0\end{pmatrix}\) の固有値は \(\pm i\sqrt{\alpha\gamma}\) です。これは中心で、線形理論では分類できません。非線形項がゆっくりしたらせんに変えるかもしれないからです。

試す：金色の玉を、お椀の上か相平面の中でドラッグして、最初の個体数を変えてください。

ロトカ・ヴォルテラ系はこの問いを自分で解決します。2 つの式を割ると変数分離できる \(dy/dx=y(x-\gamma)/x(\alpha-y)\) が得られ、\(H=x-\gamma\ln x+y-\alpha\ln y\) はどの解に沿っても一定です。\(H\) は凸で平衡点で最小になるので、その等高線は平衡点を囲む閉曲線で、どの軌道も周期的です。

3D 図は \(H-H_*\) を第 1 象限の上のお椀として描いています。軌道は等高線のループで、その大きさは出発点だけで決まります。小さなループの周期は \(2\pi/\sqrt{\alpha\gamma}\) で、大きなループほど長くかかり、1 周期にわたる \(x\) と \(y\) の平均はちょうど \(\gamma\) と \(\alpha\) です（\(\dot y/y=x-\gamma\) を 1 周期積分します）。

周期軌道が初期条件で決まるモデルは構造的にもろく、式を少し変えるとこの族は壊れます。被食者に環境収容力を与えて \(\dot x=\alpha x(1-x/K)-xy\) とすると、平衡点は \((\gamma,\alpha(1-\gamma/K))\) に動き、ヤコビ行列のトレースは \(-\alpha\gamma/K<0\) になり、同じ形の関数 \(V=(x-x_*\ln x)+(y-y_*\ln y)\) は今度は \(\dot V=-(\alpha/K)(x-x_*)^2\le0\) で減少します。ラサールの不変性原理により、\(x,y>0\) のどの軌道もらせんを描いて平衡点に入ります。お椀が漏斗になるのです。""",
 [('Predator and prey','捕食者と被食者',r"\begin{aligned}\dot x&=\alpha x-xy\\\dot y&=xy-\gamma y\end{aligned}"),
  ('Conserved quantity','保存量',r"H=x-\gamma\ln x+y-\alpha\ln y"),
  ('Eigenvalues at the equilibrium','平衡点での固有値',r"\lambda=\pm i\sqrt{\alpha\gamma}"),
  ('Decrease with a carrying capacity','環境収容力があるときの減少',r"\dot V=-\frac{\alpha}{K}(x-x_*)^2")],
 r"With \(\alpha=1\), \(\gamma=0.8\) the equilibrium is \((0.8,1)\) and small cycles have period \(2\pi/\sqrt{0.8}\approx7.02\); the cycle from \((2,1.6)\) is larger and takes about \(7.83\). With logistic prey and \(K=5\), \(y_*=0.84\), the trace is \(-0.16\), the determinant \(0.672\), and the eigenvalues are \(-0.08\pm0.816i\): each turn shrinks the distance from equilibrium by about \(e^{-2\pi(0.08)/0.816}\approx0.54\).",
 r"\(\alpha=1\)、\(\gamma=0.8\) のとき平衡点は \((0.8,1)\) で、小さな周期軌道の周期は \(2\pi/\sqrt{0.8}\approx7.02\) です。\((2,1.6)\) から出る周期軌道はもっと大きく、約 \(7.83\) かかります。被食者がロジスティック増殖して \(K=5\) のとき、\(y_*=0.84\)、トレースは \(-0.16\)、行列式は \(0.672\) で、固有値は \(-0.08\pm0.816i\) です。1 周ごとに平衡点からの距離は約 \(e^{-2\pi(0.08)/0.816}\approx0.54\) 倍に縮みます。",
 r"The populations here are scaled and continuous: real populations are integers, fluctuate at random, and can go extinct near the bottom of a cycle, which a deterministic model never does. The hare and lynx records of the Hudson's Bay Company are often quoted as Lotka–Volterra cycles, but the fit is loose and the hares cycle even where lynx are absent. The vertical scale of the bowl is capped near the axes, where \(H\) grows without bound.",
 r"ここでの個体数は単位を選び直した連続量です。実際の個体数は整数で、ランダムにゆらぎ、周期の底で絶滅することがありますが、決定論的なモデルでは決して起こりません。ハドソン湾会社のノウサギとオオヤマネコの記録はロトカ・ヴォルテラの周期の例としてよく引かれますが、当てはまりはゆるく、オオヤマネコがいない場所でもノウサギは周期的に変動します。お椀の高さは、\(H\) がいくらでも大きくなる軸の近くで頭打ちにしています。",
 'Why does killing predators and prey at the same small extra rate raise the average prey population in the Lotka–Volterra model?','ロトカ・ヴォルテラ模型で、捕食者と被食者を同じ小さな率で余分に取り除くと、被食者の平均個体数が増えるのはなぜですか？',
 r"Harvesting at rate \(h\) changes \(\alpha\) to \(\alpha-h\) and \(\gamma\) to \(\gamma+h\). The cycle averages equal the equilibrium \((\gamma+h,\alpha-h)\), so the average prey rises and the average predators fall. This is Volterra's principle, his explanation of the rise in predatory fish in the Adriatic when fishing stopped during the First World War.",
 r"率 \(h\) で取り除くと \(\alpha\) は \(\alpha-h\) に、\(\gamma\) は \(\gamma+h\) に変わります。1 周期の平均は平衡点 \((\gamma+h,\alpha-h)\) に等しいので、被食者の平均は増え、捕食者の平均は減ります。これがヴォルテラの原理で、第一次世界大戦中にアドリア海で漁が止まったときに捕食魚が増えたことを、彼はこれで説明しました。",
 [c('model','Model','モデル',0,1,1,0,[['Lotka–Volterra','ロトカ・ヴォルテラ'],['Logistic prey','ロジスティックな被食者']]),p('alpha',r'Prey growth rate \(\alpha\)',r'被食者の増殖率 \(\alpha\)',0.3,2,0.05,1),p('gamma',r'Predator death rate \(\gamma\)',r'捕食者の死亡率 \(\gamma\)',0.3,2,0.05,0.8),p('K',r'Prey carrying capacity \(K\)',r'被食者の環境収容力 \(K\)',2.5,20,0.5,5),p('x0',r'Initial prey \(x_0\)',r'被食者の初期値 \(x_0\)',0.1,4,0.05,2),p('y0',r'Initial predators \(y_0\)',r'捕食者の初期値 \(y_0\)',0.1,4,0.05,1.6)]),
L('mbio-sir','2. SIR epidemics: the reproduction number, the final size and herd immunity','2. SIR 流行モデル：再生産数、最終規模、集団免疫',
 r"""Split a closed population into fractions susceptible \(S\), infectious \(I\) and removed \(R\) (recovered and immune), with \(S+I+R=1\). Contacts between infectious and susceptible people produce infections at rate \(\beta SI\), and infectious people recover at rate \(\gamma=1/D\), where \(D\) is the mean infectious period: \(\dot S=-\beta SI\), \(\dot I=\beta SI-\gamma I\), \(\dot R=\gamma I\).

Try: Drag the gold point on the right to change \(R_0\); Play runs the epidemic day by day.

At the start almost everyone is susceptible and \(\dot I\approx(\beta-\gamma)I\), so an outbreak grows exactly when the basic reproduction number \(R_0=\beta/\gamma=\beta D\), the number of people one case infects in a fully susceptible population, exceeds \(1\), and then at the rate \((R_0-1)/D\). Infections cannot grow for ever, because each one uses up a susceptible person. \(\dot I\) changes sign when \(S=1/R_0\), which is the peak, and dividing the equations gives the invariant \(S+I-\ln S/R_0\), which fixes the height of the peak, \(I_{\max}=1-1/R_0-\ln R_0/R_0\) for a tiny seed.

Dividing \(\dot S\) by \(\dot R\) gives \(dS/dR=-R_0S\), so \(S=S_0e^{-R_0(R-R(0))}\); at the end \(I=0\), and the fraction \(z\) infected in the whole epidemic solves the final-size equation \(z=1-e^{-R_0z}\). It has a positive root exactly when \(R_0>1\), and that root is less than \(1\): the epidemic stops while some people are still susceptible, because infections run out of contacts, not out of people.

Vaccination moves a fraction \(p\) straight from \(S\) to \(R\). The effective reproduction number becomes \(R_0(1-p)\), the final size solves \(z=(1-p)(1-e^{-R_0z})\), and there is no epidemic at all once \(p\ge p_c=1-1/R_0\), the herd-immunity threshold: the immune protect the susceptible by breaking chains of transmission. An epidemic left to itself overshoots that threshold, infecting \(z>p_c\), because infections already under way at the peak go on producing cases.""",
 r"""閉じた集団を、感受性者 \(S\)、感染者 \(I\)、除去者 \(R\)（回復して免疫をもつ人）の割合に分け、\(S+I+R=1\) とします。感染者と感受性者の接触により率 \(\beta SI\) で感染が起こり、感染者は率 \(\gamma=1/D\) で回復します。\(D\) は平均の感染期間です。\(\dot S=-\beta SI\)、\(\dot I=\beta SI-\gamma I\)、\(\dot R=\gamma I\) です。

試す：右の金色の点をドラッグすると \(R_0\) が変わり、再生すると流行が 1 日ずつ進みます。

はじめはほぼ全員が感受性者なので \(\dot I\approx(\beta-\gamma)I\) で、流行が拡大するのは、基本再生産数 \(R_0=\beta/\gamma=\beta D\)、つまり全員が感受性者の集団で 1 人の感染者が感染させる人数が \(1\) を超えるときちょうどで、そのとき増加率は \((R_0-1)/D\) です。感染はいつまでも増え続けることはできません。感染するたびに感受性者が 1 人使われるからです。\(\dot I\) は \(S=1/R_0\) で符号を変え、そこが山です。式どうしを割ると不変量 \(S+I-\ln S/R_0\) が得られ、山の高さが決まります。ごくわずかな初期感染者では \(I_{\max}=1-1/R_0-\ln R_0/R_0\) です。

\(\dot S\) を \(\dot R\) で割ると \(dS/dR=-R_0S\) なので \(S=S_0e^{-R_0(R-R(0))}\) となり、最後には \(I=0\) なので、流行全体で感染した割合 \(z\) は最終規模の方程式 \(z=1-e^{-R_0z}\) を満たします。これが正の根をもつのは \(R_0>1\) のときちょうどで、その根は \(1\) より小さいのです。流行は感受性者が残っているうちに止まります。感染が尽きるのは人がいなくなるからではなく、接触がなくなるからです。

ワクチン接種は割合 \(p\) を \(S\) から \(R\) へ直接移します。実効再生産数は \(R_0(1-p)\) となり、最終規模は \(z=(1-p)(1-e^{-R_0z})\) を満たし、\(p\ge p_c=1-1/R_0\)、つまり集団免疫の閾値に達すると流行はまったく起こりません。免疫をもつ人が感染の連鎖を断ち切ることで、感受性者を守るのです。放っておいた流行はこの閾値を行き過ぎて \(z>p_c\) まで感染させます。山の時点ですでに進行中の感染が、さらに感染者を生み続けるからです。""",
 [('SIR equations','SIR 方程式',r"\begin{aligned}\dot S&=-\beta SI\\\dot I&=\beta SI-\gamma I\end{aligned}"),
  ('Basic reproduction number','基本再生産数',r"R_0=\frac{\beta}{\gamma}"),
  ('Final size','最終規模',r"z=(1-p)\big(1-e^{-R_0z}\big)"),
  ('Herd-immunity threshold','集団免疫の閾値',r"p_c=1-\frac1{R_0}")],
 r"For \(R_0=2.5\) and no vaccination the final-size equation gives \(z\approx0.893\): nearly nine people in ten are infected, although herd immunity needs only \(p_c=60\%\). The peak prevalence is \(1-0.4-0.4\ln2.5\approx0.233\). Vaccinating \(40\%\) gives \(R_0(1-p)=1.5\) and \(z\approx0.350\), about \(58\%\) of those left unvaccinated.",
 r"\(R_0=2.5\) でワクチンがないとき、最終規模の方程式は \(z\approx0.893\) を与えます。集団免疫に必要なのは \(p_c=60\%\) だけなのに、10 人に約 9 人が感染します。最大有病率は \(1-0.4-0.4\ln2.5\approx0.233\) です。\(40\%\) に接種すると \(R_0(1-p)=1.5\) となり、\(z\approx0.350\)、接種しなかった人の約 \(58\%\) です。",
 r"The model assumes homogeneous mixing, lifelong immunity, no births or deaths and a deterministic large population; real contact networks are clustered and heterogeneous, which usually lowers the final size for the same \(R_0\). The equations assume an exponentially distributed infectious period, which changes the timing of the epidemic but not \(R_0\), the final size or the threshold. The simulation starts with \(I(0)=10^{-4}\), so its final size sits a hair above the limiting value of the equation.",
 r"このモデルは、均一な混合、生涯続く免疫、出生や死亡のない集団、そして大きな決定論的集団を仮定しています。実際の接触ネットワークは群がっていて不均一で、同じ \(R_0\) でも最終規模はふつう小さくなります。式は感染期間が指数分布に従うと仮定しており、これは流行の時間経過を変えますが、\(R_0\)、最終規模、閾値は変えません。シミュレーションは \(I(0)=10^{-4}\) から始めるので、最終規模は方程式の極限値よりわずかに大きくなります。",
 r'Measles has a basic reproduction number of about \(15\). What fraction must be immune to stop its spread, and why is that so hard to reach?',r'はしかの \(R_0\) は約 15 です。流行を止めるには何割が免疫をもつ必要があり、それを達成するのはなぜ難しいのですか？',
 r"\(p_c=1-1/15\approx93\%\). A vaccine that protects \(97\%\) of recipients must reach about \(96\%\) of the population, and local pockets below the threshold can sustain outbreaks even when the national average is above it.",
 r"\(p_c=1-1/15\approx93\%\) です。接種した人の \(97\%\) を守るワクチンでは、人口の約 \(96\%\) に接種しなければなりません。全国平均が閾値を超えていても、閾値を下回る地域があれば、そこで流行が続きえます。",
 [p('R0',r'Basic reproduction number \(R_0\)',r'基本再生産数 \(R_0\)',0.5,6,0.05,2.5),p('D',r'Infectious period \(D\) (days)',r'感染期間 \(D\)（日）',3,14,0.5,7),p('p',r'Vaccinated fraction \(p\)',r'ワクチン接種率 \(p\)',0,0.95,0.01,0)]),
L('mbio-turing','3. Turing patterns: diffusion-driven instability and the spacing of spots','3. チューリングパターン：拡散が引き起こす不安定性と斑点の間隔',
 r"""Two chemicals react and diffuse in a tissue: \(u_t=\gamma f(u,v)+\nabla^2u\), \(v_t=\gamma g(u,v)+d\nabla^2v\), where \(d\) is the ratio of their diffusion coefficients and \(\gamma\) measures the size of the tissue against the reach of diffusion. Here the kinetics are Schnakenberg's, \(f=a-u+u^2v\), \(g=b-u^2v\) with \(a=0.1\), \(b=0.9\), so \(u\) is an activator that makes more of itself and \(v\) a substrate it consumes.

Try: Raise \(\gamma\) to fit more spots in the square, lower \(d\) towards \(d_c\) to watch the band close, and press Play to see the pattern grow.

The uniform state \(u_*=a+b=1\), \(v_*=b/(a+b)^2=0.9\) is stable without diffusion: the Jacobian \(J=\begin{pmatrix}0.8&1\\-1.8&-1\end{pmatrix}\) has trace \(-0.2<0\) and determinant \(1>0\). Turing's surprise is that diffusion can destabilize it. A disturbance \(e^{\sigma t+i\mathbf k\cdot\mathbf x}\) grows at the rate \(\sigma(k)\) given by the eigenvalues of \(\gamma J-k^2\operatorname{diag}(1,d)\). The trace stays negative, so instability needs \(\det(\gamma J-k^2D)<0\), where \(\det(\gamma J-k^2D)=dk^4-\gamma(df_u+g_v)k^2\) \(+\gamma^2\det J\) is a quadratic in \(k^2\) that dips below zero exactly when \(df_u+g_v>2\sqrt{d\det J}\). That needs \(d>1\), the inhibiting substrate spreading faster than the activator, short-range activation with long-range inhibition, and for these kinetics \(d>d_c\approx8.57\).

Then a band \(k_1<k<k_2\) grows, whose edges are the roots \(k_{1,2}^2\) of that quadratic, given above, and from random noise the fastest-growing wavenumber \(k_{\max}\) wins: the pattern has wavelength about \(2\pi/k_{\max}\), which scales as \(1/\sqrt\gamma\) and does not depend on the noise. The nonlinearity then saturates the growth and sorts the modes into a field of spots.

The simulation solves the equations on a \(64\times64\) periodic grid by splitting each step into the reaction, done point by point, and the diffusion, done exactly in Fourier space; the right panel compares the power spectrum of the finished pattern with the band.""",
 r"""2 つの化学物質が組織の中で反応し拡散します。\(u_t=\gamma f(u,v)+\nabla^2u\)、\(v_t=\gamma g(u,v)+d\nabla^2v\) で、\(d\) は拡散係数の比、\(\gamma\) は拡散の届く範囲に対する組織の大きさを表します。ここでの反応はシュナッケンベルクのもので、\(f=a-u+u^2v\)、\(g=b-u^2v\)、\(a=0.1\)、\(b=0.9\) です。\(u\) は自分自身を増やす活性化因子、\(v\) はそれが消費する基質です。

試す：\(\gamma\) を上げると正方形に入る斑点が増え、\(d\) を \(d_c\) に向けて下げると帯域が閉じていく様子が見え、再生すると模様が成長します。

一様状態 \(u_*=a+b=1\)、\(v_*=b/(a+b)^2=0.9\) は拡散がなければ安定です。ヤコビ行列 \(J=\begin{pmatrix}0.8&1\\-1.8&-1\end{pmatrix}\) のトレースは \(-0.2<0\)、行列式は \(1>0\) です。チューリングの驚きは、拡散がこれを不安定にしうることでした。ゆらぎ \(e^{\sigma t+i\mathbf k\cdot\mathbf x}\) は、\(\gamma J-k^2\operatorname{diag}(1,d)\) の固有値で決まる率 \(\sigma(k)\) で成長します。トレースは負のままなので、不安定になるには \(\det(\gamma J-k^2D)<0\) が必要です。\(\det(\gamma J-k^2D)=dk^4-\gamma(df_u+g_v)k^2\) \(+\gamma^2\det J\) は \(k^2\) の 2 次式で、\(df_u+g_v>2\sqrt{d\det J}\) のときちょうど 0 を下回ります。そのためには \(d>1\)、つまり抑制する基質が活性化因子より速く広がること、近距離の活性化と遠距離の抑制が必要で、この反応では \(d>d_c\approx8.57\) です。

すると帯域 \(k_1<k<k_2\) が成長します。その端は上に示したこの 2 次式の根 \(k_{1,2}^2\) です。ランダムなノイズからは最も速く成長する波数 \(k_{\max}\) が勝ち、模様の波長は約 \(2\pi/k_{\max}\) になります。これは \(1/\sqrt\gamma\) に比例し、ノイズにはよりません。その後、非線形性が成長を飽和させ、モードを斑点の並びに整理します。

シミュレーションは \(64\times64\) の周期的な格子の上で、各ステップを 1 点ずつ行う反応と、フーリエ空間で厳密に行う拡散に分けて方程式を解いています。右のパネルは、できあがった模様のパワースペクトルを帯域と比べています。""",
 [('Growth rate','成長率',r"\sigma(k):\ \det\big(\gamma J-k^2\operatorname{diag}(1,d)-\sigma I\big)=0"),
  ('Condition for instability','不安定になる条件',r"df_u+g_v>2\sqrt{d\det J}"),
  ('Edges of the band','帯域の端',r"\begin{aligned}&k_{1,2}^2=\\&\frac{\gamma\big[(df_u+g_v)\mp\sqrt{(df_u+g_v)^2-4d\det J}\big]}{2d}\end{aligned}")],
 r"For \(d=20\), \(df_u+g_v=15\) and \(\sqrt{225-80}\approx12.04\), so \(k^2\) lies between \(0.074\gamma\) and \(0.676\gamma\). With \(\gamma=3000\) the band is \(14.9<k<45.0\), the fastest mode has \(k_{\max}\approx26.7\), and the predicted wavelength is \(2\pi/26.7\approx0.236\), about four spots across the square. The spectrum of the simulated pattern peaks at a wavelength near \(0.24\).",
 r"\(d=20\) のとき \(df_u+g_v=15\)、\(\sqrt{225-80}\approx12.04\) なので、\(k^2\) は \(0.074\gamma\) と \(0.676\gamma\) の間にあります。\(\gamma=3000\) では帯域は \(14.9<k<45.0\) で、最も速いモードは \(k_{\max}\approx26.7\)、予測される波長は \(2\pi/26.7\approx0.236\) で、正方形の一辺に斑点が約 4 個並びます。シミュレーションで得た模様のスペクトルは波長 \(0.24\) 付近で最大になります。",
 r"Linear theory predicts the wavelength at onset, not the final arrangement: which spots or stripes survive, and their exact spacing, are decided by the nonlinear terms and can depend on the history. On a periodic square only wavenumbers \(2\pi\) times the length of an integer vector fit, so the measured wavelength is quantized. Whether real animal markings are made by a Turing mechanism is established only in a few cases, such as the stripes of zebrafish and the spacing of digits in the mouse limb.",
 r"線形理論が予言するのは不安定化の始まりでの波長で、最終的な配置ではありません。どの斑点や縞が生き残るか、その正確な間隔は非線形項で決まり、経過によることもあります。周期的な正方形には、整数ベクトルの長さの \(2\pi\) 倍の波数しか入らないので、実測の波長はとびとびになります。実際の動物の模様がチューリング機構で作られていることが確かめられているのは、ゼブラフィッシュの縞やマウスの肢の指の間隔など、わずかな例だけです。",
 'Why can a Turing pattern not form when the activator and the inhibitor diffuse at the same rate?','活性化因子と抑制因子が同じ速さで拡散するとき、チューリングパターンができないのはなぜですか？',
 r"With \(d=1\) the condition \(df_u+g_v>0\) becomes \(f_u+g_v>0\), that is \(\operatorname{tr}J>0\), which contradicts the stability of the uniform state. Equal diffusion just damps each mode by \(e^{-k^2t}\) on top of the stable kinetics.",
 r"\(d=1\) のとき、条件 \(df_u+g_v>0\) は \(f_u+g_v>0\)、つまり \(\operatorname{tr}J>0\) となり、一様状態の安定性と矛盾します。拡散が等しいと、安定な反応の上に各モードを \(e^{-k^2t}\) で減衰させるだけです。",
 [p('d',r'Diffusion ratio \(d=D_v/D_u\)',r'拡散係数の比 \(d=D_v/D_u\)',2,40,0.5,20),p('gam',r'Scale \(\gamma\)',r'スケール \(\gamma\)',1000,8000,100,3000),p('seed','Random seed','乱数のシード',1,9,1,1)])])
