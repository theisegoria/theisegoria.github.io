# Addition by hand: railway wheelsets (exec'd by build.py). Lab 1 is 3D.
add_expansion('railway-wheelsets','Railway wheelsets: how a train steers itself','鉄道の輪軸：列車はどうやって自ら曲がるのか','Railway wheels are shallow cones pressed onto a rigid axle, so a wheelset that drifts sideways rolls on a larger radius on one side than the other and steers itself back to the center of the track, a self-centering trick that above a critical speed turns into the violent sideways oscillation called hunting.','鉄道の車輪は剛い車軸に圧入された浅い円錐なので、横にずれた輪軸は片側で大きな半径、反対側で小さな半径で転がって自ら軌道の中心へ戻りますが、この自己中心化の仕組みは、危険速度を超えると蛇行動と呼ばれる激しい横振動に変わります。','engineering','Rolling without slipping, rigid-body dynamics, friction and creep, linear stability','すべりのない転がり、剛体の力学、摩擦とクリープ、線形安定性','S. Iwnicki, M. Spiryagin, C. Cole and T. McSweeney (eds.) · Handbook of Railway Vehicle Dynamics, 2nd edition, CRC Press (2019)','https://www.routledge.com/Handbook-of-Railway-Vehicle-Dynamics-Second-Edition/Iwnicki-Spiryagin-Cole-McSweeney/p/book/9781138602854',[
L('wheelset-steering','1. Coned wheels steer themselves','1. 円錐の車輪は自ら向きを変える',
 r"""A railway wheelset is two wheels shrunk onto one solid axle, so both wheels must turn at the same rate. Their treads are not cylinders but shallow cones, larger on the flange side: a new wheel has a conicity \(\lambda\) of 1 in 20 or 1 in 40. On the center line both wheels roll on the same radius \(r_0\). Shift the wheelset sideways by \(y\) and the wheel on that side rolls on \(r_0+\lambda y\), the other on \(r_0-\lambda y\).

Try: Drag the wheelset sideways and watch both numbers change.

Turning together, the larger wheel covers more ground each revolution, so the axle yaws towards the center, exactly as a paper cup rolls in a circle. Rolling without slip, the yaw angle changes at \(d\psi/dx=-\lambda y/(r_0b)\), where \(2b\) is the distance between the contact points, and the sideways drift is \(dy/dx=\psi\). Together they give \(y''=-\lambda y/(r_0b)\): the wheelset weaves along the track in a sine wave of wavelength \(\Lambda=2\pi\sqrt{r_0b/\lambda}\), found by Klingel in 1883.

The same geometry lets it round a curve with no flange contact at all, as long as it can shift far enough: a wheelset offset by \(y\) naturally follows a curve of radius \(R=r_0b/(\lambda y)\).""",
 r"""鉄道の輪軸は、2 つの車輪を 1 本の中実の車軸に焼きばめしたもので、両方の車輪は同じ回転数で回らなければなりません。踏面は円柱ではなく、フランジ側が大きい浅い円錐です。新しい車輪の円錐度 \(\lambda\) は 1/20 か 1/40 です。中心線上では、両方の車輪が同じ半径 \(r_0\) で転がります。輪軸を横に \(y\) だけずらすと、その側の車輪は \(r_0+\lambda y\)、反対側は \(r_0-\lambda y\) で転がります。

試す：輪軸を横にドラッグして、両方の数値が変わる様子を見てください。

一緒に回るので、大きい車輪は 1 回転ごとに長い距離を進み、紙コップが円を描いて転がるのとまったく同じように、車軸は中心の方へ向きを変えます。すべりなしに転がるとき、ヨー角は \(d\psi/dx=-\lambda y/(r_0b)\) で変わります。ここで \(2b\) は接触点の間の距離です。横への移動は \(dy/dx=\psi\) です。合わせると \(y''=-\lambda y/(r_0b)\) となり、輪軸は波長 \(\Lambda=2\pi\sqrt{r_0b/\lambda}\) の正弦波を描いて軌道に沿って蛇行します。1883 年にクリンゲルが見つけた運動です。

同じ幾何学のおかげで、十分にずれることができれば、輪軸はフランジをまったく当てずに曲線を曲がれます。\(y\) だけずれた輪軸は、半径 \(R=r_0b/(\lambda y)\) の曲線に自然に沿います。""",
 [('Rolling radii','転がり半径',r"r_{L,R}=r_0\pm\lambda y"),
  ('Rolling without slip','すべりのない転がり',r"\begin{aligned}\frac{d\psi}{dx}&=-\frac{\lambda y}{r_0b}\\\frac{dy}{dx}&=\psi\\\Rightarrow\ \frac{d^2y}{dx^2}&=-\frac{\lambda}{r_0b}\,y\end{aligned}"),
  ('Wavelength of the weave','蛇行の波長',r"\Lambda=2\pi\sqrt{\frac{r_0b}{\lambda}}"),
  ('Curve it follows','自然に沿う曲線',r"R=\frac{r_0b}{\lambda y}")],
 r'Take 920 mm wheels (\(r_0=0.46\) m), contact points 1.50 m apart (\(b=0.75\) m) and new 1 in 20 treads (\(\lambda=0.05\)). Shifted 3 mm to the left, the wheels roll on 460.15 mm and 459.85 mm, a difference of only 0.3 mm, yet that is enough: the wheelset follows a curve of radius \(0.46\times0.75/(0.05\times0.003)=2300\) m. Left to itself on straight track it weaves with wavelength \(2\pi\sqrt{0.345/0.05}=16.5\) m. The flanges touch at about 7 mm, so the tightest curve it can round by rolling alone is \(0.345/(0.05\times0.007)=986\) m. With 1 in 40 treads the wavelength grows to 23.3 m and the tightest curve to 1971 m.',
 r'920 mm の車輪（\(r_0=0.46\) m）、1.50 m 離れた接触点（\(b=0.75\) m）、新しい 1/20 の踏面（\(\lambda=0.05\)）とします。左に 3 mm ずれると、車輪は 460.15 mm と 459.85 mm で転がり、差はわずか 0.3 mm ですが、それで十分です。輪軸は半径 \(0.46\times0.75/(0.05\times0.003)=2300\) m の曲線に沿います。直線の軌道で放っておくと、波長 \(2\pi\sqrt{0.345/0.05}=16.5\) m で蛇行します。フランジはおよそ 7 mm で当たるので、転がりだけで曲がれる最も急な曲線は \(0.345/(0.05\times0.007)=986\) m です。1/40 の踏面では、波長は 23.3 m に、最も急な曲線は 1971 m になります。',
 r'This is pure kinematics: it assumes the wheels roll without slip and ignores mass, speed and the springs that tie the wheelset to its bogie, which the next experiment adds. Real worn profiles have an effective conicity that changes with the offset; here it is constant. In tight curves a real wheelset cannot shift far enough, and the flange and the bogie’s steering do the rest.',
 r'これは純粋な運動学です。車輪がすべりなしに転がると仮定し、質量、速度、輪軸を台車につなぐばねは無視しています。それらは次の実験で加えます。実際の摩耗した踏面では、実効的な円錐度はずれとともに変わりますが、ここでは一定としています。急な曲線では実際の輪軸は十分にずれることができず、残りはフランジと台車の操舵が受け持ちます。',
 'Why would a wheelset with cylindrical wheels not center itself?','円柱形の車輪をもつ輪軸が自ら中心に戻らないのはなぜですか？',
 r'With cylinders both wheels roll on the same radius wherever the wheelset sits, so a sideways shift creates no difference in rolling speed and no yaw back towards the center; the wheelset would drift until a flange hit the rail.',
 r'円柱では、輪軸がどこにあっても両方の車輪が同じ半径で転がるので、横にずれても転がる速さに差が生じず、中心へ戻るヨーも起こりません。輪軸はフランジがレールに当たるまで流れていきます。',
 [p('y',r'Lateral offset \(y\) (mm)',r'横のずれ \(y\)（mm）',-7,7,0.1,3),p('lam',r'Conicity \(\lambda\)',r'円錐度 \(\lambda\)',0.02,0.4,0.005,0.05),p('d','Wheel diameter (mm)','車輪径（mm）',760,1000,10,920)]),
L('wheelset-hunting','2. Hunting and the critical speed','2. 蛇行動と危険速度',
 r"""Klingel’s sine wave describes a wheelset with no mass. A real one weighs about 1.25 tonnes and is steered by creep: the tiny slip at each contact patch, which produces forces proportional to it through Kalker’s coefficients \(f_{11}\) and \(f_{22}\), around 10 MN each.

Try: Drag the running point across the stability boundary and play the run.

A lateral creep force pulls the wheelset along its heading, and a pair of longitudinal creep forces turns it, with a moment that depends on the rolling-radius difference \(2\lambda y\). Both forces fall as \(1/V\) when they damp motion, because a given sideways velocity is a smaller slip at higher speed, but the steering coupling does not.

At low speed the creep forces dominate and the wheelset follows the kinematic path, gently damped. As speed rises, inertia lags behind the steering, the damping falls, and at the critical speed \(V_c\) the hunting mode’s damping reaches zero; above it each swing feeds on the forward motion and grows until the flanges hit. Springs to the bogie frame, especially in yaw, raise \(V_c\); higher conicity lowers it. The critical speed follows from the Routh–Hurwitz conditions on the system’s quartic characteristic equation.""",
 r"""クリンゲルの正弦波は、質量のない輪軸を表しています。実際の輪軸は約 1.25 トンあり、クリープで操舵されます。クリープとは、各接触面でのごくわずかなすべりで、カルカーの係数 \(f_{11}\) と \(f_{22}\)（それぞれ約 10 MN）を通じて、それに比例した力を生みます。

試す：運転点を安定の境界の向こうへドラッグし、走行を再生してください。

横のクリープ力は輪軸をその向きに沿って引き、一対の縦のクリープ力は、転がり半径の差 \(2\lambda y\) に応じたモーメントで輪軸を回します。運動を減衰させる力はどちらも \(1/V\) で小さくなります。同じ横の速度でも、速度が高いほどすべりは小さいからです。しかし操舵の結合は小さくなりません。

低速ではクリープ力が支配的で、輪軸は幾何学的な経路をたどり、穏やかに減衰します。速度が上がると慣性が操舵に遅れ、減衰が下がり、危険速度 \(V_c\) で蛇行動モードの減衰が 0 になります。それを超えると、振れは毎回前進の運動からエネルギーを得て、フランジが当たるまで大きくなります。台車枠へのばね、とくにヨー方向のばねは \(V_c\) を上げ、円錐度が大きいと \(V_c\) は下がります。危険速度は、系の 4 次の特性方程式に対するラウス・フルビッツの条件から求まります。""",
 [('Sideways motion','横の運動',r"m\ddot y+\frac{2f_{22}}{V}\dot y-2f_{22}\psi+k_yy=0"),
  ('Yaw','ヨー',r"\begin{aligned}&I\ddot\psi+\frac{2f_{11}b^2}{V}\dot\psi\\&\quad{}+\frac{2f_{11}\lambda b}{r_0}\,y+k_\psi\psi=0\end{aligned}"),
  ('Condition for stability','安定の条件',r"a_3a_2a_1-a_4a_1^2-a_3^2a_0>0")],
 r'A 1250 kg wheelset (yaw inertia 700 kg m²) with \(f_{11}=f_{22}=10\) MN, a lateral spring of 1 MN/m and a yaw spring \(k_\psi=2\) MN m/rad, on treads of effective conicity 0.1. Its Klingel wavelength is \(2\pi\sqrt{0.345/0.1}=11.67\) m. At 250 km/h (69.4 m/s) it would weave at \(69.4/11.67=5.95\) Hz; the hunting mode actually has a frequency of 6.00 Hz and a damping ratio of 0.047, so a disturbance dies away. Routh–Hurwitz puts the critical speed at 288 km/h. At 300 km/h the mode grows at 0.68 per second, doubling in about a second. Halving the conicity to 0.05 raises the critical speed to 410 km/h; halving the yaw stiffness instead lowers it to 223 km/h.',
 r'質量 1250 kg（ヨー慣性モーメント 700 kg m²）の輪軸で、\(f_{11}=f_{22}=10\) MN、横ばね 1 MN/m、ヨーばね \(k_\psi=2\) MN m/rad、実効円錐度 0.1 の踏面とします。クリンゲル波長は \(2\pi\sqrt{0.345/0.1}=11.67\) m です。250 km/h（69.4 m/s）では、幾何学的には \(69.4/11.67=5.95\) Hz で蛇行するはずで、実際の蛇行動モードは振動数 6.00 Hz、減衰比 0.047 なので、乱れは消えていきます。ラウス・フルビッツの条件から、危険速度は 288 km/h です。300 km/h ではこのモードは 1 秒あたり 0.68 の率で成長し、約 1 秒で 2 倍になります。円錐度を半分の 0.05 にすると危険速度は 410 km/h に上がり、代わりにヨー剛性を半分にすると 223 km/h に下がります。',
 r'One wheelset on springs to a frame that moves straight at constant speed: a real bogie adds its own frame, a second wheelset and the car body, which change the numbers but not the mechanism. Creep is linear here, and gravitational stiffness and spin creep are left out. Flange contact is a stiff spring beyond 7 mm, which is what turns unbounded growth into the limit cycle; the run starts 3 mm off center.',
 r'一定速度でまっすぐ進む枠にばねでつながれた 1 本の輪軸を考えています。実際の台車には、台車枠そのもの、2 本目の輪軸、車体が加わり、数値は変わりますが、仕組みは変わりません。クリープは線形とし、重力剛性とスピンクリープは省いています。フランジの接触は 7 mm を超えたところからの硬いばねとして扱い、これが際限のない成長をリミットサイクルに変えます。走行は中心から 3 mm ずれた状態から始まります。',
 'Why does reprofiling worn wheels let a train run faster safely?','摩耗した車輪を削り直すと、列車がより速く安全に走れるのはなぜですか？',
 r'Wear hollows the tread and raises its effective conicity, and the critical speed falls as conicity rises. Turning the wheels back to their design profile restores a low conicity and with it a high critical speed.',
 r'摩耗で踏面がくぼみ、実効的な円錐度が大きくなります。危険速度は円錐度が大きいほど低くなります。車輪を設計どおりの形に削り直すと、小さな円錐度が戻り、それとともに高い危険速度も戻ります。',
 [p('V',r'Speed \(V\) (km/h)',r'速度 \(V\)（km/h）',40,500,5,250),p('lam',r'Effective conicity \(\lambda\)',r'実効円錐度 \(\lambda\)',0.02,0.4,0.005,0.1),p('kp',r'Yaw stiffness \(k_\psi\) (MN m/rad)',r'ヨー剛性 \(k_\psi\)（MN m/rad）',0.5,10,0.1,2)]),
L('railway-cant','3. Curves, cant and cant deficiency','3. 曲線、カント、カント不足',
 r"""A train going round a curve of radius \(R\) at speed \(V\) needs a sideways acceleration \(V^2/R\) towards the center. Engineers supply part of it by tilting the track: the outer rail is raised by the cant \(E\), so the track plane leans inward at an angle with \(\sin\theta=E/G\), where \(G\) is the distance between the rail centers, 1.5 m on standard gauge.

Try: Raise the outer rail and change the speed to see where the strap hangs.

At one speed, the balancing speed, gravity’s component along the tilted floor supplies exactly \(V^2/R\) and a passenger feels nothing sideways; that needs the equilibrium cant \(E_{eq}=GV^2/(gR)\). Faster trains run with a cant deficiency \(D=E_{eq}-E\), and the unbalanced lateral acceleration in the track plane is \(a_q=(V^2/R)\cos\theta-g\sin\theta\), very nearly \(gD/G\): every 153 mm of deficiency is about 1 m/s².

The coach body rolls outward on its suspension, so the passenger feels a little more, \((1+s)a_q\) with a roll coefficient \(s\) of 0.1 to 0.4. Slow trains run with a cant excess, pushed inward. Railways cap both, typically 100 to 150 mm of deficiency and about 110 mm of excess.""",
 r"""半径 \(R\) の曲線を速度 \(V\) で走る列車には、中心へ向かう横の加速度 \(V^2/R\) が必要です。技術者はその一部を、軌道を傾けることで与えます。外側のレールをカント \(E\) だけ高くすると、軌道面は \(\sin\theta=E/G\) となる角度で内側に傾きます。\(G\) はレールの中心間の距離で、標準軌では 1.5 m です。

試す：外側のレールを上げ、速度を変えて、つり革がどこに垂れるかを見てください。

ある一つの速度、つまり均衡速度では、傾いた床に沿った重力の成分がちょうど \(V^2/R\) を与え、乗客は横向きの力を何も感じません。それには均衡カント \(E_{eq}=GV^2/(gR)\) が必要です。より速い列車はカント不足 \(D=E_{eq}-E\) で走り、軌道面内のつり合わない横加速度は \(a_q=(V^2/R)\cos\theta-g\sin\theta\) で、ほぼ \(gD/G\) に等しくなります。カント不足 153 mm ごとに約 1 m/s² です。

車体はサスペンションの上で外側に傾くので、乗客はそれより少し大きい \((1+s)a_q\) を感じます。傾きの係数 \(s\) は 0.1 から 0.4 です。遅い列車はカント超過で走り、内側に押されます。鉄道は両方に上限を設けていて、典型的にはカント不足 100 から 150 mm、カント超過 約 110 mm です。""",
 [('Equilibrium cant','均衡カント',r"E_{eq}=\frac{GV^2}{gR}"),
  ('Cant deficiency','カント不足',r"D=E_{eq}-E"),
  ('Acceleration in the track plane','軌道面内の加速度',r"\begin{aligned}a_q&=\frac{V^2}{R}\cos\theta-g\sin\theta\\&\approx\frac{g\,D}{G}\end{aligned}"),
  ('Tilt of the track','軌道の傾き',r"\sin\theta=\frac{E}{G}"),
  ('Felt by the passenger','乗客が感じる加速度',r"a_p=(1+s)\,a_q")],
 r'A 1200 m curve with 120 mm of cant, taken at 160 km/h (44.4 m/s). The centripetal acceleration is \(44.4^2/1200=1.646\) m/s². The equilibrium cant is \(1500\times1.646/9.81=252\) mm, so the cant deficiency is 132 mm. The track leans at \(\theta=\arcsin(0.12/1.5)=4.59^\circ\), leaving \(1.646\cos\theta-9.81\sin\theta=0.856\) m/s² in the plane of the track (the approximation \(gD/G\) gives 0.861). With a roll coefficient of 0.2 the passenger feels 1.03 m/s², and a strap hangs \(4.9^\circ\) from the normal to the track plane. The balancing speed for this cant, where \(V^2/R=g\tan\theta\), is 30.7 m/s, 111 km/h.',
 r'カント 120 mm の 1200 m の曲線を、160 km/h（44.4 m/s）で通ります。求心加速度は \(44.4^2/1200=1.646\) m/s² です。均衡カントは \(1500\times1.646/9.81=252\) mm なので、カント不足は 132 mm です。軌道は \(\theta=\arcsin(0.12/1.5)=4.59^\circ\) 傾き、軌道面内には \(1.646\cos\theta-9.81\sin\theta=0.856\) m/s² が残ります（近似式 \(gD/G\) では 0.861）。傾きの係数が 0.2 なら乗客は 1.03 m/s² を感じ、つり革は軌道面の法線から \(4.9^\circ\) 傾いて垂れます。このカントでの均衡速度は、\(V^2/R=g\tan\theta\) となる 30.7 m/s、つまり 111 km/h です。',
 r'The curve is a steady circle: transitions, where cant and curvature ramp up together, and their rate of change (jerk) are not modeled. Limits differ between railways and between conventional and high-speed lines; the 150 mm and 110 mm lines are typical values. The coach body’s roll is the simple proportional model \((1+s)\).',
 r'曲線は一定の円としています。カントと曲率がともに増えていく緩和曲線や、その変化率（加加速度）は扱っていません。限度は鉄道ごとに、また在来線と高速線で異なり、150 mm と 110 mm の線は典型的な値です。車体の傾きは、単純な比例のモデル \((1+s)\) で表しています。',
 'Why not cant every curve for the fastest train?','なぜすべての曲線を最も速い列車に合わせてカントを付けないのですか？',
 r'A slow or stopped train on a steep cant has a large cant excess: its weight leans onto the inner rail, wearing it, and in the extreme a train standing in the curve could tip inward or a freight load shift. Cant is chosen for the mix of traffic, with deficiency and excess both kept within limits.',
 r'急なカントの上の遅い列車や止まった列車には大きなカント超過がかかります。重さが内側のレールにかかって摩耗させ、極端な場合は曲線で止まった列車が内側へ倒れたり、貨物の積荷がずれたりします。カントは走る列車の組み合わせに合わせて選び、カント不足もカント超過も限度内に保ちます。',
 [p('R',r'Curve radius \(R\) (m)',r'曲線半径 \(R\)（m）',300,5000,50,1200),p('V',r'Speed \(V\) (km/h)',r'速度 \(V\)（km/h）',40,300,5,160),p('E',r'Cant \(E\) (mm)',r'カント \(E\)（mm）',0,180,5,120),p('s',r'Roll coefficient \(s\)',r'傾きの係数 \(s\)',0,0.4,0.05,0.2)])])
