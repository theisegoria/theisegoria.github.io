# Addition by hand: Molecular motors (exec'd by build.py). All three labs are 3D.
add_expansion('molecular-motors','Molecular motors: machines that run on noise','分子モーター：ゆらぎの中で働く機械',r"""Inside every cell, proteins a few nanometers across do mechanical work. They turn shafts, walk along tracks and haul cargo, and they do it in water, at one temperature, while the molecules around them hit them hard enough to throw them about.

At this scale the unit of energy is \(k_BT\), about \(4.1\) piconewton nanometers (pN nm) at room temperature. A motor spends some twenty of these on each step, so the noise is never negligible: a step forward is only more likely than a step back. Inertia, on the other hand, does not matter at all. Turn off the drive and a motor protein stops within a fraction of an atom’s width.

A motor cannot live on the noise itself. The second law forbids any machine, however clever its ratchets, from drawing work out of a single temperature. What a molecular motor needs is a source of free energy that is out of balance: more protons on one side of a membrane than on the other, or far more ATP than its breakdown products would allow at equilibrium. The motor couples that imbalance to motion, and noise does much of the moving.

The experiments turn the rotor of ATP synthase, the machine that makes most of the ATP in your body, try to run a ratchet on heat alone, and pull back on a kinesin as it walks along a microtubule.""",r"""どの細胞の中でも、数ナノメートルのタンパク質が力学的な仕事をしています。軸を回し、レールの上を歩き、荷物を運びます。しかも水の中で、温度差もなく、まわりの分子に激しくぶつかられ、揺さぶられながら働いています。

この大きさでのエネルギーの単位は \(k_BT\) で、室温では約 \(4.1\) pN nm（ピコニュートン・ナノメートル）です。モーターが 1 歩に使うのはその 20 倍ほどなので、ゆらぎは決して無視できません。前への 1 歩は、後ろへの 1 歩より起こりやすいというだけです。一方で、慣性はまったく効きません。駆動を切れば、モータータンパク質は原子の幅にも満たない距離で止まります。

モーターは、ゆらぎそのものを燃料にすることはできません。どれほど巧みなラチェットを備えていても、1 つの温度だけから仕事を取り出す機械は、第二法則が禁じています。分子モーターに必要なのは、つり合いから外れた自由エネルギーの源です。膜の一方に多いプロトンや、平衡のときよりはるかに多い ATP がそれにあたります。モーターはこの偏りを運動に結びつけ、動かすこと自体の多くはゆらぎが担います。

ここでの実験では、体内の ATP の大部分を作る機械である ATP 合成酵素の回転子を回し、熱だけでラチェットを動かそうと試み、微小管の上を歩くキネシンを後ろへ引きます。""",'physics','Statistical mechanics: Boltzmann factors and free energy; random walks and Brownian motion; the second law and heat engines','統計力学：ボルツマン因子と自由エネルギー、ランダムウォークとブラウン運動、第二法則と熱機関','D. Chowdhury · Stochastic mechano-chemical kinetics of molecular motors (Physics Reports 529, 2013)','https://arxiv.org/abs/1207.6070',[
L('mm-atp-synthase','1. ATP synthase: the smallest rotary engine','1. ATP 合成酵素：最も小さな回転機関',
 r"""The inner membrane of a mitochondrion is a charged battery. Protons are pumped across it, and they press to come back with a voltage of about \(180\) millivolts. ATP synthase is the turbine that lets them through, and it uses their passage to turn a shaft.

Try: Switch the ring from 10 to 8 subunits. Fewer protons now pay for the same three ATP, and at this voltage they cannot afford it.

In the membrane sits a ring of 8 to 15 identical subunits, each with one acidic site at mid-height. A proton can reach a site only through a half-channel that opens to the side with many protons, and can leave only through a second half-channel that opens to the other side. The two channels do not meet. To get across, the proton must sit on the ring and ride almost all the way round.

The ring carries a bent shaft up into a head that is held still by an outer stalk. As the shaft turns, it pushes on three catalytic subunits, one after another. Each goes through the same three states: open, where ADP and phosphate enter; loose, where they are held; and tight, where they are squeezed so well that they join into ATP with hardly any further energy. The energy of the protons is spent on opening the pocket again to let the ATP go.

One turn always makes three ATP, whatever the size of the ring. So the ring sets the gear ratio: a ring of \(c\) subunits uses \(c/3\) protons for each ATP. Animals have 8, the most economical ring known. Spinach chloroplasts have 14, which costs more protons but works at a lower voltage.""",
 r"""ミトコンドリアの内膜は、充電された電池です。プロトンが膜の外へくみ出され、約 \(180\) ミリボルトの電圧で戻ろうとしています。ATP 合成酵素はプロトンを通すタービンで、通り抜ける勢いを使って軸を回します。

試す：環を 10 個から 8 個のサブユニットに切り替えてください。より少ないプロトンで同じ 3 個の ATP を支払うことになり、この電圧では足りなくなります。

膜の中には、8 個から 15 個の同じサブユニットでできた環があり、それぞれが中ほどの高さに酸性の部位を 1 つもちます。プロトンがこの部位に着けるのは、プロトンの多い側に開いた半チャネルからだけで、離れられるのは、反対側に開いたもう 1 本の半チャネルからだけです。2 本はつながっていません。膜を渡るには、プロトンは環に乗ってほぼ一周しなければなりません。

環は曲がった軸を、外側の柄で固定された頭部の中へ差し込んでいます。軸が回ると、3 つの触媒サブユニットを順に押します。どれも同じ 3 つの状態をたどります。ADP とリン酸が入る「開」、それらをつかむ「ゆるい」、そして、ほとんど追加のエネルギーなしに結合して ATP になるほど強く締めつける「きつい」です。プロトンのエネルギーは、ポケットを再び開いて ATP を放すために使われます。

環の大きさによらず、1 回転で作られる ATP はいつも 3 個です。つまり環は歯車比を決めています。\(c\) 個のサブユニットの環は、ATP 1 個に \(c/3\) 個のプロトンを使います。動物の環は 8 個で、知られている中で最も経済的です。ホウレンソウの葉緑体は 14 個で、プロトンは多く必要ですが、より低い電圧で働きます。""",
 [('Energy of the protons in one turn','1 回転でプロトンが渡すエネルギー',r"W_{\text{turn}}=c\,e\,\Delta p"),
  ('Cost of one ATP','ATP 1 個のコスト',r"\begin{aligned}\Delta G_p&=\Delta G^{\circ\prime}\\&\quad{}+RT\ln\frac{[\mathrm{ATP}]}{[\mathrm{ADP}][\mathrm{P_i}]}\end{aligned}"),
  ('Condition for making ATP','ATP を作る条件',r"c\,e\,\Delta p>3\,\Delta G_p"),
  ('Torque','トルク',r"\tau=\frac{c\,e\,\Delta p}{2\pi}")],
 r"With \(c=10\) and \(\Delta p=180\) mV, one turn brings \(10\times96.485\times0.18=173.7\) kJ/mol. At \([\mathrm{ATP}]/[\mathrm{ADP}]=10\), \([\mathrm{P_i}]=5\) mM and \(37\) °C one ATP costs \(30.5+19.6=50.1\) kJ/mol, so three cost \(150.3\) and the rotor turns forward. The balance is at \(156\) mV. The torque is \(10\times0.1602\times180/2\pi=45.9\) pN nm; experiments on single molecules measured more than \(40\).",
 r"\(c=10\)、\(\Delta p=180\) mV では、1 回転で \(10\times96.485\times0.18=173.7\) kJ/mol が渡されます。\([\mathrm{ATP}]/[\mathrm{ADP}]=10\)、\([\mathrm{P_i}]=5\) mM、\(37\) °C では ATP 1 個が \(30.5+19.6=50.1\) kJ/mol、3 個で \(150.3\) なので、回転子は前へ回ります。つり合うのは \(156\) mV です。トルクは \(10\times0.1602\times180/2\pi=45.9\) pN nm で、1 分子の実験では \(40\) を超える値が測られています。",
 r"The energy balance fixes the direction, not the speed: real rotors turn about a hundred times a second. The figure turns the rotor smoothly, while in reality it moves in steps, and the elastic shaft evens out the mismatch between \(c\) proton steps and three ATP steps. The value \(\Delta G^{\circ\prime}=30.5\) kJ/mol holds near pH 7 with magnesium present and shifts by a few kJ/mol with conditions.",
 r"エネルギーの収支が決めるのは回転の向きで、速さではありません。実際の回転子は 1 秒に約 100 回転します。図では滑らかに回していますが、実際には段階的に動き、\(c\) 段のプロトンの歩みと 3 段の ATP の歩みのずれは、弾性のある軸がならしています。\(\Delta G^{\circ\prime}=30.5\) kJ/mol は、マグネシウムがある pH 7 付近での値で、条件によって数 kJ/mol 変わります。",
 'Why can the same enzyme also split ATP and pump protons?','同じ酵素が、ATP を分解してプロトンをくみ出すこともできるのはなぜですか？',
 r"Each part of the cycle can run both ways, so only the free energy decides the direction. When \(3\,\Delta G_p\) exceeds \(c\,e\,\Delta p\), the head drives the shaft backward, splits three ATP a turn and carries \(c\) protons back across the membrane.",
 r"サイクルのどの部分も両方向に進めるので、向きを決めるのは自由エネルギーだけです。\(3\,\Delta G_p\) が \(c\,e\,\Delta p\) を上回ると、頭部が軸を逆に回し、1 回転ごとに ATP を 3 個分解して、\(c\) 個のプロトンを膜の向こうへくみ戻します。",
 [c('c','Subunits in the ring','環のサブユニットの数',0,3,1,1,[['8: animals','8：動物'],['10: yeast','10：酵母'],['14: spinach','14：ホウレンソウ'],['15: a cyanobacterium','15：シアノバクテリア']]),p('dp',r'Proton-motive force \(\Delta p\) (mV)',r'プロトン駆動力 \(\Delta p\)（mV）',0,250,5,180),p('lr',r'\(\log_{10}([\mathrm{ATP}]/[\mathrm{ADP}])\)',r'\(\log_{10}([\mathrm{ATP}]/[\mathrm{ADP}])\)',-2,3,0.1,1),p('turn','Rotor angle (°)','回転子の角度（°）',0,359,1,205)]),
L('mm-ratchet','2. The ratchet and pawl: can noise do work?','2. ラチェットと爪：ゆらぎは仕事をするか',
 r"""Here is a machine that seems to cheat. Gas molecules strike a set of vanes at random, now one way, now the other. The axle ends in a toothed wheel with a pawl that lets it turn only forward. Surely the random kicks must add up, and the wheel must slowly lift the weight, using nothing but the warmth of the air.

Try: Set both temperatures to 300 K and the load to zero, and watch the record wander without getting anywhere.

Feynman explained why it fails. To move one tooth forward, the wheel has to push the pawl up over the slope against its spring, which takes an energy \(\varepsilon\). Kicks that large happen with probability \(e^{-\varepsilon/k_BT_1}\). But the pawl is a small object too, and it shakes with its own thermal energy. With probability \(e^{-\varepsilon/k_BT_2}\) it jumps clear of the tooth by itself, and then the wheel is free to slip back.

At one temperature the two chances are exactly equal, and the wheel goes nowhere on average. To gain anything, the pawl must be colder than the vanes. Then the device is an ordinary heat engine: each click takes \(\varepsilon+L\theta\) from the hot box, gives \(\varepsilon\) to the cold one when the pawl snaps down, and keeps \(L\theta\) as work.

Make the pawl the hotter part and the wheel runs backward, whatever the shape of its teeth. The asymmetry of a ratchet does not choose a direction. It only gives a flow of heat, or of chemical energy, something to push against. That is how molecular motors work: at one temperature, with the free energy of ATP in place of a temperature difference.""",
 r"""ずるをしているように見える機械です。気体の分子が羽根に無作為にぶつかり、ある時は一方へ、ある時は反対へ押します。軸の先には歯車があり、爪のおかげで前へしか回りません。無作為な衝突が積み重なり、空気の温かさだけで、歯車がゆっくりとおもりを持ち上げるはずだと思えます。

試す：両方の温度を 300 K、荷重を 0 にして、記録がどこへも進まずにさまよう様子を見てください。

失敗する理由はファインマンが説明しました。1 歯前へ進むには、歯車はばねに逆らって爪を斜面の上まで押し上げなければならず、そのためにエネルギー \(\varepsilon\) が必要です。それほど大きな衝突は確率 \(e^{-\varepsilon/k_BT_1}\) で起こります。しかし爪も小さな物体で、自分の熱エネルギーで揺れています。確率 \(e^{-\varepsilon/k_BT_2}\) でひとりでに歯から跳ね上がり、そのとき歯車は後ろへ滑ります。

温度が同じなら 2 つの確率は等しく、歯車は平均としてどこへも進みません。何かを得るには、爪が羽根より冷たくなければなりません。そのとき装置は普通の熱機関です。1 回の前進ごとに熱い箱から \(\varepsilon+L\theta\) を取り、爪が落ちるときに \(\varepsilon\) を冷たい箱へ渡し、\(L\theta\) を仕事として残します。

爪の方を熱くすると、歯の形によらず歯車は後ろへ回ります。ラチェットの非対称さは、向きを選びません。熱の流れや化学エネルギーの流れに、押す相手を与えるだけです。分子モーターも同じ仕組みで働きます。ただし温度は 1 つで、温度差の代わりに ATP の自由エネルギーを使います。""",
 [('One tooth forward','1 歯の前進',r"\text{rate}_+=\frac1\tau\,e^{-(\varepsilon+L\theta)/k_BT_1}"),
  ('One tooth back','1 歯の後退',r"\text{rate}_-=\frac1\tau\,e^{-\varepsilon/k_BT_2}"),
  ('Stall','停止',r"\frac{\varepsilon+L\theta}{T_1}=\frac{\varepsilon}{T_2}"),
  ('Work from heat','熱から得る仕事',r"\frac{L\theta}{\varepsilon+L\theta}\le1-\frac{T_2}{T_1}")],
 r"Take \(\varepsilon=3k_B\times300\ \mathrm{K}\), \(T_1=450\) K, \(T_2=300\) K and a load \(L\theta=0.25\,\varepsilon\). A click forward has probability \(e^{-3.75/1.5}=e^{-2.5}=0.0821\) per try, a slip back \(e^{-3}=0.0498\), so the wheel gains \(3.23\) teeth in \(100\) tries. One fifth of the heat becomes work. At the stall load, \(L\theta=0.5\,\varepsilon\), the fraction would be \(1/3\), which is Carnot’s limit, but the speed is then zero.",
 r"\(\varepsilon=3k_B\times300\ \mathrm{K}\)、\(T_1=450\) K、\(T_2=300\) K、荷重 \(L\theta=0.25\,\varepsilon\) とします。1 回の試行で前へ進む確率は \(e^{-3.75/1.5}=e^{-2.5}=0.0821\)、滑り戻る確率は \(e^{-3}=0.0498\) なので、歯車は \(100\) 回の試行で \(3.23\) 歯進みます。熱の 5 分の 1 が仕事になります。停止する荷重 \(L\theta=0.5\,\varepsilon\) ではこの割合が \(1/3\) となり、カルノーの上限に達しますが、そのとき速さは 0 です。",
 r"Feynman counted only the heat carried by the clicks. The axle touches both gases at once, so its jiggling also conducts heat straight from the hot box to the cold one, and Parrondo and Español showed in 1996 that a real ratchet therefore stays below Carnot’s limit even at stall. The machine in the figure is drawn at bench size to be readable; at that size the clicks would never happen.",
 r"ファインマンが数えたのは、前進と後退が運ぶ熱だけです。軸は 2 つの気体に同時に触れているので、その揺れが熱い箱から冷たい箱へ熱を直接伝えます。このため実際のラチェットは停止点でもカルノーの上限に届かないことを、パロンドとエスパニョールが 1996 年に示しました。図の機械は見やすいように卓上の大きさで描いていますが、その大きさでは前進も後退も決して起こりません。",
 'If the pawl is hotter than the vanes, why does the wheel turn against the shape of its teeth?','爪が羽根より熱いとき、歯車が歯の形に逆らって回るのはなぜですか？',
 r"A forward click needs energy from the vane box and a slip back needs energy from the pawl box. If the pawl is hotter, \(e^{-\varepsilon/k_BT_2}>e^{-\varepsilon/k_BT_1}\), so slips are more frequent than clicks and the average motion is backward.",
 r"前進には羽根の箱から、後退には爪の箱からエネルギーが必要です。爪の方が熱いと \(e^{-\varepsilon/k_BT_2}>e^{-\varepsilon/k_BT_1}\) となり、後退が前進より多く起こるので、平均の動きは後ろ向きです。""",
 [p('T1',r'Temperature of the vanes \(T_1\) (K)',r'羽根の温度 \(T_1\)（K）',150,600,10,450),p('T2',r'Temperature of the pawl \(T_2\) (K)',r'爪の温度 \(T_2\)（K）',150,600,10,300),p('load',r'Load \(L\theta/\varepsilon\)',r'荷重 \(L\theta/\varepsilon\)',0,1.5,0.05,0.25)]),
L('mm-kinesin','3. Kinesin: walking hand over hand','3. キネシン：交互に前へ出して歩く',
 r"""Kinesin carries vesicles along microtubules, the stiff protein tubes that run through a cell. It has two identical heads joined to one stalk. The heads take turns: the rear one lets go, swings past the bound one, and lands on the next binding site but one, \(16.4\) nm further on. The stalk, and the cargo with it, moves on by half of that.

Try: Drag the gold ball back to about 7 pN and watch the motor stall.

The step length is set by the track, not by the motor. A microtubule is built from tubulin dimers \(8.2\) nm long, each with one place for a kinesin head, so every step is \(8.2\) nm long whatever the load or the fuel. The load changes only how long the motor waits and which way it goes.

In the laboratory a bead on the stalk is held in a focused laser beam. The beam acts as a soft spring, so the force follows from how far the bead has been pulled from the center. At a few piconewtons the motor slows; at about 7 pN backward steps are as frequent as forward ones, and it stalls. Pull harder and it walks slowly backward.

Between steps the front head waits for an ATP. When one binds, a short strand called the neck linker folds forward along the head and swings the rear head to the front, where random motion finishes the job. With little ATP the waits grow long, but the steps stay the same. Each step costs one ATP, worth about \(22\,k_BT\), and near \(5\) pN about a third of that comes out as work.""",
 r"""キネシンは、細胞の中を走る硬いタンパク質の管、微小管に沿って小胞を運びます。同じ形の頭部が 2 つ、1 本の柄につながっています。頭部は交代で働きます。後ろの頭部が離れ、結合している頭部を追い越して、\(16.4\) nm 先の、1 つ飛ばした結合部位に着地します。柄と荷物はその半分だけ進みます。

試す：金色の球を後ろへドラッグして約 7 pN にし、モーターが立ち往生する様子を見てください。

歩幅を決めるのはモーターではなくレールです。微小管は長さ \(8.2\) nm のチューブリン二量体でできていて、それぞれにキネシンの頭部の場所が 1 つあります。だから荷重や燃料によらず、どの 1 歩も \(8.2\) nm です。荷重が変えるのは、待ち時間と進む向きだけです。

実験室では、柄につけたビーズを、絞ったレーザー光で捕まえます。光は柔らかいばねとして働くので、ビーズが中心からどれだけ引き出されたかで力がわかります。数 pN でモーターは遅くなり、約 7 pN で後退と前進の頻度が等しくなって止まります。さらに強く引くと、ゆっくり後ろへ歩きます。

歩と歩の間、前の頭部は ATP を待ちます。ATP が結合すると、ネックリンカーという短いひもが頭部に沿って前へ折りたたまれ、後ろの頭部を前へ振り出し、残りは無作為な動きが仕上げます。ATP が少ないと待ち時間が延びますが、歩幅は変わりません。1 歩に ATP を 1 個使い、その価値は約 \(22\,k_BT\) です。\(5\) pN 付近では、その約 3 分の 1 が仕事になります。""",
 [('Steps per second','1 秒あたりの歩数',r"k=\frac{k_{\text{cat}}(F)\,[\mathrm{ATP}]}{[\mathrm{ATP}]+K_M(F)}"),
  ('Forward to backward steps','前進と後退の比',r"R(F)=802\,e^{-0.95F/\mathrm{pN}}"),
  ('Average speed','平均の速さ',r"v=d\,k\,\frac{R-1}{R+1},\ d=8.2\ \mathrm{nm}"),
  ('Bead in the trap','トラップ中のビーズ',r"\tfrac12\kappa\langle\delta x^2\rangle=\tfrac12k_BT")],
 r"At \(F=5\) pN and \(1\) mM ATP the fits give \(k_{\text{cat}}=66.5\ \mathrm{s^{-1}}\) and \(K_M=232\) µM, so \(k=66.5\times1000/1232=53.9\) steps a second. The ratio is \(R=802\,e^{-4.75}=6.9\), so \(v=8.2\times53.9\times5.94/7.94=331\) nm/s. Each forward step does \(5\times8.2=41\) pN nm of work. Stall comes where \(R=1\), at \(F=\ln802/0.95=7.0\) pN.",
 r"\(F=5\) pN、ATP \(1\) mM では、当てはめた式から \(k_{\text{cat}}=66.5\ \mathrm{s^{-1}}\)、\(K_M=232\) µM で、\(k=66.5\times1000/1232=53.9\) 歩毎秒です。比は \(R=802\,e^{-4.75}=6.9\) なので、\(v=8.2\times53.9\times5.94/7.94=331\) nm/s です。前進 1 歩の仕事は \(5\times8.2=41\) pN nm です。\(R=1\) となる \(F=\ln802/0.95=7.0\) pN で止まります。",
 r"The step rate is a fit by Schnitzer, Visscher and Block (2000), the ratio of forward to backward steps one by Carter and Cross (2005); they come from different kinesins, and joining them, with one ATP counted for every step either way, is a simplification. The path of the swinging head is drawn smoothly; in reality it is a blurred random search that takes well under a millisecond. Nucleotides are drawn 1.5 times too large.",
 r"歩の頻度はシュニッツァー、フィッシャー、ブロック（2000）の、前進と後退の比はカーターとクロス（2005）の当てはめです。別々のキネシンの測定なので、両者をつなぎ、どちら向きの歩にも ATP を 1 個と数えるのは単純化です。振り出される頭部の道筋は滑らかに描いていますが、実際には 1 ミリ秒よりずっと短い間の、無作為な探索です。ヌクレオチドは 1.5 倍の大きさで描いています。",
 'Why does a kinesin step stay 8.2 nm long when the load or the ATP supply changes?','荷重や ATP の量が変わっても、キネシンの 1 歩が 8.2 nm のままなのはなぜですか？',
 r"A head can bind only where the track offers a site, one on each tubulin dimer, and the dimers repeat every \(8.2\) nm. Load and ATP change the rates of stepping, forward and back, but not the spacing of the sites.",
 r"頭部が結合できるのはレールに場所があるところだけで、それはチューブリン二量体ごとに 1 つ、\(8.2\) nm ごとに並んでいます。荷重と ATP は前後の歩の頻度を変えますが、結合部位の間隔は変えません。",
 [p('F',r'Backward pull \(F\) (pN)',r'後ろ向きの力 \(F\)（pN）',0,10,0.1,3),p('lA',r'\(\log_{10}([\mathrm{ATP}]/\mu\mathrm{M})\)',r'\(\log_{10}([\mathrm{ATP}]/\mu\mathrm{M})\)',0,3.5,0.05,3)])])
