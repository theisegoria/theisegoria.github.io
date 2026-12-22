# Addition by hand: game theory (exec'd by build.py after batch-six.py).
extra_sources['replicator']=('Josef Hofbauer and Karl Sigmund · Evolutionary Games and Population Dynamics (Cambridge University Press, 1998)','https://doi.org/10.1017/CBO9781139173179')
extra_sources['minimax-lp']=('John von Neumann · Zur Theorie der Gesellschaftsspiele, Math. Ann. 100 (1928)','https://doi.org/10.1007/BF01448847')
add_expansion('game-theory','Game theory: strategy when others choose too','ゲーム理論：相手も選ぶときの戦略','When the outcome depends on what others choose, the best move depends on what you expect them to do, and they reason the same way about you. A Nash equilibrium is a set of choices no one wants to change alone, and it can be good for everyone, bad for everyone, or impossible without randomizing. Let strategies spread by success instead of reasoning and the same payoffs drive a population around in cycles. In games of pure conflict, randomizing optimally turns into a pair of dual linear programs.','結果が他人の選択にも左右されるとき、最善の手は相手が何をすると予想するかで決まり、相手もあなたについて同じように考えます。ナッシュ均衡とは、だれも一人だけでは変えたくない選択の組で、全員に良いこともあれば、全員に悪いこともあり、確率を混ぜなければ存在しないこともあります。推論の代わりに成功によって戦略が広まるとすると、同じ利得が集団を循環させます。そして純粋な対立のゲームでは、最適に確率を混ぜることが一組の双対な線形計画になります。','applications','Probability, expected values and linear optimization','確率、期待値、線形最適化','Martin J. Osborne and Ariel Rubinstein · A Course in Game Theory (MIT Press, 1994)','https://arielrubinstein.tau.ac.il/books/GT.pdf',[
L('nash-2x2','1. Two players, two choices, and Nash equilibria','1. 二人、二つの選択、ナッシュ均衡',
 r"""In a two-player game each player picks a row or a column, and the table gives both payoffs. A pair of choices is a Nash equilibrium if neither player gains by switching alone: in the table, a cell that no deviation arrow leaves.

Try: Choose a classic game and drag the strategy point: the streamlines show both players drifting towards better replies.

Players may also randomize, Row playing the first row with probability p and Column the first column with probability q. Each player’s best reply to the other’s mix is a step function, and the equilibria are exactly where the two best-reply graphs cross; a mixed equilibrium is where each player’s mix leaves the other indifferent.""",
 r"""二人のゲームでは、各プレイヤーが行か列を選び、表が両者の利得を与えます。どちらのプレイヤーも一人だけ手を変えて得をしない選択の組がナッシュ均衡です。表の上では、逸脱の矢印が一本も出ていないマスです。

試す：有名なゲームを選んで戦略の点をドラッグしてください。流線は両プレイヤーがより良い応答へ流れていく様子を示します。

プレイヤーは確率を混ぜることもでき、行は第 1 行を確率 p で、列は第 1 列を確率 q で選びます。相手の混合に対する各プレイヤーの最適応答は階段関数で、均衡はちょうど二つの最適応答のグラフが交わる所です。混合均衡は、各プレイヤーの混合が相手を無差別にする所です。""",
 [('Nash equilibrium','ナッシュ均衡',r"\begin{aligned}&(p^*,q^*)\ \text{is Nash}\iff\\&\quad\ {}u_R(p^*,q^*)\ge u_R(p,q^*)\ \forall p\ \text{and}\\&\quad\ u_C(p^*,q^*)\ge u_C(p^*,q)\ \forall q\end{aligned}"),
  ('Indifference','無差別の条件',r"q^*:\ u_R(\text{row}_1,q^*)=u_R(\text{row}_2,q^*)")],
 r'In the stag hunt, hunting stag pays 4 if the other hunts stag too and 0 otherwise, while hunting hare pays a sure 3. Row is indifferent when \(4q=3\), so \(q^*=3/4\), and by symmetry \(p^*=3/4\); at this mixed equilibrium each expects exactly 3, no better than the safe hare. In the battle of the sexes, Row is indifferent when \(3q=2(1-q)\), giving \(q^*=2/5\), and Column when \(2p=3(1-p)\), giving \(p^*=3/5\): both then expect \(6/5\), less than the 2 or 3 of either coordinated outcome.',
 r'鹿狩りでは、鹿を狩ると相手も鹿を狩れば 4、そうでなければ 0 で、兎を狩れば確実に 3 です。行は \(4q=3\) のとき無差別なので \(q^*=3/4\)、対称性から \(p^*=3/4\) です。この混合均衡ではどちらもちょうど 3 を期待し、安全な兎と変わりません。男女の争いでは、行は \(3q=2(1-q)\) のとき無差別で \(q^*=2/5\)、列は \(2p=3(1-p)\) のとき無差別で \(p^*=3/5\) です。このとき二人とも \(6/5\) を期待し、どちらの協調した結果の 2 や 3 よりも少なくなります。',
 r'A Nash equilibrium is a stability condition, not a prediction or a recommendation: the prisoner’s dilemma has a unique equilibrium that both players would happily trade for another outcome, and games with several equilibria say nothing about which one will be played. The streamlines are the two-population replicator dynamics, one natural model of learning; other learning rules give other flows with the same equilibria.',
 r'ナッシュ均衡は安定性の条件であって、予測や推奨ではありません。囚人のジレンマにはただ一つの均衡がありますが、二人とも喜んで別の結果と交換するでしょう。また均衡が複数あるゲームは、どれが実際に選ばれるかについて何も言いません。流線は二集団のレプリケーター動学で、学習の自然なモデルの一つです。他の学習の規則は、均衡は同じでも別の流れを与えます。',
 'Why must a player who randomizes in equilibrium be indifferent between the choices they mix?','均衡で確率を混ぜるプレイヤーは、なぜ混ぜる選択肢の間で無差別でなければならないのですか？',
 r'Because the expected payoff of a mix is the average of the pure payoffs, weighted by the probabilities. If one choice paid strictly more, shifting all the probability onto it would raise the average, so the mix would not be a best reply. That is why each player’s equilibrium mix is pinned down by the other player’s payoffs: it is chosen to make the opponent indifferent, not to help oneself.',
 r'混合の期待利得は、純粋戦略の利得を確率で重みづけた平均だからです。ある選択肢の方が厳密に多く払うなら、すべての確率をそれに移せば平均が上がるので、その混合は最適応答ではありません。だから各プレイヤーの均衡での混合は相手の利得で決まります。それは自分のためではなく、相手を無差別にするように選ばれるのです。',
 [c('game','Game','ゲーム',0,4,1,1,[['Prisoner’s dilemma','囚人のジレンマ'],['Stag hunt','鹿狩り'],['Battle of the sexes','男女の争い'],['Chicken','チキン'],['Matching pennies','コイン合わせ']]),p('q','q (Column’s first column)','q（列の第 1 列）',0,1,0.01,0.55),p('p','p (Row’s first row)','p（行の第 1 行）',0,1,0.01,0.3)]),
L('replicator','2. Replicator dynamics: rock, paper, scissors','2. レプリケーター動学：グー、チョキ、パー',
 r"""Replace reasoning players by a large population in which strategies spread in proportion to their success: the share of a strategy grows at a rate equal to how much better it does than the population average. In rock-paper-scissors every strategy is beaten by another, so the population cycles. Whether the cycles die down depends on a single number, the payoff w of a win when a loss costs 1.

Try: Drag the starting point and change w.

If a win is worth more than a loss costs, mixing pays and every orbit spirals in to one third each; if less, the cycles grow into wild booms and crashes; at w = 1 the product of the three shares is conserved and the cycles last for ever.""",
 r"""推論するプレイヤーの代わりに、戦略が成功に比例して広まる大きな集団を考えます。ある戦略の割合は、それが集団の平均よりどれだけ良いかに等しい率で増えます。じゃんけんではどの戦略も他の戦略に負けるので、集団は循環します。循環が収まるかどうかは、負けの損失を 1 としたときの勝ちの利得 w というただ一つの数で決まります。

試す：出発点をドラッグし、w を変えてください。

勝ちの価値が負けの損失より大きければ混ざることが得になり、どの軌道も三分の一ずつの点へ渦を巻いて入ります。小さければ循環は激しい好況と崩壊へ育ちます。w = 1 では三つの割合の積が保存され、循環は永遠に続きます。""",
 [('Replicator equation','レプリケーター方程式',r"\dot x_i=x_i\big((Ax)_i-x\cdot Ax\big)"),
  ('Payoff matrix','利得行列',r"A=\begin{pmatrix}0&-1&w\\ w&0&-1\\ -1&w&0\end{pmatrix}"),
  ('Product of the shares','割合の積',r"\begin{aligned}&\frac{d}{dt}\log(x_1x_2x_3)\\&\quad=(w-1)\big(1-3(x_1x_2+x_2x_3+x_3x_1)\big)\end{aligned}")],
 r'Every column of \(A\) sums to \(w-1\), so \(\sum_i(Ax)_i=w-1\), and the average payoff is \(x\cdot Ax=(w-1)(x_1x_2+x_2x_3+x_3x_1)\). Since \((x_1+x_2+x_3)^2=1\ge3(x_1x_2+x_2x_3+x_3x_1)\), the bracket is never negative, so \(\log(x_1x_2x_3)\) rises when \(w>1\) and falls when \(w<1\). Near the center the motion is a spiral with eigenvalues \((1-w)/6\pm i(w+1)/(2\sqrt3)\): for \(w=0.5\), \(0.083\pm0.433i\), one turn every 14.5 time units, growing by a factor \(e^{0.083\times14.5}=3.3\) per turn.',
 r'\(A\) のどの列も和が \(w-1\) なので \(\sum_i(Ax)_i=w-1\) で、平均利得は \(x\cdot Ax=(w-1)(x_1x_2+x_2x_3+x_3x_1)\) です。\((x_1+x_2+x_3)^2=1\ge3(x_1x_2+x_2x_3+x_3x_1)\) なので括弧の中は決して負にならず、\(\log(x_1x_2x_3)\) は \(w>1\) のとき増え、\(w<1\) のとき減ります。中心の近くの運動は固有値 \((1-w)/6\pm i(w+1)/(2\sqrt3)\) の渦です。\(w=0.5\) では \(0.083\pm0.433i\) で、14.5 時間単位ごとに一回転し、一回転ごとに \(e^{0.083\times14.5}=3.3\) 倍に広がります。',
 r'Replicator dynamics model a population, not individuals: shares change by differential success, which can mean imitation, reproduction or reinforcement learning, but no one is optimizing. For \(w<1\) the orbits only approach the boundary, never reach it, and a finite population would lose a strategy to chance long before. Side-blotched lizards and some bacterial communities are often cited as natural rock-paper-scissors systems.',
 r'レプリケーター動学がモデルにするのは個人ではなく集団です。割合は成功の差によって変わり、それは模倣でも繁殖でも強化学習でもかまいませんが、だれも最適化はしていません。\(w<1\) では軌道は境界に近づくだけで、決して到達しません。有限の集団なら、それよりずっと前に偶然である戦略を失うでしょう。ワキモンユタトカゲや一部の細菌の群集は、自然界のじゃんけんの例としてよく挙げられます。',
 'Why is the product of the shares conserved exactly when w = 1?','w = 1 のとき、なぜ割合の積がちょうど保存されるのですか？',
 r'At \(w=1\) the game is zero-sum, \(A=-A^{T}\), so the average payoff \(x\cdot Ax\) is zero for every population and each share changes at the rate \((Ax)_i\). Then \(\frac{d}{dt}\sum\log x_i=\sum(Ax)_i\), the sum of all entries weighted by \(x\), which is \(w-1=0\) because each column of \(A\) sums to zero. A conserved quantity whose level sets are closed curves around the center forces every orbit to be periodic.',
 r'\(w=1\) ではゲームはゼロ和で \(A=-A^{T}\) なので、平均利得 \(x\cdot Ax\) はどの集団でも 0 で、各割合は \((Ax)_i\) の率で変わります。すると \(\frac{d}{dt}\sum\log x_i=\sum(Ax)_i\) で、これは \(A\) の各列の和が 0 なので \(w-1=0\) です。等高線が中心を囲む閉曲線になる保存量があると、どの軌道も周期的になるしかありません。',
 [p('w','Win payoff w (a loss costs 1)','勝ちの利得 w（負けの損失は 1）',0.2,2,0.05,0.8),p('xp','Starting share of paper','パーの初めの割合',0.01,0.95,0.01,0.25),p('xs','Starting share of scissors','チョキの初めの割合',0.01,0.95,0.01,0.1)]),
L('minimax-lp','3. Zero-sum games and the minimax theorem','3. ゼロ和ゲームとミニマックス定理',
 r"""In a zero-sum game one player’s gain is the other’s loss, so Row should assume Column will answer every mix with the column that hurts Row most. Against a fixed p each column gives Row a payoff that is linear in p, and Row can only count on the lowest of these lines, the lower envelope. The best guarantee is the top of that envelope.

Try: Drag p and watch Column’s best reply change.

Column can reason the same way from the other side, and von Neumann’s minimax theorem says the two guarantees meet: there is a single value v that Row can secure and Column can hold Row down to. Finding the two optimal mixes is a pair of dual linear programs.""",
 r"""ゼロ和ゲームでは一方の得は他方の損なので、行は、列がどんな混合にも行に最も痛い列で答えると仮定すべきです。固定した p に対して各列は p について線形な利得を行に与え、行が当てにできるのはそれらの直線の最も低いもの、つまり下側の包絡線だけです。最良の保証はその包絡線の頂上です。

試す：p をドラッグして、列の最適応答が変わる様子を見てください。

列も反対側から同じように考えることができ、フォン・ノイマンのミニマックス定理は二つの保証が一致すると言います。行が確保でき、列が行をそこまで抑えられる、ただ一つの値 v があるのです。二つの最適な混合を求めることは、一組の双対な線形計画です。""",
 [('Minimax theorem','ミニマックス定理',r"\begin{aligned}&\max_{p}\ \min_{j}\ \big(p\,a_{1j}+(1-p)\,a_{2j}\big)\\&\quad\;=\;v\;=\;\min_{y\in\Delta}\ \max_{i}\ \sum_j a_{ij}y_j\end{aligned}"),
  ('Linear program for Row','行の線形計画',r"\begin{aligned}&\max v\ \ \text{s.t.}\\&\quad\ p\,a_{1j}+(1-p)\,a_{2j}\ge v\ \ \forall j\end{aligned}")],
 r'In the penalty kick, the kicker scores with probability 0.58 kicking left if the keeper dives left, 0.93 kicking right; against a dive right, 0.95 and 0.60. Equating the two dive lines, \(0.93-0.35p=0.60+0.35p\), gives \(p^*=0.33/0.70=0.471\): kick left 47% of the time, and score with probability 0.765 whatever the keeper does. The keeper’s best mix is to dive left and right half the time each and never stay, because staying would concede \(0.83\times0.471+0.80\times0.529=0.814\). These probabilities are illustrative, chosen in the range reported for professional penalties.',
 r'PK では、キーパーが左へ跳ぶとき、キッカーが左へ蹴れば確率 0.58、右へ蹴れば 0.93 で得点します。キーパーが右へ跳ぶときは 0.95 と 0.60 です。二本の跳ぶ直線を等しくおく \(0.93-0.35p=0.60+0.35p\) から \(p^*=0.33/0.70=0.471\) が得られます。47% の割合で左へ蹴れば、キーパーが何をしても確率 0.765 で得点できます。キーパーの最適な混合は左右に半々で跳び、決してとどまらないことです。とどまると \(0.83\times0.471+0.80\times0.529=0.814\) の失点を許すからです。これらの確率は例示で、プロの PK について報告されている範囲から選んでいます。',
 r'The theorem needs mixed strategies: in pure strategies the row player’s best guarantee is usually strictly less than the column player’s, as in matching pennies. It also needs the game to be zero-sum; in general games the guarantees can differ and Nash equilibria take over. The graphical method works because Row has only two pure strategies; with more, the envelope becomes a surface over a simplex and the linear program does the work.',
 r'この定理には混合戦略が必要です。純粋戦略だけでは、コイン合わせのように行の最良の保証はふつう列の保証より厳密に小さくなります。またゲームがゼロ和である必要もあります。一般のゲームでは保証は一致しないことがあり、ナッシュ均衡がその役を引き継ぎます。図による方法が使えるのは行の純粋戦略が二つだけだからで、それより多いと包絡線は単体の上の曲面になり、線形計画がその仕事をします。',
 'Why does the keeper never stay in the middle, even though staying is not the worst choice against either kick?','止まることはどちらのキックに対しても最悪の選択ではないのに、なぜキーパーは決して真ん中にとどまらないのですか？',
 r'Because against the kicker’s optimal mix, staying concedes 0.814 while either dive concedes 0.765. A column that lies above the value at \(p^*\) can never be part of an optimal mix: mixing any weight onto it would raise the line the kicker faces above \(v\) somewhere, giving the kicker more than the value. Staying is a good answer to a predictable kicker, but against an optimal one it is dominated by randomizing between the dives.',
 r'キッカーの最適な混合に対しては、とどまると 0.814 の失点を許しますが、どちらに跳んでも 0.765 だからです。\(p^*\) で値より上にある列は、最適な混合に決して入りません。それに少しでも重みを混ぜると、キッカーが直面する直線がどこかで \(v\) を超え、キッカーに値より多くを与えてしまいます。とどまるのは予測できるキッカーへの良い答えですが、最適なキッカーに対しては、二つの跳ぶ方向の間で確率を混ぜる方が優れています。',
 [c('game','Game','ゲーム',0,2,1,0,[['Penalty kick','PK'],['2 × 4 game','2 × 4 のゲーム'],['Saddle point','鞍点']]),p('p','p (Row’s first row)','p（行の第 1 行）',0,1,0.001,0.3)])])
