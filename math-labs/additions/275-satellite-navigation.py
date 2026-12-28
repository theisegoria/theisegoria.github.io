# Addition by hand: satellite navigation (exec'd by build.py). All three labs are 3D.
add_expansion('satellite-navigation','Satellite navigation: where four clocks agree','衛星測位：4 つの時計が一致する場所',r"""Your phone finds its place on the Earth by listening. Far above you, two dozen satellites or more of each navigation system repeat a very dull message: who I am, where I am, and what time it is. The phone never answers. It only compares the times.

Light covers 300 meters in a millionth of a second, so everything depends on clocks. The satellites carry atomic clocks. The phone carries a cheap quartz clock that is wrong by far more than a millionth of a second. The first experiment shows the trick that makes this harmless: one more satellite, and the phone's own clock error becomes just another unknown to solve for.

The second experiment asks how good the answer is. That depends on the sky you can see, and it explains why a map jumps between tall buildings.

The third looks at the clocks themselves. In orbit they do not tick at the rate they have on the ground, for two reasons that Einstein found. Left alone, the error would grow by more than eleven kilometers a day.""",r"""スマートフォンは、耳を澄ますだけで自分の位置を知ります。はるか上空では、測位システムごとに 24 機以上の衛星が、とても単調な知らせを繰り返しています。自分が誰か、どこにいるか、今は何時か、です。スマートフォンは返事をしません。時刻を比べるだけです。

光は 100 万分の 1 秒で 300 メートル進みます。だから、すべては時計にかかっています。衛星には原子時計が載っています。スマートフォンの中にあるのは安い水晶時計で、100 万分の 1 秒よりずっと大きく狂っています。最初の実験では、それを無害にする工夫を見ます。衛星を 1 機増やせば、自分の時計の狂いも、解くべき未知数の 1 つになるのです。

2 つ目の実験では、答えがどれだけ正確かを考えます。それは見えている空によって決まります。高い建物の間で地図の位置が飛ぶ理由もわかります。

3 つ目では時計そのものを見ます。軌道の上の時計は、地上と同じ速さでは進みません。理由は 2 つあり、どちらもアインシュタインが見つけました。放っておくと、誤差は 1 日に 11 キロメートル以上も増えていきます。""",'engineering','Astrodynamics: circular orbits; linear algebra: least squares, inverse matrices','軌道力学（円軌道）、線形代数（最小二乗法、逆行列）','Neil Ashby · Relativity in the Global Positioning System','https://pmc.ncbi.nlm.nih.gov/articles/PMC5253894',[
L('gn-ranging','1. Spheres from a stopwatch','1. ストップウォッチから球面へ',
 r"""A signal that left a satellite at a known time and arrives \(67\) milliseconds later has come \(20{,}200\) kilometers. So you stand somewhere on a sphere of that radius around the satellite. A second satellite gives a second sphere, and a third leaves two points, one of them far out in space.

That would be enough if your own clock were right. It is not. If it runs ahead by \(\delta t\), every delay looks too long by the same amount, and every sphere is too large by \(c\,\delta t\). One millionth of a second makes \(300\) meters.

Try: Drag the point in the right graph until the colored rings meet. Then set the number of satellites to \(3\) and look at the graph again.

With four satellites the wrong clock betrays itself: no point lies on all the spheres. There is only one correction that makes them meet. The receiver does not search for it by hand. It treats the clock error as a fourth unknown beside the three coordinates and solves four equations at once.

The equations are not linear, so the receiver starts with a guess, often the center of the Earth, and improves it by Newton's method. Five or six steps are enough. As a gift, your cheap clock is now right to a small fraction of a millionth of a second.""",
 r"""決まった時刻に衛星を出た信号が \(67\) ミリ秒後に届いたなら、\(20{,}200\) キロメートル進んできたことになります。つまり、あなたは衛星を中心とするその半径の球面のどこかにいます。2 機目の衛星から 2 つ目の球面が、3 機目からは 2 つの点が決まり、そのうち 1 つは宇宙のはるか遠くにあります。

自分の時計が正しければ、これで十分です。しかし正しくはありません。時計が \(\delta t\) だけ進んでいると、どの遅れも同じだけ長く見え、どの球面も \(c\,\delta t\) だけ大きくなります。100 万分の 1 秒で \(300\) メートルです。

試す：右のグラフの点を、色の輪が 1 点に集まるまで動かしてください。次に衛星の数を \(3\) にして、もう一度グラフを見てください。

衛星が 4 機あれば、時計の狂いは隠せません。すべての球面の上にある点がなくなるからです。球面が 1 点で交わる修正は 1 つしかありません。受信機はそれを手で探すわけではなく、時計の誤差を 3 つの座標に並ぶ 4 つ目の未知数とみなし、4 つの方程式をまとめて解きます。

方程式は線形ではないので、受信機はまず地球の中心などを仮の答えとし、ニュートン法で近づけていきます。5、6 回で十分です。おまけに、安い時計も 100 万分の 1 秒よりずっと細かく合います。""",
 [('Measured range','測った距離',r"\rho_i=|\mathbf x-\mathbf s_i|+c\,\delta t"),
  ('Speed of light','光の速さ',r"c=299.792458\ \mathrm{m}/\mu\mathrm{s}"),
  ('One Newton step','ニュートン法の 1 回分',r"\begin{pmatrix}\Delta\mathbf x\\c\,\Delta t\end{pmatrix}=(G^{T}G)^{-1}G^{T}\Delta\rho"),
  ('Rows of G (u: direction to the satellite)','G の行（u は衛星の方向）',r"(-\mathbf u_i^{T},\ 1)")],
 r"A satellite straight overhead is \(26{,}560-6371=20{,}189\) km away, so its signal takes \(20{,}189/299{,}792=0.06734\) s. Now take a simple world with one dimension: satellites at \(0\) and \(50{,}000\) km, you in between. You measure \(20{,}324\) km to the first and \(29{,}724\) km to the second. Together that is \(50{,}048\) km, \(48\) too many, so each range is \(24\) km too long. You stand at \(20{,}300\) km, and your clock runs \(24/0.299792=80\) millionths of a second ahead.",
 r"真上の衛星までの距離は \(26{,}560-6371=20{,}189\) km なので、信号は \(20{,}189/299{,}792=0.06734\) 秒かかります。次に、1 次元の簡単な世界を考えます。衛星は \(0\) km と \(50{,}000\) km にあり、あなたはその間にいます。1 つ目まで \(20{,}324\) km、2 つ目まで \(29{,}724\) km と測りました。合計は \(50{,}048\) km で \(48\) km 多すぎるので、どちらも \(24\) km ずつ長すぎます。あなたは \(20{,}300\) km の地点にいて、時計は \(24/0.299792=80\) マイクロ秒進んでいます。",
 r"The Earth is taken as a ball that stands still, and the signals as straight lines through empty space. Real receivers also allow for the turning of the Earth while the signal is on its way, about \(30\) to \(40\) meters at the equator, and for the delay in the air: some meters to tens of meters in the ionosphere and about \(2\) to \(3\) meters straight up in the lower air. A real cheap clock can be off by much more than \(200\) millionths of a second; the equations do not mind.",
 r"地球は止まっている球、信号は真空の中のまっすぐな線としています。実際の受信機は、信号が届くまでの間に地球が回ること（赤道で約 \(30\) から \(40\) メートル）や、空気の中での遅れも考えに入れます。遅れは電離層で数メートルから数十メートル、下層の大気では真上の方向で約 \(2\) から \(3\) メートルです。本物の安い時計は \(200\) マイクロ秒よりずっと大きく狂うこともありますが、方程式には影響しません。",
 'A phone measures times only. How can it show the right time to a millionth of a second with a cheap clock?','スマートフォンの時計は安いのに、100 万分の 1 秒まで正しい時刻を知ることができるのはなぜですか？',
 r"Because the clock error is one of the four unknowns. When the position is found, the error of the clock is found with it.",r"時計の誤差が 4 つの未知数の 1 つだからです。位置が求まると、時計の誤差も同時に求まります。",
 [p('dt',r'Clock runs ahead by \(\delta t\) (µs)',r'時計の進み \(\delta t\)（µs）',-200,200,1,80),p('n','Satellites','衛星の数',3,8,1,4)]),
L('gn-dop','2. Good skies, bad skies','2. 良い空、悪い空',
 r"""Every measured range is a little wrong, by a few meters. What that does to your position depends on where the satellites stand. If they are spread over the whole sky, their errors check each other. If they crowd together in one corner, a small error of range slides the answer a long way.

Engineers put this into one number, the dilution of precision. Multiply it by the error of a range and you get the error of the place. It depends only on directions, so you can compute it before you measure anything. Below \(2\) is very good, and above \(6\) you should not trust the map.

Try: Choose the street and look at the shape of the cloud from above. Then drag the satellites together overhead and watch the cloud turn into a spike.

Height is nearly always worse than the place on the map. There are satellites on all sides of you, but none below your feet, because the Earth is in the way. So an error of the clock and an error of height look almost alike, and the equations can hardly tell them apart.

In a street the walls hide both sides of the sky. What is left lies along the street, so you know well how far you have come along it, and badly on which side you walk. That is why the map sometimes puts you on the wrong sidewalk.""",
 r"""測った距離には、どれも数メートルの誤差があります。それが位置にどう響くかは、衛星がどこにあるかで決まります。空全体に散らばっていれば、誤差は互いに打ち消し合います。片隅に固まっていると、距離のわずかな誤差で答えが大きくずれます。

技術者はこれを精度低下率という 1 つの数で表します。距離の誤差にこの数を掛けると、位置の誤差になります。方向だけで決まるので、測る前に計算できます。\(2\) より小さければとても良く、\(6\) を超えたら地図を信用しないほうがよいでしょう。

試す：「街路」を選び、雲の形を上から見てください。次に、衛星を真上に集めて、雲が細長く伸びるようすを見てください。

高さは、地図の上の位置よりもたいてい不正確です。衛星はあなたのまわりのどの方向にもありますが、足の下には 1 機もありません。地球がさえぎっているからです。そのため時計の誤差と高さの誤差はよく似た影響を与え、方程式ではほとんど区別できません。

街路では、壁が空の両側を隠します。残る衛星は道に沿って並ぶので、道に沿ってどこまで来たかはよくわかりますが、道のどちら側を歩いているかはよくわかりません。地図がときどき反対側の歩道を示すのは、このためです。""",
 [('Geometry matrix','幾何の行列',r"Q=(G^{T}G)^{-1}"),
  ('Dilution of precision','精度低下率',r"\text{PDOP}=\sqrt{Q_{11}+Q_{22}+Q_{33}}"),
  ('On the map, in height','水平方向と高さ',r"\text{HDOP}=\sqrt{Q_{11}+Q_{22}},\ \ \text{VDOP}=\sqrt{Q_{33}}"),
  ('Error of the position','位置の誤差',r"\sigma_{\text{pos}}=\sigma\cdot\text{PDOP}")],
 r"Take one satellite straight overhead and three on the horizon, \(120^\circ\) apart. Then \(G^TG\) has the entries \(1.5\) and \(1.5\) for east and north, and \(\begin{pmatrix}1&-1\\-1&4\end{pmatrix}\) for height and clock. The inverse gives \(Q_{11}=Q_{22}=\tfrac23\) and \(Q_{33}=\tfrac43\). So \(\text{PDOP}=\sqrt{8/3}=1.633\), and with a range error of \(3\) m the place is good to \(3\cdot1.633=4.9\) m.",
 r"真上に 1 機、地平線上に \(120^\circ\) おきに 3 機の衛星があるとします。\(G^TG\) は、東と北について \(1.5\) と \(1.5\)、高さと時計について \(\begin{pmatrix}1&-1\\-1&4\end{pmatrix}\) となります。逆行列から \(Q_{11}=Q_{22}=\tfrac23\)、\(Q_{33}=\tfrac43\) です。よって \(\text{PDOP}=\sqrt{8/3}=1.633\) となり、距離の誤差が \(3\) m なら、位置の誤差は \(3\cdot1.633=4.9\) m です。",
 r"All ranges get the same error here, and the errors are independent of each other. Real signals from low satellites pass through more air and are worse, which is why receivers use a mask angle. In a street there is a second trouble that the figure leaves out: signals that arrive only after a bounce off a wall, and so come from too far away. The cloud is one standard deviation. The true place lies inside it only about one time in five, and inside a cloud three times as large about \(97\) times in a hundred.",
 r"ここでは、どの距離にも同じ大きさの、互いに無関係な誤差があるとしています。実際には、低い衛星の信号は厚い空気を通るので誤差が大きく、受信機がマスク角を設けるのはそのためです。街路にはもう 1 つ、この図では省いた問題があります。壁で反射してから届き、実際より遠くから来たように見える信号です。雲は標準偏差 1 つ分です。本当の位置がこの中にあるのは約 5 回に 1 回で、3 倍の大きさの雲なら 100 回のうち約 \(97\) 回です。",
 'You add a fifth satellite in a poor place, low and close to another one. Can that make the dilution of precision worse?','5 機目の衛星を、低くてほかの衛星に近い、あまり良くない場所に加えました。精度低下率が悪くなることはありますか？',
 r"No. One more row only adds to \(G^TG\), so no entry on the diagonal of its inverse can grow. A satellite harms only if its own range error is large.",r"ありません。行が 1 つ増えると \(G^TG\) は大きくなるだけなので、逆行列の対角成分が増えることはありません。害になるのは、その衛星の距離の誤差が大きいときだけです。",
 [p('mask','Mask angle (°)','マスク角（°）',0,60,5,5),p('sig',r'Error of one range \(\sigma\) (m)',r'距離 1 つの誤差 \(\sigma\)（m）',.5,10,.5,3),['place','You stand','立つ場所',0,2,1,0,[['in a field','野原'],['beside a tower','高い建物の横'],['in a street','街路']]]]),
L('gn-clocks','3. Einstein in your pocket','3. ポケットの中のアインシュタイン',
 r"""Two effects change the rate of a clock in orbit. Seen from the ground, a clock that moves runs slow. A satellite of the American system flies at \(3.9\) km/s, and its clock loses \(7.2\) millionths of a second a day.

A clock high up, where gravity is weaker, runs fast. At \(20{,}200\) km above the ground it gains \(45.8\) millionths of a second a day. Height wins, and together the clock gains \(38.6\).

Try: Drag the orbit inward until the gold hand stands still. How high is the satellite then?

A space station in a low orbit is so fast that its clocks lose time. Farther out they gain. In between, at a radius of \(9545\) km, about half an Earth radius above the ground, the two effects cancel.

The gain sounds tiny. But light goes \(11.6\) km in \(38.6\) millionths of a second, and it would add up day after day. The engineers' answer is simple: before launch, the clocks are set to tick too slowly by \(4.46\) parts in ten billion. In orbit they then keep the time of the ground. A smaller wobble stays, because no orbit is a perfect circle, and your phone works that out by itself.""",
 r"""軌道の上の時計は、2 つの理由で進み方が変わります。地上から見ると、動いている時計は遅れます。アメリカの測位衛星は秒速 \(3.9\) km で飛ぶので、時計は 1 日に \(7.2\) マイクロ秒遅れます。

重力の弱い高いところにある時計は、速く進みます。地上から \(20{,}200\) km の高さでは、1 日に \(45.8\) マイクロ秒進みます。高さの効果のほうが大きく、合わせて \(38.6\) マイクロ秒進みます。

試す：金色の針が止まるまで、軌道を内側へ動かしてください。そのとき衛星はどれだけの高さにありますか。

低い軌道の宇宙ステーションはとても速いので、時計は遅れます。遠い軌道では進みます。その間の、半径 \(9545\) km、地上から地球の半径の約半分の高さで、2 つの効果が打ち消し合います。

わずかな進みに思えます。しかし光は \(38.6\) マイクロ秒で \(11.6\) km 進み、それが毎日積み重なっていきます。技術者の答えは単純です。打ち上げる前に、時計を 100 億分の \(4.46\) だけ遅く進むように調整しておくのです。すると軌道の上で、地上の時刻と合います。軌道は完全な円ではないので小さな揺れが残りますが、それはスマートフォンが自分で計算します。""",
 [('Rate against the ground','地上に対する進み方',r"\frac{\Delta f}{f}=\Phi_0-\frac{3GM}{2ac^2}"),
  ('Ground potential over c²','地上のポテンシャル（c² で割る）',r"\Phi_0=6.9693\cdot10^{-10}"),
  ('Orbital speed','軌道の速さ',r"v=\sqrt{GM/a}"),
  ('No gain at','進みがなくなる半径',r"a=\frac{3GM}{2c^2\Phi_0}=9545\ \mathrm{km}"),
  ('Wobble of an oval orbit','楕円軌道による揺れ',r"\frac{2e\sqrt{GMa}}{c^2}")],
 r"For \(a=26{,}560\) km, \(\dfrac{GM}{ac^2}=1.6698\cdot10^{-10}\). Height gives \(6.9693-1.6698=5.2995\) and speed gives \(-0.8349\), both in units of \(10^{-10}\). The sum is \(4.4646\cdot10^{-10}\). A day has \(86{,}400\) seconds, so the clock gains \(38.57\) µs, and light covers \(0.299792\cdot38.57=11.56\) km in that time.",
 r"\(a=26{,}560\) km では \(\dfrac{GM}{ac^2}=1.6698\cdot10^{-10}\) です。\(10^{-10}\) を単位にすると、高さの効果は \(6.9693-1.6698=5.2995\)、速さの効果は \(-0.8349\) で、合計は \(4.4646\cdot10^{-10}\) です。1 日は \(86{,}400\) 秒なので、時計は \(38.57\) µs 進み、その間に光は \(0.299792\cdot38.57=11.56\) km 進みます。",
 r"The figure shows the error of one measured distance. If all satellite clocks drifted by exactly the same amount, the unknown clock error of your phone would soak up most of it. But the satellites must agree with each other and with the ground, where their orbits are worked out, so the drift has to go. Real systems also upload fresh corrections from the ground, usually once a day or more often. The formula holds for circular orbits and treats clocks on the ground as resting at sea level on the turning Earth.",
 r"図が示すのは、測った距離 1 つの誤差です。もしすべての衛星の時計がまったく同じだけ進むなら、その大部分はスマートフォンの時計の未知の誤差に吸収されます。しかし衛星どうし、また軌道を計算する地上との間で時刻が合っていなければならないので、ずれは取り除く必要があります。実際のシステムでは、地上からも 1 日に 1 回以上、新しい補正が送られます。式は円軌道の場合のもので、地上の時計は、自転する地球の海面の高さに静止しているとしています。",
 'Clocks on a mountain and at the beach: which one runs faster?','山の上の時計と海辺の時計では、どちらが速く進みますか？',
 r"The one on the mountain, by about \(9\) billionths of a second a day for each kilometer of height. Atomic clocks can measure that easily.",r"山の上の時計です。高さ 1 キロメートルにつき、1 日に約 10 億分の \(9\) 秒速く進みます。原子時計なら簡単に測れます。",
 [p('a',r'Orbit radius \(a\) (km)',r'軌道の半径 \(a\)（km）',6600,45000,10,26560),p('hrs','Hours without correction','直さない時間（時間）',0,24,.5,24)])])
