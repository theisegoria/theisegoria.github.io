# Addition by hand: electric motors (exec'd by build.py after batch-six.py).
add_expansion('electric-motors','Electric motors: turning current into torque','電動機：電流をトルクに変える','Every electric motor uses the same two facts: a current in a magnetic field feels a force, and a conductor moving through a field has a voltage induced in it. In a DC motor the commutator keeps the current in each conductor pointing the right way, and the induced back EMF sets the speed. In an AC motor three stationary windings, fed with currents a third of a cycle apart, produce a magnetic field that rotates by itself, and an induction motor’s rotor is dragged along by the currents that field induces in it.','すべての電動機は同じ二つの事実を使います。磁界の中の電流は力を受け、磁界の中を動く導体には電圧が誘導されます。直流電動機では整流子が各導体の電流を正しい向きに保ち、誘導される逆起電力が回転速度を決めます。交流電動機では、三分の一周期ずつずれた電流を流した三つの静止した巻線が、ひとりでに回る磁界を作ります。誘導電動機の回転子は、その磁界が回転子に誘導する電流によって引きずられて回ります。','engineering','Electromagnetic induction, phasors and rotational mechanics','電磁誘導、フェーザ、回転の力学','MIT OpenCourseWare · 6.685 Electric Machines (Fall 2013), James L. Kirtley Jr.','https://ocw.mit.edu/courses/6-685-electric-machines-fall-2013/',[
L('rotating-field','1. A field that rotates by itself','1. ひとりでに回る磁界',
 r"""Put three windings round a stator with their axes 120° apart and feed them three-phase currents, each lagging the last by a third of a cycle. Each winding on its own makes a field that only pulses back and forth along its axis, but the three pulses add up to a field of constant strength that turns steadily round the bore. With p pairs of poles it turns once every p cycles of the supply.

Try: Run the supply, unbalance one phase, swap two leads, or take two phases away and see what is left.""",
 r"""固定子のまわりに軸が 120° ずつずれた三つの巻線を置き、それぞれが三分の一周期ずつ遅れる三相電流を流します。巻線一つだけでは磁界はその軸に沿って脈動するだけですが、三つの脈動を足し合わせると、一定の強さで内側を一様に回る磁界になります。極対が p なら、電源の p 周期で一回転します。

試す：電源を流し、一相を不平衡にし、二本の線を入れ替え、あるいは二相を外して何が残るかを見てください。""",
 [('Sum of three windings','三つの巻線の和',r"\begin{aligned}\mathbf B(t)&\propto\sum_{k=0}^{2}I\cos\!\Big(\omega t-\frac{2\pi k}{3}\Big)\,\hat{\mathbf u}_k\\&=\frac32\,I\,\big(\cos\omega t,\ \sin\omega t\big)\end{aligned}"),
  ('Synchronous speed','同期速度',r"n_s=\frac{60f}{p}\ \text{rpm}")],
 r'A four-pole motor (\(p=2\)) on a 50 Hz supply has a field turning at \(60\times50/2=1500\) rpm; a two-pole motor on 60 Hz, 3600 rpm. If phase c carries only half the current of the others, the field splits into a forward part of 1.25 and a backward part of 0.25 (in units of one phase’s peak), so its tip traces an ellipse with semi-axes 1.5 and 1.0 instead of a circle of radius 1.5.',
 r'50 Hz の電源につないだ四極の電動機（\(p=2\)）では磁界は \(60\times50/2=1500\) rpm で回り、60 Hz の二極の電動機では 3600 rpm です。c 相の電流が他の相の半分しかないと、磁界は 1.25 の正転部分と 0.25 の逆転部分（一相の最大値を単位とする）に分かれ、その先端は半径 1.5 の円ではなく、半軸が 1.5 と 1.0 の楕円を描きます。',
 r'Each winding is idealized as producing a field that varies as the cosine of angle around the gap, which real distributed windings approximate closely but not exactly; the space harmonics they add are left out. The field strength is in arbitrary units, and the central arrows are in electrical degrees, which equal mechanical degrees only for one pole pair.',
 r'各巻線は、ギャップのまわりの角度の余弦で変わる磁界を作るものと理想化しています。実際の分布巻線はこれをよく近似しますが厳密ではなく、それが加える空間高調波は除いています。磁界の強さは任意単位で、中央の矢印は電気角で描いています。電気角は極対が一つのときだけ機械角に等しくなります。',
 'Where does the factor 3/2 come from?','3/2 という係数はどこから来るのですか？',
 r'Write each pulsating field as two half-size fields turning in opposite directions: \(\cos(\omega t-\phi)\,\hat{\mathbf u}\) is half a forward-turning vector plus half a backward-turning one. With the windings and currents both 120° apart, the three forward halves line up and add to \(3\times\frac12=\frac32\), while the three backward halves point 120° apart from each other and cancel exactly.',
 r'各脈動磁界を、逆向きに回る大きさ半分の二つの磁界として書きます。\(\cos(\omega t-\phi)\,\hat{\mathbf u}\) は正転するベクトルの半分と逆転するベクトルの半分の和です。巻線と電流がどちらも 120° ずつずれていると、三つの正転の半分はそろって \(3\times\frac12=\frac32\) になり、三つの逆転の半分は互いに 120° ずつずれた向きを指してちょうど打ち消し合います。',
 [c('mode','Supply','電源',0,3,1,0,[['Balanced','平衡'],['Unbalanced','不平衡'],['Reversed','逆相'],['Single phase','単相']]),p('ub','Phase c amplitude (unbalanced)','c 相の振幅（不平衡）',0,1.5,0.05,0.5),p('pp','Pole pairs p','極対 p',1,4,1,2),p('f','Supply frequency (Hz)','電源周波数（Hz）',10,60,1,50)]),
L('dc-motor','2. The DC motor: torque, back EMF and efficiency','2. 直流電動機：トルク、逆起電力、効率',
 r"""In a permanent-magnet DC motor the torque is proportional to the armature current, and the spinning armature generates a back EMF proportional to its speed, with the same constant k in both. Ohm’s law then ties them together: the applied voltage is shared between the back EMF and the resistance drop. That makes speed fall in a straight line as load rises, and it makes power and efficiency peak at very different loads.

Try: Change the voltage and the winding resistance, drag the load, and watch the motor start.""",
 r"""永久磁石直流電動機では、トルクは電機子電流に比例し、回る電機子はその速度に比例する逆起電力を生み、どちらにも同じ定数 k が現れます。オームの法則がそれらを結びつけます。加えた電圧は逆起電力と抵抗での電圧降下に分けられます。そのため負荷が増えると速度は直線的に下がり、出力と効率はまったく異なる負荷で最大になります。

試す：電圧と巻線抵抗を変え、負荷をドラッグし、電動機が始動する様子を見てください。""",
 [('Torque and back EMF','トルクと逆起電力',r"\begin{aligned}T&=k\,i\\e&=k\,\omega\end{aligned}"),
  ('Voltage','電圧',r"V=R\,i+L\frac{di}{dt}+k\,\omega"),
  ('Rotor motion','回転子の運動',r"J\frac{d\omega}{dt}=k\,i-T_{\rm load}-T_f"),
  ('Peak efficiency','最大効率',r"\eta_{\max}=\Big(1-\sqrt{I_0/I_{\rm stall}}\Big)^2")],
 r'With \(k=0.02\) N·m/A, \(R=0.6\ \Omega\) and 0.01 N·m of friction at 12 V, the motor runs unloaded at 5590 rpm and stalls at 0.39 N·m. Loaded with 0.1 N·m it turns at 4150 rpm, draws 5.5 A and delivers 43.5 W from 66 W, an efficiency of 66%. Its maximum power, 57 W, comes at half the stall torque, but its best efficiency, 71%, comes at only 0.053 N·m, where the current is \(\sqrt{0.5\times20}=3.2\) A.',
 r'\(k=0.02\) N·m/A、\(R=0.6\ \Omega\)、摩擦 0.01 N·m で 12 V をかけると、電動機は無負荷で 5590 rpm で回り、0.39 N·m で拘束されます。0.1 N·m の負荷では 4150 rpm で回り、5.5 A を流し、66 W から 43.5 W を出すので効率は 66% です。最大出力 57 W は拘束トルクの半分で得られますが、最高効率 71% はわずか 0.053 N·m で得られ、そこでの電流は \(\sqrt{0.5\times20}=3.2\) A です。',
 r'The model has one constant friction torque and ignores iron loss, brush drop and armature reaction, and the resistance is taken at room temperature; a real winding heats up and its resistance rises by about 0.4% per degree. The transient is the exact solution of the two coupled equations above, integrated numerically, with the rotor held still until the motor’s torque exceeds the load.',
 r'モデルは一定の摩擦トルクを一つだけもち、鉄損、ブラシの電圧降下、電機子反作用を無視し、抵抗は室温の値としています。実際の巻線は熱くなり、抵抗は 1 度あたりおよそ 0.4% 上がります。過渡応答は上の二つの連立方程式の厳密解を数値的に積分したもので、電動機のトルクが負荷を超えるまで回転子は止まっています。',
 'Why does a stalled motor burn out, but a running one does not?','なぜ拘束された電動機は焼けるのに、回っている電動機は焼けないのですか？',
 r'Because the only thing limiting the current at standstill is the winding resistance: \(i=V/R\), here 20 A, and the heat \(i^2R\) is 240 W, all of it in the winding. Once the motor turns, the back EMF \(k\omega\) opposes the supply and the current falls to what the load needs. A running motor is protected by its own speed.',
 r'止まっているときに電流を制限するのは巻線の抵抗だけだからです。\(i=V/R\) はここでは 20 A で、熱 \(i^2R\) は 240 W、そのすべてが巻線で発生します。いったん回り出すと逆起電力 \(k\omega\) が電源に逆らい、電流は負荷が必要とする量まで下がります。回っている電動機は自分の回転速度に守られているのです。',
 [p('V','Supply voltage V','電源電圧 V',0,24,0.5,12),p('R','Winding resistance R (Ω)','巻線抵抗 R（Ω）',0.2,3,0.05,0.6),p('TL','Load torque (N·m)','負荷トルク（N·m）',0,2.4,0.001,0.1)]),
L('induction-torque','3. The induction motor’s torque–speed curve','3. 誘導電動機のトルク・速度曲線',
 r"""An induction motor’s rotor has no connection to the supply. The rotating field sweeps past its bars, induces currents in them, and the force on those currents drags the rotor round. If the rotor ever caught up with the field nothing would be induced, so it always runs slightly slow; that shortfall, the slip, sets everything. From Steinmetz’s equivalent circuit comes the whole torque–speed curve, from braking through motoring to generating.

Try: Change the load, the rotor resistance and the supply frequency.""",
 r"""誘導電動機の回転子は電源とつながっていません。回る磁界が回転子の導体棒を横切ってそこに電流を誘導し、その電流にはたらく力が回転子を引きずって回します。回転子が磁界に追いついてしまうと何も誘導されないので、いつもわずかに遅く回ります。その遅れであるすべりがすべてを決めます。シュタインメッツの等価回路から、制動、電動、発電にわたるトルク・速度曲線全体が得られます。

試す：負荷、回転子の抵抗、電源周波数を変えてください。""",
 [('Slip','すべり',r"s=\frac{n_s-n}{n_s}"),
  ('Torque','トルク',r"T=\frac{3\,|I_2|^2R_2/s}{\omega_s}"),
  ('Maximum torque','最大トルク',r"T_{\max}=\frac{3V_{\rm th}^2}{2\omega_s\big(R_{\rm th}+\sqrt{R_{\rm th}^2+(X_{\rm th}+X_2)^2}\big)}"),
  ('Slip at maximum torque','最大トルクのすべり',r"s_{\max}=\frac{R_2}{\sqrt{R_{\rm th}^2+(X_{\rm th}+X_2)^2}}")],
 r'The motor here, star-connected at 400 V and 50 Hz with \(R_1=0.4\), \(X_1=X_2=1.0\), \(X_m=30\) and \(R_2=0.35\ \Omega\), gives 74.7 N·m at 3% slip, 1455 rpm: 11.4 kW at 20.2 A and a power factor of 0.87. Its breakdown torque is 200 N·m, 2.7 times that, at 17% slip. Starting straight on the line it gives 76 N·m but draws 110 A, 5.4 times its running current. Tripling the rotor resistance moves the breakdown to 52% slip with exactly the same 200 N·m.',
 r'ここでの電動機は 400 V、50 Hz の星形結線で、\(R_1=0.4\)、\(X_1=X_2=1.0\)、\(X_m=30\)、\(R_2=0.35\ \Omega\) です。すべり 3%、1455 rpm で 74.7 N·m を出し、20.2 A、力率 0.87 で 11.4 kW です。停動トルクは 200 N·m でその 2.7 倍、すべり 17% で生じます。電源に直接つないで始動すると 76 N·m を出しますが、運転電流の 5.4 倍の 110 A を流します。回転子の抵抗を三倍にすると、停動点はまったく同じ 200 N·m のまますべり 52% に移ります。',
 r'The parameters are representative of a motor of this size, not a particular product. The circuit ignores iron loss, friction and windage, and saturation, so the efficiency shown counts only copper losses and is optimistic by a few percent. Real squirrel-cage rotors also change their effective resistance with slip because of the skin effect in deep bars, which raises the starting torque above this curve.',
 r'パラメータはこの大きさの電動機の代表的な値で、特定の製品のものではありません。回路は鉄損、摩擦と風損、飽和を無視しているので、示す効率は銅損だけを数えたもので数パーセント楽観的です。実際のかご形回転子は、深い導体棒の表皮効果によってすべりとともに実効抵抗が変わり、始動トルクはこの曲線より高くなります。',
 'Why does the breakdown torque not depend on the rotor resistance?','なぜ停動トルクは回転子の抵抗によらないのですか？',
 r'Because the rotor resistance only ever appears divided by the slip, as \(R_2/s\). Doubling \(R_2\) and doubling s gives the same circuit, the same currents and the same air-gap power, so every point on the curve simply moves to twice the slip at the same torque. The peak moves sideways but keeps its height, which is why wound-rotor motors add resistance to start heavy loads and remove it once running.',
 r'回転子の抵抗はいつもすべりで割った \(R_2/s\) の形でしか現れないからです。\(R_2\) を二倍にして s を二倍にすると同じ回路、同じ電流、同じエアギャップ電力になるので、曲線上のすべての点は同じトルクのまま二倍のすべりへ移るだけです。最大値は横に動いても高さは変わりません。だから巻線形の電動機は重い負荷を始動するときに抵抗を加え、回り出したら取り除くのです。',
 [p('TL','Load at rated torque','定格トルクに対する負荷',0,1.6,0.01,1),c('load','Load type','負荷の種類',0,1,1,0,[['Constant torque','定トルク'],['Fan (∝ n²)','ファン（∝ n²）']]),p('rr','Rotor resistance (× normal)','回転子の抵抗（通常の何倍か）',0.5,5,0.1,1),p('f','Supply frequency, V/f constant (Hz)','電源周波数、V/f 一定（Hz）',10,60,1,50)])])
