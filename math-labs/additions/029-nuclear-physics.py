# Addition by hand: nuclear physics (exec'd by build.py after batch-six.py).
extra_sources['binding-energy']=('Meng Wang et al. · The AME 2020 atomic mass evaluation (II), Chinese Phys. C 45 (2021)','https://doi.org/10.1088/1674-1137/abddaf')
extra_sources['alpha-tunnelling']=('George Gamow · Zur Quantentheorie des Atomkernes, Z. Phys. 51 (1928)','https://doi.org/10.1007/BF01343196')
add_expansion('nuclear-physics','Nuclear physics: binding, decay and tunneling','原子核物理：結合、崩壊、トンネル効果','A nucleus is a drop of protons and neutrons held by a short-range force and pushed apart by the protons’ charge. Five terms of a liquid-drop formula account for almost all of its binding energy, explain why iron sits at the bottom of the energy valley and mark where nuclei stop existing. Unstable nuclei decay at random, yet chains of them settle into predictable equilibria. And alpha decay, whose half-lives range from microseconds to billions of years, is quantum tunneling through a Coulomb barrier.','原子核は、短距離の力で保たれ、陽子の電荷で押し離される陽子と中性子の滴です。液滴の式の五つの項で結合エネルギーのほとんどが説明でき、鉄がエネルギーの谷の底にある理由も、原子核が存在できなくなる境界もわかります。不安定な原子核は無作為に崩壊しますが、その連鎖は予測できる平衡に落ち着きます。そして半減期がマイクロ秒から数十億年にわたるアルファ崩壊は、クーロン障壁を抜ける量子トンネル効果です。','physics','Quantum mechanics, exponential decay and electrostatics','量子力学、指数関数的な減衰、静電気学','Kenneth S. Krane · Introductory Nuclear Physics (Wiley, 1988)','https://archive.org/details/introductorynucl0000kran',[
L('binding-energy','1. The liquid drop and the valley of stability','1. 液滴と安定の谷',
 r"""The binding energy B of a nucleus is the energy needed to pull it apart into free protons and neutrons. Treat the nucleus as a drop of incompressible nuclear fluid and B follows from five terms: a volume term, because each nucleon is bound only to its neighbors; a surface term, because nucleons on the surface have fewer neighbors; the Coulomb repulsion of the protons; an asymmetry term, because the Pauli principle makes unequal numbers of protons and neutrons cost energy; and a small pairing term.

Try: Drag across the chart to see any nucleus’s terms.

Together they draw the whole chart of nuclides: a narrow valley of stable nuclei, bending towards extra neutrons as the protons’ repulsion grows, bounded by drip lines.""",
 r"""原子核の結合エネルギー B は、それをばらばらの陽子と中性子に引き離すのに必要なエネルギーです。原子核を圧縮できない核の流体の滴とみなすと、B は五つの項から得られます。各核子は隣の核子とだけ結びつくので体積項、表面の核子は隣が少ないので表面項、陽子どうしのクーロン反発、パウリの原理のため陽子と中性子の数が違うとエネルギーがかかるので非対称項、そして小さな対の項です。

試す：図表の上をドラッグして、どの原子核の項でも見てください。

これらが合わさって核図表全体を描きます。安定な原子核の細い谷は、陽子の反発が強まるにつれて中性子の多い方へ曲がり、ドリップ線で囲まれています。""",
 [('Binding energy','結合エネルギー',r"\begin{aligned}B(A,Z)={}&a_VA-a_SA^{2/3}-a_C\frac{Z(Z-1)}{A^{1/3}}\\&{}-a_A\frac{(A-2Z)^2}{A}\pm\frac{a_P}{\sqrt A}\end{aligned}"),
  ('Coefficients','係数',r"\begin{aligned}a_V&=15.75,&\quad\ a_S&=17.8\\\ a_C&=0.711,&\quad\ a_A&=23.7\\\ a_P&=11.18\ \mathrm{MeV}\end{aligned}")],
 r'For uranium‑238 the volume term gives 3748.5 MeV, the surface takes 683.6, the Coulomb repulsion of 92 protons 960.5, the excess of 54 neutrons 290.4, and pairing adds 0.7: \(B=1814.7\) MeV, against the measured 1801.7, a difference of 0.7%. Per nucleon that is 7.62 MeV, well below iron‑56’s 8.85 (measured 8.79), so splitting uranium into two medium nuclei releases about 1 MeV per nucleon, roughly 200 MeV per fission. The same formula gives uranium‑238 an alpha-decay energy \(Q_\alpha=4.34\) MeV; the measured value is 4.27.',
 r'ウラン 238 では、体積項が 3748.5 MeV を与え、表面が 683.6、92 個の陽子のクーロン反発が 960.5、54 個の過剰な中性子が 290.4 を差し引き、対の項が 0.7 を加えます。\(B=1814.7\) MeV で、測定値 1801.7 との差は 0.7% です。核子あたりでは 7.62 MeV で、鉄 56 の 8.85（測定値 8.79）よりずっと小さいので、ウランを中くらいの二つの原子核に分けると核子あたり約 1 MeV、核分裂一回あたり約 200 MeV が放出されます。同じ式はウラン 238 のアルファ崩壊のエネルギーを \(Q_\alpha=4.34\) MeV と与え、測定値は 4.27 です。',
 r'The liquid drop knows nothing of shells: nuclei with 2, 8, 20, 28, 50, 82 or 126 protons or neutrons are bound more tightly than it predicts, by up to about 10 MeV, and those magic numbers explain why lead‑208 is so stable. It also fails for the lightest nuclei, where a few nucleons hardly form a drop (helium‑4 is bound far more strongly than the formula says). The coefficients are one common fit; others differ by a few per cent. The drip lines drawn here are where the formula’s last neutron or proton becomes unbound, and the real ones differ in detail.',
 r'液滴は殻を何も知りません。陽子や中性子が 2、8、20、28、50、82、126 個の原子核は予想より最大で約 10 MeV 強く束縛されていて、この魔法数が鉛 208 がとても安定な理由です。また最も軽い原子核にも合いません。数個の核子ではほとんど滴にならないからです（ヘリウム 4 は式よりはるかに強く束縛されています）。係数はよく使われる一つのあてはめで、他のものは数パーセント違います。ここに描いたドリップ線は、式で最後の中性子や陽子が束縛されなくなる所で、本当の線は細部で違います。',
 'Why do heavy stable nuclei have more neutrons than protons, when the asymmetry term favors equal numbers?','非対称項は同数を好むのに、なぜ重い安定な原子核は陽子より中性子が多いのですか？',
 r'Because the Coulomb energy grows as \(Z^2/A^{1/3}\) while the asymmetry penalty grows only as \((N-Z)^2/A\). Minimizing the sum over \(Z\) at fixed \(A\) gives \(Z_0=A/(2+0.0150A^{2/3})\) approximately, close to \(A/2\) for light nuclei but only about 0.40\(A\) at \(A=208\). Each proton swapped for a neutron saves more repulsion than the asymmetry costs, until the two rates balance.',
 r'クーロンエネルギーは \(Z^2/A^{1/3}\) のように増えますが、非対称のペナルティは \((N-Z)^2/A\) のようにしか増えないからです。\(A\) を固定して和を \(Z\) について最小にすると、およそ \(Z_0=A/(2+0.0150A^{2/3})\) となり、軽い原子核では \(A/2\) に近いのですが、\(A=208\) では約 0.40\(A\) にすぎません。陽子を中性子に一つ替えるたびに、非対称の損よりも多くの反発が減り、それが二つの率がつり合うまで続きます。',
 [p('Z','Protons Z','陽子数 Z',1,110,1,26),p('N','Neutrons N','中性子数 N',0,165,1,30)]),
L('decay-chain','2. Decay chains and radioactive equilibrium','2. 崩壊系列と放射平衡',
 r"""Each unstable nucleus has a fixed probability per unit time of decaying, independent of its age, so a large sample decays exponentially even though no single atom’s moment can be predicted. When the product is itself radioactive, the amounts follow Bateman’s equations: the daughter is fed by the parent and drained by its own decay.

Try: Set the two half-lives, press Play to watch 900 atoms decay one at a time, and compare their counts with the exact curves.

Its amount rises, peaks, and then, if it is shorter-lived than its parent, settles into equilibrium, decaying in step with the parent at a fixed ratio of activities.""",
 r"""不安定な原子核はどれも、年齢によらない一定の単位時間あたりの崩壊確率をもつので、一つの原子の崩壊の瞬間は予測できなくても、大きな試料は指数関数的に崩壊します。生成物自体も放射性なら、量はベイトマンの方程式に従います。娘は親から補給され、自分の崩壊で減ります。

試す：二つの半減期を決め、再生を押して 900 個の原子が一つずつ崩壊するのを見て、その数を厳密な曲線と比べてください。

その量は増えて最大に達し、その後、親より寿命が短ければ平衡に落ち着き、一定の放射能比で親と歩調を合わせて崩壊します。""",
 [('Parent','親核種',r"\frac{dN_A}{dt}=-\lambda_AN_A"),
  ('Daughter','娘核種',r"\frac{dN_B}{dt}=\lambda_AN_A-\lambda_BN_B"),
  ("Bateman's solution",'ベイトマンの解',r"N_B(t)=\frac{\lambda_A}{\lambda_B-\lambda_A}\big(e^{-\lambda_At}-e^{-\lambda_Bt}\big)N_A(0)"),
  ('Decay constant','崩壊定数',r"\lambda=\frac{\ln2}{t_{1/2}}")],
 r'Molybdenum‑99 (half-life 65.94 h) decays to technetium‑99m (6.007 h), the most widely used isotope in medical imaging. Starting from pure molybdenum, the technetium peaks after \(\ln(\lambda_B/\lambda_A)/(\lambda_B-\lambda_A)=22.8\) h, when it is 7.2% of the original number of atoms, so hospitals milk their generators about once a day. From then on the technetium’s activity is \(\lambda_B/(\lambda_B-\lambda_A)=1.100\) times the molybdenum’s: transient equilibrium.',
 r'モリブデン 99（半減期 65.94 h）は、医療画像で最も広く使われる同位体テクネチウム 99m（6.007 h）に崩壊します。純粋なモリブデンから始めると、テクネチウムは \(\ln(\lambda_B/\lambda_A)/(\lambda_B-\lambda_A)=22.8\) h 後に最大となり、そのとき元の原子数の 7.2% です。だから病院はジェネレータからほぼ一日に一回テクネチウムを取り出します。それ以降テクネチウムの放射能はモリブデンの \(\lambda_B/(\lambda_B-\lambda_A)=1.100\) 倍で、これが過渡平衡です。',
 r'The chain here has two radioactive members and a stable end; real chains such as uranium‑238’s have fourteen steps and branch, and Bateman’s solution extends to any length. In the molybdenum example about 12% of decays bypass technetium‑99m, which lowers its amount by that fraction. The 900 atoms are simulated with exact random decay times, so their counts scatter about the curves by roughly the square root of the number.',
 r'ここでの系列は放射性の二つの成員と安定な終点からなります。ウラン 238 の系列のような実際の系列は十四段で枝分かれもしますが、ベイトマンの解はどんな長さにも拡張できます。モリブデンの例では崩壊の約 12% がテクネチウム 99m を経由しないので、その分だけ量が減ります。900 個の原子は厳密に無作為な崩壊時刻で模擬しているので、その数は曲線のまわりにおよそ個数の平方根ほど散らばります。',
 'Why does secular equilibrium make the daughter’s activity equal to the parent’s?','永続平衡では、なぜ娘の放射能が親の放射能に等しくなるのですか？',
 r'In equilibrium the daughter’s amount is steady, so it is produced as fast as it decays: \(\lambda_AN_A=\lambda_BN_B\), which says the two activities are equal. This only works when the parent changes negligibly over the daughter’s lifetime. In transient equilibrium the parent is visibly declining, the daughter lags behind it, and the ratio becomes \(\lambda_B/(\lambda_B-\lambda_A)\), slightly above one.',
 r'平衡では娘の量は一定なので、崩壊するのと同じ速さで作られます。\(\lambda_AN_A=\lambda_BN_B\) で、これは二つの放射能が等しいということです。これは娘の寿命の間に親がほとんど変わらないときにだけ成り立ちます。過渡平衡では親ははっきり減っていき、娘はそれに遅れてついていき、比は 1 よりわずかに大きい \(\lambda_B/(\lambda_B-\lambda_A)\) になります。',
 [p('lA','log₁₀ parent half-life (h)','log₁₀ 親の半減期（h）',-1,4,0.01,1.82),p('lB','log₁₀ daughter half-life (h)','log₁₀ 娘の半減期（h）',-1,4,0.01,0.78)]),
L('alpha-tunnelling','3. Alpha decay by tunneling','3. トンネル効果によるアルファ崩壊',
 r"""An alpha particle inside a heavy nucleus has positive energy Q, yet it is trapped behind a Coulomb barrier six or seven times higher. Classically it could never leave. Quantum mechanically its wavefunction leaks through, and the probability of getting out on each attempt is the Gamow factor e^(−G), where G is an integral of the momentum it would need under the barrier.

Try: Drag Q on either figure.

Multiply by the number of times per second it strikes the wall and you have the decay rate. Because Q enters G under a square root in an exponent, a factor of two in Q changes the half-life by more than twenty orders of magnitude, which is the Geiger–Nuttall law of 1911.""",
 r"""重い原子核の中のアルファ粒子は正のエネルギー Q をもちますが、その六、七倍も高いクーロン障壁の向こうに閉じ込められています。古典的には決して外へ出られません。量子力学ではその波動関数がしみ出し、一回の試みで外へ出る確率はガモフ因子 e^(−G) です。G は障壁の下で必要になる運動量の積分です。

試す：どちらかの図で Q をドラッグしてください。

それに毎秒壁に当たる回数を掛ければ崩壊率になります。Q は指数の中の平方根に入っているので、Q が二倍違うと半減期は二十桁以上変わります。これが 1911 年のガイガー・ヌッタルの法則です。""",
 [('Gamow exponent','ガモフ指数',r"\begin{aligned}G&=\frac{2}{\hbar}\int_R^{b}\!\sqrt{2\mu\,(V(r)-Q)}\,dr\\&=\frac{2\sqrt{2\mu Q}}{\hbar}\,b\Big[\arccos\sqrt{\tfrac Rb}\\&\quad\quad{}-\sqrt{\tfrac Rb\big(1-\tfrac Rb\big)}\Big]\end{aligned}"),
  ('Outer turning point','外側の折り返し点',r"b=\frac{2Z_de^2}{4\pi\varepsilon_0Q}"),
  ('Half-life','半減期',r"t_{1/2}=\frac{\ln2}{f\,e^{-G}}")],
 r'For uranium‑238, \(Q=4.270\) MeV and the daughter thorium has \(Z_d=90\). With \(R=1.2(A_d^{1/3}+4^{1/3})=9.30\) fm the barrier top is 27.9 MeV, and the alpha must tunnel out to \(b=60.7\) fm, giving \(G=88.0\) and a probability \(e^{-G}=6.1\times10^{-39}\) per attempt. Bouncing \(7.8\times10^{20}\) times a second, it escapes after \(4.6\times10^9\) years on average; the measured half-life is \(4.47\times10^9\) years. Polonium‑212, with \(Q=8.954\) MeV, has \(G=32.3\) and a predicted half-life of 0.063 µs, against 0.30 µs measured.',
 r'ウラン 238 では \(Q=4.270\) MeV で、娘のトリウムは \(Z_d=90\) です。\(R=1.2(A_d^{1/3}+4^{1/3})=9.30\) fm とすると障壁の頂上は 27.9 MeV で、アルファ粒子は \(b=60.7\) fm までトンネルで抜けねばならず、\(G=88.0\)、一回の試みあたりの確率は \(e^{-G}=6.1\times10^{-39}\) です。毎秒 \(7.8\times10^{20}\) 回はね返るので、平均 \(4.6\times10^9\) 年で抜け出します。測定された半減期は \(4.47\times10^9\) 年です。\(Q=8.954\) MeV のポロニウム 212 では \(G=32.3\) で、予測される半減期は 0.063 µs、測定値は 0.30 µs です。',
 r'This is Gamow’s original model: a sharp nuclear surface, a pure Coulomb barrier, an alpha particle that already exists inside the nucleus, and an attempt frequency \(v/2R\) from its speed at energy \(Q\). It ignores the probability of forming the alpha cluster, angular momentum and nuclear deformation, so its half-lives are only good to within about a factor of ten. The largest misses are at closed shells: polonium‑210, with 126 neutrons, lives forty times longer than the model says. The radius parameter 1.2 fm is a fit to these nuclei.',
 r'これはガモフの最初のモデルです。鋭い原子核の表面、純粋なクーロン障壁、原子核の中にすでに存在するアルファ粒子、そしてエネルギー \(Q\) での速さから得た試行の頻度 \(v/2R\) を仮定しています。アルファ粒子の集団が形成される確率、角運動量、原子核の変形は無視しているので、半減期はおよそ十倍の範囲でしか合いません。最も大きく外れるのは閉殻の所で、中性子が 126 個のポロニウム 210 はモデルの四十倍長く生きます。半径のパラメータ 1.2 fm はこれらの原子核へのあてはめです。',
 'Why does a slightly larger Q shorten the half-life so enormously?','Q が少し大きいだけで、なぜ半減期がこれほど大きく縮むのですか？',
 r'Because Q acts on the barrier twice: the outer turning point \(b\propto1/Q\) moves inwards, so the barrier is thinner, and the height \(V-Q\) above the alpha’s energy shrinks everywhere under it. To leading order \(G\approx\pi\sqrt{2\mu}\,b\sqrt{Q}/\hbar\propto Z_d/\sqrt Q\), and the probability is \(e^{-G}\) with \(G\) between 30 and 90, so a ten per cent change in \(G\) shifts the half-life by several factors of ten. That is the straight line of the Geiger–Nuttall plot, \(\log t_{1/2}=a+b\,Z_d/\sqrt Q\).',
 r'Q は障壁に二重に作用するからです。外側の転回点 \(b\propto1/Q\) が内側へ動くので障壁は薄くなり、アルファ粒子のエネルギーより上の高さ \(V-Q\) も障壁の下のどこでも縮みます。主要な次数では \(G\approx\pi\sqrt{2\mu}\,b\sqrt{Q}/\hbar\propto Z_d/\sqrt Q\) で、確率は \(e^{-G}\)、\(G\) は 30 から 90 の間なので、\(G\) が 10% 変わると半減期は何桁も変わります。これがガイガー・ヌッタル図の直線 \(\log t_{1/2}=a+b\,Z_d/\sqrt Q\) です。',
 [c('el','Element','元素',0,4,1,4,[['Po','Po'],['Rn','Rn'],['Ra','Ra'],['Th','Th'],['U','U']]),p('Q','Alpha energy Q (MeV)','アルファのエネルギー Q（MeV）',3.8,9.2,0.001,4.27)])])
