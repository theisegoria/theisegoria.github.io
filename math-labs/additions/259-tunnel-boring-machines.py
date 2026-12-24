# Addition by hand: tunnel boring machines (exec'd by build.py). All three labs are 3D.
add_expansion('tunnel-boring-machines','Tunnel boring machines: a factory that crawls underground','シールドマシン：地下を進む工場',r"""Digging a hole through soft, wet ground under a city is mostly a problem of keeping the hole from closing. The soil wants to fall in, the water wants to flow in, and the street above wants to follow them both.

A tunnel boring machine is a steel tube that solves this by never leaving the ground unsupported. At its front a slow wheel cuts the soil. Behind the wheel the cut soil itself, held under pressure, props up the ground ahead. At its tail, under cover of the steel, concrete segments are bolted into a ring, and the machine pushes itself forward off the ring it has just built.

It is a digger, a dam, a conveyor and a factory for its own tunnel. These experiments cut one open and run it, balance the pressure on its face, and show how identical rings of concrete can make a tunnel turn.""",r"""都市の下の軟らかく水を含んだ地盤に穴を掘るとき、いちばんの問題は、穴がふさがらないようにすることです。土は崩れ込もうとし、水は流れ込もうとし、上の道路はその両方についていこうとします。

シールドマシンは、地盤を支えのない状態にしないことでこれを解決する、鋼の筒です。先頭では、ゆっくり回るカッターヘッドが土を削ります。その後ろでは、削った土そのものが圧力をかけられて、前方の地盤を支えます。後部では、鋼の筒に守られながらコンクリートのセグメントがリングに組み立てられ、機械は組んだばかりのリングを押して前へ進みます。

掘削機であり、ダムであり、コンベヤーであり、自分のトンネルを造る工場でもあるのです。ここでの実験では、機械を切り開いて動かし、切羽の圧力をつり合わせ、同じ形のコンクリートリングでトンネルを曲げる方法を見ます。""",'engineering','Pressure, hydrostatics, friction, vectors and rotations','圧力、静水圧、摩擦、ベクトルと回転','M. King, I. Thomas and A. Stenning · Crossrail project: machine-driven tunnels on the Elizabeth line, London (ICE Proceedings, 2017)','https://learninglegacy.crossrail.co.uk/wp-content/uploads/2017/04/Machine-driven-tunnels-on-the-Elizabeth-line-London.pdf',[
L('tbm-cutterhead','1. Drive the machine','1. 機械を動かす',
 r"""The trick of an earth pressure machine is that it uses what it digs. The wheel turns only once or twice a minute and shaves off a few centimeters each time. The loosened soil falls through the openings into a sealed chamber and fills it.

Try: Turn the screw too slowly and too quickly and watch the pressure leave the green band. Then press Play and let the machine build a ring.

The only way out of the chamber is a long screw. If the screw takes away exactly what the wheel brings in, the soil in the chamber stays packed at a steady pressure, and that pressure holds up the ground. Turn the screw faster and the pressure falls; push the machine harder and it rises.

Hydraulic jacks round the tail push against the last ring of the lining. When they are fully out, the machine stops, the jacks draw back a few at a time, and an arm lifts the next ring into place, piece by piece, in the gap they leave. Then the jacks push off the new ring.

So the tunnel grows by one ring width at a time, and the machine can never go backward.""",
 r"""土圧式の機械の工夫は、掘った土をそのまま使うことです。カッターヘッドは 1 分間に 1、2 回しか回らず、1 回に数センチメートルずつ削ります。ほぐれた土は、開口部を通って密閉されたチャンバーに入り、そこを満たします。

試す：スクリューを遅すぎる速さと速すぎる速さで回し、圧力が緑の帯から外れるのを見てください。次に再生を押して、機械にリングを組み立てさせてください。

チャンバーからの出口は、長いスクリューだけです。カッターヘッドが運び込む分をちょうどスクリューが運び出せば、チャンバーの土は一定の圧力で詰まったままになり、その圧力が地盤を支えます。スクリューを速く回すと圧力は下がり、機械を強く押し進めると上がります。

後部に並んだ油圧ジャッキは、最後に組んだリングを押します。ジャッキが伸びきると機械は止まり、ジャッキが数本ずつ縮んで、できたすき間に腕が次のリングを 1 個ずつ持ち上げて組み立てます。それが終わると、ジャッキは新しいリングを押します。

こうしてトンネルはリング 1 つ分ずつ延びていき、機械が後戻りすることはできません。""",
 [('Soil coming in','入ってくる土',r"Q_{\rm in}=s\,\frac{\pi D^2}{4}\,v"),('Soil going out','出ていく土',r"Q_{\rm out}=V_sN+\kappa P"),('Steady pressure','つり合いの圧力',r"P=\frac{Q_{\rm in}-V_sN}{\kappa}"),('Cut on each turn','1 回転で削る厚さ',r"p=\frac vn"),('Thrust','推力',r"F=P\,\frac{\pi D^2}{4}+\mu\,\pi DL\,\bar\sigma'")],
 r'The bore is 7.1 m across, an area of \(39.6\) m². At 50 mm a minute, with the soil loosened by 1.2, the chamber receives \(39.6\times0.05\times1.2=2.38\) m³ a minute. Each turn of the screw carries 0.234 m³, so 7.3 turns a minute remove 1.71 m³ and the pressure settles at 303 kPa, about three times atmospheric pressure. The thrust is then 22 MN, the weight of some 2200 tonnes. At 1.5 turns a minute the wheel cuts 33 mm each time round. A ring takes 32 minutes to push and 30 to build.',
 r'掘削の直径は 7.1 m で、面積は \(39.6\) m² です。毎分 50 mm で進み、土が 1.2 倍にほぐれるとき、チャンバーには毎分 \(39.6\times0.05\times1.2=2.38\) m³ の土が入ります。スクリューは 1 回転で 0.234 m³ を運ぶので、毎分 7.3 回転では 1.71 m³ を運び出し、圧力は 303 kPa に落ち着きます。大気圧の約 3 倍です。このときの推力は 22 MN で、約 2200 トンの重さにあたります。カッターヘッドが毎分 1.5 回転なら、1 回転で 33 mm 削ります。リング 1 つには、掘進に 32 分、組立てに 30 分かかります。',
 r'The size of the bore, the ring of seven segments and a key, its 1.6 m width and the wheel being about 55% open are published figures from a railway tunnel in London; the machine itself is generic. The leak of the screw, \(\kappa\), stands for all the ways in which pressure drives soil out, and its value is chosen to give realistic pressures, not measured. The needed band uses a cover of 15 m and the limits explained in the next experiment. The equipment that follows the machine is reduced to a belt and a deck.',
 r'掘削の直径、7 個のセグメントと K セグメントからなるリング、1.6 m の幅、約 55 % のカッターヘッドの開口率は、ロンドンの鉄道トンネルで公表されている値です。機械そのものは一般的な形です。スクリューの漏れ \(\kappa\) は、圧力が土を押し出すはたらきをまとめて表したもので、現実的な圧力になるように選んだ値であり、測定値ではありません。必要な圧力の範囲は、土かぶり 15 m として、次の実験で説明する限界から求めています。機械の後ろに続く設備は、ベルトと床だけに簡略化しています。',
 'What happens if the screw turns faster than the wheel can fill the chamber?','カッターヘッドがチャンバーを満たすより速くスクリューが回ると、どうなりますか？',
 r'The soil in the chamber loosens and its pressure falls below that of the ground and water in front. Soil and water then flow in faster than the machine advances, ground is lost, and the street above sinks. The cure is to slow the screw or to push faster.',
 r'チャンバーの土がゆるみ、その圧力が前方の土と水の圧力を下回ります。すると、機械が進むより速く土と水が流れ込み、地盤が失われて上の道路が沈みます。スクリューを遅くするか、機械を速く進めれば直ります。',
 [p('screw','Screw speed (turns per minute)','スクリューの回転数（毎分）',2,16,0.1,7.3),p('adv','Advance (mm per minute)','掘進速度（mm／分）',20,80,1,50),p('rpm','Wheel speed (turns per minute)','カッターヘッドの回転数（毎分）',0.8,2.5,0.1,1.5)]),
L('tbm-face','2. Keeping the ground still','2. 地盤を動かさない',
 r"""Two things press on the front of the machine. The grains of soil lean on it, though they also lean on one another and carry much of their own load. The water between them leans with its whole weight.

Try: Drag the support pressure below the limit and then above it. Then lower the water table and see how much easier the job becomes.

The machine must press back hard enough, but not too hard. If it presses too softly, a wedge of soil in front slides in, and the ground above it drops like the filling of a chimney. If it presses too hard, it lifts the ground overhead.

The lower limit is worst at the bottom of the face, where the load is greatest, and the upper one at the top, where the cover is thinnest. In shallow tunnels the two limits come close together, and sometimes no pressure is safe.

Even a good drive loses a little ground, usually around one percent of the tunnel’s volume. At the surface that loss appears as a shallow trough shaped like a bell curve: the deeper the tunnel, the wider and shallower it is.""",
 r"""機械の前面を押すものは 2 つあります。1 つは土の粒です。ただし、土の粒は互いに支え合い、荷重の多くを自分たちで受けもっています。もう 1 つは粒の間の水で、こちらは重さのすべてで押してきます。

試す：支える圧力を下限より下へ、次に上限より上へドラッグしてください。それから地下水面を下げて、どれだけ楽になるかを見てください。

機械は、十分に強く、しかし強すぎないように押し返さなければなりません。弱すぎると、前方のくさび形の土が滑り込み、その上の土が煙突の中身のように抜け落ちます。強すぎると、上の地盤を持ち上げてしまいます。

下限が最も厳しいのは、荷重が最大になる切羽の下端で、上限が最も厳しいのは、土かぶりが最も薄い上端です。浅いトンネルでは 2 つの限界が近づき、安全な圧力がなくなることもあります。

うまく掘っても、地盤はわずかに失われます。ふつうはトンネルの体積の 1 % 前後です。その分は、地表では釣鐘形の浅いくぼみになって現れます。トンネルが深いほど、くぼみは広く浅くなります。""",
 [('Water and grains','水と粒',r"\begin{aligned}u&=\gamma_w(z-h_w)\\\sigma'_v&=\gamma z-u\end{aligned}"),('Sideways push of the grains','粒が横へ押す力',r"\sigma'_h=\tan^2\!\Bigl(45^\circ-\frac\varphi2\Bigr)\sigma'_v"),('Limit at the bottom','下端での下限',r"P\ge1.5\,\sigma'_h+1.05\,u"),('Limit at the top','上端での上限',r"P\le\frac{\sigma_v}{1.1}"),('Settlement','沈下',r"S(y)=\frac{V}{\sqrt{2\pi}\,i}\,e^{-y^2/2i^2}"),('Width of the trough','くぼみの幅',r"i\approx0.5\,z_0")],
 r'With 15 m of cover and water 2 m below the street, the bottom of the face is 22.1 m down. The water there presses with \(9.81\times20.1=197\) kPa and the grains with \(\frac13(442-197)=82\) kPa, so the lower limit is \(1.5\times82+1.05\times197=330\) kPa. At the top the upper limit is \(300/1.1=273\) kPa. Because the soil in the chamber also grows heavier with depth, by 14 kPa a meter, this means between 280 and 322 kPa at the axis. One percent of lost volume, 0.396 m³ for each meter, sinks the street by 17 mm over a trough with \(i=9.3\) m.',
 r'土かぶりが 15 m で、地下水面が道路の 2 m 下にあるとき、切羽の下端は深さ 22.1 m です。そこでの水圧は \(9.81\times20.1=197\) kPa、粒の圧力は \(\frac13(442-197)=82\) kPa なので、下限は \(1.5\times82+1.05\times197=330\) kPa です。上端での上限は \(300/1.1=273\) kPa です。チャンバーの土の圧力も 1 m 深くなるごとに 14 kPa ずつ増えるので、軸の深さでは 280 kPa から 322 kPa の間になります。体積の 1 %、つまり 1 m あたり 0.396 m³ が失われると、道路は \(i=9.3\) m のくぼみとなって 17 mm 沈みます。',
 r'The factors 1.5, 1.05 and 1.1 follow a lecture on tunneling at TU Delft; other codes use other rules, and real designs check wedges in three dimensions. The soil is uniform sand without cohesion, 20 kN/m³. The wedge, the chimney and the lifted cone are drawn schematically where a limit is broken, and the depth of the crater is not computed. The settlement depends only on the lost volume you set, not on the pressure, although in practice poor pressure control is what causes the loss.',
 r'係数 1.5、1.05、1.1 は、デルフト工科大学のトンネルの講義によります。ほかの基準では別の規則を使い、実際の設計ではくさびを 3 次元で調べます。土は粘着力のない一様な砂で、重さは 20 kN/m³ としています。限界を超えたときのくさび、煙突、持ち上がる円錐は模式的なもので、穴の深さは計算していません。沈下は設定した体積損失だけで決まり、圧力にはよりません。ただし実際には、圧力の管理が悪いことが損失の原因になります。',
 'Why does lowering the water table make tunneling so much easier?','地下水面を下げると、なぜトンネル工事がずっと楽になるのですか？',
 r'Grains support one another, so only about a third of their weight pushes sideways. Water supports nothing: it pushes sideways with its full pressure. Taking the water away removes the larger part of the load on the face, and also the flow that washes soil into the machine.',
 r'粒は互いに支え合うので、横へ押すのはその重さの約 3 分の 1 だけです。水は何も支えず、横にも全圧で押します。水がなくなると、切羽にかかる荷重の大部分が消え、土を機械の中へ流し込む水の流れもなくなります。',
 [p('press','Support pressure at the axis (kPa)','軸の深さで支える圧力（kPa）',0,700,5,300),p('cover','Cover over the tunnel (m)','土かぶり（m）',6,30,0.5,15),p('water','Depth of the water table (m)','地下水面の深さ（m）',0,40,0.5,2),p('phi',r'Friction angle of the soil \(\varphi\) (°)',r'土の内部摩擦角 \(\varphi\)（°）',22,42,1,30),p('vl','Volume lost (%)','体積損失（%）',0.2,3,0.1,1)]),
L('tbm-lining','3. Rings that steer','3. 曲がるためのリング',
 r"""A tunnel lined with straight rings would be straight. Real tunnels follow streets, rivers and stations, yet the factory casts only one kind of ring. The secret is that the ring is very slightly a wedge.

Try: Drag the gold point round the front ring. Then put the two keys opposite each other, and next in the same place. Press Play to see a ring assembled.

Each ring here is a little narrower at its key, the last and smallest piece, than on the opposite side. Stack such rings with every key at the top and the tunnel climbs; put the keys on the right and it turns right. Put them alternately on opposite sides and the wedges cancel.

Rings can be joined only where the bolt holes meet, here in sixteen positions, so the crew steers by choosing one of sixteen turns for every ring. Mixing directions gives any gentler curve, just as stepping alternately forward and sideways gives a slanting path.

The key goes in last. It is a wedge itself, slid in along the tunnel, and once it is home the ring is locked: soil and water pressing from outside only squeeze it tighter, like the stones of an arch.""",
 r"""まっすぐなリングだけで造ったトンネルは、まっすぐになります。実際のトンネルは道路や川や駅に合わせて曲がりますが、工場で造るリングは 1 種類だけです。秘密は、リングがごくわずかにくさび形になっていることです。

試す：金色の点をドラッグして、手前のリングのまわりを動かしてください。次に、2 つの K セグメントを反対側に、それから同じ位置に置いてみてください。再生を押すと、リングの組立てが見られます。

ここでのリングは、最後にはめる最も小さい K セグメントの所で、反対側より少し狭くなっています。K セグメントをすべて上にして並べると、トンネルは上へ向かい、右に置くと右へ曲がります。交互に反対側へ置くと、くさびは打ち消し合います。

リングは、ボルトの穴が合う位置でしかつなげません。ここでは 16 か所です。作業員は、リングごとに 16 通りの回し方から 1 つを選んでトンネルの向きを決めます。向きを混ぜれば、もっとゆるい曲線も作れます。前と横に交互に歩くと、斜めに進めるのと同じです。

K セグメントは最後に入ります。それ自体がくさび形で、トンネルに沿って差し込まれ、はまるとリングが固まります。外から押す土と水は、アーチの石と同じように、リングをいっそう強く締めつけるだけです。""",
 [('Width round the ring','リングのまわりの幅',r"w(\theta)=W-\frac t2\cos\theta"),('Tilt of one ring','リング 1 つの傾き',r"\delta=\frac{t}{D}"),('Tightest curve','最も急な曲線',r"R_{\min}=\frac{W}{\delta}=\frac{WD}{t}"),('Two keys at \\(\\alpha\\) and \\(\\beta\\)','K セグメントが \\(\\alpha\\) と \\(\\beta\\) のとき',r"R=\frac{R_{\min}}{\cos\frac{\alpha-\beta}2}")],
 r'The ring is \(D=6.8\) m across and \(W=1.6\) m wide. A difference of \(t=40\) mm between its widest and narrowest sides tilts one face against the other by \(0.04/6.8\) rad, or 0.337 degrees, and gives a tightest curve of \(1.6\times6.8/0.04=272\) m. With keys alternately one hole to either side of the right-hand point, 45 degrees apart, the radius is \(272/\cos22.5^\circ=294\) m. After 24 rings, 38.4 m, the tunnel is 2.5 m to the right of straight ahead.',
 r'リングの外径は \(D=6.8\) m、幅は \(W=1.6\) m です。最も広い側と最も狭い側の差が \(t=40\) mm のとき、両面の傾きの差は \(0.04/6.8\) rad、つまり 0.337 度で、最も急な曲線の半径は \(1.6\times6.8/0.04=272\) m になります。K セグメントを、真右から穴 1 つ分ずつ両側に、45 度離して交互に置くと、半径は \(272/\cos22.5^\circ=294\) m です。24 個のリング、38.4 m を進むと、トンネルはまっすぐ進んだ場合より 2.5 m 右にあります。',
 r'Diameter, width and the seven segments and key are from a published railway tunnel; the taper and the sixteen bolt positions are typical choices, not taken from it. Some makers put the key on the widest side instead, which only reverses the rule. The rings are taken as rigid, and the gaps between segments are drawn at about a centimeter to make them visible. A real crew must also keep the ring centered in the tail of the machine, which limits the choice.',
 r'外径、幅、7 個のセグメントと K セグメントという構成は、公表されている鉄道トンネルの値です。くさびの大きさと 16 か所のボルト位置は一般的な例で、そのトンネルの値ではありません。K セグメントを最も広い側に置く方式もありますが、規則が逆になるだけです。リングは剛体とし、セグメントの間のすき間は、見えるように約 1 cm で描いています。実際の作業では、リングを機械の後部の中央に保つ必要もあるので、選べる位置はさらに限られます。',
 'How can identical wedge-shaped rings make a straight tunnel?','同じくさび形のリングで、どうしてまっすぐなトンネルができるのですか？',
 r'Turn every second ring by half a circle. The narrow side of one then lies against the wide side of the next, so the tilt of each pair cancels. The center line makes tiny alternate kinks of a fraction of a degree, but on average it runs straight.',
 r'1 つおきにリングを半回転させます。すると、一方の狭い側が次のリングの広い側に並び、2 つの傾きが打ち消し合います。中心線はごくわずかに交互に折れますが、平均するとまっすぐ進みます。',
 [p('b','Key of the front ring and every other one (sixteenths of a turn)','手前のリングと 1 つおきのリングの K セグメント（16 分の 1 回転単位）',0,15,1,5),p('a','Key of the rings between (sixteenths of a turn)','その間のリングの K セグメント（16 分の 1 回転単位）',0,15,1,3),p('taper','Difference in width (mm)','幅の差（mm）',0,60,2,40)])])
