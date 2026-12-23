# Addition by hand: the lithium-ion cell and its charger (exec'd by build.py). Lab 3 is 3D.
add_expansion('lithium-ion','Lithium-ion cells and chargers','リチウムイオン電池と充電器',r"""A lithium-ion cell stores energy by moving lithium between two solids. Discharged, the lithium sits in a metal oxide; charging pulls it out and packs it between the layers of graphite, where it would rather not be, and the cell gives the energy back as the lithium returns.

The voltage between the two tells how full the cell is, but only when no current is flowing: under load the voltage sags by the current times the cell’s internal resistance, and that one fact explains most of what batteries do in daily life.

It is why a cold phone dies with charge left, why an old battery feels weaker long before it holds less, why fast charging slows down near the top, and why a cell built for a power tool differs from one built for a laptop. These experiments drain a cell, charge it, and open it up.""",r"""リチウムイオン電池は、二つの固体の間でリチウムを移動させてエネルギーを蓄えます。放電した状態では、リチウムは金属酸化物の中にあります。充電はそれを引き出して、黒鉛の層の間に詰め込みます。そこはリチウムにとって居心地の悪い場所で、リチウムが戻るときにセルはエネルギーを返します。

二つの固体の間の電圧からセルの残量が分かりますが、それは電流が流れていないときに限ります。負荷がかかると、電圧は電流と内部抵抗の積だけ下がります。日常の電池のふるまいの大半は、この一つの事実から説明できます。

冷えたスマートフォンが残量を残したまま切れる理由、古い電池が容量の減少よりずっと早く弱く感じられる理由、急速充電が満充電の近くで遅くなる理由、電動工具用のセルがノートパソコン用と違う理由です。ここでの実験では、セルを放電し、充電し、開けてみます。""",'engineering','Ohm’s law, power and energy, exponential functions','オームの法則、電力とエネルギー、指数関数','Battery University · BU-409: Charging Lithium-ion','https://batteryuniversity.com/article/bu-409-charging-lithium-ion',[
L('liion-discharge','1. Discharge: voltage under load','1. 放電：負荷をかけたときの電圧',
 r"""At rest, the voltage of a cell depends only on how much lithium is in each electrode, falling from 4.2 V full to about 3.0 V empty with a long, gently sloping middle near 3.7 V. Draw a current and the terminals show less than that, because the ions must be pushed through the electrolyte and into the solid particles, and that costs voltage in proportion to the current: the cell behaves like an ideal source in series with a small resistance.

Try: Draw a larger current, then cool the cell, and watch it reach the cut-off earlier.

Equipment switches off when the terminal voltage reaches a cut-off, not when the lithium runs out. A larger current reaches the cut-off earlier, and so does a larger resistance, which is what cold and age both produce: ions move more slowly in a cold electrolyte, and an old cell has grown a thicker film on its graphite.""",
 r"""電流が流れていないとき、セルの電圧は、それぞれの電極にあるリチウムの量だけで決まります。満充電の 4.2 V から空の約 3.0 V まで下がり、その間に 3.7 V 付近のゆるやかに傾いた長い部分があります。電流を流すと、端子にはそれより低い電圧が現れます。イオンを電解液の中に押し通し、固体の粒子の中へ押し込まなければならず、それに電流に比例した電圧が必要だからです。セルは、理想的な電源に小さな抵抗を直列につないだもののようにふるまいます。

試す：電流を大きくし、次にセルを冷やして、終止電圧に早く達する様子を見てください。

機器の電源が切れるのは、リチウムがなくなったときではなく、端子電圧が終止電圧に達したときです。電流が大きいほど早く終止電圧に達し、抵抗が大きくても同じです。低温と劣化はどちらも抵抗を大きくします。冷えた電解液の中ではイオンの動きが遅くなり、古いセルでは黒鉛の表面の被膜が厚くなっているからです。""",
 [('Voltage under load','負荷時の電圧',r"V=V_{\rm oc}(s)-I\,R\,k(s)"),
  ('State of charge','残量',r"s=1-\frac{q}{Q}"),
  ('Resistance and temperature','抵抗と温度',r"R(T)=R_{25}\exp\!\left[\frac{E_a}{R_g}\Bigl(\frac1T-\frac1{298\ \mathrm K}\Bigr)\right]"),
  ('Heat','発熱',r"P_{\rm heat}=I^{2}R")],
 r'A new 3.0 Ah cell with 35 mΩ at 25 °C delivers 2.97 Ah and 10.7 Wh at 3 A (a rate of 1C). At 15 A the terminals start 0.5 V lower, the cell reaches 2.8 V after only 2.18 Ah and 7.1 Wh, and 7.9 W of heat is made inside it. At 0 °C the resistance is 73 mΩ and a 6 A load gets 2.40 Ah. After 500 cycles the capacity is 2.53 Ah and the resistance 46 mΩ.',
 r'25 °C で 35 mΩ の新品の 3.0 Ah セルは、3 A（1C の放電率）で 2.97 Ah、10.7 Wh を取り出せます。15 A では端子電圧が最初から 0.5 V 低く、わずか 2.18 Ah、7.1 Wh で 2.8 V に達し、内部で 7.9 W の熱が発生します。0 °C では抵抗は 73 mΩ になり、6 A の負荷で取り出せるのは 2.40 Ah です。500 回の充放電の後には、容量は 2.53 Ah、抵抗は 46 mΩ になります。',
 r'The open-circuit curve is a smooth fit of the right general shape for a nickel-manganese-cobalt cell, and the resistance is a single number that grows as the cell empties. A real cell also responds slowly: its voltage keeps sagging for minutes under load and recovers afterwards, and it warms itself up as it works, which lowers the resistance again. Ageing depends on temperature, voltage and current, not on cycle count alone.',
 r'開回路電圧の曲線は、ニッケル・マンガン・コバルト系のセルのおおよその形に合わせた滑らかな近似で、抵抗はセルが空に近づくにつれて大きくなる一つの数値として扱っています。実際のセルは応答がゆっくりで、負荷をかけると電圧は数分にわたって下がり続け、その後で回復します。また動作中に自分で温まり、それによって抵抗がまた下がります。劣化は充放電の回数だけでなく、温度、電圧、電流によって変わります。',
 'Why does a phone in the cold switch off while still showing charge?','寒いところでスマートフォンが、残量があると表示したまま電源が切れるのはなぜですか？',
 r'Cold raises the cell’s internal resistance two or three times. The phone’s current then causes a larger voltage drop inside the cell, the terminal voltage touches the cut-off, and the phone shuts down. The lithium is still there, and the phone works again once the cell warms.',
 r'低温では、セルの内部抵抗が 2 倍から 3 倍になります。するとスマートフォンが流す電流による電圧降下がセルの中で大きくなり、端子電圧が終止電圧に達して、電源が切れます。リチウムはまだ残っているので、セルが温まればまた使えます。',
 [p('cr','Discharge rate (multiples of capacity, C)','放電率（容量の倍数、C）',0.1,5,0.1,1),p('T','Temperature (°C)','温度（°C）',-10,45,1,25),p('n','Age (charge cycles)','劣化（充放電の回数）',0,800,10,0)]),
L('cc-cv-charging','2. Charging: constant current, then constant voltage','2. 充電：定電流、そして定電圧',
 r"""Charging runs the same resistance the other way: the charger must apply the cell’s own voltage plus the drop across its resistance. Two limits apply. The current must not be so large that lithium arrives at the graphite faster than it can move in, or it plates the surface as metal. And the terminal voltage must never exceed about 4.2 V, above which the electrolyte starts to break down.

Try: Charge with a small current, then with a large one, and compare how long each stage lasts.

A charger therefore works in two stages. It holds the current until the terminals reach the limit; because of the resistive drop this happens before the cell is full. Then it holds the voltage and lets the current fall away, finishing when it has dropped to a small fraction of the cell’s capacity per hour. The first stage is fast and fills most of the cell; the second is slow, and the faster the first, the more is left for the second.""",
 r"""充電では、同じ抵抗が逆向きに効きます。充電器は、セル自身の電圧に内部抵抗での電圧降下を足した電圧をかけなければなりません。制限は二つあります。電流が大きすぎて、リチウムが黒鉛の中へ入っていける速さより速く届くと、表面に金属として析出してしまいます。また、端子電圧は約 4.2 V を決して超えてはなりません。それを超えると電解液が分解し始めます。

試す：小さい電流、次に大きい電流で充電し、それぞれの段階の長さを比べてください。

そのため充電器は二段階で働きます。まず、端子が上限に達するまで電流を一定に保ちます。抵抗による電圧降下があるので、これはセルが満充電になる前に起こります。次に、電圧を一定に保って電流が減るのに任せ、電流がセルの容量に対して小さな割合まで下がったところで終了します。第一段階は速く、セルの大部分を満たします。第二段階は遅く、第一段階が速いほど、第二段階に残される分が増えます。""",
 [('Voltage limit','電圧の上限',r"V=V_{\rm oc}(s)+IR\le V_{\max}"),
  ('Filling rate','充電の速さ',r"\frac{ds}{dt}=\frac{I}{Q}"),
  ('Current at constant voltage','定電圧での電流',r"I_{\rm CV}=\frac{V_{\max}-V_{\rm oc}(s)}{R}"),
  ('End of charging','充電の終了',r"\text{stop when } I<\frac{Q}{20\ \mathrm h}")],
 r'At 3 A (1C) the terminals reach 4.2 V after 56 minutes with the cell 94 per cent full, and the taper takes another 11 minutes: 67 minutes in all, with 80 per cent reached at 48 minutes. At 6 A the constant-current stage ends at 84 per cent after 25 minutes, 80 per cent comes at 24 minutes, and the whole charge takes 40 minutes. At 9 A the total is still 32 minutes. Limiting the voltage to 4.10 V stores 94 per cent of the full charge.',
 r'3 A（1C）では、端子は 56 分で 4.2 V に達し、そのときセルは 94 % まで満たされています。電流の減衰にさらに 11 分かかり、合計は 67 分です。80 % に達するのは 48 分です。6 A では、定電流の段階は 25 分後に 84 % で終わり、80 % に達するのは 24 分、充電全体では 40 分かかります。9 A でも合計は 32 分です。電圧を 4.10 V に制限すると、満充電の 94 % が蓄えられます。',
 r'The cell is treated as a voltage source and a fixed resistance. Real fast charging is limited by lithium plating and by heat more than by this simple voltage limit, so chargers step the current down in stages as the cell fills and slow down when it is cold; the model has none of that and would let a cold cell charge at full current, which a real charger refuses to do.',
 r'セルは、電圧源と一定の抵抗として扱っています。実際の急速充電は、この単純な電圧の制限よりも、リチウムの析出と発熱によって制限されます。そのため充電器は、セルが満たされるにつれて電流を段階的に下げ、低温では充電を遅くします。このモデルにはそれが含まれておらず、冷えたセルにも最大の電流で充電してしまいますが、実際の充電器はそれを拒みます。',
 'Why does the last fifth of a charge take so long?','充電の最後の 5 分の 1 に長い時間がかかるのはなぜですか？',
 r'Near full, the cell’s own voltage is close to the 4.2 V limit, so only a small voltage is left to drive current through the internal resistance. The charger has to hold the voltage and accept whatever current that small difference pushes, which shrinks towards zero as the cell fills.',
 r'満充電の近くでは、セル自身の電圧が上限の 4.2 V に近いので、内部抵抗に電流を流すための電圧がわずかしか残りません。充電器は電圧を一定に保ち、その小さな差が流す電流を受け入れるしかありません。この電流は、セルが満たされるにつれて 0 に近づきます。',
 [p('c','Charging current (multiples of capacity, C)','充電電流（容量の倍数、C）',0.2,3,0.05,1),p('vm','Voltage limit (V)','電圧の上限（V）',4.0,4.2,0.01,4.2),p('T','Temperature (°C)','温度（°C）',0,45,1,25)]),
L('cell-jelly-roll','3. Inside the cell: the jelly roll','3. セルの中：巻回体',
 r"""The working part of a cell is a sandwich a third of a millimeter thick: copper foil coated on both sides with graphite, a porous plastic separator, aluminum foil coated on both sides with a lithium metal oxide, and another separator, all soaked in a liquid electrolyte that carries lithium ions but not electrons. Capacity is set by how much coating there is, so to get a useful amount into a small can the sandwich is made as a long strip and wound into a spiral.

Try: Change the thickness of the coating and compare the number of turns, the capacity and the resistance.

For a given can, the thickness of the coating is the main choice. A thick coating stores more charge in each turn, but leaves room for fewer turns and so less foil area, and the ions must travel further through it; resistance rises steeply. Cells for laptops choose thick coatings; cells for power tools choose thin ones.""",
 r"""セルの働く部分は、厚さ 3 分の 1 ミリメートルのサンドイッチです。両面に黒鉛を塗った銅箔、多孔質の樹脂のセパレーター、両面にリチウム金属酸化物を塗ったアルミニウム箔、もう 1 枚のセパレーターが重なり、全体に電解液がしみ込んでいます。電解液はリチウムイオンを通しますが、電子は通しません。容量は塗布した活物質の量で決まるので、小さな缶に十分な量を収めるために、このサンドイッチを長い帯にして渦巻き状に巻きます。

試す：塗布の厚さを変え、巻き数、容量、抵抗を比べてください。

缶が決まっていれば、主な選択は塗布の厚さです。厚く塗ると 1 周あたりに多くの電荷を蓄えられますが、巻ける回数が減って箔の面積が小さくなり、イオンが塗布層の中を進む距離も長くなるので、抵抗が急に大きくなります。ノートパソコン用のセルは厚い塗布を、電動工具用のセルは薄い塗布を選びます。""",
 [('Length of the strip','帯の長さ',r"\ell=\frac{\pi\,(r_o^{2}-r_i^{2})}{p}"),
  ('Thickness of the sandwich','サンドイッチの厚さ',r"p=2t_c+t_{\rm Al}+2t_a+t_{\rm Cu}+2t_{\rm sep}"),
  ('Capacity','容量',r"Q=2\,\ell\,w\;t_c\,c_V")],
 r'With a 70 µm cathode coating the stack is \(140+15+154+10+32=351\) µm thick, so between radii of 2.0 mm and 8.6 mm there are 18.8 turns and the strip is \(\pi(8.6^2-2.0^2)/0.351=626\) mm long. Coated on both sides and 58 mm wide, that is 726 cm² of electrode; at 587 mAh per cm³ of coating it holds 2.98 Ah, about 10.9 Wh, in a cell of 52 g: 210 Wh/kg. A 40 µm coating gives 29 turns, 2.66 Ah and 20 mΩ; a 100 µm coating gives 14 turns, 3.14 Ah and 57 mΩ.',
 r'正極の塗布が 70 µm のとき、積層の厚さは \(140+15+154+10+32=351\) µm です。半径 2.0 mm から 8.6 mm の間に 18.8 周巻け、帯の長さは \(\pi(8.6^2-2.0^2)/0.351=626\) mm です。両面に塗布した幅 58 mm の帯なので、電極の面積は 726 cm² で、塗布層 1 cm³ あたり 587 mAh とすると 2.98 Ah、約 10.9 Wh を蓄えます。セルの質量は 52 g で、210 Wh/kg です。40 µm の塗布では 29 周、2.66 Ah、20 mΩ、100 µm の塗布では 14 周、3.14 Ah、57 mΩ になります。',
 r'The cell is a generic 18650 with representative dimensions and materials, not a particular product; the windings are drawn at their true pitch, so they are fine lines until you zoom in. The resistance model is a simple scaling. The color change of the graphite is real (fully lithiated graphite is golden) but is shown here on the cut edge for clarity.',
 r'セルは代表的な寸法と材料をもつ一般的な 18650 で、特定の製品ではありません。巻きは実際の間隔で描いているので、拡大するまでは細い線に見えます。抵抗のモデルは単純な比例の近似です。黒鉛の色の変化は実際に起こります（完全にリチウムが入った黒鉛は金色です）が、ここでは分かりやすいように切断面に示しています。',
 'Why can a power-tool cell deliver far more current than a laptop cell of the same size?','同じ大きさでも、電動工具用のセルがノートパソコン用のセルよりはるかに大きな電流を出せるのはなぜですか？',
 r'Its electrode coatings are thinner. That fits more turns, and so more foil area, into the can, and gives the ions a shorter path, so the internal resistance is much lower and less voltage and heat are lost at high current. The price is less active material and a lower capacity.',
 r'電極の塗布が薄いからです。薄いと缶の中により多くの回数を巻けて箔の面積が増え、イオンの通る道も短くなるので、内部抵抗がずっと低くなり、大きな電流でも失われる電圧と熱が少なくなります。その代わりに活物質が減り、容量は小さくなります。',
 [p('tc','Cathode coating thickness (µm)','正極の塗布の厚さ（µm）',30,120,2,70),p('soc','State of charge (%)','充電状態（%）',0,100,1,50)])])
