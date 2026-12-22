# Addition by hand: the washing machine (exec'd by build.py). Lab 3 is 3D.
add_expansion('washing-machines','Washing machines: tumbling, spinning and staying put','洗濯機：たたき洗い、脱水、そして揺れを抑える',r"""A front-loading washing machine uses one drum at two very different speeds. Slowly, it lifts the washing and drops it into the water, and the trick is to turn just slowly enough that gravity can still pull the clothes off the wall. Fast, it pins everything to the wall with hundreds of times the force of gravity and flings the water out through the holes.

Between the two it has to pass through a speed at which the whole tub wants to shake itself to pieces, and it must then spin smoothly with a lopsided load that nobody arranged.

These experiments find the speed at which washing stops falling, measure what a faster spin buys, and hang the tub on its springs with a lump of wet towels inside.""",r"""ドラム式洗濯機は、一つのドラムを、大きく異なる二つの速さで使います。ゆっくり回すと、洗濯物を持ち上げて水の中に落とします。重力が洗濯物を壁から引き離せる程度に、十分ゆっくり回すのがこつです。速く回すと、重力の数百倍の力ですべてを壁に押し付け、水を穴から飛ばします。

その間に、外槽全体が激しく揺れようとする回転数を通過しなければならず、その後は、誰も整えていない偏った洗濯物を入れたまま、滑らかに回らなければなりません。

ここでの実験では、洗濯物が落ちなくなる回転数を求め、高速の脱水で何が得られるかを測り、ぬれたタオルのかたまりを入れた外槽をばねでつり下げます。""",'engineering','Circular motion, projectile motion, a mass on a spring','円運動、放物運動、ばねに付いたおもり','J. P. Den Hartog · Mechanical Vibrations (Dover), chapter 2 on rotating unbalance and vibration isolation','https://store.doverpublications.com/products/9780486647852',[
L('drum-tumble','1. Tumbling: the speed at which washing falls','1. たたき洗い：洗濯物が落ちる回転数',
 r"""A garment resting against the wall of a turning drum is moving in a circle, and something must supply the inward force that a circle needs. Near the bottom the wall supplies it easily.

Try: Raise the drum speed until the garment no longer falls, then change the drum diameter and find the new critical speed.

As the garment climbs past the level of the axle, gravity begins to point partly inward and does some of the work, so the wall has to push less. At the height where the inward part of gravity alone is enough, the wall pushes with nothing, and above that the garment would have to be pulled outward to stay on, which a wall cannot do. It lets go and falls as a thrown object would.

If the drum turns fast enough that even at the very top gravity is not enough, the garment never lets go. That critical speed depends only on the radius of the drum.""",
 r"""回るドラムの壁に寄りかかった洗濯物は、円運動をしていて、円運動に必要な内向きの力を何かが与えなければなりません。底の近くでは、壁がたやすくそれを与えます。

試す：洗濯物が落ちなくなるまでドラムの回転数を上げてください。次にドラムの直径を変えて、新しい臨界の回転数を探してください。

洗濯物が軸の高さを超えて上がると、重力が一部内向きになってその役目の一部を担うので、壁が押す力は小さくなります。重力の内向きの成分だけで足りる高さでは、壁はまったく押していません。それより上では、洗濯物が壁にとどまるには外向きに引っ張られなければなりませんが、壁にそれはできません。洗濯物は壁を離れ、投げられた物体のように落ちます。

ドラムが十分速く回って、一番上でも重力では足りなければ、洗濯物は決して離れません。この臨界の回転数は、ドラムの半径だけで決まります。""",
 [('Push of the wall','壁が押す力',r"N=m\left(\omega^{2}r-g\sin\alpha\right)"),
  ('Release angle','離れる角度',r"\sin\alpha_{\rm release}=\frac{\omega^{2}r}{g}"),
  ('Critical speed','臨界の回転数',r"\omega_{\rm crit}=\sqrt{\frac{g}{r}}")],
 r'A drum 48 cm across has \(r=0.24\) m, so \(\omega_{\rm crit}=\sqrt{9.81/0.24}=6.39\) rad/s, which is 61 rpm. At a washing speed of 48 rpm, \(\omega^{2}r/g=0.62\): the washing lets go 38° above the horizontal, rises a little further, then falls 41 cm and lands at 2.9 m/s. At 60 rpm it lets go almost at the top and falls only 7 cm.',
 r'直径 48 cm のドラムは \(r=0.24\) m なので、\(\omega_{\rm crit}=\sqrt{9.81/0.24}=6.39\) rad/s、つまり毎分 61 回転です。洗いの回転数である毎分 48 回転では \(\omega^{2}r/g=0.62\) で、洗濯物は水平より 38° 上で壁を離れ、もう少し上がってから 41 cm 落ち、2.9 m/s で着水します。毎分 60 回転では、ほぼ一番上で離れ、7 cm しか落ちません。',
 r'The garment is a point that does not slide on the wall, which the lifters make roughly true, and it flies without air resistance or collisions with other washing. A real load is a tangled mass that fills a third of the drum, so machines are tuned by experiment around the speed this gives.',
 r'洗濯物は、壁の上を滑らない一つの点としています。これは、リフターのおかげでおおよそ成り立ちます。空気抵抗や、ほかの洗濯物との衝突も無視しています。実際の洗濯物は、ドラムの 3 分の 1 を占めるもつれたかたまりなので、洗濯機は、ここで求めた回転数の付近で、実験によって調整されます。',
 r'A larger drum must turn more slowly to wash. Why, and what does the washing gain from it?',r'大きいドラムは、洗うときにもっとゆっくり回さなければなりません。なぜですか。また、洗濯物にとって何が良いのですか。',
 r'The critical speed is \(\sqrt{g/r}\), which falls as the radius grows, so the washing speed must fall with it. The gain is a longer drop: the fall is a fixed fraction of the diameter, and a higher fall means a harder landing and more flexing of the cloth.',
 r'臨界の回転数は \(\sqrt{g/r}\) で、半径が大きいほど小さくなるので、洗いの回転数も下げなければなりません。良い点は、落下が長くなることです。落下の高さは直径の一定の割合なので、高く落ちるほど着水が強く、布がよく揉まれます。',
 [p('rpm','Drum speed (rpm)','ドラムの回転数（rpm）',20,80,1,48),p('dia','Drum diameter (cm)','ドラムの直径（cm）',40,60,2,48)]),
L('spin-extraction','2. Spinning the water out','2. 脱水',
 r"""Well above the critical speed the washing is pressed against the wall with a force many times its weight. It is convenient to count that force in units of gravity: the ratio of the inward acceleration \(\omega^{2}r\) to \(g\).

Try: Raise the spin speed and compare how quickly the force grows with how little extra water comes out near the top.

Water in the cloth feels the same pull and is driven outward through the fabric and the holes in the drum. Because the pull goes as the square of the speed, a modest increase in rpm is a large increase in force.

But the water does not all come out. Some sits in the large gaps between threads and leaves readily; the rest is held in the fine spaces inside each yarn by surface tension, and the finer the space the harder it is to shift. So the water left falls quickly at first and then flattens toward a floor that only heat can remove.""",
 r"""臨界の回転数よりずっと速いと、洗濯物は、自分の重さの何倍もの力で壁に押し付けられます。この力は、重力を単位にして数えると便利です。内向きの加速度 \(\omega^{2}r\) と \(g\) の比です。

試す：脱水の回転数を上げて、力が急に増える一方、高い回転数では出る水があまり増えないことを確かめてください。

布の中の水も同じ力を受け、布とドラムの穴を通って外へ押し出されます。力は回転数の 2 乗に比例するので、回転数を少し上げるだけで、力は大きく増えます。

しかし、水がすべて出るわけではありません。糸と糸の間の大きなすき間にある水は簡単に出ますが、残りは、一本一本の糸の中の細かいすき間に表面張力で保持されていて、すき間が細かいほど動かしにくくなります。そのため、残る水は最初は急に減り、その後は、熱でしか取り除けない下限に向かって横ばいになります。""",
 [('Force in units of gravity','重力を単位とした力',r"G=\frac{\omega^{2}r}{g}"),
  ('Speed of the wall','壁の速さ',r"v=\omega r"),
  ('Water left in the cloth','布に残る水',r"\begin{aligned}&\text{water left}\approx0.38+0.55\,e^{-G/300}\\&\quad\text{kg per kg of dry cotton}\end{aligned}")],
 r'At 1400 rpm, \(\omega=146.6\) rad/s. With \(r=0.24\) m the pull is \(146.6^{2}\times0.24/9.81=526\,g\) and the wall moves at 127 km/h. Cotton is left holding 48 per cent of its dry weight, so a 7 kg load carries 3.3 kg of water, which takes 2.4 kWh to evaporate. At 1000 rpm the pull is \(268\,g\), 60 per cent is left, and the load carries 0.9 kg more water.',
 r'毎分 1400 回転では \(\omega=146.6\) rad/s です。\(r=0.24\) m のとき、力は \(146.6^{2}\times0.24/9.81=526\,g\) で、壁は時速 127 km で動きます。綿には乾いた重さの 48 % の水が残るので、7 kg の洗濯物には 3.3 kg の水があり、これを蒸発させるには 2.4 kWh が必要です。毎分 1000 回転では力は \(268\,g\) で、60 % が残り、洗濯物の水は 0.9 kg 多くなります。',
 r'The curve for water left is a fit through the spin-drying classes printed on European energy labels for cotton, not a physical law. Synthetics hold far less. Evaporation is costed at 2.6 MJ per kilogram of water, which covers warming it and boiling it off but none of the losses of a real dryer.',
 r'残る水の曲線は、ヨーロッパのエネルギーラベルに記載される綿の脱水等級に合わせた近似で、物理法則ではありません。化学繊維が保持する水は、はるかに少量です。蒸発には、水 1 kg あたり 2.6 MJ かかるとしています。これは水を温めて蒸発させる分で、実際の乾燥機の損失は含めていません。',
 r'Two machines both spin at 1400 rpm, but one has a drum 10 cm wider. Which leaves the washing drier?',r'二台の洗濯機がどちらも毎分 1400 回転で脱水しますが、一方はドラムが 10 cm 大きいとします。洗濯物がよく乾くのはどちらですか。',
 r'The wider one. The pull is \(\omega^{2}r\), so at the same speed it is proportional to the radius: a 58 cm drum gives about a fifth more than a 48 cm one. Rpm alone does not say how hard a machine spins.',
 r'大きいほうです。力は \(\omega^{2}r\) なので、同じ回転数なら半径に比例します。直径 58 cm のドラムは、48 cm のものより約 5 分の 1 大きい力を与えます。回転数だけでは、脱水の強さは分かりません。',
 [p('rpm','Spin speed (rpm)','脱水の回転数（rpm）',400,1800,50,1400),p('dia','Drum diameter (cm)','ドラムの直径（cm）',40,60,2,48),p('load','Dry weight of the load (kg)','洗濯物の乾いた重さ（kg）',2,10,0.5,7)]),
L('spin-balance','3. Balance: springs, dampers and concrete','3. バランス：ばね、ダンパー、コンクリート',
 r"""Wet washing never spreads itself evenly, so the spinning drum carries a lump on one side, and that lump pulls on the axle with a force that grows as the square of the speed. Bolted rigidly to the floor, the machine would hammer the house. So the tub is hung on springs.

Try: Take the drum speed slowly up through the resonance, then make the tub heavier and see how much swing remains.

A mass on springs has its own rate of bouncing, and what happens depends on how the drum speed compares with it. Well below, the tub simply follows the slow pull. Close to it, each turn adds to the last and the swing grows until friction in the dampers limits it.

Well above, the tub has no time to respond: it stays almost still while the drum turns about the center of mass of drum and lump together, and the springs, hardly stretched, pass very little force to the cabinet. The swing that remains is the lump’s mass times its radius, divided by the mass of the tub, so the cure for a small remaining swing is to make the tub heavy.""",
 r"""ぬれた洗濯物は、決して均一には広がりません。そのため、回るドラムの片側にはかたまりがあり、そのかたまりは、回転数の 2 乗で増える力で軸を引っ張ります。床にしっかり固定すると、洗濯機は家を激しく揺らします。そこで、外槽をばねでつり下げます。

試す：ドラムの回転数をゆっくり上げて共振を通過させてください。次に外槽を重くして、残る揺れがどれだけになるかを見てください。

ばねに付いたおもりには、固有の揺れる速さがあり、何が起こるかは、ドラムの回転数とそれとの比で決まります。ずっと遅いとき、外槽はゆっくりした力にそのまま従います。近いときは、一回転ごとに揺れが積み重なり、ダンパーの摩擦が抑えるまで大きくなります。

ずっと速いとき、外槽には応答する時間がありません。外槽はほとんど動かず、ドラムは、ドラムとかたまりを合わせた重心の周りを回ります。ばねはほとんど伸びないので、キャビネットに伝わる力はごくわずかです。残る揺れ幅は、かたまりの質量に半径を掛け、外槽の質量で割ったものです。したがって、残る揺れを小さくするには、外槽を重くします。""",
 [('Swing of the tub','外槽の揺れ幅',r"X=\frac{me}{M}\,\frac{r^{2}}{\sqrt{(1-r^{2})^{2}+(2\zeta r)^{2}}}"),
  ('Speed ratio','回転数の比',r"r=\frac{\omega}{\omega_n},\quad \omega_n=\sqrt{\frac{k}{M}}"),
  ('Force on the floor','床に伝わる力',r"F_{\rm floor}=kX\sqrt{1+(2\zeta r)^{2}}")],
 r'A 60 kg tub on springs of 14.8 kN/m bounces at 2.5 Hz, or 150 rpm. A 0.5 kg lump at 0.24 m gives \(me/M=2\) mm. At 150 rpm with \(\zeta=0.2\) the swing is \(2/(2\times0.2)=5\) mm. At 1400 rpm, \(r=9.3\), the swing is 2.0 mm and the lump sits on the inside of the orbit. The lump pulls on the drum with \(0.5\times0.24\times146.6^{2}=2580\) N, but only 116 N reaches the floor. Halve the tub to 30 kg and the swing at speed doubles to 4.1 mm.',
 r'14.8 kN/m のばねでつられた 60 kg の外槽は、2.5 Hz、つまり毎分 150 回で揺れます。0.24 m の位置にある 0.5 kg のかたまりでは、\(me/M=2\) mm です。毎分 150 回転、\(\zeta=0.2\) のとき、揺れ幅は \(2/(2\times0.2)=5\) mm です。毎分 1400 回転では \(r=9.3\) で、揺れ幅は 2.0 mm となり、かたまりは軌道の内側に来ます。かたまりは \(0.5\times0.24\times146.6^{2}=2580\) N でドラムを引っ張りますが、床に届くのは 116 N だけです。外槽を半分の 30 kg にすると、高速での揺れ幅は 2 倍の 4.1 mm になります。',
 r'The tub is treated as a single mass moving in a circle, with the same stiffness and damping in every direction. A real tub also rocks about two axes, and its dampers are friction struts that grip harder at low speed. The machine in the picture is a generic front-loader drawn to scale; the shaking is enlarged ten times and the rotation slowed so that the phase can be seen.',
 r'外槽は、円を描いて動く一つのおもりとし、剛性と減衰はどの向きでも同じとしています。実際の外槽は二つの軸の周りにも揺れ、ダンパーは低速で強く効く摩擦式の支柱です。図の洗濯機は、一般的なドラム式を縮尺どおりに描いたものです。位相が見えるように、揺れは 10 倍に拡大し、回転は遅くしてあります。',
 r'Why does a machine pause, turn slowly back and forth, and try again before a fast spin?',r'洗濯機が、高速の脱水の前にいったん止まり、ゆっくり左右に回して、やり直すのはなぜですか。',
 r'It has measured too large a lump, from the ripple in the motor’s speed or current as the lump is lifted on each turn. The swing at speed is proportional to the lump, and the resonance must be crossed on the way up, so it loosens the load and lets it settle more evenly before trying again.',
 r'かたまりが大きすぎると判定したからです。かたまりを持ち上げるたびに、モーターの回転数や電流に生じる脈動から測ります。高速での揺れ幅はかたまりに比例し、加速の途中で共振を通過しなければならないので、洗濯物をほぐして、より均一に落ち着かせてからやり直します。',
 [p('rpm','Drum speed (rpm)','ドラムの回転数（rpm）',0,1600,10,1400),p('m','Lump of washing (kg)','洗濯物のかたまり（kg）',0.1,2,0.1,0.5),p('M','Mass of the tub and concrete (kg)','外槽とコンクリートの質量（kg）',30,90,5,60),p('z','Damping ratio','減衰比',0.05,0.5,0.05,0.2)])])
