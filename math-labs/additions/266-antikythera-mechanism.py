# Addition by hand: the Antikythera mechanism (exec'd by build.py). All three labs are 3D.
add_expansion('antikythera-mechanism','The Antikythera mechanism: a bronze computer of the sky','アンティキティラの機械：青銅の天文計算機',r"""In 1901 sponge divers brought up a lump of corroded bronze from a Roman-era wreck off the Greek island of Antikythera. Inside it were gears. X-ray scans have since shown thirty of them, cut by hand in the second or early first century BC, and nothing as intricate is known for more than a thousand years afterwards.

The machine was a box the size of a large book with a crank on its side. Turning the crank moved the Sun and the Moon round a zodiac on the front, and led two long pointers along spiral dials on the back, one a calendar of 235 months, the other a list of eclipses.

Everything it knew was stored in numbers of teeth: 19 years are 235 months, 223 months bring back the eclipses, and the Moon does not move at a steady speed. These experiments turn the crank, look closely at the two wheels that make the Moon hurry and lag, and follow the eclipse dial beside the sky it describes.""",r"""1901 年、ギリシャのアンティキティラ島の沖で、海綿とりの潜水夫が、ローマ時代の沈没船から腐食した青銅の塊を引き上げました。その中には歯車がありました。その後の X 線撮影で 30 枚が確かめられています。紀元前 2 世紀から前 1 世紀初めに手で切られたもので、これほど精巧なものは、その後 1000 年以上知られていません。

機械は大きな本ほどの箱で、横にクランクがついていました。クランクを回すと、前面の黄道の上を太陽と月が動き、裏面では 2 本の長い針がらせんの盤をたどります。一方は 235 か月の暦、もう一方は食の一覧です。

機械の知識は、すべて歯の数に収められていました。19 年は 235 か月であること、223 か月で食が繰り返すこと、そして月の速さは一定ではないことです。ここでの実験では、クランクを回し、月を急がせたり遅らせたりする 2 枚の歯車を近くで見て、食の盤を、それが表す空と並べてたどります。""",'engineering','Gear ratios, fractions and prime factors, angles and circles','歯車の比、分数と素因数分解、角度と円','T. Freeth and others · A Model of the Cosmos in the ancient Greek Antikythera Mechanism (Scientific Reports, 2021)','https://www.nature.com/articles/s41598-021-84310-w',[
L('ak-gears','1. Turn the crank','1. クランクを回す',
 r"""The crank turns a small crown gear, and the crown gear drives the largest wheel in the machine, 13 cm across with 223 teeth. One turn of that wheel is one year, and it carries the pointer of the Sun. Every other pointer is a fraction of a year, and every fraction is made by gears.

Try: Turn the crank by its wooden grip, then trace the Moon’s train and count how often the Moon passes the Sun.

Two meshing wheels turn in the inverse ratio of their teeth, and in opposite directions. Two wheels on one arbor turn together. A train is therefore a product of fractions, and the designer’s problem was to find fractions with small enough numbers. The Moon goes round the zodiac 254 times in 19 years, and \(254=2\times127\), so somewhere there has to be a wheel with 127 teeth. It is there, in the largest fragment.

The same 19 years hold 235 months, because each month is a lap in which the Moon overtakes the Sun: \(254-19=235\). A calendar on the back follows them along a spiral of five turns. The pointer is fixed to a sliding bar, and a pin at its end rides in the groove, so the pointer grows longer as it goes round.

Thirty gears survive, and 28 of them are drawn here. The wheels in pale gray are lost, and are restored here because the trains cannot reach their dials without them.""",
 r"""クランクは小さな冠歯車を回し、冠歯車が機械で最も大きな歯車を動かします。直径 13 cm、歯数 223 です。この歯車の 1 回転が 1 年で、太陽の針を運びます。ほかの針はすべて 1 年の何分の何かで動き、その分数はすべて歯車で作られています。

試す：木の握りでクランクを回してください。次に月の歯車列を選び、月が太陽を何回追い越すかを数えてください。

かみ合う 2 枚の歯車は、歯数の逆の比で、互いに逆向きに回ります。同じ軸の 2 枚は一緒に回ります。したがって歯車列は分数の積で、設計者の課題は、十分に小さな数でできた分数を見つけることでした。月は 19 年で黄道を 254 周します。\(254=2\times127\) なので、どこかに歯数 127 の歯車がなければなりません。それは最も大きな断片の中に残っています。

同じ 19 年には 235 か月があります。1 か月とは、月が太陽を 1 回追い越すまでの時間だからです。\(254-19=235\) です。裏面の暦は、5 周のらせんに沿ってこれをたどります。針は滑る棒についていて、先端のピンが溝に沿って進むので、回るにつれて針が長くなります。

残っている歯車は 30 枚で、ここではそのうち 28 枚を描いています。淡い灰色で描いた歯車は失われたもので、それがなければ歯車列が盤に届かないため、ここで補っています。""",
 [('Two wheels in mesh','かみ合う 2 枚の歯車',r"\frac{\omega_2}{\omega_1}=-\frac{N_1}{N_2}"),
  ('Moon, turns a year','月、1 年の回転数',r"\frac{64}{38}\cdot\frac{48}{24}\cdot\frac{127}{32}=\frac{254}{19}"),
  ('Months in 19 years','19 年の月数',r"254-19=235"),
  ('Calendar pointer, turns a year','暦の針、1 年の回転数',r"\frac{64}{38}\cdot\frac{53}{96}\cdot\frac{15}{53}=\frac{5}{19}"),
  ('Eclipse pointer, turns a year','食の針、1 年の回転数',r"\begin{aligned}&\frac{64}{38}\cdot\frac{53}{96}\cdot\frac{27}{223}\cdot\frac{188}{53}\cdot\frac{30}{54}\\&\quad=\frac{4\cdot235}{19\cdot223}\end{aligned}")],
 r'The crown gear has 48 teeth, so one turn of the crank moves the main wheel by \(48/223\) of a turn: 0.215 of a year, or 78.6 days. In that time the Moon’s pointer makes \(0.215\times13.368=2.88\) turns and the Sun’s 0.215, so the Moon has gained 2.66 laps: that many months have passed. A whole year takes \(223/48=4.65\) turns of the crank, and the full 19-year calendar 88.3. The machine’s month is \(19\times365.2422/235=29.5302\) days, against a true mean value of 29.5306.',
 r'冠歯車の歯数は 48 なので、クランク 1 回転で主歯車は \(48/223\) 回転します。0.215 年、つまり 78.6 日です。その間に月の針は \(0.215\times13.368=2.88\) 回転、太陽の針は 0.215 回転するので、月は 2.66 周ぶん先に進みます。それだけの月数が過ぎたことになります。1 年にはクランク \(223/48=4.65\) 回転、19 年の暦全体には 88.3 回転が必要です。機械の 1 か月は \(19\times365.2422/235=29.5302\) 日で、実際の平均は 29.5306 日です。',
 r'Tooth counts follow the reconstruction published in 2006 and 2008; the exact counts of damaged wheels, among them the main wheel, carry an uncertainty of one or more teeth. The case, the plates, the pointers and the crank are modern restorations, and so are the wheels in gray. The lettering is a selection of inscriptions that can be read on the fragments, laid out by eye, and the calendar shows only the beginnings of the month names. Two surviving wheels are not drawn: the small one that turned the ball of the Moon’s phase, hidden under its cap, and one of 63 teeth whose place is disputed. The front once also showed the planets; those gears are lost and are left out.',
 r'歯数は 2006 年と 2008 年に発表された復元に従っています。主歯車を含め、傷んだ歯車の正確な歯数には 1 枚以上の不確かさがあります。箱、板、針、クランクは現代の復元で、灰色の歯車も同じです。文字は断片から読み取れる銘文の一部を見た目で配置したもので、暦には月の名の最初の部分だけを示しています。残っている歯車のうち 2 枚は描いていません。月の満ち欠けの球を回した小さな歯車（蓋の下に隠れます）と、置かれた場所に議論のある歯数 63 の歯車です。前面にはかつて惑星も示されていましたが、その歯車は失われているため省いています。',
 'Why must the machine contain a wheel whose tooth count is a multiple of 127?','歯数が 127 の倍数である歯車が、機械に必要なのはなぜですか？',
 r'The Moon’s ratio is \(254/19\), and 127 is a prime factor of 254. A product of tooth counts can only contain the prime 127 if one of the counts does.',
 r'月の比は \(254/19\) で、127 は 254 の素因数です。歯数の積に素数 127 が含まれるのは、歯数のどれかが 127 を含むときだけです。',
 [p('n','Crank turns','クランクの回転',0,90,0.005,7.4),c('view','View','見え方',0,3,1,3,[['Front','前面'],['Back','裏面'],['Back off','裏面を外す'],['Spread apart','層を離す']]),c('train','Trace a train','歯車列',0,2,1,0,[['Moon','月'],['19-year calendar','19 年の暦'],['Eclipses','食']])]),
L('ak-pin-slot','2. A Moon that speeds up and slows down','2. 速くなり、遅くなる月',
 r"""The Moon does not cross the sky at a steady speed. It covers almost 15° in a day when it is closest to the Earth and less than 12° when it is farthest. Gears can only pass on a steady turn, or so it seems. The makers got an uneven one from two wheels of 50 teeth, a pin and a slot.

Try: Drag the pin round and watch the blue line pull ahead of the orange one, then set the two centers together.

One wheel sits on top of the other, but their centers are 1.1 mm apart. A pin on the lower wheel stands in a slot of the upper one. The lower wheel turns evenly. When the pin is on the side near the upper center, the same travel of the pin swings the upper wheel through a larger angle; on the far side it swings it through a smaller one. The upper wheel hurries once a turn and lags once a turn, and its average speed is unchanged.

There is a second subtlety. The point where the Moon is fastest drifts slowly round the zodiac, once in nearly nine years. So the pair does not sit on the frame. It rides on a large wheel of 223 teeth that turns once in 8.88 years and carries the fast point with it.

The result is Hipparchus’s theory of the Moon in bronze, seventeen centuries before Kepler’s ellipse, and it comes within a third of a degree of the largest lead that the ellipse gives.""",
 r"""月は空を一定の速さで進むわけではありません。地球に最も近いときは 1 日に 15° 近く、最も遠いときは 12° 足らずしか進みません。歯車は一定の回転しか伝えられないように思えます。しかし作り手は、歯数 50 の 2 枚の歯車と、ピンと溝から、むらのある回転を取り出しました。

試す：ピンをドラッグして回し、青い線がオレンジの線より先に出る様子を見てください。次に 2 つの中心を重ねてみてください。

一方の歯車がもう一方の上に重なっていますが、中心は 1.1 mm ずれています。下の歯車のピンが、上の歯車の溝に入っています。下の歯車は一定の速さで回ります。ピンが上の中心に近い側にあるときは、同じだけ進んでも上の歯車はより大きな角度を回り、遠い側ではより小さな角度しか回りません。上の歯車は 1 回転に 1 度ずつ急ぎ、遅れ、平均の速さは変わりません。

もう一つ細かい工夫があります。月が最も速くなる点は、9 年近くかけて黄道をゆっくり 1 周します。そのためこの組は枠には固定されていません。8.88 年で 1 回転する歯数 223 の大きな歯車に乗っていて、最も速くなる点も一緒に運ばれます。

これは、ケプラーの楕円より 1700 年も前に、ヒッパルコスの月の理論を青銅で形にしたものです。最大の進みは、楕円から得られる値と 3 分の 1 度しか違いません。""",
 [('Angle of the upper wheel','上の歯車の角度',r"\psi=\theta+\arctan\frac{d\sin\theta}{r-d\cos\theta}"),
  ('Largest lead','最大の進み',r"\sin(\psi-\theta)_{\max}=\frac dr"),
  ('Speed of the upper wheel','上の歯車の速さ',r"\frac{d\psi}{d\theta}=\frac{r(r-d\cos\theta)}{r^2+d^2-2rd\cos\theta}"),
  ('Lead on an ellipse','楕円での進み',r"\nu-M\approx 2e\sin M"),
  ('Slow turn of the carrier','土台の歯車の遅い回転',r"\begin{aligned}&\frac{64}{38}\cdot\frac{53}{96}\cdot\frac{27}{223}\\&\quad=\frac{1}{8.88}\ \text{turns a year}\end{aligned}")],
 r'The pin stands \(r=9.6\) mm from its own center and the centers are \(d=1.1\) mm apart. The largest lead is \(\arcsin(1.1/9.6)=6.58^\circ\). Nearest the upper center the pin is \(9.6-1.1=8.5\) mm from it, and the upper wheel turns \(9.6/8.5=1.13\) times as fast as the lower one; farthest away the ratio is \(9.6/10.7=0.90\). The Moon’s pointer then moves between 14.87° and 11.83° a day, about a mean of 13.18°. An ellipse with \(e=0.0549\) gives a largest lead of 6.29° and speeds from 14.72° to 11.83°.',
 r'ピンは自分の中心から \(r=9.6\) mm のところにあり、2 つの中心は \(d=1.1\) mm 離れています。最大の進みは \(\arcsin(1.1/9.6)=6.58^\circ\) です。上の中心に最も近いとき、ピンはそこから \(9.6-1.1=8.5\) mm で、上の歯車は下の歯車の \(9.6/8.5=1.13\) 倍の速さで回ります。最も遠いときの比は \(9.6/10.7=0.90\) です。月の針の速さは、平均 13.18° を中心に、1 日 14.87° から 11.83° の間で変わります。\(e=0.0549\) の楕円では、最大の進みは 6.29°、速さは 14.72° から 11.83° です。',
 r'The distances 1.1 mm and 9.6 mm were measured in X-ray scans of a corroded and slightly shrunken object. The ellipse is itself an approximation: the Sun’s pull changes the Moon’s real motion by a further degree or more, which neither the machine nor the dashed curve includes. When the distance between the centers is changed here, the upper pair of wheels is resized to stay in mesh.',
 r'1.1 mm と 9.6 mm という距離は、腐食して少し縮んだ遺物の X 線画像から測った値です。楕円もそれ自体が近似で、実際の月の運動は太陽の引力でさらに 1 度以上変わります。それは機械にも破線の曲線にも入っていません。ここで中心間の距離を変えると、かみ合いを保つように上の組の歯車の大きさを変えています。',
 'Why does the pin and slot leave the average speed of the Moon unchanged?','ピンと溝を使っても、月の平均の速さが変わらないのはなぜですか？',
 r'The pin holds the two wheels together, so each full turn of the lower wheel brings the upper one round exactly once. The lead grows and shrinks, but it is back at zero after every turn.',
 r'ピンが 2 枚の歯車をつないでいるので、下の歯車が 1 回転すれば上の歯車もちょうど 1 回転します。進みは大きくなったり小さくなったりしますが、1 回転ごとにゼロに戻ります。',
 [p('day','Day','日',0,55.1,0.1,7.3),p('off','Distance between the centers (mm)','中心間の距離（mm）',0,1.5,0.1,1.1)]),
L('ak-eclipse','3. Eighteen years to an eclipse','3. 食が戻るまでの 18 年',
 r"""Eclipses come back. After 223 months, 18 years and 11 days, the Sun, the Earth and the Moon return to almost the same arrangement, and so do the eclipses, in the same order. The lower dial on the back of the machine is that list, wound into a spiral of four turns with 223 cells.

Try: Press Next eclipse a few times and watch the Moon meet the shadow each time the pointer reaches a sign.

An eclipse of the Moon needs a full Moon in the Earth’s shadow, and an eclipse of the Sun needs a new Moon whose shadow touches the Earth. Neither happens every month, because the Moon’s orbit is tilted by about 5°. Only near the two nodes, where the orbit crosses the Sun’s path, are the three bodies in line. The Moon passes a node 242 times in 223 months, and these two whole numbers are the reason that the pattern repeats.

The cells near a node carry signs: Σ for Selene, the Moon, and Η for Helios, the Sun, with the hour of the eclipse beneath. In the reconstruction 51 cells are marked, with 38 eclipses of the Moon and 27 of the Sun.

The period is 6585 days and 8 hours. Because of the 8 hours, each eclipse of the next round comes a third of a day later, and for the Sun a third of the way round the Earth. A small dial inside the spiral kept count of the rounds and told the user to add 0, 8 or 16 hours.""",
 r"""食は戻ってきます。223 か月、つまり 18 年と 11 日の後、太陽と地球と月はほとんど同じ配置に戻り、食も同じ順番で繰り返します。機械の裏面の下の盤はその一覧で、223 の区画をもつ 4 周のらせんに巻いてあります。

試す：「次の食」を何回か押し、針が印に届くたびに月が影に出会う様子を見てください。

月食には、満月が地球の影に入ることが必要です。日食には、新月の影が地球に触れることが必要です。月の軌道は約 5° 傾いているので、どちらも毎月は起こりません。3 つの天体が一直線に並ぶのは、軌道が太陽の通り道と交わる 2 つの交点の近くだけです。月は 223 か月に交点を 242 回通ります。この 2 つの整数が、同じ並びが繰り返す理由です。

交点に近い区画には印があります。Σ は月（セレーネー）、Η は太陽（ヘーリオス）で、その下に食の時刻が記されています。復元では 51 の区画に印があり、月食が 38 回、日食が 27 回です。

周期は 6585 日と 8 時間です。この 8 時間のために、次の周の食は 1 日の 3 分の 1 だけ遅れ、日食なら地球の 3 分の 1 だけ離れた場所で起こります。らせんの内側の小さな盤は何周目かを数え、0、8、16 時間のどれを足すかを使う人に示しました。""",
 [('The Saros','サロス周期',r"\begin{aligned}223\times29.5306&=6585.32\ \text{days}\\242\times27.2122&=6585.36\ \text{days}\end{aligned}"),
  ('Moon’s angle from the node, month to month','交点からの月の角度、1 か月ごとの増加',r"\Delta F=360^\circ\times\frac{242}{223}=390.67^\circ"),
  ('Eclipse of the Moon','月食の条件',r"|F|\lesssim15^\circ\ \text{at full Moon}"),
  ('Three rounds','3 周',r"3\times6585.32\approx19756\ \text{days}")],
 r'From one full Moon to the next the angle from the node grows by \(390.67^\circ\), which is \(30.67^\circ\) past a full turn. Six months later it has grown by \(184.0^\circ\): the Moon is near the other node, only \(4.0^\circ\) farther along than before. So eclipses come in runs, six months apart, until the \(4.0^\circ\) steps carry the full Moon out of the band of \(\pm15^\circ\). A run therefore has \(30/4.0\approx7\) or 8 eclipses, and then the signs jump by five months to begin a new run. On the dial the Moon’s signs at months 2, 8, 14, 20, 26 and 32 belong to one run, and the next begins at 37.',
 r'満月から次の満月まで、交点からの角度は \(390.67^\circ\)、つまり 1 周より \(30.67^\circ\) 多く増えます。6 か月では \(184.0^\circ\) です。月はもう一方の交点の近くにいて、前より \(4.0^\circ\) だけ先に進んでいます。そのため食は 6 か月おきに続き、\(4.0^\circ\) ずつの歩みで満月が \(\pm15^\circ\) の帯から出ると途切れます。1 つの続きは \(30/4.0\approx7\) から 8 回で、その後は 5 か月に縮まって新しい続きが始まります。盤では、2、8、14、20、26、32 の月の月食の印が 1 つの続きで、次は 37 から始まります。',
 r'The signs follow the published reconstruction of 2008; 18 marked cells can be read on the fragments, and the rest are inferred from the pattern. The sky is a model with even motions in which the Moon’s distance from the node alone decides, with limits chosen to give back that published list. The sizes, the distances and the tilt of the orbit are not to scale: all are enlarged together. The months start at the new Moon that opens the dial.',
 r'印は 2008 年に発表された復元に従っています。断片から読み取れる印のある区画は 18 で、残りは規則性から推定されたものです。空は一定の速さで動く模型で、交点からの月の距離だけで食が決まり、その限界は発表された一覧を再現するように選んでいます。大きさ、距離、軌道の傾きは縮尺どおりではなく、すべて一緒に拡大しています。月の数え方は、盤の最初の新月から始めています。',
 'Why is there no eclipse at most full Moons?','ほとんどの満月で食が起こらないのはなぜですか？',
 r'The Moon’s orbit is tilted about 5° to the Sun’s path, and the Earth’s shadow at the Moon’s distance is only about 1.4° wide. Unless the full Moon is near a node, it passes above or below the shadow.',
 r'月の軌道は太陽の通り道に対して約 5° 傾いていて、月の距離での地球の影の幅は約 1.4° しかありません。満月が交点の近くにないかぎり、月は影の上か下を通り過ぎます。',
 [p('m','Months since the start','最初からの月数',0,223,0.05,7.5),c('cyc','Round of the dial','盤の何周目か',0,2,1,0,[['First','1 周目'],['Second','2 周目'],['Third','3 周目']])])])
