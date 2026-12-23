# Addition by hand: the elevator (exec'd by build.py). Lab 1 is 3D.
add_expansion('elevators','Elevators: the counterweight and the safety brake','エレベーター：つり合いおもりと非常止め',r"""A lift looks like a box hauled up by a rope, and for most of history that is what it was. Two ideas turned it into something a city could be built round.

The first is balance: hang a weight on the other end of the rope and the motor no longer lifts the car, only the difference between car and weight, and the rope no longer winds onto anything but simply rides over a wheel, held by friction alone.

The second is that a falling car should stop itself. In 1854 Elisha Otis stood on a platform high above a crowd and had the rope cut; a spring drove pawls into the guide rails and the platform stayed where it was. These experiments run a car and its counterweight, test the grip of rope on wheel, and let a car fall until its wedges catch.""",r"""エレベーターは、ロープで引き上げる箱のように見えます。歴史のほとんどの期間、実際にそうでした。それを、都市の中心に据えられるものに変えたのは、二つの考えです。

一つ目は、つり合いです。ロープの反対側の端におもりをつるすと、モーターはもう、かごそのものではなく、かごとおもりの差だけを持ち上げればよくなります。ロープは何かに巻き取られることもなく、摩擦だけで支えられて、車の上を通るだけです。

二つ目は、落ちるかごは自分で止まるべきだという考えです。1854 年、エリシャ・オーチスは、群衆の頭上高くの台に立ち、ロープを切らせました。ばねが爪をガイドレールに押し込み、台はその場にとどまりました。ここでの実験では、かごとつり合いおもりを動かし、ロープと車のグリップを確かめ、くさびが効くまでかごを落とします。""",'engineering','Weight and work, friction, motion under constant acceleration','重さと仕事、摩擦、等加速度運動','E. G. Otis · Improvement in hoisting apparatus, US Patent 31,128 (1861)','https://patents.google.com/patent/US31128A/en',[
L('elevator-shaft','1. Car and counterweight','1. かごとつり合いおもり',
 r"""Raising a load takes work equal to its weight times the height. A car alone weighs more than the people it carries, so a lift that wound its rope onto a drum would spend most of its effort raising and lowering its own cabin. Hang a counterweight on the other end of the rope and the two dead weights cancel.

Try: Change the number of passengers from none to full, and watch where the motor stops lifting and starts to act as a generator.

The motor then supplies only the difference in weight between the two sides, and when the heavier side is going down it supplies nothing: the load drives the motor, which acts as a generator. The counterweight is made equal to the car plus a little under half its rated load, so that the difference is no greater with the car empty than with it full.

A traction machine also needs no drum. The ropes pass over a grooved wheel and are gripped by friction, so the same machine serves a building of any height.""",
 r"""荷物を持ち上げるには、その重さに高さを掛けた仕事が必要です。かごは、それだけで乗客より重いので、ロープをドラムに巻き取る方式では、力のほとんどを、かご自身の上げ下ろしに使うことになります。ロープの反対側の端につり合いおもりをつるすと、二つの重さが打ち消し合います。

試す：乗客の人数を 0 から満員まで変えて、モーターが持ち上げる側から発電機に変わるところを見てください。

モーターは、両側の重さの差だけを支えればよく、重い側が下がるときには、何も供給しません。荷重がモーターを回し、モーターは発電機として働きます。つり合いおもりは、かごの重さに、定格荷重の半分より少し少ない分を加えた重さにします。こうすると、かごが空のときも満員のときも、差は同じ程度に収まります。

トラクション式の巻上機には、ドラムも要りません。ロープは溝付きの車の上を通り、摩擦でつかまれているので、同じ機械が、どんな高さの建物にも使えます。""",
 [('Mass of the counterweight','つり合いおもりの質量',r"m_{\rm cw}=m_{\rm car}+kQ"),
  ('Difference in weight','重さの差',r"F=(L-kQ)\,g"),
  ('Power of the motor','モーターの電力',r"\begin{aligned}P&=\frac{Fv}{\eta}&&(F>0)\\P&=Fv\,\eta&&(F<0)\end{aligned}")],
 r'A 1200 kg car rated for 1000 kg has a counterweight of \(1200+0.45\times1000=1650\) kg. With thirteen people, 975 kg, the car side is 525 kg heavier, and raising it at 1.6 m/s takes \(525\times9.81\times1.6/0.85=9.7\) kW. Empty, the counterweight is 450 kg heavier and going up returns 6.0 kW. Wound on a drum, the full car would need 40 kW and the empty one 22 kW. Climbing 9.6 m with a full car takes 16 Wh.',
 r'定格 1000 kg、質量 1200 kg のかごでは、つり合いおもりは \(1200+0.45\times1000=1650\) kg です。13 人、つまり 975 kg が乗ると、かご側が 525 kg 重くなり、1.6 m/s で上げるには \(525\times9.81\times1.6/0.85=9.7\) kW が必要です。空のときは、つり合いおもりが 450 kg 重く、上昇すると 6.0 kW が戻ります。ドラムに巻き取る方式では、満員のかごに 40 kW、空のかごに 22 kW が必要です。満員のかごで 9.6 m 上がるには、16 Wh かかります。',
 r'The lift is a generic thirteen-person traction machine drawn to scale in a four-storey shaft, with a single wrap of rope and the machine directly above. The weight of the ropes themselves, which matters in tall buildings and is balanced by chains hung under the car, is ignored, as are the energy of speeding up and slowing down and the friction in the guides.',
 r'エレベーターは、一般的な 13 人乗りのトラクション式で、4 階建ての昇降路の中に縮尺どおりに描いています。ロープは 1 回掛けで、巻上機は真上にあります。高い建物で問題になり、かごの下につるした鎖でつり合わせるロープ自身の重さは、無視しています。加速と減速のエネルギーや、ガイドの摩擦も無視しています。',
 r'A lift is carrying one person upward. Is its motor working or generating?',r'エレベーターが、1 人を乗せて上昇しています。モーターは電力を使っていますか、それとも発電していますか。',
 r'Generating. One person is far less than the 450 kg that would balance the counterweight, so the counterweight side is the heavier and is going down. It pulls the car up and turns the motor, which has to hold it back.',
 r'発電しています。1 人は、つり合いおもりとつり合う 450 kg よりずっと軽いので、つり合いおもりの側が重く、下がっています。つり合いおもりがかごを引き上げてモーターを回し、モーターはそれを抑えなければなりません。',
 [p('n','Passengers (75 kg each)','乗客の人数（1 人 75 kg）',0,13,1,13),p('k','Counterweight share of rated load (%)','つり合いおもりに含める定格荷重の割合（%）',0,100,5,45),p('v','Speed (m/s)','速さ（m/s）',0.5,4,0.1,1.6)]),
L('rope-traction','2. Why the ropes do not slip','2. ロープが滑らない理由',
 r"""Nothing fastens the ropes to the wheel that drives them. They stay put because a rope wrapped round a curved surface grips it far more strongly than its friction coefficient would suggest.

Try: Change the angle of wrap and the angle of the V groove, then load the car or accelerate it and see whether the ropes still hold.

Each short length of rope is pressed into the wheel by the tension in it, so it can hold a slightly larger tension on one side than the other; the next length adds a little more in proportion, and the ratio compounds round the wrap. The result is that the largest ratio of pulls that can be held is \(e\) raised to the friction coefficient times the angle of wrap.

Cutting the groove as a V makes the rope wedge between its flanks, so the pressure on it, and the friction, is greater than the rope’s tension alone would give. The lift must be designed so that the ratio between the heavy and the light side stays inside this limit when the car is empty, when it is overloaded, and while it is speeding up or stopping.""",
 r"""ロープは、それを駆動する車に固定されているわけではありません。ロープがその場にとどまるのは、曲面に巻き付いたロープが、摩擦係数から想像されるよりはるかに強く、その面をつかむからです。

試す：巻き付き角と V 溝の角度を変えてください。次に、かごに荷重をかけたり加速したりして、ロープが滑らないかを確かめてください。

ロープの短い一部分は、自分の張力で車に押し付けられるので、片側の張力をもう片側よりわずかに大きく支えられます。次の部分が、同じ割合でもう少し上乗せし、この比が巻き付きに沿って積み重なります。その結果、支えられる引く力の比の最大値は、\(e\) を、摩擦係数と巻き付き角の積だけ累乗したものになります。

溝を V 字形に切ると、ロープが溝の両面の間に挟み込まれ、ロープにかかる圧力と摩擦は、張力だけの場合より大きくなります。エレベーターは、かごが空のとき、荷重を超えたとき、加速や停止のときに、重い側と軽い側の比がこの限界の内側に収まるように設計しなければなりません。""",
 [('Limit before slipping','滑らない限界',r"\frac{T_1}{T_2}\le e^{f\alpha}"),
  ('Friction in the groove','溝の中の摩擦',r"f=\frac{\mu}{\sin(\gamma/2)}"),
  ('Ratio of the pulls','引く力の比',r"\frac{T_1}{T_2}=\frac{m_{\rm heavy}\,(g+a)}{m_{\rm light}\,(g-a)}")],
 r'Steel rope on cast iron has \(\mu\approx0.1\). In a 40° V groove the effective value is \(0.1/\sin20^\circ=0.29\), and over half a turn the limit is \(e^{0.29\times\pi}=2.5\); a round groove would give only \(e^{0.1\pi}=1.37\). With a 1650 kg counterweight, the empty 1200 kg car accelerating at 0.5 m/s² needs \(1650\times10.31/(1200\times9.31)=1.52\), and a car overloaded to 1250 kg needs 1.64. Both are inside 2.5, with a margin of 1.5.',
 r'鋳鉄の上の鋼のロープでは、\(\mu\approx0.1\) です。40° の V 溝では、実効的な値は \(0.1/\sin20^\circ=0.29\) で、半周の巻き付きでは限界は \(e^{0.29\times\pi}=2.5\) です。丸溝では、\(e^{0.1\pi}=1.37\) にしかなりません。つり合いおもりが 1650 kg のとき、0.5 m/s² で加速する空の 1200 kg のかごには \(1650\times10.31/(1200\times9.31)=1.52\) が必要で、1250 kg まで荷重を超えたかごには 1.64 が必要です。どちらも 2.5 の内側にあり、余裕は 1.5 倍です。',
 r'The capstan formula assumes a flexible rope and the same friction everywhere. Real grooves are undercut and wear with use, standards prescribe their own friction values, and the weight of rope hanging on each side adds to the tensions. The counterweight is fixed at the car plus 45 per cent of rated load.',
 r'この式は、柔軟なロープと、どこでも同じ摩擦を仮定しています。実際の溝は、底がえぐられていて、使用とともに摩耗します。規格は独自の摩擦係数を定めていて、両側につり下がるロープの重さも張力に加わります。つり合いおもりは、かごの重さに定格荷重の 45 % を加えたものに固定しています。',
 r'If the counterweight comes to rest on its buffer at the bottom of the shaft while the motor keeps turning, what happens to the car?',r'モーターが回り続けている間に、つり合いおもりが昇降路の底の緩衝器に着いた場合、かごはどうなりますか。',
 r'It stops rising. With the counterweight supported, the rope on that side goes slack, the tension ratio becomes far larger than the wheel can hold, and the wheel turns under the ropes without lifting. The limit on traction keeps the car from being drawn into the top of the shaft.',
 r'上昇が止まります。つり合いおもりが支えられると、その側のロープがたるみ、張力の比は、車が支えられる値よりはるかに大きくなります。車は、ロープの下で空回りし、かごを持ち上げません。トラクションの限界が、かごが昇降路の頂部に引き込まれるのを防ぎます。',
 [p('wrap','Angle of wrap (degrees)','巻き付き角（度）',90,270,5,180),p('gamma','Angle of the V groove (degrees)','V 溝の角度（度）',30,180,5,40),p('mu','Friction of rope on wheel','ロープと車の摩擦係数',0.05,0.2,0.01,0.1),p('load','Load in the car (kg)','かごの中の荷重（kg）',0,1250,25,1000),p('acc','Acceleration (m/s²)','加速度（m/s²）',0,1.5,0.1,0.5)]),
L('safety-gear','3. The safety gear','3. 非常止め装置',
 r"""Lift ropes are several, each able to carry the car alone, and they almost never fail. The safety gear is there for the case in which they all do, or in which the machine lets the car run away.

Try: Change the speed at which the governor trips and the angle of the wedge, and see how far the car falls and slides.

It has two parts. The overspeed governor is a small wheel at the top of the shaft, turned by a light rope fixed to the car. Weights on the wheel swing outward as it spins faster, and at a set speed, a little above the rated speed, they trip a catch that clamps the governor rope.

The car carries on moving, so the stationary rope pulls up a lever on the car, and the lever lifts a pair of hardened wedges into the tapering gap between the car frame and each guide rail. Once a wedge touches the rail, friction drags it further in, and the harder the car pulls, the harder the wedges grip. The car is brought to rest in a short slide.""",
 r"""エレベーターのロープは何本もあり、1 本だけでもかごを支えられるので、切れることはほとんどありません。非常止め装置は、そのすべてが切れた場合や、巻上機がかごを暴走させた場合のためにあります。

試す：調速機が作動する速さとくさびの角度を変えて、かごがどれだけ落ち、どれだけ滑るかを見てください。

装置は、二つの部分でできています。調速機は、昇降路の頂部にある小さな車で、かごに固定された細いロープで回されます。車に付いたおもりは、回転が速くなると外側に振れ、定格速度より少し高い決まった速さで、調速機のロープを挟む留め金を外します。

かごは動き続けるので、止まったロープがかごのレバーを引き上げ、レバーが、焼き入れした一対のくさびを、かごの枠とガイドレールの間の先細りのすき間に持ち上げます。くさびがレールに触れると、摩擦がくさびをさらに引き込み、かごが強く引くほど、くさびは強く食い込みます。かごは、短く滑って止まります。""",
 [('Fall before the trip','作動までの落下',r"d_1=\frac{v_t^{2}-v_r^{2}}{2g}"),
  ('Slide to rest','止まるまでの滑り',r"d_2=\frac{v_t^{2}}{2a}"),
  ('Grip on the rails','レールをつかむ力',r"4\mu N=m(g+a)"),
  ('Self-locking wedge','自ら食い込む条件',r"\tan\theta<\mu\ \ \text{to self-lock}")],
 r'With a rated speed of 1.6 m/s and a governor set at 115 per cent, the trip speed is 1.84 m/s. A car in free fall from 1.6 m/s reaches it after \((1.84^{2}-1.6^{2})/(2\times9.81)=4.2\) cm and 24 ms. Slowing at 0.6 \(g\) it slides \(1.84^{2}/(2\times5.88)=29\) cm, for 33 cm in all. Stopping 2200 kg at that rate takes \(2200\times(9.81+5.88)=34.5\) kN of friction, so with \(\mu=0.3\) each of four wedge faces presses with 28.8 kN. A wedge locks itself if its angle is under \(\arctan0.3=16.7^\circ\).',
 r'定格速度が 1.6 m/s で、調速機の設定が 115 % のとき、作動する速さは 1.84 m/s です。1.6 m/s から自由落下するかごは、\((1.84^{2}-1.6^{2})/(2\times9.81)=4.2\) cm、24 ms でこの速さに達します。0.6 \(g\) で減速すると \(1.84^{2}/(2\times5.88)=29\) cm 滑り、合計で 33 cm です。2200 kg をこの割合で止めるには、\(2200\times(9.81+5.88)=34.5\) kN の摩擦が必要なので、\(\mu=0.3\) のとき、4 つのくさびの面それぞれが 28.8 kN で押します。くさびの角度が \(\arctan0.3=16.7^\circ\) より小さければ、くさびは自分で食い込みます。',
 r'The governor is taken to act the instant the trip speed is reached, and the wedges to give a steady deceleration from that moment; real gear takes a few centimeters to bite. The condition for self-locking ignores the rollers behind the wedge, which are there to make the seat nearly frictionless. Buffers in the pit, door locks and the brake on the machine are separate safeguards not shown here.',
 r'調速機は、作動する速さに達した瞬間に働き、くさびはその瞬間から一定の減速を与えるとしています。実際の装置は、食い込むまでに数センチメートルかかります。自分で食い込む条件は、くさびの背後にあるローラーを無視しています。ローラーは、座の摩擦をほぼなくすためのものです。底の緩衝器、扉の錠、巻上機のブレーキは、ここでは示していない別の安全装置です。',
 r'Why is the safety gear triggered by speed and not by the ropes going slack?',r'非常止め装置が、ロープのたるみではなく、速さで作動するのはなぜですか。',
 r'Because a car can run away with its ropes intact: a failed brake or a broken gear in the machine lets it move too fast while still hanging. Measuring speed catches every such case, including broken ropes, with one device that needs no power.',
 r'ロープが無事でも、かごが暴走することがあるからです。ブレーキの故障や巻上機の歯車の破損があると、かごは、つり下がったまま速く動きすぎます。速さを測れば、ロープの切断を含むすべての場合を、電力の要らない一つの装置で捉えられます。',
 [p('dg','Deceleration on the rails (g)','レール上での減速（g）',0.2,2.5,0.05,0.6),p('vr','Rated speed (m/s)','定格速度（m/s）',0.5,6,0.1,1.6),p('trip','Governor trip (fraction of rated speed)','調速機の作動（定格速度に対する比）',1.1,1.4,0.05,1.15),p('wedge','Wedge angle (degrees)','くさびの角度（度）',4,30,1,10),p('mu','Friction of wedge on rail','くさびとレールの摩擦係数',0.1,0.6,0.05,0.3)])])
