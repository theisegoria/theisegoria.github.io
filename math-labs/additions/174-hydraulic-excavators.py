# Addition by hand: hydraulic excavators (exec'd by build.py). Lab 1 is 3D.
add_expansion('hydraulic-excavators','Hydraulic excavators: Pascal\'s law in a digging arm','油圧ショベル：パスカルの原理で掘る腕',r"""An excavator digs with an arm that has no motors in it at all. Each joint is spanned by a hydraulic cylinder, a tube in which oil pushes on a piston, and the whole machine is three such cylinders, a pump and a set of valves.

Pascal's law makes it work: oil at 34 megapascals presses on every square centimeter of a piston with the weight of 350 kilograms, so a piston the size of a dinner plate pushes with the weight of a hundred cars. The flow of oil sets how fast a cylinder moves, its pressure sets how hard it pushes, and the geometry of the pins decides how that push turns into force at the bucket teeth.

These experiments drive a 20-tonne excavator by the teeth, map its digging forces over its working range, and follow the power from the pump to the load.""",r"""油圧ショベルは、内部にモーターをまったくもたない腕で掘ります。各関節には油圧シリンダーが渡されています。シリンダーは、油がピストンを押す筒で、機械全体はそのようなシリンダー 3 本と、ポンプと、いくつかの弁でできています。

それを動かすのはパスカルの原理です。34 メガパスカルの油は、ピストンの 1 平方センチメートルごとに 350 キログラムの重さで押すので、皿ほどの大きさのピストンが自動車 100 台分の重さで押します。油の流量がシリンダーの動く速さを、圧力が押す強さを決め、ピンの配置が、その押す力がバケットの爪先でどんな力になるかを決めます。

ここでの実験では、20 トン級の油圧ショベルを爪先から動かし、作業範囲全体の掘削力を描き、ポンプから荷重までの動力の流れを追います。""",'engineering','Planar kinematics, torque and lever arms, virtual work, pressure and power','平面の運動学、トルクとてこの腕、仮想仕事、圧力と動力','ISO 6015 · Earth-moving machinery, hydraulic excavators: methods of determining tool forces (published sample)','https://cdn.standards.iteh.ai/samples/12217/03494eea73194cae8afce064370ad975/ISO-6015-1-1986.pdf',[
L('excavator-arm','1. The arm, driven by its teeth','1. 爪先から動かす作業機',
 r"""The front of an excavator is a planar chain of three bodies: the boom pinned to the machine, the arm pinned to the boom, and the bucket pinned to the arm. Given where the operator wants the teeth and at what angle, the joint angles follow by inverse kinematics: the bucket angle fixes the bucket pin, and the boom and arm then form a triangle with known sides whose angles the law of cosines gives.

Try: Drag the teeth and watch three cylinders share the load.

Each cylinder joins two bodies on either side of one joint, so its length depends on that joint angle alone. That makes the forces easy to find by virtual work: if turning the joint by a small angle raises the load’s potential energy by \(dV\) while the cylinder lengthens by \(dL\), the cylinder must push with \(F=dV/dL\).

The ratio \(dL/dq\) is the cylinder’s lever arm, the perpendicular distance from the joint to the cylinder’s line. Dividing by the piston area gives the pressure, on the full piston face when the cylinder pushes and on the smaller rod-side annulus when it pulls.""",
 r"""油圧ショベルの前部は、3 つの物体からなる平面の連鎖です。機体にピンで留めたブーム、ブームに留めたアーム、アームに留めたバケットです。オペレーターが爪先をどこに、どの角度で置きたいかが決まれば、関節の角度は逆運動学で決まります。バケットの角度がバケットのピンの位置を決め、するとブームとアームは辺の長さがわかった三角形となり、その角は余弦定理で求まります。

試す：爪先をドラッグして、3 本のシリンダーが荷重を分け合う様子を見てください。

各シリンダーは一つの関節の両側にある 2 つの物体を結ぶので、その長さはその関節角だけで決まります。そのおかげで、力は仮想仕事で簡単に求まります。関節を小さな角度だけ回したとき、荷重の位置エネルギーが \(dV\) 増え、シリンダーが \(dL\) 伸びるなら、シリンダーは \(F=dV/dL\) で押していなければなりません。

比 \(dL/dq\) はシリンダーのてこの腕で、関節からシリンダーの線までの垂直な距離です。ピストンの面積で割ると圧力になります。シリンダーが押すときはピストンの全面に、引くときは小さいロッド側の環状面にかかります。""",
 [('Position of the teeth','爪先の位置',r"\begin{aligned}\mathbf x_{\rm tip}={}&\mathbf B_0+L_1\mathbf e(q_1)+L_2\mathbf e(q_1+q_2)\\&{}+R\,\mathbf e(q_1+q_2+q_3)\end{aligned}"),
  ('Arm angle','アームの角度',r"\cos q_2=\frac{r^2-L_1^2-L_2^2}{2L_1L_2}"),
  ('Cylinder force','シリンダーの力',r"F_k=\frac{\partial V/\partial q_k}{\partial L_k/\partial q_k}"),
  ('Cylinder pressure','シリンダーの圧力',r"p_k=\frac{F_k}{A_{\rm piston}}\ \text{or}\ \frac{-F_k}{A_{\rm piston}-A_{\rm rod}}")],
 r'Put the teeth 7.0 m out and 0.3 m above the ground with the bucket pointing straight down and 1500 kg of soil in it. Inverse kinematics gives a boom angle of \(23.3^\circ\), an arm angle of \(-82.1^\circ\) to the boom and a bucket angle of \(-31.2^\circ\) to the arm. Raising the boom by a small angle lifts the load’s potential energy at 251.8 kJ per radian while the boom cylinders lengthen at 0.649 m per radian, so together they push with 388 kN; on two 120 mm pistons (0.02262 m²) that is 17.2 MPa, half the relief setting. The arm cylinder pulls with 66 kN, 9.2 MPa on its rod side, and the bucket cylinder pulls with 12.6 kN. With the bucket empty the boom pressure falls to 10.1 MPa.',
 r'爪先を 7.0 m 先、地面から 0.3 m の高さに置き、バケットを真下に向けて 1500 kg の土を入れます。逆運動学から、ブームの角度は \(23.3^\circ\)、アームのブームに対する角度は \(-82.1^\circ\)、バケットのアームに対する角度は \(-31.2^\circ\) です。ブームを小さな角度だけ上げると、荷重の位置エネルギーは 1 ラジアンあたり 251.8 kJ 増え、ブームシリンダーは 1 ラジアンあたり 0.649 m 伸びるので、2 本合わせて 388 kN で押します。直径 120 mm のピストン 2 つ（0.02262 m²）では 17.2 MPa で、リリーフ設定の半分です。アームシリンダーは 66 kN で引き、ロッド側の圧力は 9.2 MPa、バケットシリンダーは 12.6 kN で引きます。バケットが空なら、ブームの圧力は 10.1 MPa に下がります。',
 r'The machine is a generic 20-tonne design, not a particular model: pin positions, masses and centers of mass are representative, and the joint limits stand for the ends of the cylinder strokes. Only gravity is included, with the machine level and not swinging; friction in the pins and seals, the cylinders’ own weight and digging forces are left out. Hold pressures are static: moving the load adds the force needed to accelerate it.',
 r'機械は特定の機種ではない一般的な 20 トン級の設計で、ピンの位置、質量、重心の位置は代表的な値です。関節の限界は、シリンダーのストロークの端を表しています。考えているのは重力だけで、機体は水平で旋回していないとしています。ピンやシールの摩擦、シリンダー自身の重さ、掘削の力は省いています。保持圧力は静的な値で、荷重を動かすときは、それを加速する力が加わります。',
 'Why does the same cylinder force give different forces at the bucket teeth in different poses?','同じシリンダーの力でも、姿勢によってバケットの爪先での力が変わるのはなぜですか？',
 r'By virtual work the force at the teeth is the cylinder force times \(dL/dq\) divided by the distance from the joint to the teeth. The cylinder’s lever arm \(dL/dq\) changes as the joint turns, largest when the cylinder meets the line to the joint at a right angle and shrinking towards the ends of its stroke.',
 r'仮想仕事により、爪先での力は、シリンダーの力に \(dL/dq\) を掛け、関節から爪先までの距離で割ったものです。シリンダーのてこの腕 \(dL/dq\) は関節が回るにつれて変わり、シリンダーが関節への線と直角に交わるときに最大で、ストロークの端に近づくと小さくなります。',
 [p('x',r'Reach of the teeth \(x\) (m)',r'爪先の到達距離 \(x\)（m）',2,11,0.05,7),p('z',r'Height of the teeth \(z\) (m)',r'爪先の高さ \(z\)（m）',-6.5,9,0.05,0.3),p('bk','Bucket angle to the ground (°)','バケットの地面に対する角度（°）',-170,0,1,-90),p('pay','Soil in the bucket (kg)','バケット内の土（kg）',0,2500,50,1500)]),
L('digging-force','2. Digging forces over the working range','2. 作業範囲全体の掘削力',
 r"""Catalogues quote two digging forces, defined by ISO 6015: the bucket digging force, with the bucket cylinder alone at relief pressure, measured at the teeth on a circle about the bucket pin; and the arm crowd force, with the arm cylinder alone at relief pressure, measured at the teeth on a circle about the arm pin.

Try: Drag the teeth around the range and change the bucket angle to see how much of the rated force is available where the digging is.

Virtual work gives both at once: the cylinder does work \(pA\,dL\) while the teeth move \(R\,dq\), so the force at the teeth is \(pA\,|dL/dq|/R\). For the bucket the lever arm comes through a four-bar linkage, a side link and an H-link, which keeps the force high over a much wider swing than a cylinder pinned straight to the bucket could.

For the arm, \(dL/dq\) depends only on the arm’s angle to the boom, so on the working-range diagram the arm force is constant along curves where that angle is constant, strongest in the middle of the arm cylinder’s stroke and fading towards both ends. The rated figure is the single best value.""",
 r"""カタログには、ISO 6015 で定められた 2 つの掘削力が載っています。バケットシリンダーだけをリリーフ圧にして、バケットピンまわりの円に沿って爪先で測るバケット掘削力と、アームシリンダーだけをリリーフ圧にして、アームピンまわりの円に沿って爪先で測るアーム掘削力です。

試す：爪先を作業範囲の中で動かし、バケットの角度を変えて、掘る場所で定格の力のどれだけが使えるかを見てください。

仮想仕事で両方が一度に求まります。シリンダーが仕事 \(pA\,dL\) をする間に爪先は \(R\,dq\) 動くので、爪先での力は \(pA\,|dL/dq|/R\) です。バケットでは、てこの腕は 4 節リンク、つまりサイドリンクと H リンクを通じて生まれ、シリンダーをバケットに直接留めた場合よりずっと広い振れ幅で力を高く保ちます。

アームでは、\(dL/dq\) はアームのブームに対する角度だけで決まるので、作業範囲の図では、その角度が一定の曲線に沿ってアーム掘削力も一定で、アームシリンダーのストロークの中ほどで最も強く、両端に向かって弱まります。カタログの値は、最も有利な一つの値です。""",
 [('Bucket digging force','バケット掘削力',r"F_{\rm bucket}=\frac{p\,A_{\rm bucket}}{R}\left|\frac{dL_{\rm bucket}}{dq_3}\right|"),
  ('Arm crowd force','アーム掘削力',r"F_{\rm arm}=\frac{p\,A_{\rm arm}}{\lvert\mathbf x_{\rm tip}-\mathbf B_1\rvert}\left|\frac{dL_{\rm arm}}{dq_2}\right|"),
  ('Lengths of the links','リンクの長さ',r"\begin{aligned}\lvert\mathbf J-\mathbf A\rvert&=\ell_s\\\lvert\mathbf J-\mathbf B_k\rvert&=\ell_h\end{aligned}")],
 r'At the 34.3 MPa relief setting the 115 mm bucket cylinder pushes with \(34.3\times10^6\times0.010387=356\) kN. With the bucket at \(-60^\circ\) to the arm, the linkage gives it a lever arm of 0.329 m, so the teeth, 1.5 m from the bucket pin, dig with \(356\times0.329/1.5=78.3\) kN; with the bucket nearly in line with the arm the lever arm grows to 0.499 m and the force to its greatest value, 118.6 kN. The 135 mm arm cylinder pushes with 491 kN; holding the bucket at \(-60^\circ\), the arm crowd force peaks at 100.3 kN with the arm at \(-48^\circ\) to the boom, and with the teeth 2 m below the ground at 6.5 m reach it is 98.1 kN.',
 r'34.3 MPa のリリーフ設定では、直径 115 mm のバケットシリンダーは \(34.3\times10^6\times0.010387=356\) kN で押します。バケットがアームに対して \(-60^\circ\) のとき、リンクが与えるてこの腕は 0.329 m なので、バケットピンから 1.5 m 離れた爪先は \(356\times0.329/1.5=78.3\) kN で掘ります。バケットがアームとほぼ一直線のときは、てこの腕は 0.499 m に伸び、力は最大の 118.6 kN になります。直径 135 mm のアームシリンダーは 491 kN で押します。バケットを \(-60^\circ\) に保つと、アーム掘削力は、アームがブームに対して \(-48^\circ\) のときに最大の 100.3 kN となり、爪先が到達距離 6.5 m、地面の 2 m 下にあるときは 98.1 kN です。',
 r'The forces are those of the cylinder at relief pressure alone, as ISO 6015 defines them; the machine may slide or tip before they are reached, and gravity on the attachment, which helps or hinders depending on the direction of digging, is ignored. The linkage dimensions are representative, not those of a particular machine.',
 r'力は、ISO 6015 の定義どおり、リリーフ圧のシリンダーだけによるものです。実際にはその前に機体が滑ったり傾いたりすることがあり、掘る向きによって助けにも妨げにもなる作業機の重力は無視しています。リンクの寸法は代表的な値で、特定の機種のものではありません。',
 'Why does the arm crowd force fade at both ends of the arm cylinder’s stroke?','アーム掘削力が、アームシリンダーのストロークの両端で弱まるのはなぜですか？',
 r'Near either end the cylinder lines up with the arm pin, so its perpendicular distance from the pin, the lever arm \(dL/dq\), shrinks towards zero. The same pressure then produces less and less torque about the pin, and so less force at the teeth.',
 r'どちらの端の近くでも、シリンダーはアームピンとほぼ一直線になるので、ピンからの垂直な距離、つまりてこの腕 \(dL/dq\) が 0 に近づきます。すると同じ圧力でも、ピンまわりのトルクはどんどん小さくなり、爪先での力も小さくなります。',
 [p('pr',r'Relief pressure \(p\) (MPa)',r'リリーフ圧 \(p\)（MPa）',20,38,0.1,34.3),p('tx',r'Reach \(x\) (m)',r'到達距離 \(x\)（m）',-3,11.5,0.05,6.5),p('tz',r'Height \(z\) (m)',r'高さ \(z\)（m）',-7,9.5,0.05,-2),p('curl',r'Bucket angle to the arm \(q_3\) (°)',r'バケットのアームに対する角度 \(q_3\)（°）',-165,10,1,-60)]),
L('hydraulic-circuit','3. Pump, valve and cylinder','3. ポンプ、弁、シリンダー',
 r"""A hydraulic cylinder is a converter with two independent dials. The flow of oil into it, \(Q\), decides how fast the piston moves, \(v=Q/A\); the force against it decides the pressure, \(p=F/A\); and the power it delivers is their product, \(Fv=pQ\).

Try: Drag the operating point and compare the two pumps.

The pump has to supply both, and how it does so decides how much of the engine’s power ends up as heat. The simplest circuit has a fixed-displacement pump, which delivers the same flow whenever the engine turns, and a relief valve that caps the pressure. When the control valve passes less than the pump’s flow, the pressure rises until the relief valve opens: the oil the cylinder uses is throttled across the control valve from relief pressure down to the load pressure, and the rest pours over the relief valve at full pressure.

A load-sensing pump measures the load pressure and adjusts its own displacement so that it delivers only the flow the valve asks for, at a small fixed margin above the load. On a pressure–flow diagram every loss is a rectangle.""",
 r"""油圧シリンダーは、二つの独立したダイヤルをもつ変換器です。流れ込む油の流量 \(Q\) がピストンの動く速さ \(v=Q/A\) を、それに逆らう力が圧力 \(p=F/A\) を決め、出す動力はその積 \(Fv=pQ\) です。

試す：運転点をドラッグして、二つのポンプを比べてください。

ポンプはその両方を供給しなければならず、その供給の仕方で、エンジンの動力のうちどれだけが熱になるかが決まります。最も単純な回路は、エンジンが回る限り同じ流量を送り出す固定容量ポンプと、圧力の上限を決めるリリーフ弁からなります。制御弁がポンプの流量より少ない量しか通さないと、圧力はリリーフ弁が開くまで上がります。シリンダーが使う油は、制御弁でリリーフ圧から負荷圧力まで絞られ、残りは全圧のままリリーフ弁から流れ落ちます。

ロードセンシングポンプは負荷圧力を測って自分の押しのけ容積を調整し、弁が求める流量だけを、負荷より一定のわずかな差だけ高い圧力で送り出します。圧力と流量の図では、すべての損失が長方形になります。""",
 [('Piston speed','ピストンの速さ',r"v=\frac{Q}{A}"),
  ('Load pressure','負荷圧力',r"p_L=\frac{F}{A}"),
  ('Useful power','有効な動力',r"P_{\rm use}=p_LQ"),
  ('Fixed pump','固定容量ポンプ',r"\begin{aligned}P_{\rm in}&=p_rQ_p\\&=p_LQ+(p_r-p_L)Q\\&\quad{}+p_r(Q_p-Q)\end{aligned}"),
  ('Load sensing pump','ロードセンシングポンプ',r"P_{\rm in}=(p_L+\Delta p)Q")],
 r'A 120 mm cylinder (0.01131 m²) lifting 150 kN needs \(p_L=150\,000/0.01131=13.26\) MPa, and with the valve passing 120 L/min (0.002 m³/s) it rises at \(0.002/0.01131=0.177\) m/s, doing useful work at 26.5 kW. A fixed pump delivering 260 L/min against a 34.3 MPa relief valve draws 148.6 kW: 42.1 kW is lost throttling 120 L/min from 34.3 to 13.3 MPa, and 80.0 kW goes over the relief valve with the other 140 L/min. Only 17.9 percent reaches the load. A load-sensing pump with a 2 MPa margin delivers 120 L/min at 15.26 MPa, 30.5 kW, losing just 4.0 kW: 86.9 percent.',
 r'直径 120 mm のシリンダー（0.01131 m²）で 150 kN を持ち上げるには \(p_L=150\,000/0.01131=13.26\) MPa が必要で、弁が 120 L/min（0.002 m³/s）を通すと、\(0.002/0.01131=0.177\) m/s で上がり、26.5 kW の有効な仕事をします。34.3 MPa のリリーフ弁に向かって 260 L/min を送る固定ポンプは 148.6 kW を消費します。120 L/min を 34.3 MPa から 13.3 MPa まで絞ることで 42.1 kW を失い、残りの 140 L/min とともに 80.0 kW がリリーフ弁から出ていきます。荷重に届くのは 17.9% だけです。差圧 2 MPa のロードセンシングポンプは、120 L/min を 15.26 MPa で送り、30.5 kW で、失うのは 4.0 kW だけです。効率は 86.9% です。',
 r'Leakage, friction and line losses are ignored and the pump and cylinder are taken as ideal, so efficiencies are upper bounds. The fixed-pump circuit is the worst case: real fixed-pump machines usually have open-center valves that let the unused flow return to tank at low pressure. The margin of a load-sensing system and the 260 L/min pump are typical values. The animation runs the 1.2 m lift in a fixed four seconds and labels the real time.',
 r'漏れ、摩擦、配管の損失は無視し、ポンプとシリンダーは理想的なものとしているので、効率は上限の値です。固定ポンプの回路は最悪の場合です。実際の固定ポンプの機械は、使わない流量を低い圧力でタンクに戻すオープンセンター弁をもつのが普通です。ロードセンシングの差圧と 260 L/min のポンプは典型的な値です。アニメーションは 1.2 m の持ち上げを一定の 4 秒で表示し、実際の時間を表示しています。',
 'Why does a load-sensing pump save so much energy when the operator moves a cylinder slowly?','オペレーターがシリンダーをゆっくり動かすとき、ロードセンシングポンプが大きくエネルギーを節約できるのはなぜですか？',
 r'A slow movement needs little flow. A fixed pump still delivers its full flow and dumps the unused part over the relief valve at full pressure, so most of its power becomes heat; a load-sensing pump simply delivers the small flow that is needed, at just above the load pressure.',
 r'ゆっくり動かすには少しの流量しか要りません。固定ポンプはそれでも全流量を送り出し、使わない分を全圧でリリーフ弁から捨てるので、動力の大部分が熱になります。ロードセンシングポンプは、必要な少しの流量を、負荷圧力よりわずかに高い圧力で送るだけです。',
 [p('F','Load (kN)','荷重（kN）',0,400,5,150),p('Q',r'Flow through the valve \(Q\) (L/min)',r'弁を通る流量 \(Q\)（L/min）',10,260,5,120),c('ls','Pump','ポンプ',0,1,1,0,[['Fixed pump and relief valve','固定ポンプとリリーフ弁'],['Load-sensing pump','ロードセンシングポンプ']])])])
