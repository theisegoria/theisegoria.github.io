# Addition by hand: cellular automata (exec'd by build.py after batch-six.py).
extra_sources['game-of-life']=('Berlekamp, Conway and Guy · Winning Ways for Your Mathematical Plays, vol. 4, ch. 25 (A K Peters, 2004); LifeWiki','https://conwaylife.com/wiki/Conway%27s_Game_of_Life')
extra_sources['langtons-ant']=('Christopher Langton · Studying artificial life with cellular automata, Physica D 22 (1986)','https://doi.org/10.1016/0167-2789(86)90237-X')
extra_sources['rule-184-traffic']=('Kai Nagel and Michael Schreckenberg · A cellular automaton model for freeway traffic, J. Phys. I France 2 (1992)','https://doi.org/10.1051/jp1:1992277')
add_expansion('cellular-automata','Cellular automata: computation from local rules','セル・オートマトン：局所規則から生まれる計算','Grids of cells that read only their neighbors and still compute, grow, and jam. The 256 elementary rules and their symmetries, Conway’s Life with its gliders and guns, Langton’s ant and the highway it builds after ten thousand chaotic steps, and rule 184 as a model of traffic with an exact fundamental diagram.','隣のセルしか見ないのに、計算し、成長し、渋滞するセルの格子を扱います。256 個の初等ルールとその対称性、グライダーと銃をもつコンウェイのライフゲーム、一万歩の混沌ののちに高速道路を作るラングトンのアリ、そして厳密な基本図をもつ交通モデルとしてのルール 184 を調べます。','foundations','Logic and computability, and elementary probability','論理と計算可能性、初等的な確率','Stephen Wolfram · Statistical mechanics of cellular automata, Rev. Mod. Phys. 55 (1983)','https://doi.org/10.1103/RevModPhys.55.601',[
L('elementary-ca','1. The 256 elementary rules','1. 256 個の初等ルール',
 r"""A row of cells, each 0 or 1, is updated all at once: the new value of a cell depends only on the old values of itself and its two neighbors. There are 2³ = 8 neighborhoods, and a rule assigns each one an output, so there are 2⁸ = 256 rules; Wolfram numbers them by reading the eight outputs as a binary number, 111 first.

Try: The icons above the diagram are the rule itself: click any output to flip it. Press Play to watch the rows appear.

Time runs downwards. Rule 90 from a single cell draws the Sierpinski triangle, rule 30 looks random along its center column, and rule 110 supports interacting particles and is Turing complete.""",
 r"""0 か 1 の値をもつセルの一列を、一斉に更新します。各セルの新しい値は、自分と両隣の古い値だけで決まります。近傍は 2³ = 8 通りあり、ルールはそれぞれに出力を割り当てるので、ルールは 2⁸ = 256 個です。ウルフラムは 111 を先頭にして八つの出力を二進数として読み、ルールに番号を付けました。

試す：図の上のアイコンがルールそのものです。どの出力でもクリックして反転できます。再生を押すと行が現れていきます。

時間は下向きに進みます。ルール 90 は一つのセルからシェルピンスキーの三角形を描き、ルール 30 は中央の列がランダムに見え、ルール 110 は相互作用する粒子を支えてチューリング完全です。""",
 [('Update','更新',r"x_i^{t+1}=f\!\left(x_{i-1}^{t},x_i^{t},x_{i+1}^{t}\right)"),
  ('Local rule','局所規則',r"f:\{0,1\}^3\to\{0,1\}"),
  ('Rule number','ルール番号',r"\text{rule number}=\sum_{(a,b,c)} f(a,b,c)\,2^{4a+2b+c}")],
 r'Rule 90 has outputs 01011010, so \(f(a,b,c)=a\oplus c\): each cell is the sum of its neighbors mod 2. From a single 1 the row at time \(t\) is the \(t\)-th row of Pascal’s triangle mod 2, and it holds \(2^{s(t)}\) ones, where \(s(t)\) is the number of ones in the binary expansion of \(t\). Rule 30 is \(f=a\oplus(b\lor c)\); its center column begins 1, 1, 0, 1, 1, 1, 0, 0, 1, 1.',
 r'ルール 90 の出力は 01011010 なので \(f(a,b,c)=a\oplus c\)、つまり各セルは両隣の和 mod 2 です。一つの 1 から始めると時刻 \(t\) の行はパスカルの三角形の第 \(t\) 行 mod 2 で、\(2^{s(t)}\) 個の 1 を含みます。\(s(t)\) は \(t\) の二進展開に含まれる 1 の個数です。ルール 30 は \(f=a\oplus(b\lor c)\) で、中央の列は 1, 1, 0, 1, 1, 1, 0, 0, 1, 1 と始まります。',
 r'The row wraps around, so a pattern that reaches the edge re-enters on the other side; from a single cell the width is chosen so that nothing wraps within the rows shown. Mirroring left and right, or swapping 0 and 1, changes the rule number but not the behavior: the 256 rules fall into 88 equivalence classes, and the readout names the smallest number in the class. Wolfram’s four classes (uniform, periodic, chaotic, complex) are a description of typical behavior, not a theorem: the same rule can behave differently from different initial rows, and deciding the class in general is undecidable.',
 r'行は端でつながっているので、端に達した模様は反対側から入ってきます。一つのセルから始める場合は、表示する行の範囲では何も回り込まないように幅を選んでいます。左右を鏡映しにしたり 0 と 1 を入れ替えたりするとルール番号は変わりますが振る舞いは変わりません。256 個のルールは 88 個の同値類に分かれ、表示はその類の最小の番号を示します。ウルフラムの四つのクラス（一様、周期的、混沌的、複雑）は典型的な振る舞いの記述であって定理ではありません。同じルールでも初期行が違えば振る舞いが変わることがあり、クラスを一般に判定することは決定不能です。',
 'Why are there exactly 88 essentially different elementary rules rather than 256?','本質的に異なる初等ルールが 256 個ではなく 88 個なのはなぜですか？',
 r'Two symmetries act on rules without changing the dynamics up to relabelling: reflection, which swaps the roles of \(a\) and \(c\), and complementation, which swaps 0 and 1 in both inputs and outputs. Together they generate a group of order 4 acting on the 256 rules, and Burnside’s lemma counts the orbits: \((256+64+16+16)/4=88\), the four terms being the rules fixed by the identity, by reflection (\(2^6\), since the pairs 100/001 and 110/011 must agree), by complementation (\(2^4\)) and by their product (\(2^4\)).',
 r'相対的な付け替えを除いて力学を変えない対称性が二つあります。\(a\) と \(c\) の役割を入れ替える鏡映と、入力と出力の両方で 0 と 1 を入れ替える補集合です。二つは合わせて 256 個のルールに作用する位数 4 の群を生成し、バーンサイドの補題が軌道を数えます。\((256+64+16+16)/4=88\) で、四つの項は恒等変換、鏡映（100/001 と 110/011 の対が一致する必要があるので \(2^6\)）、補集合（\(2^4\)）、その積（\(2^4\)）で固定されるルールの個数です。',
 [p('rule','Rule number','ルール番号',0,255,1,30),c('init','Initial row','初期行',0,1,1,0,[['a single cell','一つのセル'],['random, density 1/2','ランダム、密度 1/2']]),p('rows','Rows shown','表示する行数',30,140,10,80)]),
L('game-of-life','2. Conway’s Game of Life','2. コンウェイのライフゲーム',
 r"""On a square grid each cell counts its eight neighbors. A live cell survives with 2 or 3 live neighbors and otherwise dies; a dead cell is born with exactly 3.

Try: Click any cell to toggle it, then press Play; the graph on the right records the population.

Nothing else is specified, yet the rule supports a glider that walks diagonally one cell every four generations, an R-pentomino of five cells that grows for 1103 generations before settling, and Gosper’s gun, which fires a glider every 30 generations for ever. Change the rule to see how special B3/S23 is: Seeds explodes and Day & Night is symmetric under swapping life and death.""",
 r"""正方格子の各セルは八つの隣人を数えます。生きたセルは生きた隣人が 2 個か 3 個なら生き残り、それ以外なら死にます。死んだセルは生きた隣人がちょうど 3 個なら誕生します。

試す：どのセルでもクリックして反転させ、再生を押してください。右のグラフは個体数を記録します。

それ以外は何も決めていないのに、このルールは四世代ごとに斜めに一マス進むグライダー、落ち着くまでに 1103 世代かけて成長する五つのセルの R ペントミノ、そして 30 世代ごとにグライダーを永遠に撃ち出すゴスパーの銃を支えます。ルールを変えると B3/S23 がどれほど特別かが分かります。Seeds は爆発し、Day & Night は生死の入れ替えについて対称です。""",
 [('Update','更新',r"x^{t+1}_{ij}=\begin{cases}1 & \text{if } x^{t}_{ij}=1 \text{ and } n_{ij}\in S\\ 1 & \text{if } x^{t}_{ij}=0 \text{ and } n_{ij}\in B\\ 0&\text{otherwise}\end{cases}"),
  ('Live neighbors','生きた隣人の数',r"n_{ij}=\!\!\sum_{|\delta|_\infty=1}\!\! x^{t}_{ij+\delta}"),
  ("Conway's rule",'コンウェイのルール',r"\text{Life}=B3/S23")],
 r'A glider has 5 cells. After four generations the same five cells reappear shifted by one row and one column, so its speed is \(c/4\), a quarter of the light speed of one cell per generation. A block of 4 cells never changes: each live cell has exactly 3 live neighbors and each adjacent dead cell has at most 2. A blinker of three cells in a row turns into three in a column and back, period 2.',
 r'グライダーは 5 個のセルです。四世代後に同じ五つのセルが一行一列ずれて再び現れるので、速さは \(c/4\)、つまり一世代に一マスという光速の四分の一です。4 個のセルのブロックは決して変わりません。生きた各セルはちょうど 3 個の生きた隣人をもち、隣接する死んだセルの隣人は高々 2 個だからです。横に並んだ三つのセルのブリンカーは縦の三つになり、また戻ります。周期 2 です。',
 r'The grid here is 64 by 40 and wraps at the edges, so a glider that leaves on the right re-enters on the left and can collide with what it left behind; Life is defined on the infinite plane, where the gun’s gliders escape for ever. The R-pentomino needs more room than this torus to reach its final population of 116, so here it settles differently. Life is Turing complete, which means that its long-term behavior from an arbitrary pattern is undecidable: no formula gives the population at generation \(t\), only the computation does.',
 r'ここでの格子は 64 × 40 で端がつながっているので、右から出たグライダーは左から入り、置いてきたものと衝突することがあります。ライフゲームは無限の平面で定義され、そこでは銃のグライダーは永遠に飛び去ります。R ペントミノが最終的な個体数 116 に達するにはこのトーラスより広い場所が必要なので、ここでは違う形に落ち着きます。ライフゲームはチューリング完全であり、任意のパターンからの長期的な振る舞いは決定不能です。第 \(t\) 世代の個体数を与える公式はなく、計算するしかありません。',
 'Why can nothing in Life travel faster than one cell per generation, and why is the glider slower?','ライフゲームでは一世代に一マスより速く進めるものがなく、グライダーがそれより遅いのはなぜですか？',
 r'A cell can only be born if a live cell already lies within its 3×3 neighborhood, so the set of live cells grows by at most one cell in each direction per generation: that is the light speed \(c\). A pattern moving at \(c\) would have to be born on a fresh front every generation with exactly three parents there and leave nothing alive behind, and a closer look at what three parents on a front can do shows that no Life pattern can move faster than \(c/2\) orthogonally or \(c/4\) diagonally. The glider needs four generations to rebuild its shape one cell over, so it attains the diagonal limit exactly.',
 r'セルが誕生できるのは、その 3 × 3 近傍にすでに生きたセルがあるときだけなので、生きたセルの集合は一世代に各方向へ高々一マスしか広がりません。これが光速 \(c\) です。速さ \(c\) で動くパターンは毎世代新しい前線でちょうど三つの親から誕生し、後ろに生きたものを何も残さない必要があります。前線の三つの親に何ができるかを詳しく調べると、ライフゲームのどんなパターンも縦横方向に \(c/2\)、対角線方向に \(c/4\) より速くは動けないことが分かります。グライダーは形を一マス隣に作り直すのに四世代を要するので、対角線方向の上限をちょうど達成しています。',
 [c('pattern','Pattern','パターン',0,4,1,0,[['glider','グライダー'],['R-pentomino','R ペントミノ'],['Gosper glider gun','ゴスパーのグライダー銃'],['random soup','ランダムなスープ'],['blank (click to draw)','空白（クリックで描く）']]),c('rule','Rule','ルール',0,3,1,0,[['Life, B3/S23','ライフ、B3/S23'],['HighLife, B36/S23','ハイライフ、B36/S23'],['Seeds, B2/S','Seeds、B2/S'],['Day & Night, B3678/S34678','Day & Night、B3678/S34678']]),p('gen','Generation','世代',0,400,1,0)]),
L('langtons-ant','3. Langton’s ant','3. ラングトンのアリ',
 r"""An ant stands on a grid of white cells. At each step it turns right on a white cell and left on a black cell, flips the color of the cell it is on, and moves forward one cell. That is the whole rule, and it is reversible: run it backwards and the ant retraces its path.

Try: Drag the step slider or press Play; the graph on the right counts black cells, and the readout says whether the highway has begun.

At first the ant scribbles a symmetric-looking blob and then a chaotic mess; then, after about ten thousand steps, it starts building a highway, a diagonal band of period 104 that it extends for ever.""",
 r"""白いセルの格子の上にアリがいます。各ステップでアリは、白いセルなら右に、黒いセルなら左に向きを変え、いるセルの色を反転させ、一マス前に進みます。これがルールのすべてで、しかも可逆です。逆向きに動かすとアリは来た道を戻ります。

試す：ステップのスライダーをドラッグするか再生を押してください。右のグラフは黒いセルを数え、表示は高速道路が始まったかどうかを示します。

およそ一万歩の間、アリは対称に見える塊、次いで混沌とした乱れを描きます。そしておよそ一万歩ののちに高速道路、すなわち周期 104 の斜めの帯を作り始め、それを永遠に延ばし続けます。""",
 [('Turn','向きの変更',r"\theta_{t+1}=\theta_t+\tfrac{\pi}{2}\,(1-2\,c_t(\mathbf r_t))"),
  ('Flip','色の反転',r"c_{t+1}(\mathbf r_t)=1-c_t(\mathbf r_t)"),
  ('Step','前進',r"\mathbf r_{t+1}=\mathbf r_t+(\cos\theta_{t+1},\sin\theta_{t+1})")],
 r'Every step flips exactly one cell, so the number of black cells changes by \(\pm1\) and has the same parity as the step count: after 11,000 steps it is even. The highway repeats every 104 steps with a displacement of two cells diagonally, so once it is on the highway the ant’s distance from the origin grows by \(2\sqrt2\) every 104 steps, and the number of black cells grows by 12 per period.',
 r'各ステップはちょうど一つのセルを反転させるので、黒いセルの数は \(\pm1\) ずつ変わり、ステップ数と同じ偶奇をもちます。11,000 歩のあとでは偶数です。高速道路は 104 歩ごとに斜めに二マスずれて繰り返すので、高速道路に乗ってからはアリの原点からの距離は 104 歩ごとに \(2\sqrt2\) ずつ増え、黒いセルの数は一周期ごとに 12 増えます。',
 r'The grid is finite here, and the highway would eventually reach its edge; the slider stops well before that. What is proved about the ant is less than what is seen: the Cohen–Kong theorem says its trajectory is unbounded on any initial configuration with finitely many black cells, but that the highway always appears, on every finite start, is only a conjecture supported by every case tried. Change the starting pattern: from the black square the highway arrives after fewer than two thousand steps, while from the random patch a highway may set off, run into old debris, and dissolve back into chaos before the run ends.',
 r'ここでの格子は有限で、高速道路はいずれ端に達しますが、スライダーはその手前で止まります。このアリについて証明されていることは、見えていることより少ないのです。コーエンとコンの定理は、黒いセルが有限個のどんな初期配置からでも軌道は非有界であると述べますが、どんな有限の初期配置からでも必ず高速道路が現れることは、試したすべての場合に支持された予想にすぎません。初期パターンを変えてみてください。黒い正方形からは二千歩足らずで高速道路が現れますが、ランダムな区画からは高速道路が走り出しても古い残骸にぶつかり、実行が終わる前に混沌へ溶け戻ることがあります。',
 'Why must the ant’s path be unbounded, and why does that not prove the highway?','アリの経路が非有界でなければならないのはなぜで、なぜそれは高速道路の証明にならないのですか？',
 r'Suppose the ant stayed in a bounded region. Then the state (position, heading, colors of the finitely many cells) is finite, and a reversible map on a finite set is a permutation, so the motion is periodic. Color the grid as a chessboard: the ant alternates between horizontal and vertical moves, so along its periodic path the cells fall into a consistent pattern in which the extreme corner cell would be visited from and left to the same side each time, forcing it to be entered only from one direction, which the turning rule forbids. So no bounded periodic motion exists. Unboundedness says the ant goes far, not how: a highway is one way to go far, and nothing rules out a slower, messier escape.',
 r'アリが有界な領域にとどまると仮定します。すると状態（位置、向き、有限個のセルの色）は有限個で、有限集合上の可逆写像は置換なので、運動は周期的です。格子を市松模様に塗ると、アリは横の移動と縦の移動を交互に行うので、周期的な経路に沿ってセルは一貫した模様をなし、最も端の角のセルは毎回同じ側から入って同じ側へ出なければならず、一方向からしか入れないことになります。これは向きを変えるルールに反します。よって有界な周期運動は存在しません。非有界性はアリが遠くへ行くことを言うだけで、どのように行くかは言いません。高速道路は遠くへ行く一つの方法にすぎず、もっと遅く乱雑な脱出を排除するものはありません。',
 [p('steps','Steps','ステップ数',0,12000,50,11000),c('start','Starting grid','初期格子',0,2,1,0,[['all white','すべて白'],['a 3 × 3 black square','3 × 3 の黒い正方形'],['random 11 × 11 patch','ランダムな 11 × 11 の区画']])]),
L('rule-184-traffic','4. Rule 184 as traffic','4. 交通としてのルール 184',
 r"""Put cars on a ring road, one per cell at most, and let every car advance one cell per step if the cell ahead is empty. That is elementary rule 184, and it conserves cars.

Try: Drag the gold point to change ρ, or switch on random braking to see the exact triangle turn into the rounded curve of real roads.

In the space–time diagram, time downwards, free-flowing cars are lines sloping right and a jam is a dark band whose front moves backwards, one cell per step, even though every car in it moves forward or not at all. The flow, cars passing a point per step, is plotted against density on the right: below density 1/2 every car eventually moves and the flow equals ρ; above it every gap moves backwards and the flow equals 1 − ρ.""",
 r"""環状道路に車を置きます。一つのセルに車は一台までで、前のセルが空いていれば各車は一ステップに一マス進みます。これが初等ルール 184 で、車の数を保存します。

試す：金色の点をドラッグして ρ を変えてください。ランダムな減速を入れると、厳密な三角形が実際の道路の丸みを帯びた曲線に変わります。

時間が下向きの時空図では、自由に流れる車は右下がりの線で、渋滞は濃い帯です。渋滞の中のどの車も前に進むか止まるかしかしないのに、渋滞の先頭は一ステップに一マスずつ後ろへ動きます。右には流量、すなわち一ステップにある地点を通過する車の数を密度に対して描いています。密度 1/2 未満ではやがてすべての車が動き、流量は ρ に等しくなります。1/2 を超えるとすべての隙間が後ろへ動き、流量は 1 − ρ です。""",
 [('Update','更新',r"x_i^{t+1}=x_{i-1}^{t}\,(1-x_i^{t})+x_i^{t}\,x_{i+1}^{t}"),
  ('Flow','流量',r"\begin{aligned}&q(\rho)=\min(\rho,\,1-\rho)\\&\quad\text{(rule 184, after the transient)}\end{aligned}")],
 r'On a ring of 200 cells with 70 cars, \(\rho=0.35\). Within at most 100 steps the jams dissolve, every car moves every step, and the measured flow is exactly 0.35. With 130 cars, \(\rho=0.65\), the 70 gaps move backwards every step and the flow is exactly \(1-0.65=0.35\): the same flow, from a road full of stopped cars.',
 r'200 セルの環に 70 台なら \(\rho=0.35\) です。高々 100 ステップのうちに渋滞は解消し、すべての車が毎ステップ動き、測定される流量はちょうど 0.35 です。130 台なら \(\rho=0.65\) で、70 個の隙間が毎ステップ後ろへ動き、流量はちょうど \(1-0.65=0.35\) です。止まった車で満ちた道路から、同じ流量が得られます。',
 r'Rule 184 has a maximum speed of one cell per step and no reaction time, so its fundamental diagram is a perfect tent and its jams never grow spontaneously: the peak flow 1/2 at \(\rho=1/2\) is a property of the rule, not of drivers. The Nagel–Schreckenberg model adds a random slowdown with probability \(p\): a moving car may brake for no reason. That single addition produces jams that appear out of free flow, a flow that depends on \(p\) and never reaches 1/2, and the scatter of real measurements. The flow shown is the mean over the last 100 steps, after a transient that is discarded.',
 r'ルール 184 の最高速度は一ステップに一マスで、反応時間もないので、基本図は完全な三角形で、渋滞が自然に成長することはありません。\(\rho=1/2\) での最大流量 1/2 はルールの性質であって運転者の性質ではありません。ナーゲルとシュレッケンベルクの模型は確率 \(p\) のランダムな減速を加えます。走っている車が理由もなく減速することがあるのです。このただ一つの追加が、自由な流れの中から現れる渋滞、\(p\) に依存して決して 1/2 に達しない流量、そして実測値の散らばりを生み出します。表示する流量は、過渡状態を捨てたあとの最後の 100 ステップの平均です。',
 'Why does a jam move backwards when every car in it moves forwards?','渋滞の中のどの車も前へ進むのに、渋滞が後ろへ動くのはなぜですか？',
 r'Read rule 184 for the gaps instead of the cars: a gap moves one cell to the left exactly when the cell to its left holds a car, which is the mirror image of the rule for cars. So the empty cells are a second traffic stream flowing the other way at the same speed, and the front of a jam is where the gaps arrive. Above density 1/2 there are fewer gaps than cars, every gap always has a car to its left, so every gap moves every step and the flow is the gap density \(1-\rho\).',
 r'ルール 184 を車ではなく隙間について読み直してください。隙間は、その左のセルに車があるときにちょうど一マス左へ動きます。これは車のルールの鏡像です。つまり空のセルは同じ速さで逆向きに流れる第二の流れであり、渋滞の先頭は隙間が到着する場所です。密度 1/2 を超えると隙間は車より少なく、どの隙間の左にも常に車があるので、すべての隙間が毎ステップ動き、流量は隙間の密度 \(1-\rho\) です。',
 [p('rho','Density ρ','密度 ρ',0.05,0.95,0.05,0.35),c('model','Model','模型',0,1,1,0,[['rule 184, deterministic','ルール 184、決定論的'],['random braking, p = 0.3','ランダムな減速、p = 0.3']]),p('steps','Steps shown','表示するステップ数',40,120,10,80)])])
