# Addition by hand: disc brakes with ABS (exec'd by build.py). Lab 1 is 3D.
add_expansion('disc-brakes','Disc brakes and ABS: turning speed into heat','ディスクブレーキと ABS：速さを熱に変える',r"""A brake has one job: to take the energy of a moving car and get rid of it. It does so by rubbing two pads against an iron disc until the energy has become heat, and it has to do that faster than the engine could ever put the energy in.

Three separate problems are hidden in that. The driver’s foot must be made a hundred times stronger, which is done with a lever and two pistons of different sizes. The heat must go somewhere, which sets how big and heavy the disc has to be. And the road can only push back so hard: ask for more and the wheel stops turning, the tire slides, and both grip and steering are lost.

These experiments follow the force from pedal to pad, heat a disc with repeated stops, and let an anti-lock controller hold a tire at its best.""",r"""ブレーキの役目は一つです。動いている車のエネルギーを受け取り、それを捨てることです。そのために、二つのパッドを鉄のディスクにこすり付けて、エネルギーを熱に変えます。しかも、エンジンがエネルギーを与えるよりもずっと速く、それを行わなければなりません。

ここには、三つの別々の問題が隠れています。運転者の足の力を 100 倍にしなければならず、これは、てこと大きさの違う二つのピストンで行います。熱はどこかへ逃がさなければならず、これがディスクの大きさと重さを決めます。そして、路面が押し返せる力には限りがあります。それ以上を求めると、車輪は回転を止め、タイヤは滑り、グリップもかじも失われます。

ここでの実験では、ペダルからパッドまで力を追い、繰り返しの制動でディスクを温め、アンチロック制御でタイヤを最良の状態に保ちます。""",'engineering','Pressure in a liquid, friction, kinetic energy and heat capacity','液体の圧力、摩擦、運動エネルギーと熱容量','R. Limpert · Brake Design and Safety, third edition (SAE International, 2011)','https://doi.org/10.4271/R-398',[
L('brake-caliper','1. From pedal to pad','1. ペダルからパッドまで',
 r"""The pedal is a lever that multiplies the push of the foot about four times, and a vacuum or electric booster multiplies it several times again. That force presses on a small piston, the master cylinder, and raises the pressure of the brake fluid.

Try: Push harder on the pedal, then change the sizes of the two pistons and see how the force on the pads responds.

A liquid passes pressure on unchanged to every part of a closed system, so the same pressure arrives at the caliper, where it acts on a piston with a much larger area and so gives a much larger force. The piston presses one pad against the disc, and because the caliper can slide, the reaction pulls the other pad against the opposite face with the same force.

Friction at the two faces, acting at the radius of the pads, gives the braking torque. Each stage multiplies the one before, so braking is proportional to pedal force, until the tires reach the limit of their grip.""",
 r"""ペダルは、足の力を約 4 倍にするてこです。真空式または電動の倍力装置が、それをさらに数倍にします。その力が、マスターシリンダーという小さなピストンを押し、ブレーキ液の圧力を上げます。

試す：ペダルを踏む力を強くしてください。次に、二つのピストンの直径を変えて、パッドにかかる力がどう変わるかを見てください。

液体は、閉じた系のあらゆる場所に、圧力をそのまま伝えます。そのため、同じ圧力がキャリパーに届き、そこで、ずっと大きな面積のピストンに働いて、ずっと大きな力を生みます。ピストンは一方のパッドをディスクに押し付けます。キャリパーは滑れるので、その反力が、もう一方のパッドを反対の面に同じ力で引き寄せます。

二つの面での摩擦が、パッドの位置の半径で働いて、ブレーキトルクを生みます。それぞれの段階が前の段階に掛け算されるので、制動はペダルを踏む力に比例します。それは、タイヤがグリップの限界に達するまで続きます。""",
 [('Fluid pressure','液の圧力',r"p=\frac{F_{\rm pedal}\,i\,b}{A_{\rm mc}}"),
  ('Clamping force','挟む力',r"F_{\rm clamp}=pA_{\rm cal}"),
  ('Braking torque','ブレーキトルク',r"T=2\mu F_{\rm clamp}\,r_{\rm eff}"),
  ('Limit of grip','グリップの限界',r"a=\frac{F_{\rm brake}}{m}\le\mu_{\rm road}\,g")],
 r'A push of 100 N through a pedal ratio of 4 and a booster gain of 4 puts 1600 N on a 22 mm master cylinder, giving \(1600/3.80\times10^{-4}=4.2\) MPa, or 42 bar. On a 54 mm caliper piston that is 9.6 kN on each pad, 96 times the push of the foot. With pads of friction 0.4 at a radius of 0.12 m the torque is \(2\times0.4\times9640\times0.12=925\) N m per front wheel. The car slows at 0.67 \(g\) and stops from 100 km/h in 59 m.',
 r'100 N で踏み、ペダルのてこ比が 4、倍力装置の倍率が 4 のとき、直径 22 mm のマスターシリンダーに 1600 N がかかり、\(1600/3.80\times10^{-4}=4.2\) MPa、つまり 42 bar になります。直径 54 mm のキャリパーのピストンでは、それぞれのパッドに 9.6 kN、足の力の 96 倍がかかります。摩擦係数 0.4 のパッドが半径 0.12 m の位置にあるとき、前輪一つあたりのトルクは \(2\times0.4\times9640\times0.12=925\) N m です。車は 0.67 \(g\) で減速し、時速 100 km から 59 m で止まります。',
 r'The car is a generic 1300 kg hatchback with single-piston sliding calipers, and the front brakes are taken to do a fixed 70 per cent of the work. The booster is a plain multiplier, with no limit where it runs out of assistance, and the small pressure needed to take up clearance is ignored. The brake is drawn to scale, with the travel of the pads enlarged so that it can be seen.',
 r'車は、ピストンが一つの浮動式キャリパーを備えた、一般的な 1300 kg のハッチバックです。前輪のブレーキが、仕事の 70 % を一定の割合で受け持つとしています。倍力装置は単純な掛け算とし、助勢が尽きる限界は設けていません。すき間を詰めるのに必要なわずかな圧力は、無視しています。ブレーキは縮尺どおりに描いていますが、パッドの動きは、見えるように拡大しています。',
 r'Why does a brake pedal feel soft and travel further when there is air in the line?',r'配管に空気が入ると、ブレーキペダルが柔らかく感じられ、踏みしろが長くなるのはなぜですか。',
 r'Brake fluid hardly compresses, so the volume the foot displaces at the master cylinder arrives at the caliper as movement of the piston. Air does compress: part of the pedal’s travel is spent squeezing the bubble before the pressure rises.',
 r'ブレーキ液はほとんど縮まないので、足がマスターシリンダーで押しのけた体積が、そのままキャリパーのピストンの動きになります。空気は縮みます。圧力が上がる前に、ペダルの動きの一部が、泡を押し縮めることに使われます。',
 [p('pedal','Push on the pedal (N)','ペダルを踏む力（N）',20,400,10,100),p('cal','Caliper piston (mm)','キャリパーのピストンの直径（mm）',36,66,2,54),p('mc','Master cylinder (mm)','マスターシリンダーの直径（mm）',18,28,1,22),p('mu','Friction of the pads','パッドの摩擦係数',0.25,0.55,0.05,0.4),p('ratio','Pedal lever ratio','ペダルのてこ比',3,6,0.5,4)]),
L('brake-heat','2. Where the energy goes','2. エネルギーの行き先',
 r"""A car at speed carries energy of motion equal to half its mass times the square of its speed, and to stop it all of that must go somewhere. Nearly all goes into the brakes as heat, and most of that into the front pair, because the car pitches forward under braking and the front tires carry more load.

Try: Shorten the time between stops and watch the disc start each one hotter, then make the disc heavier.

A cast-iron disc is in effect a store of heat: its temperature rises by the energy it receives divided by its mass and its heat capacity. In a hard stop the energy arrives in a few seconds, far faster than it can leave, so the rise is set by the disc’s mass alone.

Afterwards the disc cools in the air stream, losing a fixed fraction of its excess temperature in each interval of time. If stops come close together, each begins from a higher temperature than the last. Above about 400 °C the resin that binds the pads starts to break down and their friction falls, which is called fade.""",
 r"""走っている車は、質量の半分に速度の 2 乗を掛けた運動エネルギーを持っていて、止まるには、そのすべてをどこかへ逃がさなければなりません。そのほぼすべてが、熱としてブレーキに入ります。制動中は車が前のめりになり、前輪のタイヤがより多くの荷重を支えるので、その大部分は前輪の二つに入ります。

試す：制動の間隔を短くして、毎回より高い温度から始まるのを見てください。次に、ディスクを重くしてください。

鋳鉄のディスクは、熱をためる容器のようなものです。温度の上昇は、受け取ったエネルギーを、質量と比熱で割ったものです。強い制動では、エネルギーは数秒で届き、出ていくよりはるかに速いので、上昇はディスクの質量だけで決まります。

その後、ディスクは空気の流れの中で冷え、一定の時間ごとに、周囲との温度差の一定の割合を失います。制動の間隔が短いと、毎回、前回より高い温度から始まります。約 400 °C を超えると、パッドを固めている樹脂が分解し始め、摩擦が下がります。これをフェードと呼びます。""",
 [('Energy of motion','運動エネルギー',r"E=\tfrac12mv^{2}"),
  ('Rise in one stop','1 回の温度上昇',r"\Delta T=\frac{0.35\,E}{m_{\rm disc}\,c}"),
  ('Cooling','冷却',r"T(t)=T_a+(T_0-T_a)\,e^{-t/\tau}")],
 r'At 100 km/h a 1300 kg car carries \(\tfrac12\times1300\times27.8^{2}=502\) kJ. Each front disc takes 35 per cent, 176 kJ, and a 6 kg iron disc with a heat capacity of 460 J/(kg K) warms by \(176\,000/(6\times460)=64\) K. From 200 km/h the rise is 254 K. Ten stops from 100 km/h at 30 s intervals, with the disc cooling on a time constant of 120 s, bring it to 284 °C, on the way to a steady 308 °C. Dumped in 4 s, the 502 kJ is 125 kW.',
 r'時速 100 km のとき、1300 kg の車は \(\tfrac12\times1300\times27.8^{2}=502\) kJ を持っています。前輪のディスク一つが 35 %、つまり 176 kJ を受け取り、比熱 460 J/(kg K)、質量 6 kg の鉄のディスクは \(176\,000/(6\times460)=64\) K 温まります。時速 200 km からでは、上昇は 254 K です。時速 100 km からの制動を 30 秒間隔で 10 回繰り返すと、ディスクが時定数 120 秒で冷えるとして、284 °C に達し、最終的に 308 °C に落ち着きます。502 kJ を 4 秒で捨てると、125 kW です。',
 r'All the energy is taken to reach the discs, with none lost to air drag, tires or engine braking, and none shared with the pads and caliper. The disc is at one temperature throughout, where in fact the rubbing surfaces run much hotter than the middle during a stop. Cooling is a single exponential; a real disc cools faster the faster the car is moving.',
 r'エネルギーはすべてディスクに入るとし、空気抵抗、タイヤ、エンジンブレーキで失われる分や、パッドとキャリパーに分かれる分はないとしています。ディスクは全体が一つの温度としていますが、実際には、制動中のこすれる面は、中央よりずっと高温になります。冷却は一つの指数関数としています。実際のディスクは、車が速いほど速く冷えます。',
 r'On a long mountain descent drivers are told to use a low gear and not to hold the brakes on. Why?',r'長い下り坂では、低いギアを使い、ブレーキを踏み続けないようにと言われます。なぜですか。',
 r'Going downhill the car’s height is steadily turned into heat. Held brakes receive it continuously with no chance to cool, and their temperature climbs until the pads fade or the fluid boils. A low gear lets the engine absorb much of it instead.',
 r'下り坂では、車の高さが絶えず熱に変わります。踏み続けたブレーキは、冷える間もなく熱を受け続け、パッドがフェードするか、液が沸騰するまで温度が上がります。低いギアなら、その多くをエンジンが吸収します。',
 [p('kmh','Speed before each stop (km/h)','制動前の速度（km/h）',30,250,10,100),p('gap','Time between stops (s)','制動の間隔（秒）',10,120,5,30),p('md','Mass of the disc (kg)','ディスクの質量（kg）',3,12,0.5,6)]),
L('abs-slip','3. Anti-lock braking','3. アンチロックブレーキ',
 r"""A braked tire always slips a little: its tread is stretched as it enters the contact patch, so the rim of the wheel moves more slowly than the road. Slip is the fraction by which the wheel is slower, from 0 when rolling freely to 1 when locked.

Try: Brake with the anti-lock control off and then on, and compare the dry, wet and icy roads.

Grip rises steeply with slip at first, peaks at around a tenth to a fifth, and then falls as more of the contact patch slides. That fall makes hard braking unstable. Push the brake past the peak and the road holds the wheel back less, the wheel slows further, and in a few hundredths of a second it has stopped.

Anti-lock braking watches the speed of each wheel. When a wheel slows much faster than the car can, a valve releases brake pressure; when the wheel has spun back up, pressure is restored. Repeated several times a second, this keeps the tire near its peak, and, more important, keeps it rolling so that it can still steer.""",
 r"""制動中のタイヤは、常に少し滑っています。トレッドは接地面に入るときに引き伸ばされるので、車輪の外周は路面より遅く動きます。滑りは、車輪がどれだけ遅いかの割合で、自由に転がっているときは 0、ロックしているときは 1 です。

試す：アンチロック制御を切った場合と入れた場合で制動を比べ、乾いた路面、ぬれた路面、氷の上でも試してください。

グリップは、最初は滑りとともに急に増え、10 分の 1 から 5 分の 1 の付近で最大になり、その後は、接地面のより多くの部分が滑るにつれて下がります。この下がり方のために、強い制動は不安定になります。頂点を超えてブレーキをかけると、路面が車輪を押し戻す力が減り、車輪はさらに遅くなり、100 分の数秒で止まります。

アンチロックブレーキは、それぞれの車輪の速さを監視しています。車輪が、車に可能な減速よりずっと速く遅くなると、弁がブレーキの圧力を抜きます。車輪の回転が戻ると、圧力を戻します。これを毎秒何回も繰り返すことで、タイヤを頂点の近くに保ちます。さらに重要なのは、タイヤを転がし続けることで、かじが利く状態を保つことです。""",
 [('Slip','滑り',r"s=\frac{v-\omega r}{v}"),
  ('Grip','グリップ',r"\mu(s)=D\sin\!\big(C\arctan(Bs)\big)"),
  ('Turning of the wheel','車輪の回転',r"I\dot\omega=\mu Nr-T_b"),
  ('Stopping distance','制動距離',r"d=\frac{v^{2}}{2\mu g}")],
 r'On a dry road grip peaks at 1.0 at 12 per cent slip and is 0.69 when locked. From 100 km/h the best possible stop is \(27.8^{2}/(2\times1.0\times9.81)=39\) m; the controller manages 43 m and locked wheels take 57 m, at which point the anti-lock car would already have stopped 14 m back. In the wet the figures are 60 m against 94 m, and on ice 276 m against 346 m.',
 r'乾いた路面では、グリップは 12 % の滑りで最大の 1.0 になり、ロックすると 0.69 です。時速 100 km からの理想的な停止距離は \(27.8^{2}/(2\times1.0\times9.81)=39\) m です。制御ありでは 43 m、車輪がロックすると 57 m かかります。制御ありの車は、その 14 m 手前ですでに止まっています。ぬれた路面では 60 m と 94 m、氷の上では 276 m と 346 m です。',
 r'One wheel carrying a quarter of the car stands for all four, with no shift of load to the front and no change in grip with speed or temperature. The tire curves have the right shape but are representative, not measured. The controller is the simplest possible: two thresholds of slip and fixed rates of release and reapplication. Real systems estimate the car’s speed, which they cannot measure directly, and adapt to the surface.',
 r'車の 4 分の 1 を支える一つの車輪で、四つすべてを代表させています。前輪への荷重移動や、速度や温度によるグリップの変化は扱っていません。タイヤの曲線は、形は正しいものの、代表的な値で、実測値ではありません。制御は最も単純なもので、滑りの二つのしきい値と、一定の減圧と増圧の速さを使います。実際の装置は、直接は測れない車の速度を推定し、路面に合わせて調整します。',
 r'On loose gravel or deep snow a locked wheel can stop a car in a shorter distance than anti-lock brakes do. How can that be?',r'砂利道や深い雪では、ロックした車輪のほうが、アンチロックブレーキより短い距離で車を止められることがあります。なぜですか。',
 r'A sliding tire plows the loose material into a wedge ahead of itself, and pushing that wedge along slows the car more than the tire’s own grip would. The curve of grip against slip has no falling part on such surfaces, so keeping the wheel turning gives up that help, though it still keeps the steering.',
 r'滑るタイヤは、緩い材料を自分の前にくさび形にかき寄せます。そのくさびを押し進めることで、タイヤ自身のグリップより大きな減速が得られます。こうした路面では、滑りに対するグリップの曲線に下がる部分がないので、車輪を回し続けると、その助けを失います。ただし、かじは利き続けます。',
 [c('road','Road','路面',0,2,1,0,[['dry','乾いている'],['wet','ぬれている'],['ice','氷']]),c('abs','Anti-lock control','アンチロック制御',0,1,1,1,[['off','なし'],['on','あり']]),p('kmh','Speed before braking (km/h)','制動前の速度（km/h）',30,160,10,100)])])
