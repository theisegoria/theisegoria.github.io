# Addition by hand: car differential and gearboxes (exec'd by build.py). Lab 1 is 3D.
add_expansion('car-transmissions','Car transmissions: the differential, gears and the CVT','自動車の変速機：デフ、歯車、CVT',r"""An engine is a poor match for a car. It makes useful power only over a band of speeds, it cannot run slowly enough to start from rest, and it turns one shaft where a car needs to drive two wheels that go round corners at different speeds. Everything between the engine and the road exists to repair that mismatch.

The differential splits one shaft into two that can turn at different rates while sharing the torque equally. The gearbox offers a handful of ratios so that the engine can stay in its band from walking pace to motorway speed, and the variable transmission replaces the handful with a continuum.

These experiments open a differential on a corner and on ice, lay the gears of a five-speed box against the road, and squeeze the pulleys of a CVT.""",r"""エンジンは、自動車とは相性のよくない動力源です。役に立つ出力が得られるのは回転数の一部の帯だけで、発進できるほどゆっくりは回れません。また、エンジンが回すのは 1 本の軸ですが、自動車は、カーブで異なる速さで回る二つの車輪を駆動しなければなりません。エンジンと路面の間にあるものはすべて、この食い違いを埋めるためにあります。

デフは、1 本の軸を、トルクを等しく分け合いながら異なる速さで回れる 2 本の軸に分けます。変速機は、いくつかの変速比を用意して、歩く速さから高速道路の速さまで、エンジンを得意な帯にとどめます。無段変速機は、そのいくつかを連続した変化に置き換えます。

ここでの実験では、カーブと氷の上でデフを開け、5 段変速機のギアを路面の抵抗と比べ、CVT のプーリーを動かします。""",'engineering','Angular speed and gear ratios, torque and power, force and acceleration','角速度と歯車比、トルクと出力、力と加速度','H. Naunheimer, B. Bertsche, J. Ryborz and W. Novak · Automotive Transmissions: Fundamentals, Selection, Design and Application (Springer, 2011)','https://doi.org/10.1007/978-3-642-16214-5',[
L('differential','1. The differential','1. デフ（差動装置）',
 r"""In a corner the outer wheel travels round a larger circle than the inner one and must turn faster. If both were fixed to one axle a tire would have to slip. The differential sits between them.

Try: Tighten the turn and compare the speeds of the two wheels, then put the left wheel on ice and watch the torque.

The engine turns a cage, and inside the cage two small bevel gears ride on a pin fixed across it. Each small gear meshes with a larger gear on the end of each half-shaft. When both wheels turn at the same speed the small gears are carried round without turning on their pin and act as a rigid link.

When one wheel must go faster, the small gears roll: what they add to one side they take from the other, so the two shaft speeds always average to the speed of the cage. Because the small gears push equally on both sides, each wheel receives the same torque, whatever its speed.

That equality is the differential’s one weakness. A wheel on ice can resist very little torque, and the wheel on dry road is given no more.""",
 r"""カーブでは、外側の車輪は内側の車輪より大きな円を描くので、速く回らなければなりません。両方が 1 本の車軸に固定されていれば、タイヤが滑るしかありません。デフは、その間に入ります。

試す：カーブをきつくして、二つの車輪の速さを比べてください。次に左輪の下を氷にして、トルクを見てください。

エンジンはかごを回し、かごの中では、かごを横切る軸に付いた二つの小さな傘歯車が運ばれます。それぞれの小さな歯車は、左右の車軸の端にある大きな歯車とかみ合っています。両輪が同じ速さで回るとき、小さな歯車は軸の上で回らずに運ばれ、固い連結として働きます。

一方の車輪が速く回らなければならないとき、小さな歯車は転がります。一方に足した分をもう一方から引くので、二つの車軸の回転数の平均は、常にかごの回転数に等しくなります。小さな歯車は両側を等しく押すので、回転数にかかわらず、それぞれの車輪は同じトルクを受け取ります。

この等しさが、デフの唯一の弱点です。氷の上の車輪はごくわずかなトルクしか受けられず、乾いた路面の車輪にも、それ以上は与えられません。""",
 [('Speeds of the shafts','車軸の回転数',r"\omega_L+\omega_R=2\,\omega_c"),
  ('Inner and outer wheel','内輪と外輪',r"\omega_{\rm in,\,out}=\omega_c\left(1\mp\frac{t}{2R}\right)"),
  ('Equal torque','等しいトルク',r"T_L=T_R=\tfrac12T")],
 r'At 30 km/h on 0.31 m wheels the cage turns at 26.9 rad/s, 257 rpm. On a turn of radius 8 m with a track of 1.5 m the wheels need \(26.9\times(1\mp0.094)\): 233 rpm inside and 281 rpm outside, a difference of 19 per cent. With side gears of 16 teeth and small gears of 10, the small gears turn on their pin at \(\tfrac12\times48\times1.6=39\) rpm. With the left wheel on ice it spins at 513 rpm and the right wheel stands still.',
 r'半径 0.31 m の車輪で時速 30 km のとき、かごは 26.9 rad/s、つまり毎分 257 回転で回ります。トレッド 1.5 m で半径 8 m のカーブを曲がると、車輪には \(26.9\times(1\mp0.094)\) が必要で、内側は毎分 233 回転、外側は 281 回転、差は 19 % です。車軸の歯車が 16 枚、小さな歯車が 10 枚のとき、小さな歯車は軸の上で毎分 \(\tfrac12\times48\times1.6=39\) 回転します。左輪が氷の上にあると、左輪は毎分 513 回転で空転し、右輪は止まったままです。',
 r'This is an open differential with straight-cut bevel gears, drawn without its housing or bearings and with the tooth counts simplified. The wheel speeds assume no tire slip and a turn about a point on the line of the axle. Limited-slip and locking differentials, and the brake-based traction control that most cars now use in their place, are not modeled.',
 r'これは、直線歯の傘歯車を使ったオープンデフで、ケースと軸受けを省き、歯数を単純化して描いています。車輪の回転数は、タイヤが滑らず、車軸の延長線上の点を中心に曲がるとして求めています。リミテッドスリップデフやデフロック、そして現在ほとんどの車がその代わりに使っている、ブレーキによるトラクションコントロールは扱っていません。',
 r'A car is jacked up with the engine off and the gearbox in gear, so the cage cannot turn. One driven wheel is turned forward by hand. What does the other do?',r'エンジンを止め、ギアを入れたまま車をジャッキで持ち上げると、かごは回れません。一方の駆動輪を手で前に回すと、もう一方はどうなりますか。',
 r'It turns backward at the same speed. With the cage still, the two shaft speeds must add to zero, so the small gears simply reverse the motion from one side to the other.',
 r'同じ速さで後ろに回ります。かごが止まっていると、二つの車軸の回転数の和はゼロでなければならないので、小さな歯車は、一方の動きを反転してもう一方に伝えるだけです。',
 [p('R','Radius of the turn (m)','カーブの半径（m）',3,40,1,8),p('v','Road speed (km/h)','速度（km/h）',5,60,5,30),c('ice','Road under the left wheel','左輪の下の路面',0,1,1,0,[['dry','乾いている'],['ice','氷']])]),
L('gearbox','2. Gears: one clutch or two','2. 歯車：クラッチが一つか二つか',
 r"""A gear ratio trades speed for force. If the engine turns \(i\) times for each turn of the wheels, the wheels receive \(i\) times the engine’s torque, less a little lost to friction, and the car moves \(1/i\) as far for each turn of the engine.

Try: Step through the gears to see the push fall as the top speed rises, and set the time lost at each change to zero.

First gear gives a large push that runs out at low speed, when the engine reaches its limit; top gear gives a small push that lasts to high speed. Plotted against road speed, the gears form a staircase of falling curves, and their envelope approximates the curve of constant power that an ideal transmission would follow.

In a manual box the clutch must be opened to change gear, and for that moment the engine pushes nothing. A dual-clutch box puts the odd gears on one shaft and the even gears on another, each with its own clutch. The next gear is engaged in advance on the idle shaft, and the change is made by releasing one clutch while closing the other.""",
 r"""歯車比は、速さと力を交換します。車輪が 1 回転する間にエンジンが \(i\) 回転するなら、車輪は、摩擦で少し失われる分を除いて、エンジンのトルクの \(i\) 倍を受け取り、エンジン 1 回転あたりに車が進む距離は \(1/i\) になります。

試す：ギアを順に変えて、力が小さくなる代わりに最高速度が上がるのを見てください。変速ごとに失う時間を 0 にすることもできます。

1 速は大きな力を出しますが、エンジンが限界に達する低い速度で使い切ります。最高段は小さな力ですが、高い速度まで続きます。速度に対して描くと、各ギアは下がっていく曲線の階段になり、その包絡線は、理想的な変速機がたどる出力一定の曲線に近くなります。

手動変速機では、変速のためにクラッチを切らなければならず、その間、エンジンは何も押しません。デュアルクラッチ式の変速機では、奇数段が一方の軸に、偶数段がもう一方の軸にあり、それぞれに専用のクラッチがあります。次のギアは空いている軸であらかじめかみ合わされ、一方のクラッチを離しながらもう一方をつなぐことで変速します。""",
 [('Force at the road','路面での力',r"F=\frac{T\,i_g\,i_f\,\eta}{r_w}"),
  ('Road speed','車の速度',r"v=\frac{\omega_e\,r_w}{i_g\,i_f}"),
  ('Resistance','走行抵抗',r"F_{\rm res}=C_{rr}mg+\tfrac12\rho C_dA\,v^{2}")],
 r'With a final drive of 3.9 and wheels of radius 0.31 m, first gear (3.45) turns 200 N m into \(200\times3.45\times3.9\times0.95/0.31=8.2\) kN, more than the 6.9 kN the front tires can grip, and reaches the red line at 56 km/h. Fifth gear (0.80) gives 1.9 kN and turns the engine at 2670 rpm at 100 km/h, where resistance is 0.45 kN. From rest to 100 km/h takes 7.5 s with half-second gear changes and 7.0 s with none; top speed is 223 km/h.',
 r'最終減速比が 3.9、車輪の半径が 0.31 m のとき、1 速（3.45）は 200 N m を \(200\times3.45\times3.9\times0.95/0.31=8.2\) kN に変えます。これは、前輪がグリップできる 6.9 kN より大きく、時速 56 km でレッドゾーンに達します。5 速（0.80）は 1.9 kN で、時速 100 km でのエンジンの回転数は毎分 2670 回転、そのときの抵抗は 0.45 kN です。停止から時速 100 km までは、変速に 0.5 秒かかる場合 7.5 秒、途切れない場合 7.0 秒で、最高速度は時速 223 km です。',
 r'The car is a generic 1300 kg front-drive hatchback with a simple curve for engine torque. Gear losses are a flat 5 per cent, the launch is limited by a fixed grip and by holding the engine at 2500 rpm on the clutch, and the inertia of the engine and wheels is ignored, so the times are a little optimistic.',
 r'車は、一般的な 1300 kg の前輪駆動ハッチバックで、エンジンのトルクは単純な曲線としています。歯車の損失は一律 5 % で、発進は、一定のグリップと、クラッチでエンジンを毎分 2500 回転に保つことで制限しています。エンジンと車輪の慣性は無視しているので、時間は少し短めに出ます。',
 r'Why does a car in top gear accelerate so feebly at 50 km/h, when the engine is the same engine?',r'同じエンジンなのに、最高段で時速 50 km のとき、車の加速が弱いのはなぜですか。',
 r'Top gear multiplies the engine’s torque by the smallest ratio, so the push at the wheels is a quarter of what first gear would give, and at that speed the engine is turning slowly, below the middle of its torque curve. Changing down raises both the ratio and the engine speed.',
 r'最高段は、エンジンのトルクを最も小さい比で増やすので、車輪を押す力は、1 速の場合の 4 分の 1 です。また、その速度ではエンジンの回転数が低く、トルク曲線の中央より下にあります。シフトダウンすると、歯車比もエンジンの回転数も上がります。',
 [p('gear','Gear','ギア',1,5,1,3),p('fd','Final drive ratio','最終減速比',3,4.8,0.1,3.9),p('ts','Time lost at each change (s)','変速ごとに失う時間（秒）',0.1,1,0.1,0.5)]),
L('cvt-variator','3. The continuously variable transmission','3. 無段変速機（CVT）',
 r"""A stepped gearbox can hold the engine at its best speed only for an instant in each gear. A continuously variable transmission removes the steps. In the commonest kind, a steel belt runs between two pulleys, each made of two cones facing one another.

Try: Change the ratio and watch the belt climb on one pulley as it sinks on the other.

Pushing the cones of a pulley together forces the belt outward to a larger radius; letting them apart lets it sink toward the hub. The ratio is the radius on the driven pulley divided by that on the driving pulley, and since the belt has a fixed length, as one radius grows the other must shrink by an amount fixed by geometry. Between the two extremes every ratio exists.

The engine can then be held at whichever speed is wanted, most power for acceleration or least fuel for cruising, while the road speed changes underneath it.""",
 r"""段のある変速機は、それぞれのギアで一瞬しか、エンジンを最も良い回転数に保てません。無段変速機は、段をなくします。最も一般的な方式では、向かい合う二つの円すいでできたプーリーが二つあり、その間を鋼のベルトが走ります。

試す：変速比を変えて、ベルトが一方のプーリーで外へ上がり、もう一方で沈むのを見てください。

プーリーの円すいを押し合わせると、ベルトは外側の大きな半径に押し出されます。離すと、ベルトは軸のほうへ沈みます。変速比は、従動側のプーリーでの半径を、駆動側での半径で割ったものです。ベルトの長さは一定なので、一方の半径が大きくなると、もう一方は、幾何学で決まる分だけ小さくならなければなりません。両端の間には、あらゆる変速比があります。

こうして、速度が変化していく間も、エンジンを望みの回転数に保てます。加速のためには最大出力の回転数、巡航のためには燃料が最も少ない回転数です。""",
 [('Ratio','変速比',r"i=\frac{r_2}{r_1}"),
  ('Length of the belt','ベルトの長さ',r"L=2C+\pi(r_1+r_2)+\frac{(r_2-r_1)^{2}}{C}"),
  ('Power','出力',r"P=T\omega")],
 r'With the pulleys 160 mm apart and both at 52 mm for a ratio of 1, the belt is \(2\times160+\pi\times104+0=647\) mm long. At the lowest ratio, 2.5, the same belt runs at 29 mm on the driving pulley and 72 mm on the driven one; at the highest, 0.4, the radii are exchanged. The span is \(2.5/0.4=6.25\), against \(3.45/0.80=4.3\) for the five-speed box. The engine makes most power, 109 kW, at 6100 rpm, and held there the car reaches 100 km/h in 7.0 s.',
 r'プーリーの軸間距離が 160 mm で、変速比 1 のとき両方の半径が 52 mm なら、ベルトの長さは \(2\times160+\pi\times104+0=647\) mm です。最も低い変速比 2.5 では、同じベルトが駆動側で 29 mm、従動側で 72 mm の半径を走ります。最も高い 0.4 では、半径が入れ替わります。変速比の幅は \(2.5/0.4=6.25\) で、5 段変速機の \(3.45/0.80=4.3\) より広くなります。エンジンは毎分 6100 回転で最大出力 109 kW を出し、そこに保つと、車は 7.0 秒で時速 100 km に達します。',
 r'The belt length uses the usual approximation for an open belt, good while the radii differ by less than the distance between the shafts. The variator is given a flat efficiency of 88 per cent and changes ratio instantly; a real one loses more at the extremes of its range and takes time to move, and many are programmed to imitate fixed gears because drivers dislike a constant engine note.',
 r'ベルトの長さには、平行掛けのベルトの一般的な近似式を使っています。半径の差が軸間距離より小さい間は、十分な精度です。変速機構の効率は一律 88 % とし、変速比は瞬時に変わるとしています。実際には、範囲の両端で損失が大きく、動くのに時間がかかります。運転者が一定のエンジン音を好まないので、段のある変速機をまねるように設定されているものも多くあります。',
 r'Why does the engine of a car with a CVT sound as if it is slipping when the driver floors the accelerator?',r'CVT の車でアクセルを踏み込むと、エンジンが空回りしているように聞こえるのはなぜですか。',
 r'The transmission lets the engine jump straight to the speed of most power and stay there, while the car catches up as the ratio changes. Engine speed and road speed are no longer tied together, which is exactly what a slipping clutch sounds like, though nothing is slipping.',
 r'変速機が、エンジンを最大出力の回転数まで一気に上げてそこに保ち、変速比が変わるにつれて車の速度が追いつくからです。エンジンの回転数と速度が結び付かなくなり、これは、クラッチが滑っているときの音と同じです。しかし、何も滑ってはいません。',
 [p('ratio','Ratio','変速比',0.4,2.5,0.05,1)])])
