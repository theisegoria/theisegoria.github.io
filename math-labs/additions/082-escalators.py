# Addition by hand: the escalator (exec'd by build.py). Lab 1 is 3D.
add_expansion('escalators','Escalators: a belt that folds into stairs','エスカレーター：階段に折りたたまれるベルト',r"""An escalator is a conveyor belt with one extra trick. The belt is a chain of separate steps, and as the chain climbs the slope each step rises above the one behind while its tread stays perfectly level; at the top and bottom the steps sink back into line and slide away under the floor as a flat surface.

Nothing in a step senses the slope or adjusts itself. The levelling is done by geometry alone: every step runs on two tracks, one for each pair of its wheels, and the two tracks are deliberately not parallel.

These experiments run the loop of steps round, lay the two tracks side by side to see why the treads stay flat, and count the people an escalator moves and the power it takes.""",r"""エスカレーターは、一つの工夫を加えたベルトコンベヤーです。ベルトは、ばらばらの踏段をつないだ鎖です。鎖が斜面を上がるにつれて、それぞれの踏段は、踏面を完全に水平に保ったまま、後ろの踏段より高くなります。上端と下端では、踏段は再び一列に沈み、平らな面として床の下に滑り込みます。

踏段の中に、傾きを感じ取ったり、自分で調整したりするものは何もありません。水平を保つのは、幾何学だけです。どの踏段も、二組の車輪それぞれのための、二つの軌道の上を走ります。そして、二つの軌道は、わざと平行でないように作られています。

ここでの実験では、踏段の輪を回し、二つの軌道を並べて踏面が水平を保つ理由を確かめ、エスカレーターが運ぶ人数と、必要な電力を数えます。""",'engineering','Sines and cosines of a slope, arcs, work against gravity','斜面の正弦と余弦、弧、重力に逆らう仕事','J. W. Reno · Endless conveyer or elevator, US Patent 470,918 (1892)','https://patents.google.com/patent/US470918A/en',[
L('escalator-loop','1. The loop of steps','1. 踏段の輪',
 r"""The steps are bolted at equal intervals, 400 mm, to a pair of endless chains, one on each side. A motor in the upper landing turns two toothed wheels that pull the chains up the slope; the chains then pass round those wheels, run back down underneath carrying the steps upside down, and turn round a second pair of wheels at the bottom.

Try: Change the slope and watch the same distance along the chain split into riser and tread.

So the steps are always the same distance apart along the chain. On the level that distance is all tread, and the steps form a flat floor. On a slope the same 400 mm is split into a horizontal part and a vertical part: the vertical part is the riser, the height of each stair, and the horizontal part is the tread left showing, the rest being hidden under the step in front. Between level and slope the chain follows a gentle arc, so that the stairs appear and disappear gradually under the passengers’ feet.""",
 r"""踏段は、左右に 1 本ずつある輪になった鎖に、400 mm の等間隔でボルト留めされています。上の乗降口にあるモーターが、歯の付いた二つの車を回して、鎖を斜面に沿って引き上げます。鎖は、その車を回り、踏段を逆さまに運びながら下を通って戻り、下端で二組目の車を回ります。

試す：傾きを変えて、鎖に沿った同じ間隔が、蹴上げと踏面に分かれるのを見てください。

したがって、踏段は、鎖に沿って常に同じ間隔にあります。水平な部分では、その間隔はすべて踏面になり、踏段は平らな床を作ります。斜面では、同じ 400 mm が、水平な成分と垂直な成分に分かれます。垂直な成分が蹴上げ、つまり一段の高さで、水平な成分が、見えている踏面です。残りは、前の踏段の下に隠れます。水平と斜面の間では、鎖は緩やかな弧を描くので、階段は、乗客の足の下で徐々に現れ、徐々に消えます。""",
 [('Riser','蹴上げ',r"r=p\sin\theta"),
  ('Tread showing','見えている踏面',r"g=p\cos\theta"),
  ('Height climbed','上る高さ',r"H=2R(1-\cos\theta)+L_s\sin\theta")],
 r'With steps every 400 mm on a slope of 30°, the riser is \(400\times\sin30^\circ=200\) mm and the tread showing is \(400\times\cos30^\circ=346\) mm. At 35° the riser is 229 mm. For a rise of 3 m with arcs of radius 1.5 m, the straight part of the slope is \((3-2\times1.5\times0.134)/0.5=5.2\) m and the passenger run is 11.4 m. The whole loop is 25.1 m and holds 63 steps, of which 28 are in use at once.',
 r'400 mm ごとの踏段が 30° の斜面にあるとき、蹴上げは \(400\times\sin30^\circ=200\) mm、見えている踏面は \(400\times\cos30^\circ=346\) mm です。35° では、蹴上げは 229 mm です。高さ 3 m、弧の半径 1.5 m のとき、斜面のまっすぐな部分は \((3-2\times1.5\times0.134)/0.5=5.2\) m で、乗客が乗る区間は 11.4 m です。輪の全長は 25.1 m で、63 個の踏段があり、そのうち 28 個が同時に使われています。',
 r'The escalator is a short generic one rising 3 m, drawn to scale with the near skirt and the truss left off. The chain turns round plain wheels of 375 mm radius at each end, where a real machine uses toothed sprockets and a curved return guide, and the steps on the return run are shown simply following the chain. The cleats on the treads and the combs they mesh with are not drawn.',
 r'エスカレーターは、高さ 3 m の短い一般的なもので、手前のスカートとトラスを省いて、縮尺どおりに描いています。鎖は、両端で半径 375 mm の単純な車を回ります。実際の機械では、歯の付いたスプロケットと、曲がった戻りの案内を使います。戻り側の踏段は、単に鎖に従うように描いています。踏面の溝と、それとかみ合うくしは描いていません。',
 r'Why do the steps flatten out for a meter or so before the comb, instead of meeting it on the slope?',r'踏段が、斜面のままくしに達するのではなく、くしの手前の 1 m ほどで平らになるのはなぜですか。',
 r'So that passengers step on and off a surface moving horizontally with no risers appearing under them, and so that the grooved treads can slide straight under the teeth of the comb. A step still rising or falling at the comb would open a gap that could catch a shoe.',
 r'乗客が、足の下に蹴上げが現れない、水平に動く面に乗り降りできるようにするためです。また、溝の付いた踏面が、くしの歯の下にまっすぐ滑り込めるようにするためです。くしの位置でまだ上下している踏段は、靴が挟まるすき間を作ります。',
 [p('th','Slope (degrees)','傾き（度）',20,35,1,30),p('v','Speed of the steps (m/s)','踏段の速さ（m/s）',0.3,0.9,0.05,0.5)]),
L('two-tracks','2. Two tracks keep the treads level','2. 二つの軌道が踏面を水平に保つ',
 r"""A step hung from the chain by one axle would be free to swing, and one fixed rigidly to the chain would tilt with the slope. So each step has a second pair of wheels, behind and below the first, and they run on a track of their own.

Try: Move the steps from the level onto the slope and watch the gap between the two tracks shrink while the treads stay flat.

Think of the step as a rigid body that must move without rotating. Then every point of it traces the same curve, merely displaced, and in particular the trailing wheels must follow a path that is the chain’s path shifted bodily backward and downward by the distance between the two axles. That is what the second track is.

On the level the two tracks lie one above the other. On the slope, the backward shift carries the lower track up toward the upper one, and the gap between them, measured square to the slope, shrinks. Where the tracks are closest the steps stand as stairs, and where they are furthest apart the steps lie flat.""",
 r"""1 本の軸で鎖からつり下げた踏段は、自由に揺れてしまいます。鎖にしっかり固定した踏段は、斜面とともに傾きます。そこで、それぞれの踏段には、一組目の後ろと下に、二組目の車輪があり、専用の軌道の上を走ります。

試す：踏段を水平な部分から斜面へ動かして、踏面が水平のまま、二つの軌道の間隔が縮まるのを見てください。

踏段を、回転せずに動かなければならない剛体と考えます。すると、その上のすべての点は、ただ位置がずれただけの、同じ曲線を描きます。特に、後ろの車輪は、鎖の経路を、二つの軸の間隔だけ後ろと下にそのままずらした経路をたどらなければなりません。これが、二つ目の軌道です。

水平な部分では、二つの軌道は上下に並びます。斜面では、後ろへのずれが、下の軌道を上の軌道に近づけるので、斜面に直角に測った間隔は縮まります。軌道が最も近いところで踏段は階段になり、最も離れたところで平らになります。""",
 [('Path of the trailing wheels','後ろの車輪の経路',r"\mathbf r_{\rm trail}(s)=\mathbf r_{\rm chain}(s)+(-b,\,-c)"),
  ('Gap between the tracks','軌道の間隔',r"d(\theta)=c\cos\theta-b\sin\theta"),
  ('Where the tracks meet','軌道が重なる傾き',r"d=0\ \text{at}\ \tan\theta=c/b")],
 r'With the trailing wheels 200 mm behind and 200 mm below the chain wheels, the tracks are 200 mm apart on the level and \(200\cos30^\circ-200\sin30^\circ=73\) mm apart on a 30° slope. They would meet at \(\arctan(200/200)=45^\circ\). Move the wheels to 250 mm behind and 140 mm below and the tracks cross at 29.2°, just short of the slope.',
 r'後ろの車輪が、鎖の車輪より 200 mm 後ろ、200 mm 下にあるとき、軌道は、水平な部分で 200 mm、30° の斜面で \(200\cos30^\circ-200\sin30^\circ=73\) mm 離れています。\(\arctan(200/200)=45^\circ\) で、二つの軌道は重なります。車輪を 250 mm 後ろ、140 mm 下に移すと、軌道は、斜面の傾きのすぐ手前の 29.2° で交差します。',
 r'The step is a rigid body and the wheels are points on their tracks. In a real escalator the two pairs of wheels are set at different widths, so the tracks can pass beside one another, and upthrust rails above the wheels stop a step lifting. The same idea, with the track offsets chosen differently, makes the flat pallets of a moving walkway.',
 r'踏段は剛体とし、車輪は軌道上の点としています。実際のエスカレーターでは、二組の車輪が異なる幅に配置されているので、軌道は互いの横を通れます。また、車輪の上にある押さえのレールが、踏段の浮き上がりを防ぎます。同じ考え方で、軌道のずれを別の値に選ぶと、動く歩道の平らなパレットになります。',
 r'If the trailing-wheel track were made exactly parallel to the chain track all the way, what would the steps do on the slope?',r'後ろの車輪の軌道を、全区間で鎖の軌道と正確に平行にすると、斜面で踏段はどうなりますか。',
 r'They would tilt with the slope, each tread at 30° to the horizontal, because the step would rotate by exactly as much as its two tracks turn. Level treads need the gap between the tracks to change as the slope changes.',
 r'斜面とともに傾き、それぞれの踏面は水平に対して 30° になります。踏段は、二つの軌道が向きを変えるのとちょうど同じだけ回転するからです。踏面を水平に保つには、傾きの変化に合わせて、軌道の間隔が変わらなければなりません。',
 [p('pos','Position of the steps (0 to 1)','踏段の位置（0 から 1）',0,1,0.02,0.3),p('b','Trailing wheels behind by (mm)','後ろの車輪の後方へのずれ（mm）',100,300,10,200),p('c','Trailing wheels below by (mm)','後ろの車輪の下方へのずれ（mm）',80,300,10,200),p('th','Slope (degrees)','傾き（度）',20,35,1,30)]),
L('escalator-capacity','3. How many people, how much power','3. 運ぶ人数と必要な電力',
 r"""A step arrives every 400 mm of travel, so at half a meter a second one and a quarter steps pass each second. Multiply by the number of people a step holds and by the seconds in an hour and that is the most an escalator can carry; in practice people leave gaps and about half the places are used.

Try: Change the share of places taken and compare the power per person on a busy escalator with that on an empty one.

The power has two parts. One is the cost of keeping the machine turning: the friction of chains, wheels and handrails, which is there whether or not anyone is riding. The other is the useful work, the weight of the passengers times the height they are raised, each second.

A descending escalator receives that work back from its passengers and must absorb it. Because the first part does not depend on traffic, an escalator is very economical per person when busy and wasteful when empty.""",
 r"""踏段は、400 mm 進むごとに 1 段現れるので、毎秒 0.5 m では、毎秒 1.25 段が通過します。これに、1 段に乗れる人数と、1 時間の秒数を掛けたものが、エスカレーターが運べる最大の人数です。実際には、人は間隔を空けるので、使われるのは場所の約半分です。

試す：埋まっている場所の割合を変えて、混んでいるときと空いているときの、1 人あたりの電力を比べてください。

電力は、二つの部分からなります。一つは、機械を回し続けるための分です。鎖、車輪、手すりの摩擦で、誰かが乗っていてもいなくても生じます。もう一つは、役に立つ仕事で、乗客の体重に、毎秒持ち上げる高さを掛けたものです。

下りのエスカレーターは、その仕事を乗客から受け取り、吸収しなければなりません。一つ目の分は利用者の数によらないので、エスカレーターは、混んでいるときには 1 人あたりで非常に経済的で、空いているときには無駄が多くなります。""",
 [('People per hour','毎時の人数',r"C=\frac{v}{p}\,k\times3600"),
  ('Power','電力',r"P=P_0+\frac{\dot N\,mgH}{\eta}"),
  ('Time to ride up','上るのにかかる時間',r"t=\frac{H}{v\sin\theta}")],
 r'At 0.5 m/s with steps wide enough for two, the limit is \(0.5/0.4\times2\times3600=9000\) people an hour; with half the places taken, 4500. Raising them 6 m at 75 kg each takes \(1.25\times75\times9.81\times6/0.8=6.9\) kW on top of 2.4 kW of idling, which is 2.1 Wh a passenger. The ride lasts \(6/(0.5\times0.5)=24\) s, so 30 people are on it at once. A thirteen-person lift making a trip every 40 s carries 1170 an hour, so the escalator does the work of nearly four.',
 r'毎秒 0.5 m で、2 人が乗れる幅の踏段では、上限は 1 時間に \(0.5/0.4\times2\times3600=9000\) 人です。場所の半分が埋まると、4500 人です。1 人 75 kg として 6 m 持ち上げるには、\(1.25\times75\times9.81\times6/0.8=6.9\) kW が必要で、これに空転の 2.4 kW が加わります。乗客 1 人あたり 2.1 Wh です。乗っている時間は \(6/(0.5\times0.5)=24\) 秒なので、同時に 30 人が乗っています。40 秒ごとに 1 往復する 13 人乗りのエレベーターは、1 時間に 1170 人を運ぶので、このエスカレーターは、エレベーター約 4 台分の働きをします。',
 r'The idling power is a rough rule, 0.6 kW plus 0.3 kW for each meter of rise, and the drive is given a flat efficiency of 80 per cent. Passengers weigh 75 kg and stand still. The slope is taken as 30° for the ride time. Nobody walks; where one side is left clear for walkers, measured capacity is in fact lower, because walkers space themselves further apart.',
 r'空転の電力は、0.6 kW に、高さ 1 m あたり 0.3 kW を加えるという大まかな目安で、駆動の効率は一律 80 % としています。乗客は 75 kg で、立ち止まっているとします。乗っている時間の計算では、傾きを 30° としています。誰も歩きません。片側を歩く人のために空けると、歩く人は間隔を広く取るので、実測の輸送能力は、実際には下がります。',
 r'A busy down escalator can return electricity to the building. Where does that energy come from?',r'混んでいる下りのエスカレーターは、建物に電力を戻すことがあります。そのエネルギーは、どこから来るのですか。',
 r'From the passengers’ loss of height. Each one loses potential energy equal to their weight times the rise, and once that exceeds the friction of the machine, the steps drive the motor instead of the reverse and it runs as a generator.',
 r'乗客が失う高さからです。乗客 1 人は、体重に高さを掛けた位置エネルギーを失います。それが機械の摩擦を上回ると、モーターが踏段を回すのではなく、踏段がモーターを回し、モーターは発電機として働きます。',
 [p('v','Speed of the steps (m/s)','踏段の速さ（m/s）',0.3,0.9,0.05,0.5),c('w','Width of the steps','踏段の幅',0,2,1,2,[['600 mm (1 person)','600 mm（1 人）'],['800 mm (1.5)','800 mm（1.5 人）'],['1000 mm (2)','1000 mm（2 人）']]),p('H','Rise (m)','高さ（m）',2,20,0.5,6),p('fill','Places taken (%)','埋まっている場所の割合（%）',10,100,5,50)])])
